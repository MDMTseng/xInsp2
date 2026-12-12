#pragma once
// EXPERIMENTAL — Step Map transport, script side (work package P1; contract:
// docs/roadmap/step-map-ui/contract.md §2.5–§2.6 and §2.9).
//
// xi_step_transport.hpp — how a script's step trace and step images LEAVE the
// script. The step markers, arena and the xi.trace/1 encoder are xi_step.hpp
// (package P0); this header is the part P0 calls at the edges:
//
//   Gate            is anyone watching "xi.steps" / "xi.show:<path>"? (D5)
//   plan_run()      level + rate + product path for one finished run (D3)
//   push_trace()    the staged trace pack to expose and/or the product sink
//   format_diag() / publish_diag()
//                   a crashed run's trace, at once, through expose publish_diag
//   push_show_image()
//                   one step image to ui-egress, tagged with run + run_uid (D6)
//   format_run_uid()
//                   "<dll nonce hex>-<run>" (D13)
//
// No core change: everything rides public script API (xi::use(...).push /
// exchange, the xi.cap@1 funnel, ScriptPackBuilder) plus the expose gate word
// (xi_expose_gate.hpp), which expose hands out through an exchange.
//
// HOT PATH. Steady state, the per-run cost of the gate is one acquire load of
// the gate word plus a compare (Gate::sync). The subscribed set is re-queried
// through an exchange ONLY when expose's generation moved — never per probe
// (D5). No allocation unless the set changed. An image show costs one relaxed
// load while no show channel is subscribed; pixels are copied only for a
// matched (subscribed) show.
//
// FAIL MODES. A sink that does not hand out a gate word (not expose, an older
// expose, no such instance) falls back to a re-query at most once per second;
// "xi.steps" is then treated as subscribed (fail OPEN, the phase-1 rule — the
// push of a missing instance is warned once by xi::use) and no show channel is
// (fail CLOSED: no pixel copies without a known subscriber).
//
// SHOW PATHS. A show subscription is "xi.show:<concrete step path>" (contract
// §1 grammar): scope segments "name[i]" ("<async>" has no index), the step
// segment "name[#n][~k]". Names are matched in their escaped form (%XX, see
// escape rules in contract §1). Wildcards "[*]" are deferred (D13) — such a
// subscription never matches here. "#n" is IGNORED by the matcher: the runtime
// cannot know a site's source-order duplicate number (the consumer assigns it
// from the scan), so "name#2" matches every site named "name" in that
// iteration; the image carries its "site" (file:line) and the viewer drops an
// image whose site is not the node's site (contract §2.9).
//
#include "xi_expose_gate.hpp"
#include "xi_image.hpp"
#include "xi_script_pack.hpp"   // ScriptPackBuilder + xi_use.hpp (xi::use, g_use_*)

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <memory>
#include <mutex>
#include <random>
#include <string>
#include <string_view>
#include <vector>

