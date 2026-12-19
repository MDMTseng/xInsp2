#pragma once
//
// xi_plugin_harness.hpp — a test host for ONE plugin DLL (native plugin tests).
//
// Loads the DLL with the real ImagePool host and the host pack ABI (the wiring
// of sdk/host_mock/xi_run_plugin), drives the xi.pack@1 door, and stands in for
// expose + imgcodec with a fake xi.cap plane (xi.ui.sink + xi.jpeg.encode) so
// the frames a plugin publishes on ui/<instance> can be read back.
//
//   #include <xi_plugin_harness.hpp>          // xinsp2_add_plugin_test adds the path
//   xi::testing::Harness h(MY_PLUGIN_DLL);    // exits(2) with a message on failure
//   void* inst = h.create("m0");
//   h.set_def(inst, R"({"threshold":128})");   // 0 = accepted
//   auto in = h.input();                      // an xi::PackOut on the host planes
//   xi::testing::add_image(in, "frame", w, h_, 1, px.data());
//   xi::pose::write(in, "part", pose);        // any PackOut writer works
//   auto out = h.run(inst, in);               // owning result pack
//   XI_EXPECT(out.in().f64("mean").value_or(0) > 100);
//   XI_EXPECT_EQ(out.fault(), "");            // "$fault" code, "" when none
//   std::puts(out.json().c_str());            // scalar entries as flat JSON
//   h.ui.subscribed = true;                   // a viewer is now watching
//   ... h.ui.frames                           // XEX1 bytes sent to xi.ui.sink
//   h.destroy(inst);
//
// Staged plugins (XI_PLUGIN_STAGED): h.staged() says whether the DLL exports
// prepare/commit; h.prepare(inst, def) stages, h.commit(inst) makes it live,
// h.drop(inst) discards what is staged. Each returns the ABI value (0 = ok).
//
// Limits: ONE Harness per process (the fake cap plane is a plain C callback
// table); a second one exits(2). exchange/get_def start with a 64 KiB buffer
// and grow to the size the plugin reports. The DLL is unloaded on destruction.
// Host side: this header includes core headers, so it is for test executables,
// never for the plugin DLL itself.
//
#include <xi/xi_abi.h>
#include <xi/xi_abi.hpp>
#include <xi/xi_dynlib.hpp>
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_image_pool.hpp>
#include <xi/xi_json_escape.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_pack_contract.hpp>

#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <string_view>
#include <vector>

