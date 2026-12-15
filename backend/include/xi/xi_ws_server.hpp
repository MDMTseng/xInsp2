#pragma once
//
// xi_ws_server.hpp — minimal multi-client WebSocket server.
//
// Header-only, Windows-only (uses Winsock2). Zero external deps beyond the
// system's schannel-less crypto (we bundle a tiny SHA1 for the handshake).
//
// Scope: localhost, a handful of simultaneous clients (kMaxConns), text + binary
// frames up to 16 MiB (kMaxFrame/kMaxMessage), RFC 6455 handshake. No TLS, no
// extensions, no fragmentation on send (we always send whole messages in one
// frame). This is exactly what xInsp2 needs and nothing more.
//
// SEATS. Every connection has a ConnId and holds one of two seats: exactly ONE
// Control seat (the first connection while it is free, or whoever claim_control()s
// it) and any number of Observer seats. The server only tracks WHO holds the seat;
// what an observer may do is policy in the service layer. A connection can ask to be
// an observer from the start with `?role=observer` on the upgrade URL.
//
// Usage:
//
//   xi::ws::Server srv;
//   srv.on_text   = [](xi::ws::ConnId c, std::string_view s) { ... };
//   srv.on_binary = [](xi::ws::ConnId c, const uint8_t* p, size_t n) { ... };
//   srv.on_open   = [](xi::ws::ConnId c, xi::ws::Seat seat) { ... };
//   srv.on_close  = [](xi::ws::ConnId c, xi::ws::Seat seat) { ... };
//   srv.start(7823);
//   while (srv.is_running()) srv.poll(100);   // 100ms poll interval
//
// Outbound sends are thread-safe AND non-blocking: send_text/send_binary build
// the whole WS frame into one owned buffer and ENQUEUE it on each recipient
// connection's ordered outbound queue, then return. Every connection has its OWN
// long-lived writer thread (spawned at accept, joined at close) that drains its
// queue FIFO and does the only blocking ::send for that socket. This decouples the
// caller (dispatch worker inside the ordered-emit gate) from every client's socket
// drain rate: a slow-but-alive WS client can no longer pin the whole ordered
// inspection lane on its network I/O (red-team RT8 / doc 21 §P2 — see
// docs/new_gen/23-rt8-async-writer.md), and — per-connection queues + per-
// connection byte cap — a slow observer is dropped alone without costing the
// controller a frame. Inbound callbacks still fire on the thread that called poll().
//
// send_* therefore return true on ENQUEUE, not on delivery (a WS send was never a
// delivery guarantee — TCP buffering already meant sent != received). They return
// false only when they reached NO connection (none live / none matched), or the
// outbound byte budget (kOutboundHardCapBytes) was exceeded and the wedged client
// was dropped.
//

#ifdef _WIN32
  #ifndef NOMINMAX
    #define NOMINMAX
  #endif
  #ifndef WIN32_LEAN_AND_MEAN
    #define WIN32_LEAN_AND_MEAN
  #endif
  #define _WINSOCK_DEPRECATED_NO_WARNINGS
  #include <winsock2.h>
  #include <ws2tcpip.h>
  #pragma comment(lib, "Ws2_32.lib")
  using socket_t = SOCKET;
  static constexpr socket_t INVALID_SOCK = INVALID_SOCKET;
  #define CLOSESOCK closesocket
#else
  #include <arpa/inet.h>
  #include <fcntl.h>        // O_NONBLOCK — the busy-reject drain (see poll())
  #include <netinet/in.h>
  #include <netinet/tcp.h>   // TCP_NODELAY
  #include <sys/socket.h>
  #include <unistd.h>
  using socket_t = int;
  static constexpr socket_t INVALID_SOCK = -1;
  #define CLOSESOCK ::close
#endif

#include "xi_b64.hpp"
#include "xi_sha256.hpp"

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <ctime>
#include <deque>
#include <functional>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <string_view>
#include <thread>
#include <vector>

namespace xi::ws {

// ---------- tiny SHA1 (public-domain Steve Reid impl, trimmed) ----------
namespace detail {

struct Sha1 {
    uint32_t state[5];
    uint32_t count[2];
    uint8_t  buffer[64];
};

inline uint32_t rol(uint32_t v, int n) { return (v << n) | (v >> (32 - n)); }

inline void sha1_transform(uint32_t state[5], const uint8_t buffer[64]) {
    uint32_t a, b, c, d, e;
    uint32_t block[16];
    for (int i = 0; i < 16; ++i) {
        block[i] = (uint32_t)buffer[i * 4 + 0] << 24 |
                   (uint32_t)buffer[i * 4 + 1] << 16 |
                   (uint32_t)buffer[i * 4 + 2] << 8  |
                   (uint32_t)buffer[i * 4 + 3];
    }
#define BLK(i) (block[i & 15] = rol(block[(i + 13) & 15] ^ block[(i + 8) & 15] ^ block[(i + 2) & 15] ^ block[i & 15], 1))
#define R0(v, w, x, y, z, i) z += ((w & (x ^ y)) ^ y) + block[i] + 0x5A827999 + rol(v, 5); w = rol(w, 30);
#define R1(v, w, x, y, z, i) z += ((w & (x ^ y)) ^ y) + BLK(i)   + 0x5A827999 + rol(v, 5); w = rol(w, 30);
#define R2(v, w, x, y, z, i) z += (w ^ x ^ y)        + BLK(i)   + 0x6ED9EBA1 + rol(v, 5); w = rol(w, 30);
#define R3(v, w, x, y, z, i) z += (((w | x) & y) | (w & x)) + BLK(i) + 0x8F1BBCDC + rol(v, 5); w = rol(w, 30);
#define R4(v, w, x, y, z, i) z += (w ^ x ^ y)        + BLK(i)   + 0xCA62C1D6 + rol(v, 5); w = rol(w, 30);

    a = state[0]; b = state[1]; c = state[2]; d = state[3]; e = state[4];

    R0(a,b,c,d,e, 0); R0(e,a,b,c,d, 1); R0(d,e,a,b,c, 2); R0(c,d,e,a,b, 3);
    R0(b,c,d,e,a, 4); R0(a,b,c,d,e, 5); R0(e,a,b,c,d, 6); R0(d,e,a,b,c, 7);
    R0(c,d,e,a,b, 8); R0(b,c,d,e,a, 9); R0(a,b,c,d,e,10); R0(e,a,b,c,d,11);
    R0(d,e,a,b,c,12); R0(c,d,e,a,b,13); R0(b,c,d,e,a,14); R0(a,b,c,d,e,15);
    R1(e,a,b,c,d,16); R1(d,e,a,b,c,17); R1(c,d,e,a,b,18); R1(b,c,d,e,a,19);
    R2(a,b,c,d,e,20); R2(e,a,b,c,d,21); R2(d,e,a,b,c,22); R2(c,d,e,a,b,23);
    R2(b,c,d,e,a,24); R2(a,b,c,d,e,25); R2(e,a,b,c,d,26); R2(d,e,a,b,c,27);
    R2(c,d,e,a,b,28); R2(b,c,d,e,a,29); R2(a,b,c,d,e,30); R2(e,a,b,c,d,31);
    R2(d,e,a,b,c,32); R2(c,d,e,a,b,33); R2(b,c,d,e,a,34); R2(a,b,c,d,e,35);
    R2(e,a,b,c,d,36); R2(d,e,a,b,c,37); R2(c,d,e,a,b,38); R2(b,c,d,e,a,39);
    R3(a,b,c,d,e,40); R3(e,a,b,c,d,41); R3(d,e,a,b,c,42); R3(c,d,e,a,b,43);
    R3(b,c,d,e,a,44); R3(a,b,c,d,e,45); R3(e,a,b,c,d,46); R3(d,e,a,b,c,47);
    R3(c,d,e,a,b,48); R3(b,c,d,e,a,49); R3(a,b,c,d,e,50); R3(e,a,b,c,d,51);
    R3(d,e,a,b,c,52); R3(c,d,e,a,b,53); R3(b,c,d,e,a,54); R3(a,b,c,d,e,55);
    R3(e,a,b,c,d,56); R3(d,e,a,b,c,57); R3(c,d,e,a,b,58); R3(b,c,d,e,a,59);
    R4(a,b,c,d,e,60); R4(e,a,b,c,d,61); R4(d,e,a,b,c,62); R4(c,d,e,a,b,63);
    R4(b,c,d,e,a,64); R4(a,b,c,d,e,65); R4(e,a,b,c,d,66); R4(d,e,a,b,c,67);
    R4(c,d,e,a,b,68); R4(b,c,d,e,a,69); R4(a,b,c,d,e,70); R4(e,a,b,c,d,71);
    R4(d,e,a,b,c,72); R4(c,d,e,a,b,73); R4(b,c,d,e,a,74); R4(a,b,c,d,e,75);
    R4(e,a,b,c,d,76); R4(d,e,a,b,c,77); R4(c,d,e,a,b,78); R4(b,c,d,e,a,79);

    state[0] += a; state[1] += b; state[2] += c; state[3] += d; state[4] += e;

#undef BLK
#undef R0
#undef R1
#undef R2
#undef R3
#undef R4
}

inline void sha1_init(Sha1& c) {
    c.state[0] = 0x67452301;
    c.state[1] = 0xEFCDAB89;
    c.state[2] = 0x98BADCFE;
    c.state[3] = 0x10325476;
    c.state[4] = 0xC3D2E1F0;
    c.count[0] = c.count[1] = 0;
}

inline void sha1_update(Sha1& c, const uint8_t* data, size_t len) {
    uint32_t i, j;
    j = c.count[0];
    if ((c.count[0] += (uint32_t)(len << 3)) < j) c.count[1]++;
    c.count[1] += (uint32_t)(len >> 29);
    j = (j >> 3) & 63;
    if ((j + len) > 63) {
        std::memcpy(&c.buffer[j], data, (i = 64 - j));
        sha1_transform(c.state, c.buffer);
        for (; i + 63 < len; i += 64) sha1_transform(c.state, &data[i]);
        j = 0;
    } else {
        i = 0;
    }
    std::memcpy(&c.buffer[j], &data[i], len - i);
}

inline void sha1_final(Sha1& c, uint8_t digest[20]) {
    uint8_t finalcount[8];
    for (int i = 0; i < 8; ++i) {
        finalcount[i] = (uint8_t)((c.count[(i >= 4 ? 0 : 1)] >> ((3 - (i & 3)) * 8)) & 255);
    }
    uint8_t c0 = 0x80;
    sha1_update(c, &c0, 1);
    while ((c.count[0] & 504) != 448) {
        c0 = 0;
        sha1_update(c, &c0, 1);
    }
    sha1_update(c, finalcount, 8);
    for (int i = 0; i < 20; ++i) {
        digest[i] = (uint8_t)((c.state[i >> 2] >> ((3 - (i & 3)) * 8)) & 255);
    }
}

inline std::string sha1(std::string_view s) {
    Sha1 c;
    sha1_init(c);
    sha1_update(c, reinterpret_cast<const uint8_t*>(s.data()), s.size());
    uint8_t digest[20];
    sha1_final(c, digest);
    return std::string(reinterpret_cast<char*>(digest), 20);
}

// base64 encode (fixed 20-byte input is all we need) — one-line forwarder to
// the shared SDK leaf (xi_b64.hpp); the local name is kept for call sites.
inline std::string base64(const uint8_t* in, size_t n) { return xi::b64_encode(in, n); }

inline std::string ws_accept_key(std::string_view sec_key) {
    std::string s = std::string(sec_key) + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
    auto digest = sha1(s);
    return base64(reinterpret_cast<const uint8_t*>(digest.data()), digest.size());
}

inline std::string to_lower(std::string_view s) {
    std::string o(s);
    for (auto& c : o) c = (char)::tolower((unsigned char)c);
    return o;
}

// Round-3 W2 #1: the ONE handshake header extractor. Root cause: the three
// headers the handshake reads (Sec-WebSocket-Key / Authorization /
// X-Xi-Timestamp) each hand-rolled the same find-in-lowercased-request →
// skip OWS → find CRLF → substr → rtrim ritual, and the trim sets were one
// drifted copy away from diverging. `lc` is detail::to_lower(req) (computed
// once by the caller); `name_lc` is the lowercase header name INCLUDING the
// trailing ':'. Leading skip is space/tab (RFC 7230 OWS); the trailing trim
// is the unified, most-correct variant all three copies already agreed on —
// space/tab (OWS) plus a defensive '\r' (unreachable while the value ends at
// the found CRLF, kept so a future caller passing a pre-split line can't
// leak a stray CR). Returns nullopt when the header is absent or unterminated.
inline std::optional<std::string> get_header_(const std::string& lc,
                                              const std::string& req,
                                              const char* name_lc) {
    size_t pos = lc.find(name_lc);
    if (pos == std::string::npos) return std::nullopt;
    pos += std::strlen(name_lc);
    while (pos < req.size() && (req[pos] == ' ' || req[pos] == '\t')) ++pos;
    size_t eol = req.find("\r\n", pos);
    if (eol == std::string::npos) return std::nullopt;
    std::string v = req.substr(pos, eol - pos);
    while (!v.empty() && (v.back() == ' ' || v.back() == '\r' || v.back() == '\t'))
        v.pop_back();
    return v;
}

// Round-3 W2 #2: constant-time equality for handshake credentials. Root
// cause: the HMAC digest check and the plain bearer check carried identical
// inline XOR-fold loops — the one comparison in the tree that must NOT be a
// drifting copy (a "fixed" early-exit variant would reintroduce the timing
// side channel). Length mismatch returns false immediately: the length of
// the expected credential is not secret, only its bytes are.
inline bool ct_equal(std::string_view a, std::string_view b) {
    if (a.size() != b.size()) return false;
    unsigned diff = 0;
    for (size_t i = 0; i < a.size(); ++i)
        diff |= (unsigned char)a[i] ^ (unsigned char)b[i];
    return diff == 0;
}

} // namespace detail

// A borrowed outbound byte segment for the zero-copy owned send path
// (send_binary_owned / xi.emit@2, perf/ws-lean). Deliberately ABI-free (raw
// uint8_t*/size_t, not xi_bin_span) so this generic WS server keeps no dependency
// on xi_abi.h — the host forwarder translates the ABI spans into these.
struct BinSpan { const uint8_t* data; size_t len; };

// Connection id: assigned by the Server at accept, monotonic from 1, NEVER reused
// within a Server's lifetime (0 = "no connection"). It is the stable handle the
// service layer and plugins use to address one client (reply routing, seat
// ownership, targeted binary sends, per-connection subscription cleanup).
using ConnId = uint64_t;

struct Identity {
    std::string principal;
    std::string role;
};

// The seat a connection holds. Exactly ONE connection holds Control at a time;
// every other live connection is an Observer (receives everything the server
// broadcasts, but the service layer only lets it run read-only commands). The
// transport owns only WHICH connection holds the seat; what each seat may do is
// policy in the service layer (service_main.cpp handle_command).
enum class Seat { Control, Observer };

// ---------- Server ----------

class Server {
public:
    // Lifecycle + inbound callbacks. All fire on the thread that calls poll() (or,
    // for on_close during stop(), on the stop() caller's thread). `seat` in on_open
    // is the seat granted at accept; in on_close it is the seat the connection held
    // when it went away (Control => the seat is now free).
    std::function<void(ConnId, Seat)>                      on_open;
    std::function<void(ConnId, Seat)>                      on_close;
    std::function<void(ConnId, std::string_view)>          on_text;
    std::function<void(ConnId, const uint8_t*, size_t)>    on_binary;