namespace xi::step_tx {

constexpr const char kStepsChannel[] = "xi.steps";
constexpr const char kShowPrefix[]   = "xi.show:";

// ---- run_uid (D13: a random 64-bit nonce per script DLL load + run_id) ------
inline uint64_t dll_nonce() noexcept {
    static const uint64_t n = []() noexcept {
        uint64_t v = 0;
        try {
            std::random_device rd;
            v = (uint64_t(rd()) << 32) ^ uint64_t(rd());
        } catch (...) {}
        v ^= (uint64_t)std::chrono::steady_clock::now().time_since_epoch().count();
        v ^= (uint64_t)reinterpret_cast<uintptr_t>(&v) * 0x9E3779B97F4A7C15ull;
        return v ? v : 1;
    }();
    return n;
}
// Writes "<16 hex>-<run>" (NUL-terminated); returns its length (0 if no room).
inline int format_run_uid(char* out, size_t cap, long long run) noexcept {
    const int n = std::snprintf(out, cap, "%016llx-%lld", (unsigned long long)dll_nonce(), run);
    return (n > 0 && (size_t)n < cap) ? n : 0;
}

// ---- escaped-name compare (contract §1: reserved chars and % become %XX) ----
inline bool is_reserved_name_char(char c) noexcept {
    return c == '/' || c == '[' || c == ']' || c == '#' || c == ':' || c == '~' || c == '|' || c == '%';
}
// raw name vs its escaped wire form, without building the escaped string.
inline bool eq_escaped(const char* raw, std::string_view esc) noexcept {
    static constexpr char kHex[] = "0123456789ABCDEF";
    size_t j = 0;
    for (const char* p = raw; *p; ++p) {
        const unsigned char c = (unsigned char)*p;
        if (is_reserved_name_char((char)c)) {
            if (j + 3 > esc.size() || esc[j] != '%' || esc[j + 1] != kHex[c >> 4] ||
                esc[j + 2] != kHex[c & 15]) return false;
            j += 3;
        } else {
            if (j >= esc.size() || (unsigned char)esc[j] != c) return false;
            ++j;
        }
    }
    return j == esc.size();
}

// ---- a parsed exact show subscription --------------------------------------
struct ShowSub {
    std::string channel;                          // the full "xi.show:<path>" as subscribed
    std::vector<std::string_view> scope;          // escaped scope names (views into channel)
    std::vector<int> idx;                         // iteration index per scope (-1 for <async>)
    std::string_view step;                        // escaped step name (no #n / ~k)
    int dup = 1;                                  // "#n" (parsed, not matched — see header)
    int k = 1;                                    // "~k" occurrence
};

// Parse "xi.show:<path>"; false for anything else, malformed, or a wildcard.
inline bool parse_show_channel(std::string channel, ShowSub& out) {
    constexpr size_t P = sizeof(kShowPrefix) - 1;
    if (channel.size() <= P || channel.compare(0, P, kShowPrefix) != 0) return false;
    out = ShowSub{};
    out.channel = std::move(channel);
    std::string_view rest(out.channel);
    rest.remove_prefix(P);
    auto parse_int = [](std::string_view s, int& v) {
        if (s.empty() || s.size() > 9) return false;
        v = 0;
        for (char c : s) { if (c < '0' || c > '9') return false; v = v * 10 + (c - '0'); }
        return true;
    };
    while (true) {
        const size_t slash = rest.find('/');
        std::string_view seg = rest.substr(0, slash);
        if (seg.empty()) return false;
        if (slash == std::string_view::npos) {           // the step segment
            const size_t tilde = seg.rfind('~');
            if (tilde != std::string_view::npos) {
                if (!parse_int(seg.substr(tilde + 1), out.k) || out.k < 1) return false;
                seg = seg.substr(0, tilde);
            }
            const size_t hash = seg.rfind('#');
            if (hash != std::string_view::npos) {
                if (!parse_int(seg.substr(hash + 1), out.dup) || out.dup < 1) return false;
                seg = seg.substr(0, hash);
            }
            if (seg.empty() || seg.find_first_of("[]") != std::string_view::npos) return false;
            out.step = seg;
            return true;
        }
        if (seg == "<async>") {
            out.scope.push_back(seg);
            out.idx.push_back(-1);
        } else {
            const size_t lb = seg.find('[');
            if (lb == 0 || lb == std::string_view::npos || seg.back() != ']') return false;
            int i = 0;
            if (!parse_int(seg.substr(lb + 1, seg.size() - lb - 2), i)) return false;   // "[*]" fails here
            out.scope.push_back(seg.substr(0, lb));
            out.idx.push_back(i);
        }
        rest.remove_prefix(slash + 1);
    }
}

// Where an image show happens, as P0's runtime knows it (raw, unescaped names).
struct ShowSite {
    const char*        step  = nullptr;   // step name
    int                k     = 1;         // occurrence in this iteration
    int                depth = 0;         // scope levels
    const char* const* scope = nullptr;   // scope names, outermost first ("<async>" allowed)
    const int*         idx   = nullptr;   // iteration index per level
};

inline bool show_matches(const ShowSub& s, const ShowSite& at) noexcept {
    if ((int)s.scope.size() != at.depth || s.k != at.k || !at.step) return false;
    for (int d = 0; d < at.depth; ++d) {
        if (!eq_escaped(at.scope[d], s.scope[d])) return false;
        if (s.idx[d] >= 0 && s.idx[d] != at.idx[d]) return false;
    }
    return eq_escaped(at.step, s.step);
}

// ---- tiny JSON readers for expose's replies (cold path only) ---------------
namespace detail {
inline void put_utf8(std::string& o, uint32_t cp) {
    if (cp < 0x80) o += (char)cp;
    else if (cp < 0x800) { o += (char)(0xC0 | (cp >> 6)); o += (char)(0x80 | (cp & 63)); }
    else if (cp < 0x10000) { o += (char)(0xE0 | (cp >> 12)); o += (char)(0x80 | ((cp >> 6) & 63)); o += (char)(0x80 | (cp & 63)); }
    else { o += (char)(0xF0 | (cp >> 18)); o += (char)(0x80 | ((cp >> 12) & 63)); o += (char)(0x80 | ((cp >> 6) & 63)); o += (char)(0x80 | (cp & 63)); }
}
// Read a JSON string starting at s[i] == '"'; advances i past the closing quote.
inline bool read_json_str(std::string_view s, size_t& i, std::string& out) {
    out.clear();
    if (i >= s.size() || s[i] != '"') return false;
    auto hex4 = [&](size_t at, uint32_t& v) {
        if (at + 4 > s.size()) return false;
        v = 0;
        for (size_t q = at; q < at + 4; ++q) {
            const char c = s[q];
            v <<= 4;
            if (c >= '0' && c <= '9') v |= c - '0';
            else if (c >= 'a' && c <= 'f') v |= c - 'a' + 10;
            else if (c >= 'A' && c <= 'F') v |= c - 'A' + 10;
            else return false;
        }
        return true;
    };
    for (++i; i < s.size(); ++i) {
        const char c = s[i];
        if (c == '"') { ++i; return true; }
        if (c != '\\') { out += c; continue; }
        if (++i >= s.size()) return false;
        switch (s[i]) {
            case 'n': out += '\n'; break;
            case 'r': out += '\r'; break;
            case 't': out += '\t'; break;
            case 'b': out += '\b'; break;
            case 'f': out += '\f'; break;
            case 'u': {
                uint32_t cp = 0;
                if (!hex4(i + 1, cp)) return false;
                i += 4;
                if (cp >= 0xD800 && cp < 0xDC00 && i + 6 < s.size() && s[i + 1] == '\\' && s[i + 2] == 'u') {
                    uint32_t lo = 0;
                    if (hex4(i + 3, lo) && lo >= 0xDC00 && lo < 0xE000) {
                        cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00);
                        i += 6;
                    }
                }
                put_utf8(out, cp);
                break;
            }
            default: out += s[i];   // \" \\ \/
        }
    }
    return false;
}
// The string array under "key":[...]; false if the key is absent / not an array.
inline bool read_str_array(std::string_view s, const char* key, std::vector<std::string>& out) {
    out.clear();
    std::string pat = std::string("\"") + key + "\":";
    size_t i = s.find(pat);
    if (i == std::string_view::npos) return false;
    i += pat.size();
    while (i < s.size() && s[i] == ' ') ++i;
    if (i >= s.size() || s[i] != '[') return false;
    ++i;
    std::string v;
    while (i < s.size()) {
        while (i < s.size() && (s[i] == ' ' || s[i] == ',')) ++i;
        if (i < s.size() && s[i] == ']') return true;
        if (!read_json_str(s, i, v)) return false;
        out.push_back(v);
    }
    return false;
}
inline bool read_u64(std::string_view s, const char* key, uint64_t& v) {
    std::string pat = std::string("\"") + key + "\":";
    size_t i = s.find(pat);
    if (i == std::string_view::npos) return false;
    i += pat.size();
    if (i < s.size() && s[i] == '"') ++i;   // tolerate a quoted number / hex string
    v = 0;
    bool any = false;
    for (; i < s.size(); ++i) {
        const char c = s[i];
        if (c >= '0' && c <= '9') { v = v * 10 + (c - '0'); any = true; }
        else break;
    }
    return any;
}
inline bool read_hex(std::string_view s, const char* key, uint64_t& v) {
    std::string pat = std::string("\"") + key + "\":\"";
    size_t i = s.find(pat);
    if (i == std::string_view::npos) return false;
    i += pat.size();
    v = 0;
    bool any = false;
    for (; i < s.size() && s[i] != '"'; ++i) {
        const char c = s[i];
        v <<= 4;
        if (c >= '0' && c <= '9') v |= c - '0';
        else if (c >= 'a' && c <= 'f') v |= c - 'a' + 10;
        else if (c >= 'A' && c <= 'F') v |= c - 'A' + 10;
        else return false;
        any = true;
    }
    return any;
}
inline long long mono_ms() noexcept {
    return std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::steady_clock::now().time_since_epoch()).count();
}
}  // namespace detail

