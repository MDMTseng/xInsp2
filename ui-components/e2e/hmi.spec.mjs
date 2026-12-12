// hmi.spec.mjs — the HMI in a real browser, talking to a live backend (test 1).
// Serves hmi/ and points it at a backend running the demo project (autostream),
// via the HMI's ?ws= override. Verifies the demo dashboard (hmi/dashboard.json):
// connect; the Overview cards render (verdict / yield / throughput / steps);
// live data flows (the verdict card leaves "—" for OK / NG); the `steps` card's
// <xi-step-map> subscribes the demo's `expose` instance and colours its nodes
// from the live xi.steps trace (green ok, red for the NG step of an out-of-band
// frame, grey for the branch not taken); the card gets real height (the tab
// body keeps its display:flex); a node click emits `xi-step-select`.
// D14: runs once per UI language (?lang=zh-TW | en; HMI_LANG picks one): the
// steps card's run line, pill and status words are in that language, step names
// as written. Shots (HMI_SHOTS_DIR): i18n_hmi_<lang>_<theme>.png, plus the
// live_hmi_<theme>.png set from the zh-TW run. The HMI is dark-only: dark + forced colours.
// Needs backend/build/Release/xinsp-backend.exe and toolbox/expose built.
import { test, expect } from "@playwright/test";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic, startBackend, REPO } from "./_serve.mjs";
import { t } from "../src/step-i18n.mjs";

const LANGS = process.env.HMI_LANG ? [process.env.HMI_LANG] : ["zh-TW", "en"];
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const HMI = resolve(dirname(fileURLToPath(import.meta.url)), "../../hmi");

let backend, site;
test.beforeAll(async () => {
  backend = await startBackend({ project: join(REPO, "hmi", "demo"), fps: 6 });
  site = await serveStatic(HMI);
});
test.afterAll(async () => { backend?.stop(); await site?.close(); });

for (const lang of LANGS)
test(`HMI connects, renders the demo dashboard, streams live verdicts and step status (${lang})`, async ({ page }) => {
  const T = (k, a) => t(lang, k, a);
  await page.goto(`${site.url}/?ws=ws://127.0.0.1:${backend.port}/&lang=${lang}`);

  // Connected (the indicator stops saying "connecting…").
  await expect(page.locator("#conn")).not.toHaveText(/connecting/i, { timeout: 25_000 });

  // The Overview tab's cards render.
  for (const t of ["verdict", "yield", "throughput", "steps"])
    await expect(page.locator(`#grid xi-card-${t}`).first()).toBeVisible({ timeout: 15_000 });

  // Live data: the demo writes an OK / NG verdict every run.
  // (cards render into an open shadow root: read its .body, not the host's innerText)
  const verdict = page.locator("#grid xi-card-verdict").first().locator(".body");
  await expect.poll(async () => (await verdict.innerText()).toUpperCase(), { timeout: 25_000, intervals: [500] })
    .toMatch(/\bOK\b|\bNG\b/);

  // Steps card: one <xi-step-map>, with real height (split body stays flex).
  const map = page.locator("#grid xi-card-steps xi-step-map");
  await expect(map).toHaveCount(1);
  expect((await map.boundingBox())?.height ?? 0).toBeGreaterThan(60);

  // Live trace → nodes (CSS locators pierce the open shadow root).
  const node = (name) => map.locator(".node", { has: page.locator(".nm", { hasText: new RegExp(`^${name}$`) }) });
  await expect(node("report")).toHaveClass(/\bok\b/, { timeout: 25_000 });
  await expect(node("synth")).toHaveClass(/\bok\b/);
  expect(await map.evaluate((el) => el.state)).toBe("live");
  // D14: the card speaks ?lang= (run line, live pill, status words); step names stay as written
  expect(await map.evaluate((el) => el.locale)).toBe(lang);
  const runRe = new RegExp("^" + reEsc(T("hmi.run", { run: "#N#", n: "#N#" })).replace(/#N#/g, "\\d+"));
  await expect(map.locator(".run")).toHaveText(runRe);
  await expect(map.locator(".pill")).toHaveText(T("hmi.pill.live"));
  expect(await node("report").getAttribute("aria-label")).toBe(`report: ${T("hmi.ok")}`);
  // The sine drifts out of band within one period (~8 s at 6 fps): the
  // out-of-band frame's "diagnose" step is red and the skipped "pass" is grey.
  await expect.poll(async () => [await node("diagnose").getAttribute("class"), await node("pass").getAttribute("class")],
    { timeout: 30_000, intervals: [250] }).toEqual([expect.stringMatching(/\bng\b/), expect.stringMatching(/\bnone\b/)]);
  await expect(map.locator("h4")).toHaveCount(0);   // flat: no name-based groups

  // Click → xi-step-select {path, file, line} (the HMI itself does nothing with it).
  const sel = map.evaluate((el) => new Promise((r) =>
    el.addEventListener("xi-step-select", (e) => r(e.detail), { once: true })));
  await node("report").click();
  const d = await sel;
  expect(d.path).toBe("report");
  expect(d.file).toMatch(/inspect\.cpp$/);
  expect(d.line).toBeGreaterThan(0);

  // HMI_SHOTS_DIR: screenshots of the live dashboard (dark / forced colours)
  // once an NG frame is on the steps card — the step map docs' live_hmi_*.png.
  if (process.env.HMI_SHOTS_DIR) {
    await page.setViewportSize({ width: 1440, height: 900 });
    // The HMI is dark-only (no prefers-color-scheme rules): dark + forced colours.
    for (const [name, media] of [["dark", { colorScheme: "dark", forcedColors: "none" }],
                                 ["hc", { colorScheme: "dark", forcedColors: "active" }]]) {
      await page.emulateMedia(media);
      await expect.poll(async () => await node("diagnose").getAttribute("class"), { timeout: 30_000, intervals: [100] })
        .toMatch(/\bng\b/);
      await page.screenshot({ path: join(process.env.HMI_SHOTS_DIR, `i18n_hmi_${lang}_${name}.png`) });
      if (lang === "zh-TW") await page.screenshot({ path: join(process.env.HMI_SHOTS_DIR, `live_hmi_${name}.png`) });
    }
  }
});
