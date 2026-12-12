// Types for step-map.mjs (the shared Step Map model). The VS Code extension
// imports the .mjs from TypeScript; tsc reads these declarations.

export interface TraceStep { p: string; f: string; l: number; s: 'ok' | 'ng' | string; x?: number; }
export interface StepTrace { v: number; run: number; x?: number; trunc?: number; steps: TraceStep[]; }

export type NodeStatus = 'ok' | 'ng' | 'none';
export interface StepNode {
    key: string; path: string; group: string; name: string;
    file: string; base: string; line: number; sites: number;
    status: NodeStatus; threw: boolean;
}
export interface StepSeed { p?: string; path?: string; name?: string; f?: string; file?: string; l?: number; line?: number; }

export const STEPS_CHANNEL: 'xi.steps';
export function parseTraceJson(raw: unknown): StepTrace | undefined;
export function parseStepTrace(values: Record<string, unknown> | undefined): StepTrace | undefined;
export function traceFromFrame(data: unknown, channel?: string): StepTrace | undefined;
export function splitPath(p: string): { group: string; name: string };
export function threwStep(trace: StepTrace | undefined): TraceStep | undefined;
export function baseName(f: string): string;

export class StepModel {
    constructor(opts?: { learn?: boolean });
    learn: boolean;
    shown: StepTrace | undefined;
    crash: StepTrace | undefined;
    crashDismissed: boolean;
    version: number;
    clearRuns(): void;
    reset(): void;
    reseed(markers: StepSeed[]): void;
    seed(markers: StepSeed[]): void;
    apply(trace: StepTrace): 'run' | 'crash' | 'old';
    dismissCrash(): void;
    crashStep(): TraceStep | undefined;
    bannerCrash(): StepTrace | undefined;
    dupes(): { path: string; sites: number }[];
    unmatched(): TraceStep[];
    nodes(): StepNode[];
    groups(): { group: string; nodes: StepNode[] }[];
}
