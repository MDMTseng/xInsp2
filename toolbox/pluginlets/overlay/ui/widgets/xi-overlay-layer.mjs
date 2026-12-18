// xi-overlay-layer — the overlay plet's custom element (xi.overlay/1).
//
// A transparent canvas laid over an image the HOST shows. By default the element
// box is taken to be the FULL target image (scale = box width / group w), which is
// what the HMI image card gives it; a pan/zoom viewer sets `view` instead.
//
//   el.overlay = decodedXex1Frame | valuesMap | overlayFromFrame(...)
//   el.target  = "img"                         // draw group (default: first)
//   el.options = { layers:{id:bool}, roles:{id:bool}, ngOnly, keepContext,
//                  labels:"auto"|"on"|"off", highlight, roleColor, lineScale }
//   el.setOptions(patch)                        // merge (layers/roles merge too)
//   el.view    = { scale, offsetX, offsetY } | null   // null = fit to the box
//   el.describe()                               // legend + result-table model
//                                               // (+ verdict, reason = meta.status/reason)
//   el.hitTest(clientX, clientY) -> object id | null
//
// Attributes: `legend` shows the toggle bar (layers, roles, NG only, labels);
// `interactive` makes clicks select (highlight + `overlay-pick` {id,x,y,seq}).
// Option changes made from the legend fire `overlay-options` {options}.
// A failed run's `meta.reason` (one line) shows bottom-left after a bold NG/NA tag
// (ellipsis when long, full text in the tooltip); hidden when absent.
// Colours come from --xi-ov-* CSS custom properties (vscode-theme.css).

import {
  overlayFromFrame, groupFor, normalizeOptions, overlayOps, drawOps, describe, hitTest,
  screenToImage, DEFAULT_PALETTE,
} from "../lib/overlay.mjs";

const PALETTE_VARS = {
  ok: "--xi-ov-ok", ng: "--xi-ov-ng", warn: "--xi-ov-warn", neutral: "--xi-ov-neutral",
  accent: "--xi-ov-accent", "accent-2": "--xi-ov-accent-2", "accent-3": "--xi-ov-accent-3",
  "accent-4": "--xi-ov-accent-4", "accent-5": "--xi-ov-accent-5", "accent-6": "--xi-ov-accent-6",
  "accent-7": "--xi-ov-accent-7", "accent-8": "--xi-ov-accent-8",
  halo: "--xi-ov-halo", labelBg: "--xi-ov-label-bg", labelFg: "--xi-ov-label-fg",
};

