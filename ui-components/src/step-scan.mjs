//
// step-scan.mjs — THE static step scanner (decision D7): one module used by
// the VS Code host (stepMapHost.ts), the webview and the export lint.
// Input: the script's sources (entry first, then its #include closure, as
// stepMapSources.ts collectStepSources() returns them, with file paths already
// made script-folder-relative). Output: ScanModel, contract.md §3
// (vscode-extension/src/stepMapContract.ts). Golden: protocol/fixtures/step-map/.
//
// Pure ES module: no node or DOM imports (runs in the extension host, the
// webview and node tests alike). Offsets are UTF-16 code units, like VS Code.
//
// Passes, per file:
//   1. maskSource      comments and string/char contents blanked (newlines
//                      kept); raw strings, digit separators, `//` line
//                      continuation; every string literal remembered by the
//                      offset of its opening quote.
//   2. preprocess      directive lines blanked; `#if 0` / `#if false` (and the
//                      `#else` of `#if 1`) blanked; branches after the first of
//                      an unknown conditional keep their markers but lose their
//                      braces (ctags rule, the scan follows the first branch);
//                      `#include` targets, macros whose body holds a marker.
//   3. tokenize        identifiers (qualified `a::b` as one token), strings,
//                      numbers, punctuation.
//   4. structure       blocks, bracket matching, statement starts (so a range
//                      ends before the `if`/`for` line that owns a block, also
//                      in Allman style), case labels.
//   5. events          XI_STEP / xi::step / xi::step_end / xi::each (only as
//                      `for (… : xi::each("n", …)) {`) / xi::each_parallel (with
//                      a lambda body) / xi::check / xi::show / xi::use.
// Then the line ranges of spec §2.2, `#n` per site (contract §1), items, uses
// and the warnings of contract §3.
//
// Owner: P2a.
//

import { t, DEFAULT_LANG } from "./step-i18n.mjs";

