//
// panel.mjs — the step map webview (P2b). Starts from
// docs/roadmap/step-map-ui/template.html minus the code pane (VS Code's own
// editor is the code view). Bundled by esbuild.mjs → out/step-map/panel.js.
//
// Sections: 1 state · 2 model glue · 3 render · 4 interaction · 5 host bridge.
// Model (pure, shared with the HMI later): ui-components/src/step-model.mjs.
// Decoder: ui-components/src/step-trace.mjs. Protocol: contract.md §4 (D8).
// Strings: ui-components/src/step-i18n.mjs (D14) — S.lang, set by `init` /
// `lang`; user names (steps, scopes, checks, instances) are never translated.
//
import { decodeTrace } from '../../../ui-components/src/step-trace.mjs';
import {
  buildModel, normalizeScan, nodeState, entryAt, reconcileFocus, focusFromEntry, chainAtFocus, gridFor, chipsFor,
  navTarget, layoutTimeBar, groupStatus, formatLayout, parseLayout, emptyLayout, autoLayout, placeMissing, orphanKeys,
  iterStatus, iterLabel, scopeChain, prefixFor, fmt, ruleText, shortFail, ms, focusLabel,
  STATUS_GLYPH, PAD, HEAD,
} from '../../../ui-components/src/step-model.mjs';
import { t, statusWords, warningText } from '../../../ui-components/src/step-i18n.mjs';
import { SHELL_I18N_ATTRS } from './shell.mjs';
// D9 overview + xi::use badges: P2c's pure helpers (no vscode import), shared
// with the CodeLens side so both show the same instances.
import { instanceOverview, useBadges } from '../../src/stepMapLens.ts';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isBad = (s) => s === 'ng' || s === 'error';
/** Follow NG (spec §5.3): after the user touches the map / its keys / the editor
 *  cursor, a failing live run does not move the view for this long. Not a setting. */
const FOLLOW_PAUSE_MS = 5000;
/** Verdict kinds that follow NG jumps to (OK, none and idle never move the view). */
const FOLLOW_KINDS = new Set(['ng', 'amber', 'crashed']);

// ---------- 1. State ------------------------------------------------------------------
const S = {
  file: '', scan: normalizeScan(null), hasScan: false, stale: false, conn: 'idle', connNote: '',
  wire: null, origin: 'live', label: '', M: buildModel(normalizeScan(null), null),
  layout: emptyLayout(), layoutFromFile: false, autoKeys: new Set(),
  sel: null, focus: {}, route: false, cur: null, timer: null, tzoom: '', wmode: 'time',
  zoom: 1, fitted: false, held: null, images: new Map(), details: true, badges: new Map(),
  lang: document.body.dataset.lang === 'en' ? 'en' : 'zh-TW',
  // follow NG (§5.3): on = setting xinsp2.stepMap.followNg; pausedUntil = Date.now() ms
  followNg: true, followPausedUntil: 0, followed: 0,
};
// ---- language (D14) ----
let ST = statusWords(S.lang);                       // status → word
const T = (k, a) => t(S.lang, k, a);
const SEP = () => T('sep.comma');
/** Re-word the static shell (shell.mjs marks each string with its key). */
function applyShellLang() {
  const A = SHELL_I18N_ATTRS;
  for (const el of document.querySelectorAll(`[${A.text}]`)) el.textContent = T(el.getAttribute(A.text));
  for (const el of document.querySelectorAll(`[${A.title}]`)) el.title = T(el.getAttribute(A.title));
  for (const el of document.querySelectorAll(`[${A.aria}]`)) el.setAttribute('aria-label', T(el.getAttribute(A.aria)));
  document.documentElement.lang = S.lang === 'en' ? 'en' : 'zh-Hant';
  document.body.dataset.lang = S.lang;
  document.title = T('panel.title');
}
function setLang(lang) {
  S.lang = lang === 'en' ? 'en' : 'zh-TW';
  ST = statusWords(S.lang);
  applyShellLang();
}
/** Tell the host what was rendered (E2E reads it through the __test hook). */
function postLang() {
  post({ type: 'lang', lang: S.lang, probe: { route: $('#btnRoute')?.textContent || '', exit: $('#exit')?.textContent || '',
    verdict: S.M.verdict.text, title: document.title } });
}
const usesOf = (st) => S.badges.get(st.tpl) || st.uses;
const overview = (scan) => instanceOverview(scan).map((n) => ({ instance: n.instance, tpl: `xi::use/${n.instance}`, file: n.file, line: n.line, count: n.uses }));

// ---------- 2. Model glue ---------------------------------------------------------------
function rebuild({ keepView = true } = {}) {
  const tr = S.wire ? decodeTrace(S.wire) : null;
  const hadTrace = !!S.M.trace;
  S.M = buildModel(S.scan, tr, { stale: S.stale, lang: S.lang });
  if (S.cur != null && (!tr || S.cur >= S.M.seq.length)) { stopPlay(); S.cur = null; }
  if (tr && (!hadTrace || !keepView)) initialView();
  else S.focus = reconcileFocus(S.M, S.focus);
  if (S.sel && !S.scan.byTpl.has(S.sel) && !isOverviewTpl(S.sel)) S.sel = null;
}
/** The failing site of the shown run (§5.3), or null on an OK run: an amber run's
 *  failing check (not the OK write), else the verdict step of an NG, else a crashed
 *  run's error step. */
function failTarget(M) {
  const v = M.trace && M.trace.verdict;
  // amber (check failed but the script wrote OK): open on the failing check, not on the OK write
  const ck = M.verdict.kind === 'amber' && v.check != null && M.trace.checks[v.check] ? M.byWire[M.trace.checks[v.check].step] : null;
  const e = ck || (v && v.step != null ? M.byWire[v.step] : null);
  const err = !e && M.trace && M.trace.crashed ? M.seq.find((x) => x.s === 'error') : null;
  const at = e || err;
  return at && (v ? v.code <= 0 || M.verdict.kind === 'amber' : true) ? at : null;
}
/** §5.3: focus = the chain of verdict.step, selection = its node; OK runs: zeros, none. */
function initialView() {
  const at = failTarget(S.M);
  if (at) {
    S.focus = focusFromEntry(S.M, at, {});
    S.sel = at.node || S.sel;
    S.revealSel = true;
  } else {
    S.focus = reconcileFocus(S.M, {});
  }
  postView();
}
// ---- follow NG (§5.3) ----
const followPaused = () => Date.now() < S.followPausedUntil;
let followTimer = null;
/** A manual interaction: no follow jump for FOLLOW_PAUSE_MS (the toolbar shows it). */
function pauseFollow() {
  const was = followPaused();
  S.followPausedUntil = Date.now() + FOLLOW_PAUSE_MS;
  clearTimeout(followTimer);
  followTimer = setTimeout(() => { followTimer = null; renderFollow(); }, FOLLOW_PAUSE_MS + 20);
  if (!was) renderFollow();
}
/** A live run just became the shown one: jump to its failing site when following. */
function maybeFollow() {
  if (!S.followNg || followPaused() || S.cur != null || S.origin !== 'live') return false;
  if (!FOLLOW_KINDS.has(S.M.verdict.kind)) return false;
  return followFail();
}
/** Move focus + selection to the failing site; the editor follows (reveal, D8). */
function followFail() {
  const at = failTarget(S.M);
  if (!at) return false;
  const focus = focusFromEntry(S.M, at, {});
  const sel = at.node || S.sel;
  const moved = sel !== S.sel || JSON.stringify(focus) !== JSON.stringify(S.focus);
  S.focus = focus; S.sel = sel; S.revealSel = true; S.followed++;
  const st = sel && S.scan.byTpl.get(sel);
  if (moved && st) post({ type: 'reveal', file: st.file, line: st.line, endLine: st.endLine, preserveFocus: true });
  postView();
  if (moved) announce(`${st ? st.name : at.path}${SEP()}${ST[at.s] || ''}`);
  return true;
}
const chainText = (e) => focusLabel(e.chain) || (e.async ? '<async>' : '');
const isOverviewTpl = (t) => typeof t === 'string' && t.startsWith('xi::use/');

// ---------- 3. Render -------------------------------------------------------------------
function render() {
  if (S.cur != null && S.tzoom && !S.M.seq[S.cur].prefix.startsWith(S.tzoom)) S.tzoom = '';
  renderBar(); renderBanner(); renderReplay(); renderDetails(); renderMap();   // map last: fit needs the final heights
}