    Server() = default;
    ~Server() { stop(); }

    // Bind address. Accepts "127.0.0.1" (loopback, default), "0.0.0.0"
    // (all interfaces), or a specific IPv4 literal. Call before start().
    void set_bind_host(std::string host) { bind_host_ = std::move(host); }

    // Optional shared-secret for remote mode. When non-empty, the
    // WebSocket handshake must carry `Authorization: Bearer <secret>`;
    // anything else gets a 401 and is disconnected. Ignored when empty
    // (default) so localhost-only deployments stay friction-free.
    // Optional bearer resolver. An empty principal rejects the upgrade.
    std::function<Identity(std::string_view)> resolve_bearer;
    // Optional: may a connection with this identity be auto-granted the FREE Control
    // seat at accept? Unset = yes. (Policy lives in the service layer: a role that can
    // run no mutating command, e.g. `observer`, must not park on the seat.) Accept
    // path only, poll thread; claim_control is unaffected.
    std::function<bool(const Identity&)> may_auto_seat;

    // Poll thread only, like the connection callbacks. Identity survives seat changes.
    Identity current_identity() const {
        auto id = current_conn();
        if (!id) return {"host", "control"};
        if (auto* v = tl_virtual_(); v && v->id == id) return v->who;
        for (const auto& c : conns_) if (c->id == id) return c->identity;
        return {};
    }

    // Does the connection being dispatched come from this machine? Decided by the addresses of
    // its socket; a client cannot claim it. One that came through a proxy that says so in the
    // handshake does not count. (A tunnel that says nothing looks local: such a client must be
    // able to work with the answer anyway, e.g. ask get_asset for bytes.) Poll thread.
    bool current_is_local() const {
        auto id = current_conn();
        if (!id) return true;
        if (auto* v = tl_virtual_(); v && v->id == id) return true;   // a plugin
        for (const auto& c : conns_) if (c->id == id) return c->local;
        return false;
    }

    void set_auth_secret(std::string secret) { auth_secret_ = std::move(secret); }

    bool start(int port) {
#ifdef _WIN32
        static bool wsa_inited = false;
        if (!wsa_inited) {
            WSADATA d;
            if (WSAStartup(MAKEWORD(2, 2), &d) != 0) return false;
            wsa_inited = true;
        }
#endif
        listen_ = ::socket(AF_INET, SOCK_STREAM, 0);
        if (listen_ == INVALID_SOCK) return false;
        int opt = 1;
#ifdef _WIN32
        // SO_EXCLUSIVEADDRUSE, NOT SO_REUSEADDR, on the Windows listen socket.
        // On Windows SO_REUSEADDR does NOT mean what it means on POSIX: it
        // permits a *full duplicate active bind* — any other local process can
        // ::bind() our exact ip:port while we are listening, and the kernel then
        // splits inbound connections between the two rival listeners
        // nondeterministically (connection hijack; demonstrated live in the
        // ws_teardown_race deflake — two listeners on port 39187, each getting a
        // share of connects, the starved one seeing opens=0). SO_EXCLUSIVEADDRUSE
        // makes our bind exclusive so no rival can steal the port. It does NOT
        // reintroduce Linux-style TIME_WAIT rebind pain: on Windows a *listen*
        // socket in the normal close path frees the port immediately for the same
        // account, so the FE's rapid BE respawn (close listener → new BE binds
        // same fixed port) still works — covered by the respawn-cycle test.
        ::setsockopt(listen_, SOL_SOCKET, SO_EXCLUSIVEADDRUSE,
                     reinterpret_cast<const char*>(&opt), sizeof(opt));
#else
        // POSIX SO_REUSEADDR is the safe, needed one: it does NOT allow a second
        // active bind on the same ip:port while we are listening (that still
        // fails with EADDRINUSE), it only lets us rebind a port stuck in
        // TIME_WAIT from a prior socket — exactly the rapid-respawn case. Keep it.
        ::setsockopt(listen_, SOL_SOCKET, SO_REUSEADDR,
                     reinterpret_cast<const char*>(&opt), sizeof(opt));
#endif
        sockaddr_in addr{};
        addr.sin_family      = AF_INET;
        // Resolve bind host. Empty / "127.0.0.1" → loopback, "0.0.0.0"
        // → INADDR_ANY, else inet_addr().
        if (bind_host_.empty() || bind_host_ == "127.0.0.1" || bind_host_ == "localhost") {
            addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
        } else if (bind_host_ == "0.0.0.0") {
            addr.sin_addr.s_addr = htonl(INADDR_ANY);
        } else {
            unsigned long ip = ::inet_addr(bind_host_.c_str());
            if (ip == INADDR_NONE) {
                CLOSESOCK(listen_);
                listen_ = INVALID_SOCK;
                return false;
            }
            addr.sin_addr.s_addr = ip;
        }
        addr.sin_port        = htons((u_short)port);
        if (::bind(listen_, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) != 0) {
            CLOSESOCK(listen_);
            listen_ = INVALID_SOCK;
            return false;
        }
        // Backlog: the OS-level listen backlog buffers SYNs that arrive while
        // we're between accept() calls (e.g. select() yet to fire, or poll()
        // blocked in read_pending). backlog=1 caused FL r7 P1: under sustained
        // malformed input, fresh probe connections received WSAECONNREFUSED for
        // 1-2 s every 50-200 iters because the kernel had nowhere to queue the new
        // SYN. SOMAXCONN costs nothing extra on Windows (clamped internally) and
        // gives us headroom for transient bursts.
        if (::listen(listen_, SOMAXCONN) != 0) {
            CLOSESOCK(listen_);
            listen_ = INVALID_SOCK;
            return false;
        }
        // Capture the actual bound port. When the caller passes port 0 the OS
        // assigns an ephemeral one; getsockname reads it back so callers can
        // discover where to connect (see local_port()). For a fixed non-zero
        // port this simply echoes it.
        sockaddr_in bound{};
        socklen_t bound_len = sizeof(bound);
        if (::getsockname(listen_, reinterpret_cast<sockaddr*>(&bound), &bound_len) == 0) {
            local_port_ = ntohs(bound.sin_port);
        } else {
            local_port_ = port;
        }
        open_wake_();
        running_ = true;
        return true;
    }

