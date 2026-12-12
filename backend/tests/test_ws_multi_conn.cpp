// test_ws_multi_conn — the multi-client seat model of xi::ws::Server (xi_ws_server.hpp).
//
// Proves, against the real server over loopback sockets:
//   A. SEATS      — the first connection takes the Control seat, later ones are
//                   Observers; `?role=observer` never takes a free seat; the seat frees
//                   when its holder leaves (observers are NOT auto-promoted);
//                   claim_control: refused on a held seat, forced handoff, idempotent.
//   B. ROUTING    — send_text reaches everyone, send_text_to / reply_text exactly one
//                   connection; send_binary_owned_to reaches only the listed ids (an
//                   unknown id is skipped); the producer's ownership token is released
//                   EXACTLY once however many connections shared the frame, and also when
//                   nobody matched.
//   C. ISOLATION  — per-connection backpressure: a wedged OBSERVER is byte-cap dropped
//                   alone while the controller keeps receiving every frame in order.
//   D. LIMIT      — past kMaxConns a new connect gets 503 `connection-limit`.
//
// Windows-only (raw Winsock client helpers), like its siblings test_ws_async_writer /
// test_ws_teardown_race; on POSIX it compiles to a no-op pass.
#include <xi/xi_ws_server.hpp>

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#define CHECK(expr)                                                  \
    do {                                                             \
        if (!(expr)) {                                               \
            std::fprintf(stderr, "FAIL %s:%d: %s\n",                 \
                __FILE__, __LINE__, #expr);                          \
            std::abort();                                            \
        }                                                            \
    } while (0)

#ifdef _WIN32

using xi::ws::ConnId;
using xi::ws::Seat;

// Connect + RFC 6455 handshake on `target` (e.g. "/" or "/?role=observer"). Returns the
// socket, or INVALID_SOCK; `status` (optional) receives the HTTP status line's code.
static socket_t connect_ws(int port, const char* target = "/", int* status = nullptr) {
    socket_t s = ::socket(AF_INET, SOCK_STREAM, 0);
    if (s == INVALID_SOCK) return INVALID_SOCK;
    sockaddr_in a{};
    a.sin_family      = AF_INET;
    a.sin_port        = htons((u_short)port);
    a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    if (::connect(s, reinterpret_cast<sockaddr*>(&a), sizeof(a)) != 0) { CLOSESOCK(s); return INVALID_SOCK; }
    std::string req = std::string("GET ") + target + " HTTP/1.1\r\n"
        "Host: localhost\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
        "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n";
    if (::send(s, req.data(), (int)req.size(), 0) <= 0) { CLOSESOCK(s); return INVALID_SOCK; }
    std::string resp;
    char buf[1024];
    for (int i = 0; i < 16; ++i) {
        int n = ::recv(s, buf, (int)sizeof(buf), 0);
        if (n <= 0) break;
        resp.append(buf, buf + n);
        if (resp.find("\r\n\r\n") != std::string::npos) break;
    }
    if (status && resp.size() > 12) *status = std::atoi(resp.c_str() + 9);
    if (resp.find(" 101 ") == std::string::npos) { CLOSESOCK(s); return INVALID_SOCK; }
    return s;
}

static bool recv_exact(socket_t s, uint8_t* out, size_t n) {
    size_t got = 0;
    while (got < n) {
        int r = ::recv(s, reinterpret_cast<char*>(out + got), (int)(n - got), 0);
        if (r <= 0) return false;
        got += (size_t)r;
    }
    return true;
}
// One server->client frame (unmasked). false on close/timeout.
static bool read_frame(socket_t s, std::vector<uint8_t>& payload) {
    uint8_t h2[2];
    if (!recv_exact(s, h2, 2)) return false;
    uint64_t len = h2[1] & 0x7F;
    if (len == 126) { uint8_t e[2]; if (!recv_exact(s, e, 2)) return false; len = ((uint64_t)e[0] << 8) | e[1]; }
    else if (len == 127) { uint8_t e[8]; if (!recv_exact(s, e, 8)) return false; len = 0; for (int i = 0; i < 8; ++i) len = (len << 8) | e[i]; }
    payload.resize((size_t)len);
    return len == 0 || recv_exact(s, payload.data(), (size_t)len);
}
static void set_rcv_timeout(socket_t s, int ms) {
    DWORD t = (DWORD)ms;
    ::setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, (const char*)&t, sizeof(t));
}
// Send a masked client TEXT frame.
static void send_text_frame(socket_t s, const std::string& txt) {
    std::vector<uint8_t> f;
    f.push_back(0x81);
    CHECK(txt.size() < 126);
    f.push_back((uint8_t)(0x80 | txt.size()));
    const uint8_t mask[4] = {1, 2, 3, 4};
    f.insert(f.end(), mask, mask + 4);
    for (size_t i = 0; i < txt.size(); ++i) f.push_back((uint8_t)txt[i] ^ mask[i & 3]);
    CHECK(::send(s, (const char*)f.data(), (int)f.size(), 0) == (int)f.size());
}
// True iff the next frame within `ms` has exactly this text.
static bool next_is(socket_t s, const std::string& want, int ms = 1500) {
    set_rcv_timeout(s, ms);
    std::vector<uint8_t> pl;
    return read_frame(s, pl) && std::string(pl.begin(), pl.end()) == want;
}
// True iff NOTHING arrives within `ms`.
static bool silent(socket_t s, int ms = 300) {
    set_rcv_timeout(s, ms);
    std::vector<uint8_t> pl;
    return !read_frame(s, pl);
}

