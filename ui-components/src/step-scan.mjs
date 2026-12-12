//
// step-scan.mjs — THE static step scanner (decision D7): one module used by
// the VS Code host (stepMapHost.ts), the webview and the export lint.
// Input: the script's sources (entry first, then its #include closure, as
// stepMapSources.ts collectStepSources() returns them, with file paths already
// made script-folder-relative). Output: ScanModel, contract.md §3
// (vscode-extension/src/stepMapContract.ts). Golden: protocol/fixtures/step-map/.
//
// Owner: P2a. This is the P0' placeholder: it returns an empty model with the
// right shape so the host and the panel can be built against it.
//

/** @param {{file: string, text: string}[]} sources  @returns {import('./step-scan.d.mts').ScanModel} */
export function scanSources(sources) {
  const files = sources.map((s) => s.file);
  return { v: 1, file: files[0] ?? "", files, steps: [], scopes: [], items: [], params: [], uses: [], warnings: [] };
}