function renderBar() {
  const M = S.M, v = M.verdict;
  const total = M.seq.length ? Math.max(...M.seq.map((e) => e.t0 + e.dt)) : 0;
  const run = M.trace ? `${T('bar.run', { run: M.trace.run })}${M.seq.length ? ` · ${ms(total)}` : ''}` : '';
  const vk = v.kind === 'crashed' ? 'error' : v.kind;
  const vg = { ok: '✓', ng: '✗', amber: '⚠', crashed: '!', none: '–', idle: '·' }[v.kind];
  const msg = v.msg && v.kind !== 'ok' ? ` · ${v.msg}` : '';
  const conn = { live: ['live', T('conn.live'), T('conn.liveTip')], nosink: ['warn', T('conn.nosink'), S.connNote || T('conn.nosinkTip')],
    stale: ['warn', T('conn.stale'), T('conn.staleTip')], idle: ['', T('conn.idle'), T('conn.idleTip')] }[S.conn] || ['', S.conn, ''];
  const rec = S.origin === 'recorded' ? `<span class="pill warn" title="${esc(T('bar.recTip'))}">REC ${esc(S.label || '')}</span>` : '';
  $('#bar').innerHTML = `
    <span class="ttl">${esc(S.file || '—')}</span><span class="muted mono">${esc(run)}</span>
    <span class="vd st-${vk}" title="${esc(v.text + (v.msg ? ' · ' + v.msg : '') + (v.src ? T('bar.src', { src: v.src }) : ''))}"><b>${vg} ${esc(v.text)}</b>${esc(msg)}</span>
    <span class="pill ${conn[0]}" title="${esc(conn[2])}">${esc(conn[1])}</span>${rec}
    <span class="sp"></span>
    <span id="focusbar">${focusBarHTML()}</span>
    ${followHTML()}
    <button id="btnRoute" aria-pressed="${S.route}" title="${esc(T('bar.routeTip'))}">${esc(T('bar.route'))}</button>
    <button id="btnAuto" title="${esc(T('bar.autoTip'))}">${esc(T('bar.auto'))}</button>
    <button id="btnDetails" aria-pressed="${S.details}" title="${esc(T('bar.detailsTip'))}">${esc(T('bar.details'))}</button>
    <button id="btnData" title="${esc(T('bar.dataTip'))}">${esc(T('bar.data'))}</button>`;
}

function followHTML() {
  const s = FOLLOW_PAUSE_MS / 1000;
  const paused = S.followNg && followPaused()
    ? `<span id="followPaused" class="pill muted" title="${esc(T('bar.followPausedTip', { s }))}">⏸ ${esc(T('bar.followPaused'))}</span>` : '';
  return `<span id="follow">${paused}<button id="btnFollow" aria-pressed="${S.followNg}" title="${esc(T('bar.followTip', { s }))}">${esc(T('bar.follow'))}</button></span>`;
}
/** Re-draw only the follow toggle + paused pill (the pause timer fires outside a render). */
function renderFollow() { const el = $('#follow'); if (el) el.outerHTML = followHTML(); }

function focusBarHTML() {
  const M = S.M;
  if (!M.trace || !M.focusScopes.length) return '';
  const parts = M.focusScopes.map((sc) => {
    const ch = chipsFor(M, sc.tpl, S.focus);
    if (!ch.list.length) return `<span class="sc"><b>${esc(sc.name)}</b><span class="muted">—</span></span>`;
    let html = chipRow(ch, sc);
    if (ch.list.length > ch.shown.length) {
      html += `<select data-scope="${esc(sc.tpl)}" aria-label="${esc(T('bar.iterAria', { scope: sc.name }))}" title="${esc(T('bar.iterAll'))}">${ch.list.map((i) =>
        `<option value="${i}"${S.focus[sc.tpl] === i ? ' selected' : ''}>${esc(sc.name)}[${i}]${iterLabelText(ch.parentPrefix, sc, i)}${ch.ng.has(i) ? ' ✗' : ''}</option>`).join('')}</select>`;
    }
    return `<span class="sc"><b>${esc(sc.name)}</b>${html}</span>`;
  });
  return `<span class="muted">${esc(T('bar.focus'))}</span>${parts.join('<span class="muted">›</span>')}`;
}
function iterLabelText(parentPrefix, sc, i) { const l = iterLabel(S.M, `${parentPrefix}${sc.name}[${i}]/`); return l ? ` ${l}` : ''; }
function chipRow(ch, sc, tabbable = true) {
  const curPre = S.cur != null ? S.M.seq[S.cur].prefix : null;
  let out = '', prev = null;
  for (const i of ch.shown) {
    if (prev != null && ch.list.indexOf(i) > ch.list.indexOf(prev) + 1) out += '<span class="gap">…</span>';
    const pre = `${ch.parentPrefix}${sc.name}[${i}]/`;
    const st = iterStatus(S.M, pre);
    const lab = iterLabel(S.M, pre);
    const cls = ['chip', isBad(st) ? st : '', S.focus[sc.tpl] === i ? 'f' : '', curPre && curPre.startsWith(pre) ? 'cur' : ''].join(' ');
    out += `<button class="${cls}"${tabbable ? '' : ' tabindex="-1"'} data-scope="${esc(sc.tpl)}" data-idx="${i}" aria-pressed="${S.focus[sc.tpl] === i}" title="${esc(pre.slice(0, -1))}${lab ? ' · ' + esc(lab) : ''}${st ? ' · ' + esc(ST[st]) : ''}">${i}${isBad(st) ? ' ' + STATUS_GLYPH[st] : ''}</button>`;
    prev = i;
  }
  return out;
}

function renderBanner() {
  const M = S.M, out = [];
  const w = (cls, glyph, head, why, btn = '') => out.push(`<div class="w ${cls}"><b>${glyph} ${esc(head)}</b><span class="why">${esc(why)}</span>${btn}</div>`);
  if (S.held) w('st-amber', '⏸', T('banner.held', { run: S.held.run }), T('banner.heldWhy'), `<button id="btnHeld">${esc(T('banner.heldBtn'))}</button>`);
  if (M.trace && M.trace.crashed) {
    const e = M.seq.find((x) => x.s === 'error');
    w('st-error', '!', T('banner.crashed'), e ? T('banner.crashedAt', { path: e.path }) : T('banner.crashedScript'));
  }
  if (S.stale) w('st-stale', '≈', T('banner.stale'), T('banner.staleWhy'));
  if (M.moved.size) w('st-stale', '≈', T('banner.moved', { n: M.moved.size }), T('banner.movedWhy'));
  if (M.trace && M.trace.trunc && M.trace.trunc.steps) {
    const tr = M.trace.trunc;
    w('st-unknown', '?', T('banner.trunc'), T('banner.truncWhy', { steps: tr.steps || 0, checks: tr.checks || 0, vals: tr.vals || 0 }));
  }
  if (M.trace && M.trace.level === 'summary') w('st-unknown', '?', T('banner.summary'), T('banner.summaryWhy'));
  if (M.unknown.length) w('st-unknown', '?', T('banner.unknown', { n: M.unknown.length }),
    T('banner.unknownWhy', { list: M.unknown.slice(0, 6).join(T('sep.list')) + (M.unknown.length > 6 ? '…' : '') }));
  if (M.verdict.kind === 'amber') w('st-amber', '⚠', M.verdict.text, T('banner.amberWhy', { msg: M.verdict.msg }));
  if (S.hasScan && !S.scan.steps.length && S.scan.uses.length)
    w('st-none', 'ⓘ', T('banner.noMarkers'), T('banner.noMarkersWhy'));
  const nw = S.scan.warnings.length;
  if (nw) w('st-unknown', '⚠', T('banner.warnings', { n: nw }), S.scan.warnings.slice(0, 2).map((x) => `L${x.line} ${warningText(x, S.lang)}`).join(T('sep.clause')) + (nw > 2 ? T('banner.warningsMore') : ''));
  $('#banner').innerHTML = out.join('');
}

