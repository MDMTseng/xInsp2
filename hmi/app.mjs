//
// app.mjs — HMI host (v1, RUN mode): connect WS, decode the stream, lay out the
// dashboard grid, and feed each card. Compose/drag-drop + save_dashboard = v1.1.
//
// Cards and the layout engine now live in the shared ui-components library
// (vendored bundle) — one source, used by the standalone HMI here and by external
// apps via `import { mountDashboard } from "@xinsp2/components"`. This page keeps
// its own compose-mode editor below. The HMI is a GENERIC dashboard host: it
// consumes only the run_result / run_finished / status events + dispatch_stats —
// no preview/vars/gid decoding (a plugin's own webUI owns those frames).
import { CARDS, XiClient,
         isLeaf, isSplit, isTabs, weightsOf, validate,
         getNode, addSibling, setCard, setWeights, removePane,
         wrapInTabs, addTab, removeTab, renameTab, setActive } from "./lib/xi-components.esm.js";

const qs = new URLSearchParams(location.search);
// Default to a same-origin /ws (served by serve.mjs's proxy) so one HTTP tunnel
// exposes both the page and the WS. Override with ?ws=ws://host:port/ for a
// direct backend connection to a separately-started backend).
const WS_URL = qs.get("ws") ||
  `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`;
const DASH = qs.get("dashboard") || "./dashboard.json";

const state = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
let cards = [];
let raf = 0;

// ---- on-page diagnostics (so issues are copyable without DevTools) ----------
const diag = document.createElement("pre");
diag.id = "xi-diag";
diag.style.cssText = "position:fixed;left:0;right:0;bottom:0;max-height:38vh;overflow:auto;margin:0;" +
  "padding:6px 10px;background:#0b0b0bdd;color:#9fe;border-top:1px solid #333;font:11px/1.45 ui-monospace,monospace;" +
  "white-space:pre-wrap;word-break:break-all;z-index:99999;user-select:text";
