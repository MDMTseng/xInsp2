// xi-overlay-layer.test.mjs — the overlay plet's element under jsdom: options
// API, legend toggles + events, fit scale, hit-test/pick, mount entry.
// Run from ui-components (npm test) so jsdom resolves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setupDom } from "../../../../../ui-components/test/_dom.mjs";

setupDom();
// jsdom has no 2D canvas: record calls instead.
const calls = [];
HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : k === "measureText" ? () => ({ width: 10 }) : (...a) => calls.push([k, ...a])),
    set: (t, k, v) => { t[k] = v; return true; },
  });
};
const { mountOverlayLayer } = await import("../overlay.ui.mjs");

const values = {
  "plet/xi.overlay/$v": 1,
  "plet/xi.overlay/meta": { layers: [{ id: "blobs", label: "Blobs" }],
    roles: { bbox: { label: "Bounds" }, centroid: { label: "Centroid" } } },
  "plet/xi.overlay/draw": [{ target: "img", w: 200, h: 100, prims: [
    { k: "rect", id: "0", role: "bbox", layer: "blobs", st: "ok", x: 9.5, y: 9.5, w: 20, h: 20, label: "#0" },
    { k: "point", id: "0", role: "centroid", layer: "blobs", st: "ok", x: 20, y: 20, mk: "cross" },
    { k: "rect", id: "1", role: "bbox", layer: "blobs", st: "ng", x: 99.5, y: 49.5, w: 30, h: 20, label: "#1" },
  ] }],
};

function box(width = 400, height = 200) {
  const el = document.createElement("div");
  document.body.append(el);
  // jsdom has no layout: give the host a size.
  const size = (node) => {
    Object.defineProperty(node, "clientWidth", { get: () => width, configurable: true });
    Object.defineProperty(node, "clientHeight", { get: () => height, configurable: true });
    node.getBoundingClientRect = () => ({ left: 0, top: 0, width, height, right: width, bottom: height });
  };
  return { el, size };
}

test("mount: declines without a host image, mounts with a frame; fit scale = box / w", () => {
  const { el, size } = box();
  assert.equal(mountOverlayLayer(el, { client: {}, instance: "blob0" }), null);
  const ov = mountOverlayLayer(el, { frame: { values, seq: 7 }, target: "img" });
  size(ov.element);
  assert.equal(ov.element.tagName.toLowerCase(), "xi-overlay-layer");
  assert.deepEqual(ov.element.view, { scale: 2, offsetX: 0, offsetY: 0, width: 400, height: 200 });
  calls.length = 0;
  assert.deepEqual(ov.element.paintNow(), { drawn: 3, skipped: 0 });
  assert.ok(calls.some((c) => c[0] === "rect" && c[1] === 20 && c[2] === 20 && c[3] === 40));
  ov.destroy();
  assert.equal(el.children.length, 0);
});

test("options API: setOptions merges layers/roles; NG-only and labels change what is drawn", () => {
  const { el, size } = box();
  const ov = mountOverlayLayer(el, { frame: { values } });
  size(ov.element);
  ov.setOptions({ roles: { centroid: false } });
  ov.setOptions({ layers: { blobs: true } });
  assert.deepEqual(ov.element.options.roles, { centroid: false });
  assert.deepEqual(ov.element.options.layers, { blobs: true });
  assert.equal(ov.element.paintNow().drawn, 2);
  ov.setOptions({ ngOnly: true });
  assert.equal(ov.element.paintNow().drawn, 1);
  calls.length = 0;
  ov.setOptions({ ngOnly: false, labels: "off" });
  ov.element.paintNow();
  assert.ok(!calls.some((c) => c[0] === "fillText"));
  ov.destroy();
});

test("legend: collapses to a summary chip below 520 px; expands on click", () => {
  const { el, size } = box(360, 180);
  const ov = mountOverlayLayer(el, { frame: { values }, legend: true, options: { ngOnly: true } });
  size(ov.element);
  ov.element.paintNow();
  const legend = ov.element.shadowRoot.querySelector(".legend");
  assert.equal(legend.querySelectorAll("button").length, 1);
  const sum = legend.querySelector(".sum");
  assert.equal(sum.getAttribute("aria-expanded"), "false");
  assert.match(sum.textContent, /2 obj · 1 NG · NG only/);
  sum.click();
  assert.ok(legend.querySelectorAll("button").length > 1);
  assert.equal(legend.querySelector(".sum").getAttribute("aria-expanded"), "true");
  ov.destroy();
});

