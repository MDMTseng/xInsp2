// overlay.test.mjs — xi.overlay/1 UI core: decode, ops, options, colours,
// labels, hooks, hit-test, describe, and key parity with contract.ts/overlay.hpp.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  OVERLAY_KEYS, overlayFromFrame, overlayOps, drawOps, describe, hitTest, visiblePrims,
  registerDrawHook, unregisterDrawHook, screenToImage, mapper, DEFAULT_PALETTE, strokeFor,
  normalizeOptions, labelWidth, LABEL_H, REASON_BYTES,
} from "./overlay.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLET = path.resolve(HERE, "../..");

function frame(prims, meta = {}, extra = {}) {
  return {
    seq: 42,
    values: {
      "plet/xi.overlay/$v": 1,
      "plet/xi.overlay/meta": { layers: [{ id: "res", label: "Results" }], ...meta },
      "plet/xi.overlay/draw": [{ target: "img", w: 100, h: 50, prims, ...extra }],
    },
  };
}
const P = (o) => ({ id: "1", role: "bbox", layer: "res", ...o });

test("key strings match contract.ts and overlay.hpp", () => {
  const ts = readFileSync(path.join(PLET, "contract.ts"), "utf8");
  const hpp = readFileSync(path.join(PLET, "overlay.hpp"), "utf8");
  // one value for the longest reason in all three homes
  assert.ok(hpp.includes(`kMaxReason = ${REASON_BYTES};`), "overlay.hpp kMaxReason");
  assert.ok(ts.includes(`reasonBytes: ${REASON_BYTES},`), "contract.ts reasonBytes");
  for (const [k, v] of Object.entries(OVERLAY_KEYS)) {
    assert.ok(ts.includes(`${k}: "${v}"`), `contract.ts ${k}`);
    assert.ok(hpp.includes(`"${v}"`), `overlay.hpp ${v}`);
  }
});

test("decode: needs $v 1, accepts frame or values, drops malformed softly", () => {
  assert.equal(overlayFromFrame(null), null);
  assert.equal(overlayFromFrame({ values: {} }), null);
  assert.equal(overlayFromFrame({ "plet/xi.overlay/$v": 2 }), null);
  const f = frame([P({ k: "rect", x: 0, y: 0, w: 1, h: 1 }), { nok: 1 }, 7]);
  f.values["plet/xi.overlay/draw"].push({ target: 5 }, "junk");
  const o = overlayFromFrame(f);
  assert.equal(o.v, 1);
  assert.equal(o.seq, 42);
  assert.equal(o.groups.length, 1);
  assert.equal(o.groups[0].prims.length, 1);
  assert.equal(o.invalid, 4);
  assert.deepEqual(overlayFromFrame(f.values).groups, o.groups);   // plain values map
  const numericId = overlayFromFrame(frame([{ k: "point", id: 3, role: "r", layer: "res", x: 1, y: 1 }]));
  assert.equal(numericId.groups[0].prims[0].id, "3");
});

test("ops: pixel-centre mapping at scale + offset (rect, point, line, polyline, circle)", () => {
  const o = overlayFromFrame(frame([
    P({ k: "rect", x: 9.5, y: 19.5, w: 4, h: 2 }),
    P({ k: "point", id: "2", role: "centroid", x: 10, y: 20, mk: "cross" }),
    P({ k: "line", id: "3", role: "edge", x0: 0, y0: 0, x1: 2, y1: 0, arrow: true }),
    P({ k: "polyline", id: "4", role: "contour", pts: [0, 0, 1, 0, 1, 1], closed: true }),
    P({ k: "circle", id: "5", role: "fit", cx: 5, cy: 5, r: 2 }),
  ]));
  const { ops, drawn, skipped } = overlayOps(o, "img", { labels: "off" }, { scale: 2, offsetX: 10, offsetY: 0 });
  assert.equal(drawn, 5);
  assert.equal(skipped, 0);
  const [r, pt, ln, pl, c] = ops;
  assert.deepEqual([r.op, r.x, r.y, r.w, r.h], ["rect", 30, 40, 8, 4]);   // pixel 10's left edge = 20*... + 10
  assert.deepEqual([pt.op, pt.x, pt.y, pt.mk], ["marker", 31, 41, "cross"]);
  assert.deepEqual([ln.x0, ln.y0, ln.x1, ln.y1, ln.arrow], [11, 1, 15, 1, true]);
  assert.deepEqual(pl.pts, [11, 1, 13, 1, 13, 3]);
  assert.deepEqual([c.cx, c.cy, c.r], [21, 11, 4]);
  // screenToImage inverts the mapper
  const m = mapper({ scale: 2, offsetX: 10 });
  const back = screenToImage({ scale: 2, offsetX: 10 }, m.x(7.25), m.y(3));
  assert.deepEqual(back, { x: 7.25, y: 3 });
});