const pad = (n) => String(n).padStart(2, "0");
function dlog(msg) {
  const d = new Date();
  const line = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}  ${msg}`;
  diag.textContent += (diag.textContent ? "\n" : "") + line;
  diag.scrollTop = diag.scrollHeight;
  console.log("[hmi]", msg);
}
// The on-page panel is a bring-up aid — opt in with ?debug=1 so the operator
// view stays clean. dlog() still mirrors to the console regardless.
const DEBUG = qs.has("debug");
if (DEBUG) {
  addEventListener("DOMContentLoaded", () => document.body.appendChild(diag));
  if (document.body) document.body.appendChild(diag);
}
window.addEventListener("error", (e) => dlog(`JS ERROR: ${e.message} @ ${e.filename}:${e.lineno}`));
window.addEventListener("unhandledrejection", (e) => dlog(`PROMISE REJECT: ${e.reason}`));
dlog(`boot. href=${location.href}`);
dlog(`WS_URL=${WS_URL}  (host=${location.host} proto=${location.protocol})`);

const badge = () => document.getElementById("conn");
function setConn(txt, color) { const b = badge(); if (b) { b.textContent = txt; b.style.background = color; } }

// ---- canonical health/state (schema xi.health/1) ----------------------------
// The ONE authoritative read of the backend's state machine + which component (if
// any) is unhealthy — pulled once on connect (get_health, the delivery guarantee)
// and kept live by the health_changed event (accelerator). This replaces the HMI
// inferring liveness from the event stream; the connection badge stays as-is
// (transport up/down), and this small text pill next to it carries the canonical
// state. Degrades gracefully on an older backend that lacks get_health
// (feature-detected via the "unknown command" rsp): the pill stays hidden.
let healthPill = null;          // lazily inserted into the header next to #conn
let healthSupported = true;     // set false once a backend answers "unknown command"
let lastHealth = null;          // last full snapshot, so an event can overlay onto it
const STATE_COLORS = {
  boot: "#4a4a4a", project_loaded: "#3a5a7a", running: "#1e6a3a",
  degraded: "#7a4a1e", draining: "#5a5a2e", fault: "#6a1e1e",
};
function ensureHealthPill() {
  if (healthPill || !healthSupported) return healthPill;
  const conn = document.getElementById("conn");
  if (!conn || !conn.parentNode) return null;
  healthPill = document.createElement("span");
  healthPill.id = "health";
  // Mirror the #conn pill's look so this is information, not a redesign.
  healthPill.style.cssText = (conn.style.cssText || "") +
    ";font-size:12px;padding:2px 10px;border-radius:10px;color:#eee;margin-left:8px";
  healthPill.style.display = "none";
  conn.parentNode.insertBefore(healthPill, conn.nextSibling);
  return healthPill;
}
// Non-ok components as a short text list (the failing set a degraded/fault points at).
function failingText(components) {
  return (components || [])
    .filter((c) => c && c.health && c.health !== "ok")
    .map((c) => `${c.kind} "${c.name}": ${c.health}${c.reason_code ? " (" + c.reason_code + ")" : ""}`)
    .join(", ");
}
// Apply a parsed health object ({state, components?, component?}). An event carries
// only the changed `component`, so overlay it onto the last full snapshot's list.
function setHealth(h) {
  if (!h || typeof h !== "object") return;
  const pill = ensureHealthPill();
  if (!pill) return;
  let components = Array.isArray(h.components) ? h.components.slice() : (lastHealth ? lastHealth.components.slice() : []);
  if (h.component && h.component.name) {
    const c = h.component, i = components.findIndex((x) => x.kind === c.kind && x.name === c.name);
    if (i >= 0) components[i] = c; else components.push(c);
  }
  lastHealth = { state: h.state || "boot", components };
  const bad = failingText(components);
  pill.textContent = `● health: ${lastHealth.state}` + (bad ? ` — ${bad}` : "");
  pill.style.background = STATE_COLORS[lastHealth.state] || "#4a4a4a";
  pill.style.display = "";
  dlog(`health: ${lastHealth.state}${bad ? " — " + bad : ""}`);
}
function resetHealth() { lastHealth = null; if (healthPill) healthPill.style.display = "none"; }

function scheduleRender() {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; for (const el of cards) { try { el.feed(state); } catch (e) { console.error(e); } } });
}

// Render a card leaf into an element (collected into `cards` for feed()).
function renderCard(card) {
  const C = CARDS[card.type];
  const el = document.createElement(C ? `xi-card-${card.type}` : "div");
  if (!C) { el.textContent = `unknown card: ${card.type}`; el.style.cssText = "background:#3a1e1e;color:#f88;padding:8px;border-radius:6px"; }
  el.binding = card.bind || {}; el.config = card.config || {};
  // ?lang=zh-TW|en: the UI language of cards that have one (the steps card's
  // <xi-step-map>, D14); without it they follow navigator.language.
  if (qs.get("lang")) el.setAttribute("lang", qs.get("lang"));
  // A card with a `client` property (the `steps` card) reads its own expose
  // channel through the shared client (it opens no WS of its own).
  if (C && "client" in el) el.client = client;
  el.style.minWidth = "0"; el.style.minHeight = "0"; el.style.overflow = "hidden";
  if (C) cards.push(el);
  return el;
}

// ---- the live layout tree + mode (run | compose) ---------------------------
let layout = null;
let mode = qs.get("mode") === "compose" ? "compose" : "run";

// Compose overlay for a leaf: the live card behind a toolbar (type / var / title
// + split / remove). Edits mutate `layout` via the pure ops in layout.mjs.
function renderLeafCompose(card, path) {
  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;min-width:0;min-height:0;overflow:hidden;border:1px dashed #5a5a5a;border-radius:6px";
  const cardEl = renderCard(card);
  cardEl.style.cssText += ";position:absolute;inset:0;pointer-events:none;opacity:.8";
  wrap.appendChild(cardEl);

  const bar = document.createElement("div");
  bar.style.cssText = "position:absolute;top:0;left:0;right:0;z-index:2;display:flex;flex-wrap:wrap;gap:4px;" +
    "align-items:center;padding:4px;background:#000a;font:11px system-ui,sans-serif";
  const sel = document.createElement("select");
  for (const k of Object.keys(CARDS)) { const o = document.createElement("option"); o.value = o.textContent = k; if (k === card.type) o.selected = true; sel.appendChild(o); }
  sel.onchange = () => editCard(path, { type: sel.value });
  const inp = (ph, val, w) => { const i = document.createElement("input"); i.placeholder = ph; i.value = val || ""; i.size = w; i.style.cssText = "background:#222;color:#ddd;border:1px solid #444;border-radius:3px;padding:1px 4px;font:11px system-ui"; return i; };
  const varIn = inp("var", card.bind && card.bind.var, 6);
  varIn.onchange = () => editCard(path, { bind: { ...card.bind, var: varIn.value || undefined } });
  const titleIn = inp("title", card.config && card.config.title, 7);
  titleIn.onchange = () => editCard(path, { config: { ...card.config, title: titleIn.value } });
  const btn = (t, fn, tip) => { const b = document.createElement("button"); b.textContent = t; b.title = tip || ""; b.style.cssText = "padding:1px 7px;cursor:pointer"; b.onclick = fn; return b; };
  bar.append(sel, varIn, titleIn,
    btn("+⬌", () => { layout = addSibling(layout, path, "row"); reRender(); }, "add pane to the right"),
    btn("+⬍", () => { layout = addSibling(layout, path, "col"); reRender(); }, "add pane below"),
    btn("⊞", () => { layout = wrapInTabs(layout, path); reRender(); }, "wrap this pane in tabs"),
    btn("✕", () => { layout = removePane(layout, path); reRender(); }, "remove pane"));
  wrap.appendChild(bar);
  return wrap;
}
function editCard(path, patch) {
  const cur = getNode(layout, path).card;
  layout = setCard(layout, path, { ...cur, ...patch });
  reRender();
}

// A draggable divider between panes i and i+1 of an N-ary split. Dragging shifts
// the boundary between just those two panes (their combined size is preserved).
function makeDivider(path, i, col, box, els, fr) {
  const div = document.createElement("div");
  div.style.cssText = `flex:0 0 ${mode === "compose" ? 9 : 8}px;background:${mode === "compose" ? "#3a6ea5" : "#222"};` +
    (mode === "compose" ? `touch-action:none;cursor:${col ? "row-resize" : "col-resize"}` : "pointer-events:none");
  if (mode !== "compose") return div;
  // Pointer events cover mouse + touch + pen (so divider-drag works on a phone).
  div.onpointerdown = (e) => {
    e.preventDefault();
    try { div.setPointerCapture(e.pointerId); } catch {}
    const rect = box.getBoundingClientRect();
    let before = 0; for (let k = 0; k < i; k++) before += fr[k];
    const pair = fr[i] + fr[i + 1];
    const cur = fr.slice();
    const move = (ev) => {
      const f = col ? (ev.clientY - rect.top) / rect.height : (ev.clientX - rect.left) / rect.width;
      const a = Math.min(before + pair - 0.05, Math.max(before + 0.05, f)) - before; // new fr[i]
      cur[i] = a; cur[i + 1] = pair - a;
      els[i].style.flex = `${cur[i]} 1 0`; els[i + 1].style.flex = `${cur[i + 1]} 1 0`;
      div._w = cur.slice();
    };
    const up = () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); if (div._w) { layout = setWeights(layout, path, div._w); reRender(); } };
    document.addEventListener("pointermove", move); document.addEventListener("pointerup", up);
  };
  return div;
}

// A tabs/pages node: a tab strip + ALL tab bodies mounted at once. Switching a
// tab only toggles visibility (display:none) — it never destroys the inactive
// pages, so their cards keep their accumulated state + live data while hidden.
function renderTabs(node, path) {
  let active = Math.min(node.active || 0, node.tabs.length - 1);
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
  const strip = document.createElement("div");
  strip.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
  const bodyHost = document.createElement("div");
  bodyHost.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";

  const tabEls = [], bodies = [];
  const restyle = () => {
    tabEls.forEach((t, k) => { const on = k === active;
      t.style.background = on ? "#1e1e1e" : "#121212"; t.style.color = on ? "#ddd" : "#888"; });
    bodies.forEach((b, k) => { b.style.display = k === active ? (b.dataset.disp || "") : "none"; });
  };
  const show = (i) => { if (i === active) return; active = i; layout = setActive(layout, path, i); restyle(); };

  node.tabs.forEach((tb, i) => {
    const tab = document.createElement("div");
    tab.style.cssText = "display:flex;align-items:center;gap:5px;padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;" +
      "border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif";
    const label = document.createElement("span"); label.textContent = tb.name || `Page ${i + 1}`;
    tab.appendChild(label);
    tab.onclick = () => show(i);
    if (mode === "compose") {
      label.title = "double-click to rename";
      label.ondblclick = (e) => { e.stopPropagation(); const nn = prompt("Tab name", tb.name || ""); if (nn != null) { layout = renameTab(layout, path, i, nn); reRender(); } };
      if (node.tabs.length > 1) {
        const x = document.createElement("span"); x.textContent = "✕"; x.title = "remove tab"; x.style.cssText = "opacity:.55;font-size:10px";
        x.onclick = (e) => { e.stopPropagation(); layout = removeTab(layout, path, i); reRender(); };
        tab.appendChild(x);
      }
    }
    tabEls.push(tab); strip.appendChild(tab);

    const body = renderNode(tb.child, [...path, i]);  // all bodies rendered + fed
    body.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden";
    body.dataset.disp = body.style.display;   // a split body is display:flex — restore it, not ""
    bodies.push(body); bodyHost.appendChild(body);
  });

  if (mode === "compose") {
    const add = document.createElement("button"); add.textContent = "+"; add.title = "add tab";
    add.style.cssText = "margin-left:4px;padding:2px 9px;cursor:pointer";
    add.onclick = () => { layout = addTab(layout, path); reRender(); };
    strip.appendChild(add);
  }
  restyle();
  wrap.append(strip, bodyHost);
  return wrap;
}

// Recursively render a layout node. A split lays out its N children along `dir`,
// sized by weights, with a divider between each adjacent pair. In compose mode
// leaves get a toolbar and dividers are draggable; in run mode dividers are fixed.
function renderNode(node, path = []) {
  if (isLeaf(node)) return mode === "compose" ? renderLeafCompose(node.card, path) : renderCard(node.card);
  if (isTabs(node)) return renderTabs(node, path);
  if (!isSplit(node)) { const e = document.createElement("div"); e.textContent = "bad layout node"; e.style.color = "#f88"; return e; }
  const col = node.dir === "col";
  const box = document.createElement("div");
  box.style.cssText = `display:flex;flex-direction:${col ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
  const fr = weightsOf(node);
  const els = node.children.map((c, i) => {
    const el = renderNode(c, [...path, i]);
    el.style.flex = `${fr[i]} 1 0`; el.style.minWidth = "0"; el.style.minHeight = "0";
    return el;
  });
  els.forEach((el, i) => {
    box.appendChild(el);
    if (i < els.length - 1) box.appendChild(makeDivider(path, i, col, box, els, fr));
  });
  return box;
}

