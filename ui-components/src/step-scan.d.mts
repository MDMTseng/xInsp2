// Types for step-scan.mjs. The full ScanModel is in
// vscode-extension/src/stepMapContract.ts; this mirror keeps ui-components free
// of an extension import. Keep the two identical (contract.md §3).

export type ScanWarningCode =
    | 'name-not-literal' | 'name-chars' | 'duplicate-name' | 'duplicate-scope'
    | 'check-no-code' | 'no-trace-run' | 'item-before-step' | 'each-form'
    | 'marker-in-loop' | 'unsupported-syntax' | 'unbalanced-braces';

export interface ScanStep {
    /** Name as written, plus `#n` for the n-th site with that name in its scope. */
    name: string;
    tpl: string;
    scope: string | null;
    file: string;
    /** Marker line; with `file`, the join key to the trace (site). */
    line: number;
    endLine: number;
    uses: string[];
    branch: boolean;
    loop: boolean;
    ord: number;
    /** Branch steps only: id of the C++ block / switch arm the marker sits in;
     *  steps with the same id are one arm (auto layout stacks them). Contract §3. */
    block?: number;
    /** The marker sits in a later branch of an unknown #if (contract §3). */
    cond?: true;
}
export interface ScanScope {
    name: string; tpl: string; parent: string | null;
    file: string; line: number; endLine: number; parallel: boolean;
}
export interface ScanItem {
    step: string; kind: 'check' | 'show'; name: string; code?: number; file: string; line: number;
}
export interface ScanUse { instance: string; step: string | null; file: string; line: number; }
export interface ScanWarning {
    code: ScanWarningCode; file: string; line: number;
    /** the text in the scan's language (scanSources opts.lang, default zh-TW) */
    msg: string;
    /** step-i18n.mjs key + args: re-render in another language with warningText(w, lang) */
    key?: string; args?: Record<string, unknown>;
}

export interface ScanModel {
    v: 1; file: string; files: string[];
    steps: ScanStep[]; scopes: ScanScope[]; items: ScanItem[]; uses: ScanUse[]; warnings: ScanWarning[];
}

export const RESERVED_CHARS: string;
export function scanSources(sources: { file: string; text: string }[], opts?: { lang?: string }): ScanModel;
export function scanIncludes(text: string): { target: string; angled: boolean }[];
export function maskSource(text: string): {
    code: string;
    literals: Map<number, { prefix: string; raw: boolean; text: string; end: number }>;
};
export function unescapeC(s: string): string;
export function stepAtLine(scan: ScanModel, file: string, line: number): ScanStep | null;
