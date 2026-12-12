//
// step-model.mjs — the step map's derived model (P2b). Pure: no DOM, no WS,
// no VS Code. Shared by the VS Code panel (vscode-extension/media/step-map/)
// and, later, the HMI flow card (P4). Types: step-model.d.mts.
//
// Inputs (docs/roadmap/step-map-ui/contract.md):
//   scan   — ScanModel (§3), from ui-components/src/step-scan.mjs
//   trace  — DecodedTrace, from ui-components/src/step-trace.mjs decodeTrace()
//   layout — LayoutV1 (§5)
//
// IDENTITY (D1): a node is a scan step; the trace joins to it by SITE
// (`file:line`), never by path. A trace site the scan does not have (the
// script changed since that run) falls back to the scan step with the same
// template path, and the node is marked `moved` (spec §10.3); otherwise it is
// listed as unknown and kept only in the time bar.
//
// NOT RUN (D7, contract §1): a scan step with no trace entry is `notrun` only
// when the trace is complete. It is `unknown` when the trace is truncated, the
// run crashed, or the trace is a `summary`; `stale` when the scan is stale.
//
// Status precedence wherever statuses merge: error > ng > ok > ran.
//

export const STATUS_RANK = { ran: 1, ok: 2, ng: 3, error: 4 };
export const STATUS_TEXT = {
  ok: "OK", ng: "NG", ran: "已執行", error: "錯誤", notrun: "本次未執行", none: "此輪無",
  unknown: "未知", stale: "掃描過期", idle: "尚無執行", future: "尚未到達",
};
/** One glyph per status, so status is never shown by colour alone (D11). */
export const STATUS_GLYPH = {
  ok: "✓", ng: "✗", error: "!", ran: "•", notrun: "○", none: "–", unknown: "?", stale: "≈", idle: "·", future: "·",
};
export const PAD = 18, HEAD = 28, NODE_W = 196;

const worse = (a, b) => ((STATUS_RANK[b] || 0) > (STATUS_RANK[a] || 0) ? b : a);
const ASYNC = "<async>";

// ---------------------------------------------------------------------------
// Formatting (shared with the details panel and CodeLens text)
// ---------------------------------------------------------------------------

export function fmt(v) {
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(2);
  if (Array.isArray(v)) return `[${v.map(fmt).join(", ")}]`;
  if (v == null) return "—";
  return String(v);
}

/** The rule as text: `ok` true → the rule that passes (`∈ [5.80, 6.20]`),
 *  false → the violated form (`∉ [5.80, 6.20]`). contract §2.4. */
export function ruleText(op, lim, ok) {
  switch (op) {
    case "le": return `${ok ? "≤" : ">"} ${fmt(lim)}`;
    case "ge": return `${ok ? "≥" : "<"} ${fmt(lim)}`;
    case "lt": return `${ok ? "<" : "≥"} ${fmt(lim)}`;
    case "gt": return `${ok ? ">" : "≤"} ${fmt(lim)}`;
    case "eq": return `${ok ? "=" : "≠"} ${fmt(lim)}`;
    case "in_range": return Array.isArray(lim) ? `${ok ? "∈" : "∉"} [${fmt(lim[0])}, ${fmt(lim[1])}]` : ok ? "∈" : "∉";
    default: return ok ? "成立" : "不成立";
  }
}

/** Node rows keep only the violated bound (spec §3.1). */
export function shortFail(c) {
  if (c.op === "in_range" && Array.isArray(c.lim) && typeof c.v === "number")
    return c.v > c.lim[1] ? `> ${fmt(c.lim[1])}` : `< ${fmt(c.lim[0])}`;
  return ruleText(c.op, c.lim, false);
}

export const ms = (us) => `${((us || 0) / 1000).toFixed(2)} ms`;
export const focusLabel = (chain) => chain.filter((c) => c.idx != null).map((c) => `${c.name}[${c.idx}]`).join(" › ");

// ---------------------------------------------------------------------------
// Scan normalisation
// ---------------------------------------------------------------------------

const siteKeyOf = (f, l) => `${f}:${l | 0}`;

/** Adds `key` (site), `chain` (scope objects outermost first) and `byTpl` /
 *  `bySite` maps. Tolerates the fixture subset (no `file` per step). */
