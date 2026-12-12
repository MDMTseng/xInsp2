//
// step-map.mjs — the pure model behind <xi-step-map> (Step Map phase 1, see
// docs/roadmap/step-map-and-hmi.md). No DOM, no WS: decode an `xi.steps` frame,
// fold traces into a node list, order + group it. Unit-tested on its own.
//
// Trace format (backend/include/xi/xi_step.hpp builds it; the "trace" str entry
// of an expose pack on channel "xi.steps"):
//   {"v":1,"run":N,"steps":[{"p":"name","f":"inspect.cpp","l":17,"s":"ok"}]}
// extras: step "x":1 = an exception escaped during that step; top-level "x":1 =
// this is a CRASHED run's trace, carried and delivered just before the next
// successful run's own trace; "trunc":1 = more sites ran than the trace lists.
//
// IDENTITY: a node IS its step path "p". "f" (script-relative file) + "l" are
// only where a click jumps to. Two sites with the same path (two XI_STEP("x")
// markers) are ONE node: its status merges both sites (ng / threw win) and it
// jumps to the first site in code order; `dupes()` lists such paths so a host
// can warn. Keying by path (not file:line) keeps a node — and anything bound to
// it — stable when its line moves.
//
// A web page has no source to scan (the VS Code panel scans the script), so the
// node set here is every site SEEN in a trace since the last reset, plus any the
// host seeds via `seed()`. A site absent from the latest trace is "none" (grey,
// not run). A site that never ran in this session is unknown unless seeded.
// `clearRuns()` drops what traces taught (sites + runs) but keeps the seeds — the
// element calls it on a successful recompile and on a backend restart, so an
// edited script's old line numbers never linger as phantom grey nodes.
//
import { decodeXEX1 } from "./xex1.mjs";

export const STEPS_CHANNEL = "xi.steps";

/** Parse the "trace" str value of an xi.steps pack. undefined if not a v1 trace. */
export function parseStepTrace(values) {
  const raw = values && values.trace;
  if (typeof raw !== "string") return undefined;
  try {
    const t = JSON.parse(raw);
    if (!t || t.v !== 1 || !Array.isArray(t.steps)) return undefined;
    return t;
  } catch { return undefined; }
}

const MAGIC = [0x58, 0x45, 0x58, 0x31];   // 'XEX1'

/** Raw binary WS frame (ArrayBuffer / typed array / node Buffer) → trace, or
 *  undefined when it is not an XEX1 frame on `channel` carrying a v1 trace. */
export function traceFromFrame(data, channel = STEPS_CHANNEL) {
  let u8;
  if (data instanceof Uint8Array) u8 = data;                        // incl. node Buffer
  else if (data instanceof ArrayBuffer) u8 = new Uint8Array(data);
  else if (data && ArrayBuffer.isView(data)) u8 = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  else return undefined;
  if (u8.length < 8) return undefined;
  for (let i = 0; i < 4; i++) if (u8[i] !== MAGIC[i]) return undefined;
  // Cheap pre-filter: the v3 header map (v, channel, seq) precedes the body, so
  // the channel name sits in the first few dozen bytes. Other channels (images)
  // are skipped without a full decode.
  if (!includesAscii(u8.subarray(0, 512), channel)) return undefined;
  let body;
  try { body = decodeXEX1(u8); } catch { return undefined; }
  if (!body || body.channel !== channel) return undefined;
  return parseStepTrace(body.values);
}

function includesAscii(hay, needle) {
  const n = needle.length;
  outer: for (let i = 0; i + n <= hay.length; i++) {
    for (let k = 0; k < n; k++) if (hay[i + k] !== needle.charCodeAt(k)) continue outer;
    return true;
  }
  return false;
}

const normFile = (f) => String(f || "").replace(/\\/g, "/").toLowerCase();
const baseName = (f) => { const s = String(f || "").replace(/\\/g, "/"); return s.slice(s.lastIndexOf("/") + 1); };
const siteKey = (f, l) => `${normFile(f)}:${l | 0}`;

