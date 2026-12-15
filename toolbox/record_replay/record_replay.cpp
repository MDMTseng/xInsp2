//
// record_replay.cpp — the replay SOURCE (doc 10 gate P3): reads canonical
// .xex1 (XEX1-v3) dumps from a directory and emits each one back into the
// graph as a SEALED PACK through the host xi.pack@1 door — record_save's
// mirror, closing the record -> save -> replay loop.
//
//   record_save (sink):   sealed pack --shared dump--> <base>.xex1
//   record_replay (source): <base>.xex1 --shared parse--> sealed pack -> emit
//
// The file is parsed by xex1_pack_parse.hpp — the SAME untrusted-disk edge the
// host-side loader uses (magic/version gate, ingress canonicalization, tagged
// entry walk with tag/value agreement enforced). This plugin only REBUILDS:
// every parsed entry goes through the host builder (PackOut), because a plugin
// must not mint host pool handles / packs itself — that is exactly why parse
// and build are split (see xex1_pack_parse.hpp banner).
//
// Fidelity: the reserved $channel/$seq entries are restored FIRST (from the
// frame header the sink lifted them into), then every frame entry in wire
// order except $origin, which is replaced with replay before seal.
// Copies: file bytes -> pack arena / image pool is ONE unavoidable ingress
// copy; after seal() the pack flows through dispatch zero-copy (handle only).
//
// Driving model (mirrors json_source): each process() call replays the NEXT
// file (lexicographic order) and returns a small ack Record — the payload
// rides the pack plane, not the Record. A parse failure emits a sealed $fault
// pack (fail loud, the pilot convention) and the ack carries the reason; the
// cursor still advances so one bad file cannot wedge a loop.
//
// Config (set_def / UI):
//   - dir:     directory scanned for *.xex1 (non-recursive)
//   - loop:    wrap to the first file after the last (default false)
//   - enabled: gate (default true)
// Exchange commands: {"command":"rewind"} rescans + restarts; get_status;
// {"command":"emit_file","value":"<path>"[,"sha256":"<hash>"]} emits that one dump now,
// whatever `dir`, the cursor and `enabled` say, under a fresh trigger id that it returns: a
// tool drives the replay frame by frame and finds the result that belongs to it. It emits
// the whole dump or nothing.
//
// A save bundle's frame may be compressed (.xex1z) or kept as JPEG (.xex1j): both are read
// like an .xex1. The hash is the one of the .xex1 file. A JPEG frame cannot have it, so the
// reply says "lossy":<quality> instead.
//

#include <xi/xi_abi.hpp>
#include <xi/xi_pack_contract.hpp>  // reserved keys: xi::pack_contract::kChannel/kSeq
#include "yyjson.h"                // def/command parsing, like record_save
#include "xex1_pack_parse.hpp"     // xi::xex1::parse_frame_v3 — the shared parse
#include "bundle_codec.hpp"        // compressed frames of a save bundle

#include <algorithm>
#include <chrono>
#include <cstdint>
#include <filesystem>
#include <fstream>
#include <random>
#include <string>
#include <thread>
#include <vector>