/** Characters a step, scope or check name must not contain (contract §1). */
export const RESERVED_CHARS = "/[]#:~|";
const RESERVED_RE = /[/[\]#:~|]/;

const isIdentCh = (c) => c !== undefined && /[A-Za-z0-9_]/.test(c);

// ---------------------------------------------------------------------------
// 1. Lexer mask
// ---------------------------------------------------------------------------

/**
 * Blank comments and the CONTENTS of string / char literals (quotes and
 * newlines kept, so offsets and line numbers survive).
 * @param {string} text
 * @returns {{ code: string, literals: Map<number, {prefix: string, raw: boolean, text: string, end: number}> }}
 */
export function maskSource(text) {
  const out = new Array(text.length);
  const literals = new Map();
  const n = text.length;
  let i = 0;
  const blank = (from, to) => { for (let k = from; k < to; k++) out[k] = text[k] === "\n" || text[k] === "\r" ? text[k] : " "; };
  while (i < n) {
    const c = text[i], d = text[i + 1];
    if (c === "/" && d === "/") {                          // line comment (with \-continuation)
      let j = i;
      while (j < n && text[j] !== "\n") {
        if (text[j] === "\\" && (text[j + 1] === "\n" || (text[j + 1] === "\r" && text[j + 2] === "\n"))) j += text[j + 1] === "\r" ? 2 : 1;
        j++;
      }
      blank(i, j); i = j; continue;
    }
    if (c === "/" && d === "*") {                          // block comment
      const e = text.indexOf("*/", i + 2);
      const j = e < 0 ? n : e + 2;
      blank(i, j); i = j; continue;
    }
    if (c === '"' || c === "'") {
      // Prefix (R, u8, u8R, L, LR, u, U, …) = the identifier run just before.
      let p = i;
      while (p > 0 && isIdentCh(text[p - 1])) p--;
      const prefix = text.slice(p, i);
      if (c === "'" && /^[0-9]/.test(prefix)) { out[i] = c; i++; continue; }   // digit separator 1'000
      if (c === '"' && /^(u8|u|U|L)?R$/.test(prefix)) {      // raw string R"delim( … )delim"
        const open = text.indexOf("(", i + 1);
        const delim = open < 0 ? "" : text.slice(i + 1, open);
        const close = open < 0 ? -1 : text.indexOf(")" + delim + '"', open + 1);
        const j = close < 0 ? n : close + delim.length + 2;
        literals.set(i, { prefix, raw: true, text: open < 0 ? "" : text.slice(open + 1, close < 0 ? n : close), end: j });
        out[i] = '"'; blank(i + 1, j - 1); if (j - 1 < n && j - 1 > i) out[j - 1] = '"';
        i = j; continue;
      }
      let j = i + 1;
      while (j < n && text[j] !== c && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
      const end = Math.min(j, n);
      if (c === '"') literals.set(i, { prefix, raw: false, text: text.slice(i + 1, end), end: Math.min(end + 1, n) });
      out[i] = c; blank(i + 1, end); if (end < n) out[end] = text[end] === "\n" ? "\n" : text[end];
      i = end + 1; continue;
    }
    out[i] = c; i++;
  }
  return { code: out.join(""), literals };
}

/**
 * C escapes → the string the compiler stores (UTF-8 source, /utf-8): `\xE5\x88\xA4`
 * are bytes of one UTF-8 sequence, not three Latin-1 characters.
 * @param {string} s
 */
export function unescapeC(s) {
  if (!s.includes("\\")) return s;
  const bytes = [];
  const pushStr = (str) => { for (const b of new TextEncoder().encode(str)) bytes.push(b); };
  for (let i = 0; i < s.length;) {
    if (s[i] !== "\\") {
      const cp = s.codePointAt(i); const ch = String.fromCodePoint(cp);
      pushStr(ch); i += ch.length; continue;
    }
    const e = s[i + 1];
    let m;
    if (e === "x" && (m = /^[0-9A-Fa-f]+/.exec(s.slice(i + 2)))) { bytes.push(parseInt(m[0], 16) & 0xff); i += 2 + m[0].length; continue; }
    if ((m = /^[0-7]{1,3}/.exec(s.slice(i + 1)))) { bytes.push(parseInt(m[0], 8) & 0xff); i += 1 + m[0].length; continue; }
    if (e === "u" && (m = /^[0-9A-Fa-f]{4}/.exec(s.slice(i + 2)))) { pushStr(String.fromCodePoint(parseInt(m[0], 16))); i += 6; continue; }
    if (e === "U" && (m = /^[0-9A-Fa-f]{8}/.exec(s.slice(i + 2)))) { pushStr(String.fromCodePoint(parseInt(m[0], 16))); i += 10; continue; }
    const simple = { n: "\n", t: "\t", r: "\r", a: "\x07", b: "\b", f: "\f", v: "\v" }[e];
    pushStr(simple ?? (e ?? ""));
    i += 2;
  }
  return new TextDecoder("utf-8").decode(new Uint8Array(bytes));
}

const lineStartsOf = (text) => {
  const ls = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") ls.push(i + 1);
  return ls;
};
const lineAt = (starts, off) => {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; }
  return lo + 1;
};

// ---------------------------------------------------------------------------
// 2. Preprocessor
// ---------------------------------------------------------------------------

const MARKER_IN_MACRO = /\bXI_STEP\s*\(|\bxi\s*::\s*(?:each|each_parallel|step)\s*\(/;

function evalCond(kind, expr) {
  if (kind !== "if" && kind !== "elif") return null;
  const e = expr.trim();
  if (/^(0+|false)$/.test(e)) return false;
  if (/^(1|true)$/.test(e)) return true;
  return null;
}

/**
 * @param {string} code  masked source
 * @param {Map<number, any>} literals
 * @param {number[]} starts
 */
function preprocess(code, literals, starts) {
  const chars = code.split("");
  const includes = [];        // {target, angled, line}
  const macros = new Map();   // name → line of #define
  const warnings = [];        // {code, line, msg}
  const altRanges = [];       // [from, to) offsets of non-first branches of unknown conditionals
  const stack = [];           // {line, anyOn, taken, state, deltas: number[], unknown}
  const state = () => { let s = "on"; for (const f of stack) { if (f.state === "off") return "off"; if (f.state === "alt") s = "alt"; } return s; };
  const nLines = starts.length;
  const lineEnd = (l) => (l < nLines ? starts[l] : code.length);    // l is 1-based; end = start of the next line
  let usingXi = false;
  for (let l = 1; l <= nLines; l++) {
    const from = starts[l - 1], to = lineEnd(l);
    const ln = code.slice(from, to);
    if (/^\s*#/.test(ln)) {
      let last = l;                                       // continuation lines
      while (/\\\s*$/.test(code.slice(starts[last - 1], lineEnd(last))) && last < nLines) last++;
      const dirFrom = from, dirTo = lineEnd(last);
      const dir = code.slice(dirFrom, dirTo);
      const m = /^\s*#\s*(\w+)\s*([\s\S]*)$/.exec(dir.replace(/\\\r?\n/g, " "));
      const kind = m ? m[1] : "", rest = m ? m[2] : "";
      const cur = state();
      if (kind === "if" || kind === "ifdef" || kind === "ifndef") {
        const ev = evalCond(kind, rest);
        const parentOff = cur === "off";
        const f = { line: l, anyOn: false, taken: false, state: "off", deltas: [0], unknown: ev === null };
        if (!parentOff) {
          if (ev === false) f.state = "off";
          else { f.state = "on"; f.anyOn = true; f.taken = ev === true; }
        }
        f.parentOff = parentOff;
        if (f.state === "off") f.deltas[0] = NaN;
        stack.push(f);
      } else if ((kind === "elif" || kind === "else") && stack.length) {
        const f = stack.at(-1);
        f.deltas.push(0);
        const ev = kind === "else" ? true : evalCond(kind, rest);
        if (f.parentOff || f.taken || ev === false) f.state = "off";
        else {
          f.state = f.anyOn ? "alt" : "on";
          if (f.anyOn) f.unknown = true;
          f.anyOn = true;
          if (ev === true && kind === "elif") f.taken = true;
          if (kind === "else" && !f.unknown && f.state === "on") f.taken = true;
        }
        if (f.state === "off") f.deltas[f.deltas.length - 1] = NaN;
      } else if (kind === "endif" && stack.length) {
        const f = stack.pop();
        const live = f.deltas.filter((x) => !Number.isNaN(x));
        if (live.length > 1 && live.some((x) => x !== live[0]))
          warnings.push({ code: "unbalanced-braces", line: f.line, key: "scan.ifBraces" });
        if (stack.length && !Number.isNaN(live[0] ?? 0)) {
          const p = stack.at(-1); p.deltas[p.deltas.length - 1] += live[0] ?? 0;
        }
      } else if (cur !== "off" && kind === "include") {
        const q = dir.indexOf('"'), a = /<([^>\n]+)>/.exec(dir);
        if (q >= 0 && (a === null || q < a.index)) {
          const lit = literals.get(dirFrom + q);
          if (lit && lit.text) includes.push({ target: lit.text, angled: false, line: l });
        } else if (a) includes.push({ target: a[1].trim(), angled: true, line: l });
      } else if (cur !== "off" && kind === "define") {
        const dm = /^([A-Za-z_]\w*)([\s\S]*)$/.exec(rest);
        if (dm && MARKER_IN_MACRO.test(dm[2])) macros.set(dm[1], l);
      }
      for (let k = dirFrom; k < dirTo; k++) if (chars[k] !== "\n" && chars[k] !== "\r") chars[k] = " ";
      l = last;
      continue;
    }
    const st = state();
    if (st === "off") { for (let k = from; k < to; k++) if (chars[k] !== "\n" && chars[k] !== "\r") chars[k] = " "; continue; }
    let delta = 0;
    for (let k = from; k < to; k++) { if (chars[k] === "{") delta++; else if (chars[k] === "}") delta--; }
    if (stack.length) stack.at(-1).deltas[stack.at(-1).deltas.length - 1] += delta;
    if (st === "alt") {
      for (let k = from; k < to; k++) if (chars[k] === "{" || chars[k] === "}") chars[k] = " ";
      altRanges.push([from, to]);
    }
    if (/\busing\s+namespace\s+xi\s*;/.test(ln)) usingXi = true;
  }
  return { code: chars.join(""), includes, macros, warnings, altRanges, usingXi };
}

/**
 * `#include` targets of one source (outside comments and `#if 0`), in order.
 * @param {string} text
 * @returns {{target: string, angled: boolean}[]}
 */
export function scanIncludes(text) {
  const { code, literals } = maskSource(text);
  return preprocess(code, literals, lineStartsOf(text)).includes.map(({ target, angled }) => ({ target, angled }));
}

// ---------------------------------------------------------------------------
// 3. Tokenizer
// ---------------------------------------------------------------------------

const ID = "[A-Za-z_\\u0080-\\uFFFF][\\w\\u0080-\\uFFFF]*";
const TOKEN_RE = new RegExp(
  `(\\s+)|((?:::\\s*)?${ID}(?:\\s*::\\s*${ID})*)|(\\d[\\w.']*)|(")|(')|(::|->|[{}()\\[\\];,:.=])|([\\s\\S])`, "y");

function tokenize(code, literals) {
  const toks = [];
  TOKEN_RE.lastIndex = 0;
  let m;
  while (TOKEN_RE.lastIndex < code.length && (m = TOKEN_RE.exec(code))) {
    const off = m.index;
    if (m[1]) continue;
    if (m[2]) { toks.push({ k: "id", v: m[2].replace(/\s+/g, "").replace(/^::/, ""), off }); continue; }
    if (m[3]) { toks.push({ k: "num", v: m[3], off }); continue; }
    if (m[4]) {
      const lit = literals.get(off);
      const end = lit ? lit.end : (code.indexOf('"', off + 1) + 1 || code.length);
      // A prefix (u8, L, R…) was tokenized as an identifier just before: fold it in.
      const prev = toks.at(-1);
      if (prev && prev.k === "id" && lit && lit.prefix && prev.off + prev.v.length === off && prev.v === lit.prefix) toks.pop();
      toks.push({ k: "str", v: '"', lit, off });
      TOKEN_RE.lastIndex = Math.max(end, off + 1);
      continue;
    }
    if (m[5]) {                                          // char literal: skip to its closing quote
      const prev = toks.at(-1);
      if (prev && prev.k === "id" && /^(u8|u|U|L)$/.test(prev.v) && prev.off + prev.v.length === off) toks.pop();
      let j = off + 1;
      while (j < code.length && code[j] !== "'" && code[j] !== "\n") j++;
      toks.push({ k: "chr", v: "'", off });
      TOKEN_RE.lastIndex = Math.min(j + 1, code.length);
      continue;
    }
    toks.push({ k: "op", v: m[6] || m[7], off });
  }
  return toks;
}

// ---------------------------------------------------------------------------
// 4. Structure: blocks, bracket matching, statement starts, labels
// ---------------------------------------------------------------------------

const CONT_AFTER_BLOCK = new Set([";", ",", ")", "]", "}", ".", "->", "(", "[", "=", "else", "catch"]);
const CONTAINER_KW = new Set(["namespace", "class", "struct", "union", "enum"]);

function structure(T) {
  const match = new Int32Array(T.length).fill(-1);
  const blocks = [];                     // {id, open, close, parent, ownerStmt, depth}
  const blockAtOpen = new Map();
  const labels = [];                     // token index of the label's first token
  const frames = [{ block: -1, paren: 0, stmt: -1, open: [] }];
  let topExtra = [];
  for (let i = 0; i < T.length; i++) {
    const t = T[i], f = frames.at(-1);
    if (f.stmt < 0) f.stmt = i;
    t.blk = f.block; t.stmt = f.stmt; t.pd = f.paren;
    const v = t.k === "op" ? t.v : null;
    if (v === "(" || v === "[") { f.paren++; f.open.push(i); }
    else if (v === ")" || v === "]") {
      if (f.open.length) { const o = f.open.pop(); match[o] = i; match[i] = o; f.paren--; }
    } else if (v === "{") {
      const parent = f.block;
      const b = { id: blocks.length, open: i, close: -1, parent, ownerStmt: f.stmt, depth: parent < 0 ? 1 : blocks[parent].depth + 1, inParen: f.paren > 0 };
      blocks.push(b); blockAtOpen.set(i, b);
      frames.push({ block: b.id, paren: 0, stmt: -1, open: [] });
    } else if (v === "}") {
      if (frames.length === 1) { topExtra.push(i); continue; }
      const fr = frames.pop();
      const b = blocks[fr.block];
      b.close = i; match[b.open] = i; match[i] = b.open;
      const pf = frames.at(-1);
      t.blk = pf.block; t.stmt = pf.stmt; t.pd = pf.paren;
      if (pf.paren === 0) {
        const nx = T[i + 1];
        const keep = nx && (CONT_AFTER_BLOCK.has(nx.v) || (nx.v === "while" && T[b.ownerStmt]?.v === "do"));
        if (!keep) pf.stmt = -1;
      }
    } else if (v === ";") { if (f.paren === 0) f.stmt = -1; }
    else if (v === ":" && f.paren === 0) {
      const s = T[f.stmt];
      const nx = T[i + 1];
      if (s && (s.v === "case" || s.v === "default" || (f.stmt === i - 1 && s.k === "id" && !(nx && nx.v === ":")))) {
        if (s.v === "case" || s.v === "default") labels.push(f.stmt);
        f.stmt = -1;
      }
    }
  }
  const unclosed = frames.slice(1).map((fr) => blocks[fr.block].open);
  return { match, blocks, blockAtOpen, labels, extra: topExtra, unclosed };
}

/** Keyword that owns block b: for/while/do/if/else/switch/try/catch, 'lambda', 'container' or 'func'. */
function headerKw(T, S, b) {
  const p = T[b.open - 1];
  if (!p) return "other";
  if (p.v === ")" && S.match[b.open - 1] >= 0) {
    const before = T[S.match[b.open - 1] - 1];
    if (before && ["for", "while", "if", "switch", "catch"].includes(before.v)) return before.v;
    if (before && before.v === "]") return "lambda";
  }
  if (p.v === "]") return "lambda";
  if (["else", "do", "try"].includes(p.v)) return p.v;
  for (let j = b.ownerStmt; j >= 0 && j < b.open; j++) {
    if (T[j].k === "id" && (CONTAINER_KW.has(T[j].v) || (j === b.ownerStmt && T[j].v === "extern"))) return "container";
    if (T[j].v === "(" && S.match[j] > j) j = S.match[j];
  }
  return "func";
}

// ---------------------------------------------------------------------------
// 5. Scanner
// ---------------------------------------------------------------------------

/** Split the args of the call whose `(` is at o: returns [startTok, endTok) pairs. */
function callArgs(T, match, o) {
  const c = match[o];
  if (c < 0) return null;
  const args = [];
  let s = o + 1;
  for (let j = o + 1; j < c; j++) {
    const v = T[j].v;
    if ((v === "(" || v === "[" || v === "{") && match[j] > j) { j = match[j]; continue; }
    if (v === "," && T[j].k === "op") { args.push([s, j]); s = j + 1; }
  }
  if (s < c || args.length) args.push([s, c]);
  return { args, close: c };
}

/** Adjacent string literals at [a, b): the compiled name, or why not. */
function literalArg(T, a, b) {
  if (a >= b || T[a].k !== "str") return { err: "not-literal" };
  let s = "";
  let j = a;
  for (; j < b && T[j].k === "str"; j++) {
    const lit = T[j].lit;
    if (!lit) return { err: "not-literal" };
    if (lit.prefix && lit.prefix !== "R") return { err: "prefix", prefix: lit.prefix };
    s += lit.raw ? lit.text : unescapeC(lit.text);
  }
  if (j !== b) return { err: "not-literal" };
  return { name: s, raw: T.slice(a, b).some((t) => t.lit?.raw) };
}

/** First `{` at the top level of [a, b) — a lambda's body. */
function lambdaBody(T, match, a, b) {
  if (a >= b || T[a].v !== "[") return -1;
  for (let j = a; j < b; j++) {
    if (T[j].v === "{") return j;
    if ((T[j].v === "(" || T[j].v === "[") && match[j] > j) j = match[j];
  }
  return -1;
}

/** What is wrong with a name, as a nested i18n message (step-i18n.mjs), or null. */
const nameProblem = (name) => {
  if (!name.trim()) return { key: "scan.name.empty" };
  if (RESERVED_RE.test(name)) return { key: "scan.name.reserved", args: { chars: RESERVED_CHARS.split("").join(" ") } };
  if (name !== name.trim()) return { key: "scan.name.spaces" };
  if (name.normalize("NFC") !== name) return { key: "scan.name.nfc" };
  return null;
};

/**
 * Scan one script (entry + #include closure) → ScanModel (contract §3).
 * Each warning carries `key` + `args` (step-i18n.mjs) so a view can re-render
 * it in another language, and `msg`: that text in `opts.lang` (default zh-TW).
 * @param {{file: string, text: string}[]} sources
 * @param {{lang?: string}} [opts]
 * @returns {import('./step-scan.d.mts').ScanModel}
 */
export function scanSources(sources, opts = {}) {
  const lang = opts.lang || DEFAULT_LANG;
  const files = sources.map((s) => s.file);
  const warnings = [];
  const warn = (code, file, line, key, args) => {
    const w = { code, file, line, key, msg: t(lang, key, args) };
    if (args) w.args = args;
    warnings.push(w);
  };
  const steps = [], scopes = [], items = [], uses = [];
  let hasTraceRun = false;
  const parsed = [];

  sources.forEach((src, fi) => {
    const file = src.file, text = src.text;
    const starts = lineStartsOf(text);
    const lineOf = (off) => lineAt(starts, off);
    const { code: masked, literals } = maskSource(text);
    const pp = preprocess(masked, literals, starts);
    for (const w of pp.warnings) warn(w.code, file, w.line, w.key, w.args);
    const T = tokenize(pp.code, literals);
    for (const t of T) t.line = lineOf(t.off);
    const S = structure(T);
    for (const i of S.extra) warn("unbalanced-braces", file, T[i].line, "scan.extraBrace");
    for (const i of S.unclosed) warn("unbalanced-braces", file, T[i].line, "scan.unclosedBrace");
    const B = S.blocks;
    const kw = B.map((b) => headerKw(T, S, b));
    const isAlt = (off) => pp.altRanges.some(([a, b]) => off >= a && off < b);
    // Blank test after masking + preprocessing: comment-only, directive and
    // `#if 0` lines count as blank (dropped from the end of a range).
    const blankLine = (l) => pp.code.slice(starts[l - 1], l < starts.length ? starts[l] : pp.code.length).trim() === "";
    const lastLine = starts.length;
    const closeLine = (bi) => (bi < 0 ? lastLine + 1 : B[bi].close >= 0 ? T[B[bi].close].line : lastLine + 1);
    // Function body = the outermost non-container block.
    const funcBody = (bi) => {
      let f = -1;
      for (let x = bi; x >= 0; x = B[x].parent) if (kw[x] !== "container") f = x;
      return f;
    };
    const isUnder = (bi, anc) => { for (let x = bi; x >= 0; x = B[x].parent) if (x === anc) return true; return anc < 0; };
    const childUnder = (bi, anc) => { let x = bi; while (x >= 0 && B[x].parent !== anc) x = B[x].parent; return x; };

    const scopeOfBlock = new Map();      // body block → scope record
    const enclosingScope = (bi) => { for (let x = bi; x >= 0; x = B[x].parent) if (scopeOfBlock.has(x)) return scopeOfBlock.get(x); return null; };
    const ev = [];                        // range-rule events: {kind, tok, blk}
    const fileSteps = [], fileItems = [], fileUses = [];
    const traceRunBlocks = new Set();
    const prevIsMember = (i) => i > 0 && (T[i - 1].v === "." || T[i - 1].v === "->");

    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      if (t.k !== "id") continue;
      const v = t.v;
      if (v === "XI_TRACE_RUN" || v === "XI_STEP_RUN") { hasTraceRun = true; traceRunBlocks.add(funcBody(t.blk)); continue; }
      if (pp.macros.has(v)) { warn("unsupported-syntax", file, t.line, "scan.macro", { name: v }); continue; }
      const call = T[i + 1]?.v === "(";
      if (!call) continue;
      if (pp.usingXi && !prevIsMember(i) && (v === "each" || v === "each_parallel" || v === "step")) {
        warn("unsupported-syntax", file, t.line, "scan.noPrefix", { fn: v });
        continue;
      }
      if (prevIsMember(i)) continue;
      const A = callArgs(T, S.match, i + 1);
      if (!A) continue;
      const arg0 = A.args[0] ? literalArg(T, A.args[0][0], A.args[0][1]) : { err: "not-literal" };
      const alt = isAlt(t.off);
      const litProblem = (what) => {
        if (arg0.err === "prefix") warn("name-not-literal", file, t.line, "scan.prefixLiteral",
          { what, prefix: arg0.prefix, kind: arg0.prefix === "u8" ? "char8_t" : { key: "scan.wide" } });
        else warn("name-not-literal", file, t.line, "scan.notLiteral", { what });
      };
      if (v === "XI_STEP" || v === "xi::step") {
        if (arg0.err) { litProblem(v); continue; }
        let body = -1;
        if (v === "xi::step" && A.args[1]) {
          const lb = lambdaBody(T, S.match, A.args[1][0], A.args[1][1]);
          if (lb >= 0) body = S.blockAtOpen.get(lb).id;
        }
        const st = { name: arg0.name, file, fi, line: t.line, tok: i, blk: t.blk, body, alt, kind: v };
        fileSteps.push(st);
        ev.push({ kind: "step", tok: i, blk: t.blk, st });
        continue;
      }
      if (v === "xi::step_end") { ev.push({ kind: "end", tok: i, blk: t.blk }); continue; }
      if (v === "xi::each" || v === "xi::each_parallel") {
        const parallel = v === "xi::each_parallel";
        let body = -1, startTok = i;
        if (!parallel) {
          const c = A.close;
          const fc = c + 1;
          if (T[i - 1]?.v === ":" && T[fc]?.v === ")" && S.match[fc] >= 0 && T[S.match[fc] - 1]?.v === "for" && T[fc + 1]?.v === "{") {
            body = S.blockAtOpen.get(fc + 1)?.id ?? -1;
            startTok = S.match[fc] - 1;
          }
        } else if (A.args[2]) {
          const lb = lambdaBody(T, S.match, A.args[2][0], A.args[2][1]);
          if (lb >= 0) body = S.blockAtOpen.get(lb)?.id ?? -1;
          startTok = t.stmt;
        }
        if (body < 0) {
          warn("each-form", file, t.line, parallel ? "scan.eachParallelForm" : "scan.eachForm");
          continue;
        }
        if (arg0.err) { litProblem(v); continue; }
        const parent = enclosingScope(t.blk);
        const sc = {
          name: arg0.name, tpl: (parent ? parent.tpl + "/" : "") + arg0.name, parent: parent ? parent.tpl : null,
          file, line: T[startTok].line, endLine: closeLine(body), parallel, fi, tok: startTok, body,
        };
        scopeOfBlock.set(body, sc);
        scopes.push(sc);
        ev.push({ kind: "scope", tok: startTok, blk: t.blk });
        continue;
      }
      if (v === "xi::check" || v === "xi::show") {
        const kind = v === "xi::check" ? "check" : "show";
        const it = { kind, name: arg0.err ? null : arg0.name, file, fi, line: t.line, tok: i, blk: t.blk };
        if (arg0.err) litProblem(v);
        if (kind === "check") {
          let code;
          let declared = false;
          for (let j = i + 2; j < A.close; j++) {
            if (T[j].v === "." && T[j + 1]?.v === "code" && T[j + 2]?.v === "=") {
              declared = true;
              const neg = T[j + 3]?.v === "-";
              const nt = T[j + 3 + (neg ? 1 : 0)];
              if (nt?.k === "num" && /^\d+$/.test(nt.v)) code = (neg ? -1 : 1) * parseInt(nt.v, 10);
              break;
            }
          }
          if (code !== undefined) it.code = code;
          if (!declared) warn("check-no-code", file, t.line, "scan.checkNoCode");
        }
        fileItems.push(it);
        continue;
      }
      if (v === "xi::use") {
        if (!arg0.err) fileUses.push({ instance: arg0.name, file, fi, line: t.line, tok: i, blk: t.blk });
        continue;
      }
    }
    for (const li of S.labels) ev.push({ kind: "label", tok: li, blk: T[li].blk });
    ev.sort((a, b) => a.tok - b.tok);

    // ---- per-step: scope, line range (spec §2.2), branch, loop ------------------
    const ownerLine = (bi) => T[B[bi].ownerStmt]?.line ?? T[B[bi].open].line;
    for (const st of fileSteps) {
      const sc = enclosingScope(st.blk);
      st.scope = sc;
      if (st.body >= 0) {                 // xi::step("n", [&]{ … }): the lambda's braces
        st.endLine = Math.max(st.line, closeLine(st.body));
      } else {
        const inner = st.blk;
        let end = null;
        let lo = 0, hi = ev.length;            // first event after the marker
        while (lo < hi) { const mid = (lo + hi) >> 1; if (ev[mid].tok <= st.tok) lo = mid + 1; else hi = mid; }
        for (let k = lo; k < ev.length; k++) {
          const e = ev[k];
          if (e.kind === "label" || e.kind === "end") {
            if (e.blk !== inner) continue;
            end = e.kind === "end" ? T[e.tok].line : T[e.tok].line - 1;
            break;
          }
          if (e.blk === inner) { end = T[T[e.tok].stmt].line - 1; break; }
          if (isUnder(e.blk, inner) && e.blk >= 0) { end = ownerLine(childUnder(e.blk, inner)) - 1; break; }
        }
        if (end === null) end = closeLine(inner) - 1;
        if (end > lastLine) end = lastLine;
        while (end > st.line && blankLine(end)) end--;
        st.endLine = Math.max(end, st.line);
      }
      // branch / loop relative to the scope's own block (or the function body)
      const base = sc ? sc.body : funcBody(st.blk);
      const prev = T[st.tok - 1];
      let unbraced = null;
      if (prev && prev.v === ")" && S.match[st.tok - 1] >= 0) {
        const kwTok = T[S.match[st.tok - 1] - 1];
        if (kwTok && ["if", "for", "while", "switch"].includes(kwTok.v)) unbraced = kwTok.v;
      } else if (prev && (prev.v === "else" || prev.v === "do")) unbraced = prev.v;
      if (unbraced && st.body < 0) {     // `if (x) XI_STEP("a");` — the body is this one statement
        const c = S.match[st.tok + 1];
        const stmtEnd = c >= 0 && T[c + 1]?.v === ";" ? T[c + 1].line : c >= 0 ? T[c].line : st.line;
        st.endLine = Math.max(st.line, Math.min(st.endLine, stmtEnd));
      }
      let loop = unbraced === "for" || unbraced === "while" || unbraced === "do";
      for (let x = st.blk; x >= 0 && x !== base; x = B[x].parent)
        if (!scopeOfBlock.has(x) && (kw[x] === "for" || kw[x] === "while" || kw[x] === "do")) loop = true;
      st.branch = st.blk !== base || unbraced !== null;
      st.unbraced = unbraced !== null;
      st.arm = -1;                        // the case / default label this marker follows in its block
      for (const li of S.labels) if (T[li].blk === st.blk && li < st.tok && li > st.arm) st.arm = li;
      st.loop = loop;
      if (loop) warn("marker-in-loop", file, st.line, "scan.markerInLoop", { name: st.name });
    }

    // ---- items: the step whose range holds the call, else the step before it ------
    const stepFor = (x) => {
      let best = null;
      for (const st of fileSteps) if (x.line >= st.line && x.line <= st.endLine && isUnder(x.blk, st.blk) && (!best || st.line >= best.line)) best = st;
      return best;
    };
    for (const it of fileItems) {
      let st = stepFor(it);
      if (!st) {
        const sc = enclosingScope(it.blk), fb = funcBody(it.blk);
        for (const s of fileSteps) if (s.tok < it.tok && s.scope === sc && funcBody(s.blk) === fb) st = s;
      }
      it.st = st;
      if (!st && traceRunBlocks.has(funcBody(it.blk)))
        warn("item-before-step", file, it.line, "scan.itemBeforeStep", { kind: it.kind });
    }
    for (const u of fileUses) u.st = stepFor(u);
    parsed.push({ fileSteps, fileItems, fileUses });
    steps.push(...fileSteps); items.push(...fileItems); uses.push(...fileUses);
  });

  // ---- names: reserved characters, #n per site (contract §1) -----------------------
  for (const sc of scopes) {
    const p = nameProblem(sc.name);
    if (p) warn("name-chars", sc.file, sc.line, "scan.nameScope", { name: sc.name, problem: p });
  }
  const seenScope = new Map();
  for (const sc of [...scopes].sort(siteOrder)) {
    if (seenScope.has(sc.tpl)) warn("duplicate-scope", sc.file, sc.line, "scan.dupScope", { name: sc.name, at: seenScope.get(sc.tpl) });
    else seenScope.set(sc.tpl, `${sc.file}:${sc.line}`);
  }
  const siteSeen = new Map();
  for (const st of steps) {
    const key = `${st.file}:${st.line}`;
    if (siteSeen.has(key)) warn("unsupported-syntax", st.file, st.line, "scan.sameLine", { a: siteSeen.get(key), b: st.name });
    else siteSeen.set(key, st.name);
  }
  for (const st of steps) {
    const p = nameProblem(st.name);
    if (p) warn("name-chars", st.file, st.line, "scan.nameStep", { name: st.name, problem: p });
  }
  for (const it of items) if (it.kind === "check" && it.name !== null) {
    const p = nameProblem(it.name);
    if (p) warn("name-chars", it.file, it.line, "scan.nameCheck", { name: it.name, problem: p });
  }
  const groups = new Map();
  for (const st of [...steps].sort(siteOrder)) {
    const key = (st.scope ? st.scope.tpl : "") + "\u0000" + st.name;
    const n = (groups.get(key) ?? 0) + 1;
    groups.set(key, n);
    st.base = st.name;
    if (n >= 2) {
      st.dupOf = n;
      warn("duplicate-name", st.file, st.line, "scan.dupName", { name: st.base, n });
    }
  }
  for (const st of steps) {
    const name = st.dupOf ? `${st.base}#${st.dupOf}` : st.base;
    st.outName = name;
    st.tpl = (st.scope ? st.scope.tpl + "/" : "") + name;
  }
  if (!hasTraceRun && steps.length)
    warn("no-trace-run", steps[0].file, steps[0].line, "scan.noTraceRun");

  // `block` (branch steps only): one id per C++ block a marker sits in (an
  // unbraced `if (x) XI_STEP("a");` body is its own block, and so is each
  // `case` / `default` arm of a switch). Steps that share an
  // id are one branch arm: auto layout stacks them in one column (contract §3).
  const blockIds = new Map();
  const blockId = (st) => {
    const k = st.unbraced ? `${st.file}|u${st.tok}` : `${st.file}|${st.blk}|${st.arm}`;
    if (!blockIds.has(k)) blockIds.set(k, blockIds.size);
    return blockIds.get(k);
  };
  const fileIdx = new Map(files.map((f, i) => [f, i]));
  warnings.sort((a, b) => (fileIdx.get(a.file) ?? 0) - (fileIdx.get(b.file) ?? 0) || a.line - b.line);
  const dedup = [];
  const seenW = new Set();
  for (const w of warnings) { const k = `${w.code}|${w.file}|${w.line}|${w.msg}`; if (!seenW.has(k)) { seenW.add(k); dedup.push(w); } }

  return {
    v: 1,
    file: files[0] ?? "",
    files,
    steps: steps.map((st, ord) => {
      const u = [];
      for (const x of uses) if (x.st === st && !u.includes(x.instance)) u.push(x.instance);
      const o = { name: st.outName, tpl: st.tpl, scope: st.scope ? st.scope.tpl : null, file: st.file, line: st.line, endLine: st.endLine,
        uses: u, branch: st.branch, loop: st.loop, ord };
      if (st.branch) o.block = blockId(st);
      if (st.alt) o.cond = true;
      return o;
    }),
    scopes: scopes.map((s) => ({ name: s.name, tpl: s.tpl, parent: s.parent, file: s.file, line: s.line, endLine: s.endLine, parallel: s.parallel })),
    items: items.filter((it) => it.name !== null).map((it) => {
      const o = { step: it.st ? it.st.tpl : "<root>", kind: it.kind, name: it.name, file: it.file, line: it.line };
      if (it.code !== undefined) o.code = it.code;
      return o;
    }),
    uses: uses.map((u) => ({ instance: u.instance, step: u.st ? u.st.tpl : null, file: u.file, line: u.line })),
    warnings: dedup,
  };
}

/** Source order of contract §1: file path (code units), then line, then offset. */
function siteOrder(a, b) {
  return a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line || (a.tok ?? 0) - (b.tok ?? 0);
}

/** The scan step whose static range holds (file, line), innermost first; null if none. */
export function stepAtLine(scan, file, line) {
  let best = null;
  for (const st of scan.steps) if (st.file === file && line >= st.line && line <= st.endLine && (!best || st.line >= best.line)) best = st;
  return best;
}
