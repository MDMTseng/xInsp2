//
// xi-step-map.mjs — <xi-step-map>: the web/HMI view of the Step Map (phase 1,
// docs/roadmap/step-map-and-hmi.md). Vanilla custom element (like the dashboard
// cards), no framework.
//
// One node per step path (the identity; see ../step-map.mjs, the model shared
// with the VS Code panel), in code order, flat (no name-based groups); each
// coloured from the newest `xi.steps` trace: green = ran ok, red = NG verdict
// step or an exception (⚠ = threw, in a crashed run's own trace), grey = not
// run in that run. Every status also has a
// non-colour cue (glyph ✓ ✕ – + the status word in the tooltip / aria-label).
//
// Data: set `el.client = <connected or connecting XiClient>`. The element then
//   - subscribes the channel on the expose instance (exchange
//     {command:"subscribe",channels:["xi.steps"],owner,session}) on every `open`,
//     and unsubscribes (same owner) when removed from the DOM or handed another
//     client. expose ref-counts per owner (one per element), so another viewer
//     keeps its subscription; `session` is one id per WebSocket shared by every
//     element on that client, so a dead page's owners are dropped by the next
//     connection;
//   - decodes XEX1 binary frames on that channel (src/xex1.mjs, the expose
//     webUI's decoder verbatim);
//   - on `close` keeps the last map but marks it STALE (dimmed, dashed, header
//     says so) until a trace arrives on the new connection.
// Hosts with their own transport call `feedFrame(bytes)` or `feedTrace(trace)`.
//
// Attributes: sink (expose instance, default "expose"), channel (default "xi.steps"),
//   lang (zh-TW | en | any BCP-47 tag: zh-* → zh-TW, else en; default
//   navigator.language; live — changing it re-renders). Strings: ../step-i18n.mjs
//   (D14); step names are never translated.
// Properties: client (set), markers (set: seed sites [{p,f,l}] so never-run steps
//   show grey), nodes / run / state (read).
// Methods: feedFrame(bytes) → bool, feedTrace(trace), reset() (also drops seeds).
// Event: `xi-step-select` {path, file, line} on node click (bubbles, composed).
//   A web page has no editor; the host decides what a click means.
//
import { StepModel, STEPS_CHANNEL, traceFromFrame, threwStep, baseName } from "../step-map.mjs";
import { t, langOf } from "../step-i18n.mjs";

// expose subscription identity: owner = this element, session = the client's
// current WebSocket (all elements on one connection share it; a reconnect gets
// a new one, which makes expose drop the previous connection's owners).
let ownerSeq = 0;
const rid = () => Math.random().toString(36).slice(2, 10);
const sessions = new WeakMap();
const sessionOf = (c) => {
  const ws = c && c.ws;
  if (!ws) return "";
  let s = sessions.get(ws);
  if (!s) { s = "web-" + rid(); sessions.set(ws, s); }
  return s;
};

const CSS = `
  :host { display:block; box-sizing:border-box; height:100%; overflow:auto;
          --xi-ok:#3ad17a; --xi-ng:#ff5b5b; --xi-none:#8b949e;
          background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd);
          font:13px/1.4 system-ui,sans-serif; }
  .wrap { padding:8px 10px; }
  .bar { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:8px; }
  .run { font-weight:600; }
  .pill { font-size:11px; padding:1px 7px; border-radius:9px; border:1px solid currentColor; opacity:.85; }
  .pill.live { color:var(--xi-ok); } .pill.waiting { color:#9ad; }
  .pill.stale, .pill.down { color:#ffb454; }
  .note { font-size:12px; color:#999; }
  .crash { display:none; margin:0 0 8px; padding:4px 8px; font-size:12px;
           border-left:3px solid var(--xi-ng); background:#ff5b5b1a; }
  .crash.on { display:block; }
  section + section { margin-top:10px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:8px; }
  .node { all:unset; box-sizing:border-box; cursor:pointer; display:grid;
          grid-template-columns:16px 1fr; column-gap:6px; align-items:center; min-width:0;
          padding:7px 10px; border-radius:6px; border:1px solid #444; border-left-width:4px;
          background:#262626; }
  .node:hover, .node:focus-visible { outline:1px solid #6aa0ff; }
  .ic { font-weight:700; text-align:center; }
  .nm { font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .loc { grid-column:2; font-size:11px; color:#999; font-family:ui-monospace,Consolas,monospace;
         overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .node.ok   { border-left-color:var(--xi-ok); }   .node.ok .ic   { color:var(--xi-ok); }
  .node.ng   { border-left-color:var(--xi-ng); background:#3a2222; } .node.ng .ic { color:var(--xi-ng); }
  .node.none { border-left-color:var(--xi-none); opacity:.6; } .node.none .ic { color:var(--xi-none); }
  .node.threw .nm::after { content:" ⚠"; color:var(--xi-ng); }
  .wrap.stale .node { opacity:.45; border-style:dashed; }
  .empty { color:#999; font-size:12px; padding:6px 0; }
  code { font-family:ui-monospace,Consolas,monospace; }
`;