    // Idempotent — safe to call twice (stop() may be invoked explicitly AND again
    // from ~Server()). Closes every connection (each one's writer thread is
    // unblocked + joined by close_conn_) and fires on_close for each, THEN closes
    // the listen socket. on_close fires on the stop() caller's thread — safe for the
    // sole production consumer (service_main clears the recent-errors ring under its
    // own mutex and notifies plugins, and main() calls stop() after the poll loop
    // exits while g_eng is still alive). Gated on live connections so the idempotent
    // second stop() (~Server) cannot double-fire it.
    void stop() {
        running_ = false;
        std::vector<std::shared_ptr<Conn>> live;
        { std::lock_guard<std::mutex> g(conns_mu_); live = conns_; }
        for (auto& c : live) close_and_notify_(c);
        if (listen_ != INVALID_SOCK) {
            CLOSESOCK(listen_);
            listen_ = INVALID_SOCK;
        }
        {
            std::lock_guard<std::mutex> g(wake_mu_);
            if (wake_ != INVALID_SOCK) { CLOSESOCK(wake_); wake_ = INVALID_SOCK; }
        }
        local_port_ = 0;
    }

    bool is_running() const { return running_; }
    // True while at least one connection (either seat) is live. Lock-free.
    bool has_client() const { return nconn_.load(std::memory_order_acquire) > 0; }
    int  connection_count() const { return nconn_.load(std::memory_order_acquire); }

    // The TCP port the listen socket is actually bound to. Meaningful after a
    // successful start(); equals the requested port, or the OS-assigned
    // ephemeral port when start(0) was used. 0 before start()/after a failed
    // start(). Lets tests bind an ephemeral port (start(0)) and then connect to
    // it, so they never collide on a shared fixed port.
    int local_port() const { return local_port_; }

    // ---- seats --------------------------------------------------------------
    // The id of the connection holding the Control seat, 0 when free (it is freed
    // when its holder disconnects; observers are NEVER auto-promoted — a client
    // takes the seat explicitly via claim_control, so a flaky observer reconnect
    // can't silently become the one allowed to change the line).
    ConnId control_conn() const { return control_.load(std::memory_order_acquire); }
    Seat   seat_of(ConnId id) const { return id != 0 && id == control_conn() ? Seat::Control : Seat::Observer; }
    // Try to make `conn` the controller. Succeeds (true) when the seat is free,
    // already `conn`'s, or `force` is set (the previous holder is then demoted to
    // observer — the seat is a single atomic word, so there is never a moment with
    // two controllers). `*previous` (optional) receives the holder before the call
    // (0 = was free; == conn = already held). false = held by someone else, no force.
    bool claim_control(ConnId conn, bool force, ConnId* previous = nullptr) {
        ConnId cur = control_.load(std::memory_order_acquire);
        for (;;) {
            if (previous) *previous = cur;
            if (cur == conn) return true;
            if (cur != 0 && !force) return false;
            if (control_.compare_exchange_weak(cur, conn, std::memory_order_acq_rel)) return true;
        }
    }

    // The connection whose inbound message is being dispatched on THIS thread (set
    // around on_text/on_binary), else 0. Lets a command handler — which keeps its
    // (srv, id) signature — address its requester without a signature change. It is
    // thread-local on purpose: only the poll thread dispatches commands, and a
    // detached/worker thread (which has no requester) correctly sees 0.
    static ConnId current_conn() { return tl_conn_(); }

    // Blocks up to timeout_ms for activity. Accepts new clients, performs the
    // handshake, and reads any pending frames, dispatching callbacks.
    void poll(int timeout_ms) {
        if (!running_) return;

        // The poll thread is the SOLE mutator of conns_ (accept / close), so it may
        // read it without conns_mu_; `live` is a local copy because the loops below
        // may close (erase) entries.
        std::vector<std::shared_ptr<Conn>> live = conns_;

        // Honor a proactive drop requested by the send side (byte-cap or a failed
        // writer ::send). close + on_close run HERE, on the poll thread, so the
        // per-connection rx/msg buffers stay single-threaded and a silent wedged
        // client that never reacts to the FIN is still dropped within one poll tick.
        for (size_t i = 0; i < live.size();) {
            if (live[i]->drop_requested.exchange(false, std::memory_order_acq_rel)) {
                close_and_notify_(live[i]);
                live.erase(live.begin() + i);
            } else {
                ++i;
            }
        }

        fd_set rfds;
        FD_ZERO(&rfds);
        socket_t maxfd = 0;
        // Always watch listen_ — even with clients connected — so a queued SYN
        // reaches accept() promptly (otherwise it sits in the SYN queue until the
        // OS times it out, ~21 s on Windows, which the caller perceives as
        // connection-refused-after-long-stall).
        if (listen_ != INVALID_SOCK) {
            FD_SET(listen_, &rfds);
            maxfd = std::max(maxfd, listen_);
        }
        for (auto& c : live) {
            FD_SET(c->fd, &rfds);
            maxfd = std::max(maxfd, c->fd);
        }

        if (wake_ != INVALID_SOCK) {
            FD_SET(wake_, &rfds);
            maxfd = std::max(maxfd, wake_);
        }

        timeval tv;
        tv.tv_sec  = timeout_ms / 1000;
        tv.tv_usec = (timeout_ms % 1000) * 1000;

        int n = ::select((int)(maxfd + 1), &rfds, nullptr, nullptr, &tv);
        if (n <= 0) return;

        if (wake_ != INVALID_SOCK && FD_ISSET(wake_, &rfds)) {
            // Clear the flag first: whoever wakes from here on sends again, and the
            // caller looks at its queue after poll() returns anyway.
            wake_pending_.store(false);
            char b[8];
            (void)::recv(wake_, b, sizeof(b), 0);
        }

        if (listen_ != INVALID_SOCK && FD_ISSET(listen_, &rfds)) {
            sockaddr_in peer{};
            socklen_t peerlen = sizeof(peer);
            socket_t s = ::accept(listen_, reinterpret_cast<sockaddr*>(&peer), &peerlen);
            if (s != INVALID_SOCK) {
                if (live.size() < kMaxConns) accept_one_(s);
                else                         reject_busy_(s);
            }
        }

        for (auto& c : live) {
            if (FD_ISSET(c->fd, &rfds) && !read_pending(*c))
                close_and_notify_(c);
        }
    }

    // ---- outbound (thread-safe, non-blocking, all return true on ENQUEUE) -------
    // Outbound sends build the whole WS frame into one owned buffer and ENQUEUE it on
    // the TARGET connection's ordered queue, then return; each connection has its own
    // writer thread, so a slow client never delays another (nor the caller).
    // "Broadcast" = every live connection of either seat; the `_to` forms address
    // specific connections (an id that is not (or no longer) connected is skipped).
    // Every send returns false only when it reached NO connection (none live /
    // none matched / the byte cap dropped the lone target).

    // Broadcast: events, logs, push frames — what every seat is entitled to see.
    bool send_text(std::string_view s) {
        return send_frame_(0x1, reinterpret_cast<const uint8_t*>(s.data()), s.size(), nullptr, 0);
    }
    bool send_binary(const uint8_t* data, size_t n) {
        return send_frame_(0x2, data, n, nullptr, 0);
    }
    // One connection: hello, command replies, targeted notices.
    bool send_text_to(ConnId id, std::string_view s) {
        return send_frame_(0x1, reinterpret_cast<const uint8_t*>(s.data()), s.size(), &id, 1);
    }
    // Command reply: to the connection whose message is being dispatched on this
    // thread (current_conn()). False (dropped) when called outside a dispatch — a
    // reply has exactly one legitimate recipient; never guess one.
    bool reply_text(std::string_view s) {
        ConnId id = tl_conn_();
        if (auto* v = tl_virtual_(); v && v->id == id) { v->reply(s); return true; }
        return id != 0 && send_text_to(id, s);
    }

    // Run `fn` as if it were handling a message of connection `id` with identity
    // `who`, its replies going to `reply` instead of a socket. `id` is a pseudo id
    // that no real connection can have (xi.control@1 plugin callers). Poll thread.
    void dispatch_as(ConnId id, Identity who, std::function<void(std::string_view)> reply,
                     const std::function<void()>& fn) {
        Virtual v{id, std::move(who), std::move(reply), tl_virtual_()};
        struct Restore { Virtual* prev; ~Restore() { tl_virtual_() = prev; } } restore{v.prev};
        tl_virtual_() = &v;
        ConnScope scope(id);
        fn();
    }

