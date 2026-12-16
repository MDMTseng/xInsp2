// The HMI's health pill: an operator sees which source is off, silent or not there, and which
// output does not take its packs; the verdict and yield cards say it of the runs. Mocked WS.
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
  undelivered: { state: "degraded", components: [source(), { kind: "instance", name: "plc0", health: "degraded", reason_code: "undelivered" }] },
  undelivered_long: { state: "degraded", components: [source(), { kind: "instance", name: "plc_station_07_reject_gate", health: "degraded", reason_code: "undelivered" }] },
};
const RUNS = {
  undelivered: [{ run_id: 1, code: 1 }, { run_id: 2, code: 1, msg: "12 parts", undelivered: ["plc0"] }],
  undelivered_long: [{ run_id: 1, code: -1, undelivered: ["plc0"] },
                     { run_id: 2, code: -3, msg: "scratch on the left edge", undelivered: ["plc_station_07_reject_gate", "database_writer", "line_marker"] }],
};
let site;
test.beforeAll(async () => { site = await serveStatic(join(REPO, "hmi")); });
test.afterAll(async () => site.close());

async function mock(page, health) {
  const m = {};
  await page.routeWebSocket("**/ws**", ws => {
    m.push = (data, name = "health_changed") => ws.send(JSON.stringify({ type: "event", name, data }));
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

test("a run whose pack an output did not take says so beside its verdict", async ({ page }) => {
  const m = await mock(page, STATES.ok);
  await page.goto(site.url + "/?lang=en");
  await expect(pill(page)).toHaveText("● health: running");
  const verdict = page.locator("xi-card-verdict .undelivered"), yields = page.locator("xi-card-yield .undelivered");
  m.push({ run_id: 1, code: 1 }, "run_result");
  await expect(page.locator("xi-card-yield .body")).toContainText("OK 1 / NG 0");
  await expect(verdict).toBeHidden();
  await expect(yields).toBeHidden();
  m.push({ run_id: 2, code: 1, undelivered: ["plc0", "db"] }, "run_result");
  m.push({ state: "degraded", component: STATES.undelivered.components[1] });
  await expect(verdict).toHaveText("Not delivered: plc0, db");
  await expect(yields).toHaveText("1 not delivered");
  await expect(page.locator("xi-card-yield .body")).toContainText("OK 2 / NG 0");        // the verdict stands
  await expect(pill(page)).toHaveText('● health: degraded — instance "plc0": degraded (undelivered)');
  m.push({ run_id: 3, code: 1 }, "run_result");
  m.push({ state: "running", component: { kind: "instance", name: "plc0", health: "ok", reason_code: "" } });
  await expect(verdict).toBeHidden();
  await expect(yields).toHaveText("1 not delivered");
  await expect(pill(page)).toHaveText("● health: running");
  await page.locator("#grid").evaluate(g => g.dispatchEvent(new CustomEvent("xi-nonlive", { detail: 2 })));   // it was a trial
  await expect(yields).toBeHidden();
});

for (const [name, health] of Object.entries(STATES))
  for (const theme of ["dark", "light", "hc"])
    for (const [w, h] of [[1280, 720], [390, 800]])
      test(`shot ${name} ${theme} ${w}`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        const m = await mock(page, health);
        await page.goto(`${site.url}/?lang=${name === "undelivered" ? "zh-TW" : "en"}&theme=${theme}`);
        await expect(pill(page)).toBeVisible();
        await expect(page.locator("xi-card-yield .body")).toContainText("OK 0");
        for (const r of RUNS[name] || []) m.push(r, "run_result");
        if (RUNS[name]) await expect(page.locator("xi-card-verdict .undelivered")).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}-${w}.png`) });
      });