static void release_counter(void* p) { reinterpret_cast<std::atomic<int>*>(p)->fetch_add(1); }

template <class P> static bool wait_for(P pred, int ms = 4000) {
    auto dl = std::chrono::steady_clock::now() + std::chrono::milliseconds(ms);
    while (!pred() && std::chrono::steady_clock::now() < dl) std::this_thread::sleep_for(std::chrono::milliseconds(2));
    return pred();
}

int main() {
    std::fprintf(stderr, "=== test_ws_multi_conn ===\n");
    WSADATA wsd; WSAStartup(MAKEWORD(2, 2), &wsd);

    xi::ws::Server srv;
    std::mutex mu;
    std::vector<std::pair<ConnId, Seat>> opens, closes;
    std::vector<std::pair<ConnId, std::string>> texts;
    srv.on_open  = [&](ConnId c, Seat s) { std::lock_guard<std::mutex> g(mu); opens.push_back({c, s}); };
    srv.on_close = [&](ConnId c, Seat s) { std::lock_guard<std::mutex> g(mu); closes.push_back({c, s}); };
    srv.on_text  = [&](ConnId c, std::string_view t) {
        { std::lock_guard<std::mutex> g(mu); texts.push_back({c, std::string(t)}); }
        srv.reply_text("re:" + std::string(t));   // a command reply: requester only
    };
    CHECK(srv.start(0));
    const int port = srv.local_port();
    std::atomic<bool> stop_poll{false};
    std::thread poll_thread([&] { while (!stop_poll) srv.poll(1); });
    auto n_opens  = [&] { std::lock_guard<std::mutex> g(mu); return opens.size(); };
    auto n_closes = [&] { std::lock_guard<std::mutex> g(mu); return closes.size(); };

    // ------------------------------------------------------------ A. seats
    socket_t A = connect_ws(port);           CHECK(A != INVALID_SOCK); CHECK(wait_for([&] { return n_opens() == 1; }));
    socket_t B = connect_ws(port);           CHECK(B != INVALID_SOCK); CHECK(wait_for([&] { return n_opens() == 2; }));
    socket_t V = connect_ws(port, "/?role=observer"); CHECK(V != INVALID_SOCK); CHECK(wait_for([&] { return n_opens() == 3; }));
    ConnId ca, cb, cv;
    { std::lock_guard<std::mutex> g(mu);
      CHECK(opens[0].second == Seat::Control); CHECK(opens[1].second == Seat::Observer); CHECK(opens[2].second == Seat::Observer);
      ca = opens[0].first; cb = opens[1].first; cv = opens[2].first; }
    CHECK(ca != cb && cb != cv && ca != 0);
    CHECK(srv.control_conn() == ca);
    CHECK(srv.seat_of(ca) == Seat::Control && srv.seat_of(cb) == Seat::Observer);
    CHECK(srv.connection_count() == 3);

    ConnId prev = 99;
    CHECK(!srv.claim_control(cb, /*force=*/false, &prev)); CHECK(prev == ca); CHECK(srv.control_conn() == ca);
    CHECK(srv.claim_control(ca, false, &prev));            CHECK(prev == ca);   // idempotent
    CHECK(srv.claim_control(cb, /*force=*/true, &prev));   CHECK(prev == ca); CHECK(srv.control_conn() == cb);
    CHECK(srv.seat_of(ca) == Seat::Observer);               // demoted, still connected
    CHECK(srv.connection_count() == 3);
    std::fprintf(stderr, "  A(seats): control=%llu observers ok, claim/force handoff ok\n", (unsigned long long)cb);

    // ---------------------------------------------------------- B. routing
    CHECK(srv.send_text("all"));
    CHECK(next_is(A, "all")); CHECK(next_is(B, "all")); CHECK(next_is(V, "all"));
    CHECK(srv.send_text_to(cb, "only-b"));
    CHECK(next_is(B, "only-b")); CHECK(silent(A)); CHECK(silent(V));
    CHECK(!srv.send_text_to(424242, "nobody"));             // unknown id: reaches no one
    send_text_frame(V, "ask");                              // reply_text -> the asker only
    CHECK(next_is(V, "re:ask")); CHECK(silent(A)); CHECK(silent(B));

    std::atomic<int> rel{0};
    std::vector<uint8_t> payload(5000, 0x5A);
    xi::ws::BinSpan seg{payload.data(), payload.size()};
    const ConnId two[] = {ca, cv, 424242 /*gone: skipped*/, ca /*dup: one copy*/};
    CHECK(srv.send_binary_owned_to(two, 4, &seg, 1, &rel, &release_counter));
    { std::vector<uint8_t> pl; set_rcv_timeout(A, 1500); CHECK(read_frame(A, pl) && pl == payload);
                               set_rcv_timeout(V, 1500); CHECK(read_frame(V, pl) && pl == payload); }
    CHECK(silent(B));                                       // not addressed
    CHECK(silent(A, 200));                                  // the duplicate id got exactly ONE copy
    CHECK(wait_for([&] { return rel.load() >= 1; }));
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    CHECK(rel.load() == 1);                                 // shared by 2 recipients, released once
    std::atomic<int> rel0{0};
    const ConnId none_match[] = {777};
    CHECK(!srv.send_binary_owned_to(none_match, 1, &seg, 1, &rel0, &release_counter));
    CHECK(!srv.send_binary_owned_to(none_match, 0, &seg, 1, &rel0, &release_counter));
    CHECK(rel0.load() == 2);                                // nobody matched: still released (once each)
    std::fprintf(stderr, "  B(routing): broadcast/targeted/reply ok, owner released once (shared=%d, none=%d)\n",
                 rel.load(), rel0.load());

    // ----------------------------------------- seat frees when its holder leaves
    CLOSESOCK(B);                                            // B holds the seat now
    CHECK(wait_for([&] { return n_closes() == 1; }));
    { std::lock_guard<std::mutex> g(mu); CHECK(closes[0].first == cb); CHECK(closes[0].second == Seat::Control); }
    CHECK(srv.control_conn() == 0);                          // freed, A/V NOT auto-promoted
    CHECK(srv.seat_of(ca) == Seat::Observer && srv.seat_of(cv) == Seat::Observer);
    CHECK(srv.send_text("still-up")); CHECK(next_is(A, "still-up")); CHECK(next_is(V, "still-up"));
    CHECK(srv.claim_control(cv, /*force=*/false));           // free seat: no force needed
    CHECK(srv.control_conn() == cv);
    CLOSESOCK(A);                                            // an OBSERVER leaving...
    CHECK(wait_for([&] { return n_closes() == 2; }));
    { std::lock_guard<std::mutex> g(mu); CHECK(closes[1].second == Seat::Observer); }
    CHECK(srv.control_conn() == cv);                         // ...leaves the controller alone
    CHECK(srv.connection_count() == 1);
    CHECK(srv.send_text("last")); CHECK(next_is(V, "last"));
    CLOSESOCK(V);
    CHECK(wait_for([&] { return n_closes() == 3 && !srv.has_client(); }));

    // ------------------------------------------- C. a wedged observer drops alone
    {
        socket_t C = connect_ws(port);                       // takes the (free) control seat
        CHECK(C != INVALID_SOCK); CHECK(wait_for([&] { return n_opens() == 4; }));
        socket_t W = connect_ws(port);                       // observer that never reads
        CHECK(W != INVALID_SOCK); CHECK(wait_for([&] { return n_opens() == 5; }));
        ConnId cw; { std::lock_guard<std::mutex> g(mu); CHECK(opens[3].second == Seat::Control); cw = opens[4].first; }
        // 6000 x 64 KiB = ~375 MB > the 256 MiB per-connection cap + the kernel buffers.
        const int kFrames = 6000;
        std::atomic<int> got{0}; std::atomic<bool> order_ok{true};
        std::thread reader([&] {                             // the healthy controller drains everything
            std::vector<uint8_t> pl; set_rcv_timeout(C, 8000);
            while (read_frame(C, pl)) {
                if (pl.size() < 4) { order_ok = false; break; }
                uint32_t seq = ((uint32_t)pl[0] << 24) | (pl[1] << 16) | (pl[2] << 8) | pl[3];
                if (seq != (uint32_t)got.load()) order_ok = false;
                if (++got == kFrames) break;
            }
        });
        std::vector<uint8_t> f(64 * 1024, 0);
        int sent = 0;
        for (; sent < kFrames; ++sent) {
            f[0] = (uint8_t)(sent >> 24); f[1] = (uint8_t)(sent >> 16); f[2] = (uint8_t)(sent >> 8); f[3] = (uint8_t)sent;
            CHECK(srv.send_binary(f.data(), f.size()));      // true: the controller keeps getting it
            if ((sent & 63) == 0) std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
        reader.join();
        CHECK(wait_for([&] { return srv.connection_count() == 1; }));
        CHECK(srv.control_conn() != 0 && srv.seat_of(srv.control_conn()) == Seat::Control);
        CHECK(order_ok.load()); CHECK(got.load() == kFrames);
        CHECK(wait_for([&] {   // on_close follows the registry removal by a hair
            std::lock_guard<std::mutex> g(mu);
            for (auto& c : closes) if (c.first == cw) return true;
            return false; }));
        std::fprintf(stderr, "  C(isolation): controller got %d/%d in order; wedged observer dropped alone\n", got.load(), kFrames);
        CLOSESOCK(W); CLOSESOCK(C);
        CHECK(wait_for([&] { return !srv.has_client(); }));
    }

    // ------------------------------------------------------------- D. the limit
    {
        std::vector<socket_t> socks;
        for (int i = 0; i < 16; ++i) { socket_t s = connect_ws(port); CHECK(s != INVALID_SOCK); socks.push_back(s); }
        CHECK(wait_for([&] { return srv.connection_count() == 16; }));
        // Connect WITHOUT sending a request: the server answers a rejected connect
        // immediately (503 + FIN), so we read it with nothing unread on the server side
        // to turn its close into an RST that would swallow the response.
        socket_t extra = ::socket(AF_INET, SOCK_STREAM, 0);
        sockaddr_in sa{}; sa.sin_family = AF_INET; sa.sin_port = htons((u_short)port);
        sa.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
        CHECK(::connect(extra, reinterpret_cast<sockaddr*>(&sa), sizeof(sa)) == 0);
        set_rcv_timeout(extra, 2000);
        char rb[256] = {0};
        int rn = ::recv(extra, rb, sizeof(rb) - 1, 0);
        CHECK(rn > 0);
        CHECK(std::strstr(rb, " 503 ") != nullptr);
        CHECK(std::strstr(rb, "X-Xi-Reason: connection-limit") != nullptr);
        CLOSESOCK(extra);
        for (auto s : socks) CLOSESOCK(s);
        CHECK(wait_for([&] { return !srv.has_client(); }));
        socket_t again = connect_ws(port);                   // capacity is back
        CHECK(again != INVALID_SOCK); CLOSESOCK(again);
        std::fprintf(stderr, "  D(limit): 16 live ok, 17th -> 503, recovers after drop\n");
    }

    stop_poll = true; poll_thread.join(); srv.stop();
    std::fprintf(stderr, "\nALL TESTS PASSED\n");
    return 0;
}

#else
int main() { std::fprintf(stderr, "test_ws_multi_conn: Windows-only (raw Winsock client) — skipped\n"); return 0; }
#endif