    // Make a blocked (or the next) poll() return early. Any thread. A no-op when the
    // wake socket could not be made: poll() then returns on its timeout.
    void wake() {
        if (wake_pending_.exchange(true)) return;
        std::lock_guard<std::mutex> g(wake_mu_);
        if (wake_ == INVALID_SOCK) { wake_pending_.store(false); return; }
        const char b = 0;
        if (::send(wake_, &b, 1, 0) != 1) wake_pending_.store(false);
    }

    // Zero-copy binary send (xi.emit@2 / perf/ws-lean). Enqueue ONE binary WS
    // message = `nseg` borrowed segments concatenated in order; the host copies
    // NO payload — it builds only the small WS header and the writer streams the
    // segments straight from `segs`, which `owner` keeps alive. Takes ownership of
    // `owner` UNCONDITIONALLY: on a successful enqueue the queued frame releases it
    // after the send (or a later drop/teardown); on ANY early return here (no
    // client / byte-cap drop / oversize) it is released before returning — so a
    // producer never has to worry which happened. `owner`+`release` must be non-
    // null. Returns true on ENQUEUE (same contract as send_binary). release() runs
    // on a writer/enqueue thread in the producer's TU; with several recipients it runs
    // ONCE, after the last recipient's frame is sent/dropped.
    bool send_binary_owned(const BinSpan* segs, int nseg,
                           void* owner, void (*release)(void*)) {
        return enqueue_owned_(0x2, segs, nseg, owner, release, nullptr, 0);
    }
    // Same, addressed to the given connections only (xi.emit@3 — the expose plugin
    // decides the targets from its per-connection subscriptions; the core is still a
    // dumb pipe). Same ownership contract; nids == 0 reaches nobody (owner released).
    bool send_binary_owned_to(const ConnId* ids, size_t nids,
                              const BinSpan* segs, int nseg,
                              void* owner, void (*release)(void*)) {
        return enqueue_owned_(0x2, segs, nseg, owner, release, ids ? ids : kNoIds_, nids);
    }

    // Outbound backlog (queued, unsent frames + bytes) of one connection. False when
    // it is not (or no longer) connected. Used by per-subscriber bounds (event journal).
    bool backlog(ConnId id, size_t& frames, size_t& bytes) {
        std::lock_guard<std::mutex> g(conns_mu_);
        for (auto& c : conns_)
            if (c->id == id) {
                std::lock_guard<std::mutex> q(c->out_mu);
                frames = c->out_q.size();
                bytes = c->out_bytes;
                return true;
            }
        return false;
    }

    // Drop one connection through the byte-cap path (shutdown now, poll() closes it
    // and fires on_close). False when it is not connected.
    bool drop(ConnId id) {
        std::lock_guard<std::mutex> g(conns_mu_);
        for (auto& c : conns_)
            if (c->id == id) {
                std::lock_guard<std::mutex> q(c->out_mu);
                ::shutdown(c->fd, 2 /* SD_BOTH / SHUT_RDWR */);
                c->drop_requested.store(true, std::memory_order_release);
                c->out_q.clear();
                c->out_bytes = 0;
                return true;
            }
        return false;
    }

private:
    // Upper bound on a single WebSocket frame payload and on the total
    // size of a reassembled fragmented message. 16 MiB comfortably covers
    // JPEG previews of 20 MP frames (typical 300 KB–2 MB) while keeping
    // the memory blast radius small for a localhost control channel.
    static constexpr size_t kMaxFrame   = 16u * 1024u * 1024u;
    static constexpr size_t kMaxMessage = 16u * 1024u * 1024u;

    // Live-connection cap (each costs one writer thread + a select slot). Past it a
    // new connect gets the 503 "busy" reject. Generous for "one VS Code + an HMI wall
    // + a few tools"; small enough that a runaway client can't exhaust threads.
    static constexpr size_t kMaxConns = 16;

    // PER-CONNECTION outbound queue byte budget. If enqueuing a frame would push
    // that connection's buffered (unsent) bytes past this, the client is a slow-but-
    // alive consumer that never trips SO_SNDTIMEO yet cannot keep up — we drop THAT
    // connection cleanly (shutdown → poll closes it) rather than let the backend's
    // memory grow without bound. Sized for RAW-preview streaming (bench5mp): a 20MP
    // RGB frame is ~59 MB, so the old 64 MiB cap held ONE frame — any scheduling
    // jitter meant enqueue #2 crossed the cap and dropped the client on an otherwise-
    // sustainable stream. 256 MiB ≈ a 3-4 frame burst at 20MP (or ~17 frames at 5MP):
    // plenty for jitter, still a bounded blast radius for a wedged localhost client.
    // Per connection ⇒ one wedged observer is dropped alone; it never costs the
    // controller (or anyone else) a frame. Frames shared by several recipients are
    // counted against each, but the payload exists once.
    static constexpr size_t kOutboundHardCapBytes = 256u * 1024u * 1024u;

    // Adaptive SO_SNDBUF (perf/ws-lean). Accepted sockets keep the small default
    // buffer (sharp SO_SNDTIMEO wedge detection, no kernel memory tax on control-
    // plane / small-frame clients). A connection's writer boosts SO_SNDBUF to
    // kSndbufBoost the first time it is about to send a frame whose total exceeds
    // kSndbufBoostThreshold — the raw-preview lanes that actually need the kernel to
    // stream ahead of the chunk loop.
    static constexpr int    kSndbufBoost          = 4 * 1024 * 1024;   // 4 MiB
    static constexpr size_t kSndbufBoostThreshold = 1u * 1024u * 1024u; // >1 MiB frame

    // ---- one queued outbound WS frame ------------------------------------------
    // TWO shapes share it:
    //  • COPY path (send_frame_): `bytes` is the WHOLE [hdr|payload] frame, `segs`
    //    empty, `owner` null. `bytes` is a pooled buffer (recycled by the writer).
    //  • OWNED path (send_binary_owned, xi.emit@2): `bytes` is ONLY the small host-
    //    built WS header; the payload rides in `segs`, borrowed and kept alive by
    //    `owner`. The host copies no payload; the writer sends hdr then each seg,
    //    then releases `owner`.
    // OWNER RELEASE IS RAII + MOVE-ONLY: ~OutFrame releases the owner exactly once,
    // so EVERY drop path — normal send, byte-cap drop, queue clear on close —
    // frees the producer's bytes with no hand-written release at each site (the
    // RT8/L1 drain discipline made structural). `release` runs in the producer's TU.
    // There is no connection tag: a frame lives in ONE connection's queue and dies
    // with it, so it cannot reach another connection by construction.
    struct OutFrame {
        std::vector<uint8_t>  bytes;                 // whole frame (copy) or just hdr (owned)
        std::vector<BinSpan>  segs;                  // borrowed payload segments (owned path)
        void*                 owner   = nullptr;     // ownership token (owned path)
        void                (*release)(void*) = nullptr;
        size_t                total   = 0;           // total wire bytes (hdr + all segs)

        OutFrame() = default;
        OutFrame(const OutFrame&) = delete;
        OutFrame& operator=(const OutFrame&) = delete;
        OutFrame(OutFrame&& o) noexcept { steal_(o); }
        OutFrame& operator=(OutFrame&& o) noexcept {
            if (this != &o) { release_owner_(); steal_(o); }
            return *this;
        }
        ~OutFrame() { release_owner_(); }
    private:
        void release_owner_() {
            if (owner && release) release(owner);
            owner = nullptr; release = nullptr;
        }
        void steal_(OutFrame& o) {
            bytes = std::move(o.bytes); segs = std::move(o.segs);
            owner = o.owner; release = o.release; total = o.total;
            o.owner = nullptr; o.release = nullptr; o.total = 0;
        }
    };

    // ---- one client connection --------------------------------------------------
    // Lifetime: created + published by the poll thread (accept_one_), destroyed by
    // it after close_conn_ joined the writer. Threads and what each may touch:
    //  • poll thread  — id/fd (immutable after publish), rx_buf/msg_*, registry.
    //  • senders (any thread) — only the out_* members, under out_mu, and only while
    //    holding conns_mu_ (which pins the Conn in the registry — see close_conn_).
    //  • this connection's writer thread — pops out_q under out_mu; is the ONLY user
    //    of the socket for sending; the fd is closed only after it is joined.
    struct Conn {
        Identity identity{"anonymous", "control"};
        ConnId   id = 0;
        socket_t fd = INVALID_SOCK;
        bool     local = false;   // the peer is this machine (handshake)

        // poll-thread only
        std::vector<uint8_t> rx_buf;
        std::vector<uint8_t> msg_buf;          // fragmented-message reassembly (RFC 6455 §5.4)
        int                  msg_opcode      = 0;
        bool                 msg_in_progress = false;

        // outbound queue (guarded by out_mu); drained FIFO by `writer`
        std::deque<OutFrame>     out_q;
        size_t                   out_bytes = 0;     // sum of out_q totals
        std::mutex               out_mu;
        std::condition_variable  out_cv;
        bool                     closing = false;   // guarded by out_mu: writer must exit
        std::thread              writer;

        // Proactive-drop signal. The send side (byte-cap, or the writer's failed
        // ::send) can only ::shutdown the socket — it must NOT close it itself (the
        // poll thread owns close). On Windows a server that shuts down its OWN socket
        // does not make its own select() readable, so a fully-wedged client that never
        // reacts to the FIN would otherwise stay attached forever. The send side sets
        // this and poll() honors it within one tick — a bounded, peer-independent drop.
        std::atomic<bool> drop_requested{false};

        bool sndbuf_boosted = false;               // writer thread only
    };

