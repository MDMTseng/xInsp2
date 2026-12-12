// stepMapLens.ts — the PURE half of the step map's editor side (P2c): what the
// CodeLens above each XI_STEP / xi::each says, which status the gutter shows,
// which step owns an editor line, and the data the panel needs for the D9
// instance overview and the xi::use badges. No `vscode` import, so it is
// unit-tested under `node --test` (test/step_map_editor.test.mjs).
// The VS Code half (decorations, cursor sync, CodeLens wiring) is
// stepMapDecorations.ts. Spec: docs/roadmap/step-map-ui/spec.md §3.2, §5, §6;
// contract: docs/roadmap/step-map-ui/contract.md §1 (join by site), §3, §4.
//
// Owner: P2c.

import type { ScanModel, ScanStep, ScanScope, Focus, Playhead } from './stepMapContract';
import type { DecodedTrace, DStep, StepStatus } from '../../ui-components/src/step-trace.mjs';
import { t, DEFAULT_LANG } from '../../ui-components/src/step-i18n.mjs';

/** What one step shows in the editor. Status words follow spec §3.2. */
export type LensKind =
    | StepStatus            // ran · ok · ng · error: the instance at focus
    | 'notrun'              // no entry for this site in the trace (scan − trace)
    | 'none'                // ran, but not in the focused iteration
    | 'unknown'             // not-run suppressed: truncated trace or crashed run
    | 'stale'               // not-run suppressed: a scanned file changed since the compile
    | 'idle';               // no trace yet

export interface LensContext {
    scan: ScanModel;
    trace?: DecodedTrace;
    /** host.view.focus (the panel's); missing scopes fall back to the default focus (spec §5.3). */
    focus?: Focus;
    playhead?: Playhead | null;
    /** A scanned file changed since the last compile (contract §1 "Not run"). */
    stale?: boolean;
    /** The scan as of the last compile (stale only). The trace's sites are
     *  compile-time lines, so an edited step is joined through its compile-time
     *  site (same tpl); a step that did not exist then shows `stale`. */
    compiled?: ScanModel;
}

export interface StepState {
    kind: LensKind;
    /** Executions of this site in the focused iteration (more than one = `~k`). */
    entries: DStep[];
    /** Sum of their dt, µs. */
    us: number;
    /** `slot[1] › part[0]` — the focused iteration of the step's scopes ("" at the root). */
    where: string;
    /** First failing check of the focused instance (ng only). */
    failed?: string;
    /** Replay: this instance is the playhead's entry. */
    current?: boolean;
    /** Replay: this instance runs after the playhead (or not at all in this iteration). */
    future?: boolean;
    /** unknown: why not-run is suppressed. */
    why?: 'crashed' | 'trunc';
    /** The source changed since the compile that produced this trace. */
    stale?: boolean;
}

const RANK: Record<StepStatus, number> = { ran: 0, ok: 1, ng: 2, error: 3 };
/** Merge precedence error > ng > ok > ran (contract §2.2). */
export function worst(a: StepStatus, b: StepStatus): StepStatus { return RANK[b] > RANK[a] ? b : a; }

/** The site (join key) of a scan step: `<file>:<line>` (contract §1, D1). */
export function stepKey(scan: ScanModel, s: { file?: string; line: number }): string {
    return `${s.file ?? scan.file}:${s.line}`;
}

// ---------------------------------------------------------------------------
// Per-trace indexes, built once per decoded trace (WeakMap keyed by the trace).
// ---------------------------------------------------------------------------
interface TraceIndex {
    bySite: Map<string, DStep[]>;
    /** Entry index → position in the t0-sorted sequence (replay positions). */
    pos: Map<number, number>;
    /** `<scope tpl>|<parent chain>` → sorted iteration indices. */
    iters: Map<string, number[]>;
    /** Same key → number of NG / error iterations. */
    bad: Map<string, { ng: number; error: number }>;
    byPath: Map<string, DStep>;
    /** Failing checks by step entry. */
    fails: Map<number, string>;
}
const cache = new WeakMap<DecodedTrace, TraceIndex>();