// ---- the subscription gate (D5) --------------------------------------------
// One per live sink (the expose instance). Thread-safe: any number of runs ask
// concurrently; one thread refreshes at a time (the others use the previous
// answer — the "new subscriber sees it from the next run" rule).
class Gate {
public:
    struct Snap {
        uint64_t             gen = 0;
        bool                 steps = false;     // "xi.steps" subscribed
        std::vector<ShowSub> shows;             // exact show subscriptions
    };
    // A matched show channel; keeps its snapshot alive while held.
    struct ShowMatch {
        std::shared_ptr<const Snap> snap;
        const ShowSub*              sub = nullptr;
        explicit operator bool() const noexcept { return sub != nullptr; }
        const std::string& channel() const noexcept { return sub->channel; }
    };

    explicit Gate(std::string sink) : sink_(std::move(sink)) {}
    Gate(const Gate&) = delete;
    Gate& operator=(const Gate&) = delete;

    // Per run (steady state: one acquire load + compare).
    bool steps_wanted() { sync(); return steps_.load(std::memory_order_relaxed); }
    // Per image show: one relaxed load when no show channel is subscribed.
    // Call sync() (or steps_wanted()) once per run first.
    bool any_show() const noexcept { return any_show_.load(std::memory_order_relaxed); }
    ShowMatch match_show(const ShowSite& at) const {
        ShowMatch m;
        if (!any_show()) return m;
        m.snap = snap_.load(std::memory_order_acquire);
        if (!m.snap) return m;
        for (const ShowSub& s : m.snap->shows)
            if (show_matches(s, at)) { m.sub = &s; return m; }
        m.snap.reset();
        return m;
    }

