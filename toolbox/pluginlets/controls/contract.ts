// contract.ts — the SHARED contract of the `controls` pluginlet (doc 37): the
// default plugin UI. The single source of truth for the `$schema` UI tree the
// native half emits (toolbox/pluginlets/controls/controls.hpp) and the generic webui
// renderer consumes. Both sides validate against this; documented nowhere else.
//
// Widget vocabulary is THIS pluginlet's contract, NOT core ABI — a new widget /
// container type is a version bump here, the frozen ABI never moves (doc 37).

/** The three operations, all riding the host's EXISTING instance-control API —
 *  no new transport, no ABI change (doc 37):
 *   - describe : GET the schema      → get_def().$schema
 *   - read     : GET current values  → get_def()  (scalar keys or geometry paths)
 *   - write    : set a param         → set_def({key: value})   (persists)
 *   - invoke   : press a button      → exchange({command})     (transient)
 */

/** What get_def() returns. Scalar values are flat, geometry uses bind paths; `$schema` is the tree.
 *  `$rev` bumps only when the STRUCTURE changes, so the renderer caches the tree
 *  and patches values in place when `$rev` is unchanged (no churn / lost focus). */
export interface ControlsDef {
  [valueKey: string]: unknown; // current values (fps, gain, mode, …)
  $v: number;                  // schema version (per-plet)
  $rev: number;                // structure revision
  $schema: Node;               // the UI tree (root container)
}

/** A tree node is a CONTAINER (has children) or a CONTROL leaf. */
export type Node = Container | Control;

export interface Container {
  type: "root" | "tab" | "section" | "grid" | "row" | "group";
  title?: string;
  collapsed?: boolean;         // DEFAULT collapse only; the operator's actual
                               // open/closed state is browser-local, never in def
  columns?: number;            // grid only: column count (default 12). Children flow
                               // left→right by their `span` and WRAP to the next row.
  span?: number;               // this node's own width in the PARENT grid's columns
  rows?: number;               // this node's height in grid rows (default 1)
  children: Node[];
}

export type Geometry = { target?: string; follow?: string | null } & (
  | { shape: "rect"; x: number; y: number; w: number; h: number }
  | { shape: "rrect"; cx: number; cy: number; w: number; h: number; a: number }
  | { shape: "circle"; cx: number; cy: number; r: number }
  | { shape: "poly"; pts: number[] }
  | { shape: "line"; x0: number; y0: number; x1: number; y1: number }
  | { shape: "point"; x: number; y: number }
);

export type Widget =
  // --- value-bearing (bound to a def key) ---
  | "geom"      // geometry object at bind, in template pixels
  | "slider"    // numeric, min/max, drag
  | "numpad"    // numeric, min/max, TOUCH keypad entry (host-owned IME)
  | "stepper"   // numeric, min/max + `step` — +/- increment (touch-precise counts)
  | "range"     // numeric BAND: `key` = low, `key2` = high, both clamped to min/max
  | "toggle"    // boolean
  | "dropdown"  // enum, options[] — pick one, collapsed
  | "radio"     // enum, options[] — pick one, all shown (same data as dropdown)
  | "text"      // string
  | "file"      // string path (a file/model picker)
  | "color"     // string hex color
  // --- action ---
  | "button"    // fires `command` via exchange — NOT a bound value
  // --- output (plugin-pushed, read-only) ---
  | "readout"   // read-only output the plugin pushes; not writable via set_def
  // --- embedded live image (composes the live-view pluginlet) ---
  | "view"      // a live-image slot: `channel` names a live-view channel; the
                // renderer mounts the live-view canvas here at the grid size. The
                // plugin pushes frames to that channel via its own LiveView. The two
                // plets compose through schema+channel, never plet-to-plet.
  // --- presentation-only (no value, no key) ---
  | "title"     // a section heading (text in `label`)
  | "label"     // a paragraph of help / body text (text in `label`)
  | "divider"   // a horizontal rule
  // --- REGISTERED (open vocabulary) ---
  | (string & {}); // any name claimed via registerWidget() (mount-schema.mjs).
                   // Native side: .comp(widget, key?) — keyed = plugin-pushed
                   // readout semantics (set_readout(key, json); set_def never
                   // writes it); keyless = presentation/stream (.channel()).
                   // .as(widget) re-skins a typed INPUT builder, keeping its
                   // value contract (min/max/clamp) — only presentation changes.
                   // N nodes with one widget name = N instances of the same
                   // component, each bound to its OWN key/channel.

export interface Control {
  type: "control";
  widget: Widget;
  bind?: string;               // geom: dot-separated object path
  shape?: Geometry["shape"];
  target?: string;             // image key, defaults to frame
  follow?: string;             // named xi.pose/1, absent for fixed geometry
  key?: string;                // value/readout binding key (absent for button/title/label/divider/view)
  key2?: string;               // range only: the HIGH-bound def key (`key` is the low)
  command?: string;            // button only: the exchange command to fire
  channel?: string;            // view/comp: the stream channel this slot subscribes to
  sem?: string;                // semantic type hint (threshold/gain/roi/angle/percent/…),
                               // orthogonal to `widget`: drives units/format/touch editor
                               // so the same semantic looks the same across plugins
  step?: number;               // slider/stepper increment
  label?: string;              // the control's CAPTION (every widget may carry one so
                               // the grid reserves consistent label space; absent →
                               // renderer falls back to `key`). Also the text body of
                               // a title/label leaf.
  min?: number;                // slider / numpad
  max?: number;
  options?: string[];          // dropdown / radio
  span?: number;               // width in the enclosing grid's columns (default full)
  rows?: number;               // height in grid rows (default 1) — e.g. a tall readout
}

// Layout model: a `grid` container has `columns` (default 12). Each child occupies
// `span` columns (default = full width) and `rows` rows (default 1); children flow
// left→right and wrap to the next row when the columns fill — normalized element
// sizing with automatic wrapping, no manual row bookkeeping.

/** Validation is DECLARED once (min/max/options) and enforced on BOTH sides: the
 *  native set_def clamps/rejects (never trusts the client); the UI mirrors it for
 *  good UX. A numpad commit should sanitize (clamp/round) to [min,max] — the same
 *  bound the native side re-applies. */
