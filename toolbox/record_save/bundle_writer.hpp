#pragma once
// bundle_writer.hpp — record_save's save bundle (xi.bundle/1, docs/contracts/bundle.md):
// every run_result with the pack the script attached, plus the config it ran with, so
// tools/xi_repro.py can run the same frames again offline and compare the codes.
//
// Threads: on_event() runs on the instance's delivery thread and only queues (a retained
// pack ref + the event text). One writer thread does everything slow: encoding, hashing,
// files, and the blocking get_config_gen call. No dispatch thread ever comes here. When
// the writer falls `max_frames` behind, the frame is recorded without its pack and counted.
//
// Crash safety: every file but records.jsonl is named after the SHA-256 of its content and
// written with a temp name + rename BEFORE the record that names it. So a record never
// names a file that was not completely written, and a torn record line is not valid JSON.

#include <xi/xi_abi.hpp>
#include <xi/xi_atomic_io.hpp>
#include <xi/xi_control.hpp>
#include <xi/xi_json_escape.hpp>
#include <xi/xi_pack_contract.hpp>
#include <xi/xi_sha256.hpp>
#include <xi/xi_thread.hpp>
#include <yyjson.h>

#include "xex1_pack_dump.hpp"

#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <deque>
#include <filesystem>
#include <fstream>
#include <map>
#include <mutex>
#include <optional>
#include <set>
#include <stdexcept>
#include <string>
#include <string_view>
#include <system_error>
#include <thread>
#include <utility>
#include <vector>

namespace fs = std::filesystem;

class BundleWriter {
public:
    ~BundleWriter() { stop(); }

    // From a plugin entry point. `dir` "" = off. Takes effect after what is queued.
    void configure(const xi_host_api* host, const xi_pack_v1* pack, const xi_pack_v4* pack4,
                   const std::string& dir, int max_frames, bool non_live) {
        ctl_.bind(host);
        health_.bind(host);
        {
            std::lock_guard<std::mutex> g(mu_);
            if (!pack_) { pack_ = pack; pack4_ = pack4; }   // before the first event; never changes
            max_frames_ = max_frames;
            non_live_ = non_live;
        }
        if (!pack) return;   // no pack plane: nothing to save
        if (dir.empty()) sub_.unsubscribe();
        if (dir != dir_) {
            dir_ = dir;
            if (!writer_.joinable() && !dir.empty())
                writer_ = xi::spawn_worker("record_save-bundle", [this] { run_(); });
            push_({Item::Open, dir, XI_PACK_NULL, {}});
        }
        if (!dir.empty() && !sub_.active()) {
            const int rc = sub_.subscribe(host, "run_result,config", [this](const xi::HostEvent& e) { on_event_(e); });
            if (rc) fail_("cannot subscribe to xi.events@1 (" + std::to_string(rc) + ")");
        }
    }

    // {"active":..,"dir":..,"records":..,"frames":..,"skipped":{reason:n},"queued":..,"error":..}
    std::string status_json() {
        std::lock_guard<std::mutex> g(mu_);
        std::string o = "{\"active\":";
        o += dir_.empty() || !open_ ? "false" : "true";
        o += ",\"dir\":" + xi::json_escape(dir_);
        o += ",\"records\":" + std::to_string(records_) + ",\"frames\":" + std::to_string(frames_);
        uint64_t total = 0;
        std::string by;
        for (auto& [why, n] : skipped_) {
            total += n;
            by += (by.empty() ? "" : ",") + xi::json_escape(why) + ":" + std::to_string(n);
        }
        o += ",\"skipped\":" + std::to_string(total) + ",\"skipped_by\":{" + by + "}";
        o += ",\"queued\":" + std::to_string(queue_.size()) + ",\"error\":" + xi::json_escape(error_) + "}";
        return o;
    }

    // Destructor only (the host has ended the subscription and wakes a blocked call()).
    void stop() {
        {
            std::lock_guard<std::mutex> g(mu_);
            stop_at_ = std::chrono::steady_clock::now() + std::chrono::seconds(2);
            stopping_ = true;
        }
        cv_.notify_all();
        if (writer_.joinable()) writer_.join();
        for (auto& i : queue_) if (i.pack != XI_PACK_NULL) pack_->release(i.pack);
        queue_.clear();
    }

private:
    struct Item {
        enum Kind { Open, Config, Result } kind;
        std::string    text;                  // Open: the folder; else the event envelope
        xi_pack_handle pack = XI_PACK_NULL;   // our ref
        std::string    skip;                  // why the pack is not here
    };
    static constexpr size_t kMaxItems = 20000;   // events waiting, with or without a pack

