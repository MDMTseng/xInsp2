import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { setupDom } from "./_dom.mjs";
import { projectCards, appendedCards } from "../src/dashboard/layout.mjs";
setupDom();
await import("../src/dashboard/cards.mjs");
const { measurement, projection } = await import("../src/dashboard/channel-cards.mjs");

function card(kind, binding = {}) {
  const el = document.createElement("xi-card-" + kind);
  el.config = { title: "<literal>" };
  el.lang = "zh-TW";
  el.binding = binding;
  document.body.append(el);
  return el;
}

test("value renders zero, inclusive limits, NG and literal text", () => {
  const el = card("value", { key: "depth" });
  el.show({ values: { report: { data: { depth: { value: 0, min: 0, unit: "mm" } } } } });
  assert.match(el.body.textContent, /0 mmOK/);
  assert.equal(el.shadowRoot.querySelector("header").textContent, "<literal>");
  assert.equal(measurement({ value: 3, max: 2 }).state, "NG");
  assert.equal(measurement({ value: 2, max: 2 }).state, "OK");
  el.show({ values: { depth: "<b>x</b>" } });
  assert.equal(el.body.textContent, "<b>x</b>");
  el.show({ values: {} });
  assert.equal(el.body.textContent, "無資料");
  el.remove();
});

test("table renders report rows in order and skips nested metadata", () => {
  const el = card("table");
  el.show({ values: { report: { data: { length: { value: 9, max: 8 }, label: "A", other: {} } } } });
  assert.equal(el.body.querySelectorAll("tbody tr").length, 2);
  assert.match(el.body.textContent, /量測項目.*length9≤ 8NGlabelA/);
  el.remove();
});

test("image maps crop and downsampling back to sensor coordinates", () => {
  assert.deepEqual(projection({ w: 1600, h: 900, crop: { x: 100, y: 50 }, scale: .5 }, 400, 300),
    { x: 100, y: 50, cw: 800, ch: 600, w: 1600, h: 900 });
  assert.deepEqual(projection({}, 80, 60), { x: 0, y: 0, cw: 80, ch: 60, w: 80, h: 60 });
});

test("discovery scopes ids to instances, skips arbitrary kinds, honors order and inline leaves", () => {
  const plugins = [{ name: "p", contributes: { cards: [
    { kind: "value", id: "v", title: "V", source: { key: "v" } },
    { kind: "image", id: "i", title: "I", source: { channel: "ui/{instance}" } },
    { kind: "script", id: "x", title: "X", source: { key: "x" } },
  ] } }];
  const catalog = projectCards(["left","right"].map(name => ({ name, plugin:"p" })), plugins);
  assert.equal(appendedCards({}, catalog).length, 4);
  assert.equal(catalog.get("left/v").bind.channel, "left");
  const layout = { card: { contribution:"left/i" } };
  assert.deepEqual(appendedCards({ layout, contributions:["right/i", "left/i", "left/v"] }, catalog)
    .map(c => c.bind.channel), ["ui/right", "left"]);
  assert.deepEqual(appendedCards({ contributions:[] }, catalog), []);
});

test("counters exclude explicit non-live origins, including early and late pack markers", () => {
  const y = card("yield"), rate = card("throughput");
  for (const el of [y, rate]) {
    el.excludeRun(8);
    [undefined, "live", "inject", "trial", "replay", "future", null, "live", "live"].forEach(($origin, run_id) => {
      el.feed({ result: { run_id, code: 1, $origin } });
    });
    el.excludeRun(7);
    el.excludeRun(7);
    el.remove();
  }
  assert.equal(y.ok, 2);
  assert.equal(rate.stamps.length, 2);
});

