// hmi-plets.spec.mjs — the HMI loads a package's plet through a live backend: shown, used,
// replaced when the package is updated, and the reason when its file is gone.
// PLETS_SCREENS=<dir> also saves a PNG per state × theme × width.
import { test, expect } from "@playwright/test";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { serveStatic, startBackend, REPO } from "./_serve.mjs";

const SHOTS = process.env.PLETS_SCREENS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const root = mkdtempSync(join(tmpdir(), "xi-hmi-plets-"));
const project = join(root, "line1"), plet = join(project, "packages/example_pkg/plets/min_size");
const artifact = join(plet, "dist/min_size.mjs");
const json = (file, value) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(value)); };

let site, backend;
test.beforeAll(async () => {
  cpSync(join(REPO, "toolbox/_packages/example_pkg"), join(project, "packages/example_pkg"), { recursive: true, filter: (f) => !/[\\/]build$/.test(f) });
  json(join(project, "project.json"), { name: "line1", plugin_dirs: ["./packages"], instances: [{ name: "size", plugin: "package_probe" }] });
  json(join(project, "instances/size/instance.json"), { plugin: "package_probe", config: { min_width: 1280, min_height: 960 } });
  json(join(project, "assets/dashboard.json"), { title: "Line 1", contributions: [],
    layout: { card: { type: "settings", bind: { instance: "size" }, config: { title: "Frame size" } } } });
  site = await serveStatic(join(REPO, "hmi"));
  backend = await startBackend({ project });
});
test.afterAll(async () => {
  await site?.close();
  if (backend) await new Promise((done) => { backend.proc.once("exit", done); backend.stop(); });
  rmSync(root, { recursive: true, force: true, maxRetries: 5 });
});

test("a package's plet in the HMI: shown, used, updated, gone", async ({ page }) => {
  test.setTimeout(240_000);
  const errors = [], fetched = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("websocket", (ws) => ws.on("framesent", ({ payload }) => {
    const m = JSON.parse(payload);
    if (m.name === "get_asset" && /\.mjs$/.test(m.args.name) && m.args.length !== 0) fetched.push(m.args.sha256);
  }));
  const open = (query) => page.goto(`${site.url}/?lang=en&ws=ws://127.0.0.1:${backend.port}/&${query}`);
  const card = page.locator("xi-card-settings"), width = card.getByLabel("Minimum width (px)"), notice = card.locator(".xi-plet-notice");
  const shots = async (state, query, ready) => {
    if (!SHOTS) return;
    for (const theme of ["light", "dark", "hc"]) for (const [size, w] of [["wide", 1000], ["narrow", 390]]) {
      await page.setViewportSize({ width: w, height: 560 });
      await open(`theme=${theme}&${query}`);
      await ready();
      await page.screenshot({ path: join(SHOTS, `hmi_${state}_${theme}_${size}.png`) });
    }
    await page.setViewportSize({ width: 1000, height: 560 });
  };

  await open("role=control");
  await expect(width).toHaveValue("1280", { timeout: 180_000 });   // the plugin is compiled first
  await expect(notice).toHaveCount(0);
  await width.fill("1600");
  await width.press("Tab");
  await page.reload();
  await expect(width).toHaveValue("1600");
  await shots("package", "role=control", () => expect(width).toHaveValue("1600"));
  await shots("observer", "", () => expect(card).toContainText("View only"));

  // The package is updated. Any `instances` message (here: somebody opens another page, whose
  // card asks for the list) makes the open card look; the plet is drawn again, without a reload.
  await open("role=control");
  await expect(width).toBeVisible();
  const before = fetched.length;
  const other = await page.context().newPage();
  const look = async () => { await other.goto(`${site.url}/?lang=en&ws=ws://127.0.0.1:${backend.port}/`); await expect(other.locator("xi-card-settings svg")).toBeVisible(); };
  await width.evaluate((el) => { el.dataset.same = "1"; });
  await look();
  await page.waitForTimeout(800);
  await expect(width).toHaveAttribute("data-same", "1");
  expect(fetched.length, "nothing changed: not fetched or drawn again").toBe(before);
  const manifest = JSON.parse(readFileSync(join(plet, "pluginlet.json")));
  json(join(plet, "pluginlet.json"), { ...manifest, version: "1.1.0" });
  writeFileSync(artifact, readFileSync(artifact, "utf8").replaceAll("Minimum width (px)", "Smallest width (px)"));
  await look();
  await expect(card.getByLabel("Smallest width (px)")).toHaveValue("1600");
  await expect(width).toHaveCount(0);
  expect(new Set(fetched).size, "one fetch per content").toBe(2);
  await other.close();
  await shots("updated", "role=control", () => expect(card.getByLabel("Smallest width (px)")).toBeVisible());

  rmSync(artifact);
  await open("role=control");
  await expect(notice).toContainText("min_size 1.1.0 (package example_pkg): file 'plets/min_size/dist/min_size.mjs' of package 'example_pkg' does not exist.");
  await expect(card.locator("xi-number")).toHaveCount(2);   // the automatic panel
  await shots("missing", "role=control", () => expect(notice).toBeVisible());

  // The connection breaks while the artifact is on its way; with the next one it is there.
  writeFileSync(artifact, readFileSync(join(REPO, "toolbox/_packages/example_pkg/plets/min_size/dist/min_size.mjs")));
  let refuse = true;
  await page.routeWebSocket(/127\.0\.0\.1/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((raw) => {
      const m = JSON.parse(raw);
      if (refuse && m.name === "get_asset" && m.args.sha256) ws.send(JSON.stringify({ type: "rsp", id: m.id, ok: false, error: "get_asset: cannot read the blob" }));
      else server.send(raw);
    });
  });
  await open("role=control");
  await expect(notice).toContainText("min_size 1.1.0 (package example_pkg) failed: get_asset: cannot read the blob.");
  await expect(card.locator("xi-number")).toHaveCount(2);
  refuse = false;
  await page.reload();
  await expect(width).toHaveValue("1600");
  expect(errors).toEqual([]);
});