export function normalizeScan(scan) {
  const src = scan || { v: 1, file: "", files: [], steps: [], scopes: [], items: [], uses: [], warnings: [] };
  const file = src.file || "";
  const scopes = (src.scopes || []).map((s) => ({ ...s, file: s.file || file, parent: s.parent ?? null }));
  const scopeByTpl = new Map(scopes.map((s) => [s.tpl, s]));
  for (const s of scopes) {
    const chain = [];
    for (let c = s; c; c = c.parent != null ? scopeByTpl.get(c.parent) : null) chain.unshift(c);
    s.chain = chain;
    s.depth = chain.length;
  }
  const steps = (src.steps || []).map((s, i) => {
    const f = s.file || file;
    const sc = s.scope != null ? scopeByTpl.get(s.scope) : null;
    return { ...s, file: f, key: siteKeyOf(f, s.line), ord: s.ord ?? i, chain: sc ? sc.chain : [], endLine: s.endLine ?? s.line, uses: s.uses || [] };
  });
  return {
    v: 1, file, files: src.files || [file], steps, scopes,
    items: src.items || [], uses: src.uses || [], warnings: src.warnings || [],
    byTpl: new Map(steps.map((s) => [s.tpl, s])),
    bySite: new Map(steps.map((s) => [s.key, s])),
    scopeByTpl,
  };
}

/** D9 fallback: a script with no XI_STEP markers shows its xi::use instances
 *  as plain nodes (no wires). One node per instance, first use site. */
export function overviewNodes(scan) {
  const seen = new Map();
  for (const u of (scan && scan.uses) || []) {
    if (!seen.has(u.instance)) seen.set(u.instance, { instance: u.instance, tpl: `xi::use/${u.instance}`, file: u.file || scan.file, line: u.line, count: 0 });
    seen.get(u.instance).count++;
  }
  return [...seen.values()];
}

// ---------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------

/**
 * @param scan    ScanModel (raw or normalizeScan'd)
 * @param trace   DecodedTrace | null
 * @param opts    { stale?: boolean }  — the scan is stale (a scanned file changed since the last compile)
 */
export function buildModel(scan, trace, opts = {}) {
  const SC = scan && scan.byTpl ? scan : normalizeScan(scan);
  const M = {
    scan: SC, trace: trace || null, scanStale: !!opts.stale,
    seq: [], byPath: new Map(), inst: new Map(), iters: new Map(), iterInfo: new Map(),
    firstOrd: new Map(), edges: [], unknown: [], moved: new Set(), missState: "idle",
    verdict: verdictInfo(trace), focusScopes: [], scopeOfTpl: new Map(),
  };
  // Focusable scopes: scan scopes + runtime scopes (parents first).
  const addScope = (tpl, name, parent) => {
    if (!tpl || name === ASYNC || M.scopeOfTpl.has(tpl)) return;
    const s = { tpl, name, parent };
    M.scopeOfTpl.set(tpl, s);
    M.focusScopes.push(s);
  };
  for (const s of SC.scopes) addScope(s.tpl, s.name, s.parent);
  if (!trace) return finishScopes(M);

  for (const s of trace.scopes || []) {
    let parent = s.parent != null ? trace.scopes[s.parent] : null;
    while (parent && parent.name === ASYNC) parent = parent.parent != null ? trace.scopes[parent.parent] : null;
    addScope(s.tpl, s.name, parent ? parent.tpl : null);
  }
  finishScopes(M);

  // Join trace sites → scan steps (by site, then by tpl for a stale scan).
  const siteNode = new Map();
  const claimed = new Set();
  for (const site of trace.sites || []) {
    const st = SC.bySite.get(site.key);
    if (st) { siteNode.set(site.i, st.tpl); claimed.add(st.tpl); }
  }
  const unknown = new Set();
  for (const site of trace.sites || []) {
    if (siteNode.has(site.i)) continue;
    const st = SC.byTpl.get(site.tpl);
    if (st && !claimed.has(st.tpl)) { siteNode.set(site.i, st.tpl); claimed.add(st.tpl); M.moved.add(st.tpl); }
    else unknown.add(site.tpl);
  }
  M.unknown = [...unknown];

  // The sequence: sorted by t0, stable (wire order breaks ties).
  const order = (trace.steps || []).map((s, w) => ({ s, w }));
  order.sort((a, b) => (a.s.t0 - b.s.t0) || (a.w - b.w));
  const byWire = new Array(order.length);
  order.forEach(({ s, w }, i) => {
    const site = trace.sites[s.site];
    const scs = site && site.scope != null ? trace.scopes[site.scope].chain : [];
    const chain = scs.map((sc, d) => ({ tpl: sc.tpl, name: sc.name, idx: sc.name === ASYNC ? null : s.chain[d] }));
    const e = {
      i, w, path: s.path, prefix: s.prefix, tpl: s.tpl, siteKey: s.siteKey, f: s.f, l: s.l, k: s.k,
      t0: s.t0, dt: s.dt, s: s.s, chain, node: siteNode.get(s.site) ?? null,
      async: scs.some((sc) => sc.name === ASYNC), vals: [], checks: [], shows: [],
    };
    M.seq.push(e);
    byWire[w] = e;
    M.byPath.set(e.path, e);
    if (e.node) {
      if (!M.inst.has(e.node)) M.inst.set(e.node, []);
      M.inst.get(e.node).push(e);
      if (!M.firstOrd.has(e.node)) M.firstOrd.set(e.node, M.firstOrd.size + 1);
    }
  });
  for (const v of trace.vals || []) byWire[v.step]?.vals.push(v);
  for (const c of trace.checks || []) byWire[c.step]?.checks.push(c);
  for (const sh of trace.shows || []) byWire[sh.step]?.shows.push(sh);
  M.byWire = byWire;

  // Iteration index: "<parent prefix>|<scope tpl>" → sorted indices; per-prefix verdict + label.
  const addIter = (parentPrefix, scopeTpl, idx, prefix, s, label) => {
    const key = `${parentPrefix}|${scopeTpl}`;
    if (!M.iters.has(key)) M.iters.set(key, new Set());
    M.iters.get(key).add(idx);
    const info = M.iterInfo.get(prefix) || { s: "ran", label: null };
    info.s = worse(info.s, s);
    if (label != null) info.label = label;
    M.iterInfo.set(prefix, info);
  };
  for (const it of trace.iters || []) {
    const sc = trace.scopes[it.scope];
    if (!sc || sc.name === ASYNC) continue;
    const segs = sc.chain.map((x, d) => (x.name === ASYNC ? `${x.name}/` : `${x.name}[${it.chain[d]}]/`));
    addIter(segs.slice(0, -1).join(""), sc.tpl, it.chain[it.chain.length - 1], segs.join(""), it.s, it.label);
  }
  for (const e of M.seq) {
    let pre = "";
    for (const c of e.chain) {
      if (c.idx == null) { pre += `${c.name}/`; continue; }
      const p2 = `${pre}${c.name}[${c.idx}]/`;
      addIter(pre, c.tpl, c.idx, p2, e.s, null);
      pre = p2;
    }
  }
  for (const [k, s] of M.iters) M.iters.set(k, [...s].sort((a, b) => a - b));

  // What a scan step with no entry means (D7).
  M.missState = M.scanStale ? "stale"
    : trace.crashed ? "unknown"
    : (trace.trunc && (trace.trunc.steps || 0) > 0) ? "unknown"
    : trace.level === "summary" ? "unknown" : "notrun";
  M.missWhy = M.scanStale ? "掃描已過期：程式在上次編譯後改過"
    : trace.crashed ? "執行中止：之後的步驟沒有紀錄"
    : M.missState === "unknown" && trace.level === "summary" ? "摘要紀錄：只含 NG / 錯誤步驟"
    : M.missState === "unknown" ? "執行紀錄被截斷" : "";

  M.edges = buildEdges(M);
  return M;
}

