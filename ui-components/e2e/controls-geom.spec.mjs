import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {serveStatic,REPO} from "./_serve.mjs";

let server;
test.beforeAll(async () => { server = await serveStatic(REPO); });
test.afterAll(async () => { await server.close(); });

const c = Math.SQRT1_2;
const pose = [c,-c,85+10*c,c,c,32-70*c];
const rect = {shape:"rect",x:34,y:33,w:16,h:14};
const scenes = {
  rect, followed:rect, missing:rect,
  rrect:{shape:"rrect",cx:32,cy:40,w:33,h:14,a:.24},
  poly:{shape:"poly",pts:[10,34,30,29,52,35,49,48,15,49]},
  circle:{shape:"circle",cx:42,cy:40,r:9}
};

async function open(page,scene,dark=false) {
  const settings = readFileSync(join(REPO,"toolbox/roi_measure/ui/index.html"),"utf8");
  const kit = "/vscode-extension/media/";
  await page.route("**/settings.html", r => r.fulfill({contentType:"text/html",
    body:settings.replace("</head>",`<link rel="stylesheet" href="${kit}vscode-theme.css">
    <script type="module" src="${kit}xi-components.esm.js"></script>
    <style>:root{--vscode-input-background:${dark?"#292f3a":"white"};--vscode-input-border:${dark?"#536071":"#c6ceda"};
    --vscode-input-foreground:${dark?"#e1e6ef":"#242e40"}}
    body{color:${dark?"#e1e6ef":"#242e40"};background:${dark?"#1b2029":"#fafbfe"}}</style></head>`)}));
  const follows = ["followed","missing"].includes(scene);
  const roi = {...scenes[scene],target:"cam2",follow:follows?"part":null};
  const png = readFileSync(join(REPO,"toolbox/roi_measure/example/assets/testsets/parts",
    scene === "followed" ? "1.png" : "0.png")).toString("base64");
  await page.addInitScript(({roi,pose,png,scene}) => {
    window.writes = [];
    window.acquireVsCodeApi = () => ({postMessage(m) {
      if (m.type === "subscribe_live_view") {
        const values = {"plet/xi.overlay/meta":{settings:{target:"cam2",follow:roi.follow}}};
        if (scene === "followed") values["plet/xi.overlay/draw"] = [
          {target:"img",space:{id:"template",parent:"img",to_parent:pose}}];
        window.frame = {type:"live_frame",values,key:"img",jpeg:png,projection:{w:144,h:96}};
        window.postMessage(window.frame,"*");
        return;
      }
      if (m.type === "set_instance_def") window.writes.push(m.def);
      const data = {roi,$schema:{type:"root",children:[{type:"control",widget:"geom",
        label:"Measurement ROI",shape:roi.shape,bind:"roi",target:"cam2",follow:roi.follow}]}};
      window.postMessage({type:"instance_def_reply",id:m.id,ok:true,instance:roi.follow?"tracked":"fixed",data},"*");
    }});
  },{roi,pose,png,scene});
  await page.goto(server.url+"/settings.html");
  await expect(page.locator("output")).toHaveText(scene === "missing" ? "Not following: no pose" :
    follows ? "Following part" : "Fixed");
  await expect(page.locator('[data-handle="move"]')).toBeVisible();
  expect(await page.locator("xi-overlay-layer").evaluate(el => el.paintNow().drawn)).toBeGreaterThan(0);
}

async function pull(page,id,dx,dy) {
  const b = await page.locator('[data-handle="'+id+'"]').boundingBox();
  const x=b.x+b.width/2, y=b.y+b.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+dx,y+dy,{steps:6});
  expect(await page.evaluate(() => writes.length)).toBe(0);
}

