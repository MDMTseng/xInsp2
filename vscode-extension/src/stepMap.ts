// Step Map (phase 1) — pure model: static scan of XI_STEP markers, the
// "xi.steps" trace parser, trace→node status mapping, and the panel HTML.
// No `vscode` import, so it is unit-testable under `node --test`
// (test/step_map.test.mjs). The panel wiring lives in extension.ts.
//
// Script side: backend/include/xi/xi_step.hpp. Design:
// docs/roadmap/step-map-and-hmi.md (only the phase-1 slice is built).

import * as path from 'node:path';

export interface StepMarker {
    name: string;   // the XI_STEP("…") literal, unescaped
    file: string;   // absolute path of the source it was found in
    line: number;   // 1-based, the line of the XI_STEP token
}

export interface SourceText { file: string; text: string; }

// ---------------------------------------------------------------------------
// Lexing: blank out comments and the CONTENTS of string / char literals
// (newlines kept, so offsets and line numbers survive), remembering each plain
// "…" literal's raw content by the offset of its opening quote.
// ---------------------------------------------------------------------------
interface Masked { code: string; literals: Map<number, string>; }

const isIdent = (c: string) => /[A-Za-z0-9_]/.test(c);

export function maskSource(text: string): Masked {
    const out: string[] = new Array(text.length);
    const literals = new Map<number, string>();
    const n = text.length;
    let i = 0;
    const blank = (from: number, to: number) => {
        for (let k = from; k < to; k++) out[k] = text[k] === '\n' ? '\n' : ' ';
    };
    while (i < n) {
        const c = text[i], d = text[i + 1];
        if (c === '/' && d === '/') {                       // line comment (with \-continuation)
            let j = i;
            while (j < n && text[j] !== '\n') {
                if (text[j] === '\\' && text[j + 1] === '\n') j++;
                j++;
            }
            blank(i, j); i = j; continue;
        }
        if (c === '/' && d === '*') {                       // block comment
            const e = text.indexOf('*/', i + 2);
            const j = e < 0 ? n : e + 2;
            blank(i, j); i = j; continue;
        }
        if (c === '"' || c === '\'') {
            // Prefix (R, u8, u8R, L, LR, u, U, …) = the identifier run just before.
            let p = i;
            while (p > 0 && isIdent(text[p - 1])) p--;
            const prefix = text.slice(p, i);
            const prevBefore = p > 0 ? text[p - 1] : '';
            if (c === '\'' && /^[0-9]/.test(prefix)) {
                out[i] = c; i++; continue;                  // digit separator 1'000
            }
            if (c === '"' && /^(u8|u|U|L)?R$/.test(prefix) && !isIdent(prevBefore)) {
                const open = text.indexOf('(', i + 1);       // raw string R"delim( … )delim"
                const delim = open < 0 ? '' : text.slice(i + 1, open);
                const close = open < 0 ? -1 : text.indexOf(')' + delim + '"', open + 1);
                const j = close < 0 ? n : close + delim.length + 2;
                out[i] = '"'; blank(i + 1, j - 1); if (j - 1 < n) out[j - 1] = '"';
                i = j; continue;
            }
            let j = i + 1;
            while (j < n && text[j] !== c && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
            const end = Math.min(j, n);
            if (c === '"' && prefix === '') literals.set(i, text.slice(i + 1, end));
            out[i] = c; blank(i + 1, end); if (end < n) out[end] = text[end];
            i = end + 1; continue;
        }
        out[i] = c; i++;
    }
    return { code: out.join(''), literals };
}

function unescapeC(s: string): string {
    return s.replace(/\\(x[0-9A-Fa-f]+|[0-7]{1,3}|.)/g, (_m, e: string) => {
        if (e[0] === 'x') return String.fromCharCode(parseInt(e.slice(1), 16));
        if (/^[0-7]/.test(e)) return String.fromCharCode(parseInt(e, 8));
        return ({ n: '\n', t: '\t', r: '\r', '0': '\0' } as Record<string, string>)[e] ?? e;
    });
}

function lineStarts(text: string): number[] {
    const ls = [0];
    for (let i = 0; i < text.length; i++) if (text[i] === '\n') ls.push(i + 1);
    return ls;
}
function lineOf(starts: number[], off: number): number {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; }
    return lo + 1;
}