function reRender() {
  const root = document.getElementById("grid");
  root.style.cssText += ";display:flex;min-width:0;min-height:0";
  cards = [];
  root.replaceChildren();
  if (!layout) return;
  const problems = validate(layout);
  document.getElementById("err").textContent = problems.length ? problems.join("; ") : "";
  const el = renderNode(layout, []); el.style.flex = "1 1 0"; el.style.minWidth = "0"; el.style.minHeight = "0";
  root.appendChild(el);
  if (modeBtn) modeBtn.textContent = mode === "compose" ? "▶ Run" : "✎ Compose";
  if (exportWrap) exportWrap.style.display = mode === "compose" ? "flex" : "none";
  scheduleRender();
}

// Apply a dashboard object ({title, layout}) — used by both the static fetch
// (fallback) and the BE's get_dashboard reply (the project's own dashboard).
function applyDash(dash) {
  if (!dash || !dash.layout) return;
  document.title = (dash.title || "xInsp2 HMI");
  layout = dash.layout;
  reRender();
}
async function buildLayout() {
  try { applyDash(await (await fetch(DASH, { cache: "no-store" })).json()); }
  catch (e) { document.getElementById("err").textContent = `Could not load ${DASH}: ${e}`; }
}
// Optional ?board=<name> selects the project's dashboard.<name>.json (BE-served).
const BOARD = qs.get("board") || "";