    // One producer ownership token shared by SEVERAL recipients' frames (broadcast /
    // multi-target). Each recipient's OutFrame holds one ref; the last ref released
    // (send, drop, or teardown — whichever comes last) frees the payload. For a COPY-
    // path broadcast `own` holds the single built frame all recipients stream from; for
    // an owned broadcast it forwards to the producer's release().
    struct SharedOwner {
        std::atomic<int>     refs;
        void*                owner   = nullptr;
        void               (*release)(void*) = nullptr;
        std::vector<uint8_t> own;
        explicit SharedOwner(int n) : refs(n) {}
        static void unref(void* p) {
            auto* s = static_cast<SharedOwner*>(p);
            if (s->refs.fetch_sub(1, std::memory_order_acq_rel) == 1) {
                if (s->owner && s->release) s->release(s->owner);
                delete s;
            }
        }
    };

    socket_t    listen_ = INVALID_SOCK;
    int         local_port_ = 0;   // actual bound port (see local_port())
    bool        running_ = false;

    // Connection registry. conns_ is MUTATED only by the poll thread (accept, close)
    // and under conns_mu_; senders read it under conns_mu_ (the poll thread itself may
    // read it unlocked — it is the only writer). Holding conns_mu_ pins every listed
    // Conn alive AND its fd open: close_conn_ removes the entry (under the lock)
    // BEFORE it shuts the socket down / joins the writer / closes the fd, so a sender
    // that found a Conn can safely enqueue to it and ::shutdown its fd.
    // Lock order: conns_mu_ → Conn::out_mu (never the reverse).
    std::mutex                          conns_mu_;
    std::vector<std::shared_ptr<Conn>>  conns_;
    std::atomic<int>                    nconn_{0};     // == conns_.size(); lock-free has_client()
    std::atomic<ConnId>                 control_{0};   // the Control seat (0 = free)
    ConnId                              next_id_ = 0;  // poll thread only

    std::string          bind_host_;     // empty/127.0.0.1 = loopback
    std::string          auth_secret_;   // empty = no auth required

    static constexpr ConnId kNoIds_[1] = {0};   // non-null "empty target list" sentinel

    // ---- recycled outbound payload buffers (perf/ws-lean) ----
    // A large WS frame's buffer (a raw 5–20 MP preview is 15–60 MB) is expensive
    // to allocate: the OS commits + zero-fills fresh pages on first touch (the
    // "page-zero" fault cost), and a >1 MiB block is released straight back to the
    // OS on free, so a per-frame FRESH vector re-faults every page EVERY frame.
    // The writer returns a just-sent frame's buffer here instead of freeing it;
    // send_frame_ reuses one of adequate capacity, so a steady same-size stream
    // pays that fault cost ONCE, not per frame. Bounded by kBufPoolMax buffers so
    // a transient huge frame cannot pin memory (worst-case idle ≈ kBufPoolMax ×
    // max-frame). Only buffers at/above kBufPoolMinCap are pooled — tiny control-
    // frame buffers free normally. Guarded by its OWN short mutex (buf_pool_mu_),
    // taken only to pop/push a buffer — NEVER held across the big frame memcpy or
    // the ::send, so it never serializes producers or the writer. (Frames shared by
    // several recipients are not pooled: their buffer is freed with the last ref.)
    std::vector<std::vector<uint8_t>> buf_pool_;
    std::mutex                        buf_pool_mu_;
    static constexpr size_t kBufPoolMax    = 4;            // ≤ N idle buffers retained
    static constexpr size_t kBufPoolMinCap = 64u * 1024u; // don't pool sub-64KiB buffers

    // Take a cleared buffer with capacity ≥ need — a pooled one if available, else
    // a fresh reservation. Runs OUTSIDE every other lock (send_frame_ calls it before
    // the enqueue critical section) so the big fill/memcpy that follows is unlocked.
    std::vector<uint8_t> acquire_buf_(size_t need) {
        {
            std::lock_guard<std::mutex> g(buf_pool_mu_);
            if (!buf_pool_.empty()) {
                std::vector<uint8_t> v = std::move(buf_pool_.back());
                buf_pool_.pop_back();
                v.clear();                          // size→0, capacity (resident pages) kept
                if (v.capacity() < need) v.reserve(need);
                return v;
            }
        }
        std::vector<uint8_t> v;
        v.reserve(need);
        return v;
    }
    // Return a spent buffer for reuse (moves the storage in). Sub-64KiB buffers
    // and pool-overflow buffers are simply dropped (freed by the vector's dtor).
    void release_buf_(std::vector<uint8_t>&& v) {
        if (v.capacity() < kBufPoolMinCap) return;
        std::lock_guard<std::mutex> g(buf_pool_mu_);
        if (buf_pool_.size() < kBufPoolMax)
            buf_pool_.push_back(std::move(v));
    }

    // A UDP socket on loopback connected to itself: a byte sent is readable in poll().
    void open_wake_() {
        std::lock_guard<std::mutex> g(wake_mu_);
        wake_ = ::socket(AF_INET, SOCK_DGRAM, 0);
        if (wake_ == INVALID_SOCK) return;
        sockaddr_in a{};
        a.sin_family = AF_INET;
        a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
        socklen_t len = sizeof(a);
        if (::bind(wake_, reinterpret_cast<sockaddr*>(&a), sizeof(a)) != 0 ||
            ::getsockname(wake_, reinterpret_cast<sockaddr*>(&a), &len) != 0 ||
            ::connect(wake_, reinterpret_cast<sockaddr*>(&a), sizeof(a)) != 0) {
            CLOSESOCK(wake_);
            wake_ = INVALID_SOCK;
        }
    }
    socket_t          wake_ = INVALID_SOCK;
    std::mutex        wake_mu_;
    std::atomic<bool> wake_pending_{false};

    struct Virtual {
        ConnId id;
        Identity who;
        std::function<void(std::string_view)> reply;
        Virtual* prev;
    };
    static Virtual*& tl_virtual_() { static thread_local Virtual* v = nullptr; return v; }
    static ConnId& tl_conn_() { static thread_local ConnId v = 0; return v; }
    // Scopes tl_conn_() around an inbound callback (restores the previous value, so a
    // callback that re-enters poll()/handle_command on the same thread nests cleanly).
    struct ConnScope {
        ConnId prev;
        explicit ConnScope(ConnId id) : prev(tl_conn_()) { tl_conn_() = id; }
        ~ConnScope() { tl_conn_() = prev; }
    };

public:
    // Test-only seam (null in production; a single null-check per frame). Invoked
    // by a connection's writer AFTER it pops a frame and releases that connection's
    // out_mu, but BEFORE it sends — the pop→send window. A test sets it to park the
    // writer there, close that connection and accept another, and prove the popped
    // frame never reaches the new one. Never set outside tests.
    std::function<void()> on_writer_after_pop_;

private:
    // Accept path (poll thread): handshake, publish, grant a seat, fire on_open.
    void accept_one_(socket_t s) {
        auto c = std::make_shared<Conn>();
        c->fd = s;
        bool observer_hint = false;
        if (!do_handshake(s, *c, observer_hint)) {
            CLOSESOCK(s);
            return;
        }
        // Bound the SEND direction. The blocking ::send runs ONLY on a connection's
        // writer thread (never the dispatch workers — they just enqueue).
        // SO_SNDTIMEO bounds the WRITER's ::send so a FULLY-wedged (0-drain) client —
        // TCP window full, never draining — is noticed and dropped after a bounded
        // wait instead of parking the writer forever. (A slow-but-progressing client
        // that never trips this is instead caught by the outbound byte-cap,
        // kOutboundHardCapBytes.)
        const int kSendTimeoutMs = 1500;
#ifdef _WIN32
        DWORD sto = kSendTimeoutMs;
        ::setsockopt(s, SOL_SOCKET, SO_SNDTIMEO, (const char*)&sto, sizeof(sto));
#else
        struct timeval sto{}; sto.tv_sec = kSendTimeoutMs / 1000;
        sto.tv_usec = (kSendTimeoutMs % 1000) * 1000;
        ::setsockopt(s, SOL_SOCKET, SO_SNDTIMEO, &sto, sizeof(sto));
#endif
        // Egress tuning. TCP_NODELAY (removes the tail-segment Nagle stall on each
        // enqueue boundary; cheap, no memory tax).
        //
        // SO_SNDBUF is DEFERRED — the writer boosts it to 4 MiB the FIRST time it is
        // about to send a LARGE frame (>1 MiB) on this connection (see kSndbufBoost /
        // writer_loop_). Rationale (adaptive SNDBUF, perf/ws-lean): a raw 5-20 MP
        // preview needs the big kernel buffer to stream ahead of the writer's chunk
        // loop (the default 64 KB throttled the sole writer to ~350 MB/s), but a big
        // SNDBUF also WIDENS the wedge-detection window — the kernel silently absorbs a
        // wedged client's backlog before ::send blocks, so SO_SNDTIMEO fires only after
        // SNDBUF fills. Setting 4 MiB on EVERY accept made a small-frame slow-consumer
        // lane (qa_slow_consumer, ~200 fps modest previews) miss its 8s/12s wedge-drop
        // bounds under machine load. Deferring the boost to the first large frame keeps
        // SHARP wedge detection for small-frame / control-plane clients AND the raw-
        // preview throughput win for large-frame lanes. Do NOT restore an unconditional
        // SNDBUF here without re-running qa_slow_consumer solo AND inside a full gate
        // (see docs/new_gen/23 §adaptive).
        int nodelay = 1;
        ::setsockopt(s, IPPROTO_TCP, TCP_NODELAY, (const char*)&nodelay, sizeof(nodelay));

        c->id = ++next_id_;
        // Seat: the first connection while the seat is free takes it, unless it asked
        // to observe (`?role=observer` — a viewer that must never become the one
        // allowed to change the line, e.g. an HMI).
        ConnId none = 0;
        const bool got_seat = !observer_hint &&
            (!may_auto_seat || may_auto_seat(c->identity)) &&
            control_.compare_exchange_strong(none, c->id, std::memory_order_acq_rel);
        c->writer = std::thread(&Server::writer_loop_, this, c.get());
        {
            std::lock_guard<std::mutex> g(conns_mu_);
            conns_.push_back(c);
            nconn_.store((int)conns_.size(), std::memory_order_release);
        }
        if (on_open) on_open(c->id, got_seat ? Seat::Control : Seat::Observer);
    }