// XI_STEP("name") markers in one source, outside comments/strings, code order.
// Only a plain "…" literal counts (the macro rejects anything else at compile time).
export function scanStepMarkers(text: string, file: string): StepMarker[] {
    const { code, literals } = maskSource(text);
    const starts = lineStarts(text);
    const re = /\bXI_STEP\s*\(\s*"/g;
    const out: StepMarker[] = [];
    for (let m; (m = re.exec(code)); ) {
        const q = m.index + m[0].length - 1;               // offset of the opening quote
        const raw = literals.get(q);
        if (raw === undefined) continue;
        const after = code.slice(q + raw.length + 2).match(/^\s*\)/);
        if (!after) continue;                               // e.g. XI_STEP("a" "b") — not a plain literal
        out.push({ name: unescapeC(raw), file, line: lineOf(starts, m.index) });
    }
    return out;
}

export interface IncludeRef { target: string; angled: boolean; }

// #include targets (outside comments), in source order. `angled` = <…>.
export function scanIncludes(text: string): IncludeRef[] {
    const { code, literals } = maskSource(text);
    const re = /^[ \t]*#[ \t]*include[ \t]*(?:"|<([^>\n]+)>)/gm;
    const out: IncludeRef[] = [];
    for (let m; (m = re.exec(code)); ) {
        if (m[1] !== undefined) { out.push({ target: m[1].trim(), angled: true }); continue; }
        const raw = literals.get(m.index + m[0].length - 1);
        if (raw) out.push({ target: raw, angled: false });
    }
    return out;
}

// Quoted #include targets (outside comments), in source order.
export function scanQuotedIncludes(text: string): string[] {
    return scanIncludes(text).filter(r => !r.angled).map(r => r.target);
}

export interface SourceIO {
    read(file: string): string | undefined;
}

// The script's sources in code order: each entry file, then (depth-first, in
// include order) the PROJECT headers it #includes. Resolution mirrors cl.exe:
// "x" → the including file's folder, then `includeDirs` (project.json
// include_dirs, the extra /I); <x> → `includeDirs` only. Only files under `root`
// are followed (SDK / system / external headers are skipped). Not modelled:
// #if / #ifdef (a marker in a disabled block still shows, grey).
export function collectStepSources(entries: string[], io: SourceIO, root?: string,
                                   includeDirs: string[] = []): SourceText[] {
    const seen = new Set<string>();
    const out: SourceText[] = [];
    const norm = (p: string) => path.resolve(p).toLowerCase();
    const rootN = root ? norm(root) + path.sep : undefined;
    const inRoot = (p: string) => !rootN || norm(p).startsWith(rootN);
    const resolveInc = (from: string, inc: IncludeRef): { file: string; text: string } | undefined => {
        const cands = [...(inc.angled ? [] : [path.dirname(from)]), ...includeDirs]
            .map(d => path.resolve(d, inc.target));
        for (const c of cands) {
            if (!inRoot(c)) continue;
            const text = seen.has(norm(c)) ? '' : io.read(c);
            if (text !== undefined) return { file: c, text };
        }
        return undefined;
    };
    const visit = (file: string, text: string | undefined) => {
        const key = norm(file);
        if (seen.has(key)) return;
        seen.add(key);
        if (text === undefined) return;
        out.push({ file, text });
        for (const inc of scanIncludes(text)) {
            const r = resolveInc(file, inc);
            if (r && !seen.has(norm(r.file))) visit(r.file, r.text);
        }
    };
    for (const e of entries) visit(e, io.read(e));
    return out;
}

