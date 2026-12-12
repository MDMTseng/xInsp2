import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { XiClient } from '../../ui-components/src/ws-client.mjs';

export interface WsClientOptions {
    url: string;
    reconnectMs?: number;
    /** Optional shared secret — sent as `Authorization: Bearer <secret>` in
     *  the handshake. Required when the backend was started with --auth. */
    authSecret?: string;
}

// XiClient (the shared generic client the web components + plugin webUIs use)
// owns the wire protocol; this class is now a thin node-side adapter around it.
// It keeps its long-standing public surface — the `open`/`close`/`json`/`binary`
// events, id-supplied `sendCmd`, `setUrl`/`getUrl`, steady-state auto-reconnect —
// so extension.ts (its only consumer) is untouched, while the actual transport,
// request/response correlation, JSON dispatch and 503-busy handling all run
// through the same XiClient code as every other frontend.
//
// Two things live HERE rather than in XiClient because they are node/extension
// specifics XiClient deliberately leaves to the caller:
//   1. Auth — a browser WebSocket can't set request headers, so we inject a
//      subclass of the `ws` package that adds `Authorization: Bearer <secret>`.
//   2. Steady-state reconnect — XiClient.retry only covers the initial connect;
//      reconnect-on-drop after a healthy session is the wrapper's job (below).
export class WsClient extends EventEmitter {
    private xi: XiClient | null = null;
    private url: string;
    private reconnectMs: number;
    private authSecret?: string;
    private closed = false;
    // True while the live XiClient has opened and its `close` hasn't been
    // emitted yet — i.e. consumers currently believe we're connected.
    private opened = false;
    // Pending reconnect backoff timer (kept so dispose()/supersede can clear it
    // instead of leaving it to keep the event loop alive for reconnectMs).
    private retryTimer: ReturnType<typeof setTimeout> | null = null;
    private readonly WsImpl: unknown;

    constructor(opts: WsClientOptions) {
        super();
        this.url = opts.url;
        this.reconnectMs = opts.reconnectMs ?? 2000;
        this.authSecret = opts.authSecret;
        this.WsImpl = makeWebSocketImpl(this.authSecret);
    }

    // Update the target URL before connect() — used when the extension resolves a
    // free backend port at spawn time (managed mode auto-port).
    setUrl(url: string): void { this.url = url; }
    getUrl(): string { return this.url; }

    connect(): void {
        if (this.closed) return;
        // ONE live connection. connect() is called both by the reconnect loop
        // below and explicitly (initial spawn, auto-respawn, Restart Backend), so
        // a second call used to leave TWO XiClients racing: `this.xi` pointed at
        // the newest (possibly still-failing) one while the other one opened, so
        // `connected` read false and sendCmd() silently dropped commands until
        // they timed out. The newest call now supersedes: the previous client is
        // hard-closed (terminate, not a graceful close — a half-dead peer would
        // hold its in-flight cmds for the `ws` lib's 30 s close timeout; this way
        // they reject at once, exactly once) and every event / retry of a
        // superseded client is ignored.
        //
        // If the superseded client had OPENED, consumers believe they're
        // connected, so `close` is emitted synchronously here: they observe a
        // proper close -> open cycle (extension.ts's close handler resets
        // verdicts / health / hasProject, and its open handler replays
        // open_project + compile_and_load only after a close). Only the
        // superseded socket's own LATE close is swallowed (live() gate below).
        this.clearRetry();
        const prev = this.xi;
        const prevOpened = this.opened;
        const xi = new XiClient(this.url, { WebSocketImpl: this.WsImpl });
        this.xi = xi;
        this.opened = false;
        const live = () => this.xi === xi;
        if (prev) { try { prev.terminate('connection superseded'); } catch { /* already down */ } }
        if (prevOpened) this.emit('close');

        xi.onOpen(() => { if (live()) { this.opened = true; this.emit('open'); } });
        xi.onClose(() => {
            // XiClient emits exactly one `close` per connection (pre-open failure
            // OR post-open drop). Mirror the original's reconnect-on-close loop —
            // any close while not disposed schedules a fresh connect after the
            // backoff, so a bounced/respawned backend is re-attached automatically.
            if (!live()) return;                 // superseded by a newer connect()
            this.opened = false;
            this.emit('close');
            if (!this.closed) {
                this.clearRetry();
                this.retryTimer = setTimeout(() => {
                    this.retryTimer = null;
                    if (live()) this.connect();
                }, this.reconnectMs);
            }
        });
        // Re-emit every inbound application frame as the flat `json` event the
        // extension's dispatcher expects. XiClient consumes `rsp` frames into its
        // own correlation map (they resurface via sendCmd below), so only the
        // unsolicited channels — events, instance lists, log lines — pass through
        // here; that is exactly the set the extension's `json` handler routes.
        xi.onEvent((msg) => { if (live()) this.emit('json', msg); });
        xi.onInstances((msg) => { if (live()) this.emit('json', msg); });
        xi.onLog((msg) => { if (live()) this.emit('json', msg); });
        xi.onBinary((data) => {
            if (live()) this.emit('binary', Buffer.isBuffer(data) ? data : Buffer.from(data));
        });

        // The wrapper drives reconnect off the `close` event, so a pre-open
        // connect failure is expected here — swallow the rejection. (A malformed
        // URL makes XiClient's constructor call throw; XiClient still emits
        // `close` for it, so the loop keeps retrying until setUrl() fixes it.)
        xi.connect().catch(() => { /* close handler schedules the retry */ });
    }

