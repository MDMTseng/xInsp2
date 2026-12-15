// Live core state for the Instances and Workflows views and the instance settings
// panels. Snapshots (get_health, list_workflows, open_project_warnings) are pulled on
// connect and after a project/script change; in between the host event journal
// (subscribe_events) keeps them current. An older backend without a command loses
// only the part that needs it.
import * as vscode from 'vscode';
import { applyInstanceEvent, applyWorkflowEvent, instanceBadge, instanceRows, isUnknownCommand, parseWarnings,
         parseWorkflows, usedByMap, warningKey,
         type InstanceRow, type ProjectWarning, type Workflow } from './coreState';
import type { InstanceTreeProvider } from './instanceTree';
import { InstanceConfigPanels } from './instanceConfigPanel';
import { WorkflowTreeProvider } from './workflowTree';

type SendCmd = (name: string, args?: Record<string, unknown>) => Promise<any>;

export interface CoreViewDeps {
    sendCmd: SendCmd;
    isConnected(): boolean;
    tree: InstanceTreeProvider;
    /** Plugin of a registered instance; undefined = not in the project. */
    pluginOf(instance: string): string | undefined;
    isScriptInstance(instance: string): boolean;
    log(line: string): void;
}

// Lane counters (queue, drops) have no event; they are re-read at this interval,
// only while the Workflows view is visible and a lane is active.
const LANE_POLL_MS = 2000;

export class CoreViews implements vscode.Disposable {
    private rows = new Map<string, InstanceRow>();
    private workflows: Workflow[] = [];
    private warnings: ProjectWarning[] = [];
    private handled = new Set<string>();      // warnings the user dealt with since the last open
    private journal = false;
    private noWorkflows = false;
    private readOnly = false;
    private epoch = 0;                        // drops replies of a previous connection
    private readonly timers = new Map<string, NodeJS.Timeout>();
    private readonly wfTree = new WorkflowTreeProvider();
    private readonly wfView: vscode.TreeView<unknown>;
    private readonly laneTimer: NodeJS.Timeout;
    private readonly panels: InstanceConfigPanels;

    constructor(context: vscode.ExtensionContext, private readonly deps: CoreViewDeps) {
        this.wfView = vscode.window.createTreeView('xinsp2.workflows', { treeDataProvider: this.wfTree });
        this.laneTimer = setInterval(() => {
            if (this.wfView.visible && this.workflows.some((w) => w.lanes.length)) void this.pullWorkflows();
        }, LANE_POLL_MS);
        this.panels = new InstanceConfigPanels(context, {
            sendCmd: deps.sendCmd, isConnected: deps.isConnected, isReadOnly: () => this.readOnly,
            pluginOf: deps.pluginOf, isScriptInstance: deps.isScriptInstance,
            badgeOf: (n) => instanceBadge(this.rows.get(n)),
            warningsOf: (n) => this.warnings.filter((w) => w.instance === n),
            settleWarnings: (n) => this.settleWarnings(n),
        });
        this.setContext('readOnly', false);
        this.setContext('noWorkflows', false);
        context.subscriptions.push(
            this, this.wfView, this.panels,
            vscode.commands.registerCommand('xinsp2.openInstanceConfig', (arg?: unknown) => {
                const name = instanceNameOf(arg);
                if (name && this.deps.isConnected()) this.panels.open(name);
            }),
            vscode.commands.registerCommand('xinsp2.clearUnusedOverride', (arg?: unknown) => this.clearUnused(arg)),
            vscode.commands.registerCommand('xinsp2.takeControl', () => this.takeControl()),
        );
    }

    dispose(): void {
        clearInterval(this.laneTimer);
        for (const t of this.timers.values()) clearTimeout(t);
    }

    private setContext(key: string, value: unknown): void {
        void vscode.commands.executeCommand('setContext', `xinsp2.${key}`, value);
    }

    onConnection(up: boolean): void {
        this.epoch++;
        for (const t of this.timers.values()) clearTimeout(t);
        this.timers.clear();
        this.journal = false;
        if (up) {
            this.subscribe();
            this.refresh();
            return;
        }
        this.rows = new Map();
        this.workflows = [];
        this.warnings = [];
        this.setNoWorkflows(false);
        this.setReadOnly(false);
        this.render();
        this.panels.refreshAll();
    }

    /** The seat this window holds. `config` events reach the control seat only, so a
     *  seat change subscribes again. */
    setReadOnly(on: boolean): void {
        if (on === this.readOnly) return;
        this.readOnly = on;
        this.setContext('readOnly', on);
        if (!this.deps.isConnected()) return;
        this.subscribe();
        if (on) this.deps.sendCmd('list_instances').catch(() => {});   // the control seat pulls it when it opens the project
        this.panels.refreshAll();
    }

    /** The registry changed (an `instances` message arrived). */
    onInstances(): void { this.refresh(); }

    /** A project was (re)opened: its warnings count again. */
    onProjectOpened(): void { this.handled.clear(); this.refresh(); }

    /** Fallback for a backend without the journal: any of the broadcast events. */
    onBroadcast(): void { if (!this.journal) this.refresh(); }

