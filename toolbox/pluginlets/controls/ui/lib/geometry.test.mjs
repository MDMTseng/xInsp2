import test from "node:test";
import assert from "node:assert/strict";
import { apply, drag, identity, invert, layout, poseFor } from "./geometry.mjs";

const rect = {shape:"rect",x:40,y:37,w:6,h:6};
const rotated = [0,-1,100,1,0,-5];
const shear = [1.2,-.45,55,.8,1.7,-29];
function near(p,q) { assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1]) < 1e-6, p+" vs "+q); }
for (const [name,map] of Object.entries({identity,rotated,shear})) {
  test(name+" edits round trip through template pixels", () => {
    for (const g of [rect,{shape:"rrect",cx:40,cy:40,w:8,h:7,a:.42},
      {shape:"poly",pts:[10,10,25,16,8,21]},
      {shape:"point",x:8,y:3},{shape:"line",x0:9,y0:10,x1:11,y1:15}]) {
      const {handles} = layout(g,map,4);
      for (const [id,start] of Object.entries(handles)) {
        if (id === "rotate") continue;
        const end = [start[0]+.81,start[1]-.33];
        const saved = drag(g,id,start,end,map);
        const result = layout(saved,map,4).handles;
        near(result[id],end);
        if (g.w && id !== "move") {
          const fixed = (+id+2)%4;
          near(result[fixed],handles[fixed]);
        }
      }
    }
  });
}
test("rotation and radius measured in template space", () => {
  const rr = {shape:"rrect",cx:0,cy:0,w:20,h:8,a:0};
  const angle = drag(rr,"rotate",apply(shear,[0,-8]),apply(shear,[8,0]),shear).a;
  assert.ok(Math.abs(angle-Math.PI/2)<1e-6);
  const c = {shape:"circle",cx:5,cy:5,r:7};
  const saved = drag(c,"radius",apply(shear,[12,5]),apply(shear,[8,9]),shear);
  assert.ok(Math.abs(saved.r-5)<1e-6);
});
test("only accept an invertible same-frame map with a matching binding", () => {
  const node = {follow:"part",target:"cam2"};
  const values = {"pose/part/to_cur":rotated,"pose/part/target":"cam2",
    "pose/part/ref":"image0","pose/part/ok":true,"pose/part/score":1};
  assert.equal(poseFor(node,values),rotated);
  assert.equal(poseFor(node,{}),null);
  assert.equal(poseFor(node,{...values,"pose/part/ok":false}),null);
  assert.equal(poseFor(node,{...values,"pose/part/target":"frame"}),null);
  assert.equal(poseFor(node,{...values,$fault:{}}),null);
  assert.equal(invert([1,1,0,1,1,0]),null);
  assert.equal(invert([1,1,0,0,1,Infinity]),null);
  const projected = {"plet/xi.overlay/meta":{settings:node},
    "plet/xi.overlay/draw":[{target:"img",space:{id:"template",parent:"img",to_parent:shear}}]};
  assert.equal(poseFor(node,projected,"img"),shear);
  assert.equal(poseFor(node,projected,"other"),null);
});
