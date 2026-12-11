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

export function parseStepTrace(values: Record<string, unknown> | undefined): StepTrace | undefined {
    const raw = values?.trace;
    if (typeof raw !== 'string') return undefined;
    try {
        const t = JSON.parse(raw);
        if (!t || t.v !== 1 || !Array.isArray(t.steps)) return undefined;
        return t as StepTrace;
    } catch { return undefined; }
}

export type NodeStatus = 'ok' | 'ng' | 'none';
export interface NodeState { status: NodeStatus; threw: boolean; }

// Map a trace onto scanned markers. "f" is the marker's __FILE__ (the full path
// for a script compiled in place). Tiers, each requiring an UNAMBIGUOUS match:
//   1. same full path + line;
//   2. same basename + line, when that basename names exactly one scanned file
//      (the script was compiled from another location, e.g. a working copy);
//   3. same name in that file, when exactly one untaken marker has it (the scan
//      went stale after an edit moved the line).
// Anything else is reported as unmatched, never guessed. Markers absent from the
// trace are "none" (not run / no data → grey).
export function applyTrace(markers: StepMarker[], trace: StepTrace | undefined):
        { states: NodeState[]; unmatched: TraceStep[] } {
    const states: NodeState[] = markers.map(() => ({ status: 'none', threw: false }));
    const unmatched: TraceStep[] = [];
    if (!trace) return { states, unmatched };
    const norm = (f: string) => path.resolve(f.replace(/\\/g, '/')).replace(/\\/g, '/').toLowerCase();
    const base = (f: string) => path.basename(f.replace(/\\/g, '/')).toLowerCase();
    const filesByBase = new Map<string, Set<string>>();
    for (const m of markers) {
        const b = base(m.file);
        if (!filesByBase.has(b)) filesByBase.set(b, new Set());
        filesByBase.get(b)!.add(norm(m.file));
    }
    // The scanned file a trace "f" refers to: exact path, else a unique basename.
    const fileFor = (f: string): string | undefined => {
        const n = norm(f || '');
        for (const set of filesByBase.values()) if (set.has(n)) return n;
        const set = filesByBase.get(base(f || ''));
        return set && set.size === 1 ? [...set][0] : undefined;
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
        const c = markers.map((m, k) => k).filter(k =>
            !taken.has(k) && markers[k].name === st.p && norm(markers[k].file) === file);
        if (c.length === 1) set(c[0], st); else unmatched.push(st);
    }
    return { states, unmatched };
}

// ---------------------------------------------------------------------------
// Panel HTML. Nodes are a plain grid in code order (no drag, no layout file);
// status arrives later via postMessage({type:'status', …}).
// ---------------------------------------------------------------------------
export function renderStepMapHtml(markers: StepMarker[], projectDir?: string): string {
    const esc = (s: string) => s.replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]!));
    const rel = (f: string) => projectDir ? path.relative(projectDir, f) || path.basename(f) : path.basename(f);
    const cards = markers.map((m, i) => `
      <button class="node none" data-i="${i}" title="${esc(rel(m.file))}:${m.line}">
        <span class="dot"></span>
        <span class="nm">${esc(m.name)}</span>
        <span class="loc">${esc(path.basename(m.file))}:${m.line}</span>
      </button>`).join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  :root { --ok: var(--vscode-testing-iconPassed, #3fb950); --ng: var(--vscode-testing-iconFailed, #f85149);
          --none: var(--vscode-disabledForeground, #8b949e); }
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground);
         background: var(--vscode-editor-background); padding: 12px 16px; margin: 0; }
  .bar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
  .run { font-weight: 600; }
  .hint { color: var(--vscode-descriptionForeground); font-size: 12px; }
  .banner { display: none; gap: 10px; align-items: center; justify-content: space-between;
            margin: 0 0 10px; padding: 6px 10px; border-left: 3px solid var(--ng);
            background: var(--vscode-inputValidation-errorBackground, #f8514922); font-size: 12px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
  .node { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: 12px 1fr;
          column-gap: 8px; row-gap: 2px; align-items: center; padding: 9px 12px; border-radius: 6px;
          border: 1px solid var(--vscode-widget-border, #8884); border-left-width: 4px;
          background: var(--vscode-editorWidget-background); min-width: 0; }
  .node:hover, .node:focus-visible { outline: 1px solid var(--vscode-focusBorder); }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--none); }
  .nm { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .loc { grid-column: 2; color: var(--vscode-descriptionForeground); font-size: 11px;
         font-family: var(--vscode-editor-font-family); }
  .node.ok { border-left-color: var(--ok); } .node.ok .dot { background: var(--ok); }
  .node.ng { border-left-color: var(--ng); } .node.ng .dot { background: var(--ng); }
  .node.none { border-left-color: var(--none); opacity: .7; }
  .node.threw .nm::after { content: " ⚠ threw"; color: var(--ng); font-weight: 400; font-size: 11px; }
  .empty { color: var(--vscode-descriptionForeground); }
  button.act { font: inherit; font-size: 12px; padding: 3px 9px; cursor: pointer; border: none; border-radius: 4px;
               background: var(--vscode-button-secondaryBackground, #8883); color: var(--vscode-button-secondaryForeground, inherit); }
  #unmatched { margin-top: 12px; font-size: 12px; color: var(--vscode-descriptionForeground); }
</style></head><body>
  <div class="bar">
    <span class="run" id="run">No run yet</span>
    <span class="hint" id="note">Status from the <code>xi.steps</code> channel of the <code>expose</code> instance.</span>
    <button class="act" id="rescan" title="Rescan the script for XI_STEP markers and resubscribe">⟳ Rescan</button>
  </div>
  <div class="banner" id="banner"><span id="bannerText"></span>
    <button class="act" id="dismiss" title="Hide this crash report">Dismiss</button></div>
  <div class="grid">${markers.length ? cards
        : '<div class="empty">No <code>XI_STEP("…")</code> markers found in the script or its #included project headers.</div>'}</div>
  <div id="unmatched"></div>
<script>
  const vscode = acquireVsCodeApi();
  const nodes = [...document.querySelectorAll('.node')];
  for (const el of nodes) el.addEventListener('click', () => vscode.postMessage({ type: 'reveal', i: +el.dataset.i }));
  document.getElementById('rescan').addEventListener('click', () => vscode.postMessage({ type: 'rescan' }));
  document.getElementById('dismiss').addEventListener('click', () => vscode.postMessage({ type: 'dismissCrash' }));
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  window.addEventListener('message', (ev) => {
    const m = ev.data || {};
    if (m.type === 'note') { document.getElementById('note').textContent = m.text; return; }
    if (m.type !== 'status') return;
    nodes.forEach((el, i) => {
      const st = (m.states && m.states[i]) || { status: 'none', threw: false };
      el.classList.remove('ok', 'ng', 'none');
      el.classList.add(st.status);
      el.classList.toggle('threw', !!(m.threwAt === i));
    });
    document.getElementById('run').textContent = m.run != null ? 'Run ' + m.run + ' · ' + m.summary : 'No run yet';
    const b = document.getElementById('banner');
    if (m.crash) { b.style.display = 'flex'; document.getElementById('bannerText').textContent = m.crash; }
    else { b.style.display = 'none'; }
    const u = document.getElementById('unmatched');
    u.innerHTML = (m.unmatched && m.unmatched.length)
      ? 'Ran but not in the current scan (rescan after editing?): ' + m.unmatched.map(s => esc(s.p) + ' (' + esc(s.f) + ':' + s.l + ')').join(', ')
      : '';
  });
  vscode.postMessage({ type: 'ready' });
</script>
</body></html>`;
}