// ---- map ----
let BOX = {}, FRAME = {}, MAPW = 0, MAPH = 0;
function renderMap() {
  const steps = S.scan.steps;
  const ov = !steps.length ? overview(S.scan) : [];
  $('#empty').innerHTML = !S.hasScan ? emptyBox(T('empty.noScript'), T('empty.noScriptHtml'))
    : !steps.length && !ov.length ? emptyBox(T('empty.noMarkers'), T('empty.noMarkersHtml'))
    : '';
  if (!steps.length) {
    $('#frames').innerHTML = ''; $('#notes').innerHTML = '';
    $('#nodes').innerHTML = ov.map((n) => `<div class="ov" tabindex="0" role="button" data-ov="${esc(n.tpl)}" data-inst="${esc(n.instance)}" data-file="${esc(n.file)}" data-line="${n.line}" title="xi::use(&quot;${esc(n.instance)}&quot;) · ${esc(n.file)}:${n.line}${n.count > 1 ? esc(T('ov.count', { n: n.count })) : ''} · ${esc(T('ov.tip'))}">
      <div class="nm">${esc(n.instance)}</div><div class="muted">xi::use · L${n.line}${n.count > 1 ? esc(T('ov.count', { n: n.count })) : ''}</div></div>`).join('');
    if (ov.length) $('#empty').innerHTML = '';
    overviewGeometry(ov);
    return;
  }
  $('#nodes').innerHTML = steps.map(nodeHTML).join('');
  $('#notes').innerHTML = (S.layout.notes || []).map((n) => `<div class="note" style="left:${n.x | 0}px;top:${n.y | 0}px;width:${(n.w || 200) | 0}px">${esc(n.text || '')}</div>`).join('');
  $('#frames').innerHTML = S.scan.scopes.map(frameHTML).join('');
  ensureLayout();
  layoutGeometry();
}
const emptyBox = (h, p) => `<div class="box"><b>${esc(h)}</b>${p}</div>`;

function overviewGeometry(ov) {
  const cols = Math.max(1, Math.floor((($('#mapwrap').clientWidth || 800) / S.zoom - 24) / 220));
  BOX = {};
  ov.forEach((n, i) => {
    const el = $(`#nodes [data-ov="${CSS.escape(n.tpl)}"]`);
    const x = 24 + (i % cols) * 220, y = 24 + Math.floor(i / cols) * 76;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
  });
  const rows = Math.ceil(ov.length / cols);
  setMapSize(24 + Math.min(cols, ov.length) * 220 + 24, 24 + rows * 76 + 24);
  $('#route').innerHTML = '';
}

function ensureLayout() {
  const size = (tpl) => { const el = nodeEl(tpl); return { w: el ? el.offsetWidth : 196, h: el ? el.offsetHeight : 96 }; };
  if (!S.layoutFromFile && !S.userMoved && S.scan.steps.length) {
    // No sidecar yet: everything is auto, nothing dotted; the file is created on
    // the first drag. Until then the auto layout follows the nodes' LIVE sizes —
    // a node grows when a run fills in values, checks, grids and thumbnails, so a
    // layout measured on the idle map (panel opened before the first run) overlaps.
    const L = autoLayout(S.scan, size);
    S.layout = { ...S.layout, nodes: L.nodes };
  } else {
    for (const k of placeMissing(S.scan, S.layout, size)) S.autoKeys.add(k);
  }
}
const nodeEl = (tpl) => $(`#nodes .node[data-tpl="${CSS.escape(tpl)}"]`);

function nodeHTML(st) {
  const M = S.M;
  const ns = nodeState(M, st.tpl, S.focus, S.cur);
  const e = ns.e;
  const future = S.cur != null && (ns.future || !e);
  const status = ns.status;
  const cur = S.cur != null && e && e.i === S.cur;
  const showOrd = (S.route || S.cur != null) && M.firstOrd.get(st.tpl);
  const cls = ['node', `st-${status}`, S.sel === st.tpl ? 'sel' : '', cur ? 'cur' : '', future && !cur ? 'dim' : '',
    ['notrun', 'unknown', 'stale'].includes(status) ? status : '', isBad(status) && !future ? 'bad' : '', S.autoKeys.has(st.tpl) ? 'auto' : ''].join(' ');
  const head = showOrd
    ? `<span class="dot ord st-${status}" aria-hidden="true">${M.firstOrd.get(st.tpl)}</span>`
    : `<span class="dot st-${status}" aria-hidden="true">${STATUS_GLYPH[status] || ''}</span>`;
  let sub, rows = [];
  const word = `<span class="ink st-${status}">${esc(ST[status])}</span>`;
  if (status === 'idle') sub = `${word}`;
  else if (['notrun', 'unknown', 'stale'].includes(status)) sub = `${word}${ns.why && status !== 'notrun' ? ` · ${esc(shortWhy(status))}` : ''}`;
  else if (!e) sub = `${word} · ${esc(focusLabel(chainAtFocus(M, st.tpl, S.focus).map((c) => ({ ...c, idx: c.idx }))).replace(/ › /g, '›'))}`;
  else if (future && !cur) sub = `<span class="ink st-future">${esc(ST.future)}</span> · ${esc(focusLabel(e.chain).replace(/ › /g, '›'))}`;
  else {
    sub = `${word} · ${ms(e.dt)}${chainText(e) ? ' · ' + esc(chainText(e).replace(/ › /g, '›')) : ''}${e.k > 1 ? ` · ~${e.k}` : ''}`;
    for (const v of e.vals) rows.push(`<div class="kv"><span class="k">${esc(v.k)}</span><span class="v">${esc(fmt(v.v))}</span></div>`);
    for (const c of e.checks) rows.push(`<div class="kv ${c.ok ? 'good' : 'bad'}" title="${esc(c.name)} ${esc(fmt(c.v))} ${esc(ruleText(c.op, c.lim, c.ok, S.lang))}"><span class="k">${c.ok ? '✓' : '✗'} ${esc(c.name)}</span><span class="v">${esc(fmt(c.v))}${c.ok ? '' : ' ' + esc(shortFail(c, S.lang))}</span></div>`);
  }
  // failing rows first, then values, capped at 3 + "+n"
  rows.sort((a, b) => (b.includes('kv bad') ? 1 : 0) - (a.includes('kv bad') ? 1 : 0));
  const more = rows.length > 3 ? `<div class="more">${esc(T('node.moreRows', { n: rows.length - 3 }))}</div>` : '';
  const img = e && !future ? e.shows.find((x) => x.t === 'image' && S.images.has(`${e.path}|${x.k}`)) : null;
  const thumb = img ? `<img class="thumb" alt="${esc(img.k)}" src="${S.images.get(`${e.path}|${img.k}`).image}">` : '';
  const uses = usesOf(st);
  const badges = uses.length ? `<div class="badges">${uses.map((u) => `<span class="badge" title="xi::use(&quot;${esc(u)}&quot;)">${esc(u)}</span>`).join('')}</div>` : '';
  const aria = T('node.aria', { name: st.name, status: ST[status], extra: e ? `${SEP()}${ms(e.dt)}${SEP()}${e.path}` : '', line: st.line });
  return `<div class="${cls}" tabindex="0" role="button" aria-label="${esc(aria)}" data-tpl="${esc(st.tpl)}" title="${esc(st.tpl)} · ${esc(st.file)}:${st.line}–${st.endLine}${S.autoKeys.has(st.tpl) ? esc(T('node.auto')) : ''}">
    <div class="t">${head}<span class="nm">${esc(st.name)}</span><span class="l">${st.file !== S.scan.file ? esc(st.file.split('/').pop()) + ':' : 'L'}${st.line}</span></div>
    <div class="sub">${sub}</div>${rows.slice(0, 3).join('')}${more}${thumb}${badges}${gridHTML(st)}</div>`;
}
const shortWhy = (s) => T(s === 'stale' ? 'node.why.stale' : S.M.trace && S.M.trace.crashed ? 'node.why.crashed' : S.M.trace && S.M.trace.level === 'summary' ? 'node.why.summary' : 'node.why.trunc');

function gridHTML(st) {
  const g = gridFor(S.M, st.tpl, S.focus, S.cur);
  if (!g || !g.rows.length) return '';
  const hasLabel = g.rows.some((r) => r.label);
  const cols = g.cols + (g.rows.some((r) => r.more) ? 1 : 0);
  const cw = g.compact ? 6 : 12;
  let html = `<div class="it${g.compact ? ' c' : ''}" style="grid-template-columns:${hasLabel ? 'auto ' : ''}repeat(${g.cols},${cw}px)${cols > g.cols ? ' auto' : ''}">`;
  for (const r of g.rows) {
    if (hasLabel) html += `<span class="rl">${esc(r.label || '')}</span>`;
    for (let c = 0; c < g.cols; c++) {
      const x = r.cells[c];
      if (!x) { html += '<span class="cell none"></span>'; continue; }
      const cls = ['cell', `st-${x.s}`, x.f ? 'f' : '', x.cur ? 'cur' : '', x.fut ? 'fut' : ''].join(' ');
      html += `<span class="${cls}" data-path="${esc(x.path)}" title="${esc(x.path)} · ${esc(ST[x.s])}">${g.compact ? '' : isBad(x.s) ? STATUS_GLYPH[x.s] : ''}</span>`;
    }
    if (cols > g.cols) html += `<span class="mr">${r.more ? `+${r.more}` : ''}</span>`;
  }
  if (g.moreRows) html += `<span class="xr">${esc(T('node.gridMore', { n: g.moreRows }))}</span>`;
  return html + '</div>';
}

