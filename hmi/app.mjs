// Standalone HMI. Shared cards own channel decoding and use one XiClient.
import { exposeSink, projectCards, appendedCards, CARDS, XiClient,
         isLeaf, isSplit, isTabs, weightsOf, validate,
         getNode, addSibling, setCard, setWeights, removePane,
         wrapInTabs, addTab, removeTab, renameTab, setActive,
         SeatModel, xiT, langOf, readAsset } from "./lib/xi-components.esm.js";
import { Unsaved } from "./unsaved.mjs";

const qs = new URLSearchParams(location.search);
// Default to a same-origin /ws (served by serve.mjs's proxy) so one HTTP tunnel
// exposes both the page and the WS. Override with ?ws=ws://host:port/ for a
// direct backend connection to a separately-started backend).
// An HMI is a viewer: it connects as an OBSERVER (never takes the backend's control
// seat, never competes with VS Code / a driver). ?role=control opts back in: the
// proxy then dials the backend as a normal client and the page claims the seat on hello.
const WANT_CONTROL = qs.get("role") === "control";
const WS_URL = qs.get("ws") ||
  `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws${WANT_CONTROL ? "?role=control" : ""}`;
document.documentElement.dataset.theme = qs.get("theme") || "dark";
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
// Sources that make no frames because nobody started them, or somebody stopped them. No
// fault, but the operator must see why nothing is inspected.
function offText(components) {
  const off = (components || []).filter((c) => c && c.kind === "source" && c.on === false && c.health === "ok");
  return off.length ? "off: " + off.map((c) => c.name).join(", ") : "";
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
  const bad = [failingText(components), offText(components)].filter(Boolean).join(" · ");
  pill.textContent = `● health: ${lastHealth.state}` + (bad ? ` — ${bad}` : "");
  pill.style.background = (bad && ["running", "project_loaded"].includes(lastHealth.state) && STATE_COLORS.degraded) || STATE_COLORS[lastHealth.state] || "#4a4a4a";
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
  const C = Object.hasOwn(CARDS, card.type) && CARDS[card.type];
  const el = document.createElement(C ? `xi-card-${card.type}` : "div");
  if (!C) { el.textContent = `unknown card: ${card.type}`; el.style.cssText = "background:#3a1e1e;color:#f88;padding:8px;border-radius:6px"; }
  el.binding = card.bind || {};
  el.config = card.type === "steps" ? { sink: exposeSink(instances), ...card.config } : card.config || {};
  // Without an explicit language, localized cards follow navigator.language.
  if (qs.get("lang")) el.setAttribute("lang", qs.get("lang"));
  el.style.minWidth = "0"; el.style.minHeight = "0"; el.style.overflow = "hidden";
  if (C) cards.push(el);
  return el;
}

