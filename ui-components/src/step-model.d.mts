// Types for step-model.mjs (the step map's derived model, P2b). Inputs are the
// contract types: ScanModel (step-scan.d.mts / stepMapContract.ts), DecodedTrace
// (step-trace.d.mts), LayoutV1 (stepMapContract.ts).
import type { DecodedTrace, DCheck, DVal, DShow, StepStatus } from './step-trace.mjs';

export type NodeStatus = StepStatus | 'none' | 'notrun' | 'unknown' | 'stale' | 'idle';
export interface ChainItem { tpl: string; name: string; idx: number | null; }
export interface SeqEntry {
    i: number; w: number; path: string; prefix: string; tpl: string; siteKey: string; f: string; l: number; k: number;
    t0: number; dt: number; s: StepStatus; chain: ChainItem[];
    /** scan tpl of the node this entry joins to (by site), or null (unknown to the scan) */
    node: string | null; async: boolean; vals: DVal[]; checks: DCheck[]; shows: DShow[];
}
export interface NScope { name: string; tpl: string; parent: string | null; file: string; line: number; endLine: number; chain: NScope[]; depth: number; }
export interface NStep {
    name: string; tpl: string; scope: string | null; file: string; line: number; endLine: number; uses: string[];
    branch: boolean; loop?: boolean; ord: number; key: string; chain: NScope[]; block?: number;
}
export interface NScan {
    v: 1; file: string; files: string[]; steps: NStep[]; scopes: NScope[]; items: any[]; uses: any[]; warnings: any[];
    byTpl: Map<string, NStep>; bySite: Map<string, NStep>; scopeByTpl: Map<string, NScope>;
}
export interface FocusScope { tpl: string; name: string; parent: string | null; }
export interface Edge { key: string; a: string; b: string; n: number; first?: number; back?: boolean; scope?: string | null; stub?: boolean; }
export interface VerdictInfo { kind: 'ok' | 'ng' | 'amber' | 'crashed' | 'none' | 'idle'; text: string; code: number | null; msg: string; src?: string; }
export interface StepModel {
    scan: NScan; trace: DecodedTrace | null; scanStale: boolean;
    seq: SeqEntry[]; byPath: Map<string, SeqEntry>; inst: Map<string, SeqEntry[]>;
    iters: Map<string, number[]>; iterInfo: Map<string, { s: StepStatus; label: string | null }>;
    firstOrd: Map<string, number>; edges: Edge[]; unknown: string[]; moved: Set<string>;
    missState: 'notrun' | 'unknown' | 'stale' | 'idle'; missWhy?: string;
    verdict: VerdictInfo; focusScopes: FocusScope[]; scopeOfTpl: Map<string, FocusScope>;
}
export type Focus = Record<string, number | null>;
export interface Layout { v: 1; nodes: Record<string, { x: number; y: number }>; notes: any[]; }

export const STATUS_RANK: Record<string, number>;
export const STATUS_TEXT: Record<string, string>;
export const STATUS_GLYPH: Record<string, string>;
export const PAD: number; export const HEAD: number; export const NODE_W: number;
export function fmt(v: unknown): string;
export function ruleText(op: string, lim: unknown, ok: boolean): string;
export function shortFail(c: { op: string; lim?: unknown; v: unknown }): string;
export function ms(us: number): string;
export function focusLabel(chain: ChainItem[]): string;
export function normalizeScan(scan: any): NScan;
export function overviewNodes(scan: any): { instance: string; tpl: string; file: string; line: number; count: number }[];
export function buildModel(scan: any, trace: DecodedTrace | null, opts?: { stale?: boolean }): StepModel;
export function verdictInfo(trace: DecodedTrace | null): VerdictInfo;
export function itersOf(M: StepModel, parentPrefix: string, scopeTpl: string): number[];
export function iterStatus(M: StepModel, prefix: string): StepStatus | null;
export function iterLabel(M: StepModel, prefix: string): string | null;
export function scopeChain(M: StepModel, scopeTpl: string): FocusScope[];
export function prefixFor(chain: { tpl: string; name: string }[], focus: Focus): string | null;
export function reconcileFocus(M: StepModel, focus: Focus): Focus;
export function focusFromEntry(M: StepModel, e: SeqEntry, focus: Focus): Focus;
export function entryAt(M: StepModel, tpl: string, focus: Focus, cur?: number | null): SeqEntry | null;
export function nodeState(M: StepModel, tpl: string, focus: Focus, cur?: number | null):
    { status: NodeStatus; e: SeqEntry | null; future: boolean; moved?: boolean; why?: string };
export function chainAtFocus(M: StepModel, tpl: string, focus: Focus): { name: string; idx: number | string }[];
export interface GridCell { path: string; s: StepStatus; i: number; f: boolean; cur: boolean; fut: boolean; }
export function gridFor(M: StepModel, tpl: string, focus: Focus, cur?: number | null, cap?: { cols?: number; compactCols?: number; rows?: number }):
    { rows: { label: string | null; prefix: string; cells: (GridCell | null)[]; more: number; focusRow?: boolean }[]; cols: number; compact: boolean; moreRows: number; colsTotal: number } | null;
export function chipsFor(M: StepModel, scopeTpl: string, focus: Focus, max?: number):
    { scope: FocusScope | undefined; parentPrefix: string | null; list: number[]; shown: number[]; ng: Set<number> };
export function navTarget(M: StepModel, kind: string, cur: number | null, selTpl?: string | null): number | null;
export function iterJump(M: StepModel, c: SeqEntry, cur: number, dir: 1 | -1): number | null;
export function layoutTimeBar(M: StepModel, o?: { zoom?: string; wmode?: 'time' | 'equal'; width?: number; cur?: number | null }):
    { tree: any[]; minBar: number; overflow: boolean; count: number };
export function groupStatus(M: StepModel, g: any): StepStatus;
export function formatLayout(layout: Partial<Layout> | undefined): string;
export function parseLayout(text: string | object): Layout;
export function emptyLayout(): Layout;
export function orphanKeys(scan: NScan, layout: Layout): string[];
export function autoLayout(scan: any, size?: (tpl: string) => { w: number; h: number }, opts?: { gap?: number; maxH?: number }): Layout;
export function placeMissing(scan: any, layout: Layout, size?: (tpl: string) => { w: number; h: number }): string[];
