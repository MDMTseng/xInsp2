// HMI seat indicator (multi-client backend seats): chip + "Take control" + control_changed,
// against a mocked WS. Also writes screenshots (light/dark x desktop/narrow x observer/control)
// for visual review to XI_SHOT_DIR (default: <repo>/.fl_progress/screens/hmi-seat).
import { test, expect } from "@playwright/test";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { serveStatic, asset, REPO } from "./_serve.mjs";

const SHOTS = process.env.XI_SHOT_DIR || join(REPO, ".fl_progress", "screens", "hmi-seat");
mkdirSync(SHOTS, { recursive: true });
const dashboard = { title: "seat test", layout: { dir: "row", children: [{ card: { type: "verdict" } }, { card: { type: "yield" } }] } };
let site;
test.beforeAll(async () => { site = await serveStatic(join(REPO, "hmi")); });
test.afterAll(async () => site.close());

// Mock backend: greets with `hello`, records claim_control calls, lets the test push events.
async function mock(page, hello) {
  const claims = []; let socket;
  await page.routeWebSocket("**/ws**", ws => {
    socket = ws;
    ws.send(JSON.stringify({ type: "event", name: "hello", data: { version: "t", commit: "t", abi: 2, ...hello } }));
    ws.onMessage(raw => {
      const { id, name, args } = JSON.parse(raw);
      if (name === "claim_control") claims.push(args);
      const data = { get_asset: asset(args, dashboard), get_health: { state: "running" },
                     claim_control: { conn: hello.conn, role: "control", previous: hello.controller } }[name] || {};
      ws.send(JSON.stringify({ type: "rsp", id, ok: true, data }));
    });
  });
  return { claims, push: (name, data) => socket.send(JSON.stringify({ type: "event", name, data })) };
}
const chip = page => page.locator("#seat"), take = page => page.locator("#seat-take");

for (const lang of ["en", "zh-TW"]) test("observer chip, confirm + force claim, control_changed both ways " + lang, async ({ page }) => {
  const m = await mock(page, { conn: 2, role: "observer", controller: 1 });
  const dialogs = [];
  page.on("dialog", d => { dialogs.push(d.message()); d.accept(); });
  await page.goto(site.url + "/?lang=" + lang);
  const words = lang === "en" ? ["Observer", "Take control", "Control"] : ["觀察", "取得控制", "控制"];
  await expect(chip(page)).toHaveText(words[0]);
  await expect(take(page)).toHaveText(words[1]);
  await expect(page.locator(":root")).toHaveAttribute("data-seat", "observer");
  // Someone else holds the seat -> a confirmation, then a FORCED claim.
  await take(page).click();
  await expect.poll(() => m.claims.length).toBe(1);
  expect(dialogs).toHaveLength(1);
  expect(m.claims[0]).toEqual({ force: true });
  // The backend announces the handover: chip flips, button disappears, writes enabled.
  m.push("control_changed", { controller: 2, previous: 1 });
  await expect(chip(page)).toHaveText(words[2]);
  await expect(take(page)).toBeHidden();
  await expect(page.locator(":root")).toHaveAttribute("data-seat", "control");
  // Forced away again -> back to observer; the seat then frees -> plain claim, no dialog.
  m.push("control_changed", { controller: 9, previous: 2 });
  await expect(chip(page)).toHaveText(words[0]);
  m.push("control_changed", { controller: 0, previous: 9 });
  await take(page).click();
  await expect.poll(() => m.claims.length).toBe(2);
  expect(m.claims[1]).toEqual({});
  expect(dialogs).toHaveLength(1);
});

test("a declined confirmation sends nothing", async ({ page }) => {
  const m = await mock(page, { conn: 2, role: "observer", controller: 1 });
  page.on("dialog", d => d.dismiss());
  await page.goto(site.url + "/?lang=en");
  await take(page).click();
  await page.waitForTimeout(300);
  expect(m.claims).toHaveLength(0);
});

test("write controls are inert with a tooltip while observing, restored on control", async ({ page }) => {
  const m = await mock(page, { conn: 2, role: "observer", controller: 1 });
  await page.goto(site.url + "/?lang=en");
  await expect(chip(page)).toHaveText("Observer");
  await expect(page).toHaveTitle("seat test");   // the dashboard is there: it replaces the grid
  await page.evaluate(() => {
    const s = document.createElement("xi-slider"); s.id = "probe"; s.title = "gain";
    document.getElementById("grid").appendChild(s); window.__clicks = 0;
    s.addEventListener("click", () => window.__clicks++);
  });
  await expect(page.locator("#probe")).toHaveAttribute("title", /read-only/);
  await page.locator("#probe").dispatchEvent("click");
  expect(await page.evaluate(() => window.__clicks)).toBe(0);
  m.push("control_changed", { controller: 2, previous: 1 });
  await expect(page.locator("#probe")).toHaveAttribute("title", "gain");
  await page.locator("#probe").dispatchEvent("click");
  expect(await page.evaluate(() => window.__clicks)).toBe(1);
});

test("controller at hello: green chip, no button; no seat info (old backend): nothing shown", async ({ page }) => {
  await mock(page, { conn: 1, role: "control", controller: 1 });
  await page.goto(site.url + "/?lang=en");
  await expect(chip(page)).toHaveText("Control");
  await expect(take(page)).toBeHidden();
  const old = await page.context().newPage();
  await old.routeWebSocket("**/ws**", ws => ws.onMessage(raw => {
    const { id, name } = JSON.parse(raw);
    ws.send(JSON.stringify({ type: "rsp", id, ok: true, data: name === "get_dashboard" ? { found: true, dashboard } : {} }));
  }));
  await old.goto(site.url + "/?lang=en");
  await old.waitForTimeout(500);
  await expect(old.locator("#seat")).toBeHidden();
});

// ---- screenshots for visual review ----
for (const theme of ["light", "dark"]) for (const [vp, size] of [["desktop", { width: 1280, height: 720 }], ["narrow", { width: 390, height: 780 }]])
  for (const state of ["observer", "observer-free", "control"]) test(`shot ${theme} ${vp} ${state}`, async ({ page }) => {
    await page.setViewportSize(size);
    const hello = state === "control" ? { conn: 1, role: "control", controller: 1 }
      : { conn: 2, role: "observer", controller: state === "observer" ? 1 : 0 };
    await mock(page, hello);
    await page.goto(site.url + `/?lang=zh-TW&theme=${theme}`);
    await expect(chip(page)).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(SHOTS, `${vp}-${theme}-${state}.png`) });
    if (vp === "desktop" && state === "observer") {
      const en = await page.context().newPage(); await en.setViewportSize(size);
      await mock(en, hello); await en.goto(site.url + `/?lang=en&theme=${theme}`);
      await expect(en.locator("#seat")).toBeVisible(); await en.waitForTimeout(300);
      await en.screenshot({ path: join(SHOTS, `${vp}-${theme}-${state}-en.png`) });
    }
  });
