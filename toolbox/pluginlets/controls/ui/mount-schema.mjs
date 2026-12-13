// mount-schema.mjs — the UI half of the `controls` pluginlet (doc 37), OWNED BY
// THE PLET. Renders the $schema UI TREE that the native half
// (toolbox/pluginlets/controls/controls.hpp) emits from get_def, and wires every
// value control back through set_instance_def.
//
// SOURCE FORM, like the native half: the plet ships .mjs/.svelte sources and the
// CONSUMER'S build compiles them (native → the plugin's CMake via
// xi_use_pluginlet; ui → the webui's Svelte/vite build). A plet never ships a
// prebuilt artifact.
//
// DEPENDENCY DIRECTION (doc 37): a pluginlet is a LEAF — it must not import from
// the app layer (@xinsp2/components). This module is therefore self-contained: it
// owns its widget-tag map and element creation. The app (extension / HMI / core)
// depends on the PLET when it wants a schema panel, never the other way round.
//
// It deliberately does NOT fall back to the app's flat mountPanel: choosing the
// renderer is the caller's job (has $schema → this; otherwise → the app's panel).
//
// Widget vocabulary + $schema shape: ../contract.ts (the single source of truth).

import { geomEditor } from "./lib/geom-editor.mjs";

// $schema widget -> the custom element that renders it. Every widget now has a
// dedicated element except `numpad`, which is xi-number plus the host-owned numpad
// surface (lib/numpad.mjs) rather than an element of its own. `range` is handled
// separately below: it is ONE control bound to TWO keys.
const WIDGET_TAG = {
  slider: "xi-slider",
  numpad: "xi-number",     // + touch keypad, see the numpad attribute below
  stepper: "xi-stepper",
  toggle: "xi-toggle",
  dropdown: "xi-dropdown",
  radio: "xi-radio",
  text: "xi-text",
  file: "xi-file",
  color: "xi-color",
  range: "xi-range",
};

// ---- extensible widget registry --------------------------------------------
// WIDGET_TAG above is the plet's BUILT-IN vocabulary; registerWidget() is the
// EXTENSION point: the consuming webui (one explicit line of wiring) can add a
// widget name or override a built-in, so another plet — live-view claiming
// `view`, a future chart plet claiming `chart` — plugs into the controls layout
// without controls ever knowing it. An impl is either
//   * a tag string — rendered exactly like a built-in bound value control, or
//   * a factory (node, ctx) => el | { el, update?(state), destroy?() }
//     ctx: { doc, client, instance, state, pushDef } — pushDef(key, value)
//     writes one def key back through the same path every built-in uses.
// `update` joins the panel's refresh(); `destroy` joins its destroy().
// Per-mount overrides: mountSchema(host, { ..., widgets: { name: impl } }).
const CUSTOM = new Map();
export function registerWidget(name, impl) { CUSTOM.set(name, impl); }
export function unregisterWidget(name) { CUSTOM.delete(name); }

// Create ONE bound control element. Attributes only — the caller appends it and
// then applies `value`/`options` (a Svelte custom element picks those up reliably
// once connected). `onChange(value)` fires per edit.
function makeControlEl(doc, tag, { label, min, max, step }, onChange) {
  const el = doc.createElement(tag);
  if (label) el.setAttribute("label", label);
  for (const [a, v] of [["min", min], ["max", max], ["step", step]])
    if (v != null) el.setAttribute(a, String(v));
  el.addEventListener("change", (e) => onChange(e.detail.value, el));
  return el;
}

/**
 * Render an instance's $schema tree into `host`.
 * opts: { client, instance } — client needs getInstanceDef / setInstanceDef and
 * (for buttons) optionally exchangeInstance.
 * Returns { refresh(), destroy() } or null when the instance declares no $schema.
 * Emits `xi-change` {key,value} on `host` per edit.
 */