class RecordReplay : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    // v12: the xi.pack@1 door is THE data plane and record_replay's per-frame
    // tick. Each tick replays the NEXT file (lexicographic order) as a sealed
    // pack emitted into host dispatch; `out` seals empty (the source ack) and the
    // tick input `in` is ignored — the payload rides emit(). A parse failure
    // emits a sealed $fault pack (fail loud) and the cursor still advances so one
    // bad file cannot wedge a loop.
    void process(xi::PackIn& /*input*/, xi::PackOut& /*out*/) override {
        if (!enabled_)     return;
        if (dir_.empty())  return;
        if (!pack_iface()) return;   // no pack plane, no replay: pack-native by design

        if (!scanned_) rescan_();
        if (position_ >= files_.size()) {
            if (loop_ && !files_.empty()) position_ = 0;
            else return;             // no .xex1 files, or end of files
        }

        const std::string path = files_[position_];
        ++position_;
        const std::string err = emit_file_(path, {}, XI_TRIGGER_NULL);
        if (err.empty()) return;
        // Fail loud on the pack plane (pilot convention): the consumer gets a
        // sealed $fault pack to route to a verdict. The cursor has advanced,
        // so a corrupt file cannot wedge the sequence.
        xi::PackOut f = new_pack();
        if (!f.valid()) return;
        const auto u8 = std::filesystem::path(path).filename().generic_u8string();
        f.str("file", std::string(u8.begin(), u8.end()));
        f.str(xi::pack_contract::kOrigin.data(), xi::pack_contract::kOriginReplay);
        f.fault("bad_replay_file", "file", err);
        emit(std::move(f));
    }

    // Emit one dump, whole. Returns "" or why nothing was emitted.
    std::string emit_file_(const std::filesystem::path& path, const std::string& sha256, xi_trigger_id id, int* lossy = nullptr) {
        xi::xex1::ParsedFrame pf = read_frame_(path, sha256, lossy);
        if (!pf.ok) return pf.error.empty() ? "bad_replay_file" : pf.error;

        xi::PackOut f = new_pack();
        if (!f.valid()) return "no pack plane";

        // Restore the reserved entries the sink LIFTED into the frame header,
        // first — so a pack that carried them round-trips entry-for-entry. F5:
        // inject ONLY when the file actually carried them (pf.has_*); a pack that
        // never had $channel/$seq must replay WITHOUT them, not gain a spurious
        // ""/0 pair that inflates its entry count.
        if (pf.has_channel) f.str(xi::pack_contract::kChannel, pf.channel);
        if (pf.has_seq)     f.i64(xi::pack_contract::kSeq, (int64_t)pf.seq);

        // Rebuild every frame entry in wire order, typed by its on-wire tag.
        int want = (pf.has_channel ? 1 : 0) + (pf.has_seq ? 1 : 0) + 1;   // + $origin
        for (const xi::xex1::ParsedEntry& e : pf.entries) {
            if (e.key == xi::pack_contract::kOrigin) continue;
            ++want;
            const uint8_t* vp = pf.at(e.off);
            const size_t   vn = e.len;
            switch (e.tag) {
                case XI_PACK_TAG_I64: {
                    xi::mp::Reader r(vp, vn); xi::mp::Element v; r.next(v);
                    f.i64(e.key.c_str(), v.kind == xi::mp::Kind::UInt ? (int64_t)v.u : v.i);
                    break;
                }
                case XI_PACK_TAG_F64: {
                    xi::mp::Reader r(vp, vn); xi::mp::Element v; r.next(v);
                    f.f64(e.key.c_str(), v.d);
                    break;
                }
                case XI_PACK_TAG_BOOL: {
                    xi::mp::Reader r(vp, vn); xi::mp::Element v; r.next(v);
                    f.boolean(e.key.c_str(), v.b);
                    break;
                }
                case XI_PACK_TAG_STR: {
                    xi::mp::Reader r(vp, vn); xi::mp::Element v; r.next(v);
                    f.str(e.key.c_str(), std::string_view((const char*)v.data, v.len));
                    break;
                }
                case XI_PACK_TAG_BIN: {
                    xi::mp::Reader r(vp, vn); xi::mp::Element v; r.next(v);
                    f.bin(e.key.c_str(), v.data, v.len);
                    break;
                }
                case XI_PACK_TAG_MP:
                    f.mp(e.key.c_str(), vp, vn);   // canonical nested bytes, verbatim
                    break;
                case XI_PACK_TAG_BLOB: {
                    // Self-describing blob (spec 30): the parser blob_head_validate'd
                    // the whole buffer; extract the descriptor + payload and rebuild
                    // via the @4 blob door (PackOut::blob mints + copies). The
                    // rebuilt buffer is byte-identical (deterministic head).
                    const uint8_t* buf = pf.at(e.blob_off);
                    const uint32_t desc_len = xi::pack_mp_detail::get_u32_le(buf + 4);
                    const uint64_t payload_off = xi::blob_payload_off(desc_len);
                    if (!f.blob(e.key.c_str(), buf + 8, (int32_t)desc_len,
                                buf + payload_off, (int64_t)((uint64_t)e.blob_len - payload_off)))
                        return "cannot rebuild the entry '" + e.key + "' (out of image memory, or a host without blobs)";
                    break;
                }
                default: break;   // unreachable: the parser refused unknown tags
            }
        }
        f.str(xi::pack_contract::kOrigin.data(), xi::pack_contract::kOriginReplay);
        // Seal + hand to host dispatch (the graph's pack door). The other adders report
        // nothing, so count what is in the pack before it goes out.
        const xi_pack_v1* fi = pack_iface();
        const xi_pack_handle h = f.seal();
        const int got = h == XI_PACK_NULL ? -1 : fi->count(h);
        if (got == want) fi->emit_pack(name().c_str(), id, h, 0);
        if (h != XI_PACK_NULL) fi->release(h);
        if (got != want) return "the rebuilt pack has " + std::to_string(got) + " of " + std::to_string(want) + " entries";
        return {};
    }

    // A file that is not there is something else than one that cannot be opened right now (a
    // virus scanner, a copy in progress): only the second is worth waiting for. And a frame of a
    // bundle that is still being written may have got its other form since: then `path` is that one.
    static std::string find_(std::filesystem::path& path) {
        namespace fs = std::filesystem;
        for (int tries = 0, absent = 0; tries < 50; ++tries) {
            if (std::ifstream(path, std::ios::binary)) return {};
            std::error_code ec;
            if (fs::status(path, ec).type() != fs::file_type::not_found) {
                std::this_thread::sleep_for(std::chrono::milliseconds(20));
                continue;
            }
            auto other = path;
            bool found = false;
            for (auto* e : {".xex1", ".xex1z", ".xex1j"})
                if (!found && fs::exists(other.replace_extension(e), ec)) { path = other; found = true; }
            if (!found && ++absent == 3) return "the file is missing";   // three looks: it may change form in between
        }
        return "the file is there but cannot be opened (in use, or no permission)";
    }

    static xi::xex1::ParsedFrame read_frame_(std::filesystem::path path, const std::string& sha256, int* lossy) {
        if (auto why = find_(path); !why.empty()) {
            xi::xex1::ParsedFrame none;
            none.error = why;
            return none;
        }
        const auto ext = path.extension();
        if (ext != ".xex1z" && ext != ".xex1j") return xi::xex1::parse_frame_v3_file(path, sha256);
        xi::xex1::ParsedFrame pf;
        try {
            std::ifstream in(path, std::ios::binary | std::ios::ate);
            const std::streamoff size = in ? (std::streamoff)in.tellg() : -1;
            if (size < 0 || (uint64_t)size > xi::xex1::parse_detail::kPoolMaxBytes * 4) { pf.error = "cannot read the file"; return pf; }
            xi::bundle_codec::Bytes file((size_t)size);
            in.seekg(0);
            if (!in.read(reinterpret_cast<char*>(file.data()), size)) { pf.error = "cannot read the file"; return pf; }
            auto d = xi::bundle_codec::decode(file.data(), file.size());
            if (!d.error.empty()) { pf.error = d.error; return pf; }
            if (lossy) *lossy = d.quality;
            if (!d.quality && !sha256.empty() && xi::sha256::sha256_bytes(d.raw.data(), d.raw.size()) != sha256) {
                pf.error = "the file does not match its hash";
                return pf;
            }
            return xi::xex1::parse_frame_v3(d.raw.data(), d.raw.size());
        } catch (const std::exception& e) { pf.error = e.what(); }
        return pf;
    }

    std::string exchange(const std::string& cmd) override {
        yyjson_doc* doc = yyjson_read(cmd.c_str(), cmd.size(), 0);
        yyjson_val* p = doc ? yyjson_doc_get_root(doc) : nullptr;
        if (!p) { yyjson_doc_free(doc); return get_def(); }
        yyjson_val* c = yyjson_obj_get(p, "command");
        yyjson_val* v = yyjson_obj_get(p, "value");
        if (c && yyjson_is_str(c)) {
            std::string command = yyjson_get_str(c);
            if (command == "emit_file") {
                const std::string file = v && yyjson_is_str(v) ? yyjson_get_str(v) : "";
                yyjson_val* hash = yyjson_obj_get(p, "sha256");
                const std::string sha256 = yyjson_is_str(hash) ? yyjson_get_str(hash) : "";
                yyjson_doc_free(doc);
                static std::random_device rd;
                auto u64 = [] { return (uint64_t)rd() << 32 | rd(); };
                const xi_trigger_id id{u64() | 1, u64()};
                char hex[33];   // as run_result writes it
                std::snprintf(hex, sizeof hex, "%016llx%016llx", (unsigned long long)id.hi, (unsigned long long)id.lo);
                int lossy = 0;
                const std::string err = file.empty() ? "value: the path of an .xex1 file"
                                      : !pack_iface() ? "no pack plane"
                                      : emit_file_(std::u8string(file.begin(), file.end()), sha256, id, &lossy);
                return err.empty() ? "{\"emitted\":true,\"trigger_id\":\"" + std::string(hex) + "\"" +
                                         (lossy ? ",\"lossy\":" + std::to_string(lossy) : "") + "}"
                                   : "{\"emitted\":false,\"error\":\"" + escape_for_json(err) + "\"}";
            }
            if (command == "rewind") {
                rescan_();
            } else if (command == "set_dir" && v && yyjson_is_str(v)) {
                dir_ = yyjson_get_str(v);
                rescan_();
            } else if (command == "set_loop" && v) {
                loop_ = yyjson_get_bool(v);
            } else if (command == "set_enabled" && v) {
                enabled_ = yyjson_get_bool(v);
            }
            // get_status falls through to get_def() below
        }
        yyjson_doc_free(doc);
        return get_def();
    }

    std::string get_def() const override {
        char buf[1024];
        std::snprintf(buf, sizeof(buf),
            R"({"dir":"%s","loop":%s,"enabled":%s,"position":%d,"total":%d})",
            escape_for_json(dir_).c_str(),
            loop_ ? "true" : "false",
            enabled_ ? "true" : "false",
            (int)position_, (int)files_.size());
        return buf;
    }

    bool set_def(const std::string& json) override {
        yyjson_doc* doc = yyjson_read(json.c_str(), json.size(), 0);
        yyjson_val* p = doc ? yyjson_doc_get_root(doc) : nullptr;
        if (!p) { yyjson_doc_free(doc); return false; }
        yyjson_val* d = yyjson_obj_get(p, "dir");
        if (d && yyjson_is_str(d)) {
            std::string nd = yyjson_get_str(d);
            if (nd != dir_) { dir_ = std::move(nd); scanned_ = false; position_ = 0; }
        }
        yyjson_val* lp = yyjson_obj_get(p, "loop");    if (lp) loop_ = yyjson_get_bool(lp);
        yyjson_val* en = yyjson_obj_get(p, "enabled"); if (en) enabled_ = yyjson_get_bool(en);
        yyjson_doc_free(doc);
        return true;
    }

