// The HMI's health pill: an operator sees which source is off, silent or not there. Mocked WS.
// Screenshots go to XI_SHOT_DIR (default: <repo>/.fl_progress/screens/hmi-health).
import { test, expect } from "@playwright/test";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { serveStatic, asset, REPO } from "./_serve.mjs";

const SHOTS = process.env.XI_SHOT_DIR || join(REPO, ".fl_progress", "screens", "hmi-health");
mkdirSync(SHOTS, { recursive: true });
const dashboard = { title: "health test", layout: { dir: "row", children: [{ card: { type: "verdict" } }, { card: { type: "yield" } }] } };
const source = (o) => ({ kind: "source", name: "cam", health: "ok", reason_code: "", on: true, expected: true, max_gap_ms: 1000, ...o });
const STATES = {
  off: { state: "running", components: [source({ on: false, expected: false })] },
  silent: { state: "degraded", components: [source({ health: "degraded", reason_code: "source_silent" })] },
  not_there: { state: "degraded", components: [{ kind: "instance", name: "cam", health: "failed", reason_code: "load_failed" }] },
  no_script: { state: "project_loaded", components: [{ kind: "script", name: "inspect.cpp", health: "failed", reason_code: "compile_error" }, source({ on: false })] },
  ok: { state: "running", components: [source()] },
};
let site;
test.beforeAll(async () => { site = await serveStatic(join(REPO, "hmi")); });
test.afterAll(async () => site.close());

async function mock(page, health) {
  const m = {};
  await page.routeWebSocket("**/ws**", ws => {
    m.push = (data) => ws.send(JSON.stringify({ type: "event", name: "health_changed", data }));
    ws.send(JSON.stringify({ type: "event", name: "hello", data: { version: "t", commit: "t", abi: 2, conn: 2, role: "observer", controller: 1 } }));
    ws.onMessage(raw => {
      const { id, name, args } = JSON.parse(raw);
      const data = { get_asset: asset(args, dashboard), get_health: health }[name] || {};
      ws.send(JSON.stringify({ type: "rsp", id, ok: true, data }));
    });
  });
  return m;
}
const pill = page => page.locator("#health");

test("the pill follows a source through off, silent and back", async ({ page }) => {
  const m = await mock(page, STATES.off);
  await page.goto(site.url + "/?lang=en");
  await expect(pill(page)).toHaveText("● health: running — off: cam");
  m.push({ state: "degraded", component: source({ on: false, health: "degraded", reason_code: "source_off" }) });
  await expect(pill(page)).toHaveText('● health: degraded — source "cam": degraded (source_off)');
  m.push({ state: "running", component: source() });
  await expect(pill(page)).toHaveText("● health: running");
});

for (const [name, health] of Object.entries(STATES))
  for (const theme of ["dark", "light", "hc"])
    for (const [w, h] of [[1280, 720], [390, 800]])
      test(`shot ${name} ${theme} ${w}`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        await mock(page, health);
        await page.goto(`${site.url}/?lang=en&theme=${theme}`);
        await expect(pill(page)).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}-${w}.png`) });
      });