    // "Reconnect soon" for callers that know the backend is (about to be) back,
    // e.g. the extension's auto-respawn right after it spawned a new process.
    // Unlike connect() it never supersedes: if a connection is already OPEN or
    // its handshake is in flight it does nothing; otherwise it skips the pending
    // backoff and connects now. The auto-respawn used to call connect() ~2 s
    // after the drop -- the same moment the close-loop's own retry fires -- so
    // whenever the loop's attempt opened first (~30 ms earlier) the respawn's
    // connect() superseded a just-opened connection: the open handler's
    // open_project/compile_and_load replay and any cmd sent on that open were
    // rejected ("connection superseded"), or dropped while `connected` read
    // false (-> 120 s timeout), and the replacement handshake met the
    // single-client 503 until the old slot freed.
    kick(): void {
        if (this.closed) return;
        const ws = this.xi?.ws;
        if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
        this.connect();
    }

    // Fire a command with a CALLER-supplied id and surface its reply as a
    // synthetic `{type:'rsp', id, ...}` json event, so the extension's existing
    // id-keyed pending map keeps working unchanged. XiClient owns the on-the-wire
    // id + correlation; the caller's `id` is a purely local dispatch token.
    sendCmd(id: number, name: string, args?: Record<string, unknown>): void {
        if (!this.connected) return;   // mirror the original no-op-when-down
        this.xi!.cmd(name, args)
            .then((data) => this.emit('json', { type: 'rsp', id, ok: true, data }))
            .catch((err) => this.emit('json', {
                type: 'rsp', id, ok: false,
                error: err && err.message ? err.message : String(err),
            }));
    }

    // Hard close, like supersede: terminate() rejects in-flight cmds at once
    // instead of holding them for the `ws` lib's 30 s close timeout against a
    // half-dead peer (each still surfaces once as an ok:false `rsp`, settling
    // the caller's id map). Clearing `xi` first gates the socket's late
    // close, so a disposed client emits no `close` and schedules no retry.
    dispose(): void {
        this.closed = true;
        this.opened = false;
        this.clearRetry();
        const xi = this.xi;
        this.xi = null;
        if (xi) { try { xi.terminate('client disposed'); } catch {} }
    }

    private clearRetry(): void {
        if (this.retryTimer) { clearTimeout(this.retryTimer); this.retryTimer = null; }
    }

    get connected(): boolean {
        return !!this.xi && !!this.xi.ws && this.xi.ws.readyState === WebSocket.OPEN;
    }
}

// Build the WebSocket implementation XiClient should construct. Without auth this
// is just the `ws` package class. With auth we return a subclass that pins the
// Authorization header on every handshake — XiClient calls `new Impl(url)` with a
// single arg (no header hook), so the secret has to ride in via the constructor.
function makeWebSocketImpl(authSecret?: string): unknown {
    if (!authSecret) return WebSocket;
    return class AuthWebSocket extends WebSocket {
        constructor(url: string) {
            super(url, { headers: { Authorization: `Bearer ${authSecret}` } });
        }
    };
}