function frameHTML(sc) {
  const M = S.M;
  const ch = M.scopeOfTpl.has(sc.tpl) ? chipsFor(M, sc.tpl, S.focus, 7) : { list: [], shown: [], ng: new Set(), parentPrefix: null };
  const under = ch.parentPrefix ? `<span class="muted">${esc(T('frame.under', { parent: ch.parentPrefix.slice(0, -1) }))}</span>` : '';
  const bad = ch.list.some((i) => ch.ng.has(i));
  return `<div class="frame${bad ? ' ng' : ''}" data-scope="${esc(sc.tpl)}"><div class="fh" title="${esc(T('frame.dragTip'))} · ${esc(sc.file)}:${sc.line}–${sc.endLine}">
    <span class="fn">↻ ${esc(sc.name)}</span><span class="muted">×${ch.list.length}</span>${under}${M.trace ? chipRow(ch, sc, false) : ''}</div></div>`;
}

function layoutGeometry() {
  BOX = {};
  for (const el of document.querySelectorAll('#nodes .node')) {
    const p = S.layout.nodes[el.dataset.tpl] || { x: 24, y: 24 };
    el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
    const w = el.offsetWidth, h = el.offsetHeight;
    BOX[el.dataset.tpl] = { l: p.x, t: p.y, r: p.x + w, b: p.y + h, cx: p.x + w / 2, cy: p.y + h / 2, hw: w / 2, hh: h / 2 };
  }
  FRAME = {};
  const deep = [...S.scan.scopes].sort((a, b) => b.depth - a.depth);
  for (const sc of deep) {
    const rects = S.scan.steps.filter((s) => s.scope === sc.tpl).map((s) => BOX[s.tpl])
      .concat(S.scan.scopes.filter((c) => c.parent === sc.tpl).map((c) => FRAME[c.tpl])).filter(Boolean);
    const el = $(`#frames .frame[data-scope="${CSS.escape(sc.tpl)}"]`);
    if (!rects.length) { if (el) el.style.display = 'none'; continue; }
    const l = Math.min(...rects.map((r) => r.l)) - PAD, t = Math.min(...rects.map((r) => r.t)) - PAD - HEAD;
    const r = Math.max(...rects.map((r) => r.r)) + PAD, b = Math.max(...rects.map((r) => r.b)) + PAD;
    FRAME[sc.tpl] = { l, t, r, b };
    Object.assign(el.style, { left: `${l}px`, top: `${t}px`, width: `${r - l}px`, height: `${b - t}px` });
  }
  const all = [...Object.values(BOX), ...Object.values(FRAME)];
  for (const n of S.layout.notes || []) all.push({ r: (n.x | 0) + (n.w || 200), b: (n.y | 0) + 60 });
  setMapSize(Math.max(200, ...all.map((r) => r.r)) + 40, Math.max(120, ...all.map((r) => r.b)) + 40);
  if (!S.fitted && all.length) { S.fitted = true; const z = fitZoom(); if (z < 0.95) applyZoom(Math.max(0.75, z), true); }
  drawRoute();
  if (S.revealSel) { S.revealSel = false; if (S.sel) scrollNodeIntoView(S.sel); }
}
function setMapSize(W, H) {
  MAPW = W; MAPH = H;
  Object.assign($('#map').style, { width: `${W}px`, height: `${H}px` });
  const svg = $('#route'); svg.setAttribute('width', W); svg.setAttribute('height', H);
  applyZoom(S.zoom, true);
}

// ---- zoom (D11 fit / zoom) ----
function fitZoom() {
  const wrap = $('#mapwrap');
  const z = Math.min((wrap.clientWidth - 16) / MAPW, (wrap.clientHeight - 16) / MAPH);
  return Math.max(0.2, Math.min(1, Math.floor(z * 100) / 100));
}
function applyZoom(z, quiet = false, anchor = null) {
  const wrap = $('#mapwrap');
  const old = S.zoom;
  S.zoom = Math.max(0.2, Math.min(2, z));
  $('#map').style.transform = `scale(${S.zoom})`;
  Object.assign($('#sizer').style, { width: `${Math.ceil(MAPW * S.zoom)}px`, height: `${Math.ceil(MAPH * S.zoom)}px` });
  const zl = $('#mapctl .zl'); if (zl) zl.textContent = `${Math.round(S.zoom * 100)}%`;
  if (anchor && old !== S.zoom) {
    const k = S.zoom / old;
    wrap.scrollLeft = (wrap.scrollLeft + anchor.x) * k - anchor.x;
    wrap.scrollTop = (wrap.scrollTop + anchor.y) * k - anchor.y;
  }
  if (!quiet) saveUi();
}
function scrollNodeIntoView(tpl) {
  const b = BOX[tpl], wrap = $('#mapwrap');
  if (!b) return;
  const z = S.zoom, vw = wrap.clientWidth, vh = wrap.clientHeight;
  if (b.l * z < wrap.scrollLeft || b.r * z > wrap.scrollLeft + vw) wrap.scrollLeft = Math.max(0, b.cx * z - vw / 2);
  if (b.t * z < wrap.scrollTop || b.b * z > wrap.scrollTop + vh) wrap.scrollTop = Math.max(0, b.cy * z - vh / 2);
}

// ---- route (spec §7) ----
function drawRoute() {
  const svg = $('#route'), M = S.M;
  if (!(S.route || S.cur != null) || !M.trace) { svg.innerHTML = ''; return; }
  const cs = getComputedStyle(document.body);
  const COL = { route: cs.getPropertyValue('--route').trim(), cur: cs.getPropertyValue('--cur').trim(), nr: cs.getPropertyValue('--nr').trim() };
  const curKey = S.cur > 0 ? edgeKeyAt(S.cur) : null;
  let out = '';
  for (const e of M.edges) {
    const A = BOX[e.a], B = BOX[e.b];
    if (!A || !B) continue;
    const state = S.cur == null ? 'on' : e.key === curKey ? 'cur' : e.first != null && e.first <= S.cur ? 'on' : 'off';
    const col = state === 'cur' ? COL.cur : e.stub ? COL.nr : COL.route;
    const op = state === 'off' ? 0.2 : 0.95, w = state === 'cur' ? 2.6 : 1.6;
    const dash = e.stub ? '3 4' : e.back ? '6 4' : '';
    const stroke = `fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ''}`;
    const scName = e.scope ? (M.scopeOfTpl.get(e.scope) || {}).name : null;
    if (e.back && e.scope && FRAME[e.scope]) {
      const F = FRAME[e.scope], yb = F.b - 9, xl = F.l + 9, r = 8;
      const d = `M ${A.cx} ${A.b} L ${A.cx} ${yb - r} Q ${A.cx} ${yb} ${A.cx - r} ${yb} L ${xl + r} ${yb} Q ${xl} ${yb} ${xl} ${yb - r} L ${xl} ${B.cy + r} Q ${xl} ${B.cy} ${xl + r} ${B.cy} L ${B.l} ${B.cy}`;
      out += `<path d="${d}" ${stroke}/>` + arrow(B.l, B.cy, 1, 0, col, op) + arrow((A.cx + xl) / 2, yb, -1, 0, col, op);
      const curIdx = state === 'cur' ? (M.seq[S.cur].chain.find((c) => c.tpl === e.scope) || {}).idx : null;
      const label = T('route.next', { scope: scName }) + (curIdx != null ? ` → ${scName}[${curIdx}]` : T('route.backN', { n: e.n }));
      out += `<text x="${(A.cx + xl) / 2}" y="${yb + 13}" text-anchor="middle"${state === 'cur' ? ` style="fill:${COL.cur}"` : ''}>${esc(label)}</text>`;
    } else {
      const dx = B.cx - A.cx, dy = B.cy - A.cy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      const ta = Math.min(A.hw / Math.abs(ux || 1e-9), A.hh / Math.abs(uy || 1e-9));
      const tb = Math.min(B.hw / Math.abs(ux || 1e-9), B.hh / Math.abs(uy || 1e-9));
      if (ta + tb >= len) continue;
      const x1 = A.cx + ux * ta, y1 = A.cy + uy * ta, x2 = B.cx - ux * tb, y2 = B.cy - uy * tb;
      out += `<path d="M ${x1} ${y1} L ${x2} ${y2}" ${stroke}/>` + arrow((x1 + x2) / 2, (y1 + y2) / 2, ux, uy, col, op);
      if (e.stub) out += Math.abs(uy) < 0.5
        ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" text-anchor="middle">${esc(ST.notrun)}</text>`
        : `<text x="${(x1 + x2) / 2 + 8}" y="${(y1 + y2) / 2}" text-anchor="start">${esc(ST.notrun)}</text>`;
    }
  }
  svg.innerHTML = out;
}
function edgeKeyAt(i) {
  const seq = S.M.seq.filter((e) => e.node && !e.async);
  const k = seq.findIndex((e) => e.i === i);
  return k > 0 ? `${seq[k - 1].node}>${seq[k].node}` : null;
}
function arrow(x, y, ux, uy, col, op) {
  const s = 6, px = -uy, py = ux;
  return `<path d="M ${x + ux * s} ${y + uy * s} L ${x - ux * s + px * s * 0.7} ${y - uy * s + py * s * 0.7} L ${x - ux * s - px * s * 0.7} ${y - uy * s - py * s * 0.7} Z" fill="${col}" opacity="${op}"/>`;
}

