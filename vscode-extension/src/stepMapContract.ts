// stepMapContract.ts — the FROZEN interfaces of the step map work packages
// (types only, no runtime code). Prose, grammar, examples and file ownership:
// docs/roadmap/step-map-ui/contract.md. Shared fixtures (C++ ctest + node):
// protocol/fixtures/step-map/. Decoder (executable reference of §1):
// ui-components/src/step-trace.mjs.
//
// Owner: P0' (lead). A work package that needs a change asks the lead; the
// change lands here + in contract.md (+ fixtures) in one commit, before the
// code that uses it.

export type { DecodedTrace, DStep, DCheck, DIter, DSite, DVerdict, StepStatus }
    from '../../ui-components/src/step-trace.mjs';

// ---------------------------------------------------------------------------
// 1. Trace wire format `xi.trace/1` — the "trace" str entry of an expose pack
//    on `xi.steps` (and of the product-path pack, D3). contract.md §2.
// ---------------------------------------------------------------------------

/** 0 ran · 1 ok · 2 ng · 3 error */
export type StatusCode = 0 | 1 | 2 | 3;
export type CheckOp = 'le' | 'ge' | 'lt' | 'gt' | 'eq' | 'in_range' | 'is_true';
export type WireValue = number | string | boolean | number[];

/** [name, parent scope index or -1] */
export type WScope = [string, number];
/** [file index, marker line, name (escaped), scope index or -1] */
export type WSite = [number, number, string, number];
/** [file index, line of xi::check, check name, code, unit?] */
export type WCSite = [number, number, string, number, string?];
/** [scope index, index chain (length = scope depth), label or null, status] */
export type WIter = [number, number[], string | null, StatusCode];
/** [site, index chain of the site's scope, occurrence k (1-based), t0 µs, dt µs, status] */
export type WStep = [number, number[], number, number, number, StatusCode];
/** [check site, step entry, value, op, limit or null, ok 0/1] */
export type WCheck = [number, number, WireValue, CheckOp, number | string | [number, number] | null, 0 | 1];
/** [step entry, key, value] */
export type WVal = [number, string, WireValue];
/** [step entry, key, 'image' | 'geom', w?, h?] */
export type WShow = [number, string, 'image' | 'geom', number?, number?];

export interface TraceWire {
    schema: 'xi.trace/1';
    level: 'summary' | 'full';
    /** xi::run_id() — restarts per backend process. */
    run: number;
    /** Unique across backend restarts: "<process start id hex>-<run>". */
    run_uid: string;
    /** Wall clock at guard construction, ms since the Unix epoch. */
    ts: number;
    /** Frame / record reference: what to re-run or open for this trace. */
    ref: { rec?: string; frame?: number } | null;
    /** Hash of the param values this run used (8 hex, FNV-1a 32); "" if unknown. */
    phash: string;
    /** Index into files of the entry script. */
    file: number;
    files: string[];
    scopes: WScope[];
    /** Step sites that executed in this run, each once. */
    sites: WSite[];
    csites: WCSite[];
    /** Every iteration of every xi::each, with its verdict. Never truncated. */
    iters: WIter[];
    /** One entry per execution, append order (sort by t0 for the sequence). */
    steps: WStep[];
    checks: WCheck[];
    vals: WVal[];
    shows: WShow[];
    verdict: {
        code: number;
        msg: string;
        /** check = auto from the first failing check; script = the script wrote it;
         *  auto = auto OK; none = nobody wrote (auto_verdict off, no script write). */
        src: 'check' | 'script' | 'auto' | 'none';
        /** Step entry active when the deciding write happened (NG attribution, D4). */
        step: number | null;
        /** Check entry of the first failing check (kept outside the arena). */
        check: number | null;
        /** D13: the script wrote OK although a check failed (the UI marks the run amber). */
        warn?: 'check_failed_but_ok';
    } | null;
    /** Dropped entry counts; absent when nothing was dropped. Key entries are never dropped. */
    trunc?: { steps?: number; checks?: number; vals?: number; shows?: number };
    /** The run threw; sent at once via expose publish_diag. verdict is null. */
    crashed?: 1;
}

// ---------------------------------------------------------------------------
// 2. Static scan model — P2a (ui-components/src/step-scan.mjs). contract.md §3
// ---------------------------------------------------------------------------

export interface ScanStep {
    /** Name as written, plus `#n` for the n-th site with that name in its scope (source order). */
    name: string;
    tpl: string;
    scope: string | null;
    file: string;
    /** Marker line — with `file`, the join key to the trace (site). */
    line: number;
    endLine: number;
    uses: string[];
    branch: boolean;
    /** Inside a non-each loop (for/while/do): may execute several times per iteration (`~k`). */
    loop: boolean;
    ord: number;
    /** Branch steps only: id of the C++ block / switch arm the marker sits in; same id = one arm. */
    block?: number;
    /** The marker sits in a later branch of an unknown `#if` (not the one the scan follows). */
    cond?: true;
}

