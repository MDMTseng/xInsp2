//
// step-map.mjs — THE Step Map model (phase 1, docs/roadmap/step-map-and-hmi.md),
// shared by both views: <xi-step-map> (web/HMI) and the VS Code Step Map panel
// (vscode-extension/src/stepMap.ts imports this file; esbuild bundles it). No
// DOM, no WS: decode an `xi.steps` frame, fold traces into a node list in code
// order. Steps are flat: no name-based grouping (only xi::each scopes nest).
// Unit-tested on its own (test/xi-step-map.dom.mjs) and through the
// extension's test/step_map.test.mjs. Types: step-map.d.mts.
//
// Trace format (backend/include/xi/xi_step.hpp builds it; the "trace" str entry
// of an expose pack on channel "xi.steps"):
//   {"v":1,"run":N,"steps":[{"p":"name","f":"inspect.cpp","l":17,"s":"ok"}]}
// extras: step "x":1 = an exception escaped during that step; top-level "x":1 =
// this is a CRASHED run's trace (published at once while the run unwinds);
// "trunc":1 = more sites ran than the trace lists.
//
// IDENTITY: a node IS its step path "p". "f" (script-relative file) + "l" are
// only where a click jumps to. Two sites with the same path (two XI_STEP("x")
// markers) are ONE node: its status merges both sites (ng / threw win) and it
// jumps to the first site in code order; `dupes()` lists such paths so a host
// can warn. Keying by path (not file:line) keeps a node — and anything bound to
// it — stable when its line moves.
//
// NODE SET. `seed(markers)` adds known sites (the VS Code panel seeds its static
// scan of the script). With `learn: true` (the default — a web page has no
// source to scan) every path SEEN in a trace also becomes a node; with
// `learn: false` (the panel) only seeded paths are nodes and the rest of a trace
// is reported by `unmatched()`. A node absent from the shown trace is "none"
// (grey, not run). `clearRuns()` drops what traces taught (learned nodes + runs)
// but keeps the seeds; `reseed()` replaces the seeds but keeps the runs (a
// rescan after a save). An edited script's old lines never linger as phantom
// nodes because nodes are keyed by path.
//
// RUNS. `shown` is the run whose colours are drawn: the NEWEST run (highest run
// id; an older run arriving late under parallel dispatch is ignored), a crashed
// run included (drawn as itself: the throwing node red + threw). Crashed runs
// arrive at once (the guard publishes them through expose's publish_diag).
// `crash` is the latest crashed run seen; `banner()` describes it while it is
// not the shown run, until `dismissCrash()`. A node's `threw` mark comes from
// the SHOWN run only, so it clears on the next good run.
//
import { decodeXEX1 } from "./xex1.mjs";
import { decodeTrace } from "./step-trace.mjs";

export const STEPS_CHANNEL = "xi.steps";

/** Parse a trace JSON string into the flat v1 shape. undefined if it is not one.
 *  An `xi.trace/1` trace (the current runtime, contract §2) is ADAPTED, not
 *  misread: decoded with step-trace.mjs, then one flat entry per execution in
 *  time order — path, site, "ng" for ng/error, `x:1` for the step an exception
 *  left. This keeps the HMI's steps card live until P4 rewrites it on the new
 *  model (step-model.mjs). */
export function parseTraceJson(raw) {
  if (typeof raw !== "string") return undefined;
  try {
    const t = JSON.parse(raw);
    if (t && t.schema === "xi.trace/1") return fromTrace1(t);
    if (!t || t.v !== 1 || !Array.isArray(t.steps)) return undefined;
    return t;
  } catch { return undefined; }
}

function fromTrace1(t) {
  const d = decodeTrace(t);
  const steps = [...d.steps].sort((a, b) => a.t0 - b.t0 || a.i - b.i).map((e) => {
    const s = { p: e.path, f: e.f, l: e.l, s: e.s === "ng" || e.s === "error" ? "ng" : "ok" };
    if (e.s === "error") s.x = 1;
    return s;
  });
  const out = { v: 1, run: d.run, steps };
  if (d.crashed) out.x = 1;
  if (d.trunc) out.trunc = 1;
  return out;
}

