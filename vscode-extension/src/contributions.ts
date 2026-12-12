import * as path from 'node:path';

interface NamedItem { id: string; title: string }
type CardSource = ({ key: string } | { channel: string }) & Record<string, unknown>;

export interface Contributions {
    panel?: { entry: string; title?: string };
    cards?: Array<NamedItem & {
        kind: 'value' | 'image' | 'table';
        source: CardSource;
        contract?: 'xi.report/1';
    }>;
    layers?: Array<NamedItem & { contract: 'xi.overlay/1' }>;
    assistants?: Array<NamedItem & { kind: string }>;
    tools?: NamedItem[];
}

export interface PluginDeclarations {
    contributes?: Contributions;
    provides?: string[];
    requires?: Array<string | { iface: string; min?: number }>;
}

// ui_path is the legacy <source>/ui directory, even for out-of-tree DLLs.
export function instancePanel(data: PluginDeclarations & { ui_path: string; has_ui?: boolean }) {
    const panel = data.contributes?.panel;
    const entry = typeof panel?.entry === 'string' ? panel.entry.trim() : '';
    if (!entry && data.has_ui === false) return undefined;
    const root = path.dirname(data.ui_path);
    const htmlPath = entry ? path.resolve(root, entry) : path.join(data.ui_path, 'index.html');
    const relative = path.relative(root, htmlPath);
    if (path.isAbsolute(entry) || path.win32.isAbsolute(entry) || !relative ||
        path.isAbsolute(relative) || relative === '..' || relative.startsWith('..' + path.sep) ||
        !/\.html?$/i.test(relative)) return undefined;
    return { htmlPath, title: typeof panel?.title === 'string' ? panel.title.trim() : '' };
}

export function contributionListing(items?: Contributions): string[] {
    return (['cards', 'layers', 'assistants', 'tools'] as const).flatMap(point => {
        const entries = items?.[point];
        return Array.isArray(entries) ? entries.map(item => point + '/' + item?.id) : [];
    });
}