// ---- replay bar (spec §8; clamped per D11) ----
function renderReplay() {
  const M = S.M, track = $('#track');
  const has = M.seq.length > 0;
  $('#replay').hidden = !has;
  if (!has) { track.innerHTML = ''; return; }
  const width = Math.max(240, track.clientWidth - 8);
  const lay = layoutTimeBar(M, { zoom: S.tzoom, wmode: S.wmode, width, cur: S.cur });
  const bar = (x) => {
    const e = x.e;
    const cls = ['bar', `st-${e.s}`, S.cur != null && e.i > S.cur ? 'fut' : '', S.cur === e.i ? 'cur' : ''].join(' ');
    return `<div class="${cls}" data-i="${e.i}" style="width:${x.w}px" title="${e.i + 1}. ${esc(e.path)} · ${ms(e.dt)} · ${esc(ST[e.s])}"></div>`;
  };
  const curP = S.cur != null ? M.seq[S.cur].path : null;
  const html = (t) => t.map((x) => {
    if (!x.group) return bar(x);
    const gs = groupStatus(M, x);
    const lab = `${x.name}${x.idx != null ? ' ' + x.idx : ''}`;
    if (x.collapsed) return `<div class="cbar st-${gs}" style="width:${x.w}px" data-zoom="${esc(x.prefix)}" title="${esc(T('replay.groupTip', { prefix: x.prefix.slice(0, -1), n: x.flat.length, status: ST[gs] }))}"></div>`;
    const hasCur = curP && curP.startsWith(x.prefix);
    return `<div class="grp${isBad(gs) ? ' ' + gs : ''}${hasCur ? ' hascur' : ''}"><div class="gl" data-zoom="${esc(x.prefix)}" title="${esc(T('replay.only', { prefix: x.prefix.slice(0, -1) }))}">${esc(lab)}${isBad(gs) ? ' ✗' : ''}</div><div class="gk">${html(x.kids)}</div></div>`;
  }).join('');
  track.innerHTML = `<div class="row">${html(lay.tree)}</div>`;
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', String(M.seq.length));
  track.setAttribute('aria-valuenow', String(S.cur == null ? 0 : S.cur + 1));
  const e = S.cur != null ? M.seq[S.cur] : null;
  track.setAttribute('aria-valuetext', e ? `${S.cur + 1} / ${M.seq.length} ${e.path}` : T('replay.idle'));
  $('#pos').innerHTML = e ? `${S.cur + 1} / ${M.seq.length} · <span class="ink st-${e.s}">${esc(ST[e.s])}</span> ${esc(e.path)} · t=${ms(e.t0)}`
    : esc(T('replay.hint', { n: M.seq.length }));
  $('#play').textContent = S.timer ? '❚❚' : '▶';
  $('#exit').disabled = S.cur == null;
  $('#tzoom').innerHTML = S.tzoom ? `${esc(T('replay.only', { prefix: S.tzoom.slice(0, -1) }))} <button id="unzoom">${esc(T('replay.all'))}</button>` : '';
  $('#wmode').textContent = T(S.wmode === 'time' ? 'replay.wTime' : 'replay.wEqual');
  const cb = track.querySelector('.bar.cur');
  if (cb) { const tr = track.getBoundingClientRect(), r = cb.getBoundingClientRect(); if (r.left < tr.left || r.right > tr.right) track.scrollLeft += r.left - tr.left - tr.width / 2; }
}