namespace xi::testing {

// The fake xi.ui.sink: `subscribed` is the probe answer, `frames` every frame
// pushed (raw XEX1 bytes, oldest first).
struct UiSink {
    bool subscribed = false;
    std::vector<std::string> frames;
    bool any_contains(std::string_view needle) const {
        for (const auto& f : frames) if (f.find(needle) != std::string::npos) return true;
        return false;
    }
};

// A u8 image as a self-describing xi/image blob entry.
inline bool add_image(PackOut& out, const char* key, int w, int h, int c, const void* px) {
    auto d = u8_image_desc(w, h, c);
    return out.blob(key, d.data(), int32_t(d.size()), px, int64_t(w) * h * c);
}

// The scalar entries of a pack (i64, f64, str, bool) as one flat JSON object,
// in pack order. Other tags render as their tag name in a string ("<mp>").
inline std::string pack_json(const xi_pack_v1* fi, xi_pack_handle p) {
    std::string j = "{";
    const int n = (fi && p) ? fi->count(p) : 0;
    for (int i = 0; i < n; ++i) {
        int32_t kl = 0;
        const char* kp = fi->key_at(p, i, &kl);
        if (!kp) continue;
        const std::string key(kp, size_t(kl));
        std::string val;
        switch (fi->tag_at(p, i)) {
            case XI_PACK_TAG_I64: { int64_t v = 0; fi->get_i64(p, key.c_str(), &v); val = std::to_string(v); break; }
            case XI_PACK_TAG_F64: { double v = 0; fi->get_f64(p, key.c_str(), &v);
                                    char b[40]; std::snprintf(b, sizeof b, "%.17g", v); val = b; break; }
            case XI_PACK_TAG_STR: { const char* s = nullptr; int32_t sl = 0; fi->get_str(p, key.c_str(), &s, &sl);
                                    val = json_escape(std::string_view(s ? s : "", s ? size_t(sl) : 0)); break; }
            case XI_PACK_TAG_BOOL: { int32_t v = 0; fi->get_bool && fi->get_bool(p, key.c_str(), &v); val = v ? "true" : "false"; break; }
            case XI_PACK_TAG_MP:   val = "\"<mp>\""; break;
            case XI_PACK_TAG_BLOB: val = "\"<blob>\""; break;
            default:               val = "\"<bin>\""; break;
        }
        if (j.size() > 1) j += ',';
        j += json_escape(key) + ':' + val;
    }
    return j + '}';
}

// An owned result pack (released on destruction).
class Pack {
public:
    Pack(const xi_pack_v1* fi, const xi_pack_v4* fi4, xi_pack_handle h) : fi_(fi), fi4_(fi4), h_(h) {}
    Pack(Pack&& o) noexcept : fi_(o.fi_), fi4_(o.fi4_), h_(o.h_) { o.h_ = XI_PACK_NULL; }
    Pack(const Pack&) = delete;
    Pack& operator=(const Pack&) = delete;
    ~Pack() { if (h_ != XI_PACK_NULL) fi_->release(h_); }
    xi_pack_handle handle() const { return h_; }
    PackIn in() const { return PackIn(fi_, h_, fi4_); }
    std::string json() const { return pack_json(fi_, h_); }
    // The "$fault" reason code, "" when the pack is not a fault.
    std::string fault() const {
        auto s = in().str(pack_contract::kFault);
        return s ? std::string(*s) : std::string();
    }
private:
    const xi_pack_v1* fi_;
    const xi_pack_v4* fi4_;
    xi_pack_handle h_;
};

class Harness {
public:
    explicit Harness(const char* dll_path, int abi = XI_ABI_VERSION) {
        install_pack_abi();
        fi  = pack_v1_iface();
        fi4 = pack_v4_iface();
        host_ = ImagePool::make_host_api();
        real_iface_() = host_.get_interface;
        host_.get_interface = &iface_;
        if (self_()) die_("only one Harness per process; already loaded before", dll_path);
        self_() = this;
        // The DLL's own folder is searched for its dependencies (a third-party
        // DLL next to the plugin), as the host does for plugin folders.
        std::string native(dll_path);
#ifdef _WIN32
        for (char& ch : native) if (ch == '/') ch = '\\';   // the flag wants a native absolute path
#endif
        HMODULE dll = LoadLibraryExA(native.c_str(), nullptr,
                                     LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR | LOAD_LIBRARY_SEARCH_DEFAULT_DIRS);
        if (!dll) dll = LoadLibraryA(dll_path);
        if (!dll) die_("cannot load", dll_path);
        dll_ = dll;
        auto ver = (int (*)())GetProcAddress(dll, "xi_plugin_abi_version");
        if (!ver || ver() != abi) die_("plugin ABI differs from the expected", dll_path);
        create_   = (xi_plugin_create_fn)GetProcAddress(dll, "xi_plugin_create");
        destroy_  = (xi_plugin_destroy_fn)GetProcAddress(dll, "xi_plugin_destroy");
        set_def_  = (xi_plugin_set_def_fn)GetProcAddress(dll, "xi_plugin_set_def");
        get_def_  = (xi_plugin_get_def_fn)GetProcAddress(dll, "xi_plugin_get_def");
        exchange_ = (xi_plugin_exchange_fn)GetProcAddress(dll, "xi_plugin_exchange");
        prepare_  = (xi_plugin_prepare_fn)GetProcAddress(dll, "xi_plugin_prepare");
        commit_   = (xi_plugin_commit_fn)GetProcAddress(dll, "xi_plugin_commit");
        auto gi = (xi_plugin_get_interface_fn)GetProcAddress(dll, "xi_plugin_get_interface");
        door_ = gi ? static_cast<const xi_pack_proc_v1*>(gi("xi.pack", 1)) : nullptr;
        if (!create_ || !destroy_ || !door_) die_("missing xi_plugin_create/destroy or the xi.pack@1 door in", dll_path);
    }
    Harness(const Harness&) = delete;
    Harness& operator=(const Harness&) = delete;
    ~Harness() {
        if (dll_) FreeLibrary(dll_);
        if (self_() == this) self_() = nullptr;
    }

    const xi_pack_v1* fi = nullptr;
    const xi_pack_v4* fi4 = nullptr;
    UiSink ui;
    const xi_host_api* host() const { return &host_; }

    void* create(const char* name) { return create_(&host_, name); }
    void  destroy(void* inst) { destroy_(inst); }
    // The plugin's set_def return value: 0 = accepted, negative = refused.
    int set_def(void* inst, const std::string& json) { return set_def_ ? set_def_(inst, json.c_str()) : -1; }
    // Staged config swap (ABI v7/v13). Not staged (no exports): returns kNotStaged.
    static constexpr int kNotStaged = -100;
    bool staged() const { return prepare_ && commit_; }
    int prepare(void* inst, const std::string& def, const std::string& folder = "") {
        return prepare_ ? prepare_(inst, def.c_str(), folder.c_str()) : kNotStaged;
    }
    int commit(void* inst) { return commit_ ? commit_(inst) : kNotStaged; }
    // Discard the staged def (the host does this when a later change replaces it).
    int drop(void* inst) { return prepare_ ? prepare_(inst, nullptr, nullptr) : kNotStaged; }

