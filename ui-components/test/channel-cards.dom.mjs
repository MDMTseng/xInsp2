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
