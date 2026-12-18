// overlay.spec.mjs — the overlay plet (xi.overlay/1) drawn by the HMI image card
// over a REAL blob_analysis live-view frame (fixture captured by overlay_plet_test),
// in a real browser canvas: light/dark × narrow/wide, NG-only, labels off, pick.
// OVERLAY_SCREENS=<dir> also saves a PNG per state for visual review.
import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { serveStatic, REPO } from "./_serve.mjs";

let site;
test.beforeAll(async () => { site = await serveStatic(REPO); });
test.afterAll(async () => site.close());

const SHOTS = process.env.OVERLAY_SCREENS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

async function open(page, width, query) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${site.url}/ui-components/demo/overlay.html?${query}`);
  const layer = page.locator("xi-overlay-layer");
  await expect(layer).toHaveCount(1);
  await expect(layer).toHaveAttribute("data-drawn", /\d+/);
  // let the ResizeObserver-driven repaint settle
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(errors).toEqual([]);
  return layer;
}

// Count opaque overlay pixels of a colour family on the layer canvas.
const inked = (layer) => layer.evaluate((el) => {
  const c = el.canvas, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++;
  return n;
});

const STATES = [
  ["light-wide", 1100, "theme=light&legend=1"],
  ["dark-wide", 1100, "theme=dark&legend=1"],
  ["light-narrow", 360, "theme=light&legend=1"],
  ["dark-narrow", 360, "theme=dark&legend=1"],
  ["ng-mixed-dark", 1100, "theme=dark&legend=1&ng=1"],
  ["ng-only-light", 1100, "theme=light&legend=1&ng=1&ngOnly=1"],
  ["labels-off-dark", 1100, "theme=dark&legend=1&labels=off"],
];

for (const [name, width, query] of STATES) {
  test(`overlay ${name}`, async ({ page }) => {
    const layer = await open(page, width, query);
    const drawn = Number(await layer.getAttribute("data-drawn"));
    if (query.includes("ngOnly")) expect(drawn).toBeGreaterThan(0), expect(drawn).toBeLessThan(14);
    else expect(drawn).toBe(14);                       // 7 blobs × (bbox + centroid)
    expect(await inked(layer)).toBeGreaterThan(500);
    const box = await layer.boundingBox();
    expect(box.width).toBeLessThanOrEqual(width);       // no horizontal overflow
    const legend = page.locator("xi-overlay-legend button");
    await expect(legend.first()).toBeVisible();
    // the legend lives above the image: it never overlaps the overlay canvas
    const lb = await page.locator("xi-overlay-legend").boundingBox();
    expect(lb.y + lb.height).toBeLessThanOrEqual(box.y + 0.5);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
  });
}

// A failed run: no shapes, one meta.reason line inside the image box.
const FAILED = [
  ["reason-ng-light-wide", 1100, "theme=light&legend=1&fail=ng"],
  ["reason-ng-dark-wide", 1100, "theme=dark&legend=1&fail=ng"],
  ["reason-na-light-narrow", 360, "theme=light&legend=1&fail=na"],
  ["reason-na-dark-narrow", 360, "theme=dark&legend=1&fail=na"],
  ["reason-na-dark-wide", 1100, "theme=dark&legend=1&fail=na"],
  ["noimg-ng-light-wide", 1100, "theme=light&legend=1&fail=ng&noimg=1"],
  ["noimg-na-dark-narrow", 360, "theme=dark&legend=1&fail=na&noimg=1"],
];
// points with a marker size: ring r=6 on every box corner (lens_calib-style).
for (const [name, width, query] of [["corners-r6-light", 1100, "theme=light&legend=1&corners=6"],
                                    ["corners-r6-dark", 1100, "theme=dark&legend=1&corners=6"],
                                    ["corners-r6-dark-narrow", 360, "theme=dark&legend=1&corners=6"]]) {
  test(`overlay ${name}`, async ({ page }) => {
    const layer = await open(page, width, query);
    expect(Number(await layer.getAttribute("data-drawn"))).toBe(15);   // 14 + the points prim
    const rings = await layer.evaluate((el) => el.describe().roles.find((r) => r.id === "corner")?.count);
    expect(rings).toBe(1);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
  });
}

// The live-view widget itself (not the HMI card): an image-less fault frame
// clears the earlier pixels and the overlay layer shows the reason.
for (const [name, width, query] of [["lv-noimg-na-light", 1100, "theme=light&lv=1&fail=na&noimg=1"],
                                    ["lv-noimg-na-dark", 1100, "theme=dark&lv=1&fail=na&noimg=1"],
                                    ["lv-noimg-na-dark-narrow", 360, "theme=dark&lv=1&fail=na&noimg=1"]]) {
  test(`overlay ${name}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${site.url}/ui-components/demo/overlay.html?${query}`);
    await page.waitForFunction(() => window.__ready === true);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(errors).toEqual([]);
    const lv = page.locator(".lv");
    await expect(lv).toHaveAttribute("data-no-image", "");
    const ink = await lv.evaluate((el) => {
      const c = el.querySelector(":scope > canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
      return n;
    });
    expect(ink).toBe(0);                                  // no earlier pixels
    const why = page.locator("xi-overlay-layer").locator(".reason");
    await expect(why).toBeVisible();
    await expect(why.locator("b")).toHaveText("NA");
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
  });
}

for (const [name, width, query] of FAILED) {
  test(`overlay ${name}`, async ({ page }) => {
    const layer = await open(page, width, query);
    expect(Number(await layer.getAttribute("data-drawn"))).toBe(0);
    const why = layer.locator(".reason");
    await expect(why).toBeVisible();
    await expect(why.locator("b")).toHaveText(query.includes("fail=ng") ? "NG" : "NA");
    const box = await layer.boundingBox(), r = await why.boundingBox();
    expect(r.height).toBeLessThan(30);                       // one line
    expect(r.x).toBeGreaterThanOrEqual(box.x);
    expect(r.x + r.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
    expect(r.y + r.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
    expect(await why.getAttribute("title")).toBeTruthy();
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
  });
}

test("legend toggles and click-to-pick", async ({ page }) => {
  const layer = await open(page, 1100, "theme=light&legend=1&interactive=1");
  await page.locator("xi-overlay-legend button", { hasText: "Labels" }).click();
  await expect(page.locator("xi-overlay-legend button", { hasText: "Labels" })).toHaveAttribute("aria-pressed", "false");
  // blob 0 = the 120×70 box at (40,40) in a 640×480 frame: click its centre.
  const box = await layer.boundingBox();
  const s = box.width / 640;
  await page.mouse.click(box.x + 100 * s, box.y + 75 * s);
  await expect(page.locator("#pick")).toHaveText("picked object #0");
  expect(await layer.evaluate((el) => el.options.highlight)).toBe("0");
  if (SHOTS) await page.screenshot({ path: join(SHOTS, "picked-light.png"), fullPage: true });
});
