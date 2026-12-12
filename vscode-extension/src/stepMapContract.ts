// stepMapContract.ts — the FROZEN interfaces of the step map work packages
// (types only, no runtime code). Prose, examples and file ownership:
// docs/roadmap/step-map-ui/contract.md. Golden data:
// docs/roadmap/step-map-ui/fixtures/.
//
// Owner: P0' (lead). A work package that needs a change asks the lead; the
// change lands here + in contract.md in one commit, before the code that uses it.
//
// Conventions used everywhere below:
//   - "path"     concrete step path   `slot[1]/part[0]/量測`   (runtime)
//   - "tpl"      template path        `slot/part/量測`          (scan, layout key)
//   - "file"     script-folder-relative, '/' separators, never absolute
//                (`inspect.cpp`, `inc/steps.hpp`); a file outside the script
//                folder is its basename
//   - lines are 1-based; ranges are inclusive
//   - names are UTF-8; a step / scope name must not contain '/', '[' or ']'

// ---------------------------------------------------------------------------
// 1. Trace v1 — one per run; the "trace" string entry of the `xi.steps` pack
//    (built by backend/include/xi/xi_step.hpp, P0/P1)
// ---------------------------------------------------------------------------

/** Step status. Precedence when merging: error > ng > ok > ran (> notrun, UI only). */
export type StepStatus = 'ok' | 'ng' | 'ran' | 'error';

export interface TraceStepV1 {
    /** Concrete path. Duplicate executions in one scope instance get `#2`, `#3`… */
    p: string;
    /** File of the marker (see conventions). */
    f: string;
    /** Marker line (stale-scan check). */
    l: number;
    /** Start, integer µs since the XI_TRACE_RUN guard was constructed. */
    t0: number;
    /** Duration, integer µs (marker → close). */
    dt: number;
    s: StepStatus;
    /** Worker lane, only for entries written inside xi::each_parallel (optional, P3). */
    w?: number;
}

export type CheckOp = 'le' | 'ge' | 'lt' | 'gt' | 'eq' | 'in_range' | 'is_true';

export interface TraceCheck {
    /** Concrete path of the step the check ran in (`<root>` before the first step). */
    p: string;
    /** Check name (unique per step; a repeat gets `#2`). */
    n: string;
    v: number | boolean | string;
    op: CheckOp;
    /** Absent for `is_true`; `[lo, hi]` for `in_range`. */
    lim?: number | string | [number, number];
    ok: boolean;
    /** NG sub-code; 1 when the script gave none. */
    code: number;
    unit?: string;
}

export type TraceValue = number | string | boolean | number[];

export interface TraceVal { p: string; k: string; v: TraceValue; }

/** Index of a non-scalar show. The pixels/geometry travel on `xi.show:<p>`. */
export interface TraceShow {
    p: string;
    k: string;
    t: 'image' | 'geom';
    w?: number;
    h?: number;
}

/** First read per step template per run. */
export interface TraceParam { id: string; p: string; v: TraceValue; }

export interface TraceVerdict {
    /** run_result code as the host stores it (1 = OK, -n = NG n). */
    code: number;
    msg: string;
    /** Who decided: a failing check, the script's own xi::result, or auto OK. */
    src: 'check' | 'script' | 'auto';
}

export interface TraceV1 {
    v: 1;
    run: number;
    /** The entry script (file of XI_TRACE_RUN). */
    file: string;
    /** Append order. Consumers sort by t0 (stable) to get the sequence. */
    steps: TraceStepV1[];
    checks: TraceCheck[];
    vals: TraceVal[];
    shows: TraceShow[];
    params: TraceParam[];
    /** null on a crashed run (the host's XI_SYS_CRASHED is the verdict). */
    verdict: TraceVerdict | null;
    /** 1 = the arena filled; later entries were dropped (earlier ones are kept). */
    trunc?: 1;
    /** 1 = the run threw; published at once via expose `publish_diag`. */
    crashed?: 1;
}
// NOT in the trace: `notRun`. Consumers compute it as scan steps − trace templates.

// ---------------------------------------------------------------------------
// 2. Static scan model — P2a produces it (host side), P2b/P2c/P3 consume it
// ---------------------------------------------------------------------------

