import * as vscode from 'vscode';
import { instanceView, type InstanceRow, type ProjectWarning } from './coreState';
import { switchView, type SwitchState } from './stopAll';

interface InstanceItem {
    name: string;
    plugin: string;
    def: Record<string, unknown>;
}

interface ParamItem {
    name: string;
    type: string;
    value: number | boolean;
    min?: number;
    max?: number;
}

type TreeItem = { kind: 'instance'; data: InstanceItem; missing?: boolean }   // missing: failed to load
              | { kind: 'warning';  data: ProjectWarning }
              | { kind: 'param';    data: ParamItem }
              | { kind: 'header';   label: string }
              | { kind: 'script';   label: string };

export class InstanceTreeProvider implements vscode.TreeDataProvider<TreeItem> {
    private _onDidChange = new vscode.EventEmitter<void>();
    readonly onDidChangeTreeData = this._onDidChange.event;

    private instances: InstanceItem[] = [];
    private params: ParamItem[] = [];
    private hasProject = false;
    // Latest sticky status per source ("@script" or instance name), from
    // cmd:status (on connect) + the `status` event. See docs/protocol.md.
    private statuses: Record<string, string> = {};

    update(instances: InstanceItem[], params: ParamItem[]): void {
        this.instances = instances;
        this.params = params;
        this._onDidChange.fire();
    }

    // Core-owned state rows (get_health + instance_state events), the workflows
    // that used each instance, and the last open's warnings (coreViews.ts).
    private rows = new Map<string, InstanceRow>();
    private usedBy = new Map<string, string[]>();
    private warnings: ProjectWarning[] = [];
    setCoreState(rows: Map<string, InstanceRow>, usedBy: Map<string, string[]>, warnings: ProjectWarning[]): void {
        this.rows = rows;
        this.usedBy = usedBy;
        this.warnings = warnings;
        this._onDidChange.fire();
    }

    // On/off state of the instances whose plugin has a switch (coreViews.ts).
    private switches = new Map<string, SwitchState>();
    setSwitches(switches: Map<string, SwitchState>): void {
        this.switches = switches;
        this._onDidChange.fire();
    }

    // Rows without a registered instance: the core lists what failed to load.
    private failedToLoad(): InstanceRow[] {
        return [...this.rows.values()].filter(r =>
            r.reason_code === 'load_failed' && !this.instances.some(i => i.name === r.name));
    }

    setStatuses(statuses: Record<string, string>): void {
        this.statuses = statuses || {};
        this._onDidChange.fire();
    }

    // scriptName is the project's actual script filename (from project.json),
    // shown as the "Script" tree node + its tooltip. Defaults preserve the old
    // label when a caller doesn't pass one.
    private scriptName = 'inspect.cpp';
    setProjectOpen(open: boolean, scriptName?: string) {
        this.hasProject = open;
        if (scriptName) this.scriptName = scriptName;
        this._onDidChange.fire();
    }

    getTreeItem(element: TreeItem): vscode.TreeItem {
        if (element.kind === 'script') {
            const ti = new vscode.TreeItem(element.label, vscode.TreeItemCollapsibleState.None);
            ti.iconPath = new vscode.ThemeIcon('file-code');
            ti.contextValue = 'script';
            const st = this.statuses['@script'];
            ti.description = st || undefined;            // live script status
            ti.tooltip = st ? `Status: ${st}\nOpen ${this.scriptName}` : `Open ${this.scriptName}`;
            ti.command = { command: 'xinsp2.openScript', title: 'Open Inspection Script' };
            return ti;
        }
        if (element.kind === 'header') {
            const ti = new vscode.TreeItem(element.label, vscode.TreeItemCollapsibleState.Expanded);
            ti.contextValue = 'header';
            return ti;
        }
        if (element.kind === 'instance') {
            const { name, plugin } = element.data;
            const ti = new vscode.TreeItem(name, vscode.TreeItemCollapsibleState.None);
            const sw = element.missing ? undefined : this.switches.get(name);
            const v = instanceView(this.rows.get(name), plugin, this.statuses[name] ?? '', this.usedBy.get(name) ?? [], sw && switchView(sw));
            ti.id = `instance:${name}`;
            ti.description = v.description;
            const warned = this.warnings.filter(w => w.instance === name && w.kind !== 'orphan').map(w => `Warning: ${w.reason}`);
            ti.tooltip = [v.tooltip, ...warned].filter(Boolean).join('\n');
            ti.accessibilityInformation = { label: `${name}, ${v.description}` };
            ti.iconPath = new vscode.ThemeIcon(v.icon, v.color ? new vscode.ThemeColor(v.color) : undefined);
            if (element.missing) { ti.contextValue = 'failed'; return ti; }
            // The menus match ^instance and, for the switch, its suffix.
            ti.contextValue = !sw ? 'instance' : `instance.${sw.kind}.${sw.on === undefined ? 'unknown' : sw.on ? 'on' : 'off'}`;
            ti.command = {
                command: 'xinsp2.openInstanceUI',
                title: 'Open UI',
                arguments: [element.data.name, element.data.plugin],
            };
            return ti;
        }
        if (element.kind === 'warning') {
            const w = element.data;
            const ti = new vscode.TreeItem(w.instance || 'Project', vscode.TreeItemCollapsibleState.None);
            ti.description = w.title;
            ti.tooltip = w.reason;
            ti.accessibilityInformation = { label: `Warning: ${w.instance || 'Project'}, ${w.title}` };
            ti.iconPath = new vscode.ThemeIcon('warning', new vscode.ThemeColor('list.warningForeground'));
            // Orphans and mismatches can be removed here; an instance's own page explains the rest.
            ti.contextValue = w.kind === 'orphan' || w.kind === 'mismatch' ? 'warning.override' : 'warning';
            if (this.instances.some(i => i.name === w.instance))
                ti.command = { command: 'xinsp2.openInstanceConfig', title: 'Open Settings', arguments: [w.instance] };
            return ti;
        }
        // param
        const p = element.data;
        const ti = new vscode.TreeItem(p.name, vscode.TreeItemCollapsibleState.None);
        ti.description = `${p.value}`;
        ti.iconPath = new vscode.ThemeIcon('symbol-number');
        ti.contextValue = 'param';
        return ti;
    }

    getChildren(element?: TreeItem): TreeItem[] {
        if (!element) {
            const items: TreeItem[] = [];
            const anyInstance = this.instances.length || this.failedToLoad().length;
            if (this.hasProject) items.push({ kind: 'script', label: this.scriptName });
            if (this.warnings.length)  items.push({ kind: 'header', label: 'Warnings' });
            if (anyInstance) items.push({ kind: 'header', label: 'Instances' });
            if (this.params.length)    items.push({ kind: 'header', label: 'Params' });
            return items;
        }
        if (element.kind === 'header' && element.label === 'Instances') {
            return [
                ...this.instances.map((d): TreeItem => ({ kind: 'instance', data: d })),
                ...this.failedToLoad().map((r): TreeItem =>
                    ({ kind: 'instance', data: { name: r.name, plugin: '', def: {} }, missing: true })),
            ];
        }
        if (element.kind === 'header' && element.label === 'Warnings') {
            return this.warnings.map(d => ({ kind: 'warning', data: d }));
        }
        if (element.kind === 'header' && element.label === 'Params') {
            return this.params.map(d => ({ kind: 'param', data: d }));
        }
        return [];
    }
}