    // Re-query the subscribed set iff expose's generation moved.
    void sync() {
        const ExposeGateWord* w = word_.load(std::memory_order_acquire);
        if (w) {
            const uint64_t g = w->gen.load(std::memory_order_acquire);
            if (g == seen_gen_.load(std::memory_order_relaxed) &&
                !w->dead.load(std::memory_order_relaxed)) return;          // hot path
        } else if (detail::mono_ms() < retry_at_ms_.load(std::memory_order_relaxed)) {
            return;                                                       // fallback TTL
        }
        refresh_();
    }

    // Diagnostics / tests.
    uint64_t refreshes() const noexcept { return refreshes_.load(std::memory_order_relaxed); }
    bool     has_word() const noexcept { return word_.load(std::memory_order_relaxed) != nullptr; }
    const std::string& sink() const noexcept { return sink_; }

private:
    void refresh_() {
        std::unique_lock<std::mutex> lk(mu_, std::try_to_lock);
        if (!lk.owns_lock()) return;                       // another thread refreshes
        refreshes_.fetch_add(1, std::memory_order_relaxed);
        UseProxy& sink = ::xi::use(sink_);
        const ExposeGateWord* w = word_.load(std::memory_order_acquire);
        if (w && w->dead.load(std::memory_order_acquire)) {
            word_.store(nullptr, std::memory_order_release);
            w = nullptr;
        }
        if (!w) {                                          // (re-)acquire the gate word
            const std::string r = sink.exchange("{\"command\":\"gate\"}");
            uint64_t addr = 0, magic = 0;
            if (detail::read_hex(r, "word", addr) && detail::read_u64(r, "magic", magic) &&
                magic == kExposeGateMagic && addr) {
                auto* cand = reinterpret_cast<const ExposeGateWord*>((uintptr_t)addr);
                if (cand->magic == kExposeGateMagic) w = cand;
            }
            word_.store(w, std::memory_order_release);
        }
        if (!w) {                                          // no gate: fail-open steps, no shows
            publish_(0, true, {});
            retry_at_ms_.store(detail::mono_ms() + 1000, std::memory_order_relaxed);
            return;
        }
        const uint64_t g = w->gen.load(std::memory_order_acquire);   // BEFORE the query
        const std::string r = sink.exchange("{\"command\":\"subscribed\",\"prefix\":\"xi.\"}");
        std::vector<std::string> chans;
        if (!detail::read_str_array(r, "subscribed", chans)) {
            publish_(g, true, {});                         // unexpected reply: fail open
            seen_gen_.store(g, std::memory_order_relaxed);
            return;
        }
        bool steps = false;
        std::vector<ShowSub> shows;
        // ShowSub holds string_views into its own `channel`: parse IN PLACE and
        // never move an element (a short, SSO channel such as "xi.show:取像"
        // would leave the views dangling). The vector itself is only moved.
        shows.reserve(chans.size());
        for (auto& c : chans) {
            if (c == kStepsChannel) { steps = true; continue; }
            shows.emplace_back();
            if (!parse_show_channel(std::move(c), shows.back())) shows.pop_back();
        }
        publish_(g, steps, std::move(shows));
        seen_gen_.store(g, std::memory_order_relaxed);
    }
    void publish_(uint64_t g, bool steps, std::vector<ShowSub> shows) {
        auto s = std::make_shared<Snap>();
        s->gen = g;
        s->steps = steps;
        s->shows = std::move(shows);
        const bool any = !s->shows.empty();
        snap_.store(std::shared_ptr<const Snap>(std::move(s)), std::memory_order_release);
        steps_.store(steps, std::memory_order_relaxed);
        any_show_.store(any, std::memory_order_relaxed);
    }