export function scanStepSources(sources: SourceText[]): StepMarker[] {
    const all: StepMarker[] = [];
    for (const s of sources) all.push(...scanStepMarkers(s.text, s.file));
    return all;
}


// ---------------------------------------------------------------------------
// Trace (the "trace" str entry of an xi.steps pack; xi_step.hpp builds it).
// ---------------------------------------------------------------------------
export interface TraceStep { p: string; f: string; l: number; s: 'ok' | 'ng' | string; x?: number; }
export interface StepTrace { v: number; run: number; x?: number; trunc?: number; steps: TraceStep[]; }

export const STEPS_CHANNEL = 'xi.steps';

function parseTraceJson(raw: string): StepTrace | undefined {
    try {
        const t = JSON.parse(raw);
        if (!t || t.v !== 1 || !Array.isArray(t.steps)) return undefined;
        return t as StepTrace;
    } catch { return undefined; }
}

export function parseStepTrace(values: Record<string, unknown> | undefined): StepTrace | undefined {
    const raw = values?.trace;
    return typeof raw === 'string' ? parseTraceJson(raw) : undefined;
}

// A crashed run's trace also arrives IMMEDIATELY as one WARN log line (the log
// path is not staged, so the host does not drop it with the crashed run's sink
// pushes) — xi_step.hpp log_crash_:
//   xi.steps: run N threw in step "name" (file:line) trace={...}
//   xi.steps: run N threw before any step trace={...}
export const STEP_CRASH_LOG_PREFIX = 'xi.steps: run ';
export function parseStepCrashLog(msg: unknown): StepTrace | undefined {
    if (typeof msg !== 'string' || !msg.startsWith(STEP_CRASH_LOG_PREFIX)) return undefined;
    // The step name is written raw into the human part, so it may itself contain
    // " trace={": take the first occurrence after which the rest parses.
    for (let at = msg.indexOf(' trace={'); at >= 0; at = msg.indexOf(' trace={', at + 1)) {
        const t = parseTraceJson(msg.slice(at + 7));
        if (t) return t.x === 1 ? t : undefined;
    }
    return undefined;
}

export type NodeStatus = 'ok' | 'ng' | 'none';
export interface NodeState { status: NodeStatus; threw: boolean; }

// Map a trace onto scanned markers. "f" is the marker's __FILE__ as the compiler
// saw it (normally the full path at compile time — which may be another
// location than the scan: a working copy, a moved / re-cloned project, or a
// relative path). Each tier requires an UNAMBIGUOUS match:
//   1. file: same full path; else the scanned file sharing the LONGEST trailing
//      run of path segments with "f" (≥ 1, i.e. at least the basename), when
//      exactly one file has that best score — so a moved project still maps, and
//      a/util.hpp vs b/util.hpp are told apart by their folder;
//   2. line: same line in that file;
//   3. name: the line moved (stale scan after an edit) → the one untaken marker
//      of that name in that file.
// Anything else is reported as unmatched, never guessed. Markers absent from the
// trace are "none" (not run / no data → grey).
export function applyTrace(markers: StepMarker[], trace: StepTrace | undefined):
        { states: NodeState[]; unmatched: TraceStep[] } {
    const states: NodeState[] = markers.map(() => ({ status: 'none', threw: false }));
    const unmatched: TraceStep[] = [];
    if (!trace) return { states, unmatched };
    const norm = (f: string) => path.resolve(f.replace(/\\/g, '/')).replace(/\\/g, '/').toLowerCase();
    const segs = (f: string) => f.replace(/\\/g, '/').toLowerCase().split('/').filter(s => s && s !== '.');
    const files = new Map<string, string[]>();               // norm path → segments
    for (const m of markers) { const n = norm(m.file); if (!files.has(n)) files.set(n, segs(m.file)); }
    const fileFor = (f: string): string | undefined => {
        if (!f) return undefined;
        const n = norm(f);
        if (files.has(n)) return n;
        const fs = segs(f);
        let best = 0, hit: string | undefined, tie = false;
        for (const [k, ss] of files) {
            let c = 0;
            while (c < fs.length && c < ss.length && fs[fs.length - 1 - c] === ss[ss.length - 1 - c]) c++;
            if (c > best) { best = c; hit = k; tie = false; }
            else if (c === best && c > 0) tie = true;
        }
        return best > 0 && !tie ? hit : undefined;
    };
    const taken = new Set<number>();
    const set = (i: number, st: TraceStep) => {
        taken.add(i);
        states[i] = { status: st.s === 'ng' ? 'ng' : 'ok', threw: st.x === 1 };
    };
    const pending: { st: TraceStep; file: string }[] = [];
    for (const st of trace.steps) {
        const file = fileFor(st.f);
        if (!file) { unmatched.push(st); continue; }
        const i = markers.findIndex((m, k) => !taken.has(k) && m.line === st.l && norm(m.file) === file);
        if (i < 0) { pending.push({ st, file }); continue; }
        set(i, st);
    }
    for (const { st, file } of pending) {
        const c = markers.map((_m, k) => k).filter(k =>
            !taken.has(k) && markers[k].name === st.p && norm(markers[k].file) === file);
        if (c.length === 1) set(c[0], st); else unmatched.push(st);
    }
    return { states, unmatched };
}