// ---- details ----
function renderDetails() {
  const box = $('#details'), M = S.M;
  const st = S.sel && S.scan.byTpl.get(S.sel);
  if (!st) {
    const orphans = orphanKeys(S.scan, S.layout);
    const v = M.verdict;
    box.innerHTML = `<div class="hd"><span class="p">${esc(S.file || '—')}</span><span class="muted">${esc(T('det.counts', { steps: S.scan.steps.length, scopes: S.scan.scopes.length }))}${M.trace ? esc(T('det.ranCount', { n: M.seq.length })) : ''}</span></div>
      <div class="col"><h4>${esc(T('det.verdict'))}</h4><div class="ink st-${v.kind === 'crashed' ? 'error' : v.kind}">${esc(v.text)}${v.msg && v.msg !== v.text ? ' · ' + esc(v.msg) : ''}</div>
      ${S.scan.warnings.length ? `<h4>${esc(T('det.warnings'))}</h4>${S.scan.warnings.map((w) => `<div class="warnline">${esc(w.file)}:${w.line} ${esc(warningText(w, S.lang))}</div>`).join('')}` : ''}</div>
      <div class="col">${orphans.length ? `<h4>${esc(T('det.orphans'))}</h4><div class="mono">${orphans.map(esc).join(esc(T('sep.list')))}</div>` : ''}
      <div class="muted" style="margin-top:8px">${esc(T('det.help'))}</div></div>`;
    return;
  }
  const ns = nodeState(M, st.tpl, S.focus, S.cur);
  const e = ns.e && !(S.cur != null && ns.future) ? ns.e : null;
  const status = S.cur != null && ns.future ? 'future' : ns.status;
  const list = M.inst.get(st.tpl) || [];
  const CAP = 200;
  const rows = list.slice(0, CAP).map((x) => {
    const first = x.checks[0] ? `${x.checks[0].ok ? '✓' : '✗'} ${fmt(x.checks[0].v)}` : x.vals[0] ? `${x.vals[0].k} ${fmt(x.vals[0].v)}` : '';
    const cls = ['click', x === ns.e ? 'f' : '', S.cur === x.i ? 'cur' : ''].join(' ');
    return `<tr class="${cls}" tabindex="0" data-path="${esc(x.path)}"><td>${esc(chainText(x) || '—')}${x.k > 1 ? ` ~${x.k}` : ''}</td><td>${ms(x.dt)}</td><td><span class="stw st-${x.s}">${STATUS_GLYPH[x.s]} ${esc(ST[x.s])}</span></td><td>${esc(first)}</td></tr>`;
  }).join('');
  box.innerHTML = `<div class="hd">
      <span class="dot st-${status}" aria-hidden="true">${STATUS_GLYPH[status] || ''}</span>
      <span class="p">${esc(e ? e.path : st.tpl)}</span>
      <span class="stw st-${status}">${esc(ST[status])}</span>
      <span class="muted">${e ? `${ms(e.dt)} · ${esc(T('det.start', { t: ms(e.t0) }))} · ` : ''}${esc(st.file)}:${st.line}–${st.endLine}</span>
      ${usesOf(st).map((u) => `<span class="badge">${esc(u)}</span>`).join('')}
      <span class="sp"></span><button id="reveal">${esc(T('det.reveal'))}</button></div>
    <div class="col">
      <h4>${esc(T('det.values', { at: e ? chainText(e) || T('det.thisRun') : '—' }))}</h4>
      ${e && e.vals.length ? `<table>${e.vals.map((v) => `<tr><td>${esc(v.k)}</td><td>${esc(fmt(v.v))}</td></tr>`).join('')}</table>` : `<div class="muted">${esc(T('det.nothing'))}</div>`}
      <h4>${esc(T('det.checks'))}</h4>
      ${e && e.checks.length ? `<table><tr><th>${esc(T('det.thName'))}</th><th>${esc(T('det.thValue'))}</th><th>${esc(T('det.thRule'))}</th><th>${esc(T('det.thResult'))}</th><th>${esc(T('det.thCode'))}</th></tr>${e.checks.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(fmt(c.v))}${c.unit ? ' ' + esc(c.unit) : ''}</td><td>${esc(ruleText(c.op, c.lim, true, S.lang))}</td><td><span class="stw st-${c.ok ? 'ok' : 'ng'}">${c.ok ? '✓ OK' : '✗ NG'}</span></td><td>${c.code ?? ''}</td></tr>`).join('')}</table>` : `<div class="muted">${esc(T('det.nothing'))}</div>`}
      ${['notrun', 'unknown', 'stale'].includes(status) ? `<h4>${esc(T('det.whyNone'))}</h4><div class="ink st-${status}">${esc(ST[status])}${ns.why ? ' — ' + esc(ns.why) : status === 'notrun' ? ' — ' + esc(T('det.notrunWhy')) : ''}</div>` : ''}
    </div>
    <div class="col iters"><h4>${esc(T('det.iters', { n: list.length }))}</h4>
      ${rows ? `<table><tr><th>${esc(T('det.thIter'))}</th><th>${esc(T('det.thTime'))}</th><th>${esc(T('det.thStatus'))}</th><th>${esc(T('det.thVal'))}</th></tr>${rows}</table>${list.length > CAP ? `<div class="muted">${esc(T('node.moreRows', { n: list.length - CAP }))}</div>` : ''}` : `<div class="muted">${esc(ST[status])}</div>`}</div>`;
  const row = box.querySelector('tr.cur') || box.querySelector('tr.f');
  const sc = row && (row.closest('.iters').scrollHeight > row.closest('.iters').clientHeight + 1 ? row.closest('.iters') : box);
  if (row && sc) { const br = sc.getBoundingClientRect(), rr = row.getBoundingClientRect(); if (rr.top < br.top || rr.bottom > br.bottom) sc.scrollTop += rr.top - br.top - br.height / 2; }
}
function announce(text) { const el = $('#live'); if (el && el.textContent !== text) el.textContent = text; }

// ---------- 4. Interaction ---------------------------------------------------------------
function select(tpl, { reveal = true, fromHost = false } = {}) {
  const st = S.scan.byTpl.get(tpl);
  if (!st) return;
  S.sel = tpl;
  if (S.cur != null && !fromHost) {   // in replay, selecting a node moves the playhead to it
    const e = entryAt(S.M, tpl, S.focus, S.cur) || (S.M.inst.get(tpl) || [])[0];
    if (e) return goto(e.i);
  }
  if (reveal && !fromHost) post({ type: 'reveal', file: st.file, line: st.line, endLine: st.endLine, preserveFocus: true });
  post({ type: 'select', tpl });
  announce(`${st.name}${SEP()}${ST[nodeState(S.M, tpl, S.focus, S.cur).status]}`);
  render();
}
function setFocus(scopeTpl, idx) {
  if (!S.M.scopeOfTpl.has(scopeTpl)) return;
  if (S.cur != null) {   // in replay: same step in that iteration, else the iteration's first entry
    const chain = scopeChain(S.M, scopeTpl);
    const pre = `${prefixFor(chain.slice(0, -1), S.focus) ?? ''}${chain[chain.length - 1].name}[${idx}]/`;
    const curNode = S.M.seq[S.cur].node;
    const e = S.M.seq.find((x) => x.node === curNode && x.prefix.startsWith(pre)) || S.M.seq.find((x) => x.prefix.startsWith(pre));
    if (e) return goto(e.i);
  }
  S.focus = reconcileFocus(S.M, { ...S.focus, [scopeTpl]: idx });
  postView();
  render();
}
function focusPath(p) {
  const e = S.M.byPath.get(p);
  if (!e) return;
  if (S.cur != null) return goto(e.i);
  S.focus = focusFromEntry(S.M, e, S.focus);
  if (e.node) S.sel = e.node;
  postView();
  render();
}
function goto(i) {
  const M = S.M;
  S.cur = Math.max(0, Math.min(M.seq.length - 1, i));
  const e = M.seq[S.cur];
  S.focus = focusFromEntry(M, e, S.focus);
  if (e.node) {
    S.sel = e.node;
    const st = S.scan.byTpl.get(e.node);
    if (st) postThrottled('reveal', { type: 'reveal', file: st.file, line: st.line, endLine: st.endLine, preserveFocus: true });
  }
  postView();
  render();
  if (e.node) scrollNodeIntoView(e.node);
  announce(`${S.cur + 1} / ${M.seq.length}${SEP()}${e.path}${SEP()}${ST[e.s]}`);
}
function exitReplay() {
  stopPlay(); S.cur = null; S.tzoom = '';
  if (S.held) { const h = S.held; S.held = null; S.wire = h; rebuild(); }
  postView(); render();
}
function stopPlay() { if (S.timer) clearInterval(S.timer); S.timer = null; }
function togglePlay() {
  if (!S.M.seq.length) return;
  if (S.timer) { stopPlay(); renderReplay(); return; }
  if (S.cur == null || S.cur >= S.M.seq.length - 1) goto(0);
  S.timer = setInterval(() => { if (S.cur >= S.M.seq.length - 1) { stopPlay(); renderReplay(); } else goto(S.cur + 1); }, 650);
  renderReplay();
}
function nav(kind) {
  const to = navTarget(S.M, kind, S.cur, S.sel);
  if (to == null) return;
  stopPlay();
  goto(to);
}

// pointer: nodes, frames, chips, cells, canvas pan
let drag = null;
const mapwrap = () => $('#mapwrap');
function onMapDown(ev) {
  if (ev.button !== 0) return;
  const chip = ev.target.closest('.chip');
  if (chip) { setFocus(chip.dataset.scope, +chip.dataset.idx); return; }
  const cell = ev.target.closest('.cell[data-path]');
  if (cell) { focusPath(cell.dataset.path); return; }
  const ovn = ev.target.closest('.ov');
  if (ovn) {
    if (ev.altKey) post({ type: 'reveal', file: ovn.dataset.file, line: +ovn.dataset.line, endLine: +ovn.dataset.line, preserveFocus: true });
    else post({ type: 'openInstance', instance: ovn.dataset.inst });
    return;
  }
  const node = ev.target.closest('.node'), fh = ev.target.closest('.fh');
  if (!node && !fh) {   // empty canvas / frame body: pan
    drag = { pan: true, x: ev.clientX, y: ev.clientY, sl: mapwrap().scrollLeft, st: mapwrap().scrollTop };
    mapwrap().classList.add('panning');
    mapwrap().setPointerCapture(ev.pointerId);
    return;
  }
  const keys = node ? [node.dataset.tpl] : S.scan.steps.filter((s) => s.tpl.startsWith(fh.parentElement.dataset.scope + '/')).map((s) => s.tpl);
  drag = { x: ev.clientX, y: ev.clientY, keys, start: keys.map((k) => ({ ...S.layout.nodes[k] })), moved: false, tpl: node && node.dataset.tpl };
  mapwrap().setPointerCapture(ev.pointerId);
}
function onMapMove(ev) {
  if (!drag) return;
  if (drag.pan) { mapwrap().scrollLeft = drag.sl - (ev.clientX - drag.x); mapwrap().scrollTop = drag.st - (ev.clientY - drag.y); return; }
  const dx = (ev.clientX - drag.x) / S.zoom, dy = (ev.clientY - drag.y) / S.zoom;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  drag.moved = true;
  S.userMoved = true;
  drag.keys.forEach((k, j) => { S.layout.nodes[k] = { x: Math.max(0, Math.round(drag.start[j].x + dx)), y: Math.max(0, Math.round(drag.start[j].y + dy)) }; S.autoKeys.delete(k); });
  layoutGeometry();
}
function onMapUp() {
  if (!drag) return;
  const d = drag; drag = null;
  mapwrap().classList.remove('panning');
  if (d.pan) return;
  if (d.moved) { for (const k of d.keys) nodeEl(k)?.classList.remove('auto'); scheduleSave(); }
  else if (d.tpl) select(d.tpl);
}

function onKey(ev) {
  if ($('#dlg').open) return;
  if (!['Shift', 'Control', 'Alt', 'Meta'].includes(ev.key)) pauseFollow();   // reading: don't yank (§5.3)
  const t = ev.target;
  if (t.closest && t.closest('input,textarea,select')) return;
  const k = ev.key, mod = ev.ctrlKey || ev.metaKey;
  const node = t.closest && t.closest('.node');
  // Alt+arrows: move the focused node (8 px, Shift 32 px) — D11
  if (ev.altKey && node && k.startsWith('Arrow')) {
    ev.preventDefault();
    const step = ev.shiftKey ? 32 : 8, tpl = node.dataset.tpl, p = S.layout.nodes[tpl];
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
    S.layout.nodes[tpl] = { x: Math.max(0, p.x + d[0]), y: Math.max(0, p.y + d[1]) };
    S.userMoved = true;
    S.autoKeys.delete(tpl); node.classList.remove('auto');
    layoutGeometry(); scheduleSave();
    return;
  }
  if ((k === 'Enter' || (k === ' ' && node)) && (node || t.closest?.('.ov'))) {
    ev.preventDefault();
    if (node) select(node.dataset.tpl);
    else {
      const o = t.closest('.ov');
      if (ev.altKey) post({ type: 'reveal', file: o.dataset.file, line: +o.dataset.line, endLine: +o.dataset.line, preserveFocus: false });
      else post({ type: 'openInstance', instance: o.dataset.inst });
    }
    return;
  }
  if (k === 'Enter' && t.closest && t.closest('tr[data-path]')) { focusPath(t.closest('tr[data-path]').dataset.path); return; }
  let kind = null;
  if (k === 'ArrowRight' || k === 'ArrowLeft') {     // arrows = replay navigation (D11)
    const dir = k === 'ArrowRight' ? 'Next' : 'Prev';
    kind = mod ? `iter${dir}` : ev.shiftKey ? `same${dir}` : dir.toLowerCase();
  } else if (k === 'n' || k === 'N') kind = ev.shiftKey ? 'ngPrev' : 'ngNext';
  else if (k === 'Home') kind = 'first';
  else if (k === 'End') kind = 'last';
  else if (k === ' ' && t.tagName !== 'BUTTON') { ev.preventDefault(); togglePlay(); return; }
  else if (k === 'Escape' && S.cur != null) { ev.preventDefault(); exitReplay(); return; }
  else if (!mod && (k === '+' || k === '=')) { applyZoom(S.zoom * 1.2); drawRoute(); return; }
  else if (!mod && k === '-') { applyZoom(S.zoom / 1.2); return; }
  else if (!mod && k === '0') { applyZoom(fitZoom()); return; }
  if (kind) { ev.preventDefault(); nav(kind); }
}

let saveTimer = null;
function scheduleSave() {   // contract §5: written 500 ms after the last drag
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { S.layoutFromFile = true; post({ type: 'saveLayout', file: S.file, text: formatLayout(S.layout) }); }, 500);
}

function showDialog(title, text) { $('#dlgT').textContent = title; $('#dlgP').textContent = text; $('#dlg').showModal(); }

function wire() {
  const map = $('#mapwrap');
  map.addEventListener('pointerdown', onMapDown);
  map.addEventListener('pointermove', onMapMove);
  map.addEventListener('pointerup', onMapUp);
  map.addEventListener('pointercancel', onMapUp);
  map.addEventListener('wheel', (ev) => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    ev.preventDefault();
    const r = map.getBoundingClientRect();
    applyZoom(S.zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1), false, { x: ev.clientX - r.left, y: ev.clientY - r.top });
  }, { passive: false });
  $('#mapctl').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.z === 'in') applyZoom(S.zoom * 1.2);
    else if (b.dataset.z === 'out') applyZoom(S.zoom / 1.2);
    else if (b.dataset.z === 'one') applyZoom(1);
    else if (b.dataset.z === 'fit') applyZoom(fitZoom());
  });
  $('#replay').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.nav) nav(b.dataset.nav);
    else if (b.id === 'play') togglePlay();
    else if (b.id === 'exit') exitReplay();
    else if (b.id === 'unzoom') { S.tzoom = ''; renderReplay(); }
    else if (b.id === 'wmode') { S.wmode = S.wmode === 'time' ? 'equal' : 'time'; renderReplay(); saveUi(); }
  });
  let scrub = null;
  const track = $('#track');
  track.addEventListener('pointerdown', (ev) => {
    const z = ev.target.closest('[data-zoom]');
    if (z) { S.tzoom = z.dataset.zoom; renderReplay(); return; }
    scrub = [...track.querySelectorAll('.bar')].map((el) => { const r = el.getBoundingClientRect(); return { i: +el.dataset.i, l: r.left, r: r.right }; });
    track.setPointerCapture(ev.pointerId);
    stopPlay();
    scrubTo(ev.clientX);
  });
  track.addEventListener('pointermove', (ev) => { if (scrub) scrubTo(ev.clientX); });
  track.addEventListener('pointerup', () => (scrub = null));
  track.addEventListener('pointercancel', () => (scrub = null));
  function scrubTo(x) {
    if (!scrub.length) return;
    let best = scrub[0], bd = Infinity;
    for (const s of scrub) { const d = x < s.l ? s.l - x : x > s.r ? x - s.r : 0; if (d < bd) { bd = d; best = s; } }
    if (best.i !== S.cur) goto(best.i);
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.id === 'btnFollow') {
      S.followNg = !S.followNg; S.followPausedUntil = 0;
      post({ type: 'followNg', on: S.followNg });
      if (S.followNg && S.M.trace && FOLLOW_KINDS.has(S.M.verdict.kind) && S.cur == null && S.origin === 'live') followFail();
      render();
    } else if (b.id === 'btnRoute') { S.route = !S.route; render(); saveUi(); }
    else if (b.id === 'btnAuto') {
      const size = (tpl) => { const el = nodeEl(tpl); return { w: el ? el.offsetWidth : 196, h: el ? el.offsetHeight : 96 }; };
      S.layout = { ...S.layout, nodes: { ...S.layout.nodes, ...autoLayout(S.scan, size).nodes } };
      S.autoKeys.clear(); render(); scheduleSave();
    } else if (b.id === 'btnDetails') { S.details = !S.details; $('#app').classList.toggle('nodetails', !S.details); renderBar(); applyZoom(S.zoom, true); saveUi(); }
    else if (b.id === 'btnData') showDialog(T('det.dataTitle'), `// ${S.file}.layout.json\n${formatLayout(S.layout)}\n// scan\n${JSON.stringify({ ...S.scan, byTpl: undefined, bySite: undefined, scopeByTpl: undefined, steps: S.scan.steps.map((s) => ({ ...s, chain: undefined })), scopes: S.scan.scopes.map((s) => ({ ...s, chain: undefined })) }, null, 2)}\n// trace (xi.trace/1)\n${JSON.stringify(S.wire, null, 1)}`);
    else if (b.id === 'reveal') { const st = S.scan.byTpl.get(S.sel); if (st) post({ type: 'reveal', file: st.file, line: st.line, endLine: st.endLine, preserveFocus: false }); }
    else if (b.id === 'btnHeld') exitReplay();
    else if (b.id === 'dlgX') $('#dlg').close();
  });
  $('#bar').addEventListener('click', (ev) => { const c = ev.target.closest('.chip'); if (c) setFocus(c.dataset.scope, +c.dataset.idx); });
  $('#bar').addEventListener('change', (ev) => { const s = ev.target.closest('select[data-scope]'); if (s) setFocus(s.dataset.scope, +s.value); });
  $('#details').addEventListener('click', (ev) => { const tr = ev.target.closest('tr[data-path]'); if (tr) focusPath(tr.dataset.path); });
  const split = $('#split');
  let sp = null;
  split.addEventListener('pointerdown', (ev) => { sp = { y: ev.clientY, h: $('#details').offsetHeight }; split.setPointerCapture(ev.pointerId); split.classList.add('on'); });
  split.addEventListener('pointermove', (ev) => { if (!sp) return; setDetailsH(sp.h - (ev.clientY - sp.y)); });
  const spEnd = () => { if (!sp) return; sp = null; split.classList.remove('on'); applyZoom(S.zoom, true); saveUi(); };
  split.addEventListener('pointerup', spEnd);
  split.addEventListener('pointercancel', spEnd);
  document.addEventListener('keydown', onKey);
  // any pointer on the panel (map, chips, replay bar, details …) pauses follow NG,
  // except the follow toggle itself (§5.3)
  document.addEventListener('pointerdown', (ev) => { if (!(ev.target.closest && ev.target.closest('#btnFollow'))) pauseFollow(); }, true);
  let rt = null;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { renderReplay(); applyZoom(S.zoom, true); }, 60); });
}

