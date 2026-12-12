import * as vscode from 'vscode';

// Other CodeLens sources shown by the same provider (one provider = one lens
// row order). The step map's editor side (stepMapDecorations.ts) registers the
// XI_STEP / xi::each run-summary lenses here (spec §6, contract §6 P2c). A
// module-level registry, so a source can register before the provider exists.
export interface LensSource {
    provide(document: vscode.TextDocument): vscode.CodeLens[];
    readonly onDidChange: vscode.Event<void>;
}
const lensSources = new Set<LensSource>();
const lensSourcesChanged = new vscode.EventEmitter<void>();

/** Add a lens source; dispose to remove it. Its onDidChange refreshes every provider. */
export function registerLensSource(src: LensSource): vscode.Disposable {
    lensSources.add(src);
    const sub = src.onDidChange(() => lensSourcesChanged.fire());
    lensSourcesChanged.fire();
    return new vscode.Disposable(() => { sub.dispose(); lensSources.delete(src); lensSourcesChanged.fire(); });
}

// --- Declaration patterns (file scope) ---
const INSTANCE_RE = /xi::Instance<([^>]+)>\s+(\w+)\s*\{\s*"([^"]+)"/g;
const PARAM_RE    = /xi::Param<([^>]+)>\s+(\w+)\s*\{\s*"([^"]+)"/g;


export class InstanceCodeLensProvider implements vscode.CodeLensProvider {
    private _onDidChange = new vscode.EventEmitter<void>();
    readonly onDidChangeCodeLenses = this._onDidChange.event;
    private readonly _sourcesSub = lensSourcesChanged.event(() => this._onDidChange.fire());

    dispose(): void { this._sourcesSub.dispose(); this._onDidChange.dispose(); }

    refresh(): void {
        this._onDidChange.fire();
    }

    provideCodeLenses(document: vscode.TextDocument): vscode.CodeLens[] {
        // Registered sources first (step lenses also live in #included headers).
        const lenses: vscode.CodeLens[] = [];
        for (const src of lensSources) {
            try { lenses.push(...src.provide(document)); } catch { /* a broken source never hides the others */ }
        }
        if (!document.fileName.endsWith('.cpp')) return lenses;

        const text = document.getText();

        // First pass: collect declared instance and param names
        const instances = new Map<string, { varName: string; pluginType: string; instanceName: string }>();
        const params = new Map<string, string>();  // varName → paramName

        let m: RegExpExecArray | null;

        INSTANCE_RE.lastIndex = 0;
        while ((m = INSTANCE_RE.exec(text)) !== null) {
            const pluginType = m[1].trim();
            const varName = m[2];
            const instanceName = m[3];
            instances.set(varName, { varName, pluginType, instanceName });

            let pluginName = pluginType.replace(/^xi::/, '');
            if (pluginName === 'TestImageSource' || pluginName === 'ImageSource') pluginName = 'mock_camera';

            const line = document.positionAt(m.index).line;
            lenses.push(new vscode.CodeLens(new vscode.Range(line, 0, line, 0), {
                title: `⚙ Configure ${instanceName}`,
                command: 'xinsp2.openInstanceUI',
                arguments: [instanceName, pluginName],
            }));
        }

        PARAM_RE.lastIndex = 0;
        while ((m = PARAM_RE.exec(text)) !== null) {
            const varName = m[2];
            const paramName = m[3];
            params.set(varName, paramName);

            const line = document.positionAt(m.index).line;
            lenses.push(new vscode.CodeLens(new vscode.Range(line, 0, line, 0), {
                title: `🎚 Tune ${paramName}`,
                command: 'xinsp2.focusParam',
                arguments: [paramName],
            }));
        }

        // Second pass: scan for usages in function bodies
        // Instance variable usages: cam->grab(), cam.something()
        for (const [varName, info] of instances) {
            const usageRe = new RegExp(`\\b${varName}\\s*->`, 'g');
            while ((m = usageRe.exec(text)) !== null) {
                const line = document.positionAt(m.index).line;
                const declLine = this.findDeclLine(text, document, varName, INSTANCE_RE);
                if (line === declLine) continue; // skip declaration itself

                let pluginName = info.pluginType.replace(/^xi::/, '');
                if (pluginName === 'TestImageSource' || pluginName === 'ImageSource') pluginName = 'mock_camera';

                lenses.push(new vscode.CodeLens(new vscode.Range(line, 0, line, 0), {
                    title: `⚙ ${info.instanceName}`,
                    command: 'xinsp2.openInstanceUI',
                    arguments: [info.instanceName, pluginName],
                }));
            }
        }

        // Param variable usages inside function calls
        for (const [varName, paramName] of params) {
            // Look for the param var used as a function argument or in an expression
            // Match: someFunc(gray, blur_radius) or  frame * static_cast<int>(blur_radius)
            const usageRe = new RegExp(`[,(]\\s*${varName}\\b|\\b${varName}\\s*[),+\\-*/]`, 'g');
            const seen = new Set<number>();
            while ((m = usageRe.exec(text)) !== null) {
                const line = document.positionAt(m.index).line;
                const declLine = this.findDeclLine(text, document, varName, PARAM_RE);
                if (line === declLine || seen.has(line)) continue;
                seen.add(line);

                lenses.push(new vscode.CodeLens(new vscode.Range(line, 0, line, 0), {
                    title: `🎚 ${paramName}`,
                    command: 'xinsp2.focusParam',
                    arguments: [paramName],
                }));
            }
        }

        return lenses;
    }

    private findDeclLine(text: string, doc: vscode.TextDocument, varName: string, re: RegExp): number {
        re.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = re.exec(text)) !== null) {
            if (m[2] === varName) return doc.positionAt(m.index).line;
        }
        return -1;
    }
}