export async function mountSchema(host, opts) {
  const { client, instance, widgets } = opts;
  const doc = host.ownerDocument || globalThis.document;
  const def = (await client.getInstanceDef(instance)) || {};
  const schema = def.$schema;
  if (!schema) return null;              // caller picks another renderer

  // Flat current values (everything but the reserved meta keys).
  const state = {};
  for (const [k, v] of Object.entries(def))
    if (k !== "$schema" && k !== "$v" && k !== "$rev") state[k] = v;

  const bound = [];  // {el, key, readout?} or {update} (registered) for refresh()
  const disposers = [];  // registered widgets' destroy hooks

  const pushDef = async (key, value) => {
    state[key] = value;
    try { await client.setInstanceDef(instance, { ...state }); }
    catch { return false; }
    host.dispatchEvent(new CustomEvent("xi-change", { detail: { key, value }, bubbles: true }));
    return true;
  };

  const applyBox = (el, node) => {
    if (node.span) el.style.gridColumn = `span ${node.span}`;
    if (node.rows) el.style.gridRow = `span ${node.rows}`;
  };

  // Render one node into `parent`. Containers recurse; leaves render a widget.
  const renderNode = (node, parent) => {
    if (!node) return;
    if (node.type === "control") return renderLeaf(node, parent);
    if (node.type === "tabs" || (node.children && node.children.some((c) => c.type === "tab")))
      return renderTabs(node, parent);
    if (node.type === "grid") return renderGrid(node, parent);
    if (node.type === "section") return renderSection(node, parent);
    // root / row / group / unknown container: transparent pass-through
    for (const c of node.children || []) renderNode(c, parent);
  };

  const renderTabs = (node, parent) => {
    const tabs = (node.children || []).filter((c) => c.type === "tab");
    const wrap = doc.createElement("div"); wrap.className = "xi-tabs";
    const bar = doc.createElement("div"); bar.className = "xi-tabbar";
    const panels = [];
    tabs.forEach((t, i) => {
      const btn = doc.createElement("button");
      btn.className = "xi-tab"; btn.type = "button";
      btn.textContent = t.title || `Tab ${i + 1}`;
      const panel = doc.createElement("div"); panel.className = "xi-tabpanel";
      panel.style.display = i === 0 ? "" : "none";
      if (i === 0) btn.classList.add("active");
      btn.addEventListener("click", () => {
        panels.forEach((p, j) => { p.panel.style.display = j === i ? "" : "none";
          p.btn.classList.toggle("active", j === i); });
      });
      for (const c of t.children || []) renderNode(c, panel);
      bar.appendChild(btn); wrap.appendChild(panel); panels.push({ btn, panel });
    });
    wrap.insertBefore(bar, wrap.firstChild);
    parent.appendChild(wrap);
  };

  const renderGrid = (node, parent) => {
    const g = doc.createElement("div"); g.className = "xi-grid";
    g.style.display = "grid";
    g.style.gridTemplateColumns = `repeat(${node.columns || 12}, 1fr)`;
    for (const c of node.children || []) renderNode(c, g);
    parent.appendChild(g);
  };

  const renderSection = (node, parent) => {
    const s = doc.createElement("section"); s.className = "xi-section";
    if (node.collapsed) s.dataset.collapsed = "1";
    if (node.title) {
      const h = doc.createElement("h3"); h.className = "xi-section-title";
      h.textContent = node.title; s.appendChild(h);
    }
    const body = doc.createElement("div"); body.className = "xi-section-body";
    for (const c of node.children || []) renderNode(c, body);
    s.appendChild(body); applyBox(s, node); parent.appendChild(s);
  };

  const renderLeaf = (node, parent) => {
    const w = node.widget;
    // Registered widgets win over built-ins (that override IS the feature: it
    // lets live-view claim `view`). Per-mount `widgets` beats the global registry.
    const impl = widgets && w in widgets ? widgets[w] : CUSTOM.get(w) ?? (w === "geom" ? geomEditor : undefined);
    if (typeof impl === "function") {
      const made = impl(node, { doc, client, instance, state, pushDef });
      const r = made && made.el ? made : { el: made };
      if (!r.el) return;                 // a factory may decline (e.g. no channel)
      applyBox(r.el, node);
      parent.appendChild(r.el);
      if (r.update) bound.push({ update: r.update });
      if (r.destroy) disposers.push(r.destroy);
      return;
    }
    // A tag-string impl skips the built-in special cases below and lands on the
    // generic bound-control path with that tag.
    const overridden = typeof impl === "string";
    // presentation-only
    if (!overridden && (w === "title" || w === "label")) {
      const e = doc.createElement(w === "title" ? "h4" : "p");
      e.className = w === "title" ? "xi-title" : "xi-label";
      e.textContent = node.label || ""; applyBox(e, node); parent.appendChild(e); return;
    }
    if (!overridden && w === "divider") { const e = doc.createElement("hr"); e.className = "xi-divider"; parent.appendChild(e); return; }
    if (!overridden && w === "readout") {
      const e = doc.createElement("div"); e.className = "xi-readout";
      const k = doc.createElement("div"); k.className = "xi-readout-k"; k.textContent = node.label || node.key || "";
      const v = doc.createElement("div"); v.className = "xi-readout-v"; v.textContent = String(state[node.key] ?? "");
      e.appendChild(k); e.appendChild(v); applyBox(e, node);
      if (node.key) bound.push({ el: v, key: node.key, readout: true });
      parent.appendChild(e); return;
    }
    if (!overridden && w === "view") {
      const e = doc.createElement("div"); e.className = "xi-view";
      if (node.channel) e.dataset.channel = node.channel;   // where a live-view mounts
      if (node.label) e.setAttribute("label", node.label);
      applyBox(e, node); parent.appendChild(e); return;
    }
    if (!overridden && w === "button") {
      const b = doc.createElement("button"); b.className = "xi-button"; b.type = "button";
      b.textContent = node.label || node.command || "";
      b.addEventListener("click", () => {
        if (client.exchangeInstance) client.exchangeInstance(instance, { command: node.command });
      });
      applyBox(b, node); parent.appendChild(b); return;
    }
    // range: ONE xi-range control bound to TWO keys (key = low, key2 = high). It
    // emits {low, high} together, so a drag patches both keys in one def write —
    // which also keeps low <= high atomically true in the stored def.
    if (!overridden && w === "range") {
      const el = doc.createElement("xi-range");
      if (node.label) el.setAttribute("label", node.label);
      for (const [a, v] of [["min", node.min], ["max", node.max], ["step", node.step]])
        if (v != null) el.setAttribute(a, String(v));
      if (node.sem) el.setAttribute("data-sem", node.sem);
      el.addEventListener("change", (e) => {
        const { low, high } = e.detail || {};
        if (node.key && low != null) state[node.key] = low;
        if (node.key2 && high != null) state[node.key2] = high;
        pushDef(node.key, state[node.key]);   // one write carries both (state is patched)
      });
      const wrap = doc.createElement("div"); wrap.className = "xi-control";
      wrap.appendChild(el); applyBox(wrap, node); parent.appendChild(wrap);
      if (node.key in state) el.low = state[node.key];
      if (node.key2 in state) el.high = state[node.key2];
      bound.push({ el, key: node.key, key2: node.key2, range: true });
      return;
    }
    // Unknown widget — neither built-in nor registered. Never guess a control:
    // render an INFO placeholder that names the missing wiring, so the operator
    // sees exactly which registerWidget() line the webui lacks.
    if (!overridden && !(w in WIDGET_TAG)) {
      const e = doc.createElement("div");
      e.className = "xi-missing";
      // self-evident even in an unstyled host
      e.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;" +
        "font-size:12px;opacity:.85";
      e.textContent = `⚠ no component for widget "${w}"` +
        (node.key ? ` (key: ${node.key})` : "") +
        ` — wire it with registerWidget("${w}", …)`;
      applyBox(e, node); parent.appendChild(e);
      return;
    }
    // wired value control (slider/numpad/stepper/toggle/dropdown/radio/text/file/color)
    const tag = overridden ? impl : WIDGET_TAG[w];
    const el = makeControlEl(doc, tag, { label: node.label, min: node.min,
      max: node.max, step: node.step }, (value) => pushDef(node.key, value));
    if (node.sem) el.setAttribute("data-sem", node.sem);   // semantic hint for styling/units
    // `numpad` is xi-number + the host-owned touch keypad, not its own element, so
    // record the declared intent (and let the element opt into the keypad).
    if (tag !== `xi-${w}`) el.setAttribute("data-widget", w);
    if (w === "numpad") el.setAttribute("numpad", "");
    const wrap = doc.createElement("div"); wrap.className = "xi-control";
    wrap.appendChild(el); applyBox(wrap, node); parent.appendChild(wrap);
    if (node.options != null) el.options = node.options;
    if (node.key in state) el.value = state[node.key];
    bound.push({ el, key: node.key });
  };

  host.innerHTML = "";
  renderNode(schema, host);

  return {
    async refresh() {
      const d = (await client.getInstanceDef(instance)) || {};
      for (const [k, v] of Object.entries(d))
        if (k !== "$schema" && k !== "$v" && k !== "$rev") state[k] = v;
      for (const b of bound) {
        if (b.update) { b.update(state); continue; }   // registered widget
        if (b.range) {                       // one control, two keys
          if (b.key in state) b.el.low = state[b.key];
          if (b.key2 in state) b.el.high = state[b.key2];
          continue;
        }
        if (!(b.key in state)) continue;
        if (b.readout) b.el.textContent = String(state[b.key]);
        else b.el.value = state[b.key];
      }
    },
    destroy() {
      for (const d of disposers) { try { d(); } catch { /* a widget's cleanup must not block the rest */ } }
      host.innerHTML = "";
    },
  };
}

export { WIDGET_TAG as CONTROLS_WIDGET_TAGS };