test("ops: a marker is capped to ~40% of its object's box (never dominates a small blob)", () => {
  const o = overlayFromFrame(frame([
    P({ k: "rect", id: "s", x: 0, y: 0, w: 10, h: 20 }),
    P({ k: "point", id: "s", role: "centroid", x: 5, y: 10, mk: "cross" }),
    P({ k: "rect", id: "b", x: 0, y: 0, w: 100, h: 100 }),
    P({ k: "point", id: "b", role: "centroid", x: 50, y: 50, mk: "cross" }),
    P({ k: "point", id: "lone", role: "centroid", x: 1, y: 1, mk: "cross" }),
  ]));
  const r = (scale) => overlayOps(o, "img", {}, { scale }).ops.filter((x) => x.op === "marker").map((x) => x.r);
  assert.deepEqual(r(1), [2, 5, 5]);          // 10 px box -> 2*r <= 4 px; big box keeps 5; no box keeps 5
  assert.deepEqual(r(2), [4, 5, 5]);
});

test("ops: points marker size r in screen px (default 3), same at any zoom", () => {
  const o = overlayFromFrame(frame([
    P({ k: "points", id: "a", pts: [1, 1, 2, 2], mk: "ring", r: 6 }),
    P({ k: "points", id: "b", pts: [3, 3], mk: "cross" }),
    P({ k: "points", id: "c", pts: [4, 4], r: "big" }),
  ]));
  const r = (scale) => overlayOps(o, "img", {}, { scale }).ops.filter((x) => x.op === "marker").map((x) => [x.mk, x.r]);
  assert.deepEqual(r(1), [["ring", 6], ["ring", 6], ["cross", 3], ["dot", 3]]);
  assert.deepEqual(r(4), r(1));
});

test("ops: rrect corners and text anchor", () => {
  const o = overlayFromFrame(frame([
    P({ k: "rrect", cx: 10, cy: 10, w: 4, h: 2, a: Math.PI / 2 }),
    P({ k: "text", id: "t", role: "label", x: 0, y: 0, text: "hi", anchor: "end" }),
  ]));
  const { ops } = overlayOps(o, "img", {}, { scale: 1 });
  const pts = ops[0].pts.map((v) => Math.round(v * 1000) / 1000);
  assert.deepEqual(pts, [11.5, 8.5, 11.5, 12.5, 9.5, 12.5, 9.5, 8.5]);
  assert.equal(ops[1].op, "text");
  assert.equal(ops[1].align, "right");
});

test("colour precedence: roleColor > verdict > style > meta role > role default > accent", () => {
  const meta = { roles: { bbox: { label: "B", style: { stroke: "accent-6" } } } };
  const o = overlayFromFrame(frame([], meta));
  const opt = normalizeOptions({});
  const pal = DEFAULT_PALETTE;
  assert.equal(strokeFor({ role: "bbox", st: "ng", style: { stroke: "#123456" } }, o, normalizeOptions({ roleColor: { bbox: "#abcdef" } })), "#abcdef");
  assert.equal(strokeFor({ role: "bbox", st: "ng", style: { stroke: "#123456" } }, o, opt), pal.ng);
  assert.equal(strokeFor({ role: "bbox", st: "na" }, o, opt), pal.neutral);
  assert.equal(strokeFor({ role: "bbox", style: { stroke: "#123456" } }, o, opt), "#123456");
  assert.equal(strokeFor({ role: "bbox" }, o, opt), pal["accent-6"]);
  assert.equal(strokeFor({ role: "centroid" }, o, opt), pal["accent-2"]);
  assert.equal(strokeFor({ role: "whatever", style: { stroke: "nope" } }, o, opt), pal.accent);
});

