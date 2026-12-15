//
// auto-panel.mjs — the "usable UI for free" renderer (task #76). Turns a
// control-descriptor (declared in a plugin's plugin.json manifest) into sections
// of xi-* widgets, each wired to set_instance_def. If no descriptor is given it
// INFERS one from the instance's current def (number→slider/number, boolean→
// toggle, string→text) — so even a plugin that declares nothing gets a basic
// panel. See docs/roadmap/webui-and-ui-export.md.
//
// Descriptor schema (array of sections):
//   [{ section: "Threshold", tag: "setup"|"control"|"status",
//      controls: [{ type, key, label?, min?, max?, step?, options? }] }]
//   type ∈ slider | number | toggle | radio | dropdown (unknown → number).
//

const TAG = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text",
};

// Create ONE control element from a control descriptor {type,key,label,min,max,
// step} and attach its change handler. Attributes only — the CALLER appends it
// and then applies `value`/`options` (a Svelte CE picks up those props reliably
// once connected). `onChange(value, el)` fires per edit. Shared by mountPanel
// (def → set_instance_def) and mountParamPanel (manifest → set_param).
function makeControlEl(doc, ctl, onChange) {
  const tag = TAG[ctl.type] || "xi-number";     // unknown type degrades to number
  const el = doc.createElement(tag);
  if (ctl.label) el.setAttribute("label", ctl.label);
  for (const a of ["min", "max", "step"]) if (ctl[a] != null) el.setAttribute(a, String(ctl[a]));
  el.addEventListener("change", (e) => onChange(e.detail.value, el));
  return el;
}

// Build a one-section descriptor from a def object by guessing a control per key.
export function inferDescriptor(def, { section = "Config", tag = "control" } = {}) {
  const controls = [];
  for (const [key, v] of Object.entries(def || {})) {
    if (key.startsWith("$")) continue;   // $schema / $v / $rev describe the def
    let type = "number";
    if (typeof v === "boolean") type = "toggle";
    else if (typeof v === "string") type = "text";
    else if (typeof v === "number") type = "number";
    else continue; // skip nested objects/arrays — a manifest should describe those
    controls.push({ type, key, label: key });
  }
  return controls.length ? [{ section, tag, controls }] : [];
}

// Render a descriptor into `host`, wiring each control to the instance over WS.
// opts: { client, instance, descriptor?, sectionFilter? }
// Returns { refresh(), destroy() }. Emits `xi-change` {key,value} on host per edit.
export async function mountPanel(host, opts) {
  const { client, instance, sectionFilter } = opts;
  const doc = host.ownerDocument || globalThis.document;
  const def = (await client.getInstanceDef(instance)) || {};
  const state = Object.fromEntries(Object.entries(def).filter(([k]) => !k.startsWith("$")));
  const descriptor = opts.descriptor && opts.descriptor.length ? opts.descriptor : inferDescriptor(def);
  const controls = []; // {el, key} for refresh

  host.innerHTML = "";
  for (const sec of descriptor) {
    if (sectionFilter && !sectionFilter(sec)) continue;
    const secEl = doc.createElement("section");
    secEl.className = "xi-section";
    secEl.dataset.tag = sec.tag || "control";
    if (sec.section) {
      const h = doc.createElement("h3");
      h.className = "xi-section-title";
      h.textContent = sec.section;
      secEl.appendChild(h);
    }
    for (const ctl of sec.controls || []) {
      const el = makeControlEl(doc, ctl, async (value) => {
        state[ctl.key] = value;
        try { await client.setInstanceDef(instance, { ...state }); } catch { /* surfaced via WS log */ }
        host.dispatchEvent(new CustomEvent("xi-change", { detail: { key: ctl.key, value }, bubbles: true }));
      });
      const wrap = doc.createElement("div");
      wrap.className = "xi-control";
      wrap.appendChild(el);
      secEl.appendChild(wrap);
      // Set properties AFTER the element is connected so the CE picks them up.
      if (ctl.options != null) el.options = ctl.options;
      if (ctl.key in state) el.value = state[ctl.key];
      controls.push({ el, key: ctl.key });
    }
    host.appendChild(secEl);
  }

  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const d = (await client.getInstanceDef(instance)) || {};
      Object.assign(state, d);
      for (const { el, key } of controls) if (key in state) el.value = state[key];
    },
    destroy() { host.innerHTML = ""; },
  };
}