    std::string                              sink_;
    std::mutex                               mu_;
    std::atomic<const ExposeGateWord*>       word_{nullptr};
    std::atomic<uint64_t>                    seen_gen_{~0ull};
    std::atomic<long long>                   retry_at_ms_{0};
    std::atomic<bool>                        steps_{false};
    std::atomic<bool>                        any_show_{false};
    std::atomic<std::shared_ptr<const Snap>> snap_;
    std::atomic<uint64_t>                    refreshes_{0};
};

// The gate for a sink name (one per name per script DLL; a cold lookup —
// callers cache the reference). Gates live as long as the script DLL. A script
// has one live sink in practice; past 16 distinct names a new gate is made per
// call (correct, just not cached).
inline Gate& gate(const char* sink) {
    static std::mutex mu;
    static Gate* gates[16] = {};
    std::lock_guard<std::mutex> lk(mu);
    for (Gate*& g : gates) {
        if (!g) { g = new Gate(sink ? sink : ""); return *g; }
        if (g->sink() == (sink ? sink : "")) return *g;
    }
    return *new Gate(sink ? sink : "");
}

// ---- levels, rate, product path (D3, contract §2.5) ------------------------
enum class Level : uint8_t { off = 0, summary = 1, full = 2 };
enum class Outcome : uint8_t { ok = 0, ng = 1, error = 2 };