export function traceIndex(t: DecodedTrace): TraceIndex {
    let ix = cache.get(t);
    if (ix) return ix;
    ix = { bySite: new Map(), pos: new Map(), iters: new Map(), bad: new Map(), byPath: new Map(), fails: new Map() };
    for (const e of t.steps) {
        let a = ix.bySite.get(e.siteKey);
        if (!a) ix.bySite.set(e.siteKey, a = []);
        a.push(e);
        ix.byPath.set(e.path, e);
    }
    // Stable sort by t0 = the sequence (contract §2.2 `steps`).
    [...t.steps].sort((a, b) => a.t0 - b.t0 || a.i - b.i).forEach((e, p) => ix!.pos.set(e.i, p));
    for (const it of t.iters) {
        const key = `${it.tpl}|${it.chain.slice(0, -1).join(',')}`;
        let a = ix.iters.get(key);
        if (!a) ix.iters.set(key, a = []);
        const idx = it.chain[it.chain.length - 1];
        if (!a.includes(idx)) a.push(idx);
        if (it.s === 'ng' || it.s === 'error') {
            let b = ix.bad.get(key);
            if (!b) ix.bad.set(key, b = { ng: 0, error: 0 });
            b[it.s]++;
        }
    }
    for (const a of ix.iters.values()) a.sort((x, y) => x - y);
    for (const c of t.checks) if (!c.ok && !ix.fails.has(c.step)) ix.fails.set(c.step, c.name);
    cache.set(t, ix);
    return ix;
}

// ---------------------------------------------------------------------------
// Scopes and focus (spec §5)
// ---------------------------------------------------------------------------

/** The scope chain of a scope tpl, outermost first (scan scopes). */
export function scopeChain(scan: ScanModel, scopeTpl: string | null): ScanScope[] {
    const by = new Map(scan.scopes.map(s => [s.tpl, s]));
    const out: ScanScope[] = [];
    for (let s = scopeTpl ? by.get(scopeTpl) : undefined, n = 0; s && n < 64; s = s.parent ? by.get(s.parent) : undefined, n++)
        out.unshift(s);
    return out;
}

/** Default focus (spec §5.3): the chain of the verdict's step, else all zeros. */
export function defaultFocus(scan: ScanModel, t: DecodedTrace): Focus {
    const f: Focus = {};
    for (const s of scan.scopes) f[s.tpl] = 0;
    const v = t.verdict?.step != null ? t.steps[t.verdict.step] : undefined;
    if (v) setChain(scan, f, v);
    return f;
}

function setChain(scan: ScanModel, f: Focus, e: DStep): void {
    const site = siteScope(scan, e);
    scopeChain(scan, site).forEach((sc, d) => { if (d < e.chain.length) f[sc.tpl] = e.chain[d]; });
}