// ---- manifest param-panel (doc 31: set_param single-parameter set) ----------
// A plugin manifest's `params` block is a flat list of tunables:
//   [{ name, type?, min?, max?, step?, default?, options?, label? }]
// `type` ∈ slider|number|toggle|radio|dropdown|text; when omitted it is inferred
// from `default`/`options` (options → dropdown, boolean → toggle, min&max →
// slider, string → text, else number).
export function paramsToControls(params = []) {
  return (params || []).map((p) => {
    let type = p.type;
    if (!type) {
      if (Array.isArray(p.options)) type = "dropdown";
      else if (typeof p.default === "boolean") type = "toggle";
      else if (p.min != null && p.max != null) type = "slider";
      else if (typeof p.default === "string") type = "text";
      else type = "number";
    }
    return { type, key: p.name, label: p.label || p.name,
             min: p.min, max: p.max, step: p.step, options: p.options, default: p.default };
  });
}

// Render a manifest `params` block into a form of wired controls; each edit fires
// client.setParam(name, value) (doc 31 single-parameter set — NOT set_instance_def).
// opts: { client, params, section?, values? }  (values seeds initial control state)
// Returns { setValues(map), values(), destroy() }; emits `xi-param` {name,value}.
export function mountParamPanel(host, opts) {
  const { client, params, section = "Parameters", values = {} } = opts;
  const doc = host.ownerDocument || globalThis.document;
  const controls = paramsToControls(params);
  const state = { ...values };
  for (const c of controls) if (!(c.key in state) && c.default !== undefined) state[c.key] = c.default;
  const els = [];

  host.innerHTML = "";
  const secEl = doc.createElement("section");
  secEl.className = "xi-section"; secEl.dataset.tag = "param";
  if (section) {
    const h = doc.createElement("h3"); h.className = "xi-section-title"; h.textContent = section;
    secEl.appendChild(h);
  }
  for (const ctl of controls) {
    const el = makeControlEl(doc, ctl, async (value) => {
      state[ctl.key] = value;
      try { await client.setParam(ctl.key, value); } catch { /* rsp error surfaced via WS log */ }
      host.dispatchEvent(new CustomEvent("xi-param", { detail: { name: ctl.key, value }, bubbles: true }));
    });
    const wrap = doc.createElement("div"); wrap.className = "xi-control";
    wrap.appendChild(el); secEl.appendChild(wrap);
    if (ctl.options != null) el.options = ctl.options;
    if (ctl.key in state) el.value = state[ctl.key];
    els.push({ el, key: ctl.key });
  }
  host.appendChild(secEl);

  return {
    setValues(map) { Object.assign(state, map); for (const { el, key } of els) if (key in state) el.value = state[key]; },
    values() { return { ...state }; },
    destroy() { host.innerHTML = ""; },
  };
}

export { TAG as CONTROL_TAGS };

// ---- controls pluginlet: the $schema renderer lives IN THE PLET ---------------
// Dependency direction (doc 37): a pluginlet is a LEAF that owns its own UI; the
// app layer (this library, the extension, the HMI) DEPENDS ON the plet when it
// wants a schema panel — never the reverse. So mountSchema is imported from
// toolbox/pluginlets/controls/ui/ and only re-exported here for convenience.
export { mountSchema } from "../../toolbox/pluginlets/controls/ui/mount-schema.mjs";
import { mountPluginlets, pletNotice } from "./pluginlet-mount.mjs";
import { createPletContext, sentence } from "./plet-host.mjs";
import { mountSchema as _mountSchema } from "../../toolbox/pluginlets/controls/ui/mount-schema.mjs";