test("image card draws the xi.overlay/1 layer for its image entry and keeps it across frames", async () => {
  const proto = HTMLCanvasElement.prototype, saved = proto.getContext;
  proto.getContext = () => new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : k === "createImageData" ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
      : k === "measureText" ? () => ({ width: 10 }) : () => {}),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  try {
    const el = card("image", { channel: "ui/blob0" });
    el.config = { title: "blob", overlay: { legend: true } };
    const frame = (st) => ({ seq: 1, images: [{ key: "img", w: 4, h: 2, c: 1, dt: "u8", pixels: new Uint8Array(8) }],
      values: { w: 4, h: 2, scale: 1, crop: { x: 0, y: 0, w: 4, h: 2 },
        "plet/xi.overlay/$v": 1,
        "plet/xi.overlay/meta": { layers: [{ id: "blobs", label: "Blobs" }] },
        "plet/xi.overlay/draw": [{ target: "img", w: 4, h: 2, prims: [
          { k: "rect", id: "0", role: "bbox", layer: "blobs", st, x: -0.5, y: -0.5, w: 2, h: 2 }] }] } });
    const multi = frame("ok");
    multi.images.unshift({ ...multi.images[0], key: "aux" });
    await el.render(multi, el.revision);
    const layer = el.body.querySelector("xi-overlay-layer");
    assert.ok(layer, "overlay layer mounted over the image");
    assert.equal(layer.target, "img");
    const legend = el.body.querySelector("xi-overlay-legend");
    assert.ok(legend, "legend in the card chrome, outside the image box");
    assert.equal(legend.layer, layer);

    layer.paintNow();
    assert.ok(legend.container.querySelector(".sum"), "chips rendered into the external legend");
    assert.equal(layer.shadowRoot.querySelector(".legend").hidden, true, "no in-image legend");
    layer.setOptions({ ngOnly: true });
    await el.render(frame("ng"), el.revision);
    assert.equal(el.body.querySelector("xi-overlay-layer"), layer, "same element, options kept");
    assert.equal(layer.options.ngOnly, true);
    assert.equal(layer.describe().status.ng, 1);
    // a failed run: no shapes, meta.status + meta.reason -> the layer shows the line
    const failed = frame("ng");
    failed.values["plet/xi.overlay/meta"] = { status: "ng", reason: "no blob above 40 px" };
    failed.values["plet/xi.overlay/draw"] = [];
    await el.render(failed, el.revision);
    assert.equal(el.body.querySelector("xi-overlay-layer"), layer, "mounted for a reason-only frame");
    layer.paintNow();
    const why = layer.shadowRoot.querySelector(".reason");
    assert.equal(why.hidden, false);
    assert.equal(why.title, "no blob above 40 px");
    // LiveView::publish_values: the same failure with NO image -> an empty box + the line
    await el.render({ seq: 2, images: [], values: {
      "plet/xi.overlay/$v": 1, "plet/xi.overlay/meta": { status: "na", reason: "camera timeout" } } }, el.revision);
    assert.equal(el.body.querySelector("xi-overlay-layer"), layer, "layer kept for an image-less frame");
    assert.ok(el.body.querySelector("[data-no-image]"), "empty box, no stale pixels");
    assert.equal(el.body.querySelector("[data-no-image]").style.aspectRatio.replace(/\s/g, ""), "4/2",
      "the empty box keeps the last image's shape");
    layer.paintNow();
    assert.equal(why.hidden, false);
    assert.equal(why.title, "camera timeout");
    assert.equal(why.dataset.st, "na");
    // image-less frame without a reason stays the plain empty message
    await el.render({ seq: 3, images: [], values: { other: 1 } }, el.revision);
    assert.equal(el.body.querySelector("xi-overlay-layer"), null);
    // a frame without overlay entries, or config.overlay:false, mounts nothing
    const plain = frame("ok"); delete plain.values["plet/xi.overlay/$v"];
    await el.render(plain, el.revision);
    assert.equal(el.body.querySelector("xi-overlay-layer"), null);
    const off = card("image", { channel: "ui/blob0" });
    off.config = { overlay: false };
    await off.render(frame("ok"), off.revision);
    assert.equal(off.body.querySelector("xi-overlay-layer"), null);
    el.remove(); off.remove();
  } finally { proto.getContext = saved; }
});

// Real ui_egress -> expose broadcast, 320x240 mono, no live-view projection.
test("one ui_egress XEX1 message feeds both the JPEG overlay and score", async (t) => {
  let receive;
  const client = { onBinary(fn) { receive = fn; return () => {}; },
    onOpen: () => () => {}, onClose: () => () => {} };
  const image = card("image", { channel: "ui/x" });
  const score = card("value", { channel: "ui/x", key: "score" });
  image.client = score.client = client;
  const saved = globalThis.createImageBitmap;
  t.after(() => { image.remove(); score.remove(); globalThis.createImageBitmap = saved; });
  t.mock.method(HTMLCanvasElement.prototype, "getContext", () => new Proxy({}, {
    get: () => () => {}, set: () => true,
  }));
  globalThis.createImageBitmap = async blob => {
    assert.equal(blob.type, "image/jpeg");
    assert.ok(blob.size > 100);
    return { width: 320, height: 240, close() {} };
  };
  receive(readFileSync(new URL("./fixtures/ui-egress.xex1", import.meta.url)));
  await new Promise(resolve => setImmediate(resolve));
  assert.match(score.body.textContent, /43/);
  const layer = image.body.querySelector("xi-overlay-layer");
  assert.equal(layer.target, "img");
  assert.equal(layer.overlay.groups[0].prims[0].x, 1);
});