function finishScopes(M) {
  // parents before children
  const depth = (s) => { let d = 0; for (let p = s; p && p.parent; p = M.scopeOfTpl.get(p.parent)) d++; return d; };
  M.focusScopes.sort((a, b) => depth(a) - depth(b));
  return M;
}

/** Verdict summary for the toolbar. kind: ok | ng | amber | crashed | none | idle.
 *  amber = D13 `check_failed_but_ok`: the script wrote OK while a check failed. */
export function verdictInfo(trace) {
  if (!trace) return { kind: "idle", text: "尚無執行紀錄", code: null, msg: "" };
  const v = trace.verdict;
  if (trace.crashed || !v) {
    if (trace.crashed) return { kind: "crashed", text: "執行中止（例外）", code: null, msg: "腳本丟出例外；這次沒有判定" };
    return { kind: "none", text: "無判定", code: null, msg: "" };
  }
  const failed = (trace.checks || []).some((c) => !c.ok);
  if (v.code > 0 && failed && v.src === "script")
    return { kind: "amber", text: "check 失敗但判定 OK", code: v.code, msg: v.msg, src: v.src };
  if (v.src === "none") return { kind: "none", text: "無判定", code: v.code, msg: v.msg, src: v.src };
  if (v.code > 0) return { kind: "ok", text: "OK", code: v.code, msg: v.msg, src: v.src };
  return { kind: "ng", text: `NG ${v.code}`, code: v.code, msg: v.msg, src: v.src };
}

// ---------------------------------------------------------------------------
// Focus (spec §5)
// ---------------------------------------------------------------------------

export const itersOf = (M, parentPrefix, scopeTpl) => M.iters.get(`${parentPrefix}|${scopeTpl}`) || [];
export const iterStatus = (M, prefix) => (M.iterInfo.get(prefix) || {}).s || null;
export const iterLabel = (M, prefix) => (M.iterInfo.get(prefix) || {}).label ?? null;
const isBad = (s) => s === "ng" || s === "error";