// ---- header controls: mode toggle + export (compose) -----------------------
let modeBtn = null, exportWrap = null;
function buildControls() {
  const hdr = document.querySelector("header"); if (!hdr) return;
  const conn = document.getElementById("conn");
  const mkBtn = (t) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "padding:3px 10px;cursor:pointer;font:12px system-ui"; return b; };
  modeBtn = mkBtn("✎ Compose");
  modeBtn.onclick = () => { mode = mode === "run" ? "compose" : "run"; reRender(); };
  exportWrap = document.createElement("span");
  exportWrap.style.cssText = "display:none;gap:6px";
  const dump = () => JSON.stringify({ title: document.title, layout }, null, 2);
  const copyBtn = mkBtn("Copy JSON");
  copyBtn.onclick = async () => { try { await navigator.clipboard.writeText(dump()); copyBtn.textContent = "Copied ✓"; setTimeout(() => copyBtn.textContent = "Copy JSON", 1200); } catch { dlog("clipboard blocked — use Download"); } };
  const dlBtn = mkBtn("Download");
  dlBtn.onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([dump()], { type: "application/json" })); a.download = "dashboard.json"; a.click(); URL.revokeObjectURL(a.href); };
  exportWrap.append(copyBtn, dlBtn);
  const group = document.createElement("span"); group.style.cssText = "display:flex;gap:6px;align-items:center;margin-left:auto";
  group.append(modeBtn, exportWrap);
  hdr.insertBefore(group, conn);
}
buildControls();