for (const scene of ["rect","followed","missing"]) {
  test("rect corner commit: "+scene,async ({page}) => {
    await open(page,scene);
    const box = await page.locator(".stage").boundingBox();
    const s = box.width/144;
    const h = await page.locator('[data-handle="2"]').boundingBox();
    const [a,b,tx,d,e,ty] = scene === "followed" ? pose : [1,0,0,0,1,0];
    expect((h.x+6-box.x)/s-.5).toBeCloseTo(a*50+b*47+tx,2);
    expect((h.y+6-box.y)/s-.5).toBeCloseTo(d*50+e*47+ty,2);
    await pull(page,"2",30,20);
    await page.mouse.up();
    const writes = await page.evaluate(() => window.writes);
    expect(writes).toHaveLength(1);
    const {roi} = writes[0];
    expect(roi.w).toBeCloseTo(rect.w+(a*30+d*20)/s,4);
    expect(roi.h).toBeCloseTo(rect.h+(b*30+e*20)/s,4);
    expect(roi.target).toBe("cam2");
    expect(Number(await page.getByLabel("w",{exact:true}).inputValue())).toBeCloseTo(roi.w,5);
    await page.getByLabel("w",{exact:true}).fill("17");
    await page.getByLabel("w",{exact:true}).press("Enter");
    expect(await page.evaluate(() => window.writes[1].roi.w)).toBe(17);
  });
}

test("pin the active frame until release and discard stale pose",async ({page}) => {
  await open(page,"followed");
  await pull(page,"move",24,0);
  await page.evaluate(() => window.postMessage({...window.frame,values:{}},"*"));
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await expect(page.locator("output")).toHaveText("Following part");
  await page.mouse.up();
  await expect(page.locator("output")).toHaveText("Not following: no pose");
  const saved = await page.evaluate(() => window.writes[0].roi);
  expect(saved.x).toBeGreaterThan(rect.x);
  expect(saved.y).toBeLessThan(rect.y);
  await page.locator('[data-handle="move"]').press("ArrowRight");
  const nudged = await page.evaluate(() => window.writes[1].roi);
  expect(nudged.x).toBeCloseTo(saved.x+1,6);
  expect(nudged.y).toBeCloseTo(saved.y,6);
});

test("nested numeric fallback changes only the bound path",async ({page}) => {
  await page.goto(server.url+"/toolbox/roi_measure/example/project.json");
  const saved = await page.evaluate(async () => {
    const {mountSchema} = await import("/vscode-extension/media/xi-components.esm.js");
    let write;
    const g = {shape:"point",x:4,y:5};
    const host = document.createElement("div");
    document.body.replaceChildren(host);
    await mountSchema(host,{client:{
      getInstanceDef:async () => ({tool:{other:10,pick:g},$schema:{type:"root",
        children:[{type:"control",widget:"geom",shape:"point",bind:"tool.pick"}]}}),
      setInstanceDef:async (_,def) => { write = def; }
    }});
    const input = host.querySelector(".xi-geom").shadowRoot.querySelector("input");
    input.value = "15";
    input.dispatchEvent(new Event("change"));
    return write;
  });
  expect(saved).toEqual({tool:{other:10,pick:{shape:"point",x:15,y:5}}});
});

for (const scene of Object.keys(scenes)) {
  test("settings previews: "+scene,async ({page}) => {
    for (const dark of [false,true]) {
      if (dark) await page.unrouteAll();
      await open(page,scene,dark);
      for (const width of [1100,390]) {
        await page.setViewportSize({width,height:900});
        if (scene === "poly") await pull(page,"1",3,-9);
        if (scene === "rrect") await expect(page.locator('[data-handle="rotate"]')).toBeVisible();
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        if (process.env.XI_GEOM_SCREENS) await page.screenshot({fullPage:true,path:join(process.env.XI_GEOM_SCREENS,
          [scene,dark?"dark":"light",width>500?"wide":"narrow"].join("-")+".png")});
        if (scene === "poly") {
          await page.mouse.up();
          await page.evaluate(() => window.writes.length = 0);
        }
      }
    }
  });
}