/** Scope tpl of a trace entry, via the scan step at its site (fallback: its tpl's dirname). */
function siteScope(scan: ScanModel, e: DStep): string | null {
    const s = scan.steps.find(x => stepKey(scan, x) === e.siteKey);
    if (s) return s.scope;
    const i = e.tpl.lastIndexOf('/');
    return i < 0 ? null : e.tpl.slice(0, i).replace(/#\d+$/, '');
}

/**
 * The focus every editor element uses: the default (§5.3), overridden by the
 * panel's focus, overridden by the playhead's chain (§8.5); then reconciled
 * parents-first (§5.1): an index that does not exist under the parent's
 * focused iteration becomes the largest existing one below it, else the first;
 * no iterations there → null.
 */
export function resolveFocus(ctx: LensContext): Focus {
    const t = ctx.trace;
    if (!t) return {};
    const f: Focus = { ...defaultFocus(ctx.scan, t), ...(ctx.focus ?? {}) };
    const ph = ctx.playhead ? traceIndex(t).byPath.get(ctx.playhead.path) : undefined;
    if (ph) setChain(ctx.scan, f, ph);
    const ix = traceIndex(t);
    const depth = (s: ScanScope) => scopeChain(ctx.scan, s.tpl).length;
    const out: Focus = {};
    for (const s of [...ctx.scan.scopes].sort((a, b) => depth(a) - depth(b))) {
        const parents = scopeChain(ctx.scan, s.parent);
        const chain: number[] = [];
        let dead = false;
        for (const p of parents) { const v = out[p.tpl]; if (v == null) { dead = true; break; } chain.push(v); }
        if (dead) { out[s.tpl] = null; continue; }
        const have = ix.iters.get(`${s.tpl}|${chain.join(',')}`) ?? [];
        const want = f[s.tpl];
        if (!have.length) out[s.tpl] = null;
        else if (want != null && have.includes(want)) out[s.tpl] = want;
        else {
            const below = want == null ? [] : have.filter(x => x < want);
            out[s.tpl] = below.length ? below[below.length - 1] : have[0];
        }
    }
    return out;
}

/** `slot[1] › part[0]` for a chain of scopes + indices. */
export function whereText(scopes: ScanScope[], chain: (number | null)[]): string {
    return scopes.map((s, d) => `${s.name}[${chain[d] ?? '–'}]`).join(' › ');
}

// ---------------------------------------------------------------------------
// One step's state (spec §3.2) + the CodeLens text (spec §6)
// ---------------------------------------------------------------------------

export function stepState(ctx: LensContext, step: ScanStep, focus = resolveFocus(ctx)): StepState {
    const t = ctx.trace;
    const scopes = scopeChain(ctx.scan, step.scope);
    const chain = scopes.map(s => focus[s.tpl] ?? null);
    const where = whereText(scopes, chain);
    if (!t) return { kind: 'idle', entries: [], us: 0, where: '' };
    const ix = traceIndex(t);
    let key = stepKey(ctx.scan, step);
    if (ctx.stale && ctx.compiled) {
        const then = ctx.compiled.steps.find(x => x.tpl === step.tpl);
        if (!then) return { kind: 'stale', entries: [], us: 0, where };
        key = stepKey(ctx.compiled, then);
    }
    const all = ix.bySite.get(key) ?? [];
    if (!all.length) {
        const why = t.crashed ? 'crashed' as const : t.trunc ? 'trunc' as const : undefined;
        const kind: LensKind = why ? 'unknown' : ctx.stale ? 'stale' : 'notrun';
        return { kind, entries: [], us: 0, where, why };
    }
    const entries = chain.some(c => c == null) ? []
        : all.filter(e => chain.every((c, d) => e.chain[d] === c));
    if (!entries.length) return { kind: 'none', entries, us: 0, where, future: !!ctx.playhead };
    let s: StepStatus = 'ran', us = 0, failed: string | undefined;
    for (const e of entries) {
        s = worst(s, e.s); us += e.dt;
        failed ??= ix.fails.get(e.i);
    }
    const st: StepState = { kind: s, entries, us, where, failed: s === 'ng' ? failed : undefined, stale: ctx.stale };
    if (ctx.playhead) {
        const p = ctx.playhead.pos;
        st.current = entries.some(e => ix.pos.get(e.i) === p);
        st.future = !st.current && entries.every(e => (ix.pos.get(e.i) ?? 0) > p);
    }
    return st;
}

/** µs → `0.65 ms` / `12.4 ms` / `135 ms`. */
export function fmtMs(us: number): string {
    const ms = us / 1000;
    return ms < 10 ? `${ms.toFixed(2)} ms` : ms < 100 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`;
}

/** The CodeLens title above an XI_STEP (spec §6); never colour-only. Texts:
 *  ui-components/src/step-i18n.mjs `lens.*` (D14); `lang` defaults to zh-TW. */
export function stepLensText(st: StepState, lang: string = DEFAULT_LANG): string {
    const T = (k: string, a?: Record<string, unknown>) => t(lang, k, a);
    const at = st.where ? ` · ${st.where}` : '';
    switch (st.kind) {
        case 'idle':    return T('lens.idle');
        case 'notrun':  return T('lens.notrun');
        case 'unknown': return T(st.why === 'crashed' ? 'lens.unknownCrashed' : 'lens.unknownTrunc');
        case 'stale':   return T('lens.stale');
        case 'none':    return st.future ? T('lens.noneFuture') + (st.where ? T('lens.where', { where: st.where }) : '')
                                         : T('lens.none') + T('lens.where', { where: st.where });
    }
    if (st.future) return T('lens.future') + at;
    const n = st.entries.length > 1 ? ` ×${st.entries.length}` : '';
    const word = st.kind === 'ng' && st.failed ? T('lens.ngFailed', { check: st.failed }) : T(`lens.${st.kind}`);
    return `${st.current ? '▶' : '◉'} ${fmtMs(st.us)}${n} · ${word}${at}${st.stale ? T('lens.staleTail') : ''}`;
}

/** Tooltip: full path + what clicking does. */
export function stepLensTooltip(step: ScanStep, st: StepState, lang: string = DEFAULT_LANG): string {
    const e = st.entries[st.entries.length - 1];
    const path = e ? e.path : step.tpl;
    return t(lang, 'lens.stepTip', { path, line: step.line, end: step.endLine });
}

/** Tooltip of the CodeLens above `xi::each`. */
export function scopeLensTooltip(scope: ScanScope, lang: string = DEFAULT_LANG): string {
    return t(lang, 'lens.scopeTip', { tpl: scope.tpl, line: scope.line, end: scope.endLine });
}

/** CodeLens above `xi::each` (spec §6): `↻ part ×2（slot[1] 之下）· NG：1`. */
export function scopeLensText(ctx: LensContext, scope: ScanScope, focus = resolveFocus(ctx), lang: string = DEFAULT_LANG): string {
    if (!ctx.trace) return `↻ ${scope.name}`;
    const parents = scopeChain(ctx.scan, scope.parent);
    const chain = parents.map(p => focus[p.tpl] ?? null);
    const under = parents.length ? t(lang, 'lens.under', { where: whereText(parents, chain) }) : '';
    if (chain.some(c => c == null)) return `↻ ${scope.name} ×0${under}`;
    const key = `${scope.tpl}|${chain.join(',')}`;
    const ix = traceIndex(ctx.trace);
    const n = ix.iters.get(key)?.length ?? 0;
    const bad = ix.bad.get(key);
    const tail = [bad?.ng ? t(lang, 'lens.ngCount', { n: bad.ng }) : '', bad?.error ? t(lang, 'lens.errCount', { n: bad.error }) : ''].filter(Boolean)
        .map((x, i) => `${i ? '' : under ? t(lang, 'lens.underGap') : ' '}· ${x}`).join(' ');
    return `↻ ${scope.name} ×${n}${under}${tail}`;
}

// ---------------------------------------------------------------------------
// Editor line ↔ step (spec §6 "editor cursor moves")
// ---------------------------------------------------------------------------

/** The step whose static range [line, endLine] holds `line` in `file`; the
 *  innermost (latest marker) wins. null = outside every step range. */
export function stepAtLine(scan: ScanModel, file: string, line: number): ScanStep | null {
    let best: ScanStep | null = null;
    for (const s of scan.steps) {
        if ((s.file ?? scan.file) !== file || line < s.line || line > s.endLine) continue;
        if (!best || s.line > best.line) best = s;
    }
    return best;
}

/** Steps and scopes of one file (scan-relative path). */
export function inFile(scan: ScanModel, file: string): { steps: ScanStep[]; scopes: ScanScope[] } {
    return {
        steps: scan.steps.filter(s => (s.file ?? scan.file) === file),
        scopes: scan.scopes.filter(s => (s.file ?? scan.file) === file),
    };
}

// ---------------------------------------------------------------------------
// Panel data (P2c supplies, P2b renders): D9 instance overview + use badges
// ---------------------------------------------------------------------------

export interface OverviewNode { instance: string; file: string; line: number; uses: number; }

/**
 * D9 fallback: a script with NO `XI_STEP` markers gets an instance overview —
 * its `xi::use("…")` instances as plain nodes, first-appearance order, no
 * wires (dataflow edges were dropped with the Pipeline Graph). Empty when the
 * script has markers (the step map shows; uses are node badges instead) or
 * no uses at all.
 */
export function instanceOverview(scan: ScanModel): OverviewNode[] {
    if (scan.steps.length) return [];
    const by = new Map<string, OverviewNode>();
    for (const u of scan.uses ?? []) {
        const n = by.get(u.instance);
        if (n) n.uses++;
        else by.set(u.instance, { instance: u.instance, file: u.file ?? scan.file, line: u.line, uses: 1 });
    }
    return [...by.values()];
}

/** xi::use badges per step node (tpl → instances, first-appearance order).
 *  The scan's `steps[].uses` is the source; `scan.uses[].step` fills gaps. */
export function useBadges(scan: ScanModel): Map<string, string[]> {
    const out = new Map<string, string[]>();
    for (const s of scan.steps) out.set(s.tpl, [...(s.uses ?? [])]);
    for (const u of scan.uses ?? []) {
        if (!u.step) continue;
        const a = out.get(u.step);
        if (a && !a.includes(u.instance)) a.push(u.instance);
    }
    return out;
}