private:
    // Scan dir_ for *.xex1, *.xex1z and *.xex1j (non-recursive), lexicographic order, cursor
    // to 0. A frame that is there twice (a bundle between two steps) counts once, the best one.
    void rescan_() {
        files_.clear();
        position_ = 0;
        scanned_ = true;
        std::error_code ec;
        for (const auto& de : std::filesystem::directory_iterator(dir_, ec)) {
            if (!de.is_regular_file(ec)) continue;
            if (const auto ext = de.path().extension(); ext == ".xex1" || ext == ".xex1z" || ext == ".xex1j")
                files_.push_back(de.path().generic_string());
        }
        std::sort(files_.begin(), files_.end());
        const auto stem = [](const std::string& f) { return std::string_view(f).substr(0, f.rfind(".xex1")); };
        for (size_t i = 1; i < files_.size();) {   // sorted: x.xex1, x.xex1j, x.xex1z
            if (stem(files_[i]) != stem(files_[i - 1])) { ++i; continue; }
            if (files_[i].ends_with('z') && files_[i - 1].ends_with('j')) std::swap(files_[i], files_[i - 1]);
            files_.erase(files_.begin() + (std::ptrdiff_t)i);
        }
    }

    static std::string escape_for_json(const std::string& s) {
        std::string out;
        for (char c : s) {
            if (c == '"' || c == '\\') { out.push_back('\\'); }
            if (c == '\n') { out += "\\n"; continue; }
            out.push_back(c);
        }
        return out;
    }

    std::string dir_;
    bool enabled_ = true;
    bool loop_ = false;
    bool scanned_ = false;
    size_t position_ = 0;              // index of the NEXT file to replay
    std::vector<std::string> files_;   // sorted *.xex1 paths from the last scan
};

XI_PLUGIN_IMPL(RecordReplay)
// v12: publish the xi.pack@1 door — THE data plane. The host ticks this door
// once per frame; record_replay ignores the tick input and EMITS the next
// replayed .xex1 file as a sealed pack through the host xi.pack@1 iface
// (new_pack + emit), the same emit path mock_camera / synced_stereo take.
XI_PLUGIN_PACK_DOOR(RecordReplay)