    void push_(Item i) {
        { std::lock_guard<std::mutex> g(mu_); queue_.push_back(std::move(i)); }
        cv_.notify_one();
    }

    // Delivery thread: must stay short.
    void on_event_(const xi::HostEvent& e) {
        if (e.json.rfind("{\"seq\":", 0) != 0) return;   // a notice; the helper resumes by itself
        const auto head = e.json.substr(0, 256);
        const bool config = head.find("\"kind\":\"config\"") != std::string_view::npos;
        {
            std::lock_guard<std::mutex> g(mu_);
            if (stopping_) return;
            if (queue_.size() >= kMaxItems) { ++skipped_["overload"]; overloaded_(); return; }
            Item i{config ? Item::Config : Item::Result, std::string(e.json), XI_PACK_NULL, {}};
            if (!config && e.pack != XI_PACK_NULL) {
                if (packs_queued_ >= max_frames_) { i.skip = "overload"; overloaded_(); }
                else { pack_->retain(e.pack); i.pack = e.pack; ++packs_queued_; }
            }
            queue_.push_back(std::move(i));
        }
        cv_.notify_one();
    }

    void overloaded_() {   // under mu_
        overload_at_ = std::chrono::steady_clock::now();
        if (!std::exchange(overload_, true)) report_();
    }

    // ---- writer thread --------------------------------------------------------------
    void run_() {
        for (;;) {
            Item i;
            bool late = false;
            {
                std::unique_lock<std::mutex> g(mu_);
                cv_.wait_for(g, std::chrono::seconds(1), [&] { return stopping_ || !queue_.empty(); });
                // Healthy again only after a while without a skip, so a watcher sees it.
                if (overload_ && std::chrono::steady_clock::now() - overload_at_ > std::chrono::seconds(3)) {
                    overload_ = false;
                    report_();
                }
                if (queue_.empty()) {
                    if (stopping_) break;
                    continue;
                }
                i = std::move(queue_.front());
                queue_.pop_front();
                late = stopping_ && std::chrono::steady_clock::now() > stop_at_;
            }
            try {
                if (i.kind == Item::Open) open_dir_(i.text);
                else if (!log_.is_open()) {}
                else if (i.kind == Item::Config) config_event_(i.text);
                else {
                    if (late) i.skip = "shutdown";
                    result_(i);
                }
            } catch (const std::exception& e) { fail_(e.what()); }
            std::lock_guard<std::mutex> g(mu_);
            if (i.pack != XI_PACK_NULL) { pack_->release(i.pack); --packs_queued_; }
        }
        if (last_ != XI_PACK_NULL) pack_->release(last_);
    }

    void open_dir_(const std::string& dir) {
        if (log_.is_open()) log_.close();
        configs_.clear();
        forget_last_();
        { std::lock_guard<std::mutex> g(mu_); open_ = false; }
        if (dir.empty()) return;
        root_ = u8path_(dir);
        std::error_code ec;
        for (auto* d : {"frames", "configs", "defs", "scripts"}) {
            fs::create_directories(root_ / d, ec);
            if (ec) throw std::runtime_error("cannot create " + dir + ": " + ec.message());
        }
        const auto head = root_ / "bundle.json";
        if (auto have = read_(head)) {
            if (have->find("\"xi.bundle/1\"") == std::string::npos)
                throw std::runtime_error(dir + " is not an xi.bundle/1 folder");
        } else if (!xi::atomic_write(head, std::string("{\"schema\":\"xi.bundle/1\"}\n")))
            throw std::runtime_error("cannot write in " + dir);
        // A crash can leave half a line: end it, so the next record starts its own.
        const auto path = root_ / "records.jsonl";
        char last = '\n';
        if (std::ifstream in(path, std::ios::binary | std::ios::ate); in && in.tellg() > 0) {
            in.seekg(-1, std::ios::end);
            in.get(last);
        }
        log_.open(path, std::ios::binary | std::ios::app);
        if (last != '\n') log_ << '\n' << std::flush;
        if (!log_) throw std::runtime_error("cannot open records.jsonl in " + dir);
        std::lock_guard<std::mutex> g(mu_);
        open_ = true;
        error_.clear();
        report_();
    }

