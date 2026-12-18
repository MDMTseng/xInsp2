// overlay.mjs — the UI half of the `overlay` pluginlet (xi.overlay/1).
//
// Pure, DOM-free core: decode the three plet/xi.overlay/* entries of a decoded
// XEX1 frame, describe them (legend + result table), turn them into screen-space
// draw OPS (exact-assertion unit tests), paint ops onto a Canvas 2D context, and
// hit-test a point back to an object id for drill-down.
//
// Keep the key strings identical to ../../contract.ts and ../../overlay.hpp.
//
// Coordinates: prims are in the target image's full-resolution pixels; an integer
// is a pixel CENTRE. A view maps image -> screen as
//     sx = (x + 0.5) * scale + offsetX
// so pixel i's screen cell is [i*scale, (i+1)*scale) + offset — the same rule as
// docs/contracts/frame.md, which lets live-view's crop/downsample move the view
// (offset/scale) without touching the overlay.

export const OVERLAY_KEYS = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw",
});
export const OVERLAY_VERSION = 1;
/** Longest meta.reason, UTF-8 bytes (= contract.ts OverlayLimits.reasonBytes). */
export const REASON_BYTES = 160;

export const KINDS = Object.freeze([
  "point", "points", "line", "polyline", "rect", "rrect", "circle", "arc", "text", "mask",
]);

/** Default palette (tokens -> colours). The element overrides from --xi-ov-* CSS vars. */
export const DEFAULT_PALETTE = Object.freeze({
  ok: "#22c55e",
  ng: "#ef4444",
  warn: "#f59e0b",
  neutral: "#94a3b8",
  accent: "#38bdf8",
  "accent-2": "#e879f9",
  "accent-3": "#facc15",
  "accent-4": "#a3e635",
  "accent-5": "#fb923c",
  "accent-6": "#2dd4bf",
  "accent-7": "#c084fc",
  "accent-8": "#f472b6",
  halo: "rgba(0,0,0,0.65)",
  labelBg: "rgba(15,23,42,0.82)",
  labelFg: "#f8fafc",
});

/** Renderer defaults for common roles (used when nothing else picks a colour). */
export const ROLE_DEFAULTS = Object.freeze({
  bbox: "accent", contour: "accent", fit: "accent", centroid: "accent-2",
  edge: "accent-3", caliper: "neutral", roi: "neutral", inlier: "ok",
  outlier: "warn", dimension: "accent-4", fail: "ng", label: "neutral",
});

const ST_RANK = { ok: 1, na: 2, ng: 3 };
const NORM = Symbol("xi.overlay.options");

// ---- decode -----------------------------------------------------------------

/**
 * Decode a frame's overlay. Accepts a decoded XEX1 frame ({values, seq}) or a
 * plain values map. Returns null when the frame carries no xi.overlay/1.
 * Malformed groups/prims are dropped and counted in `invalid` (fail soft).
 */
export function overlayFromFrame(frame) {
  const values = frame && typeof frame === "object" && frame.values && typeof frame.values === "object"
    ? frame.values : frame;
  if (!values || typeof values !== "object") return null;
  if (values[OVERLAY_KEYS.version] !== OVERLAY_VERSION) return null;
  const meta = isObj(values[OVERLAY_KEYS.meta]) ? values[OVERLAY_KEYS.meta] : {};
  const draw = Array.isArray(values[OVERLAY_KEYS.draw]) ? values[OVERLAY_KEYS.draw] : [];
  let invalid = 0;
  const groups = [];
  for (const g of draw) {
    if (!isObj(g) || typeof g.target !== "string" || !Array.isArray(g.prims)) { invalid++; continue; }
    const prims = [];
    for (const p of g.prims) {
      if (!isObj(p) || typeof p.k !== "string") { invalid++; continue; }
      prims.push({ ...p, id: p.id == null ? "" : String(p.id), role: String(p.role ?? ""),
        layer: String(p.layer ?? "") });
    }
    groups.push({ target: g.target, w: num(g.w), h: num(g.h), space: isObj(g.space) ? g.space : null, prims });
  }
  const layers = Array.isArray(meta.layers)
    ? meta.layers.filter((l) => isObj(l) && typeof l.id === "string") : [];
  return {
    v: OVERLAY_VERSION,
    seq: frame?.seq,
    meta: { ...meta, layers, roles: isObj(meta.roles) ? meta.roles : {},
      settings: isObj(meta.settings) ? meta.settings : {}, reason: oneLine(meta.reason) },
    groups,
    invalid,
  };
}

