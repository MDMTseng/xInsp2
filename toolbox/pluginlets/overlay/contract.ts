// contract.ts — the SHARED contract of the `overlay` pluginlet: xi.overlay/1
// (docs/contracts/overlay.md).
//
// Single source of truth for both halves: the C++ native builder (overlay.hpp,
// namespace overlay_keys) and the UI half (ui/lib/overlay.mjs, OVERLAY_KEYS).
// ui/lib/overlay.test.mjs fails if the key strings here drift from either.

/** UI-pack entry keys. `$v` is i64; `meta` and `draw` are nested canonical msgpack. */
export const OverlayKeys = {
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw",
} as const;

export const OVERLAY_VERSION = 1;

/** Verdict styling. Absent = informational. */
export type St = "ok" | "ng" | "na";

/** Colour: `#rrggbb` or a theme token. */
export type ColorToken =
  | `#${string}`
  | "ok" | "ng" | "warn" | "neutral" | "accent"
  | "accent-2" | "accent-3" | "accent-4" | "accent-5" | "accent-6" | "accent-7" | "accent-8";

/** A suggestion; the verdict colour wins over it (only options.roleColor overrides). */
export interface Style {
  stroke?: ColorToken;
  fill?: ColorToken;
  /** screen px */
  width?: number;
  dash?: "dash" | "dot" | number[];
  alpha?: number;
}

/** Fields every primitive carries. Prims sharing an `id` are one object. */
export interface PrimBase {
  k: string;
  /** object id, <= 32 UTF-8 bytes */
  id: string;
  /** open semantic class: bbox, centroid, contour, edge, fit, roi, outlier, ... */
  role: string;
  /** a meta.layers[].id */
  layer: string;
  st?: St;
  /** <= 64 UTF-8 bytes, drawn when labels are on */
  label?: string;
  /** named values (result table columns, hover) */
  v?: Record<string, number | string | boolean>;
  style?: Style;
}

/** Coordinates: target pixels at full resolution; integer = pixel CENTRE. */
export type Prim =
  | (PrimBase & { k: "point"; x: number; y: number; mk?: "dot" | "cross" | "x" | "ring"; r?: number })
  /** r = marker radius in screen px, one for all points (default 3; point: 5) */
  | (PrimBase & { k: "points"; pts: number[]; mk?: "dot" | "cross" | "x" | "ring"; r?: number })
  | (PrimBase & { k: "line"; x0: number; y0: number; x1: number; y1: number; arrow?: boolean })
  | (PrimBase & { k: "polyline"; pts: number[]; closed: boolean })
  | (PrimBase & { k: "rect"; x: number; y: number; w: number; h: number })
  | (PrimBase & { k: "rrect"; cx: number; cy: number; w: number; h: number; a: number })
  | (PrimBase & { k: "circle"; cx: number; cy: number; r: number })
  | (PrimBase & { k: "arc"; cx: number; cy: number; r: number; a0: number; a1: number })
  | (PrimBase & { k: "text"; x: number; y: number; text: string; anchor?: "start" | "middle" | "end" })
  | (PrimBase & { k: "mask"; ref: string; x?: number; y?: number; cmap?: string; alpha?: number });

/** Derived target: parent = [a*x+b*y+c, d*x+e*y+f]. */
export interface Space {
  id: string;
  parent: string;
  to_parent: [number, number, number, number, number, number];
}

/** One draw group per target image entry in the same UI pack. */
export interface DrawGroup {
  target: string;
  w: number;
  h: number;
  space?: Space;
  prims: Prim[];
}

export interface Meta {
  src?: { plugin: string; instance: string };
  /** flat snapshot of the parameters that produced this overlay */
  settings?: Record<string, number | string | boolean>;
  units?: Record<string, string>;
  status?: St;
  /** one line saying why, with any status (a fault: status na, no shapes) */
  reason?: string;
  /** z-order = array order; debug layers start hidden */
  layers: { id: string; label: string; debug?: boolean }[];
  roles?: Record<string, { label: string; style?: Style }>;
  trunc?: { prims: number; points: number };
}

/** The decoded plet/xi.overlay/* entries. */
export interface OverlayFrame {
  v: 1;
  seq?: number;
  meta: Meta;
  groups: DrawGroup[];
  /** malformed groups/prims dropped while decoding */
  invalid: number;
}

/** Renderer options (the xi-overlay-layer options API). */
export interface OverlayOptions {
  layers?: Record<string, boolean>;
  roles?: Record<string, boolean>;
  roleColor?: Record<string, ColorToken>;
  ngOnly?: boolean;
  /** with ngOnly: draw the rest faded instead of hiding it */
  keepContext?: boolean;
  labels?: "auto" | "on" | "off";
  /** auto-mode label cut-off (default 60) */
  labelLimit?: number;
  lineScale?: number;
  /** object id to emphasise */
  highlight?: string | null;
}

/** Image -> screen: sx = (x + 0.5) * scale + offsetX. */
export interface OverlayView {
  scale: number;
  offsetX?: number;
  offsetY?: number;
}

/** Limits the native builder enforces (counted in meta.trunc). */
export const OverlayLimits = {
  prims: 4096,
  points: 100000,
  idBytes: 32,
  labelBytes: 64,
  /** meta.reason (overlay.hpp overlay_keys::kMaxReason) */
  reasonBytes: 160,
  simplifyPx: 0.5,
  roundPx: 0.01,
} as const;