    void append_(const std::string& line) {
        log_ << line << '\n' << std::flush;
        if (!log_) { log_.clear(); throw std::runtime_error("cannot append to records.jsonl (disk full?)"); }
    }

    // A config change: what is cached may no longer be the whole picture (an instance that
    // no generation covers yet), so ask again. Logged: a change that landed DURING a run
    // explains a difference later.
    void config_event_(const std::string& text) {
        configs_.clear();
        Doc d(text);
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        if (!yyjson_is_true(yyjson_obj_get(data, "ok"))) return;
        append_("{\"type\":\"config\"," + ids_(d.root) + ",\"target\":" + xi::json_escape(str_(data, "target")) +
                ",\"op\":" + xi::json_escape(str_(data, "op")) + ",\"def_gen\":" + num_(data, "def_gen") + "}");
    }

    void result_(Item& i) {
        Doc d(i.text);
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        if (!yyjson_is_obj(data)) return;
        const std::string origin = str_(data, "$origin");
        bool non_live;
        { std::lock_guard<std::mutex> g(mu_); non_live = non_live_; }
        if (!origin.empty() && origin != xi::pack_contract::kOriginLive && !non_live) return;

        std::string frame, config, why = i.skip;
        if (str_(data, "class") == "dropped") why = "dropped";   // it never ran
        else if (why.empty() && i.pack == XI_PACK_NULL)
            why = yyjson_is_true(yyjson_obj_get(yyjson_obj_get(d.root, "pack"), "expired")) ? "pack_expired" : "no_pack";
        std::string note;
        if (why.empty()) {
            try { frame = frame_(i.pack); }
            catch (const std::exception& e) { why = "write_failed"; note = e.what(); }
        }
        if (why.empty()) {
            try { config = config_(data); }
            catch (const std::exception& e) { why = "no_config"; note = e.what(); }
        }
        std::string line = "{\"type\":\"frame\"," + ids_(d.root);
        if (!frame.empty())  line += ",\"frame\":\"" + frame + "\"";
        if (!config.empty()) line += ",\"config\":\"" + config + "\"";
        if (!why.empty())    line += ",\"skip\":" + xi::json_escape(why);
        if (!note.empty())   line += ",\"note\":" + xi::json_escape(note);
        size_t n = 0;
        char* raw = yyjson_val_write(data, 0, &n);
        if (raw) { line.append(",\"result\":").append(raw, n); std::free(raw); }
        append_(line + "}");
        std::lock_guard<std::mutex> g(mu_);
        ++records_;
        if (why.empty()) ++frames_; else ++skipped_[why];
        if (!note.empty()) { error_ = why + ": " + note; report_(); }
        else if (why.empty() && !error_.empty()) { error_.clear(); report_(); }
    }

    // The attached pack as one canonical XEX1-v3 file. Workflows that share a source
    // attach the same pack: encoded once, stored once.
    std::string frame_(xi_pack_handle h) {
        if (h == last_) return last_hash_;
        const xi::PackIn in(pack_, h, pack4_);
        namespace pc = xi::pack_contract;
        const std::string channel(in.str(pc::kChannel).value_or(""));
        const auto bytes = xi::xex1::encode_pack_v3(in, channel, (uint64_t)in.i64_or(pc::kSeq, 0),
                                                    in.has(pc::kChannel), in.has(pc::kSeq));
        const auto hash = put_("frames", ".xex1", {reinterpret_cast<const char*>(bytes.data()), bytes.size()});
        forget_last_();
        pack_->retain(h);   // keeps the handle from meaning another pack while we compare with it
        last_ = h;
        last_hash_ = hash;
        return hash;
    }
    void forget_last_() {
        if (last_ != XI_PACK_NULL) pack_->release(last_);
        last_ = XI_PACK_NULL;
    }

    // Content-addressed put. Returns the hash.
    std::string put_(const char* dir, const char* ext, std::string_view bytes) {
        auto hash = xi::sha256::sha256_bytes(bytes.data(), bytes.size());
        const auto path = root_ / dir / (hash + ext);
        if (auto have = read_(path); have && *have == bytes) return hash;
        if (!xi::atomic_write(path, bytes)) throw std::runtime_error(std::string("cannot write ") + dir + "/" + hash + ext);
        return hash;
    }