inline const char* level_name(Level l) noexcept {
    return l == Level::full ? "full" : l == Level::summary ? "summary" : "off";
}

struct Policy {
    Level       level        = Level::summary;   // for an OK run
    bool        full_on_fail = true;             // NG / error run -> full
    double      ok_max_hz    = 10;               // OK runs; <= 0 = unlimited
    const char* product_sink = nullptr;          // instance that gets every sent trace
};

// The producer-side rate limit for OK runs (NG and error are always sent).
class Rate {
public:
    // true = this OK run may send. Lock-free; under a race at most one of the
    // concurrent runs in the same window wins.
    bool admit(double max_hz, long long now_us) noexcept {
        if (max_hz <= 0) return true;
        const long long period = (long long)(1e6 / max_hz);
        long long last = last_us_.load(std::memory_order_relaxed);
        if (last != kNever && now_us - last < period) return false;
        return last_us_.compare_exchange_strong(last, now_us, std::memory_order_relaxed);
    }
    void reset() noexcept { last_us_.store(kNever, std::memory_order_relaxed); }

private:
    static constexpr long long kNever = INT64_MIN;
    std::atomic<long long> last_us_{kNever};
};

struct Plan {
    Level level      = Level::off;   // what to build for the product sink
    Level live_level = Level::off;   // what to build for the live sink: always full
    bool  live    = false;           // push to the live sink ("xi.steps" subscribed)
    bool  product = false;           // push to Policy::product_sink
    bool send() const noexcept { return level != Level::off && (live || product); }
};

// Decide what one finished run sends. `live_wanted` = Gate::steps_wanted().
// level off sends nothing (the guard still writes the verdict) — truly off, no
// NG override. A live viewer (xi.steps subscribed) always gets `full`; `.level`
// applies to the product path only (production with no viewer: summary, full
// on NG/error). The rate slot is consumed only when something is actually sent.
inline Plan plan_run(const Policy& pol, Outcome out, bool live_wanted, Rate& rate,
                     long long now_us) noexcept {
    Plan p;
    if (pol.level == Level::off) return p;
    const bool fail = (out != Outcome::ok);
    p.live    = live_wanted;
    p.product = pol.product_sink && *pol.product_sink;
    if (!p.live && !p.product) return p;
    if (!fail && !rate.admit(pol.ok_max_hz, now_us)) { p.live = p.product = false; return p; }
    p.level = (fail && pol.full_on_fail) ? Level::full : pol.level;
    if (p.live) p.live_level = Level::full;
    return p;
}

// ---- trace packs ------------------------------------------------------------
// One pack shape for the live sink and the product sink (record_save):
//   $channel "xi.steps", $seq run, str trace (xi.trace/1 JSON), str level,
//   str run_uid, i64 verdict (the run's verdict code, 0 = none) — the last
//   three let a consumer filter without parsing the trace.
inline ScriptPack build_trace_pack(std::string_view json, long long run, std::string_view run_uid,
                                   Level level, int64_t verdict) {
    ScriptPackBuilder b;
    if (!b.valid()) return {};
    b.add_str("$channel", kStepsChannel);
    b.add_i64("$seq", (int64_t)run);
    b.add_str("trace", json);
    b.add_str("level", level_name(level));
    b.add_str("run_uid", run_uid);
    b.add_i64("verdict", verdict);
    return b.seal();
}
// Staged push (host flushes it after the run; dropped if the run crashed).
inline bool push_trace(const char* sink, const ScriptPack& p) {
    if (!sink || !*sink || !p) return false;
    return ::xi::use(sink).push(p);
}