// ---------------------------------------------------------------------------
// Hierarchy: a step path "inspect/edges/left" is drawn as node "left" inside the
// group box "inspect / edges". Consecutive markers (code order) with the same
// prefix share one box; a marker without "/" is a top-level node.
// ---------------------------------------------------------------------------
export interface StepGroup { prefix: string | null; nodes: number[]; }

export function stepPrefix(name: string): string | null {
    const k = name.lastIndexOf('/');
    return k > 0 && k < name.length - 1 ? name.slice(0, k) : null;
}
export function stepLeaf(name: string): string {
    return stepPrefix(name) === null ? name : name.slice(name.lastIndexOf('/') + 1);
}
export function groupMarkers(markers: StepMarker[]): StepGroup[] {
    const out: StepGroup[] = [];
    markers.forEach((m, i) => {
        const p = stepPrefix(m.name);
        const last = out[out.length - 1];
        if (last && p !== null && last.prefix === p) last.nodes.push(i);
        else out.push({ prefix: p, nodes: [i] });
    });
    return out;
}

// The step whose code contains (file, line): the last marker at or above `line`
// in that file (a step runs from its marker to the next executed one). -1 when
// the file has no marker at or above the line.
export function cursorStepIndex(markers: StepMarker[], file: string, line: number): number {
    const k = path.resolve(file).toLowerCase();
    let best = -1;
    markers.forEach((m, i) => {
        if (m.line <= line && path.resolve(m.file).toLowerCase() === k &&
            (best < 0 || m.line >= markers[best].line)) best = i;
    });
    return best;
}

// ---------------------------------------------------------------------------
// View model posted to the panel ({type:'status', …}). Pure so it is unit-tested.
// ---------------------------------------------------------------------------
// Connection, as the panel header shows it:
//   idle   — no backend connection yet
//   live   — connected and subscribed to xi.steps on the expose instance
//   nosink — connected, but no expose instance answered the subscribe
//   stale  — the backend disconnected; the last map is KEPT, greyed and labelled
export type StepConn = 'idle' | 'live' | 'nosink' | 'stale';

export interface StepViewInput {
    markers: StepMarker[];
    shown?: StepTrace;          // the run whose colours are drawn (newest arrival)
    crash?: StepTrace;          // the latest crashed run seen (may equal `shown`)
    crashAt?: string;           // when it was seen, preformatted
    conn: StepConn;
}
export interface StepView {
    type: 'status';
    run?: number;
    summary: string;
    crashed: boolean;           // the shown run is a crashed one
    states: NodeState[];
    unmatched: TraceStep[];
    threwAt: number;            // node index that threw in the SHOWN run, -1 if none
    banner: string;             // older crash still worth knowing about ('' = none)
    conn: StepConn;
    connText: string;
}