    // At the connection cap: answer 503 so the caller gets a clean error instead of a
    // SYN-timeout. Drained every poll cycle so the kernel SYN queue stays empty.
    void reject_busy_(socket_t s) {
        static const char busy[] =
            "HTTP/1.1 503 Service Unavailable\r\n"
            "Content-Length: 0\r\n"
            "Connection: close\r\n"
            "X-Xi-Reason: connection-limit\r\n"
            "\r\n";
        ::send(s, busy, (int)sizeof(busy) - 1, 0);
        // Graceful close so the 503 actually reaches the caller (it needs it to tell
        // "busy" from "backend down"). closesocket() with unread inbound data RSTs,
        // discarding the 503. So: half-close (FIN after the 503), then drain what is
        // already buffered.
        // shutdown arg 1 == SD_SEND (Win32) == SHUT_WR (POSIX).
        ::shutdown(s, 1);
        // M4: drain NON-BLOCKING so a benign reconnect storm can't stall the poll
        // thread (this runs on it, and it also owns every attached client's inbound +
        // drop_requested + heartbeat). One non-blocking pass reads whatever's already
        // buffered; any unread tail is discarded by CLOSESOCK (harmless — the
        // connection was rejected). Portable (round-3): closing with unread inbound
        // RSTs the 503 away on POSIX too, so BOTH platforms flip the socket non-blocking
        // (FIONBIO / O_NONBLOCK) and run the same drain loop.
#ifdef _WIN32
        u_long nb = 1;
        ::ioctlsocket(s, FIONBIO, &nb);
#else
        int fl = ::fcntl(s, F_GETFL, 0);
        if (fl != -1) ::fcntl(s, F_SETFL, fl | O_NONBLOCK);
#endif
        char drain[1024];
        while (::recv(s, drain, (int)sizeof(drain), 0) > 0) { /* buffered only, no block */ }
        CLOSESOCK(s);
    }

    // close + on_close as a PAIR (round-3 W2 #3: every client-death path runs both).
    void close_and_notify_(const std::shared_ptr<Conn>& c) {
        const ConnId id = c->id;
        const bool was_control = close_conn_(c);
        if (on_close) on_close(id, was_control ? Seat::Control : Seat::Observer);
    }

    // Tear one connection down. Poll thread (or stop()'s caller). Returns whether it
    // held the Control seat (which is now free). Order is load-bearing:
    //   1. Unregister under conns_mu_ — after this no sender can find the Conn, so no
    //      new frame can be enqueued for it (a sender mid-enqueue holds conns_mu_, so
    //      it has fully finished before we get past this lock).
    //   2. Free the seat (CAS: only if it is still this connection's).
    //   3. Flag the writer to exit and DROP the backlog (no frame outlives its
    //      connection; each ~OutFrame releases its producer token).
    //   4. ::shutdown(fd) — unblocks a writer parked in ::send WITHOUT freeing the fd
    //      number, so no reuse can occur yet — then join the writer.
    //   5. Only now CLOSESOCK: the writer was the only other user of the fd, and it is
    //      gone (external review 08 finding 2, the fd-reuse UAF, is structurally
    //      impossible).
    bool close_conn_(const std::shared_ptr<Conn>& c) {
        {
            std::lock_guard<std::mutex> g(conns_mu_);
            conns_.erase(std::remove(conns_.begin(), conns_.end(), c), conns_.end());
            nconn_.store((int)conns_.size(), std::memory_order_release);
            // Drop the recycled-buffer pool with the last connection (perf/ws-lean):
            // with nobody attached there is no stream to serve, so idle retained
            // buffers are pure waste. The next client's first few frames re-fault
            // their pages once — negligible.
            if (conns_.empty()) {
                std::lock_guard<std::mutex> pg(buf_pool_mu_);
                buf_pool_.clear();
            }
        }
        ConnId expected = c->id;
        const bool was_control = control_.compare_exchange_strong(expected, 0, std::memory_order_acq_rel);
        {
            std::lock_guard<std::mutex> g(c->out_mu);
            c->closing = true;
            c->out_q.clear();
            c->out_bytes = 0;
        }
        c->out_cv.notify_all();
        ::shutdown(c->fd, 2 /* SD_BOTH / SHUT_RDWR */);
        if (c->writer.joinable()) c->writer.join();
        CLOSESOCK(c->fd);
        c->fd = INVALID_SOCK;
        return was_control;
    }

    // One connection's ordered outbound writer. Owns that connection's sole blocking
    // ::send. Pops one frame at a time FIFO (exact enqueue order == wire order, per
    // connection), then sends it. A short/failed ::send (incl. an SO_SNDTIMEO timeout
    // from a fully-wedged 0-drain client) means the stream is desynced: ::shutdown the
    // socket and ask poll to drop the connection — reached without ever stalling a
    // worker, and without touching any other connection. Runs from accept_one_ until
    // close_conn_ sets `closing`; the fd stays open until this thread is joined.
    void writer_loop_(Conn* c) {
        for (;;) {
            OutFrame frame;
            {
                std::unique_lock<std::mutex> lk(c->out_mu);
                c->out_cv.wait(lk, [&] { return c->closing || !c->out_q.empty(); });
                if (c->closing) return;            // abandon any backlog (client is going away)
                frame = std::move(c->out_q.front());
                c->out_q.pop_front();
                c->out_bytes -= frame.total;       // total wire bytes (hdr + payload/segs)
            }
            // Test seam: the pop→send window (see member).
            if (on_writer_after_pop_) on_writer_after_pop_();
            {
                // A close that raced the pop: the socket is shut down — don't send.
                std::lock_guard<std::mutex> lk(c->out_mu);
                if (c->closing) return;
            }
            const socket_t fd = c->fd;
            // Adaptive SO_SNDBUF (perf/ws-lean): the first LARGE frame on this
            // connection boosts the kernel send buffer so a raw preview streams
            // ahead of the chunk loop. Small-frame lanes never reach here (their
            // frames stay under the threshold), so they keep the small default and
            // its sharp SO_SNDTIMEO wedge detection.
            if (frame.total > kSndbufBoostThreshold && !c->sndbuf_boosted) {
                int sndbuf = kSndbufBoost;
                ::setsockopt(fd, SOL_SOCKET, SO_SNDBUF,
                             reinterpret_cast<const char*>(&sndbuf), sizeof(sndbuf));
                c->sndbuf_boosted = true;
            }
            // Send one contiguous span in 4 MiB chunks (matches the boosted
            // SNDBUF for large frames): big enough that a 15 MB raw preview streams
            // at memory speed, small enough that SO_SNDTIMEO still bounds a wedged
            // client per chunk (a progressing client must drain >2.7 MB/s, vs
            // >0.7 with the old 1 MiB chunks — still far below any live localhost
            // consumer). Returns false on a short/failed ::send (desynced/wedged):
            // the caller stops sending the rest of the frame and the connection is
            // dropped. On the OWNED path (perf/ws-lean) `data` may borrow into the
            // producer's buffer — safe: `owner` keeps it alive until ~OutFrame.
            auto send_span = [&](const uint8_t* data, size_t len) -> bool {
                size_t sent = 0;
                while (sent < len) {
                    int chunk = (int)std::min<size_t>(len - sent, 4u << 20);
                    int s = ::send(fd, reinterpret_cast<const char*>(data + sent), chunk, 0);
                    if (s <= 0) {
                        // Desynced/dead/wedged: shut the socket AND request a
                        // proactive drop; the poll thread owns the actual close
                        // (avoids the recv/fd-reuse race) and does not depend on the
                        // peer reacting to the FIN.
                        ::shutdown(fd, 2 /* SD_BOTH / SHUT_RDWR */);
                        c->drop_requested.store(true, std::memory_order_release);
                        return false;
                    }
                    sent += (size_t)s;
                }
                return true;
            };
            // WS header (or, on the copy path, the whole [hdr|payload] frame) first,
            // then each borrowed payload segment IN ORDER. Enqueue order == wire
            // order; segments within a frame concatenate to the exact same bytes the
            // copy path would have sent.
            bool ok = send_span(frame.bytes.data(), frame.bytes.size());
            for (size_t i = 0; ok && i < frame.segs.size(); ++i)
                ok = send_span(frame.segs[i].data, frame.segs[i].len);
            release_buf_(std::move(frame.bytes));  // recycle the header/frame buffer
            // ~OutFrame (end of iteration) releases the owner token — after the send,
            // and on EVERY drop path (cap/teardown) — exactly once (RAII).
        }
    }