// One transport for the whole HMI: the shared, generic XiClient shim (from the
// vendored ui-components bundle) owns envelope parsing, request/response
// correlation, and connection lifecycle — so this page no longer hand-rolls a
// second envelope parser. The shim doesn't auto-reconnect (by design); the HMI
// keeps its own 1.5 s reconnect loop and wires the shim's lifecycle events to the
// on-page diagnostics. This host ignores binary frames: a plugin's own webUI
// owns preview/vars/gid decode. The one exception is the `steps` card, whose
// <xi-step-map> subscribes + decodes the expose "xi.steps" channel itself
// through this client (renderCard hands it over).
const client = new XiClient(WS_URL);
let statsTimer = 0, reconnectPending = false;

const stopStatsPoll = () => { if (statsTimer) { clearInterval(statsTimer); statsTimer = 0; } };
// Poll dispatch_stats so the groups card can show live per-group concurrency.
// Cheap, so just poll whenever connected (the reply is ignored if no groups card).
const startStatsPoll = () => {
  if (statsTimer) return;
  statsTimer = setInterval(() => {
    client.cmd("dispatch_stats")
      .then((d) => { if (d && Array.isArray(d.groups)) { state.groups = d.groups; scheduleRender(); } })
      .catch(() => { /* reply races a disconnect — next poll or reconnect covers it */ });
  }, 150);
};
// Pull the canonical health snapshot on connect (delivery guarantee behind the
// health_changed accelerator). Feature-detected: an older backend rejects with an
// "unknown command" rsp → mark unsupported so the pill stays hidden and the HMI
// keeps its prior behaviour (no version-sniffing).
const requestHealth = () => {
  client.cmd("get_health")
    .then((h) => setHealth(h))
    .catch((e) => {
      if (e && /unknown command/i.test(e.message || "")) {
        healthSupported = false;
        dlog("BE has no get_health — health pill disabled (older backend)");
      } // any other error: a reply racing a disconnect — the reconnect re-pulls
    });
};
// Ask the BE for the PROJECT's dashboard so the HMI only needs the WS URL (no
// filesystem coupling). If the project has one it overrides the static fetch.
const requestDashboard = () => {
  client.cmd("get_dashboard", BOARD ? { name: BOARD } : {})
    .then((d) => {
      if (d && d.found && d.dashboard) { dlog("dashboard from BE (project)"); applyDash(d.dashboard); }
      else dlog("BE has no project dashboard — keeping static");
    })
    .catch((e) => dlog(`get_dashboard failed: ${e && e.message ? e.message : e}`));
};