const CONN_TEXT: Record<StepConn, string> = {
    idle:   'Not connected',
    live:   'Live',
    nosink: 'No “expose” instance',
    stale:  'Disconnected — stale',
};

export function buildStepView(inp: StepViewInput): StepView {
    const t = inp.shown;
    const { states, unmatched } = applyTrace(inp.markers, t);
    const crashed = !!t && t.x === 1;
    const threwAt = crashed ? states.findIndex(s => s.threw) : -1;
    let summary = '';
    if (t) {
        const ran = states.filter(s => s.status !== 'none').length;
        const ng = states.filter(s => s.status === 'ng' && !s.threw).length;
        const xs = t.steps.find(s => s.x === 1);
        summary = `${ran} of ${inp.markers.length} ran`;
        if (crashed) summary += xs ? ` · threw in “${xs.p}”` : ' · threw before any step';
        else summary += ng ? ` · ${ng} NG` : ' · all ok';
        if (t.trunc) summary += ' · truncated';
    }
    let banner = '';
    const c = inp.crash;
    if (c && (!t || c.run !== t.run)) {
        const xs = c.steps.find(s => s.x === 1);
        banner = `Last crash: run ${c.run} threw ` +
            (xs ? `in step “${xs.p}” (${path.basename(xs.f.replace(/\\/g, '/'))}:${xs.l})` : 'before any step') +
            (inp.crashAt ? ` at ${inp.crashAt}` : '') + '.';
    }
    return { type: 'status', run: t?.run, summary, crashed, states, unmatched, threwAt, banner,
             conn: inp.conn, connText: CONN_TEXT[inp.conn] };
}

// ---------------------------------------------------------------------------
// Panel HTML. A vertical "rail" of node cards in code order (multi-column when
// the panel is wide), group boxes for step paths, status by colour AND by badge
// shape + glyph (✓ filled circle / ✕ filled square / – hollow ring / ! threw), VS Code
// theme variables throughout (light, dark, high contrast). Status arrives later
// via postMessage({type:'status'|'note'|'cursor'}).
// ---------------------------------------------------------------------------
export interface StepMapHtmlOpts { script?: string; nonce?: string; }