/** meta.reason as one trimmed line, or null (absent / not a string / blank). */
function oneLine(r) {
  if (typeof r !== "string") return null;
  // eslint-disable-next-line no-control-regex
  let t = r.replace(/[\s\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim();
  if (!t) return null;
  const enc = new TextEncoder();
  if (enc.encode(t).length > REASON_BYTES) {             // clip at a code point
    let out = "", n = 0;
    for (const ch of t) {
      const b = enc.encode(ch).length;
      if (n + b > REASON_BYTES) break;
      out += ch; n += b;
    }
    t = out.trimEnd();
  }
  return t || null;
}

/** The draw group for `target` (default: the first group). */
export function groupFor(o, target) {
  if (!o) return null;
  if (target == null) return o.groups[0] || null;
  return o.groups.find((g) => g.target === target) || null;
}

// ---- options + visibility ---------------------------------------------------

/** Normalized options. layers/roles map id -> boolean (absent = default). */
export function normalizeOptions(opts = {}) {
  if (opts && opts[NORM]) return opts;
  return {
    [NORM]: true,
    layers: { ...(opts.layers || {}) },
    roles: { ...(opts.roles || {}) },
    roleColor: { ...(opts.roleColor || {}) },
    ngOnly: !!opts.ngOnly,
    keepContext: !!opts.keepContext,
    labels: opts.labels === "on" || opts.labels === "off" ? opts.labels
      : opts.labels === true ? "on" : opts.labels === false ? "off" : "auto",
    labelLimit: Number.isFinite(opts.labelLimit) ? opts.labelLimit : 60,
    lineScale: Number.isFinite(opts.lineScale) && opts.lineScale > 0 ? opts.lineScale : 1,
    highlight: opts.highlight == null ? null : String(opts.highlight),
    palette: { ...DEFAULT_PALETTE, ...(opts.palette || {}) },
  };
}

function layerVisible(o, id, opt) {
  if (Object.hasOwn(opt.layers, id)) return !!opt.layers[id];
  const l = o.meta.layers.find((x) => x.id === id);
  return !(l && l.debug);          // debug layers start hidden
}

/**
 * The prims that pass layer/role toggles, with a `faded` flag for NG-only
 * context. Shared by draw and hitTest so what you see is what you hit.
 */
export function visiblePrims(o, target, options = {}) {
  const opt = normalizeOptions(options);
  const g = groupFor(o, target);
  if (!g) return [];
  const out = [];
  for (const p of g.prims) {
    if (!layerVisible(o, p.layer, opt)) continue;
    if (Object.hasOwn(opt.roles, p.role) && !opt.roles[p.role]) continue;
    const faded = opt.ngOnly && p.st !== "ng";
    if (faded && !opt.keepContext) continue;
    out.push({ p, faded });
  }
  return out;
}

// ---- colours ------------------------------------------------------------------

export function resolveColor(token, palette = DEFAULT_PALETTE) {
  if (typeof token !== "string" || !token) return null;
  if (/^#[0-9a-fA-F]{6}$/.test(token)) return token;
  return Object.hasOwn(palette, token) ? palette[token] : null;
}

/**
 * Stroke colour precedence (contract / OQ-8): roleColor[role] -> verdict (st) ->
 * prim style.stroke -> meta.roles[role].style.stroke -> role default -> accent.
 */
export function strokeFor(p, o, opt) {
  const pal = opt.palette;
  return resolveColor(opt.roleColor[p.role], pal)
    || (p.st === "ok" || p.st === "ng" ? pal[p.st] : p.st === "na" ? pal.neutral : null)
    || resolveColor(p.style?.stroke, pal)
    || resolveColor(o.meta.roles?.[p.role]?.style?.stroke, pal)
    || resolveColor(ROLE_DEFAULTS[p.role], pal)
    || pal.accent;
}

// ---- describe ---------------------------------------------------------------

/** Legend + result-table model for `target`. */
export function describe(o, target, options = {}) {
  const opt = normalizeOptions(options);
  const g = groupFor(o, target);
  const prims = g ? g.prims : [];
  const layerCount = new Map(), roleCount = new Map(), objects = new Map();
  for (const p of prims) {
    layerCount.set(p.layer, (layerCount.get(p.layer) || 0) + 1);
    roleCount.set(p.role, (roleCount.get(p.role) || 0) + 1);
    let obj = objects.get(p.id);
    if (!obj) objects.set(p.id, (obj = { id: p.id, st: undefined, v: {}, label: undefined }));
    if (p.st && (ST_RANK[p.st] || 0) > (ST_RANK[obj.st] || 0)) obj.st = p.st;
    if (isObj(p.v)) Object.assign(obj.v, p.v);
    if (obj.label === undefined && typeof p.label === "string") obj.label = p.label;
  }
  const declared = o ? o.meta.layers : [];
  const layers = declared.map((l) => ({ id: l.id, label: String(l.label ?? l.id), debug: !!l.debug,
    count: layerCount.get(l.id) || 0, visible: o ? layerVisible(o, l.id, opt) : true }));
  for (const [id, count] of layerCount)          // undeclared layers still listed
    if (!declared.some((l) => l.id === id))
      layers.push({ id, label: id, debug: false, count, visible: o ? layerVisible(o, id, opt) : true });
  // color = the role's identity colour (no verdict); verdictOnly = every prim of
  // the role is verdict-coloured, so a legend swatch would not match the canvas.
  const roles = [...roleCount].map(([id, count]) => ({
    id, count,
    label: String(o?.meta.roles?.[id]?.label ?? id),
    color: o ? strokeFor({ role: id }, o, opt) : opt.palette.accent,
    verdictOnly: prims.filter((p) => p.role === id).every((p) => !!ST_RANK[p.st]),
    visible: !(Object.hasOwn(opt.roles, id) && !opt.roles[id]),
  }));
  const status = { ok: 0, ng: 0, na: 0 };
  for (const obj of objects.values()) if (obj.st) status[obj.st]++;
  const unsupported = prims.filter((p) => !KINDS.includes(p.k) && !hooks.has(p.k)).length;
  return {
    target: g ? g.target : null, w: g ? g.w : 0, h: g ? g.h : 0,
    layers, roles, objects: [...objects.values()], status,
    settings: o ? o.meta.settings : {}, units: isObj(o?.meta.units) ? o.meta.units : {},
    trunc: o?.meta.trunc, invalid: o ? o.invalid : 0, unsupported,
    metaStatus: typeof o?.meta.status === "string" ? o.meta.status : null, reason: o?.meta.reason ?? null,
  };
}

// ---- draw hooks (tier 1.5; bundled at build time) -----------------------------

const hooks = new Map();
/** hook(prim, api) -> ops[]; api = { map(x,y)->{x,y}, scale, color, width, faded } */
export function registerDrawHook(kind, hook) {
  if (KINDS.includes(kind)) throw new Error(`overlay: "${kind}" is a built-in kind`);
  if (typeof hook !== "function") throw new Error("overlay: draw hook must be a function");
  hooks.set(kind, hook);
}
export function unregisterDrawHook(kind) { hooks.delete(kind); }

// ---- ops ----------------------------------------------------------------------

/** view: { scale, offsetX?, offsetY? }. Returns the image->screen mapper. */
export function mapper(view = {}) {
  const s = Number.isFinite(view.scale) && view.scale > 0 ? view.scale : 1;
  const ox = view.offsetX || 0, oy = view.offsetY || 0;
  return { s, x: (x) => (x + 0.5) * s + ox, y: (y) => (y + 0.5) * s + oy };
}

/**
 * Pure: overlay -> screen-space draw ops for `target`.
 * Returns { ops, drawn, skipped } (skipped = unsupported kinds / bad geometry).
 */
export function overlayOps(o, target, options = {}, view = {}) {
  const opt = normalizeOptions(options);
  const m = mapper(view);
  const vis = visiblePrims(o, target, opt);
  // view.reserve: screen rects labels must avoid in auto mode (e.g. a legend).
  const ops = [], labels = [], placed = Array.isArray(view.reserve) ? view.reserve.slice() : [];
  let drawn = 0, skipped = 0;
  const labelled = vis.filter(({ p, faded }) => !faded && typeof p.label === "string" && p.label).length;
  const showLabels = opt.labels === "on" || (opt.labels === "auto" && labelled <= opt.labelLimit);

  // Markers sized against their object's box: a cross never dominates a small
  // blob (whole marker <= ~40 % of the box's shorter screen side).
  const boxSide = new Map();
  for (const { p } of vis) {
    let side = NaN;
    if (p.k === "rect" || p.k === "rrect") side = Math.min(Math.abs(Number(p.w)), Math.abs(Number(p.h)));
    else if (p.k === "circle") side = 2 * Number(p.r);
    if (Number.isFinite(side) && side > 0) {
      const sc = side * m.s, prev = boxSide.get(p.id);
      boxSide.set(p.id, prev === undefined ? sc : Math.min(prev, sc));
    }
  }
  const markerR = (p, def) => {
    const r = Number(p.r) > 0 ? Number(p.r) : def;
    const side = boxSide.get(p.id);
    return side === undefined ? r : Math.max(2, Math.min(r, side * 0.2));
  };

  for (const { p, faded } of vis) {
    const color = strokeFor(p, o, opt);
    const hl = opt.highlight !== null && p.id === opt.highlight;
    const ng = p.st === "ng";
    let width = (Number(p.style?.width) > 0 ? Number(p.style.width) : 1.5) * opt.lineScale;
    if (ng) width *= 1.6;
    if (hl) width += 2;
    const style = {
      id: p.id, color, width,
      dash: ng ? [6, 3] : p.style?.dash ? dashOf(p.style.dash) : null,
      alpha: faded ? 0.35 : Number.isFinite(p.style?.alpha) ? clamp01(p.style.alpha) : 1,
      fill: resolveColor(p.style?.fill, opt.palette),
      highlight: hl,
    };
    const before = ops.length;
    let anchor = null;                         // label anchor (screen)
    const g = (k) => Number(p[k]);
    const fin = (...v) => v.every(Number.isFinite);
    switch (p.k) {
      case "point": {
        if (!fin(g("x"), g("y"))) break;
        const x = m.x(g("x")), y = m.y(g("y"));
        ops.push({ op: "marker", x, y, mk: p.mk || "dot", r: markerR(p, 5), ...style });
        anchor = { x: x + 7, y: y - 7, align: "left" };
        break;
      }
      case "points": {
        const pts = flatPts(p.pts);
        if (!pts) break;
        for (let i = 0; i < pts.length; i += 2)
          ops.push({ op: "marker", x: m.x(pts[i]), y: m.y(pts[i + 1]), mk: p.mk || "dot",
            r: Number(p.r) > 0 ? Number(p.r) : 3, ...style });
        if (pts.length) anchor = { x: m.x(pts[0]) + 6, y: m.y(pts[1]) - 6, align: "left" };
        break;
      }
      case "line": {
        if (!fin(g("x0"), g("y0"), g("x1"), g("y1"))) break;
        const x0 = m.x(g("x0")), y0 = m.y(g("y0")), x1 = m.x(g("x1")), y1 = m.y(g("y1"));
        ops.push({ op: "line", x0, y0, x1, y1, arrow: !!p.arrow, ...style });
        anchor = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const pts = flatPts(p.pts);
        if (!pts || pts.length < 4) break;
        const sp = pts.map((v, i) => (i % 2 ? m.y(v) : m.x(v)));
        ops.push({ op: "path", pts: sp, closed: !!p.closed, ...style });
        anchor = { x: sp[0], y: sp[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!fin(g("x"), g("y"), g("w"), g("h"))) break;
        // rect edges are pixel EDGES already expressed in centre coords:
        // the box around pixels [a..b] is x=a-0.5, w=b-a+1.
        const x = m.x(g("x")), y = m.y(g("y"));
        ops.push({ op: "rect", x, y, w: g("w") * m.s, h: g("h") * m.s, ...style });
        anchor = { x, y: y - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!fin(g("cx"), g("cy"), g("w"), g("h"), g("a"))) break;
        const c = Math.cos(g("a")), s = Math.sin(g("a")), hw = g("w") / 2, hh = g("h") / 2;
        const sp = [];
        for (const [dx, dy] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]])
          sp.push(m.x(g("cx") + dx * c - dy * s), m.y(g("cy") + dx * s + dy * c));
        ops.push({ op: "path", pts: sp, closed: true, ...style });
        anchor = { x: sp[0], y: sp[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!fin(g("cx"), g("cy"), g("r"))) break;
        const arc = p.k === "arc" && fin(g("a0"), g("a1"));
        const cx = m.x(g("cx")), cy = m.y(g("cy")), r = g("r") * m.s;
        ops.push({ op: "circle", cx, cy, r, a0: arc ? g("a0") : 0, a1: arc ? g("a1") : Math.PI * 2, ...style });
        anchor = { x: cx, y: cy - r - 4, align: "center" };
        break;
      }
      case "text": {
        if (!fin(g("x"), g("y")) || typeof p.text !== "string") break;
        ops.push({ op: "text", x: m.x(g("x")), y: m.y(g("y")), text: p.text,
          align: p.anchor === "end" ? "right" : p.anchor === "middle" ? "center" : "left", ...style });
        break;
      }
      default: {
        const hook = hooks.get(p.k);
        if (hook) {
          try {
            const out = hook(p, { map: (x, y) => ({ x: m.x(x), y: m.y(y) }), scale: m.s, ...style, faded });
            if (Array.isArray(out)) for (const op of out) if (isObj(op) && op.op) ops.push({ ...style, ...op });
          } catch { /* a broken hook skips its prim */ }
        }
        // "mask" is a V0 gap: counted as skipped like any unknown kind.
      }
    }
    if (ops.length === before) { skipped++; continue; }
    drawn++;
    if (showLabels && anchor && !faded && typeof p.label === "string" && p.label) {
      const lb = placeLabel(anchor, (ng ? "✕ " : "") + p.label, view, placed, opt.labels === "auto" && !hl);
      if (lb) labels.push({ ...lb, color, id: p.id, highlight: hl });
    }
  }
  return { ops: ops.concat(labels), drawn, skipped };
}

// Label pills: estimated box (11px UI font), clamped inside the view when its
// size is known; in "auto" mode a label that would overlap an earlier one is
// dropped (the object stays; the table / pick still name it).
export const LABEL_H = 15;
export function labelWidth(text) { return Math.ceil(text.length * 6.4) + 10; }
function placeLabel(anchor, text, view, placed, avoid) {
  const w = labelWidth(text), h = LABEL_H;
  const x0 = anchor.align === "center" ? anchor.x - w / 2 : anchor.align === "right" ? anchor.x - w : anchor.x;
  // Try above the anchor, then just below it (inside a box's top edge).
  for (const dy of [0, h + 6]) {
    let x = x0, y = anchor.y + dy;                    // y = bottom edge
    if (Number.isFinite(view.width) && view.width > 0) x = Math.max(0, Math.min(x, view.width - w));
    if (Number.isFinite(view.height) && view.height > 0) y = Math.max(h, Math.min(y, view.height));
    else y = Math.max(h, y);
    const r = { x, y: y - h, w, h };
    if (avoid && placed.some((q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h))
      continue;
    placed.push(r);
    return { op: "label", x, y, align: "left", text };
  }
  return null;
}

// ---- canvas ---------------------------------------------------------------------

/** Paint ops onto a Canvas 2D context (CSS-pixel coordinates; caller sets DPR). */
export function drawOps(ctx, ops, palette = DEFAULT_PALETTE) {
  for (const op of ops) {
    ctx.save();
    ctx.globalAlpha = op.alpha ?? 1;
    if (op.op === "label") { drawLabel(ctx, op, palette); ctx.restore(); continue; }
    if (op.op === "text") {
      ctx.font = "12px system-ui, sans-serif";
      ctx.textAlign = op.align || "left";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 3;
      ctx.strokeStyle = palette.halo;
      ctx.strokeText(op.text, op.x, op.y);
      ctx.fillStyle = op.color;
      ctx.fillText(op.text, op.x, op.y);
      ctx.restore();
      continue;
    }
    ctx.beginPath();
    tracePath(ctx, op);
    if (op.fill) { ctx.fillStyle = op.fill; ctx.globalAlpha = (op.alpha ?? 1) * 0.25; ctx.fill(); ctx.globalAlpha = op.alpha ?? 1; }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.setLineDash([]);
    ctx.strokeStyle = palette.halo;      // 1 px halo under every stroke
    ctx.lineWidth = op.width + 2;
    ctx.stroke();
    ctx.setLineDash(op.dash || []);
    ctx.strokeStyle = op.color;
    ctx.lineWidth = op.width;
    ctx.stroke();
    if (op.op === "line" && op.arrow) drawArrowHead(ctx, op);
    ctx.restore();
  }
}

function tracePath(ctx, op) {
  switch (op.op) {
    case "rect": ctx.rect(op.x, op.y, op.w, op.h); break;
    case "line": ctx.moveTo(op.x0, op.y0); ctx.lineTo(op.x1, op.y1); break;
    case "path":
      ctx.moveTo(op.pts[0], op.pts[1]);
      for (let i = 2; i < op.pts.length; i += 2) ctx.lineTo(op.pts[i], op.pts[i + 1]);
      if (op.closed) ctx.closePath();
      break;
    case "circle": ctx.arc(op.cx, op.cy, Math.max(0, op.r), op.a0 ?? 0, op.a1 ?? Math.PI * 2); break;
    case "marker": {
      const { x, y, r } = op;
      if (op.mk === "cross") { ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); }
      else if (op.mk === "x") { ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); }
      else if (op.mk === "ring") ctx.arc(x, y, r, 0, Math.PI * 2);
      else { ctx.arc(x, y, Math.max(1.5, r / 2), 0, Math.PI * 2); ctx.fillStyle = op.color; ctx.fill(); }
      break;
    }
    default: break;
  }
}

function drawArrowHead(ctx, op) {
  const a = Math.atan2(op.y1 - op.y0, op.x1 - op.x0), L = 6 + op.width * 2;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(op.x1, op.y1);
  ctx.lineTo(op.x1 - L * Math.cos(a - 0.45), op.y1 - L * Math.sin(a - 0.45));
  ctx.moveTo(op.x1, op.y1);
  ctx.lineTo(op.x1 - L * Math.cos(a + 0.45), op.y1 - L * Math.sin(a + 0.45));
  ctx.stroke();
}

function drawLabel(ctx, op, palette) {
  ctx.font = `${op.highlight ? "600 " : ""}11px system-ui, sans-serif`;
  ctx.textBaseline = "bottom";
  const tw = ctx.measureText(op.text).width, padX = 4, h = 15;
  let x = op.align === "center" ? op.x - tw / 2 - padX : op.align === "right" ? op.x - tw - 2 * padX : op.x;
  const y = op.y;
  ctx.fillStyle = palette.labelBg;
  roundRect(ctx, x, y - h, tw + 2 * padX, h, 3);
  ctx.fill();
  ctx.fillStyle = op.color;          // colour bar ties the pill to its prim
  ctx.fillRect(x, y - h, 2, h);
  ctx.fillStyle = palette.labelFg;
  ctx.textAlign = "left";
  ctx.fillText(op.text, x + padX, y - 2);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** overlayOps + drawOps in one call. Returns { drawn, skipped }. */
export function draw(ctx, o, target, options = {}, view = {}) {
  const opt = normalizeOptions(options);
  const { ops, drawn, skipped } = overlayOps(o, target, opt, view);
  drawOps(ctx, ops, opt.palette);
  return { drawn, skipped };
}

// ---- hit test ---------------------------------------------------------------------

/**
 * Object id under IMAGE point (x, y) (pixel-centre coords), or null. Topmost
 * (last drawn) visible prim wins; faded NG-only context is not hittable.
 * `tolerance` is in screen px, converted with view.scale.
 */
export function hitTest(o, target, x, y, options = {}, view = {}, tolerance = 6) {
  const opt = normalizeOptions(options);
  const s = Number.isFinite(view.scale) && view.scale > 0 ? view.scale : 1;
  const tol = tolerance / s;
  const vis = visiblePrims(o, target, opt);
  for (let i = vis.length - 1; i >= 0; i--) {
    const { p, faded } = vis[i];
    if (faded) continue;
    if (hits(p, x, y, tol)) return p.id;
  }
  return null;
}

function hits(p, x, y, tol) {
  const n = (k) => Number(p[k]);
  switch (p.k) {
    case "point": return Math.hypot(x - n("x"), y - n("y")) <= tol + (Number(p.r) > 0 ? Number(p.r) : 0);
    case "points": {
      const pts = flatPts(p.pts) || [];
      for (let i = 0; i < pts.length; i += 2) if (Math.hypot(x - pts[i], y - pts[i + 1]) <= tol) return true;
      return false;
    }
    case "line": return segDist(x, y, n("x0"), n("y0"), n("x1"), n("y1")) <= tol;
    case "polyline": {
      const pts = flatPts(p.pts) || [];
      if (p.closed && pts.length >= 6 && inPoly(x, y, pts)) return true;
      const m = pts.length;
      for (let i = 0; i + 3 < m; i += 2) if (segDist(x, y, pts[i], pts[i + 1], pts[i + 2], pts[i + 3]) <= tol) return true;
      if (p.closed && m >= 4 && segDist(x, y, pts[m - 2], pts[m - 1], pts[0], pts[1]) <= tol) return true;
      return false;
    }
    case "rect":
      return x >= n("x") - tol && x <= n("x") + n("w") + tol && y >= n("y") - tol && y <= n("y") + n("h") + tol;
    case "rrect": {
      const c = Math.cos(-n("a")), s = Math.sin(-n("a")), dx = x - n("cx"), dy = y - n("cy");
      const lx = dx * c - dy * s, ly = dx * s + dy * c;
      return Math.abs(lx) <= n("w") / 2 + tol && Math.abs(ly) <= n("h") / 2 + tol;
    }
    case "circle": return Math.hypot(x - n("cx"), y - n("cy")) <= n("r") + tol;
    case "arc": return Math.abs(Math.hypot(x - n("cx"), y - n("cy")) - n("r")) <= tol;
    default: return false;
  }
}

/** Screen (CSS px relative to the overlay box) -> image coords for a view. */
export function screenToImage(view, sx, sy) {
  const m = mapper(view);
  return { x: (sx - (view.offsetX || 0)) / m.s - 0.5, y: (sy - (view.offsetY || 0)) / m.s - 0.5 };
}

// ---- helpers ------------------------------------------------------------------------

function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v) && !ArrayBuffer.isView(v); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function flatPts(a) {
  if (!Array.isArray(a) || a.length % 2) return null;
  for (const v of a) if (!Number.isFinite(v)) return null;
  return a;
}
function dashOf(d) {
  if (Array.isArray(d)) return d.filter(Number.isFinite);
  if (d === "dash") return [6, 4];
  if (d === "dot") return [1.5, 3];
  return null;
}
function segDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  const t = L > 0 ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)) : 0;
  return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
}
function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