test("NG styling: dashed, thicker, ✕ label; highlight widens", () => {
  const o = overlayFromFrame(frame([
    P({ k: "rect", x: 0, y: 0, w: 2, h: 2, st: "ng", label: "#1" }),
    P({ k: "rect", id: "2", x: 4, y: 0, w: 2, h: 2, st: "ok", label: "#2" }),
  ]));
  const { ops } = overlayOps(o, "img", { highlight: "2" }, { scale: 1 });
  const [ng, ok, l1, l2] = ops;
  assert.deepEqual(ng.dash, [6, 3]);
  assert.equal(ng.width, 1.5 * 1.6);
  assert.equal(ok.dash, null);
  assert.equal(ok.width, 1.5 + 2);
  assert.equal(ok.highlight, true);
  assert.equal(l1.op, "label");
  assert.equal(l1.text, "✕ #1");
  assert.equal(l2.text, "#2");
});

test("options: debug layers hidden by default, layer/role toggles, NG-only, keepContext", () => {
  const meta = { layers: [{ id: "res", label: "Results" }, { id: "dbg", label: "Debug", debug: true }] };
  const o = overlayFromFrame(frame([
    P({ k: "point", x: 1, y: 1, st: "ok" }),
    P({ k: "point", id: "2", x: 2, y: 2, st: "ng" }),
    P({ k: "point", id: "3", role: "centroid", x: 3, y: 3 }),
    P({ k: "point", id: "4", layer: "dbg", x: 4, y: 4 }),
  ], meta));
  const ids = (opts) => visiblePrims(o, "img", opts).map(({ p }) => p.id);
  assert.deepEqual(ids({}), ["1", "2", "3"]);
  assert.deepEqual(ids({ layers: { dbg: true } }), ["1", "2", "3", "4"]);
  assert.deepEqual(ids({ layers: { res: false, dbg: true } }), ["4"]);
  assert.deepEqual(ids({ roles: { centroid: false } }), ["1", "2"]);
  assert.deepEqual(ids({ ngOnly: true }), ["2"]);
  const ctx = visiblePrims(o, "img", { ngOnly: true, keepContext: true });
  assert.deepEqual(ctx.map(({ p, faded }) => [p.id, faded]), [["1", true], ["2", false], ["3", true]]);
  const { ops } = overlayOps(o, "img", { ngOnly: true, keepContext: true }, {});
  assert.equal(ops[0].alpha, 0.35);
  assert.equal(ops[1].alpha, 1);
});

test("labels: auto cuts off above labelLimit, on/off override", () => {
  const prims = Array.from({ length: 5 }, (_, i) => P({ k: "point", id: String(i), x: i * 50, y: 20, label: "#" + i }));
  const o = overlayFromFrame(frame(prims));
  const count = (opts) => overlayOps(o, "img", opts, {}).ops.filter((x) => x.op === "label").length;
  assert.equal(count({}), 5);
  assert.equal(count({ labelLimit: 4 }), 0);
  assert.equal(count({ labelLimit: 4, labels: "on" }), 5);
  assert.equal(count({ labels: "off" }), 0);
  assert.equal(count({ labels: false }), 0);
});