export function renderStepMapHtml(markers: StepMarker[], projectDir?: string, opts: StepMapHtmlOpts = {}): string {
    const esc = (s: string) => s.replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]!));
    const rel = (f: string) => projectDir ? path.relative(projectDir, f) || path.basename(f) : path.basename(f);
    const nonce = opts.nonce || Math.random().toString(36).slice(2) + Date.now().toString(36);
    const card = (i: number) => {
        const m = markers[i];
        const where = `${path.basename(m.file)}:${m.line}`;
        return `
        <button class="node none" role="listitem" data-i="${i}" data-name="${esc(m.name)}"
                data-loc="${esc(path.basename(m.file))} line ${m.line}" title="${esc(rel(m.file))}:${m.line} — open in editor"
                aria-label="${esc(m.name)}, not run, ${esc(path.basename(m.file))} line ${m.line}">
          <span class="badge" aria-hidden="true"></span>
          <span class="nm">${esc(stepLeaf(m.name))}</span><span class="tag" aria-hidden="true"></span>
          <span class="loc">${esc(where)}</span>
        </button>`;
    };
    const body = groupMarkers(markers).map(g => g.prefix === null ? g.nodes.map(card).join('') : `
      <section class="group" aria-label="${esc(g.prefix)}">
        <div class="ghead">${g.prefix.split('/').map(esc).join('<span class="sep">/</span>')}</div>
        ${g.nodes.map(card).join('')}
      </section>`).join('');
    const scriptName = opts.script ? path.basename(opts.script) : '';
    const empty = opts.script === undefined ? `
      <div class="empty"><h2>No project open</h2>
        <p>Open an xInsp2 project (<b>xInsp2: Open Project</b>) — the map shows the step markers of its script.</p></div>` : `
      <div class="empty"><h2>No step markers yet</h2>
        <p>The map shows every <code>XI_STEP("…")</code> marker in <code>${esc(scriptName)}</code> and the project
        headers it <code>#include</code>s, in code order. Add them to your inspect entry:</p>
<pre><code>#include &lt;xi/xi_step.hpp&gt;

XI_INSPECT_ENTRY(t, frame) {
    XI_STEP_RUN();            // first line: arms the run's trace
    XI_STEP("acquire");
    …
    XI_STEP("measure/edges"); // "a/b" groups steps under "measure"
    …
    XI_STEP("judge");
}</code></pre>
        <p>Save, then run: each node turns <b>green ✓</b> (ran ok), <b>red ✕</b> (NG verdict or exception) or stays
        <b>grey ○</b> (did not run). Run status needs an <code>expose</code> instance named <code>expose</code>
        in the project. Click a node to jump to its line.</p></div>`;
    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  :root {
    --ok:   var(--vscode-testing-iconPassed, #388a34);
    --ng:   var(--vscode-testing-iconFailed, #e51400);
    --none: var(--vscode-disabledForeground, #8b949e);
    --card: var(--vscode-editorWidget-background, var(--vscode-editor-background));
    --line: var(--vscode-widget-border, var(--vscode-panel-border, #80808059));
    --rail: var(--vscode-panel-border, #80808066);
    --muted: var(--vscode-descriptionForeground);
    --on-badge: var(--vscode-editor-background, #fff);
  }
  * { box-sizing: border-box; }
  body { font-family: var(--vscode-font-family); font-size: var(--vscode-font-size, 13px);
         color: var(--vscode-foreground); background: var(--vscode-editor-background); margin: 0; padding: 0 16px 16px; }
  code, pre, .loc { font-family: var(--vscode-editor-font-family); }
  header.bar { position: sticky; top: 0; z-index: 2; background: var(--vscode-editor-background);
               display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px 0 8px;
               border-bottom: 1px solid var(--line); }
  .title { display: flex; align-items: baseline; gap: 8px; flex: 1 1 auto; min-width: 0; flex-wrap: wrap; }
  .run { font-size: 1.15em; font-weight: 600; }
  .run.crashed { color: var(--ng); }
  .sum { color: var(--muted); }
  .pill { display: inline-flex; align-items: center; gap: 6px; padding: 2px 9px; border-radius: 10px;
          font-size: 11px; border: 1px solid var(--line); color: var(--muted); white-space: nowrap; }
  .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid currentColor; }
  .pill[data-conn="live"] { color: var(--ok); } .pill[data-conn="live"]::before { background: currentColor; }
  .pill[data-conn="stale"], .pill[data-conn="nosink"] { color: var(--vscode-editorWarning-foreground, #bf8803); }
  button.act { font: inherit; font-size: 12px; padding: 3px 10px; cursor: pointer; border-radius: 3px;
               border: 1px solid var(--vscode-button-border, transparent);
               background: var(--vscode-button-secondaryBackground, #8883); color: var(--vscode-button-secondaryForeground, inherit); }
  button.act:hover { background: var(--vscode-button-secondaryHoverBackground, #8885); }
  .legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 11px; color: var(--muted); padding: 6px 0 10px; }
  .legend span { display: inline-flex; align-items: center; gap: 5px; }
  .legend .badge { width: 14px; height: 14px; font-size: 9px; }
  .note { font-size: 11px; color: var(--muted); margin: -4px 0 8px; }
  .banner { display: none; align-items: center; justify-content: space-between; gap: 10px; margin: 0 0 10px;
            padding: 6px 10px; border-left: 3px solid var(--ng); font-size: 12px;
            background: var(--vscode-inputValidation-errorBackground, #e5140014); }
  .banner.on { display: flex; }
  .flow { columns: 2 330px; column-gap: 28px; }
  body.stale .flow { opacity: .55; filter: grayscale(.8); }
  .group { break-inside: avoid; border: 1px dashed var(--line); border-radius: 8px; padding: 4px 6px 0; margin: 2px 0 8px; }
  .ghead { font-size: 11px; font-weight: 600; letter-spacing: .02em; color: var(--muted); padding: 0 0 4px 2px; }
  .ghead .sep { opacity: .6; padding: 0 3px; }
  .node { all: unset; box-sizing: border-box; position: relative; break-inside: avoid; cursor: pointer;
          display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; align-items: center; column-gap: 10px;
          width: 100%; margin: 0 0 4px; padding: 5px 10px 5px 6px; border-radius: 6px;
          border: 1px solid var(--line); border-left: 3px solid var(--none); background: var(--card); }
  .node::before { content: ""; position: absolute; left: 15px; top: -5px; bottom: -5px; width: 2px;
                  background: var(--rail); z-index: 0; }
  .node:hover { background: var(--vscode-list-hoverBackground, var(--card)); }
  .node:focus-visible { outline: 2px solid var(--vscode-focusBorder); outline-offset: 1px; }
  .badge { position: relative; z-index: 1; width: 20px; height: 20px; display: inline-flex; align-items: center;
           justify-content: center; font-size: 12px; font-weight: 700; line-height: 1; color: var(--on-badge);
           border-radius: 50%; }
  .nm { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .loc { font-size: 11px; color: var(--muted); white-space: nowrap; }
  .tag { display: none; }
  .node.ok { border-left-color: var(--ok); }
  .ok > .badge, .badge.ok { background: var(--ok); } .ok > .badge::after, .badge.ok::after { content: "✓"; }
  .node.ng { border-color: var(--ng); border-left-width: 3px;
             background: color-mix(in srgb, var(--ng) 10%, var(--card)); }
  .ng > .badge, .badge.ng { background: var(--ng); border-radius: 4px; } .ng > .badge::after, .badge.ng::after { content: "✕"; }
  .node.none { border-style: dashed; border-left-style: solid; }
  .node.none .nm { color: var(--muted); font-weight: 500; }
  .none > .badge, .badge.none { background: var(--vscode-editor-background); border: 1.5px solid var(--none);
                                 color: var(--none); width: 16px; height: 16px; margin: 2px; }
  .none > .badge::after, .badge.none::after { content: "–"; font-weight: 400; }
  .node.threw > .badge::after { content: "!"; }
  .node.threw .tag { display: inline; grid-column: 2; font-size: 11px; color: var(--ng); }
  .node.threw .tag::after { content: "threw here"; }
  .node.threw .loc { grid-row: 1; grid-column: 3; }
  .node.cur { box-shadow: inset 0 0 0 1px var(--vscode-focusBorder), 0 0 0 1px var(--vscode-focusBorder); }
  .node.cur .loc::before { content: "◂ cursor  "; color: var(--vscode-focusBorder); }
  body.vscode-high-contrast .node, body.vscode-high-contrast-light .node { border-color: var(--vscode-contrastBorder, currentColor); }
  body.vscode-high-contrast .node.ng, body.vscode-high-contrast-light .node.ng { border-width: 2px; border-color: var(--ng); }
  .empty { max-width: 640px; color: var(--vscode-foreground); }
  .empty h2 { font-size: 1.1em; margin: 18px 0 6px; }
  .empty p { color: var(--muted); line-height: 1.5; }
  .empty pre { background: var(--vscode-textCodeBlock-background, var(--card)); padding: 10px 12px; border-radius: 6px;
               overflow-x: auto; font-size: 12px; }
  #unmatched { margin-top: 12px; font-size: 12px; color: var(--muted); }
</style></head><body>
  <header class="bar">
    <div class="title"><span class="run" id="run">No run yet</span><span class="sum" id="sum"></span></div>
    <span class="pill" id="conn" data-conn="idle" role="status">Not connected</span>
    <button class="act" id="rescan" title="Rescan the script for XI_STEP markers and resubscribe">Rescan</button>
  </header>
  <div class="legend" aria-label="Legend">
    <span><span class="badge ok" aria-hidden="true"></span>ran ok</span>
    <span><span class="badge ng" aria-hidden="true"></span>NG or exception</span>
    <span><span class="badge none" aria-hidden="true"></span>did not run</span>
    <span>${markers.length} step${markers.length === 1 ? '' : 's'}${scriptName ? ' · ' + esc(scriptName) : ''}</span>
  </div>
  <div class="note" id="note"></div>
  <div class="banner" id="banner" role="alert"><span id="bannerText"></span>
    <button class="act" id="dismiss" title="Hide this crash report">Dismiss</button></div>
  ${markers.length ? `<main class="flow" role="list">${body}</main>` : empty}
  <div id="unmatched"></div>
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  vscode.setState({ v: 1 });                     // lets the serializer restore the panel
  const nodes = [...document.querySelectorAll('.node')];
  for (const el of nodes) el.addEventListener('click', () => vscode.postMessage({ type: 'reveal', i: +el.dataset.i }));
  document.getElementById('rescan').addEventListener('click', () => vscode.postMessage({ type: 'rescan' }));
  document.getElementById('dismiss').addEventListener('click', () => vscode.postMessage({ type: 'dismissCrash' }));
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const WORD = { ok: 'ran ok', ng: 'NG', none: 'not run' };
  let lastBad = '';
  window.addEventListener('message', (ev) => {
    const m = ev.data || {};
    if (m.type === 'note') { document.getElementById('note').textContent = m.text || ''; return; }
    if (m.type === 'cursor') {
      nodes.forEach((el, i) => el.classList.toggle('cur', i === m.i));
      if (nodes[m.i]) nodes[m.i].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (m.type !== 'status') return;
    nodes.forEach((el, i) => {
      const st = (m.states && m.states[i]) || { status: 'none', threw: false };
      el.classList.remove('ok', 'ng', 'none');
      el.classList.add(st.status);
      const threw = m.threwAt === i;
      el.classList.toggle('threw', threw);
      el.setAttribute('aria-label', el.dataset.name + ', ' + (threw ? 'threw' : WORD[st.status]) + ', ' + el.dataset.loc);
    });
    // Bring what broke into view when it changes (the threw node, else the first NG).
    const bad = m.threwAt >= 0 ? m.threwAt : (m.states || []).findIndex(s => s && s.status === 'ng');
    const badKey = m.run + ':' + bad;
    if (bad >= 0 && nodes[bad] && badKey !== lastBad) nodes[bad].scrollIntoView({ block: 'nearest' });
    lastBad = badKey;
    document.body.classList.toggle('stale', m.conn === 'stale');
    const run = document.getElementById('run');
    run.textContent = m.run != null ? 'Run ' + m.run + (m.conn === 'stale' ? ' (stale)' : '') : 'No run yet';
    run.classList.toggle('crashed', !!m.crashed);
    document.getElementById('sum').textContent = m.summary || '';
    const c = document.getElementById('conn');
    c.dataset.conn = m.conn; c.textContent = m.connText;
    const b = document.getElementById('banner');
    b.classList.toggle('on', !!m.banner);
    document.getElementById('bannerText').textContent = m.banner || '';
    const u = document.getElementById('unmatched');
    u.innerHTML = (m.unmatched && m.unmatched.length)
      ? 'Ran but not in the current scan (rescan after editing?): ' + m.unmatched.map(s => esc(s.p) + ' (' + esc(s.f) + ':' + (Number(s.l) | 0) + ')').join(', ')
      : '';
  });
  vscode.postMessage({ type: 'ready' });
</script>
</body></html>`;
}
