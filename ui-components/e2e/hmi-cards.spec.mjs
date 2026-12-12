import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { serveStatic, startBackend, REPO } from "./_serve.mjs";
import { encodeCanonical } from "../src/canonical-mp.mjs";

const plugin = JSON.parse(readFileSync(join(REPO, "toolbox/blob_analysis/plugin.json")));
const metrics = { name: "gauge", contributes: { cards: [
  { id: "measurements", title: "Measurements", kind: "table", source: { channel: "station" }, contract: "xi.report/1" },
  { id: "unused", title: "Hidden", kind: "value", source: { channel: "hidden" } },
] } };
const leaf = type => ({ card: { type } });
const dashboard = {
  layout: { tabs: [
    { name: "Production", child: { dir: "row", children: ["verdict","yield","throughput"].map(leaf) } },
    { name: "Details", child: { card: { contribution: "gauge/unused" } } },
  ] },
  contributions: ["det/count", "det/frame", "gauge/measurements"]
};
let site;
test.beforeAll(async () => { site = await serveStatic(join(REPO, "hmi")); });
test.afterAll(async () => site.close());

for (const theme of ["light", "dark", "hc"]) test("declared cards and visible subscriptions " + theme, async ({ page }) => {
  const calls = [], errors = [];
  page.on("pageerror", e => errors.push(e.message));
  let socket;
  await page.routeWebSocket("**/ws**", ws => {
    socket = ws;
    ws.onMessage(raw => {
      const { id, name, args } = JSON.parse(raw);
      if (name === "list_instances") ws.send(JSON.stringify({ type: "instances", instances: [
        { name: "det", plugin: plugin.name }, { name: "view", plugin: "expose" }, { name: "gauge", plugin: "gauge" }
      ] }));
      if (name === "exchange_instance") calls.push(args);
      const data = { list_plugins: [plugin, metrics], get_dashboard: { found: true, dashboard }, get_health: { state: "running" } }[name] || {};
      ws.send(JSON.stringify({ type: "rsp", id, ok: true, data }));
    });
  });
  await page.goto(site.url + "/?lang=en&theme=" + theme);
  await expect(page.locator("xi-card-value header").last()).toContainText("Blob count");
  await expect.poll(() => calls.length).toBe(3);
  expect(calls.every(a => a.name === "view" && a.cmd.channels[0] === "station")).toBeTruthy();
  expect(new Set(calls.map(a => a.cmd.session)).size).toBe(1);
  const jpeg = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 480; c.height = 300;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#303a40"; ctx.fillRect(0,0,480,300);
    for (let i = 0; i < 6; i++) {
      const x = 88 + 152 * (i % 3), y = 78 + 144 * Math.floor(i/3);
      const metal = ctx.createLinearGradient(x-40,y-40,x+40,y+40);
      metal.addColorStop(0,"#939da6"); metal.addColorStop(.5,"#f9fafb"); metal.addColorStop(1,"#848e96");
      ctx.fillStyle = metal; ctx.beginPath(); ctx.arc(x,y,51,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = "#141b21"; ctx.beginPath(); ctx.arc(x,y,22,0,Math.PI*2); ctx.fill();
    }
    return c.toDataURL("image/jpeg").split(",")[1];
  });
  const frame = { blob_count: [1, 6], report: [6, { data: {
    Diameter: { value: 8.03, unit: "mm", min: 7.95, max: 8.05 },
    Pitch: { value: 12.1, unit: "mm", min: 12, max: 12.2 },
    Surface: "Smooth"
  } }], frame: [8, { preview: { w:480,h:300,c:3,enc:"jpeg",data:Buffer.from(jpeg,"base64") } }] };
  const send = (seq, frame) => socket.send(Buffer.concat([Buffer.from("XEX1"), encodeCanonical({ v:3, channel:"station",seq,frame })]));
  const result = (run_id, code) => socket.send(JSON.stringify({ type:"event", name:"run_result", data:{ run_id, code } }));
  result(1, -1);
  await expect(page.locator("xi-card-yield .body")).toContainText("NG 1");
  send(1, { $origin: [3, "trial"] });
  await expect(page.locator("xi-card-yield .body")).toContainText("NG 0");
  for (const i of [2,3,4]) {
    result(i, 1);
    await expect(page.locator("xi-card-yield .body")).toContainText("OK " + (i-1));
  }
  send(4, frame);
  await expect(page.locator("xi-card-image canvas")).toBeVisible();
  await expect(page.locator("xi-card-table tbody tr")).toHaveCount(3);
  await expect(page.locator("xi-card-value strong")).toHaveText("6");
  for (const [size,width,height] of [["desktop",1280,800],["narrow",390,844]]) {
    await page.setViewportSize({ width,height });
    expect(await page.locator("#grid").evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
    if (process.env.CARDS_SHOTS_DIR) await page.screenshot({fullPage:true, path:join(process.env.CARDS_SHOTS_DIR,theme+"-"+size+".png")});
  }
  send(5, { ...frame, w:[1,960], h:[1,600], scale:[2,1], crop:[6,{ x:120,y:80,w:480,h:300 }] });
  await expect.poll(() => page.locator("xi-card-image canvas").evaluate(c => c.style.left)).toBe("12.5%");
  await expect(page.locator("xi-card-throughput .body")).toContainText("3 in 60s");
  await page.getByText("Details",{ exact:true }).click();
  await expect.poll(() => calls.at(-1).cmd.channels[0]).toBe("hidden");
  await page.getByText("Production",{ exact:true }).click();
  await expect.poll(() => calls.at(-1).cmd.command).toBe("unsubscribe");
  expect(errors).toEqual([]);
});

test("toolbox station publishes the declared count and raw frame", async ({ page }) => {
  const backend = await startBackend({ project: join(REPO, "toolbox", "example"), fps: 1 });
  try {
    // The station camera is command-driven. Start it on the same socket once
    // HMI discovery has subscribed, over the page's own connection (which holds the control seat).
    await page.routeWebSocket("**/*", ws => {
      const server = ws.connectToServer();
      let started = false;
      ws.onMessage(raw => {
        server.send(raw);
        const { args } = JSON.parse(raw);
        if (!started && args?.cmd?.channels?.includes("station")) {
          started = true;
          server.send(JSON.stringify({ type:"cmd", id:90001, name:"exchange_instance",
            args:{ name:"cam", cmd:{ command:"start" } } }));
        }
      });
    });
    // ?role=control: the page injects `cam start` (a write), which an observer HMI may not send.
    await page.goto(site.url + "/?role=control&ws=ws://127.0.0.1:" + backend.port + "/");
    await expect(page.locator("xi-card-value strong")).toHaveText(/^\d+$/, { timeout: 25000 });
    await expect(page.locator("xi-card-image canvas")).toBeVisible();
  } finally { backend.stop(); }
});
