// HMI production mode chip (get_mode, mode_changed) against a mocked WS. Writes screenshots
// (states x themes x widths) to XI_SHOT_DIR (default: <repo>/.fl_progress/screens/hmi-mode).
import { test, expect } from "@playwright/test";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { serveStatic, asset, REPO } from "./_serve.mjs";

const SHOTS = process.env.XI_SHOT_DIR || join(REPO, ".fl_progress", "screens", "hmi-mode");
mkdirSync(SHOTS, { recursive: true });
const dashboard = { title: "mode test", layout: { dir: "row", children: [{ card: { type: "verdict" } }, { card: { type: "yield" } }] } };
const bundle = { id: "0123456789abcdef0123", name: "Line 1", created: "2026-12-16", ok: true, errors: [], tuned: ["project/instances/det/instance.json"] };
const STATES = {
  dev: { mode: "dev", locked: false, bundle: null, license: null, refused: {} },
  production: { mode: "production", locked: true, bundle, license: { state: "ok", detail: "" }, refused: {} },
  damaged: { mode: "production", locked: true, bundle: { ...bundle, ok: false, errors: ["project/script.dll was changed"] }, license: null, refused: {} },
  license: { mode: "production", locked: true, bundle, license: { state: "refused", detail: "expired on 2026-12-01" }, refused: {} },
};
let site;
test.beforeAll(async () => { site = await serveStatic(join(REPO, "hmi")); });
test.afterAll(async () => site.close());

async function mock(page, mode) {
  const m = { mode };
  await page.routeWebSocket("**/ws**", ws => {
    m.push = (name, data) => ws.send(JSON.stringify({ type: "event", name, data }));
    ws.send(JSON.stringify({ type: "event", name: "hello", data: { version: "t", commit: "t", abi: 2, conn: 2, role: "observer", controller: 1 } }));
    ws.onMessage(raw => {
      const { id, name, args } = JSON.parse(raw);
      const held = m.mode?.license?.state === "refused";
      if (name === "get_mode" && !m.mode) return ws.send(JSON.stringify({ type: "rsp", id, ok: false, error: "unknown command: get_mode" }));
      const data = { get_asset: asset(args, dashboard), get_mode: m.mode, get_health: { state: held ? "project_loaded" : "running",
        components: held ? [{ kind: "host", name: "license", health: "failed", reason_code: "license_refused" }] : [] } }[name] || {};
      ws.send(JSON.stringify({ type: "rsp", id, ok: true, data }));
    });
  });
  return m;
}
const chip = page => page.locator("#mode");

test("the chip follows mode_changed and the licence", async ({ page }) => {
  const m = await mock(page, STATES.dev);
  await page.goto(site.url + "/?lang=en");
  await expect(chip(page)).toHaveText("Dev mode");
  m.mode = STATES.production; m.push("mode_changed", { mode: "production" });
  await expect(chip(page)).toHaveText("Production");
  await expect(chip(page)).toHaveAttribute("title", /Line 1 0123456789ab[\s\S]*Changed since the export: project\/instances\/det/);
  m.mode = STATES.license; m.push("health_changed", { state: "project_loaded", component: { kind: "host", name: "license", health: "failed", reason_code: "license_refused" } });
  await expect(chip(page)).toHaveText("No licence");
  await expect(chip(page)).toHaveAttribute("title", /expired on/);
});

test("an older backend shows no chip", async ({ page }) => {
  await mock(page, null);
  await page.goto(site.url + "/?lang=en");
  await expect(page.locator("#seat")).toBeVisible();
  await expect(chip(page)).toBeHidden();
});

for (const [state, mode] of Object.entries(STATES))
  for (const [theme, lang] of [["dark", "zh-TW"], ["light", "en"], ["hc", "en"]])
    for (const [w, h] of [[1280, 720], [390, 800]])
      test(`shot ${state} ${theme} ${w}`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        await mock(page, mode);
        await page.goto(`${site.url}/?lang=${lang}&theme=${theme}`);
        await expect(chip(page)).toBeVisible();
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(wide).toBeLessThanOrEqual(0);
        await page.screenshot({ path: join(SHOTS, `${state}-${theme}-${w}.png`) });
      });
