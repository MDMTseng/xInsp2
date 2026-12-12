// stepMapDecorations.ts — the editor side of the step map (P2c): selected-range
// and replay-range decorations, cursor → host.requestSelect(…, 'cursor'), and
// the step CodeLens data that InstanceCodeLensProvider (instanceCodeLens.ts)
// renders (spec §6). Talks to the rest of the extension ONLY through
// StepMapHost (D8). Not the phase-1 `stepMapEditor.ts` (deleted, D12).
//
// Owner: P2c. P0' placeholder: registers nothing.

import type * as vscode from 'vscode';
import type { StepMapHost } from './stepMapHost';

export function registerStepMapEditor(_host: StepMapHost, _context: vscode.ExtensionContext): void {
    // P2c: decorations from host.view (sel, playhead), cursor sync, CodeLens refresh
    // on host.onDidTrace / onDidChangeView (≤ 10 Hz during playback).
}