// ---- crash path (contract §2.6: preformatted, no allocation on unwind) -----
// Format {command:"publish_diag",channel:"xi.steps",seq:N,values:{trace:"…",
// run_uid:"…"}} into `out`. Returns the length (NUL-terminated), 0 if it does
// not fit — then the caller sends a smaller trace or nothing.
inline size_t format_diag(char* out, size_t cap, std::string_view json, long long run,
                          std::string_view run_uid) noexcept {
    size_t n = 0;
    auto put = [&](const char* s, size_t len) {
        if (n + len >= cap) { n = cap; return; }
        std::memcpy(out + n, s, len);
        n += len;
    };
    auto put_esc = [&](std::string_view s) {
        static constexpr char kHex[] = "0123456789abcdef";
        put("\"", 1);
        for (char ch : s) {
            const unsigned char c = (unsigned char)ch;
            if (c == '"') put("\\\"", 2);
            else if (c == '\\') put("\\\\", 2);
            else if (c == '\n') put("\\n", 2);
            else if (c == '\r') put("\\r", 2);
            else if (c == '\t') put("\\t", 2);
            else if (c < 0x20) { char u[6] = {'\\', 'u', '0', '0', kHex[c >> 4], kHex[c & 15]}; put(u, 6); }
            else put(&ch, 1);
        }
        put("\"", 1);
    };
    if (!out || cap < 2) return 0;
    static constexpr char kHead[] = "{\"command\":\"publish_diag\",\"channel\":\"xi.steps\",\"seq\":";
    put(kHead, sizeof(kHead) - 1);
    char num[24];
    const int k = std::snprintf(num, sizeof(num), "%lld", run);
    put(num, k > 0 ? (size_t)k : 0);
    put(",\"values\":{\"trace\":", 19);
    put_esc(json);
    put(",\"run_uid\":", 11);
    put_esc(run_uid);
    put("}}", 2);
    if (n >= cap) return 0;
    out[n] = '\0';
    return n;
}
// Send a formatted command through the raw exchange door (no std::string on
// the script side). `reply` is caller storage (64 bytes is enough). true iff
// expose pushed the frame (a subscriber was there).
inline bool publish_diag(const char* sink, const char* cmd, char* reply, int reply_cap) noexcept {
    auto fn = reinterpret_cast<UseExchangeFn>(g_use_exchange_fn_);
    if (!fn || !sink || !cmd || !reply || reply_cap < 2) return false;
    const int n = fn(sink, cmd, reply, reply_cap - 1);
    if (n <= 0) return false;
    reply[n < reply_cap ? n : reply_cap - 1] = '\0';
    return std::strstr(reply, "\"pushed\":true") != nullptr;
}

// ---- step images through ui-egress (D6) -------------------------------------
// Called ONLY for a matched show (Gate::match_show): this is where pixels are
// copied (into the pack). ui-egress keeps a latest-wins slot per (channel, key),
// encodes at the UI rate and hands the frame to expose, which pushes it to the
// show channel's subscribers. The frame carries seq = run, str run_uid, site,
// key. false when there is no xi.ui.egress provider (no ui_egress instance /
// autoload) — nothing is copied then.
inline bool push_show_image(const Gate::ShowMatch& m, const char* key, long long run,
                            std::string_view run_uid, std::string_view site, const Image& img) {
    if (!m || !key || !img.read() || img.width <= 0 || img.height <= 0 || img.channels <= 0)
        return false;
    auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
    if (!host || !host->get_interface) return false;
    static const xi_cap_v1* cap = static_cast<const xi_cap_v1*>(host->get_interface("xi.cap", 1));
    static const xi_pack_v1* pk = static_cast<const xi_pack_v1*>(host->get_interface("xi.pack", 1));
    if (!cap || !pk || !cap->available("xi.ui.egress")) return false;
    ScriptPackBuilder b;
    if (!b.valid()) return false;
    b.add_str("$channel", m.channel());
    b.add_str("$key", key);
    b.add_i64("$seq", (int64_t)run);
    b.add_str("run_uid", run_uid);
    b.add_str("site", site);
    b.add_image("image", img);
    ScriptPack p = b.seal();
    if (!p) return false;
    xi_pack_handle out = XI_PACK_NULL;
    const int32_t rc = cap->call("xi.ui.egress", p.handle(), &out);
    if (out != XI_PACK_NULL) pk->release(out);
    return rc >= 0;
}

}  // namespace xi::step_tx