const CHIP_STYLE = `
  .legend { display:flex; flex-wrap:wrap; gap:4px; align-items:center;
    font:11px/1.2 system-ui,sans-serif; }
  .legend[hidden] { display:none; }
  button { pointer-events:auto; display:inline-flex; align-items:center; gap:4px;
    padding:2px 7px; border-radius:10px; font:inherit; cursor:pointer;
    color:var(--xi-ov-legend-fg, var(--xi-fg, #1f2937));
    background:var(--xi-ov-legend-bg, color-mix(in srgb, var(--xi-bg, #ffffff) 88%, transparent));
    border:1px solid var(--xi-ov-legend-border, var(--xi-border, #cbd5e1)); }
  .sum { font-variant-numeric:tabular-nums; }
  button.vis[aria-pressed=false] { opacity:.55; text-decoration:line-through; }
  button.mode[aria-pressed=true] { background:var(--xi-ov-legend-on-bg, var(--xi-accent, #3b82f6));
    color:var(--xi-ov-legend-on-fg, #fff); border-color:transparent; }
  button:focus-visible { outline:2px solid var(--xi-accent, #3b82f6); outline-offset:1px; }
  i { width:8px; height:8px; border-radius:2px; display:inline-block; }
  b { font-weight:600; }
  .ng { color:var(--xi-ov-ng, #ef4444); }
`;
const STYLE = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
  .reason { position:absolute; left:6px; bottom:6px; max-width:calc(100% - 12px); box-sizing:border-box;
    padding:3px 8px; border-radius:4px; font:12px/1.3 system-ui,sans-serif;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; pointer-events:auto;
    color:var(--xi-ov-legend-fg, var(--xi-fg, #1f2937));
    background:var(--xi-ov-legend-bg, color-mix(in srgb, var(--xi-bg, #ffffff) 88%, transparent));
    border:1px solid var(--xi-ov-legend-border, var(--xi-border, #cbd5e1));
    border-left:3px solid var(--xi-ov-neutral, #9ca3af); }
  .reason[hidden] { display:none; }
  .reason[data-st=ng] { border-left-color:var(--xi-ov-ng, #ef4444); }
  .reason b { font-weight:600; margin-right:6px; }
  .reason[data-st=ng] b { color:var(--xi-ov-ng, #ef4444); }
` + CHIP_STYLE;

export class XiOverlayLayer extends HTMLElement {
  static observedAttributes = ["target", "legend"];
  #o = null;
  #opts = {};
  #view = null;
  #target = null;
  #ro = null;
  #raf = 0;
  #expanded = null;   // legend: null = auto (collapsed below 520 px wide)
  #ext = null;        // an attached <xi-overlay-legend> (outside the image)

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = STYLE;
    this.canvas = document.createElement("canvas");
    this.legendEl = document.createElement("div");
    this.legendEl.className = "legend";
    this.legendEl.hidden = true;
    this.legendEl.setAttribute("role", "toolbar");
    this.legendEl.setAttribute("aria-label", "Overlay");
    this.reasonEl = document.createElement("div");
    this.reasonEl.className = "reason";
    this.reasonEl.hidden = true;
    this.reasonEl.setAttribute("role", "status");
    root.append(style, this.canvas, this.legendEl, this.reasonEl);
    this.canvas.addEventListener("click", (e) => this.#onClick(e));
  }

  connectedCallback() {
    if (typeof ResizeObserver !== "undefined" && !this.#ro) {
      this.#ro = new ResizeObserver(() => this.render());
      this.#ro.observe(this);
    }
    this.render();
  }
  disconnectedCallback() { this.#ro?.disconnect(); this.#ro = null; }
  attributeChangedCallback() { this.render(); }

  set overlay(v) { this.#o = v && Array.isArray(v.groups) ? v : overlayFromFrame(v); this.render(); }
  get overlay() { return this.#o; }
  set frame(f) { this.overlay = f; }

  set target(t) { this.#target = t == null ? null : String(t); this.render(); }
  get target() { return this.#target ?? this.getAttribute("target") ?? groupFor(this.#o)?.target ?? null; }

  set options(o) { this.#opts = { ...(o || {}) }; this.render(); }
  get options() { return { ...this.#opts, layers: { ...(this.#opts.layers || {}) }, roles: { ...(this.#opts.roles || {}) } }; }
  setOptions(patch = {}) {
    const next = { ...this.#opts, ...patch };
    if (patch.layers) next.layers = { ...(this.#opts.layers || {}), ...patch.layers };
    if (patch.roles) next.roles = { ...(this.#opts.roles || {}), ...patch.roles };
    this.#opts = next;
    this.render();
  }

  set view(v) { this.#view = v || null; this.render(); }
  get view() { return this.#currentView(); }

  describe() { return describe(this.#o, this.target, this.#resolved()); }

  /** Render the legend into an external <xi-overlay-legend> instead of over the
   *  image, so it can never cover prims or labels. null = back inside. */
  attachLegend(legend) { this.#ext = legend || null; this.render(); }
  get externalLegend() { return this.#ext; }

  hitTest(clientX, clientY) {
    if (!this.#o) return null;
    const r = this.getBoundingClientRect();
    const view = this.#currentView();
    const p = screenToImage(view, clientX - r.left, clientY - r.top);
    return hitTest(this.#o, this.target, p.x, p.y, this.#resolved(), view);
  }

  #palette() {
    const pal = { ...DEFAULT_PALETTE };
    if (typeof getComputedStyle !== "function" || !this.isConnected) return pal;
    const cs = getComputedStyle(this);
    for (const [k, v] of Object.entries(PALETTE_VARS)) {
      const val = cs.getPropertyValue(v).trim();
      if (val) pal[k] = val;
    }
    return pal;
  }
  #resolved() { return normalizeOptions({ ...this.#opts, palette: { ...this.#palette(), ...(this.#opts.palette || {}) } }); }

  #currentView() {
    const w = this.clientWidth || 0, h = this.clientHeight || 0;
    if (this.#view) return { width: w, height: h, ...this.#view };
    const g = groupFor(this.#o, this.target);
    return { scale: g && g.w > 0 && w > 0 ? w / g.w : 1, offsetX: 0, offsetY: 0, width: w, height: h };
  }

  render() {
    if (this.#raf) return;
    const run = () => { this.#raf = 0; this.#renderLegend(); this.#renderReason(); this.#paint(); };
    if (typeof requestAnimationFrame === "function" && this.isConnected) this.#raf = requestAnimationFrame(run);
    else run();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() { if (this.#raf) { cancelAnimationFrame?.(this.#raf); this.#raf = 0; } this.#renderLegend(); this.#renderReason(); return this.#paint(); }

  #renderReason() {
    const el = this.reasonEl;
    const reason = this.#o?.meta.reason || null;
    const st = this.#o?.meta.status;
    el.hidden = !reason;
    if (!reason) { el.replaceChildren(); delete el.dataset.st; el.removeAttribute("title"); return; }
    const tag = st === "ng" || st === "na" || st === "ok" ? st : null;
    if (tag) el.dataset.st = tag; else delete el.dataset.st;
    const kids = [];
    if (tag) { const b = document.createElement("b"); b.textContent = tag.toUpperCase(); kids.push(b); }
    kids.push(reason);
    el.replaceChildren(...kids);
    el.title = reason;
  }

  #paint() {
    const c = this.canvas;
    const w = this.clientWidth, h = this.clientHeight;
    const dpr = (typeof devicePixelRatio === "number" && devicePixelRatio > 0) ? devicePixelRatio : 1;
    const bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(h * dpr));
    if (c.width !== bw) c.width = bw;
    if (c.height !== bh) c.height = bh;
    const ctx = c.getContext?.("2d");
    if (!ctx) return { drawn: 0, skipped: 0 };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    if (!this.#o) return { drawn: 0, skipped: 0 };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const opt = this.#resolved();
    const view = this.#currentView();
    // keep auto labels out from under in-image legend chips
    if (!this.#ext && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
      const me = this.getBoundingClientRect(), r = this.legendEl.getBoundingClientRect();
      const chips = [...this.legendEl.children].map((c) => c.getBoundingClientRect());
      if (r.width > 0) view.reserve = chips.map((c) => ({ x: c.left - me.left, y: c.top - me.top, w: c.width, h: c.height }));
    }
    const res = overlayOps(this.#o, this.target, opt, view);
    drawOps(ctx, res.ops, opt.palette);
    this.dataset.drawn = String(res.drawn);
    this.dataset.skipped = String(res.skipped);
    return { drawn: res.drawn, skipped: res.skipped };
  }

  #renderLegend() {
    const ext = this.#ext;
    if (ext) { this.legendEl.hidden = true; this.legendEl.replaceChildren(); }
    const el = ext ? ext.container : this.legendEl;
    el.hidden = (!ext && !this.hasAttribute("legend")) || !this.#o;
    if (ext) ext.hidden = el.hidden;
    if (el.hidden) { el.replaceChildren(); return; }
    const widthBox = ext || this;
    const d = this.describe();
    const opts = this.#opts;
    const chip = (cls, label, pressed, onClick, swatch) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.setAttribute("aria-pressed", String(!!pressed));
      if (swatch) { const i = document.createElement("i"); i.style.background = swatch; b.append(i); }
      b.append(label);
      b.addEventListener("click", (e) => { e.stopPropagation(); onClick(); this.#emitOptions(); });
      return b;
    };
    const expanded = this.#expanded ?? (widthBox.clientWidth === 0 || widthBox.clientWidth >= 520);
    const sum = document.createElement("button");
    sum.type = "button";
    sum.className = "sum";
    sum.setAttribute("aria-expanded", String(expanded));
    sum.title = expanded ? "Hide overlay options" : "Show overlay options";
    sum.append(`${d.objects.length} obj`);
    if (d.status.ng) { const n = document.createElement("b"); n.className = "ng"; n.textContent = ` · ${d.status.ng} NG`; sum.append(n); }
    if (opts.ngOnly && !expanded) sum.append(" · NG only");
    sum.append(expanded ? " ◂" : " ▸");
    sum.addEventListener("click", (e) => { e.stopPropagation(); this.#expanded = !expanded; this.#renderLegend(); });
    const kids = [sum];
    if (expanded) {
      for (const l of d.layers)
        kids.push(chip("vis", `${l.label} ${l.count}`, l.visible, () => this.setOptions({ layers: { [l.id]: !l.visible } })));
      if (d.roles.length > 1)
        for (const r of d.roles)
          kids.push(chip("vis", r.label, r.visible, () => this.setOptions({ roles: { [r.id]: !r.visible } }),
            r.verdictOnly ? null : r.color));
      const labelsOn = opts.labels !== "off" && opts.labels !== false;
      kids.push(chip("vis", "Labels", labelsOn, () => this.setOptions({ labels: labelsOn ? "off" : "on" })));
      kids.push(chip("mode", "NG only", !!opts.ngOnly, () => this.setOptions({ ngOnly: !opts.ngOnly })));
    }
    el.replaceChildren(...kids);
  }

  #emitOptions() {
    this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: true, composed: true }));
  }

  #onClick(e) {
    if (!this.hasAttribute("interactive")) return;
    const id = this.hitTest(e.clientX, e.clientY);
    this.setOptions({ highlight: id !== null && id === this.#opts.highlight ? null : id });
    this.dispatchEvent(new CustomEvent("overlay-pick", {
      detail: { id, seq: this.#o?.seq, x: e.clientX, y: e.clientY }, bubbles: true, composed: true,
    }));
  }
}

// <xi-overlay-legend> — the same toggle bar, placed by the host OUTSIDE the
// image (card chrome, a toolbar). legend.layer = <xi-overlay-layer>.
export class XiOverlayLegend extends HTMLElement {
  #layer = null;
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = ":host{display:block}:host([hidden]){display:none}" + CHIP_STYLE;
    this.container = document.createElement("div");
    this.container.className = "legend";
    this.container.setAttribute("role", "toolbar");
    this.container.setAttribute("aria-label", "Overlay");
    root.append(style, this.container);
  }
  set layer(l) {
    if (this.#layer === l) return;
    this.#layer?.attachLegend(null);
    this.#layer = l || null;
    this.#layer?.attachLegend(this);
  }
  get layer() { return this.#layer; }
}

if (typeof customElements !== "undefined" && !customElements.get("xi-overlay-legend"))
  customElements.define("xi-overlay-legend", XiOverlayLegend);
if (typeof customElements !== "undefined" && !customElements.get("xi-overlay-layer"))
  customElements.define("xi-overlay-layer", XiOverlayLayer);