/** Parse the "trace" str value of an xi.steps pack. undefined if not a v1 trace. */
export function parseStepTrace(values) {
  return parseTraceJson(values && values.trace);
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
  // are skipped without a full decode; 512 leaves room for a much longer header
  // (a false negative would only hide a frame).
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
export const baseName = (f) => { const s = String(f || "").replace(/\\/g, "/"); return s.slice(s.lastIndexOf("/") + 1); };
const siteKey = (f, l) => `${normFile(f)}:${l | 0}`;


/** The step an exception escaped from in a crashed trace (or undefined). */
export function threwStep(trace) {
  return trace && trace.x === 1 ? trace.steps.find((s) => s.x === 1) : undefined;
}

export class StepModel {
  constructor({ learn = true } = {}) { this.learn = learn; this.seeds = []; this.reset(); }

  /** Forget the runs and what traces taught; seeded nodes stay (re-applied). */
  clearRuns() {
    const seeds = this.seeds;
    this.reset();
    this.seed(seeds);
  }

  /** Forget everything, seeds included. */
  reset() {
    this.seeds = [];
    this._clearNodes();
    this.shown = undefined;   // the run whose colours are drawn (newest arrival)
    this.crash = undefined;   // the latest crashed run seen (top-level x:1)
    this.crashDismissed = false;
  }

  /** Replace the seeds (a rescan) and rebuild the node set; runs are kept. */
  reseed(markers) {
    this.seeds = [];
    this._clearNodes();
    this.seed(markers);
    if (this.learn && this.shown) for (const st of this.shown.steps) this._site(st.p, st.f, st.l);
  }

  _clearNodes() {
    this.paths = new Map();   // path → { path, file, line, fileIdx, seeded, sites: Set<siteKey> }
    this.files = new Map();   // normalized file → first-seen index (code order across files)
    this.version = (this.version || 0) + 1;   // bumps when the NODE SET changes (structure re-render)
  }

  _fileIdx(f) {
    const nf = normFile(f);
    if (!this.files.has(nf)) this.files.set(nf, this.files.size);
    return this.files.get(nf);
  }

  _site(p, f, l, seeded = false) {
    const path = String(p ?? ""), line = l | 0, key = siteKey(f, line);
    let n = this.paths.get(path);
    if (!n) {
      if (!seeded && !this.learn) return;
      n = { path, file: String(f || ""), line, fileIdx: this._fileIdx(f), seeded, sites: new Set([key]) };
      this.paths.set(path, n);
      this.version++;
      return;
    }
    if (!seeded && n.seeded) return;        // a seeded node's sites come from the seeds only
    if (n.sites.has(key)) return;
    n.sites.add(key);                       // same path, another site: still one node
    const fi = this._fileIdx(f);
    if (fi < n.fileIdx || (fi === n.fileIdx && line < n.line)) {   // jump to the FIRST site in code order
      n.file = String(f || ""); n.line = line; n.fileIdx = fi;
      this.version++;
    }
  }

  /** Seed known sites (e.g. a host-side static scan): [{p|path|name, f|file, l|line}]. */
  seed(markers) {
    for (const m of markers || []) {
      this.seeds.push(m);
      this._site(m.p ?? m.path ?? m.name, m.f ?? m.file, m.l ?? m.line, true);
    }
  }

  /** Fold one trace in. Returns "crash" (a crashed run's trace, now shown),
   *  "run" (a normal run, now shown) or "old": with parallel dispatch a run can
   *  arrive AFTER a newer one — it never replaces the newer shown run (an older
   *  crash still updates the banner if it is the newest crash). Run ids restart
   *  per backend process: hosts call clearRuns() on a restart / recompile. */
  apply(trace) {
    const run = Number(trace.run);
    const crashed = trace.x === 1;
    if (crashed && (!this.crash || run > Number(this.crash.run))) {
      this.crash = trace;
      this.crashDismissed = false;
    }
    if (this.shown && run < Number(this.shown.run)) return "old";
    for (const st of trace.steps) this._site(st.p, st.f, st.l);
    this.shown = trace;
    return crashed ? "crash" : "run";
  }

  /** Hide the "last crash" banner until the next crash. */
  dismissCrash() { this.crashDismissed = true; }

  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() { return threwStep(this.crash); }

  /** The older crash still worth knowing about (not the shown run, not dismissed). */
  bannerCrash() {
    const c = this.crash;
    return c && !this.crashDismissed && (!this.shown || c.run !== this.shown.run) ? c : undefined;
  }

  /** Paths marked at more than one site: [{path, sites}] (a host may warn). */
  dupes() {
    return [...this.paths.values()].filter((n) => n.sites.size > 1).map((n) => ({ path: n.path, sites: n.sites.size }));
  }

  /** Steps of the shown run whose path is no node (learn:false hosts list them). */
  unmatched() {
    return this.shown ? this.shown.steps.filter((s) => !this.paths.has(String(s.p ?? ""))) : [];
  }

  /** Nodes in code order (file first-seen, then line), one per path, each with
   *  its status from the SHOWN run: "ok" | "ng" | "none", and `threw` when the
   *  shown run is a crashed one and threw in that step. A path listed at two
   *  sites is "ng" (threw) if either is. */
  nodes() {
    const status = new Map(), threw = new Set();
    const t = this.shown;
    if (t) for (const st of t.steps) {
      const p = String(st.p ?? "");
      if (st.s === "ng") status.set(p, "ng"); else if (!status.has(p)) status.set(p, "ok");
      if (t.x === 1 && st.x === 1) threw.add(p);
    }
    return [...this.paths.values()]
      .sort((a, b) => a.fileIdx - b.fileIdx || a.line - b.line)
      .map((s) => ({
        key: s.path, path: s.path, name: s.path, file: s.file, base: baseName(s.file), line: s.line,
        sites: s.sites.size, status: status.get(s.path) || "none", threw: threw.has(s.path),
      }));
  }
}