/** Split a step path "a/b/c" → { group: "a/b", name: "c" }; flat → group "". */
export function splitPath(p) {
  const s = String(p || "");
  const i = s.lastIndexOf("/");
  return i <= 0 || i === s.length - 1 ? { group: "", name: s } : { group: s.slice(0, i), name: s.slice(i + 1) };
}

export class StepModel {
  constructor() { this.seeds = []; this.reset(); }

  /** Forget everything seen in traces; seeded sites stay (re-applied). */
  clearRuns() {
    this.reset();
    const seeds = this.seeds; this.seeds = [];
    this.seed(seeds);
  }

  reset() {
    this.paths = new Map();   // path → { path, file, line, fileIdx, sites: Set<siteKey> }
    this.files = new Map();   // normalized file → first-seen index (code order across files)
    this.last = undefined;    // latest normal (non-crashed) trace
    this.crash = undefined;   // latest crashed-run trace (top-level x:1)
    this.version = 0;         // bumps when the NODE SET changes (structure re-render)
  }

  _fileIdx(f) {
    const nf = normFile(f);
    if (!this.files.has(nf)) this.files.set(nf, this.files.size);
    return this.files.get(nf);
  }

  _site(p, f, l) {
    const path = String(p || ""), line = l | 0, key = siteKey(f, line);
    let n = this.paths.get(path);
    if (!n) {
      n = { path, file: String(f || ""), line, fileIdx: this._fileIdx(f), sites: new Set([key]) };
      this.paths.set(path, n);
      this.version++;
      return;
    }
    if (n.sites.has(key)) return;
    n.sites.add(key);                       // same path, another site: one node
    const fi = this._fileIdx(f);
    if (fi < n.fileIdx || (fi === n.fileIdx && line < n.line)) {   // jump to the FIRST site in code order
      n.file = String(f || ""); n.line = line; n.fileIdx = fi;
      this.version++;
    }
  }

  /** Seed known sites (e.g. a host-side static scan): [{p|path, f|file, l|line}]. */
  seed(markers) {
    for (const m of markers || []) {
      this.seeds.push(m);
      this._site(m.p ?? m.path, m.f ?? m.file, m.l ?? m.line);
    }
  }

  /** Fold one trace in. Returns "crash" for a carried crashed-run trace, else "run". */
  apply(trace) {
    for (const st of trace.steps) this._site(st.p, st.f, st.l);
    if (trace.x === 1) { this.crash = trace; return "crash"; }
    this.last = trace;
    return "run";
  }

  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() { return this.crash && this.crash.steps.find((s) => s.x === 1); }

  /** Paths marked at more than one site: [{path, sites}] (a host may warn). */
  dupes() {
    return [...this.paths.values()].filter((n) => n.sites.size > 1).map((n) => ({ path: n.path, sites: n.sites.size }));
  }

  /** Nodes in code order (file first-seen, then line), one per path, each with
   *  its status from the latest run: "ok" | "ng" | "none"; `threw` from the
   *  latest crash trace. A path listed at two sites is "ng" if either is. */
  nodes() {
    const status = new Map(), threw = new Set();
    if (this.last) for (const st of this.last.steps) {
      const p = String(st.p || "");
      if (st.s === "ng") status.set(p, "ng"); else if (!status.has(p)) status.set(p, "ok");
    }
    const xs = this.crashStep();
    if (xs) threw.add(String(xs.p || ""));
    return [...this.paths.values()]
      .sort((a, b) => a.fileIdx - b.fileIdx || a.line - b.line)
      .map((s) => ({
        key: s.path, path: s.path, ...splitPath(s.path), file: s.file, base: baseName(s.file), line: s.line,
        sites: s.sites.size, status: status.get(s.path) || "none", threw: threw.has(s.path),
      }));
  }

  /** Nodes grouped by path prefix, groups in order of their first node. */
  groups() {
    const out = [], by = new Map();
    for (const n of this.nodes()) {
      let g = by.get(n.group);
      if (!g) { g = { group: n.group, nodes: [] }; by.set(n.group, g); out.push(g); }
      g.nodes.push(n);
    }
    return out;
  }
}