/** Scope chain (outermost first) of a focus scope tpl. */
export function scopeChain(M, scopeTpl) {
  const out = [];
  for (let s = M.scopeOfTpl.get(scopeTpl); s; s = s.parent ? M.scopeOfTpl.get(s.parent) : null) out.unshift(s);
  return out;
}

/** Concrete prefix of a scope chain at the focus, or null when an index is unset. */
export function prefixFor(chain, focus) {
  let pre = "";
  for (const sc of chain) {
    const i = focus[sc.tpl];
    if (i == null) return null;
    pre += `${sc.name}[${i}]/`;
  }
  return pre;
}

/** Make every focused index valid under its parent's focused iteration (§5.1). */
export function reconcileFocus(M, focus) {
  const f = { ...focus };
  for (const sc of M.focusScopes) {
    const parentPre = prefixFor(scopeChain(M, sc.tpl).slice(0, -1), f);
    const list = parentPre == null ? [] : itersOf(M, parentPre, sc.tpl);
    const cur = f[sc.tpl];
    if (!list.length) f[sc.tpl] = null;
    else if (!list.includes(cur)) f[sc.tpl] = [...list].reverse().find((i) => i <= (cur ?? -1)) ?? list[0];
  }
  return f;
}

/** The focus that shows entry e (its whole chain), reconciled. */
export function focusFromEntry(M, e, focus) {
  const f = { ...focus };
  for (const c of e.chain) if (c.idx != null) f[c.tpl] = c.idx;
  return reconcileFocus(M, f);
}

const entryMatches = (e, focus) => e.chain.every((c) => c.idx == null || focus[c.tpl] === c.idx);

/** The instance of a node at the focus. With several occurrences (`~k`) the
 *  last one, or in replay the last one at or before the playhead. */
export function entryAt(M, tpl, focus, cur = null) {
  const list = M.inst.get(tpl);
  if (!list) return null;
  let best = null, firstAfter = null;
  for (const e of list) {
    if (!entryMatches(e, focus)) continue;
    if (cur == null || e.i <= cur) best = e;
    else if (!firstAfter) firstAfter = e;
  }
  return best || firstAfter;
}

/**
 * The state a node shows (spec §3.2 + D7).
 * @returns {{status, e, future, sub}}  status ∈ ok ng ran error none notrun unknown stale idle
 */
export function nodeState(M, tpl, focus, cur = null) {
  if (!M.trace) return { status: "idle", e: null, future: false };
  const list = M.inst.get(tpl);
  if (!list) return { status: M.missState, e: null, future: cur != null, why: M.missWhy };
  const e = entryAt(M, tpl, focus, cur);
  // An incomplete trace (crash / trunc / summary) cannot say "not in this iteration" either.
  if (!e) return M.missState === "unknown" ? { status: "unknown", e: null, future: cur != null, why: M.missWhy } : { status: "none", e: null, future: cur != null };
  return { status: e.s, e, future: cur != null && e.i > cur, moved: M.moved.has(tpl) };
}

/** Focus chain label for a node with no instance at the focus. */
export function chainAtFocus(M, tpl, focus) {
  const list = M.inst.get(tpl);
  const chain = list && list[0] ? list[0].chain : [];
  return chain.filter((c) => c.idx != null).map((c) => ({ name: c.name, idx: focus[c.tpl] ?? "?" }));
}

// ---------------------------------------------------------------------------
// Iteration grid (spec §3.3, capped per D11)
// ---------------------------------------------------------------------------

/**
 * @returns null (depth 0) or { rows: [{label, prefix, cells: (cell|null)[], more}], cols, compact, moreRows, colsTotal }
 *   cell = { path, s, f (focus), cur }
 */
