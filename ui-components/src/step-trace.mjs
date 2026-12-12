//
// step-trace.mjs — decoder for the step trace `xi.trace/1` (the compact
// per-run trace that backend/include/xi/xi_step.hpp builds). The schema is
// frozen in docs/roadmap/step-map-ui/contract.md §2; this file is its
// executable reference. Pure: no DOM, no WS. Types: step-trace.d.mts.
//
// Owner: P0' (contract) until P1 lands, then P1. Consumers (the VS Code panel,
// CodeLens, the HMI) work on the decoded form, never on the raw arrays.
//
// IDENTITY (decision D1): a step is a SITE (file + line). `path` / `tpl` are
// display and binding names. The `#n` duplicate suffix belongs to a site and
// is assigned in source order by whoever has the scan; without a scan this
// decoder falls back to the sites in the trace (sorted by file, then line),
// which can differ when an earlier duplicate did not run. Join to the scan by
// `siteKey`, never by path.
//
import { decodeXEX1 } from "./xex1.mjs";

export const TRACE_SCHEMA = "xi.trace/1";
export const STEPS_CHANNEL = "xi.steps";
export const STATUS = ["ran", "ok", "ng", "error"];          // index = wire code
export const RESERVED_NAME_CHARS = "/[]#:~|";
export const ASYNC_SCOPE = "<async>";
export const ROOT_STEP = "<root>";

/** "f:l" — the join key between trace and scan. */
export const siteKey = (f, l) => `${f}:${l | 0}`;

/** Escape reserved characters the way the runtime does (contract §1): each of
 *  `/ [ ] # : ~ |` and `%` becomes %XX (UTF-8 hex, upper case). */
export function escapeName(name) {
  return String(name).replace(/[/[\]#:~|%]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"));
}

/** Parse the JSON string of the "trace" pack entry. undefined if not xi.trace/1. */
export function parseTraceJson(raw) {
  if (typeof raw !== "string") return undefined;
  let t;
  try { t = JSON.parse(raw); } catch { return undefined; }
  return t && t.schema === TRACE_SCHEMA && Array.isArray(t.sites) && Array.isArray(t.steps) ? t : undefined;
}

/** Raw binary WS frame → compact trace (undefined if not an xi.steps frame
 *  carrying xi.trace/1). */
export function rawTraceFromFrame(data, channel = STEPS_CHANNEL) {
  let u8;
  if (data instanceof Uint8Array) u8 = data;
  else if (data instanceof ArrayBuffer) u8 = new Uint8Array(data);
  else if (data && ArrayBuffer.isView(data)) u8 = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  else return undefined;
  if (u8.length < 8 || u8[0] !== 0x58 || u8[1] !== 0x45 || u8[2] !== 0x58 || u8[3] !== 0x31) return undefined;
  let body;
  try { body = decodeXEX1(u8); } catch { return undefined; }
  if (!body || body.channel !== channel) return undefined;
  return parseTraceJson(body.values && body.values.trace);
}

/** Compact trace → decoded trace (contract §2.3). */
export function decodeTrace(t) {
  const files = t.files || [];
  const scopes = (t.scopes || []).map(([name, parent], i) => ({ i, name, parent: parent < 0 ? null : parent }));
  const scopeChain = (s) => { const out = []; for (let c = s; c != null && c >= 0; c = scopes[c].parent) out.unshift(scopes[c]); return out; };
  for (const sc of scopes) { sc.chain = scopeChain(sc.i); sc.tpl = sc.chain.map((x) => x.name).join("/"); }

  // Sites + the fallback #n (per scope tpl + name, ordered by file then line).
  const sites = (t.sites || []).map(([fi, l, name, sc], i) => ({
    i, f: files[fi], l, name, scope: sc < 0 ? null : sc, key: siteKey(files[fi], l), dup: 1,
  }));
  const groups = new Map();
  for (const s of sites) {
    const g = `${s.scope}|${s.name}`;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(s);
  }
  for (const g of groups.values()) {
    g.sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : a.l - b.l));
    g.forEach((s, n) => { s.dup = n + 1; });
  }
  const label = (s) => s.dup > 1 ? `${s.name}#${s.dup}` : s.name;
  for (const s of sites) {
    const sc = s.scope == null ? [] : scopes[s.scope].chain;
    s.tpl = [...sc.map((x) => x.name), label(s)].join("/");
  }
  const prefix = (scopeIdx, chain) => {
    if (scopeIdx == null) return "";
    return scopes[scopeIdx].chain.map((sc, d) => sc.name === ASYNC_SCOPE ? sc.name : `${sc.name}[${chain[d]}]`).join("/") + "/";
  };

  const steps = (t.steps || []).map(([si, chain, k, t0, dt, s], i) => {
    const site = sites[si];
    const pre = prefix(site.scope, chain);
    return {
      i, site: si, siteKey: site.key, f: site.f, l: site.l, name: site.name, tpl: site.tpl,
      chain, k, t0, dt, s: STATUS[s] ?? "ran",
      path: pre + label(site) + (k > 1 ? `~${k}` : ""), prefix: pre,
    };
  });
  const csites = (t.csites || []).map(([fi, l, name, code, unit], i) => ({ i, f: files[fi], l, name, code, unit, key: siteKey(files[fi], l) }));
  const checks = (t.checks || []).map(([ci, ei, v, op, lim, ok], i) => {
    const cs = csites[ci], st = steps[ei];
    return { i, csite: ci, siteKey: cs.key, step: ei, name: cs.name, code: cs.code, unit: cs.unit,
             v, op, lim: lim ?? undefined, ok: !!ok, path: `${st ? st.path : ROOT_STEP}:${cs.name}` };
  });
  const vals = (t.vals || []).map(([ei, k, v]) => ({ step: ei, path: steps[ei]?.path, k, v }));
  const shows = (t.shows || []).map(([ei, k, ty, w, h]) => ({ step: ei, path: steps[ei]?.path, k, t: ty, w, h }));
  const iters = (t.iters || []).map(([sc, chain, lab, s]) => ({
    scope: sc, tpl: scopes[sc].tpl, chain, label: lab ?? null, s: STATUS[s] ?? "ran",
    prefix: prefix(sc, chain),
  }));
  const v = t.verdict;
  return {
    schema: t.schema, level: t.level, run: t.run, runUid: t.run_uid, ts: t.ts, ref: t.ref ?? null,
    phash: t.phash ?? "", file: files[t.file ?? 0], files, scopes, sites, csites,
    steps, checks, vals, shows, iters,
    verdict: v ? { code: v.code, msg: v.msg, src: v.src, step: v.step ?? null, check: v.check ?? null,
                   path: v.step != null && steps[v.step] ? steps[v.step].path : null } : null,
    trunc: t.trunc ?? null, crashed: t.crashed === 1,
  };
}

/** The comparison form of a compact trace for the shared fixtures (contract
 *  §7): run-dependent fields zeroed, timing zeroed (order is kept by the
 *  arrays). C++ (ctest) and node tests compare normalize(actual) to the
 *  fixture's trace.json, which is stored normalized. */
export function normalizeTrace(t) {
  const c = JSON.parse(JSON.stringify(t));
  c.run = 0; c.run_uid = ""; c.ts = 0;
  c.steps = (c.steps || []).map((e) => { const x = e.slice(); x[3] = 0; x[4] = 0; return x; });
  return c;
}