    // Read HTTP request, parse Sec-WebSocket-Key, send 101 switching.
    // Any trailing bytes after the \r\n\r\n (a pipelined first frame) are
    // preserved in c.rx_buf so read_pending() can consume them on the next
    // poll cycle. `observer_hint` reports whether the upgrade URL asked for
    // `role=observer` (see accept_one_).
    bool do_handshake(socket_t s, Conn& c, bool& observer_hint) {
        // P0-D5: previously do_handshake's recv() was untimed. A
        // slow-loris peer (1 byte per minute, never ending its HTTP
        // header) held the WS server's poll thread hostage. The
        // server is single-threaded so this DoS'd the entire backend.
        // Apply a per-recv timeout via SO_RCVTIMEO + cap total
        // handshake duration. Closes audit P0-D5.
        //
        // P1 (remote-mode DoS hardening): this whole read runs on the SOLE
        // poll thread BEFORE the credential check below — the auth header
        // can't be evaluated until the full HTTP header has arrived, so an
        // UNAUTHENTICATED peer that connects and then dribbles a partial
        // header (or sends nothing) pins the poll thread for the entire
        // budget. While it's pinned srv.poll() never returns, the serving
        // loop's write_heartbeat() (service_main.cpp) doesn't advance, and
        // the FE (--heartbeat-stale-ms, default 15000) force-respawns the
        // backend. The original 5 s budget let one unauth socket every ~5 s
        // starve the heartbeat chronically. The pre-auth budget therefore
        // MUST stay well under (<<) the FE heartbeat staleness threshold:
        // a real local/LAN client delivers its whole handshake header in a
        // single round-trip, so 500 ms total is generous for legitimate
        // peers while bounding the worst-case pre-auth stall (budget + one
        // in-flight recv timeout ~= 750 ms) far below the 15 s respawn
        // window. Do NOT raise these without re-checking that invariant.
        const int kHandshakeRecvTimeoutMs      = 250;  // per-recv SO_RCVTIMEO
        const int kHandshakeTotalBudgetMs      = 500;  // total pre-auth read budget; MUST be << FE heartbeat-stale-ms (15000)
        {
#ifdef _WIN32
            DWORD recv_to = (DWORD)kHandshakeRecvTimeoutMs;
            ::setsockopt(s, SOL_SOCKET, SO_RCVTIMEO,
                         reinterpret_cast<const char*>(&recv_to), sizeof(recv_to));
#else
            timeval recv_to{};
            recv_to.tv_sec  = kHandshakeRecvTimeoutMs / 1000;
            recv_to.tv_usec = (kHandshakeRecvTimeoutMs % 1000) * 1000;
            ::setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &recv_to, sizeof(recv_to));
#endif
        }
        auto t_start = std::chrono::steady_clock::now();
        auto deadline = t_start + std::chrono::milliseconds(kHandshakeTotalBudgetMs);

        std::string req;
        char buf[2048];
        size_t header_end = std::string::npos;
        for (int i = 0; i < 16; ++i) {
            if (std::chrono::steady_clock::now() > deadline) return false;
            int n = ::recv(s, buf, (int)sizeof(buf), 0);
            if (n <= 0) return false;
            req.append(buf, buf + n);
            header_end = req.find("\r\n\r\n");
            if (header_end != std::string::npos) break;
        }
        if (header_end == std::string::npos) return false;

        auto lc = detail::to_lower(req);
        auto key_hdr = detail::get_header_(lc, req, "sec-websocket-key:");
        if (!key_hdr) return false;
        std::string key = std::move(*key_hdr);

        {
            sockaddr_in peer{}, own{};
            socklen_t np = sizeof(peer), no = sizeof(own);
            c.local = ::getpeername(s, reinterpret_cast<sockaddr*>(&peer), &np) == 0 &&
                      ::getsockname(s, reinterpret_cast<sockaddr*>(&own), &no) == 0 &&
                      ((ntohl(peer.sin_addr.s_addr) >> 24) == 127 || peer.sin_addr.s_addr == own.sin_addr.s_addr) &&
                      !detail::get_header_(lc, req, "x-forwarded-for:") && !detail::get_header_(lc, req, "forwarded:") &&
                      !detail::get_header_(lc, req, "x-real-ip:") && !detail::get_header_(lc, req, "via:");
        }

        // Seat hint: the request target's query string, e.g. `GET /?role=observer`.
        // Matched on the request line only, so a header value can't spoof it.
        {
            const std::string_view line(req.data(), req.find("\r\n"));
            const size_t q = line.find('?');
            observer_hint = q != std::string_view::npos &&
                            line.substr(q).find("role=observer") != std::string_view::npos;
        }

        // Optional shared-secret auth. Two modes:
        //
        // 1. Plain bearer (legacy): auth_secret is the secret itself.
        //    Client sends `Authorization: Bearer <secret>`. Anyone
        //    sniffing the handshake can replay forever — only use on
        //    trusted networks (loopback / VPN).
        //
        // 2. HMAC challenge (auth_secret starts with "hmac:"): the
        //    rest of auth_secret is the HMAC key. Client sends
        //    `X-Xi-Timestamp: <unix_seconds>` and
        //    `Authorization: Bearer <hex(hmac_sha256(key, ts))>`.
        //    Server verifies the timestamp is within ±60 s of now AND
        //    the HMAC matches. Replay window is 60 s instead of
        //    forever — but the WS frames after handshake are still
        //    plaintext, so for hostile networks use a TLS reverse
        //    proxy (nginx) in front of this. HMAC mode is a layered
        //    defence, not a substitute for TLS.
        if (resolve_bearer || !auth_secret_.empty()) {
            c.identity = {"default", "control"};
            const std::string hmac_prefix = "hmac:";
            bool hmac_mode = auth_secret_.compare(0, hmac_prefix.size(), hmac_prefix) == 0;
            std::string hmac_key = hmac_mode
                ? auth_secret_.substr(hmac_prefix.size())
                : std::string{};
            bool ok = false;
            if (auto hdr = detail::get_header_(lc, req, "authorization:")) {
                const std::string prefix = "Bearer ";
                if (hdr->size() > prefix.size() &&
                    hdr->compare(0, prefix.size(), prefix) == 0) {
                    std::string_view got(hdr->data() + prefix.size(),
                                         hdr->size() - prefix.size());
                    if (resolve_bearer) {
                        c.identity = resolve_bearer(got);
                        ok = !c.identity.principal.empty();
                    } else if (hmac_mode) {
                        // Pull X-Xi-Timestamp header.
                        if (auto ts_hdr = detail::get_header_(lc, req, "x-xi-timestamp:")) {
                            const std::string& ts_str = *ts_hdr;
                            int64_t ts = 0;
                            try { ts = std::stoll(ts_str); } catch (...) {}
                            int64_t now = (int64_t)std::time(nullptr);
                            if (ts != 0 && std::abs(now - ts) <= 60) {
                                std::string expected =
                                    xi::sha256::hmac_sha256(hmac_key, ts_str);
                                ok = detail::ct_equal(got, expected);
                            }
                        }
                    } else {
                        ok = detail::ct_equal(got, auth_secret_);
                    }
                }
            }
            if (!ok) {
                const char* deny =
                    "HTTP/1.1 401 Unauthorized\r\n"
                    "Content-Length: 0\r\n"
                    "WWW-Authenticate: Bearer\r\n"
                    "\r\n";
                ::send(s, deny, (int)std::strlen(deny), 0);
                return false;
            }
        }

        std::string accept = detail::ws_accept_key(key);
        std::string resp =
            "HTTP/1.1 101 Switching Protocols\r\n"
            "Upgrade: websocket\r\n"
            "Connection: Upgrade\r\n"
            "Sec-WebSocket-Accept: " + accept + "\r\n"
            "\r\n";
        int sent = ::send(s, resp.data(), (int)resp.size(), 0);
        if (sent != (int)resp.size()) return false;

        // Clear the handshake-only recv timeout. Post-upgrade recv()
        // is driven by select() (read_pending) so a recv-with-timeout
        // would spuriously close idle clients; the slow-loris attack
        // surface is handshake-only.
#ifdef _WIN32
        DWORD recv_to = 0;
        ::setsockopt(s, SOL_SOCKET, SO_RCVTIMEO,
                     reinterpret_cast<const char*>(&recv_to), sizeof(recv_to));
#else
        timeval recv_to{};
        ::setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &recv_to, sizeof(recv_to));
#endif

