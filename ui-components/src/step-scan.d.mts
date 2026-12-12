// Types for step-scan.mjs. The full ScanModel is in
// vscode-extension/src/stepMapContract.ts; this mirror keeps ui-components free
// of an extension import. Keep the two identical (contract.md §3).
export interface ScanModel {
    v: 1; file: string; files: string[];
    steps: any[]; scopes: any[]; items: any[]; params: any[]; uses: any[]; warnings: any[];
}
export function scanSources(sources: { file: string; text: string }[]): ScanModel;
