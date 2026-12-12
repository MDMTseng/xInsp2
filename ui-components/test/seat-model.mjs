// SeatModel — the state behind the HMI seat chip / "Take control" button.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SeatModel } from "../src/seat-model.mjs";
import { STRINGS } from "../src/step-i18n.mjs";

const hello = (conn, role, controller) => ({ type: "event", name: "hello", data: { conn, role, controller } });
const changed = (controller, previous) => ({ type: "event", name: "control_changed", data: { controller, previous } });

test("before hello: nothing shown (older backends send no seat)", () => {
  const m = new SeatModel();
  assert.equal(m.known, false);
  assert.equal(m.view("en").visible, false);
  assert.equal(m.onEvent({ type: "event", name: "hello", data: { version: "1" } }), false);
  assert.equal(m.view("en").visible, false);
});

test("observer while another holds the seat: chip + button + confirm + force", () => {
  const m = new SeatModel();
  assert.equal(m.onEvent(hello(2, "observer", 1)), true);
  const v = m.view("en");
  assert.deepEqual([v.visible, v.kind, v.label, v.button, v.buttonText], [true, "observer", "Observer", true, "Take control"]);
  assert.ok(v.confirm, "needs a confirmation: someone else holds the seat");
  assert.equal(m.readOnly, true);
  assert.deepEqual(m.claimArgs(), { force: true });
  const z = m.view("zh-TW");
  assert.deepEqual([z.label, z.buttonText], ["觀察", "取得控制"]);
});

test("observer with a FREE seat: plain claim, no confirmation", () => {
  const m = new SeatModel();
  m.onEvent(hello(3, "observer", 0));
  assert.equal(m.view("en").confirm, null);
  assert.deepEqual(m.claimArgs(), {});
  assert.equal(m.view("en").button, true);
});

test("controller: chip only, writes allowed", () => {
  const m = new SeatModel();
  m.onEvent(hello(1, "control", 1));
  const v = m.view("zh-TW");
  assert.deepEqual([v.kind, v.label, v.button], ["control", "控制", false]);
  assert.equal(m.readOnly, false);
});

test("control_changed flips both ways, including the seat freeing", () => {
  const m = new SeatModel();
  m.onEvent(hello(2, "observer", 1));
  assert.equal(m.onEvent(changed(2, 1)), true);          // we took it
  assert.equal(m.isControl, true); assert.equal(m.view("en").button, false);
  assert.equal(m.onEvent(changed(5, 2)), true);          // someone forced it from us
  assert.equal(m.readOnly, true); assert.equal(m.heldByOther, true);
  assert.equal(m.onEvent(changed(0, 5)), true);          // the holder left
  assert.equal(m.heldByOther, false); assert.equal(m.view("en").confirm, null);
  assert.equal(m.onEvent(changed(0, 5)), false, "repeat is a no-op");
});

test("control_changed before hello is ignored; reset forgets", () => {
  const m = new SeatModel();
  assert.equal(m.onEvent(changed(1, 0)), false);
  m.onEvent(hello(1, "control", 1)); m.reset();
  assert.equal(m.view("en").visible, false);
});

test("every seat string exists in both locales", () => {
  for (const k of ["seat.control", "seat.observer", "seat.take", "seat.confirm", "seat.tip.control", "seat.tip.observer"])
    assert.ok(STRINGS.en[k] && STRINGS["zh-TW"][k], k);
});
