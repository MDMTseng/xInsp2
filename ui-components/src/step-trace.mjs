//
// step-trace.mjs — decoder for the step trace `xi.trace/1` (the compact
// per-run trace that backend/include/xi/xi_step.hpp builds). The schema is
// frozen in docs/roadmap/step-map-ui/contract.md §2; this file is its
// executable reference. Pure: no DOM, no WS. Types: step-trace.d.mts.
//
// Owner: P1 (the schema itself stays the lead's, contract §2). Consumers (the
// VS Code panel, CodeLens, the HMI) work on the decoded form, never on the raw
// arrays. The transport helpers (tracePackFromFrame, showFromFrame,
// showBelongsTo) are contract §2.9.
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

// ---- transport helpers (P1, contract §2.6 + §2.9) --------------------------

export const SHOW_PREFIX = "xi.show:";

/** The show channel of a concrete step path ("slot[1]/量測" → "xi.show:slot[1]/量測"). */
export const showChannel = (path) => SHOW_PREFIX + path;

/** The step path of a show channel; undefined for any other channel. */
export const showPathOf = (channel) =>
  typeof channel === "string" && channel.startsWith(SHOW_PREFIX) && channel.length > SHOW_PREFIX.length
    ? channel.slice(SHOW_PREFIX.length) : undefined;

function asU8(data) {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (data && ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  return undefined;
}

/** Raw binary WS frame → the xi.steps pack: `{trace, seq, level, runUid,
 *  verdict}` (the pack tags let a consumer filter or coalesce without parsing
 *  the trace), undefined for anything else. */
export function tracePackFromFrame(data) {
  const u8 = asU8(data);
  if (!u8) return undefined;
  let body;
  try { body = decodeXEX1(u8); } catch { return undefined; }
  if (!body || body.channel !== STEPS_CHANNEL) return undefined;
  const v = body.values || {};
  const trace = parseTraceJson(v.trace);
  if (!trace) return undefined;
  return { trace, seq: Number(body.seq), level: v.level ?? trace.level, runUid: v.run_uid ?? trace.run_uid,
           verdict: typeof v.verdict === "number" ? v.verdict : (trace.verdict ? trace.verdict.code : 0) };
}

/** Raw binary WS frame → a step image from ui-egress (contract §2.9):
 *  `{channel, path, seq, runUid, site, key, w, h, c, jpeg?, raw?}` — `jpeg`
 *  (Uint8Array) for a compressed preview, `raw` (u8 pixels) for the fail-open
 *  path. undefined for anything that is not a tagged xi.show frame. */
export function showFromFrame(data) {
  const u8 = asU8(data);
  if (!u8) return undefined;
  let body;
  try { body = decodeXEX1(u8); } catch { return undefined; }
  if (!body || body.v !== 3) return undefined;
  const path = showPathOf(body.channel);
  if (path === undefined) return undefined;
  const v = body.values || {};
  const key = typeof v.$key === "string" && v.$key ? v.$key
    : typeof v.key === "string" ? v.key : "img";
  const im = body.images.find((x) => x.key === key)
    ?? body.images.find((x) => x.key === "image");
  if (!im) return undefined;
  const out = { channel: body.channel, path, seq: Number(body.seq), runUid: v.run_uid ?? "",
                site: v.site ?? "", key, w: im.w, h: im.h, c: im.c };
  if (im.preview && im.preview.data) out.jpeg = im.preview.data;
  else if (im.pixels) out.raw = im.pixels;
  return out;
}

/** D6: show an image only under the trace of the SAME run. `trace` may be the
 *  compact or the decoded form; `siteKey` (optional) also rejects an image of a
 *  duplicate-name site that is not the node's (the runtime cannot tell `#n`). */
export function showBelongsTo(show, trace, siteKey) {
  if (!show || !trace) return false;
  const uid = trace.runUid ?? trace.run_uid;
  if (!uid || show.runUid !== uid || show.seq !== trace.run) return false;
  return siteKey === undefined || !show.site || show.site === siteKey;
}

/** A show's image as a data URL (the panel's `show` message, contract §4).
 *  JPEG only; the raw fail-open path returns undefined (the consumer paints it
 *  on a canvas). */
export function showDataUrl(show) {
  if (!show || !show.jpeg) return undefined;
  let bin = "";
  for (let i = 0; i < show.jpeg.length; i += 0x8000) bin += String.fromCharCode.apply(null, show.jpeg.subarray(i, i + 0x8000));
  return "data:image/jpeg;base64," + btoa(bin);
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