test("labels: clamped inside a known view; auto drops overlapping pills, on keeps them", () => {
  const prims = [
    P({ k: "point", id: "a", x: 10, y: 10, label: "first" }),
    P({ k: "point", id: "b", x: 12, y: 11, label: "second" }),
    P({ k: "point", id: "c", x: 98, y: 40, label: "edge label" }),
  ];
  const o = overlayFromFrame(frame(prims));
  const labels = (opts) => overlayOps(o, "img", opts, { scale: 1, width: 100, height: 50 }).ops.filter((x) => x.op === "label");
  const auto = labels({});
  assert.deepEqual(auto.map((l) => l.id), ["a", "c"]);
  const edge = auto[1];
  assert.ok(edge.x >= 0 && edge.x + labelWidth(edge.text) <= 100, "clamped to the right edge");
  assert.ok(edge.y >= LABEL_H, "clamped below the top");
  assert.deepEqual(labels({ labels: "on" }).map((l) => l.id), ["a", "b", "c"]);
  assert.deepEqual(labels({ highlight: "b" }).map((l) => l.id), ["a", "b", "c"]);   // highlighted always labelled
  // a reserved rect (legend) pushes the first label below its anchor
  const res = overlayOps(o, "img", {}, { scale: 1, width: 100, height: 50, reserve: [{ x: 0, y: 0, w: 100, h: 12 }] })
    .ops.filter((x) => x.op === "label");
  assert.ok(res[0].y - LABEL_H >= 12, "moved out of the reserved strip");
});

test("unknown kinds and bad geometry are skipped and counted; mask is a V0 gap", () => {
  const o = overlayFromFrame(frame([
    P({ k: "rect", x: 0, y: 0, w: 1, h: 1 }),
    P({ k: "dm.dimension", a: 1 }),
    P({ k: "rect", x: "nope", y: 0, w: 1, h: 1 }),
    P({ k: "polyline", pts: [0, 0, 1] }),
    P({ k: "mask", ref: "m" }),
  ]));
  const r = overlayOps(o, "img", {}, {});
  assert.equal(r.drawn, 1);
  assert.equal(r.skipped, 4);
  assert.equal(describe(o, "img").unsupported, 1);   // dm.dimension (mask is a known kind)
});

test("draw hook: custom kind dispatches with resolved style; built-ins cannot be replaced", () => {
  assert.throws(() => registerDrawHook("rect", () => []));
  registerDrawHook("test.cross", (p, api) => {
    const a = api.map(p.x, p.y);
    return [{ op: "marker", x: a.x, y: a.y, mk: "x", r: 4 }];
  });
  try {
    const o = overlayFromFrame(frame([P({ k: "test.cross", x: 1, y: 1, st: "ng" })]));
    const { ops, drawn } = overlayOps(o, "img", {}, { scale: 2 });
    assert.equal(drawn, 1);
    assert.deepEqual([ops[0].op, ops[0].x, ops[0].y, ops[0].color], ["marker", 3, 3, DEFAULT_PALETTE.ng]);
    assert.equal(describe(o, "img").unsupported, 0);
  } finally { unregisterDrawHook("test.cross"); }
});

test("hitTest: topmost visible prim id, tolerance in screen px, honours toggles", () => {
  const o = overlayFromFrame(frame([
    P({ k: "rect", id: "a", x: 9.5, y: 9.5, w: 20, h: 10, st: "ok" }),
    P({ k: "point", id: "b", role: "centroid", x: 15, y: 15, st: "ng" }),
    P({ k: "line", id: "c", role: "edge", x0: 50, y0: 0, x1: 50, y1: 40 }),
    P({ k: "circle", id: "d", role: "fit", cx: 80, cy: 30, r: 5 }),
  ]));
  assert.equal(hitTest(o, "img", 15, 15, {}), "b");
  assert.equal(hitTest(o, "img", 25, 12, {}), "a");
  assert.equal(hitTest(o, "img", 52, 20, {}), "c");
  assert.equal(hitTest(o, "img", 58, 20, {}), null);
  assert.equal(hitTest(o, "img", 58, 20, {}, { scale: 0.5 }), "c");   // 6 screen px = 12 image px
  assert.equal(hitTest(o, "img", 82, 31, {}), "d");
  assert.equal(hitTest(o, "img", 15, 15, { roles: { centroid: false } }), "a");
  assert.equal(hitTest(o, "img", 25, 12, { ngOnly: true }), null);
  assert.equal(hitTest(o, "img", 25, 12, { ngOnly: true, keepContext: true }), null);   // faded: not hittable
  assert.equal(hitTest(o, "other", 15, 15, {}), null);
});