// ---------- 5. Host bridge (contract §4) -------------------------------------------------
const vscode = typeof acquireVsCodeApi === 'function' ? acquireVsCodeApi() : null;
function post(msg) { if (vscode) vscode.postMessage(msg); else console.debug('[to host]', msg); }
// view messages are throttled to 10 Hz (contract §4)
const thr = new Map();
function postThrottled(kind, msg) {
  const t = thr.get(kind) || { last: 0, timer: null, msg: null };
  thr.set(kind, t);
  t.msg = msg;
  const now = Date.now();
  if (!t.timer && now - t.last >= 100) { t.last = now; t.msg = null; post(msg); return; }
  if (!t.timer) t.timer = setTimeout(() => { t.timer = null; if (t.msg) { t.last = Date.now(); post(t.msg); t.msg = null; } }, Math.max(0, 100 - (now - t.last)));
}
let lastFocusJson = '', lastSel = undefined, lastPlay = '';
function postView() {
  const fj = JSON.stringify(S.focus);
  if (fj !== lastFocusJson) { lastFocusJson = fj; postThrottled('focus', { type: 'focus', focus: { ...S.focus } }); }
  if (S.sel !== lastSel) { lastSel = S.sel; post({ type: 'select', tpl: S.sel }); }
  const e = S.cur != null ? S.M.seq[S.cur] : null;
  const ph = e ? { pos: S.cur, path: e.path, tpl: e.node || e.tpl, siteKey: e.siteKey } : null;
  const pj = JSON.stringify(ph);
  if (pj !== lastPlay) { lastPlay = pj; postThrottled('playhead', { type: 'playhead', playhead: ph }); }
  postSubscribe();
}
let subTimer = null, lastSub = '';
function postSubscribe() {   // the image shows at the focus (debounced 120 ms)
  clearTimeout(subTimer);
  subTimer = setTimeout(() => {
    const ch = [];
    for (const st of S.scan.steps) {
      const e = entryAt(S.M, st.tpl, S.focus, S.cur);
      if (e && e.shows.some((x) => x.t === 'image')) ch.push(`xi.show:${e.path}`);
    }
    const j = JSON.stringify(ch);
    if (j !== lastSub) { lastSub = j; post({ type: 'subscribe', channels: ch }); }
  }, 120);
}