export interface ScanScope {
    name: string; tpl: string; parent: string | null;
    file: string; line: number; endLine: number; parallel: boolean;
}

export interface ScanItem {
    step: string;              // tpl of the owning step, or `<root>`
    kind: 'check' | 'show';
    name: string;
    code?: number;
    file: string;
    line: number;
}

export interface ScanUse { instance: string; step: string | null; file: string; line: number; }

export type ScanWarningCode =
    | 'name-not-literal' | 'name-chars' | 'duplicate-name' | 'duplicate-scope'
    | 'check-no-code' | 'no-trace-run' | 'item-before-step' | 'each-form'
    | 'marker-in-loop' | 'unsupported-syntax' | 'unbalanced-braces';

export interface ScanWarning {
    code: ScanWarningCode; file: string; line: number;
    /** the text in the host's step map language when scanned */
    msg: string;
    /** ui-components/src/step-i18n.mjs key + args (D14): views re-render it with warningText(w, lang) */
    key?: string; args?: Record<string, unknown>;
}

export interface ScanModel {
    v: 1;
    file: string;
    files: string[];
    steps: ScanStep[];
    scopes: ScanScope[];
    items: ScanItem[];
    uses: ScanUse[];
    warnings: ScanWarning[];
}

// ---------------------------------------------------------------------------
// 3. Layout sidecar `<script stem>.layout.json` — contract.md §5
// ---------------------------------------------------------------------------

export interface LayoutV1 {
    v: 1;
    /** tpl → position. Keys with no scanned step are orphans and are kept. */
    nodes: Record<string, { x: number; y: number }>;
    notes: { x: number; y: number; w: number; text: string }[];
}

// ---------------------------------------------------------------------------
// 4. Webview ↔ host messages — contract.md §4 (D8). Node identity = scan tpl.
// ---------------------------------------------------------------------------

/** scope tpl → focused iteration index (null = the scope has no iteration there). */
export type Focus = Record<string, number | null>;
export type ConnState = 'idle' | 'live' | 'nosink' | 'stale';
export interface Playhead { pos: number; path: string; tpl: string; siteKey: string; }

export type HostToPanel =
    | { type: 'init'; file: string; scan: ScanModel; trace?: TraceWire; layout?: LayoutV1; conn: ConnState;
        /** a scanned file changed since the last compile (as in `scan`) */
        stale: boolean;
        /** host.view.sel — a CodeLens click that opened the panel is not lost */
        sel: string | null;
        /** UI language (D14): `xinsp2.stepMap.language`, auto → VS Code's display language */
        lang: 'zh-TW' | 'en';
        /** `xinsp2.stepMap.followNg` (default true): a live NG / amber / crashed run moves focus + selection to the failing site (spec §5.3) */
        followNg: boolean }
    | { type: 'scan'; file: string; scan: ScanModel; stale: boolean }
    | { type: 'trace'; trace: TraceWire; origin: 'live' | 'recorded'; label?: string }
    | { type: 'layout'; layout: LayoutV1 }
    | { type: 'select'; tpl: string | null; reveal: boolean; from: 'codelens' | 'cursor' }
    | { type: 'conn'; conn: ConnState; note?: string }
    | { type: 'reset'; why: string }
    /** D14: the UI language changed; the panel re-renders every string (user names untouched) */
    | { type: 'lang'; lang: 'zh-TW' | 'en' }
    /** `xinsp2.stepMap.followNg` changed (settings UI, another window, the panel's own toggle) */
    | { type: 'followNg'; on: boolean }
    /** the user moved the editor cursor in a scanned file (keyboard / mouse): pause follow NG (spec §5.3) */
    | { type: 'activity'; from: 'cursor' }
    | { type: 'show'; runUid: string; seq: number; path: string; key: string; w: number; h: number; image: string;
        /** `file:line` of the step site that produced it ("" if unknown): the runtime cannot tell `#n`,
         *  so a viewer drops an image whose site is not the node's */
        site: string };

export type PanelToHost =
    | { type: 'ready'; file: string }
    | { type: 'reveal'; file: string; line: number; endLine: number; preserveFocus: boolean }
    | { type: 'saveLayout'; file: string; text: string }
    | { type: 'subscribe'; channels: string[] }
    | { type: 'openRecorded' }
    | { type: 'rerun'; ref: { rec?: string; frame?: number } }
    | { type: 'focus'; focus: Focus }
    | { type: 'select'; tpl: string | null }
    | { type: 'playhead'; playhead: Playhead | null }
    /** D9 instance overview: open that instance's webUI (xinsp2.openInstanceUI) */
    | { type: 'openInstance'; instance: string }
    /** D14: answer to `init` / `lang`: the language the webview rendered + a few rendered labels (E2E probe) */
    | { type: 'lang'; lang: 'zh-TW' | 'en'; probe: Record<string, string> }
    /** the toolbar's follow-NG toggle: the host writes `xinsp2.stepMap.followNg` */
    | { type: 'followNg'; on: boolean };