export function gridFor(M, tpl, focus, cur = null, cap = {}) {
  const list = M.inst.get(tpl);
  if (!list) return null;
  const chain = list[0].chain.filter((c) => c.idx != null);
  if (!chain.length) return null;
  const maxColsN = cap.cols ?? 12, maxColsC = cap.compactCols ?? 24, maxRows = cap.rows ?? 6;
  const name = list[0].path.slice(list[0].prefix.length).replace(/~\d+$/, "");
  const cellAt = (pre) => {
    const e = M.byPath.get(pre + name);
    if (!e) return null;
    return { path: e.path, s: e.s, i: e.i, f: entryMatches(e, focus), cur: cur != null && e.i === cur, fut: cur != null && e.i > cur };
  };
  let rows = [], colsTotal = 0;
  if (chain.length === 1) {
    const sc = chain[0];
    const base = prefixFor(scopeChain(M, sc.tpl).slice(0, -1), focus);
    if (base == null) return null;
    const idx = itersOf(M, base, sc.tpl);
    colsTotal = idx.length;
    const compact = idx.length > maxColsN;
    const per = compact ? maxColsC : maxColsN;
    // depth 1 wraps into rows of `per` cells
    for (let r = 0; r * per < idx.length; r++) {
      const slice = idx.slice(r * per, r * per + per);
      rows.push({ label: null, prefix: base, cells: slice.map((i) => cellAt(`${base}${sc.name}[${i}]/`)), more: 0 });
    }
    return capRows(rows, maxRows, focus, compact, Math.min(per, idx.length), colsTotal);
  }
  const outer = chain[chain.length - 2], inner = chain[chain.length - 1];
  const base = prefixFor(scopeChain(M, outer.tpl).slice(0, -1), focus);
  if (base == null) return null;
  const rowsIdx = itersOf(M, base, outer.tpl);
  const per = new Map(rowsIdx.map((r) => [r, itersOf(M, `${base}${outer.name}[${r}]/`, inner.tpl)]));
  colsTotal = Math.max(0, ...[...per.values()].map((l) => l.length));
  const compact = colsTotal > maxColsN;
  const cols = Math.min(colsTotal, compact ? maxColsC : maxColsN);
  for (const r of rowsIdx) {
    const rp = `${base}${outer.name}[${r}]/`;
    const l = per.get(r);
    const cells = [];
    for (let c = 0; c < cols; c++) cells.push(c < l.length ? cellAt(`${rp}${inner.name}[${l[c]}]/`) : null);
    // focused / NG cells beyond the cap are summarised in `more`
    rows.push({ label: `${outer.name}${r}`, prefix: rp, cells, more: Math.max(0, l.length - cols), focusRow: focus[outer.tpl] === r });
  }
  return capRows(rows, maxRows, focus, compact, cols, colsTotal);
}

function capRows(rows, maxRows, focus, compact, cols, colsTotal) {
  let moreRows = 0;
  if (rows.length > maxRows) {
    // keep the first rows, but always the focused row
    const fi = rows.findIndex((r) => r.focusRow || r.cells.some((c) => c && c.f));
    let keep = rows.slice(0, maxRows);
    if (fi >= maxRows) keep = [...rows.slice(0, maxRows - 1), rows[fi]];
    moreRows = rows.length - keep.length;
    rows = keep;
  }
  return { rows, cols, compact, moreRows, colsTotal };
}

// ---------------------------------------------------------------------------
// Chips (toolbar + frame header), capped (D11)
// ---------------------------------------------------------------------------

/** @returns {{scope, parentPrefix, list, shown, ng}} — `shown` is the capped
 *  chip list (all when ≤ 9; else first, last, focus ±1 and up to 4 NG). */
export function chipsFor(M, scopeTpl, focus, max = 9) {
  const sc = M.scopeOfTpl.get(scopeTpl);
  const chain = scopeChain(M, scopeTpl);
  const parentPrefix = prefixFor(chain.slice(0, -1), focus);
  const list = parentPrefix == null || !sc ? [] : itersOf(M, parentPrefix, scopeTpl);
  const pre = (i) => `${parentPrefix}${sc.name}[${i}]/`;
  const ng = new Set(list.filter((i) => isBad(iterStatus(M, pre(i)))));
  let shown = list;
  if (list.length > max) {
    const f = focus[scopeTpl];
    const keep = new Set([list[0], list[list.length - 1]]);
    const fi = list.indexOf(f);
    for (let d = -1; d <= 1; d++) if (list[fi + d] != null) keep.add(list[fi + d]);
    for (const i of [...ng].slice(0, 4)) keep.add(i);
    shown = list.filter((i) => keep.has(i));
  }
  return { scope: sc, parentPrefix, list, shown, ng };
}

// ---------------------------------------------------------------------------
// Route edges (spec §7.1)
// ---------------------------------------------------------------------------

function buildEdges(M) {
  const SC = M.scan;
  const edges = new Map();
  const seq = M.seq.filter((e) => e.node && !e.async);   // <async> entries interleave: no edges (D10)
  for (let j = 1; j < seq.length; j++) {
    const a = seq[j - 1], b = seq[j], key = `${a.node}>${b.node}`;
    if (!edges.has(key)) edges.set(key, { key, a: a.node, b: b.node, n: 0, first: b.i, ea: a, eb: b });
    edges.get(key).n++;
  }
  for (const e of edges.values()) {
    const A = SC.byTpl.get(e.a), B = SC.byTpl.get(e.b);
    e.back = A.file === B.file ? B.line <= A.line : (M.firstOrd.get(e.b) || 0) <= (M.firstOrd.get(e.a) || 0);
    if (e.back) {   // the innermost runtime scope holding both turned around
      const tb = new Set(e.eb.chain.map((c) => c.tpl));
      const common = e.ea.chain.filter((c) => tb.has(c.tpl) && c.idx != null);
      e.scope = common.length ? common[common.length - 1].tpl : null;
    }
    delete e.ea; delete e.eb;
  }
  if (M.missState === "notrun") {
    for (const st of SC.steps) {
      if (M.inst.has(st.tpl)) continue;
      let prev = null;
      for (const s of SC.steps) { if (s.ord >= st.ord) break; if (M.inst.has(s.tpl)) prev = s; }
      if (prev) edges.set(`${prev.tpl}>${st.tpl}`, { key: `${prev.tpl}>${st.tpl}`, a: prev.tpl, b: st.tpl, n: 0, stub: true });
    }
  }
  return [...edges.values()];
}