    // The config snapshot of the run: asked for AFTER the run (get_config_gen) and at the
    // first frame of each generation, so it is far younger than anything retention removes.
    std::string config_(yyjson_val* result) {
        yyjson_val* prov = yyjson_obj_get(result, "prov");
        const std::string wf = str_(prov, "workflow");
        yyjson_val* gen = yyjson_obj_get(prov, "wf_gen");
        if (wf.empty() || !yyjson_is_uint(gen)) throw std::runtime_error("the result has no wf_gen (config history off?)");
        const auto key = wf + "\n" + std::to_string(yyjson_get_uint(gen));
        if (auto it = configs_.find(key); it != configs_.end()) return it->second;
        const std::string args = "{\"workflow\":" + xi::json_escape(wf) + ",\"gen\":" + std::to_string(yyjson_get_uint(gen)) + "}";
        xi::ControlReply r;
        for (int i = 0; i < 3; ++i) {
            r = ctl_.call(xi::ControlClient::command("get_config_gen", args), 30000);
            if (r.ok() || (r.rc < 0 && r.rc != XI_CTRL_ETIMEDOUT && r.rc != XI_CTRL_EBUSY)) break;
            std::this_thread::sleep_for(std::chrono::milliseconds(50));
        }
        Doc d(r.rsp);
        if (!r.ok()) throw std::runtime_error(r.rc == 0 ? str_(d.root, "error") : "get_config_gen: " + std::to_string(r.rc));
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        yyjson_val* script = yyjson_obj_get(data, "script");

        std::set<std::string> plugins;
        std::string targets;
        size_t i, n;
        yyjson_val* t;
        yyjson_arr_foreach(yyjson_obj_get(data, "targets"), i, n, t) {
            size_t len = 0;
            char* raw = yyjson_val_write(yyjson_obj_get(t, "def"), YYJSON_WRITE_ALLOW_INVALID_UNICODE, &len);
            if (!raw) throw std::runtime_error("get_config_gen: a def is missing");
            const std::string def(raw, len);
            std::free(raw);
            const auto plugin = str_(t, "plugin");
            if (!plugin.empty()) plugins.insert(plugin);
            targets += (targets.empty() ? "" : ",") + std::string("{\"name\":") + xi::json_escape(str_(t, "name")) +
                       ",\"plugin\":" + xi::json_escape(plugin) + ",\"def\":\"" + put_("defs", ".json", def) + "\"}";
        }
        const auto source = str_(script, "source_hash");
        const auto archive = str_(script, "archive");
        std::string text = "{\"schema\":\"xi.bundle-config/1\",\"script\":";
        if (source.empty() || archive.empty()) text += "null";
        else {
            put_script_(source, u8path_(archive));
            text += "{\"source_hash\":\"" + source + "\",\"main\":" + xi::json_escape(str_(script, "main")) + "}";
        }
        text += ",\"targets\":[" + targets + "],\"plugins\":[" + plugins_json_(plugins) + "]}\n";
        return configs_[key] = put_("configs", ".json", text);
    }

    void put_script_(const std::string& hash, const fs::path& archive) {
        const auto dest = root_ / "scripts" / hash;
        std::error_code ec;
        if (fs::is_directory(dest, ec)) return;
        auto tmp = dest;
        tmp += ".tmp";
        fs::remove_all(tmp, ec);
        fs::copy(archive, tmp, fs::copy_options::recursive, ec);
        if (!ec) fs::rename(tmp, dest, ec);
        if (ec) throw std::runtime_error("cannot copy the script source: " + ec.message());
    }