        // Preserve anything we accidentally slurped past \r\n\r\n.
        size_t body_start = header_end + 4;
        if (body_start < req.size()) {
            c.rx_buf.insert(c.rx_buf.end(),
                reinterpret_cast<const uint8_t*>(req.data() + body_start),
                reinterpret_cast<const uint8_t*>(req.data() + req.size()));
        }
        return true;
    }

    bool read_pending(Conn& c) {
        // Poll thread only; it is the sole closer of the fd, so it is stable here.
        uint8_t tmp[16384];
        int n = ::recv(c.fd, reinterpret_cast<char*>(tmp), (int)sizeof(tmp), 0);
        if (n <= 0) return false;
        c.rx_buf.insert(c.rx_buf.end(), tmp, tmp + n);

        // Parse as many frames as present
        for (;;) {
            size_t consumed = 0;
            int    op       = 0;
            bool   fin      = false;
            std::vector<uint8_t> payload;
            auto r = parse_frame(c.rx_buf.data(), c.rx_buf.size(), op, fin, payload, consumed);
            if (r == ParseResult::Need) break;
            if (r == ParseResult::Bad)  return false;
            c.rx_buf.erase(c.rx_buf.begin(), c.rx_buf.begin() + consumed);

            // Control frames (opcode ≥ 0x8) must not be fragmented and
            // must carry ≤125 bytes (RFC 6455 §5.5).
            const bool is_control = (op & 0x8) != 0;
            if (is_control && (!fin || payload.size() > 125)) return false;

            if (op == 0x8) return false; // close
            if (op == 0x9) {
                // ping -> pong, to the pinger only
                send_frame_(0xA, payload.data(), payload.size(), &c.id, 1);
                continue;
            }
            if (op == 0xA) continue; // pong ignored

            // Data frames: handle continuation / fragmentation.
            if (op == 0x0) {
                // Continuation frame.
                if (!c.msg_in_progress) return false; // protocol error
                if (c.msg_buf.size() + payload.size() > kMaxMessage) return false;
                c.msg_buf.insert(c.msg_buf.end(), payload.begin(), payload.end());
            } else if (op == 0x1 || op == 0x2) {
                // Start of a new data message.
                if (c.msg_in_progress) return false; // missing continuation
                c.msg_opcode      = op;
                c.msg_in_progress = true;
                if (payload.size() > kMaxMessage) return false;
                c.msg_buf = std::move(payload);
            } else {
                // Unknown opcode.
                return false;
            }

            if (fin) {
                {
                    ConnScope scope(c.id);   // handlers reply to THIS connection (reply_text)
                    if (c.msg_opcode == 0x1 && on_text) {
                        on_text(c.id, std::string_view(reinterpret_cast<const char*>(c.msg_buf.data()),
                                                       c.msg_buf.size()));
                    } else if (c.msg_opcode == 0x2 && on_binary) {
                        on_binary(c.id, c.msg_buf.data(), c.msg_buf.size());
                    }
                }
                c.msg_buf.clear();
                c.msg_buf.shrink_to_fit();
                c.msg_in_progress = false;
                c.msg_opcode      = 0;
            }
        }
        // Guard against unbounded growth: check AFTER the parse loop has
        // consumed every completed frame, so this measures the true
        // UN-parseable remainder (a partial frame's head), not a benign
        // pipelined backlog. A single recv delivering the tail of a ~max
        // frame plus the head of the next frame would momentarily exceed
        // the cap on the raw buffer; here those completed frames are
        // already erased. If what's LEFT still exceeds a legal frame's
        // worth, the peer is broken or malicious. Drop.
        if (c.rx_buf.size() > kMaxFrame + 16) return false;
        return true;
    }

    enum class ParseResult { Ok, Need, Bad };

    ParseResult parse_frame(const uint8_t* p, size_t n,
                            int& op_out, bool& fin_out,
                            std::vector<uint8_t>& payload,
                            size_t& consumed) {
        if (n < 2) return ParseResult::Need;
        uint8_t b0 = p[0];
        uint8_t b1 = p[1];
        bool    fin    = (b0 & 0x80) != 0;
        int     opcode = b0 & 0x0F;
        bool    masked = (b1 & 0x80) != 0;
        uint64_t len   = b1 & 0x7F;
        size_t hdr = 2;
        if (len == 126) {
            if (n < hdr + 2) return ParseResult::Need;
            len = ((uint64_t)p[hdr] << 8) | p[hdr + 1];
            hdr += 2;
        } else if (len == 127) {
            if (n < hdr + 8) return ParseResult::Need;
            len = 0;
            for (int i = 0; i < 8; ++i) len = (len << 8) | p[hdr + i];
            hdr += 8;
        }
        // Reject oversized frames before any allocation happens.
        if (len > kMaxFrame) return ParseResult::Bad;
        if (!masked) return ParseResult::Bad; // clients must mask
        if (n < hdr + 4 + len) return ParseResult::Need;
        uint8_t mask[4] = { p[hdr], p[hdr + 1], p[hdr + 2], p[hdr + 3] };
        hdr += 4;
        payload.resize(len);
        for (uint64_t i = 0; i < len; ++i) {
            payload[i] = p[hdr + i] ^ mask[i & 3];
        }
        consumed = hdr + len;
        op_out   = opcode;
        fin_out  = fin;
        return ParseResult::Ok;
    }


    // Build the 2/4/10-byte WS frame header for `opcode` + an `n`-byte payload into
    // `hdr` (must hold >=10 bytes); returns the header length. Factored so the copy
    // path (send_frame_) and the zero-copy owned path (enqueue_owned_) emit BYTE-
    // IDENTICAL headers.
    static size_t build_header_(int opcode, size_t n, uint8_t* hdr) {
        hdr[0] = 0x80 | (uint8_t)opcode;
        if (n < 126) { hdr[1] = (uint8_t)n; return 2; }
        if (n <= 0xFFFF) {
            hdr[1] = 126;
            hdr[2] = (uint8_t)((n >> 8) & 0xFF);
            hdr[3] = (uint8_t)(n & 0xFF);
            return 4;
        }
        hdr[1] = 127;
        uint64_t v = n;
        for (int i = 0; i < 8; ++i) hdr[2 + i] = (uint8_t)((v >> ((7 - i) * 8)) & 0xFF);
        return 10;
    }

    // Collect the recipients into `out` (caller holds conns_mu_): every live
    // connection when `ids` is null, else the live ones among `ids` (unknown ids are
    // skipped — a client that left between the plugin's decision and the send).
    // Returns the count; `out` needs kMaxConns slots (the registry can't exceed it).
    size_t pick_targets_(const ConnId* ids, size_t nids, Conn** out) const {
        size_t n = 0;
        if (!ids) {
            for (auto& c : conns_) out[n++] = c.get();
            return n;
        }
        for (size_t i = 0; i < nids; ++i)
            for (auto& c : conns_)
                if (c->id == ids[i]) {
                    bool dup = false;                       // an id listed twice gets one copy
                    for (size_t k = 0; k < n; ++k) dup = dup || out[k] == c.get();
                    if (!dup) out[n++] = c.get();
                    break;
                }
        return n;
    }

    // Push one frame onto ONE connection's queue (caller holds conns_mu_, which pins
    // the Conn and its fd). Backpressure, per connection: a slow-but-alive consumer
    // that never trips SO_SNDTIMEO can still let its backlog grow without bound. When
    // it would cross the cap, wedge-drop THAT connection cleanly (shutdown → poll
    // closes it), clear its backlog, and fail this send. We drop the WHOLE connection
    // rather than silently discarding individual frames: a dropped frame desyncs the WS
    // stream and gives a monitor a phantom gap; a clean full drop is honest and
    // terminal (same outcome the FE already handles for a SO_SNDTIMEO drop). `f` is
    // consumed either way (a rejected frame releases its token when it destructs).
    bool enqueue_(Conn& c, OutFrame&& f) {
        std::lock_guard<std::mutex> g(c.out_mu);
        if (c.out_bytes + f.total > kOutboundHardCapBytes) {
            ::shutdown(c.fd, 2 /* SD_BOTH / SHUT_RDWR */);
            c.drop_requested.store(true, std::memory_order_release);  // poll() finishes the close
            c.out_q.clear();
            c.out_bytes = 0;
            return false;
        }
        c.out_bytes += f.total;
        c.out_q.push_back(std::move(f));
        c.out_cv.notify_one();
        return true;
    }

    // Build the WHOLE WS frame (header + payload) into one owned buffer and
    // ENQUEUE it for the recipients' writer threads; do NOT touch a socket. Returns
    // true if it reached at least one connection (see the send_* contract above).
    // Callable from any thread; when called under the ordered-emit gate the enqueue
    // order is the wire order (per connection).
    //
    // Cost: one owned buffer holding a copy of the caller's payload (up to ~16 MiB
    // for a max preview) — built ONCE however many connections receive it. That
    // extra memcpy is unavoidable — the caller's buffer is transient (a staged sink's
    // scratch) and must not outlive this call — and is a bounded, memcpy-scale price
    // versus the pre-async cost: a blocking ::send that could stall the whole ordered
    // lane on the client's socket for up to SO_SNDTIMEO (1.5 s) per frame. With no
    // connection at all nothing is built (the has_client() fast path).
    bool send_frame_(int opcode, const uint8_t* data, size_t n,
                     const ConnId* ids, size_t nids) {
        if (nconn_.load(std::memory_order_acquire) == 0) return false;
        uint8_t hdr[10];
        size_t  hlen = build_header_(opcode, n, hdr);
        std::vector<uint8_t> frame = acquire_buf_(hlen + n);  // pooled buffer (perf/ws-lean)
        frame.insert(frame.end(), hdr, hdr + hlen);
        if (n) frame.insert(frame.end(), data, data + n);

        std::lock_guard<std::mutex> g(conns_mu_);
        Conn* tgt[kMaxConns];
        const size_t nt = pick_targets_(ids, nids, tgt);
        if (nt == 0) { release_buf_(std::move(frame)); return false; }
        if (nt == 1) {                                   // the common case: pooled, no sharing
            OutFrame f;
            f.total = frame.size();
            f.bytes = std::move(frame);
            return enqueue_(*tgt[0], std::move(f));
        }
        // Several recipients: ONE buffer, one ref per recipient (freed with the last).
        auto* sh = new SharedOwner((int)nt);
        sh->own = std::move(frame);
        bool any = false;
        for (size_t i = 0; i < nt; ++i) {
            OutFrame f;
            f.segs.push_back({sh->own.data(), sh->own.size()});
            f.owner   = sh;
            f.release = &SharedOwner::unref;
            f.total   = sh->own.size();
            any = enqueue_(*tgt[i], std::move(f)) || any;
        }
        return any;
    }

    // Zero-copy owned enqueue (xi.emit@2 / perf/ws-lean). Mirrors send_frame_'s
    // recipient / byte-cap handling, but the payload is BORROWED (`segs`, kept alive by
    // `owner`) and NEVER copied — only the small WS header is host-owned. Takes
    // ownership of `owner` UNCONDITIONALLY: the local Guard releases it on every early
    // return; on a successful enqueue the queued OutFrame owns it and ~OutFrame
    // releases it after the send (or a later drop/teardown), exactly once.
    bool enqueue_owned_(int opcode, const BinSpan* segs, int nseg,
                        void* owner, void (*release)(void*),
                        const ConnId* ids, size_t nids) {
        struct Guard {
            void* o; void (*r)(void*);
            ~Guard() { if (o && r) r(o); }
        } guard{owner, release};

        if (nconn_.load(std::memory_order_acquire) == 0) return false;   // Guard frees owner
        size_t payload = 0;
        for (int i = 0; i < nseg; ++i)
            if (segs[i].data) payload += segs[i].len;

        uint8_t hdr[10];
        size_t  hlen  = build_header_(opcode, payload, hdr);
        size_t  total = hlen + payload;

        std::lock_guard<std::mutex> g(conns_mu_);
        Conn* tgt[kMaxConns];
        const size_t nt = pick_targets_(ids, nids, tgt);
        if (nt == 0) return false;                                       // Guard frees owner
        // One recipient hands the producer's token straight through; several share it
        // behind a refcount so release() still runs exactly once.
        SharedOwner* sh = nullptr;
        if (nt > 1) {
            sh = new SharedOwner((int)nt);
            sh->owner = owner; sh->release = release;
            guard.o = nullptr;                  // disarm: the SharedOwner owns the token now
        }
        bool any = false;
        for (size_t i = 0; i < nt; ++i) {
            OutFrame f;
            f.bytes.assign(hdr, hdr + hlen);        // small host-owned header only
            f.segs.assign(segs, segs + nseg);       // borrowed payload spans (tiny copy)
            f.total = total;
            if (sh) { f.owner = sh;    f.release = &SharedOwner::unref; }
            else    { f.owner = owner; f.release = release; guard.o = nullptr; }
            any = enqueue_(*tgt[i], std::move(f)) || any;
        }
        return any;
    }
};

} // namespace xi::ws
