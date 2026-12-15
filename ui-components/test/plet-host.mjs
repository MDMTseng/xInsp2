// plet-host.mjs — xi.plet-host/1: version ranges, choosing a plet, the ctx.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PLET_HOST_VERSION, compareVersions, createPletContext, resolvePlets, satisfies } from "../src/plet-host.mjs";

test("version ranges", () => {
  const cases = {
    "^1.2": { "1.2.0": true, "1.9.3": true, "1.1.9": false, "2.0.0": false },
    "^0.2": { "0.2.5": true, "0.3.0": false },
    "~1.2": { "1.2.9": true, "1.3.0": false },
    "~1": { "1.9.0": true, "2.0.0": false },
    "1": { "1.5.0": true, "2.0.0": false },
    "1.2": { "1.2.7": true, "1.3.0": false },
    "=1.2.3": { "1.2.3": true, "1.2.4": false },
    ">=1.1 <3": { "1.1.0": true, "2.9.9": true, "3.0.0": false, "1.0.9": false },
    ">1.2": { "1.2.9": false, "1.3.0": true },
    "<=1.2": { "1.2.9": true, "1.3.0": false },
  };
  for (const [range, versions] of Object.entries(cases))
    for (const [v, expected] of Object.entries(versions)) assert.equal(satisfies(range, v), expected, `${v} in ${range}`);
  for (const bad of ["", " ", undefined, null, "latest", "^1.x", "^", "1.2.3.4", "^1.0 || ^2.0"]) assert.equal(satisfies(bad, "1.0.0"), false, String(bad));
  assert.ok(satisfies("^1.0", PLET_HOST_VERSION), "this host is an xi.plet-host/1");
});

test("version order", () => {
  const sorted = ["bad", "1.0.0-rc.2", "1.0.0-rc.10", "1.0.0", "1.2.0", "1.10.0"];
  assert.deepEqual([...sorted].reverse().sort(compareVersions), sorted);
});

test("equal versions: the first package wins", () => {
  const e = (pkg) => ({ name: "g", version: "1.0.0", pletApi: "^1", package: pkg });
  const g = resolvePlets([e("a"), e("b")]).get("g");
  assert.equal(g.candidates[0].package, "a");
  assert.match(g.warning, /package a.*not used.*package b/);
  assert.equal(resolvePlets([e("a")]).get("g").warning, "");
});

test("ctx: only the documented calls, replies parsed", async () => {
  const sent = [];
  const ctx = createPletContext({ instance: "cam", client: {
    cmd() {}, getInstanceDef: async () => '{"a":1}', setInstanceDef: async (...a) => sent.push(a),
    exchange: async (n, c) => ({ n, c }),
  } });
  assert.deepEqual(Object.keys(ctx).sort(), ["client", "hostApi", "instance"]);
  assert.deepEqual(Object.keys(ctx.client).sort(), ["exchangeInstance", "getInstanceDef", "setInstanceDef"]);
  assert.deepEqual(await ctx.client.getInstanceDef("cam"), { a: 1 });
  await ctx.client.setInstanceDef("cam", { a: 2 });
  assert.deepEqual(sent, [["cam", { a: 2 }]]);
  assert.deepEqual(await ctx.client.exchangeInstance("cam", { command: "x" }), { n: "cam", c: { command: "x" } });
});