    onJournal(envelope: any): void {
        const { kind, data } = envelope ?? {};
        if (kind === 'instance_state') {
            const known = this.rows.has(data?.name);
            applyInstanceEvent(this.rows, data);
            this.render();
            // Created, loaded or removed, possibly by another client.
            if (data?.removed === true ? this.deps.pluginOf(data?.name) !== undefined : !known)
                this.later('instances', 300, () => this.deps.sendCmd('list_instances').catch(() => {}));
            this.panels.refreshHeader(data?.name);
        } else if (kind === 'workflow_state' || kind === 'workflow') {
            if (kind === 'workflow_state' && applyWorkflowEvent(this.workflows, data)) this.render();
            this.later('workflows', 200, () => void this.pullWorkflows());   // lanes and I/O are not in the event
        } else if (kind === 'lifecycle') {
            if (data?.event === 'project_open') this.handled.clear();
            if (data?.event === 'dispatch_held') {
                const accept = 'Accept As Is...';
                void vscode.window.showWarningMessage('xInsp2: inspection is held: a configuration commit failed half way. '
                    + 'It goes on when those instances are configured or rolled back.', accept)
                    .then((c) => { if (c === accept) void vscode.commands.executeCommand('xinsp2.acceptPartialCommit'); });
            }
            if (['project_open', 'project_close', 'script_swap', 'dispatch_up', 'dispatch_held'].includes(data?.event)) this.refresh();
        } else if (kind === 'config') {
            this.panels.onConfigChanged(data?.target);
        }
    }

    private later(key: string, ms: number, fn: () => void): void {
        if (this.timers.has(key)) return;
        this.timers.set(key, setTimeout(() => {
            this.timers.delete(key);
            if (this.deps.isConnected()) fn();
        }, ms));
    }

    private subscribe(): void {
        const epoch = this.epoch;
        this.deps.sendCmd('subscribe_events', {
            kinds: ['instance_state', 'workflow', 'workflow_state', 'lifecycle', 'config'],
        }).then((r) => {
            if (epoch !== this.epoch) return;
            this.journal = r?.ok === true;
            if (!this.journal) this.deps.log(`[xinsp2] no live state events: ${r?.error ?? 'unavailable'}`);
        }).catch(() => {});
    }

    /** Re-pull everything (coalesced). */
    refresh(): void {
        this.later('all', 50, () => {
            const epoch = this.epoch;
            this.deps.sendCmd('get_health').then((r) => {
                if (epoch !== this.epoch || !r?.ok) return;
                this.rows = instanceRows(r.data);
                this.render();
            }).catch(() => {});
            this.deps.sendCmd('open_project_warnings').then((r) => {
                if (epoch !== this.epoch || !r?.ok) return;
                this.warnings = parseWarnings(r.data).filter((w) => !this.handled.has(warningKey(w)));
                this.render();
                this.panels.refreshHeader();
            }).catch(() => {});
            void this.pullWorkflows();
        });
    }

    private async pullWorkflows(): Promise<void> {
        if (this.noWorkflows || !this.deps.isConnected()) return;
        const epoch = this.epoch;
        const r = await this.deps.sendCmd('list_workflows').catch(() => undefined);
        if (epoch !== this.epoch || !r) return;
        if (isUnknownCommand(r)) { this.setNoWorkflows(true); return; }
        if (!r.ok) return;
        this.workflows = parseWorkflows(r.data);
        this.render();
    }

    private setNoWorkflows(on: boolean): void {
        this.noWorkflows = on;
        this.setContext('noWorkflows', on);   // hides the view
    }

    private render(): void {
        this.wfTree.update(this.workflows);
        this.deps.tree.setCoreState(this.rows, usedByMap(this.workflows), this.warnings);
    }

    /** The open-time warnings of `instance` were dealt with; the backend keeps
     *  reporting them until the next open. */
    private settleWarnings(instance: string): void {
        for (const w of this.warnings) if (w.instance === instance && w.kind !== 'other') this.handled.add(warningKey(w));
        this.warnings = this.warnings.filter((w) => !this.handled.has(warningKey(w)));
        this.render();
    }

    private async clearUnused(arg: any): Promise<void> {
        const name = instanceNameOf(arg);
        if (!name) return;
        const pick = await vscode.window.showWarningMessage(
            `Delete the machine override "${name}"?`,
            { modal: true, detail: 'It is not applied in this project, but another project on this machine may use it. This cannot be undone.' },
            'Delete Override');
        if (!pick) return;
        const r = await this.deps.sendCmd('clear_override', { instance: name }).catch((e) => ({ ok: false, error: String(e?.message ?? e) }));
        if (r?.ok) { this.settleWarnings(name); this.panels.refreshHeader(); }
        else void vscode.window.showErrorMessage(`Delete override failed: ${r?.error || 'unknown'}`);
    }

    private async takeControl(): Promise<void> {
        const pick = await vscode.window.showWarningMessage('Take control of this backend?',
            { modal: true, detail: 'The client that holds control now becomes read-only.' }, 'Take Control');
        if (!pick) return;
        const r = await this.deps.sendCmd('claim_control', { force: true }).catch((e) => ({ ok: false, error: String(e?.message ?? e) }));
        if (!r?.ok) void vscode.window.showErrorMessage(`Take control failed: ${r?.error || 'unknown'}`);
    }
}

/** Instance name from a command argument: a name, or the tree element a menu passes. */
export function instanceNameOf(arg: any): string {
    if (typeof arg === 'string') return arg;
    const n = arg?.data?.instance ?? arg?.data?.name ?? arg?.label ?? arg?.name;
    return typeof n === 'string' ? n : '';
}
