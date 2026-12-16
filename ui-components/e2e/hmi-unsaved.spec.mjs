// HMI: live values that are not saved (get_unsaved, unsaved_changed) and values a restart has
// lost, against a mocked WS. Writes screenshots (states x themes x widths) to XI_SHOT_DIR
// (default: <repo>/.fl_progress/screens/saved-values).
import { test, expect } from "@playwright/test";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { serveStatic, asset, REPO } from "./_serve.mjs";

const SHOTS = process.env.XI_SHOT_DIR || join(REPO, ".fl_progress", "screens", "saved-values");
mkdirSync(SHOTS, { recursive: true });
const dashboard = { title: "unsaved test", layout: { dir: "row", children: [{ card: { type: "verdict" } }, { card: { type: "yield" } }] } };
const now = new Date(); now.setHours(9, 41, 0, 0);
const item = (name, changes, more = {}) => ({ target: name, kind: "instance", name, plugin: "blob_analysis", where: "memory",
  since_ms: now.getTime(), def_gen: 12, principal: "anna", changes, ...more });
const state = (items = [], lost_values = [], more = {}) => ({ count: items.length, since_ms: items.length ? now.getTime() : null, lost: lost_values.length,
  working_copy: false, save_command: "save_project", items, lost_values, ...more });
const lost = (name, changes, more = {}) => ({ target: name, kind: "instance", name, plugin: "blob_analysis", ts: now.getTime() - 864e5, def_gen: 9, principal: "anna", changes, ...more });
const one = [item("top_blobs", [{ key: "threshold", saved: 120, live: 135 }])];
const param = item("min_area", [{ key: "value", saved: 40, live: 55 }], { target: "$param:min_area", kind: "param", plugin: undefined, principal: "line2-operator" });
const many = [...one, param, item("side_camera_calibration_left", [{ key: "camera.exposure_us", saved: 800, live: 1200 }, { key: "camera.gain", live: 2.5 },
    { key: "roi", saved: [0, 0, 640, 480], live: [12, 8, 600, 440] }, { key: "template", saved: { $bytes: 90211 }, live: { $bytes: 88120 } }], { more: 3 }),
  item("plc", [{ key: "label", saved: "", live: "Line 2 reject gate with a rather long description text" }]),
  ...[1, 2, 3, 4, 5, 6].map(i => item("measure_" + i, [{ key: "max_mm", saved: 1.25, live: 1.2 + i / 10 }])),
  item("expose", [{ key: "preview", saved: true, live: false }], { where: "working_copy" })];
const failed = "nothing was saved: 'plc': instances/plc/instance.json could not be written (in use, read-only, or the disk is full)";

let site;
test.beforeAll(async () => { site = await serveStatic(join(REPO, "hmi")); });
test.afterAll(async () => site.close());

async function mock(page, data, { role = "control", fail = "", production = true } = {}) {
  const m = { data, sent: [], fail };
  await page.routeWebSocket("**/ws**", ws => {
    m.push = (name, d) => ws.send(JSON.stringify({ type: "event", name, data: d }));
    m.drop = () => ws.close();
    ws.send(JSON.stringify({ type: "event", name: "hello", data: { version: "t", commit: "t", abi: 2, conn: 2, role, controller: role === "control" ? 2 : 1 } }));
    ws.onMessage(raw => {
      const { id, name, args } = JSON.parse(raw);
      m.sent.push(name);
      const err = error => ws.send(JSON.stringify({ type: "rsp", id, ok: false, error }));
      if (name === "get_unsaved" && !m.data) return err("unknown command: get_unsaved");
      if (/^(save_project|commit_working_copy)$/.test(name)) { if (m.fail) return err(m.fail); m.data = state([], m.data.lost_values); }
      if (name === "accept_lost_values") m.data = { ...m.data, lost: 0, lost_values: [] };
      const reply = { get_asset: asset(args, dashboard), get_unsaved: m.data, accept_lost_values: m.data, get_health: { state: "running", components: [] },
        get_mode: { mode: production ? "production" : "dev", locked: false, bundle: null, license: null, refused: {} } }[name] || {};
      ws.send(JSON.stringify({ type: "rsp", id, ok: true, data: reply }));
    });
  });
  return m;
}
const chip = p => p.locator("#unsaved"), panel = p => p.locator("#unsaved-panel"), bar = p => p.locator("#lost");

