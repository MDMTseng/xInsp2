// dashboard.spec.mjs — an EXTERNAL webapp imports the whole HMI dashboard
// (mountDashboard) from the library and renders it live (task #81). This is the
// concrete answer to "can an external app import the HMI + layout?". Serves
// ui-components/ + a backend on the demo project (autostream).
import { test, expect } from "@playwright/test";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic, startBackend, REPO } from "./_serve.mjs";

const UI = resolve(dirname(fileURLToPath(import.meta.url)), "..");

let backend, site;
test.beforeAll(async () => {
  backend = await startBackend({ project: join(REPO, "hmi", "demo"), fps: 6 });
  site = await serveStatic(UI);
});
test.afterAll(async () => { backend?.stop(); await site?.close(); });

test("external page: import mountDashboard → live HMI dashboard", async ({ page }) => {
  await page.goto(`${site.url}/demo/dashboard.html?ws=ws://127.0.0.1:${backend.port}/`);

  await expect(page.locator("#status")).toHaveText("connected", { timeout: 25_000 });

  // The dashboard rendered HMI cards (value/image cards are gone since v9; the
  // page uses verdict + steps)…
  await expect(page.locator("#dash xi-card-verdict")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("#dash xi-card-steps xi-step-map")).toHaveCount(1, { timeout: 15_000 });

  // …and live data flows: a verdict from the event stream, and step nodes from
  // the expose xi.steps channel the steps card subscribed through the shared client.
  const verdict = page.locator("#dash xi-card-verdict").first().locator(".body");
  await expect.poll(async () => (await verdict.innerText()).toUpperCase(), { timeout: 25_000, intervals: [500] })
    .toMatch(/\bOK\b|\bNG\b/);
  await expect(page.locator("#dash xi-step-map .node.ok").first()).toBeVisible({ timeout: 25_000 });
});