export interface ScanStep {
    /** Name as written, plus `#k` for the k-th duplicate in its scope (source order). */
    name: string;
    tpl: string;
    /** tpl of the enclosing xi::each scope, null at the root. */
    scope: string | null;
    file: string;
    /** Marker line. */
    line: number;
    /** Last line of the static range (spec §2.2). */
    endLine: number;
    /** xi::use("…") instance names inside the range, first-appearance order, unique. */
    uses: string[];
    /** Marker sits in a nested C++ block of its scope (if/else/switch body). */
    branch: boolean;
    /** Index in code order across all files (0-based). */
    ord: number;
}

export interface ScanScope {
    name: string;
    tpl: string;
    parent: string | null;
    file: string;
    /** Line holding `xi::each(`. */
    line: number;
    /** Line of its block's closing `}`. */
    endLine: number;
    parallel: boolean;
}

export interface ScanItem {
    /** tpl of the owning step, `<root>` before the first step. */
    step: string;
    kind: 'check' | 'show';
    name: string;
    /** `.code = n` of a check, when given literally. */
    code?: number;
    file: string;
    line: number;
}

export interface ScanParam { key: string; file: string; line: number; }

export interface ScanUse { instance: string; step: string | null; file: string; line: number; }

export type ScanWarningCode =
    | 'name-not-literal'    // XI_STEP / xi::each / xi::step with a non-literal name
    | 'name-chars'          // '/', '[' or ']' in a step or scope name
    | 'duplicate-name'      // second marker with the same name in one scope → `#2`
    | 'duplicate-scope'     // two xi::each with the same name under one parent
    | 'check-no-code'       // xi::check without `.code = n`
    | 'no-trace-run'        // markers but no XI_TRACE_RUN / XI_STEP_RUN
    | 'item-before-step'    // show/check before the first step (goes to `<root>`)
    | 'each-no-brace'       // xi::each body without braces
    | 'unsupported-syntax'  // raw string, digit separator, marker from a macro
    | 'unbalanced-braces';

export interface ScanWarning { code: ScanWarningCode; file: string; line: number; msg: string; }

export interface ScanModel {
    v: 1;
    /** The entry script. */
    file: string;
    /** Every scanned file (entry first, then #include closure in first-seen order). */
    files: string[];
    steps: ScanStep[];
    scopes: ScanScope[];
    items: ScanItem[];
    params: ScanParam[];
    uses: ScanUse[];
    warnings: ScanWarning[];
}

// ---------------------------------------------------------------------------
// 3. Layout sidecar — `<script stem>.layout.json` next to the script (P2b)
// ---------------------------------------------------------------------------

export interface LayoutPos { x: number; y: number; }
export interface LayoutNote { x: number; y: number; w: number; text: string; }
export interface LayoutV1 {
    v: 1;
    /** Keyed by tpl. A key with no scanned step is an orphan and is kept. */
    nodes: Record<string, LayoutPos>;
    notes: LayoutNote[];
}

// ---------------------------------------------------------------------------
// 4. Webview message protocol (spec §11 + additions marked "+")
// ---------------------------------------------------------------------------

export type Focus = Record<string, number | null>;   // scope tpl → iteration index
export type ConnState = 'idle' | 'live' | 'nosink' | 'stale';

export type HostToPanel =
    | { type: 'init'; file: string; scan: ScanModel; trace?: TraceV1; layout?: LayoutV1; conn: ConnState }
    | { type: 'scan'; file: string; scan: ScanModel }
    | { type: 'trace'; trace: TraceV1; origin: 'live' | 'recorded'; label?: string }
    | { type: 'layout'; layout: LayoutV1 }
    | { type: 'cursor'; file: string; line: number }
    | { type: 'show'; path: string; key: string; w: number; h: number; image: string; overlays: unknown[] }
    /* + */ | { type: 'select'; tpl: string; reveal: boolean }          // CodeLens click
    /* + */ | { type: 'conn'; conn: ConnState; note?: string }          // stale / reset
    /* + */ | { type: 'reset'; why: string };                           // recompile, project switch

export type PanelToHost =
    | { type: 'ready'; file: string }
    | { type: 'reveal'; file: string; line: number; endLine: number; preserveFocus: boolean }
    | { type: 'saveLayout'; file: string; text: string }
    | { type: 'subscribe'; channels: string[] }
    | { type: 'openRecorded' }
    | { type: 'rerun'; traceRun: number }
    /* + */ | { type: 'view'; sel: string | null; focus: Focus; replay: { path: string; tpl: string } | null };