    std::string get_def(void* inst) {
        if (!get_def_) return {};
        return grow_([&](char* b, int n) { return get_def_(inst, b, n); });
    }
    std::string exchange(void* inst, const std::string& cmd) {
        if (!exchange_) return {};
        // The command runs once: a reply that does not fit is kept by the plugin and
        // fetched with cmd == NULL (xi_kept_reply.hpp), never by running it again.
        std::vector<char> buf(xi::detail::kExchangeInitialCap);
        int n = exchange_(inst, cmd.c_str(), buf.data(), int(buf.size()));
        if (n < 0)
            n = xi::detail::fetch_kept_reply(buf, n, xi::detail::kKeptReplyHeadroom,
                [&](char* b, int len) { return exchange_(inst, nullptr, b, len); },
                [&] { exchange_(inst, nullptr, nullptr, 0); });
        return n > 0 ? std::string(buf.data(), size_t(n)) : std::string();
    }

    PackOut input() const { return PackOut(fi, fi4); }
    // Seal `in`, run it through the door, release the input; own the result.
    Pack run(void* inst, PackOut& in) {
        xi_pack_handle h = in.seal();
        xi_pack_handle out = door_->process(inst, h);
        if (h != XI_PACK_NULL) fi->release(h);
        return Pack(fi, fi4, out);
    }

private:
    static Harness*& self_() { static Harness* h = nullptr; return h; }
    using IfaceFn = const void* (*)(const char*, uint32_t);
    static IfaceFn& real_iface_() { static IfaceFn f = nullptr; return f; }

    static int32_t cap_call_(const char* name, xi_pack_handle in, xi_pack_handle* out) {
        *out = XI_PACK_NULL;
        Harness* h = self_();
        if (!h) return -1;
        const xi_pack_v1* fi = h->fi;
        if (std::strcmp(name, "xi.ui.sink") == 0) {
            const void* p = nullptr; int32_t n = 0;
            if (fi->get_bin(in, "frame", &p, &n) && n > 0)
                h->ui.frames.emplace_back(static_cast<const char*>(p), size_t(n));
            xi_pack_builder b = fi->builder_new();
            fi->builder_add_i64(b, "subscribed", h->ui.subscribed ? 1 : 0);
            *out = fi->builder_seal(b);
            return 0;
        }
        if (std::strcmp(name, "xi.jpeg.encode") == 0) {
            const uint8_t jpeg[4] = {0xFF, 0xD8, 0xFF, 0xD9};   // a stand-in, never decoded
            xi_pack_builder b = fi->builder_new();
            fi->builder_add_bin(b, "jpeg", jpeg, 4);
            *out = fi->builder_seal(b);
            return 0;
        }
        return -1;
    }
    static int32_t cap_available_(const char* name) {
        return std::strcmp(name, "xi.ui.sink") == 0 || std::strcmp(name, "xi.jpeg.encode") == 0;
    }
    static const void* iface_(const char* id, uint32_t v) {
        static const xi_cap_v1 cap{&cap_call_, &cap_available_};
        if (std::strcmp(id, "xi.cap") == 0 && v == 1) return &cap;
        return real_iface_() ? real_iface_()(id, v) : nullptr;
    }
    // get_def answers -n when the buffer is too small (n = bytes needed); it has no
    // side effects, so it is simply asked again.
    static constexpr int kFirstBuffer = (int)xi::detail::kExchangeInitialCap;
    template <class Fn>
    static std::string grow_(Fn fn) {
        std::vector<char> buf(kFirstBuffer);
        for (int tries = 0; tries < 4; ++tries) {
            const int n = fn(buf.data(), int(buf.size()));
            if (n >= 0) return std::string(buf.data(), size_t(n));
            buf.resize(size_t(-n) + 1);
        }
        return {};
    }
    [[noreturn]] static void die_(const char* what, const char* path) {
        std::fprintf(stderr, "xi::testing::Harness: %s %s\n", what, path);
        std::exit(2);
    }

    xi_host_api host_{};
    HMODULE dll_ = nullptr;
    xi_plugin_create_fn   create_ = nullptr;
    xi_plugin_destroy_fn  destroy_ = nullptr;
    xi_plugin_set_def_fn  set_def_ = nullptr;
    xi_plugin_get_def_fn  get_def_ = nullptr;
    xi_plugin_exchange_fn exchange_ = nullptr;
    xi_plugin_prepare_fn  prepare_ = nullptr;
    xi_plugin_commit_fn   commit_ = nullptr;
    const xi_pack_proc_v1* door_ = nullptr;
};

} // namespace xi::testing
