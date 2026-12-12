// stepMapSources.ts — host-side gathering of a script's sources for the step
// scan: the entry script + its project #include closure (quoted, <...> via
// project.json include_dirs, bounded by the project root), and the phase-1
// lexer `maskSource`. No `vscode` import (unit-tested under node --test).
//
// Owner: P2a. Decision D7 moves the lexer/scanner into ONE module in
// ui-components (src/step-scan.mjs) used by the host, the webview and the
// export lint; `maskSource` / `scanStepMarkers` here are its starting point
// and go away when P2a lands. `collectStepSources` (file IO, include
// resolution) stays host-side. Contract: docs/roadmap/step-map-ui/contract.md.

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