// ---- the live layout tree + mode (run | compose) ---------------------------
let layout = null, contributions;
let catalog = new Map();
function resolveCard(card) {
  if (!card.contribution) return card;
  const found = catalog.get(card.contribution);
  return found ? { ...found, config: { ...found.config, ...card.config }, contribution: card.contribution }
    : { ...card, type: card.contribution };
}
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
  for (const [id, spec] of catalog) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = spec.config.title + " · " + spec.bind.instance;
    option.selected = id === card.contribution;
    sel.append(option);
  }
  sel.onchange = () => {
    const next = catalog.has(sel.value) ? { contribution: sel.value } : { type: sel.value };
    layout = setCard(layout, path, next);
    reRender();
  };
  const inp = (ph, val, w) => { const i = document.createElement("input"); i.placeholder = ph; i.value = val || ""; i.size = w; i.style.cssText = "background:#222;color:#ddd;border:1px solid #444;border-radius:3px;padding:1px 4px;font:11px system-ui"; return i; };
  const sourceInputs = [];
  if (!card.contribution && ["value", "image", "table"].includes(card.type)) {
    for (const field of ["channel", "key"]) {
      const input = inp(field, card.bind?.[field], 7);
      input.onchange = () => editCard(path, { bind: { ...card.bind, [field]: input.value || undefined } });
      sourceInputs.push(input);
    }
  }
  const titleIn = inp("title", card.config && card.config.title, 7);
  titleIn.onchange = () => editCard(path, { config: { ...card.config, title: titleIn.value } });
  const btn = (t, fn, tip) => { const b = document.createElement("button"); b.textContent = t; b.title = tip || ""; b.style.cssText = "padding:1px 7px;cursor:pointer"; b.onclick = fn; return b; };
  bar.append(sel, ...sourceInputs, titleIn,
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
  div.style.cssText = `flex:0 0 ${mode === "compose" ? 9 : 8}px;background:${mode === "compose" ? "#3a6ea5" : "transparent"};` +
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
      t.style.background = on ? "var(--xi-bg)" : "transparent"; t.style.color = on ? "var(--xi-fg)" : "var(--xi-muted)"; });
    bodies.forEach((b, k) => { b.style.display = k === active ? (b.dataset.disp || "") : "none"; });
  };
  const show = (i) => { if (i === active) return; active = i; layout = setActive(layout, path, i); restyle(); syncVisible(); };

  node.tabs.forEach((tb, i) => {
    const tab = document.createElement("div");
    tab.style.cssText = "display:flex;align-items:center;gap:5px;padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;" +
      "border:1px solid var(--xi-border);border-bottom:none;font:12px system-ui,sans-serif";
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
    body.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid var(--xi-border);border-radius:0 6px 6px 6px;overflow:hidden";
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
  if (isLeaf(node)) {
    const card = resolveCard(node.card);
    return mode === "compose" ? renderLeafCompose(card, path) : renderCard(card);
  }
  if (isTabs(node)) return renderTabs(node, path);
  if (!isSplit(node)) { const e = document.createElement("div"); e.textContent = "bad layout node"; e.style.color = "#f88"; return e; }
  const col = node.dir === "col";
  const box = document.createElement("div");
  box.style.cssText = `display:flex;flex-direction:${col ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
  box.className = col ? "split-col" : "split-row";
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
  cards = [];
  root.replaceChildren();
  if (!layout) return;
  const problems = validate(layout);
  document.getElementById("err").textContent = problems.length ? problems.join("; ") : "";
  const el = renderNode(layout, []); el.style.flex = "1 1 0"; el.style.minWidth = "0"; el.style.minHeight = "0";
  root.appendChild(el);
  const extra = appendedCards({ layout, contributions }, catalog);
  if (extra.length) {
    const section = document.createElement("section");
    section.id = "contributions";
    for (const card of extra) section.append(renderCard(card));
    root.append(section);
  }
  syncVisible();
  if (modeBtn) modeBtn.textContent = mode === "compose" ? "▶ Run" : "✎ Compose";
  if (exportWrap) exportWrap.style.display = mode === "compose" ? "flex" : "none";
  scheduleRender();
}

// Apply a dashboard object ({title, layout}) — used by both the static fetch
// (fallback) and the project's own dashboard (requestProjectDash).
function applyDash(dash) {
  if (!dash || !dash.layout) return;
  document.title = (dash.title || "xInsp2 HMI");
  layout = dash.layout;
  contributions = dash.contributions;
  reRender();
}
async function buildLayout() {
  try { return await (await fetch(DASH, { cache: "no-store" })).json(); }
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
  const dump = () => JSON.stringify({ title: document.title, layout, contributions }, null, 2);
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

// Keep event counters mounted across tab switches. Only visible viewers
// receive the client, so hidden tabs have no expose owners or stats polling.
function syncVisible() {
  let groups = false;
  for (const el of cards) {
    const visible = ready && el.getClientRects().length > 0;
    const transport = visible ? client : null;
    if ("client" in el && el.client !== transport) el.client = transport;
    if (visible && el.localName === "xi-card-groups") groups = true;
  }
  if (groups && client.ws?.readyState === 1) startStatsPoll();
  else stopStatsPoll();
}
document.getElementById("grid").addEventListener("xi-nonlive", e => {
  for (const card of cards) card.excludeRun?.(e.detail);
});
const client = new XiClient(WS_URL, WANT_CONTROL ? {} : { role: "observer" });
if (WANT_CONTROL)   // the hello says whether we already got the seat; claim it if not
  client.onEvent((m) => { if (m.name === "hello" && m.data && m.data.role !== "control") client.claimControl().catch((e) => dlog(`claim_control: ${e.message}`)); });
let statsTimer = 0, reconnectPending = false;

const stopStatsPoll = () => { if (statsTimer) { clearInterval(statsTimer); statsTimer = 0; } };
// Poll dispatch_stats so the groups card can show live per-group concurrency.
// Only while visible.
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
// Wait for both halves of discovery before attaching viewers. A project
// dashboard can hide a declaration even if the static fallback shows it.
const fallback = buildLayout();
let instances = [], plugins = [], ready = false;
client.onInstances(m => {
  instances = m.instances || [];
  if (!ready) return;
  const next = projectCards(instances, plugins);
  if (JSON.stringify([...next]) === JSON.stringify([...catalog])) return;
  catalog = next;
  reRender();
});
// The project's dashboard is its asset dashboard[.<board>].json. A project that still has the
// file beside project.json, and an older backend: get_dashboard.
async function requestProjectDash() {
  const name = BOARD ? `dashboard.${BOARD}.json` : "dashboard.json";
  try { return JSON.parse(await (await readAsset(client, { name })).blob.text()); }
  catch (e) { dlog(`asset ${name}: ${e.message}`); }
  const old = await client.cmd("get_dashboard", BOARD ? { name: BOARD } : {});
  return old?.found ? old.dashboard : null;
}
async function requestDashboard() {
  const ws = client.ws;
  const safely = (name, args) => client.cmd(name, args).catch(e => dlog(name + ": " + e.message));
  const [project, list] = await Promise.all([
    requestProjectDash().catch(e => dlog("get_dashboard: " + e.message)),
    safely("list_plugins"), safely("list_instances")
  ]);
  const dash = project?.layout ? project : await fallback;
  if (client.ws !== ws || ws.readyState !== 1) return;
  plugins = Array.isArray(list) ? list : [];
  catalog = projectCards(instances, plugins);
  ready = true;
  applyDash(dash);
}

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

// ---- seat indicator (multi-client backend seats) ----------------------------------
// The chip shows whether THIS connection is the observer or the controller; an observer
// gets a "Take control" button (confirming first when another connection holds the
// seat, then claiming with force). While observing, write controls are inert + titled.
const seat = new SeatModel();
const SEAT_LANG = langOf(qs.get("lang") || navigator.language);
const WRITE_TAGS = new Set(["xi-slider", "xi-number", "xi-toggle", "xi-radio", "xi-dropdown", "xi-text", "xi-button"]);
function applyWriteTitles(tip) {
  for (const el of document.querySelectorAll([...WRITE_TAGS].join(","))) {
    if (tip) { if (el.dataset.seatTitle === undefined) el.dataset.seatTitle = el.title || ""; el.title = tip; }
    else if (el.dataset.seatTitle !== undefined) { el.title = el.dataset.seatTitle; delete el.dataset.seatTitle; }
  }
}
function renderSeat() {
  const v = seat.view(SEAT_LANG);
  const chip = document.getElementById("seat"), btn = document.getElementById("seat-take");
  document.documentElement.dataset.seat = v.visible ? v.kind : "";
  if (chip) { chip.hidden = !v.visible; chip.textContent = v.label; chip.title = v.tooltip; chip.dataset.kind = v.kind; }
  if (btn) { btn.hidden = !v.button; btn.textContent = v.buttonText; }
  applyWriteTitles(seat.readOnly ? v.tooltip : "");
  for (const el of cards) if ("readOnly" in el) el.readOnly = seat.readOnly;
  unsaved.render();
}
const unsaved = new Unsaved(client, { lang: SEAT_LANG, readOnly: () => seat.readOnly });
// Cards mount after the seat is known (and on tab switches): keep their titles current.
new MutationObserver(() => { if (seat.readOnly) renderSeat(); }).observe(document.getElementById("grid"), { childList: true, subtree: true });
// A write control must not fire while observing (the backend would refuse it anyway).
for (const type of ["click", "input", "change", "pointerdown", "keydown"])
  document.addEventListener(type, (e) => {
    if (seat.readOnly && e.composedPath().some((n) => n.localName && WRITE_TAGS.has(n.localName))) { e.stopPropagation(); e.preventDefault(); }
  }, true);
document.getElementById("seat-take")?.addEventListener("click", async () => {
  const v = seat.view(SEAT_LANG);
  if (v.confirm && !confirm(v.confirm)) return;
  try { await client.claimControl(seat.heldByOther); }
  catch (e) { dlog(`claim_control: ${e.message}`); }       // the control_changed event updates the chip
});
client.onEvent((m) => { if (m.type === "event" && seat.onEvent(m)) renderSeat(); });

// ---- production mode --------------------------------------------------------------
// The HMI sends nothing that production mode refuses, so this only says which one it is:
// a line must not run in dev mode by accident. An older backend has no get_mode: no chip.
const MODE_TEXT = {
  en: { production: "Production", dev: "Dev mode", damaged: "Damaged bundle", license: "No licence",
        tipProduction: "The program is fixed. Values, templates and switches can still be changed.",
        tipDev: "The program can be changed while the line runs. Switch to production mode before you hand it over.",
        bundle: "Bundle", tuned: "Changed since the export", errors: "Not as exported" },
  "zh-TW": { production: "生產模式", dev: "開發模式", damaged: "軟體包損壞", license: "授權無效",
        tipProduction: "程式已固定，仍可調整參數、樣板與開關。",
        tipDev: "產線運行時程式仍可被修改，交付前請切換到生產模式。",
        bundle: "軟體包", tuned: "匯出後調整過", errors: "與匯出時不同" },
};
function renderMode(m) {
  const chip = document.getElementById("mode");
  if (!chip) return;
  chip.hidden = !m?.mode;
  if (chip.hidden) return;
  const t = MODE_TEXT[SEAT_LANG] || MODE_TEXT.en, prod = m.mode === "production", b = m.bundle;
  const noLicense = prod && m.license && m.license.state !== "ok", damaged = b && !b.ok;
  chip.dataset.kind = damaged || noLicense ? "alert" : prod ? "production" : "dev";
  chip.textContent = damaged ? t.damaged : noLicense ? t.license : prod ? t.production : t.dev;
  chip.title = [prod ? t.tipProduction : t.tipDev, b && `${t.bundle}: ${b.name} ${b.id.slice(0, 12)}`,
    damaged && `${t.errors}: ${b.errors.slice(0, 5).join("; ")}`, b?.tuned?.length && `${t.tuned}: ${b.tuned.slice(0, 8).join(", ")}`,
    noLicense && m.license.detail].filter(Boolean).join("\n");
}
const requestMode = () => client.cmd("get_mode").then(renderMode).catch(() => renderMode(null));
client.onEvent((m) => {
  if (m.name === "mode_changed" || (m.name === "health_changed" && m.data?.component?.kind === "host")) requestMode();
});

client.onOpen(() => { dlog("WS OPEN ✓"); setConn("● live", "#1e6a3a"); requestDashboard(); requestHealth(); requestMode(); });
client.onClose((info) => {
  ready = false;
  state.result = null;
  instances = [];
  for (const el of cards) if ("client" in el) el.client = null;
  stopStatsPoll();
  // Health is per-connection; drop the pill + re-pull on reconnect (a stale
  // "running" from a dead backend would mislead).
  resetHealth();
  seat.reset(); renderSeat(); renderMode(null);
  if (info.busy) {
    // Connection-limit reject: the backend is up and healthy but out of connection
    // slots (ws-protocol.md "Seats"). Say so instead of a generic "disconnected" —
    // and keep retrying, since it clears when someone leaves.
    dlog(`WS CLOSE — backend has no free connection slot (connection-limit; code=${info.code ?? "-"})`);
    setConn("● backend connection limit reached", "#7a4a1e");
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

fallback.then(dash => { if (!ready && !layout) applyDash(dash); });
connect();