// ---------------------------------------------------------------------------
// Replay navigation (spec §8.4)
// ---------------------------------------------------------------------------

const chainKey = (e, depth) => e.chain.slice(0, depth).map((c) => `${c.name}#${c.idx}`).join("/");

/** Next playhead position for a navigation kind, or null to stay.
 *  kinds: next prev sameNext samePrev iterNext iterPrev ngNext ngPrev first last */
export function navTarget(M, kind, cur, selTpl = null) {
  const seq = M.seq, N = seq.length;
  if (!N) return null;
  const back = kind === "prev" || kind.endsWith("Prev");
  if (kind === "first") return 0;
  if (kind === "last") return N - 1;
  const from = cur ?? (back ? N : -1);
  let c = seq[cur ?? (back ? N - 1 : 0)];
  let to = null;
  if (kind === "next") to = from + 1;
  else if (kind === "prev") to = from - 1;
  else if (kind === "sameNext" || kind === "samePrev") {
    const tpl = cur == null && selTpl && M.inst.has(selTpl) ? selTpl : c.node;
    const same = (x) => (tpl ? x.node === tpl : x.tpl === c.tpl);
    to = kind === "sameNext" ? seq.findIndex((x, i) => i > from && same(x)) : findLast(seq, (x, i) => i < from && same(x));
  } else if (kind === "ngNext") to = seq.findIndex((x, i) => i > from && isBad(x.s));
  else if (kind === "ngPrev") to = findLast(seq, (x, i) => i < from && isBad(x.s));
  else if (kind === "iterNext" || kind === "iterPrev") to = cur == null ? (back ? N - 1 : 0) : iterJump(M, c, cur, back ? -1 : 1);
  if (to == null || to < 0 || to >= N) return null;
  return to;
}

function findLast(arr, pred) { for (let i = arr.length - 1; i >= 0; i--) if (pred(arr[i], i)) return i; return -1; }

/** Start of the next / previous iteration at the innermost level of c; when that
 *  level is exhausted, the next level out (spec §8.4). */