test("appears with the event, shows old and new, saves with the backend's command", async ({ page }) => {
  const m = await mock(page, state());
  await page.goto(site.url + "/?lang=en&role=control");
  await expect(page.locator("#seat")).toBeVisible();
  await expect(chip(page)).toBeHidden();
  m.data = state([...one, param], [], { save_command: "commit_working_copy", working_copy: true }); m.push("unsaved_changed", m.data);
  await expect(chip(page)).toHaveText("2 unsaved");
  await chip(page).click();
  await expect(panel(page)).toContainText("threshold120 → 135");
  await expect(panel(page)).toContainText("min_area");
  expect(m.sent.filter(n => /^(save|commit)_/.test(n))).toEqual([]);      // never by itself
  await panel(page).getByRole("button", { name: "Save" }).click();
  await expect(chip(page)).toHaveText("Saved");
  await expect(panel(page)).toBeHidden();
  expect(m.sent.filter(n => /^(save|commit)_/.test(n))).toEqual(["commit_working_copy"]);
  await expect(chip(page)).toBeHidden({ timeout: 8000 });
});

test("a failed save says why and stays unsaved", async ({ page }) => {
  await mock(page, state(one), { fail: failed });
  await page.goto(site.url + "/?lang=en&role=control");
  await chip(page).click();
  await panel(page).getByRole("button", { name: "Save" }).click();
  await expect(panel(page).getByRole("alert")).toContainText("Not saved: nothing was saved: 'plc'");
  await expect(chip(page)).toHaveText("1 unsaved");
});

test("an observer sees it and cannot save; a lost value stays until it was seen", async ({ page }) => {
  const m = await mock(page, state(one, [lost("top_blobs", [{ key: "hi", was: 21, now: 9 }])]), { role: "observer" });
  await page.goto(site.url + "/?lang=en");
  await expect(bar(page)).toContainText("hi21 → 9");
  await chip(page).click();
  await expect(panel(page).getByRole("button", { name: "Save" })).toBeDisabled();
  await expect(panel(page)).toContainText("Take control to save.");
  await expect(bar(page)).not.toContainText("hi21");          // one list at a time
  await expect(bar(page).getByRole("button", { name: "OK, seen" })).toBeHidden();
  m.push("control_changed", { controller: 2, previous: 1 });
  await expect(panel(page).getByRole("button", { name: "Save" })).toBeEnabled();
  await bar(page).getByRole("button", { name: "OK, seen" }).click();
  await expect(bar(page)).toBeHidden();
  expect(m.sent).toContain("accept_lost_values");
});

test("an older backend shows nothing; a lost connection clears it", async ({ page }) => {
  const m = await mock(page, null);
  await page.goto(site.url + "/?lang=en&role=control");
  await expect(page.locator("#seat")).toBeVisible();
  await expect(chip(page)).toBeHidden();
  m.data = state(one); m.push("unsaved_changed", m.data);
  await expect(chip(page)).toBeVisible();
  m.data = null; m.drop();
  await expect(chip(page)).toBeHidden();
});

const L3 = [lost("top_blobs", [{ key: "threshold", was: 135, now: 120 }]), lost("min_area", [{ key: "value", was: 55, now: 40 }], { kind: "param", target: "$param:min_area" }),
  lost("side_camera_calibration_left", [{ key: "camera.exposure_us", was: 1200, now: 800 }, { key: "camera.gain", was: 2.5 }], { more: 2 })];
const SCENES = {
  empty: { data: state() }, one: { data: state(one), open: true }, many: { data: state(many), open: true }, closed: { data: state(many) },
  failed: { data: state(many.slice(0, 4)), open: true, fail: failed }, observer: { data: state(one), open: true, role: "observer" },
  lost: { data: state([], L3) }, "lost-and-unsaved": { data: state(one, L3.slice(0, 1)), open: true }, saved: { data: state(one), open: true, save: true },
};
for (const [name, s] of Object.entries(SCENES))
  for (const [theme, lang] of [["dark", "zh-TW"], ["light", "en"], ["hc", "en"]])
    for (const [w, h] of [[1280, 720], [390, 800]])
      test(`shot ${name} ${theme} ${w}`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        await mock(page, s.data, s);
        await page.goto(`${site.url}/?lang=${lang}&theme=${theme}${s.role === "observer" ? "" : "&role=control"}`);
        await expect(page.locator("#mode")).toBeVisible();
        if (s.data.count) await expect(chip(page)).toBeVisible();
        if (s.data.lost) await expect(bar(page)).toBeVisible();
        if (s.open) await chip(page).click();
        if (s.fail || s.save) await panel(page).locator(".save").click();
        if (s.fail) await expect(panel(page).getByRole("alert")).toBeVisible();
        if (s.save) await expect(panel(page)).toBeHidden();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        if (s.open && !s.save) {
          const box = await panel(page).locator(".save").boundingBox();
          expect(box.y + box.height).toBeLessThanOrEqual(h);
        }
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}-${w}.png`) });
      });