    // Name, version and DLL hash of each plugin the config uses.
    std::string plugins_json_(const std::set<std::string>& names) {
        const auto r = ctl_.call(xi::ControlClient::command("list_plugins"), 30000);
        Doc d(r.rsp);
        std::map<std::string, std::string> folders;
        size_t i, n;
        yyjson_val* p;
        yyjson_arr_foreach(yyjson_obj_get(d.root, "data"), i, n, p) folders[str_(p, "name")] = str_(p, "folder");
        std::string o;
        for (auto& name : names) {
            std::string version, hash;
            if (auto f = folders.find(name); f != folders.end()) {
                if (auto manifest = read_(u8path_(f->second) / "plugin.json")) {
                    Doc m(*manifest);
                    version = str_(m.root, "version");
                    if (auto dll = str_(m.root, "dll"); !dll.empty()) hash = dll_hash_(u8path_(f->second) / u8path_(dll));
                }
            }
            o += (o.empty() ? "" : ",") + std::string("{\"name\":") + xi::json_escape(name) +
                 ",\"version\":" + xi::json_escape(version) + ",\"dll_sha256\":" + xi::json_escape(hash) + "}";
        }
        return o;
    }
    std::string dll_hash_(const fs::path& dll) {
        std::error_code ec;
        const auto key = std::make_pair(dll, fs::last_write_time(dll, ec));
        if (auto it = dlls_.find(key); it != dlls_.end()) return it->second;
        auto bytes = read_(dll);
        return dlls_[key] = bytes ? xi::sha256::sha256_bytes(bytes->data(), bytes->size()) : std::string();
    }

    // ---- small helpers --------------------------------------------------------------
    struct Doc {
        explicit Doc(const std::string& s) : d(yyjson_read(s.data(), s.size(), 0)), root(yyjson_doc_get_root(d)) {}
        ~Doc() { yyjson_doc_free(d); }
        Doc(const Doc&) = delete;
        Doc& operator=(const Doc&) = delete;
        yyjson_doc* d;
        yyjson_val* root;
    };
    static std::string str_(yyjson_val* o, const char* k) {
        yyjson_val* v = yyjson_obj_get(o, k);
        return yyjson_is_str(v) ? std::string(yyjson_get_str(v), yyjson_get_len(v)) : std::string();
    }
    static std::string num_(yyjson_val* o, const char* k) { return std::to_string(yyjson_get_uint(yyjson_obj_get(o, k))); }
    static std::string ids_(yyjson_val* e) {
        return "\"boot_id\":" + xi::json_escape(str_(e, "boot_id")) + ",\"seq\":" + num_(e, "seq") + ",\"ts_ms\":" + num_(e, "ts_ms");
    }
    static fs::path u8path_(const std::string& s) { return fs::path(std::u8string(s.begin(), s.end())); }
    static std::optional<std::string> read_(const fs::path& p) {
        std::ifstream in(p, std::ios::binary);
        if (!in) return std::nullopt;
        return std::string(std::istreambuf_iterator<char>(in), {});
    }
    void fail_(const std::string& what) {
        std::lock_guard<std::mutex> g(mu_);
        error_ = what;
        report_();
    }
    // Under mu_. Health row of the instance: frames that were not saved must be seen.
    void report_() {
        if (!error_.empty()) health_.report(XI_HEALTH_DEGRADED, "bundle_write_failed", error_.c_str());
        else if (overload_) health_.report(XI_HEALTH_DEGRADED, "bundle_overload",
                                           "the saver cannot keep up: frames are skipped (bundle_status counts them)");
        else health_.report(XI_HEALTH_OK);
    }

    xi::ControlClient     ctl_;
    xi::EventSubscription sub_;
    xi::HealthSelf        health_;
    std::string           dir_;        // entry points only (serialized by the host)
    std::thread           writer_;

    std::mutex              mu_;       // everything up to overload_at_
    std::condition_variable cv_;
    std::deque<Item>        queue_;
    const xi_pack_v1*       pack_ = nullptr;
    const xi_pack_v4*       pack4_ = nullptr;
    int                     max_frames_ = 64, packs_queued_ = 0;
    bool                    non_live_ = false, open_ = false, overload_ = false, stopping_ = false;
    uint64_t                records_ = 0, frames_ = 0;
    std::map<std::string, uint64_t> skipped_;
    std::string             error_;
    std::chrono::steady_clock::time_point stop_at_, overload_at_;

    // Writer thread only.
    fs::path       root_;
    std::ofstream  log_;
    xi_pack_handle last_ = XI_PACK_NULL;
    std::string    last_hash_;
    std::map<std::string, std::string> configs_;   // workflow + wf_gen -> config hash
    std::map<std::pair<fs::path, fs::file_time_type>, std::string> dlls_;
};