// The layout of the elements mountSchema / mountPanel make, for a host without its own.
const LAYOUT_CSS = `
  .xi-panel { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; overflow-wrap:anywhere; container-type:inline-size; }
  .xi-panel > :empty { display:none; }
  .xi-panel .xi-plet + .xi-plet { margin-top:20px; }
  .xi-panel .xi-tabbar { display:flex; flex-wrap:wrap; gap:2px; margin-bottom:14px; border-bottom:1px solid var(--xi-border,#ccc); }
  .xi-panel .xi-tab { padding:6px 12px; font:inherit; color:var(--xi-muted,inherit); background:none; border:0;
    border-bottom:2px solid transparent; cursor:pointer; }
  .xi-panel .xi-tab.active { color:inherit; border-bottom-color:var(--xi-accent,#3b82f6); }
  .xi-panel .xi-grid { gap:14px 16px; margin-bottom:14px; }
  .xi-panel .xi-grid > *, .xi-panel .xi-control { min-width:0; }
  .xi-panel .xi-section { margin-bottom:18px; }
  .xi-panel .xi-section-title, .xi-panel .xi-title { margin:0 0 10px; font-size:1.05em; font-weight:600; }
  .xi-panel .xi-section > .xi-control, .xi-panel .xi-section-body > .xi-control { margin-bottom:10px; }
  .xi-panel .xi-label, .xi-panel .xi-readout-k { margin:0; color:var(--xi-muted,inherit); }
  .xi-panel .xi-divider { width:100%; border:0; border-top:1px solid var(--xi-border,#ccc); }
  .xi-panel .xi-button { padding:5px 14px; font:inherit; color:var(--xi-btn-fg,#fff); background:var(--xi-btn-bg,#2563eb);
    border:1px solid var(--xi-border,transparent); border-radius:3px; cursor:pointer; }
  .xi-panel :is(.xi-tab, .xi-button):focus-visible { outline:2px solid var(--xi-accent,#3b82f6); outline-offset:1px; }
  @container (max-width: 480px) { .xi-panel .xi-grid { grid-template-columns:1fr !important; }
    .xi-panel .xi-grid > * { grid-column:auto !important; } }
`;

// mountInstancePanel(host, {client, instance, descriptor?}) — the APP-LEVEL
// chooser: an instance that declares a $schema gets the controls plet's tree
// renderer; anything else falls back to the flat descriptor/inferred panel. The
// plet itself never falls back (that choice is not a plet's business).
//
// With the plugin's `pluginlets` (and the `source` of package plets, see
// mountPluginlets) it mounts those first, and makes the panel above only when none
// of them did. A setting that could not be saved is said on the page, and the panel
// shows the stored values again.
export async function mountInstancePanel(host, opts) {
  if (!opts.pluginlets?.length) return await _mountSchema(host, opts) || mountPanel(host, opts);
  const doc = host.ownerDocument || globalThis.document;
  const style = host.appendChild(doc.createElement("style"));
  style.textContent = LAYOUT_CSS;
  host.classList.add("xi-panel");
  const [status, plets, auto] = [0, 0, 0].map(() => host.appendChild(doc.createElement("div")));
  let panel = null;
  const say = (text) => status.replaceChildren(...(text ? [pletNotice(doc, text)] : []));
  const ctx = createPletContext(opts);
  const client = {
    ...ctx.client,
    async setInstanceDef(name, def) {
      try { const r = await ctx.client.setInstanceDef(name, def); say(""); return r; }
      catch (e) { say(sentence(`Not saved: ${e?.message ?? e}`)); void panel?.refresh?.(); throw e; }
    },
  };
  const own = { ...opts, client };
  const mounted = await mountPluginlets(plets, own);
  panel = mounted;
  if (!mounted.mounted.length) {
    try {
      panel = await _mountSchema(auto, own) || await mountPanel(auto, own);
      if (!auto.firstChild) auto.textContent = "This instance has no settings to show.";
    } catch (e) { say(sentence(`The settings could not be read: ${e?.message ?? e}`)); }
  }
  return {
    mounted: mounted.mounted, failed: mounted.failed,
    refresh: () => panel?.refresh?.(),
    destroy() { mounted.destroy(); if (panel !== mounted) panel?.destroy?.(); host.innerHTML = ""; },
  };
}
