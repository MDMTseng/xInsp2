// stepMapPanel.ts — the step map webview panel (P2b; route + replay P3).
// Starts from docs/roadmap/step-map-ui/template.html minus the code pane.
// Talks to the rest of the extension ONLY through StepMapHost (D8).
// Messages: HostToPanel / PanelToHost in ./stepMapContract.ts (contract §4).
// Command `xinsp2.openStepMap`, view type `xinsp2.stepMap` (P2b re-adds both;
// the phase-1 rail panel was deleted in P0', D12).
//
// Owner: P2b. P0' placeholder: registers nothing.

import type * as vscode from 'vscode';
import type { StepMapHost } from './stepMapHost';

export function registerStepMapPanel(_host: StepMapHost, _context: vscode.ExtensionContext): void {
    // P2b: register the command + serializer, call host.acquire('panel') on open
    // and host.release('panel') on dispose, forward host events as messages.
}