// live traces coalesce to ≤ 10 Hz (keep the newest)
let traceTimer = null, pendingTrace = null, lastTraceAt = 0;
function onTrace(m) {
  pendingTrace = m;
  const now = Date.now();
  if (now - lastTraceAt >= 100) return applyTrace();
  if (!traceTimer) traceTimer = setTimeout(applyTrace, 100 - (now - lastTraceAt));
}
function applyTrace() {
  clearTimeout(traceTimer); traceTimer = null;
  const m = pendingTrace; pendingTrace = null;
  if (!m || !m.trace) return;
  lastTraceAt = Date.now();
  if (S.origin === 'recorded' && m.origin === 'live') return;          // §10.2: live ignored until "back to live"
  if (S.cur != null && m.origin === 'live') { S.held = m.trace; renderBanner(); return; }   // §8.6
  S.wire = m.trace; S.origin = m.origin || 'live'; S.label = m.label || '';
  if (S.images.size) for (const k of [...S.images.keys()]) if (S.images.get(k).runUid !== m.trace.run_uid) S.images.delete(k);
  const hadTrace = !!S.M.trace;
  rebuild();
  if (hadTrace) maybeFollow();      // the first trace already opened on it (initialView)
  render();
}

function onMessage(ev) {
  const m = ev.data || {};
  switch (m.type) {
    case 'init':
      if (m.lang) setLang(m.lang);
      S.file = m.file || ''; setScan(m.scan, !!m.stale);
      S.layout = m.layout ? parseLayout(m.layout) : emptyLayout(); S.layoutFromFile = !!m.layout; S.userMoved = false; S.autoKeys.clear();
      S.conn = m.conn || 'idle'; S.wire = m.trace || null; S.origin = 'live'; S.held = null; S.fitted = false;
      if (typeof m.followNg === 'boolean') S.followNg = m.followNg;
      rebuild({ keepView: false }); render();
      // a CodeLens click that opened the panel (contract §4: init carries view.sel)
      if (m.sel && S.scan.byTpl.has(m.sel)) { select(m.sel, { fromHost: true, reveal: false }); scrollNodeIntoView(m.sel); }
      postLang();
      break;
    case 'lang':        // D14: re-word everything; user names are data, untouched
      setLang(m.lang); rebuild(); render(); postLang(); break;
    case 'scan':
      if (m.file && m.file !== S.file) { S.file = m.file; S.fitted = false; }
      setScan(m.scan, !!m.stale); rebuild(); render(); break;
    case 'trace': onTrace(m); break;
    case 'layout': S.layout = parseLayout(m.layout); S.layoutFromFile = true; S.autoKeys.clear(); render(); break;
    case 'followNg': if (S.followNg !== !!m.on) { S.followNg = !!m.on; S.followPausedUntil = 0; renderFollow(); } break;
    case 'activity': pauseFollow(); break;   // the editor cursor moved by hand
    case 'select':
      if (m.from === 'codelens' || m.from === 'cursor') pauseFollow();
      if (m.tpl == null) { if (S.cur == null) { S.sel = null; render(); } break; }
      if (S.cur != null && m.from === 'cursor') break;      // cursor moves never move the playhead (F15)
      // CodeLens during replay moves the playhead (select() does it); otherwise just select
      select(m.tpl, { fromHost: S.cur == null, reveal: false });
      if (m.reveal) scrollNodeIntoView(m.tpl);
      break;
    case 'conn': S.conn = m.conn; S.connNote = m.note || ''; renderBar(); break;
    case 'reset': stopPlay(); S.cur = null; S.tzoom = ''; S.wire = null; S.held = null; S.images.clear(); S.origin = 'live'; rebuild(); postView(); render(); break;
    case '__test': {   // E2E only (xinsp2.stepMap.__test {type:'__toPanel'}): drive the webview's own test hook
      const f = window.__stepMap && window.__stepMap[m.fn];
      if (typeof f === 'function') f(...(m.args || []));
      break;
    }
    case 'show':
      if (!S.M.trace || m.runUid !== S.M.trace.runUid) break;   // D6: never an image under another run's values
      if (m.site) {      // the runtime cannot tell `#n`: drop an image of another site with the same name
        const e = S.M.seq.find((x) => x.path === m.path);
        if (e && e.siteKey && e.siteKey !== m.site) break;
      }
      S.images.set(`${m.path}|${m.key}`, { image: m.image, w: m.w, h: m.h, runUid: m.runUid });
      renderMap(); break;
  }
}
function setScan(scan, stale) { S.scan = normalizeScan(scan); S.hasScan = !!scan && !!(S.file || scan.file); S.stale = stale; S.badges = useBadges(S.scan); }

// per-viewer UI state (route toggle, zoom, widths, details) survives reloads
function setDetailsH(h) { S.detailsH = Math.max(80, Math.min(Math.round(window.innerHeight * 0.6), Math.round(h))); $('#app').style.setProperty('--details-h', `${S.detailsH}px`); }
function saveUi() { try { vscode && vscode.setState({ route: S.route, zoom: S.zoom, wmode: S.wmode, details: S.details, detailsH: S.detailsH }); } catch { /* ignore */ } }
function loadUi() {
  try {
    const st = vscode && vscode.getState && vscode.getState();
    if (st) { if (st.detailsH) setDetailsH(st.detailsH); S.route = !!st.route; S.wmode = st.wmode === 'equal' ? 'equal' : 'time'; S.details = st.details !== false; if (st.zoom) { S.zoom = st.zoom; S.fitted = true; } }
  } catch { /* ignore */ }
  if (!S.detailsH) setDetailsH(Math.min(230, Math.max(140, window.innerHeight * 0.28)));
  if (window.innerHeight < 560 && S.details === true && !(vscode && vscode.getState && vscode.getState())) S.details = false;
  $('#app').classList.toggle('nodetails', !S.details);
}

window.addEventListener('message', onMessage);
wire();
loadUi();
render();
post({ type: 'ready', file: S.file });
// test hook (screenshots / DOM tests): the current state, read-only
window.__stepMap = { S, render, goto, nav, select, setFocus, exitReplay, fitZoom, applyZoom, scrollNodeIntoView, pauseFollow, FOLLOW_PAUSE_MS };
