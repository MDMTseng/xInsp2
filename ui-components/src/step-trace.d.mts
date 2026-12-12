// Types for step-trace.mjs. The raw (wire) types are in
// vscode-extension/src/stepMapContract.ts (TraceWire); this is the decoded form.

export type StepStatus = 'ran' | 'ok' | 'ng' | 'error';

export interface DScope { i: number; name: string; parent: number | null; tpl: string; chain: DScope[]; }
export interface DSite { i: number; f: string; l: number; name: string; scope: number | null; key: string; dup: number; tpl: string; }
export interface DCSite { i: number; f: string; l: number; name: string; code: number; unit?: string; key: string; }
export interface DStep {
    i: number; site: number; siteKey: string; f: string; l: number; name: string; tpl: string;
    chain: number[]; k: number; t0: number; dt: number; s: StepStatus; path: string; prefix: string;
}
export interface DCheck {
    i: number; csite: number; siteKey: string; step: number; name: string; code: number; unit?: string;
    v: unknown; op: string; lim?: unknown; ok: boolean; path: string;
}
export interface DVal { step: number; path: string; k: string; v: unknown; }
export interface DShow { step: number; path: string; k: string; t: 'image' | 'geom'; w?: number; h?: number; }
export interface DIter { scope: number; tpl: string; chain: number[]; label: string | null; s: StepStatus; prefix: string; }
export interface DVerdict { code: number; msg: string; src: 'check' | 'script' | 'auto' | 'none'; step: number | null; check: number | null; path: string | null; }
export interface DecodedTrace {
    schema: 'xi.trace/1'; level: 'summary' | 'full'; run: number; runUid: string; ts: number;
    ref: { rec?: string; frame?: number } | null; phash: string; file: string; files: string[];
    scopes: DScope[]; sites: DSite[]; csites: DCSite[];
    steps: DStep[]; checks: DCheck[]; vals: DVal[]; shows: DShow[]; iters: DIter[];
    verdict: DVerdict | null;
    trunc: { steps?: number; checks?: number; vals?: number; shows?: number } | null;
    crashed: boolean;
}

export const TRACE_SCHEMA: 'xi.trace/1';
export const STEPS_CHANNEL: 'xi.steps';
export const STATUS: StepStatus[];
export const RESERVED_NAME_CHARS: string;
export const ASYNC_SCOPE: '<async>';
export const ROOT_STEP: '<root>';
export function siteKey(f: string, l: number): string;
export function escapeName(name: string): string;
export function parseTraceJson(raw: unknown): any | undefined;
export function rawTraceFromFrame(data: unknown, channel?: string): any | undefined;
export function decodeTrace(t: any): DecodedTrace;
export function normalizeTrace<T>(t: T): T;

// Transport (P1, contract §2.9)
export interface TracePack { trace: any; seq: number; level: 'summary' | 'full'; runUid: string; verdict: number; }
export interface StepShow {
    channel: string; path: string; seq: number; runUid: string; site: string; key: string;
    w: number; h: number; c: number; jpeg?: Uint8Array; raw?: Uint8Array;
}
export const SHOW_PREFIX: 'xi.show:';
export function showChannel(path: string): string;
export function showPathOf(channel: unknown): string | undefined;
export function tracePackFromFrame(data: unknown): TracePack | undefined;
export function showFromFrame(data: unknown): StepShow | undefined;
export function showBelongsTo(show: StepShow | undefined, trace: { run: number; runUid?: string; run_uid?: string } | undefined, siteKey?: string): boolean;
export function showDataUrl(show: StepShow | undefined): string | undefined;
