// plets.spec.mjs — the settings card in a real browser: the example package's plet
// loaded at run time from its file, and every fallback. PLETS_SCREENS=<dir> also saves
// a PNG per state × theme × width.
import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { serveStatic, REPO } from "./_serve.mjs";

let site;
test.beforeAll(async () => { site = await serveStatic(REPO); });
test.afterAll(async () => site.close());

const SHOTS = process.env.PLETS_SCREENS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const STATES = {
  package: async (card) => {
    await expect(card.getByLabel("Minimum width (px)")).toHaveValue("1280");
    await expect(card.locator(".xi-plet-notice")).toHaveCount(0);
  },
  duplicate: async (card) => { await expect(card.getByLabel("Minimum width (px)")).toBeVisible(); },
  api: async (card) => {
    await expect(card.locator(".xi-plet-notice")).toContainText("needs host API ^2.0");
    await expect(card.locator("xi-number")).toHaveCount(2);   // the automatic panel
  },
  throws: async (card) => { await expect(card.locator(".xi-plet-notice")).toContainText("no canvas"); },
  controls: async (card) => {
    await expect(card.locator("xi-slider")).toBeVisible();
    await expect(card.getByLabel("Minimum width (px)")).toBeVisible();
  },
  missing: async (card) => {
    await expect(card.locator(".xi-plet-notice")).toContainText("does not exist");
    await expect(card.locator("xi-number")).toHaveCount(2);
  },
  empty: async (card) => { await expect(card).toContainText("no settings to show"); },
  "package&observer=1": async (card) => {
    await expect(card).toContainText("View only");
    await card.getByLabel("Minimum width (px)").click({ timeout: 300 }).then(() => { throw new Error("editable"); }, () => {});
  },
  "api&refuse=1": async (card) => {
    const input = card.locator("xi-number input").first();
    await input.fill("5");
    await input.press("Tab");
    await expect(card).toContainText("Not saved: another client is in control.");
    await expect(input).toHaveValue("1280");
  },
};

for (const [state, check] of Object.entries(STATES)) {
  test(`plets ${state}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [theme, width] of [["light", 900], ["dark", 900], ["hc", 900], ["light", 360], ["dark", 360], ["hc", 360]]) {
      await page.setViewportSize({ width, height: 460 });
      await page.goto(`${site.url}/ui-components/demo/plets.html?theme=${theme}&state=${state}`);
      const card = page.locator("xi-card-settings");
      await check(card);
      expect(await card.evaluate((el) => { const m = el.shadowRoot.querySelector("main"); return m.scrollWidth - m.clientWidth; })).toBe(0);
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `card_${state.replace(/[^a-z]+/g, "-").replace(/-$/, "")}_${theme}_${width > 600 ? "wide" : "narrow"}.png`) });
    }
    expect(errors).toEqual([]);
  });
}