test("describe: layers, roles, objects (worst verdict), status, settings", () => {
  const meta = { settings: { threshold: 128 }, units: { area: "px2" },
    roles: { bbox: { label: "Bounds" } }, layers: [{ id: "res", label: "Results" }] };
  const o = overlayFromFrame(frame([
    P({ k: "rect", x: 0, y: 0, w: 1, h: 1, st: "ok", v: { area: 4 }, label: "#1" }),
    P({ k: "point", role: "centroid", x: 0, y: 0, st: "ng" }),
    P({ k: "rect", id: "2", x: 0, y: 0, w: 1, h: 1, st: "ok", v: { area: 9 } }),
    P({ k: "point", id: "3", role: "centroid", layer: "extra", x: 0, y: 0 }),
  ], meta));
  const d = describe(o, "img");
  assert.deepEqual(d.layers.map((l) => [l.id, l.count, l.visible]), [["res", 3, true], ["extra", 1, true]]);
  assert.deepEqual(d.roles.map((r) => [r.id, r.label, r.count]), [["bbox", "Bounds", 2], ["centroid", "centroid", 2]]);
  assert.deepEqual(d.objects.map((x) => [x.id, x.st, x.v.area, x.label]),
    [["1", "ng", 4, "#1"], ["2", "ok", 9, undefined], ["3", undefined, undefined, undefined]]);
  assert.deepEqual(d.status, { ok: 1, ng: 1, na: 0 });
  assert.deepEqual(d.settings, { threshold: 128 });
  assert.equal(d.w, 100);
});

test("describe: failed run carries verdict + one-line reason (no shapes)", () => {
  const values = { "plet/xi.overlay/$v": 1,
    "plet/xi.overlay/meta": { status: "na", reason: "  no match\n above 0.60 " },
    "plet/xi.overlay/draw": [] };
  const d = describe(overlayFromFrame(values));
  assert.equal(d.metaStatus, "na");
  assert.equal(d.reason, "no match above 0.60");
  assert.equal(d.objects.length, 0);
  for (const bad of [undefined, 7, "   "]) {
    const o = overlayFromFrame({ ...values, "plet/xi.overlay/meta": { status: "ng", reason: bad } });
    assert.equal(describe(o).reason, null);
  }
  assert.equal(describe(overlayFromFrame(frame([]))).metaStatus, null);
  // control chars / line separators -> spaces; clipped to REASON_BYTES at a code point
  const long = describe(overlayFromFrame({ ...values,
    "plet/xi.overlay/meta": { status: "na", reason: "a\u0007b\u2028c " + "é".repeat(200) } })).reason;
  assert.ok(long.startsWith("a b c é"));
  assert.ok(new TextEncoder().encode(long).length <= REASON_BYTES);
  assert.ok(!long.includes("\ufffd"));
});

test("drawOps paints halo then stroke, labels as pills", () => {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : k === "measureText" ? () => ({ width: 20 }) : (...a) => calls.push([k, ...a])),
    set: (t, k, v) => { calls.push(["=" + String(k), v]); return true; },
  });
  const o = overlayFromFrame(frame([P({ k: "rect", x: 0, y: 0, w: 2, h: 2, st: "ok", label: "#1" })]));
  const { ops } = overlayOps(o, "img", {}, { scale: 1 });
  drawOps(ctx, ops);
  const strokes = calls.filter((c) => c[0] === "=strokeStyle").map((c) => c[1]);
  assert.deepEqual(strokes.slice(0, 2), [DEFAULT_PALETTE.halo, DEFAULT_PALETTE.ok]);
  assert.ok(calls.some((c) => c[0] === "rect"));
  assert.ok(calls.some((c) => c[0] === "fillText" && c[1] === "#1"));
});