client.onEvent((m) => {
  if (m.name === "run_finished" && m.data) {
    if (typeof m.data.run_id === "number") state.run_id = m.data.run_id;
    // INSPECT COMPUTE time only — NOT cycle/decision latency (ws-protocol.md
    // "run_finished"). Prefer the explicitly named `inspect_compute_us` (µs);
    // fall back to the legacy integer `ms`. The throughput card shows this as a
    // secondary, honestly labelled "compute … ms" readout; real parts/min comes
    // from counting run_result events over wall-clock time, not from this.
    if (typeof m.data.inspect_compute_us === "number") state.compute_ms = m.data.inspect_compute_us / 1000;
    else if (typeof m.data.ms === "number") state.compute_ms = m.data.ms;
    scheduleRender();
  }
  // The one per-run verdict (see docs/roadmap/run-result.md). Carries its own
  // run_id (absent on a dropped frame) so cards can count distinct runs.
  else if (m.name === "run_result" && m.data) { state.result = m.data; scheduleRender(); }
  else if (m.name === "status") { state.status = m.data; scheduleRender(); }
  // Canonical health/state accelerator. Ignore until get_health confirmed support
  // (a stray event mustn't un-hide the pill on a backend we classified as too old).
  else if (m.name === "health_changed" && healthSupported) { setHealth(m.data); }
});

client.onOpen(() => { dlog("WS OPEN ✓"); setConn("● live", "#1e6a3a"); startStatsPoll(); requestDashboard(); requestHealth(); });
client.onClose((info) => {
  stopStatsPoll();
  // Health is per-connection; drop the pill + re-pull on reconnect (a stale
  // "running" from a dead backend would mislead).
  resetHealth();
  if (info.busy) {
    // Single-client reject: the backend is up and healthy but owned by another
    // client (ws-protocol.md "Single-client enforcement"). Say so instead of a
    // generic "disconnected" — and keep retrying, since it clears when they leave.
    dlog(`WS CLOSE — another client owns the backend (single-client-busy; code=${info.code ?? "-"})`);
    setConn("● another client is connected", "#7a4a1e");
  } else {
    dlog(`WS CLOSE code=${info.code ?? "-"} reason=${info.reason || "-"}`);
    setConn("● disconnected", "#6a1e1e");
  }
  scheduleReconnect();
});

function scheduleReconnect(delay = 1500) {
  if (reconnectPending) return;   // dedupe, so a repeated close can't stack reconnects
  reconnectPending = true;
  setTimeout(() => { reconnectPending = false; connect(); }, delay);
}

function connect() {
  setConn("connecting…", "#7a6a1e");
  dlog(`WS connect -> ${WS_URL}`);
  // The shim rejects on any pre-open failure; onClose (above) already handles the
  // badge + reconnect (a bad URL also emits `close`, so it keeps retrying), so
  // this catch only logs and refines the badge for the non-network cases (bad
  // URL, version mismatch).
  client.connect().catch((e) => {
    dlog(`WS connect rejected: ${e && e.message ? e.message : e}`);
    if (!e || !("busy" in e)) { setConn("● bad url", "#6a1e1e"); }  // no socket ever opened/closed
  });
}

// Run layout + connect independently so a layout error can't block the WS, and
// every step is visible on-page.
dlog("starting buildLayout()…");
buildLayout()
  .then(() => dlog(`buildLayout() done (${cards.length} cards)`))
  .catch((e) => dlog(`buildLayout() FAILED: ${e && e.stack ? e.stack : e}`));
dlog("starting connect()…");
connect();