export function iterJump(M, c, cur, dir) {
  const seq = M.seq;
  for (let d = c.chain.length; d >= 1; d--) {
    if (c.chain[d - 1].idx == null) continue;
    const par = chainKey(c, d - 1), mine = chainKey(c, d);
    const ok = (x) => x.chain.length >= d && chainKey(x, d - 1) === par && chainKey(x, d) !== mine;
    if (dir > 0) {
      const i = seq.findIndex((x, i) => i > cur && ok(x));
      if (i >= 0) return i;
    } else {
      let i = findLast(seq, (x, i) => i < cur && ok(x));
      if (i >= 0) { const k = chainKey(seq[i], d); while (i > 0 && chainKey(seq[i - 1], d) === k) i--; return i; }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Time bar (spec §8.2/§8.3; clamped per D11)
// ---------------------------------------------------------------------------

function ganttTree(entries, depth, prefix) {
  const out = [];
  for (let i = 0; i < entries.length;) {
    const e = entries[i];
    if (e.chain.length > depth) {
      const c = e.chain[depth];
      const gp = c.idx == null ? `${prefix}${c.name}/` : `${prefix}${c.name}[${c.idx}]/`;
      const kids = [];
      while (i < entries.length && entries[i].prefix.startsWith(gp)) kids.push(entries[i++]);
      out.push({ group: true, name: c.name, idx: c.idx, prefix: gp, depth, kids: ganttTree(kids, depth + 1, gp), flat: kids });
    } else { out.push({ e }); i++; }
  }
  return out;
}

/**
 * Lay the time bar out into `width` px (D11: no page overflow). Groups are
 * collapsed into one bar per iteration (worst status), innermost depth first,
 * never the one holding the playhead, until the minimum width fits.
 * @returns { tree, minBar, overflow }  — every leaf has `w`; a collapsed group has `collapsed: true, w, s`
 */
export function layoutTimeBar(M, { zoom = "", wmode = "time", width = 600, cur = null } = {}) {
  const ents = zoom ? M.seq.filter((e) => e.prefix.startsWith(zoom)) : M.seq;
  const depth0 = zoom ? (zoom.match(/\//g) || []).length : 0;
  const tree = ganttTree(ents, depth0, zoom);
  const minBar = ents.length > 200 ? 3 : 6, GAP = 1, GROUP = 4, COLLAPSED = 8;
  const curP = cur != null && M.seq[cur] ? M.seq[cur].path : null;
  const groups = [];
  const walk = (t) => { for (const x of t) if (x.group) { groups.push(x); walk(x.kids); } };
  walk(tree);
  const minWidth = (t) => t.reduce((a, x) => a + (x.group ? (x.collapsed ? COLLAPSED + GAP : minWidth(x.kids) + GROUP) : minBar + GAP), 0);
  const maxDepth = groups.reduce((a, g) => Math.max(a, g.depth), -1);
  for (let d = maxDepth; d >= depth0 && minWidth(tree) > width; d--) {
    for (const g of groups) {
      if (g.depth !== d || g.collapsed) continue;
      if (curP && curP.startsWith(g.prefix)) continue;
      g.collapsed = true;
      g.s = g.flat.reduce((s, e) => worse(s, e.s), "ran");
      g.w = COLLAPSED;
    }
  }
  // widths: leaves and collapsed groups share the width (time ∝ dt, or equal)
  const leaves = [];
  const collect = (t) => { for (const x of t) { if (!x.group) leaves.push(x); else if (x.collapsed) leaves.push(x); else collect(x.kids); } };
  collect(tree);
  const dtOf = (x) => (x.group ? x.flat.reduce((a, e) => a + (e.dt || 0), 0) : x.e.dt || 0);
  const minOf = (x) => (x.group ? COLLAPSED : minBar);
  const fixed = minWidth(tree) - leaves.reduce((a, x) => a + minOf(x) + GAP, 0);
  const avail = Math.max(0, width - fixed - leaves.length * GAP);
  const eq = Math.max(minBar, Math.floor(avail / Math.max(1, leaves.length)));
  let k = 0;
  if (wmode === "time") {
    const small = new Set();
    for (let it = 0; it < 4; it++) {
      const big = leaves.filter((x) => !small.has(x));
      const sum = big.reduce((a, x) => a + dtOf(x), 0);
      if (!sum) { k = 0; break; }
      k = Math.max(0, avail - [...small].reduce((a, x) => a + minOf(x), 0)) / sum;
      for (const x of big) if (dtOf(x) * k < minOf(x)) small.add(x);
    }
  }
  for (const x of leaves) x.w = k ? Math.max(minOf(x), Math.floor(dtOf(x) * k)) : Math.max(minOf(x), eq);
  return { tree, minBar, overflow: minWidth(tree) > width, count: ents.length };
}

export const groupStatus = (M, g) => worse(g.flat.reduce((s, e) => worse(s, e.s), "ran"), iterStatus(M, g.prefix) || "ran");

// ---------------------------------------------------------------------------
// Layout sidecar (contract §5)
// ---------------------------------------------------------------------------

function canon(v) {
  if (typeof v === "number") return Number.isFinite(v) ? Math.round(v) : 0;
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v).sort()) if (v[k] !== undefined) o[k] = canon(v[k]);
    return o;
  }
  return v;
}

/** The sidecar text: keys sorted at every level (code-unit order), integers
 *  only, 2-space indent, raw characters, trailing newline. Orphan keys kept. */
export function formatLayout(layout) {
  const l = layout || {};
  return JSON.stringify(canon({ v: 1, nodes: l.nodes || {}, notes: Array.isArray(l.notes) ? l.notes : [] }), null, 2) + "\n";
}

/** Parse a sidecar leniently (bad input → empty layout, never throws). */
export function parseLayout(text) {
  try {
    const o = typeof text === "string" ? JSON.parse(text.replace(/^﻿/, "")) : text;
    if (!o || typeof o !== "object") return emptyLayout();
    const nodes = {};
    for (const [k, p] of Object.entries(o.nodes || {}))
      if (p && Number.isFinite(+p.x) && Number.isFinite(+p.y)) nodes[k] = { x: Math.round(+p.x), y: Math.round(+p.y) };
    return { v: 1, nodes, notes: Array.isArray(o.notes) ? o.notes : [] };
  } catch { return emptyLayout(); }
}
export const emptyLayout = () => ({ v: 1, nodes: {}, notes: [] });

/** Keys in the layout with no scanned step (renamed / deleted): kept, listed. */
export const orphanKeys = (scan, layout) => Object.keys((layout && layout.nodes) || {}).filter((k) => !scan.byTpl.has(k));

/**
 * Auto layout (spec §9.3 + D11 branch fan-out):
 *  - one column in code order, each scope level indented, scope open adds PAD+HEAD, close PAD;
 *  - `branch` steps fan out to the right of their predecessor, one column per
 *    branch block (a new block starts when the previous branch step's range does
 *    not end right before this marker, or when `block` differs — an optional scan
 *    field); steps of one block stack in their column;
 *  - a column taller than `maxH` wraps into a new column of the same scope.
 * @param size (tpl) → {w, h}
 */
export function autoLayout(scan, size = () => ({ w: NODE_W, h: 96 }), opts = {}) {
  const SC = scan && scan.byTpl ? scan : normalizeScan(scan);
  const GAP = opts.gap ?? 22, INDENT = PAD + 14, FAN = 48, COLGAP = 56, maxH = opts.maxH ?? 1300;
  const nodes = {};
  const root = { tpl: null, x: 24, top: 24, y: 24, right: 24, bottom: 24, last: null, fan: null };
  const stack = [root];
  const grow = (r, b) => { for (const l of stack) { l.right = Math.max(l.right, r); l.bottom = Math.max(l.bottom, b); } };
  const endFan = (lvl) => { if (lvl.fan) { lvl.y = Math.max(lvl.y, lvl.fan.bottom + GAP); lvl.fan = null; } };
  for (const st of SC.steps) {
    const chain = st.chain.map((c) => c.tpl);
    // close scopes not in this step's chain
    let common = 0;
    while (common < chain.length && stack[common + 1] && stack[common + 1].tpl === chain[common]) common++;
    while (stack.length - 1 > common) {
      const lvl = stack.pop(), parent = stack[stack.length - 1];
      endFan(lvl);
      const fb = Math.max(lvl.bottom, lvl.y - GAP) + PAD;
      parent.y = Math.max(parent.y, fb + GAP);
      parent.last = null;
      grow(lvl.right + PAD, fb);
    }
    // open scopes
    for (let d = common; d < chain.length; d++) {
      const parent = stack[stack.length - 1];
      endFan(parent);
      if (parent.y - parent.top > maxH && parent.last) { parent.x = parent.right + COLGAP; parent.y = parent.top; }
      const top = parent.y + PAD + HEAD;
      stack.push({ tpl: chain[d], x: parent.x + INDENT, top, y: top, right: parent.x + INDENT, bottom: top, last: null, fan: null });
      parent.last = null;
    }
    const lvl = stack[stack.length - 1];
    const { w, h } = size(st.tpl);
    if (st.branch && lvl.last) {
      const prev = lvl.fan && lvl.fan.lastStep;
      const sameBlock = prev && (st.block != null ? st.block === prev.block : prev.endLine + 1 >= st.line && prev.file === st.file);
      if (!lvl.fan) lvl.fan = { x: lvl.last.x + lvl.last.w + FAN, y: lvl.last.y, bottom: lvl.last.y + lvl.last.h, right: lvl.last.x + lvl.last.w };
      else if (!sameBlock) { lvl.fan.x = lvl.fan.right + FAN; lvl.fan.y = lvl.last.y; }
      nodes[st.tpl] = { x: lvl.fan.x, y: lvl.fan.y };
      lvl.fan.y += h + GAP;
      lvl.fan.right = Math.max(lvl.fan.right, lvl.fan.x + w);
      lvl.fan.bottom = Math.max(lvl.fan.bottom, lvl.fan.y - GAP);
      lvl.fan.lastStep = st;
      grow(lvl.fan.x + w, lvl.fan.y - GAP);
      continue;
    }
    endFan(lvl);
    if (lvl.y - lvl.top > maxH && lvl.last) { lvl.x = lvl.right + COLGAP; lvl.y = lvl.top; }
    nodes[st.tpl] = { x: lvl.x, y: lvl.y };
    lvl.last = { x: lvl.x, y: lvl.y, w, h };
    lvl.y += h + GAP;
    grow(lvl.x + w, lvl.y - GAP);
  }
  return { v: 1, nodes, notes: [] };
}

/** Positions for scan steps missing from the layout: below the code-order
 *  predecessor (spec §9.2). Returns the keys placed (drawn dotted until moved). */
export function placeMissing(scan, layout, size = () => ({ w: NODE_W, h: 96 })) {
  const SC = scan && scan.byTpl ? scan : normalizeScan(scan);
  const placed = [];
  let prev = null;
  for (const st of SC.steps) {
    let p = layout.nodes[st.tpl];
    if (!p) {
      p = prev ? { x: prev.x, y: prev.y + size(prev.tpl).h + 22 } : { x: 24, y: 24 };
      layout.nodes[st.tpl] = p;
      placed.push(st.tpl);
    }
    prev = { ...p, tpl: st.tpl };
  }
  return placed;
}