const GLYPH = { ok: "✓", ng: "✕", none: "–" };

class XiStepMap extends HTMLElement {
  static get observedAttributes() { return ["lang"]; }
  attributeChangedCallback(name, oldV, newV) {
    if (name === "lang" && oldV !== newV) { this._builtVersion = -1; this._schedule(); }
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() { return langOf(this.getAttribute("lang") || (globalThis.navigator && globalThis.navigator.language) || "en"); }
  _t(key, args) { return t(this.locale, key, args); }

  constructor() {
    super();
    this._model = new StepModel();
    this._offs = [];
    this._client = null;
    this._owner = "xi-step-map#" + (++ownerSeq) + "-" + rid();   // expose subscription owner
    this._subscribedOn = null;   // client our subscribe went out on (unsubscribe target)
    this._conn = "none";     // none | open | closed
    this._stale = false;     // last map is from a previous connection
    this._note = null;       // {key, args}: rendered in the current language
    this._builtVersion = -1;
    this._btns = new Map();  // site key → button
    this._raf = 0;
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`;
    this._wrap = root.querySelector(".wrap");
    this._runEl = root.querySelector(".run");
    this._pill = root.querySelector(".pill");
    this._noteEl = root.querySelector(".note");
    this._crashEl = root.querySelector(".crash");
    this._body = root.querySelector(".body");
    this._body.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest(".node");
      const n = b && this._nodeByKey(b.dataset.key);
      if (n) this.dispatchEvent(new CustomEvent("xi-step-select",
        { detail: { path: n.path, file: n.file, line: n.line }, bubbles: true, composed: true }));
    });
  }

  get sink() { return this.getAttribute("sink") || "expose"; }
  get channel() { return this.getAttribute("channel") || STEPS_CHANNEL; }

  connectedCallback() {
    // Re-attach after a move/re-insert (listeners are dropped on disconnect so a
    // removed element — e.g. a re-rendered dashboard card — does not leak).
    if (this._client && !this._offs.length) this.client = this._client;
    this._render();
  }
  disconnectedCallback() {
    this._offs.forEach((off) => off()); this._offs = [];
    this._unsubscribe(this._client);
    if (this._raf) { (globalThis.cancelAnimationFrame || clearTimeout)(this._raf); this._raf = 0; }
  }

  // ---- transport -----------------------------------------------------------
  get client() { return this._client; }
  set client(c) {
    this._offs.forEach((off) => off()); this._offs = [];
    if (this._client && this._client !== c) this._unsubscribe(this._client);
    this._client = c || null;
    this._conn = "none";
    if (!c || !this.isConnected) { this._schedule(); return; }   // attaches on connect
    this._offs.push(
      c.onBinary((data) => this.feedFrame(data)),
      c.onOpen(() => { this._conn = "open"; this._subscribe(); this._schedule(); }),
      c.onClose(() => { this._conn = "closed"; if (this._model.shown) this._stale = true; this._schedule(); }),
    );
    // A recompiled script has new line numbers: what earlier traces taught is
    // obsolete (the VS Code panel resets on the same event).
    if (typeof c.onEvent === "function")
      this._offs.push(c.onEvent((m) => {
        if (m && m.name === "compile_finished" && m.data && m.data.ok !== false) { this._model.clearRuns(); this._stale = false; this._schedule(); }
      }));
    if (c.ws && c.ws.readyState === 1) { this._conn = "open"; this._subscribe(); }
    this._schedule();
  }

  async _subscribe() {
    const c = this._client;
    if (!c) return;
    this._subscribedOn = c;
    try {
      const r = await c.exchange(this.sink, { command: "subscribe", channels: [this.channel],
                                              owner: this._owner, session: sessionOf(c) });
      if (c !== this._client) return;              // client swapped while awaiting
      this._note = r && r.ok === false ? { key: "hmi.refused", args: { sink: this.sink } } : null;
    } catch (e) {
      if (c !== this._client) return;
      this._note = { key: "hmi.noSink", args: { sink: this.sink, err: (e && e.message) || e } };
    }
    this._schedule();
  }

  // Release this element's ref (fire-and-forget; nothing to do on a closed
  // socket: the next connection's session drops it on the expose side).
  _unsubscribe(c) {
    if (!c || this._subscribedOn !== c || !c.ws || c.ws.readyState !== 1) return;
    this._subscribedOn = null;
    Promise.resolve()
      .then(() => c.exchange(this.sink, { command: "unsubscribe", channels: [this.channel],
                                          owner: this._owner, session: sessionOf(c) }))
      .catch(() => {});
  }

  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(data) {
    const t = traceFromFrame(data, this.channel);
    if (!t) return false;
    this.feedTrace(t);
    return true;
  }

  feedTrace(trace) {
    if (!trace || !Array.isArray(trace.steps)) return;
    // First trace after a reconnect with a LOWER run id: the backend restarted
    // (run ids restart per process) — possibly with another script. Start over.
    if (this._stale && this._model.shown && Number(trace.run) < Number(this._model.shown.run)) this._model.clearRuns();
    // Any fresh run — a crashed one too (published at once) — ends staleness; a
    // late OLDER run (parallel dispatch) changes nothing.
    if (this._model.apply(trace) !== "old") this._stale = false;
    this._schedule();
  }

  set markers(list) { this._model.seed(list); this._schedule(); }

  reset() { this._model.reset(); this._stale = false; this._schedule(); }

  get nodes() { return this._model.nodes(); }
  get run() { return this._model.shown ? this._model.shown.run : null; }
  /** "empty" (no trace yet) | "live" | "stale" (map from a dropped connection). */
  get state() { return this._stale ? "stale" : this._model.shown ? "live" : "empty"; }

  _nodeByKey(k) { return this._model.nodes().find((n) => n.key === k); }

  // ---- render --------------------------------------------------------------
  _schedule() {
    if (this._raf) return;
    const raf = globalThis.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
    this._raf = raf(() => { this._raf = 0; this._render(); });
  }

  _render() {
    const m = this._model, t = m.shown;
    const nodes = m.nodes();
    if (this._builtVersion !== m.version) this._build(nodes);

    for (const n of nodes) {
      const b = this._btns.get(n.key);
      if (!b) continue;
      b.className = `node ${n.status}` + (n.threw ? " threw" : "");
      b.querySelector(".ic").textContent = GLYPH[n.status];
      const word = this._t(`hmi.${n.status}`) + (n.threw ? this._t("hmi.threw") : "");
      b.title = `${n.path} — ${word}\n${n.file}:${n.line}`;
      b.setAttribute("aria-label", `${n.path}: ${word}`);
    }

    const ng = t ? t.steps.filter((s) => s.s === "ng" && s.x !== 1).length : 0;
    const xt = threwStep(t);
    const T = (k, a) => this._t(k, a);
    this._runEl.textContent = !t ? T("hmi.noRun")
      : T("hmi.run", { run: t.run, n: t.steps.length }) +
        (t.x === 1 ? (xt ? T("hmi.threwIn", { step: xt.p }) : T("hmi.threwBefore")) : ng ? T("hmi.ngCount", { n: ng }) : T("hmi.allOk"));
    const pill = this._stale ? (this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"])
               : this._conn === "closed" ? ["down", "down"]
               : this._conn === "open" ? (t ? ["live", "live"] : ["waiting", "waiting"])
               : t ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${pill[0]}`;
    this._pill.textContent = T(`hmi.pill.${pill[1]}`);
    this._wrap.classList.toggle("stale", this._stale);
    const note = this._note ? T(this._note.key, this._note.args) : "";
    this._noteEl.textContent = note + (t && t.trunc ? (note ? " · " : "") + T("hmi.trunc") : "");

    const bc = m.bannerCrash(), xs = threwStep(bc);
    this._crashEl.classList.toggle("on", !!bc);
    this._crashEl.textContent = !bc ? ""
      : T("hmi.crash", { run: bc.run, where: xs ? T("hmi.crashIn", { step: xs.p, file: baseName(xs.f), line: xs.l }) : T("hmi.threwBefore") });
  }

  _build(nodes) {
    this._builtVersion = this._model.version;
    this._btns.clear();
    const doc = this.ownerDocument || document;
    this._body.replaceChildren();
    if (!nodes.length) {
      const e = doc.createElement("div");
      e.className = "empty";
      e.innerHTML = this._t("hmi.empty", { channel: esc(this.channel), sink: esc(this.sink) });
      this._body.appendChild(e);
      return;
    }
    const sec = doc.createElement("section");
    const grid = doc.createElement("div"); grid.className = "grid";
    for (const n of nodes) {
      const b = doc.createElement("button");
      b.type = "button"; b.dataset.key = n.key;
      b.innerHTML = `<span class="ic"></span><span class="nm"></span><span class="loc"></span>`;
      b.querySelector(".nm").textContent = n.name;
      b.querySelector(".loc").textContent = `${n.base}:${n.line}`;
      grid.appendChild(b);
      this._btns.set(n.key, b);
    }
    sec.appendChild(grid);
    this._body.appendChild(sec);
  }
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

if (!customElements.get("xi-step-map")) customElements.define("xi-step-map", XiStepMap);
export { XiStepMap };