test("legend: chips reflect describe(); clicking toggles options and fires overlay-options", () => {
  const { el, size } = box(600, 300);
  const ov = mountOverlayLayer(el, { frame: { values }, legend: true });
  size(ov.element);
  ov.element.paintNow();
  const legend = ov.element.shadowRoot.querySelector(".legend");
  assert.equal(legend.hidden, false);
  const text = legend.textContent;
  assert.match(text, /2 obj · 1 NG/);
  assert.match(text, /Blobs 3/);
  assert.match(text, /Bounds/);
  const buttons = [...legend.querySelectorAll("button")];
  const ng = buttons.find((b) => b.textContent === "NG only");
  assert.equal(ng.getAttribute("aria-pressed"), "false");
  let fired = null;
  ov.element.addEventListener("overlay-options", (e) => (fired = e.detail.options));
  ng.click();
  assert.equal(fired.ngOnly, true);
  ov.element.paintNow();
  const ng2 = [...legend.querySelectorAll("button")].find((b) => b.textContent === "NG only");
  assert.equal(ng2.getAttribute("aria-pressed"), "true");
  const labels = [...legend.querySelectorAll("button")].find((b) => b.textContent === "Labels");
  labels.click();
  assert.equal(fired.labels, "off");
  ov.destroy();
});

test("hitTest + interactive pick: client point -> object id, toggles highlight", () => {
  const { el, size } = box();
  const ov = mountOverlayLayer(el, { frame: { values, seq: 9 }, interactive: true });
  size(ov.element);
  // image (20,20) -> screen ((20+.5)*2) = 41
  assert.equal(ov.hitTest(41, 41), "0");
  assert.equal(ov.hitTest(230, 130), "1");
  assert.equal(ov.hitTest(380, 10), null);
  let pick = null;
  ov.element.addEventListener("overlay-pick", (e) => (pick = e.detail));
  ov.element.canvas.dispatchEvent(new MouseEvent("click", { clientX: 230, clientY: 130, bubbles: true }));
  assert.deepEqual([pick.id, pick.seq], ["1", 9]);
  assert.equal(ov.element.options.highlight, "1");
  ov.element.canvas.dispatchEvent(new MouseEvent("click", { clientX: 230, clientY: 130, bubbles: true }));
  assert.equal(ov.element.options.highlight, null);
  ov.destroy();
});

test("no overlay in the frame: nothing drawn, legend hidden", () => {
  const { el, size } = box();
  const ov = mountOverlayLayer(el, { frame: { values: { other: 1 } }, legend: true });
  size(ov.element);
  assert.equal(ov.element.overlay, null);
  assert.deepEqual(ov.element.paintNow(), { drawn: 0, skipped: 0 });
  assert.equal(ov.element.shadowRoot.querySelector(".legend").hidden, true);
  ov.destroy();
});

test("failed run: meta.reason shows one line with the status tag; hidden otherwise", () => {
  const { el, size } = box();
  const failed = { "plet/xi.overlay/$v": 1,
    "plet/xi.overlay/meta": { status: "ng", reason: "no match\nabove 0.60" },
    "plet/xi.overlay/draw": [] };
  const ov = mountOverlayLayer(el, { frame: { values: failed }, legend: true });
  size(ov.element);
  assert.deepEqual(ov.element.paintNow(), { drawn: 0, skipped: 0 });
  const r = ov.element.shadowRoot.querySelector(".reason");
  assert.equal(r.hidden, false);
  assert.equal(r.dataset.st, "ng");
  assert.equal(r.querySelector("b").textContent, "NG");
  assert.equal(r.textContent, "NGno match above 0.60");
  assert.equal(r.title, "no match above 0.60");
  assert.equal(r.getAttribute("role"), "status");
  ov.element.overlay = { values };                 // next run passes: line goes away
  ov.element.paintNow();
  assert.equal(r.hidden, true);
  assert.equal(r.textContent, "");
  ov.element.overlay = null;
  ov.element.paintNow();
  assert.equal(r.hidden, true);
  ov.destroy();
});
