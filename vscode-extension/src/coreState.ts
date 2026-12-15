// View models for the core-owned instance and workflow state (get_health rows,
// list_workflows, open_project_warnings and the matching journal events; see
// docs/reference/ws-protocol.md). Pure data, no `vscode` import, so it runs under
// `node --test`. Tolerant reader: unknown tokens pass through as text, missing
// fields (older backend) give a plainer view, never a throw.

/** A reply from a backend that does not have the command at all. */
export function isUnknownCommand(rsp: unknown): boolean {
    const r = rsp as { ok?: boolean; error?: string } | undefined;
    return !!r && r.ok === false && /unknown command/i.test(r.error ?? '');
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {});
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const strs = (v: unknown): string[] => arr(v).filter((x): x is string => typeof x === 'string');

// ---- instances -------------------------------------------------------------

export interface InstanceRow {
    name: string;
    lifecycle: string;   // starting | warming | ready | stopping ('' = older backend)
    service: string;     // ok | degraded | fault | unavailable
    origin: string;      // plugin | core
    reason_code: string;
    detail: string;
    custom: string;
    since_ms: number;
    crash_count: number;
}

// Older backends send `health` without the service row.
const SERVICE_OF: Record<string, string> = { ok: 'ok', degraded: 'degraded', failed: 'fault' };

export function parseInstanceRow(v: unknown, prev?: InstanceRow): InstanceRow {
    const d = obj(v);
    return {
        name: str(d.name),
        lifecycle: str(d.lifecycle),
        service: str(d.service) || (SERVICE_OF[str(d.health)] ?? str(d.health)),
        origin: str(d.origin),
        reason_code: str(d.reason_code),
        detail: str(d.detail),
        custom: str(d.custom),
        since_ms: num(d.since_ms),
        // Only get_health carries it; an instance_state event keeps the last one.
        crash_count: typeof d.crash_count === 'number' ? d.crash_count : prev?.crash_count ?? 0,
    };
}

/** The instance rows of a get_health reply. */
export function instanceRows(health: unknown): Map<string, InstanceRow> {
    const rows = new Map<string, InstanceRow>();
    for (const c of arr(obj(health).components)) {
        const d = obj(c);
        if (d.kind === 'instance' && str(d.name)) rows.set(str(d.name), parseInstanceRow(d));
    }
    return rows;
}

/** Fold one `instance_state` journal event into the rows. */
export function applyInstanceEvent(rows: Map<string, InstanceRow>, data: unknown): void {
    const d = obj(data);
    const name = str(d.name);
    if (!name) return;
    if (d.removed === true) rows.delete(name);
    else rows.set(name, parseInstanceRow(d, rows.get(name)));
}

/** Icon + colour ids are VS Code theme ids; every state has its own shape. */
export interface ItemView {
    icon: string;
    color?: string;
    description: string;
    tooltip: string;
}

const GOOD = 'testing.iconPassed';
const WARN = 'list.warningForeground';
const BAD = 'list.errorForeground';

const SERVICE_LABEL: Record<string, string> = {
    ok: 'OK', degraded: 'Degraded', fault: 'Fault', unavailable: 'Unavailable',
};
const LIFECYCLE_LABEL: Record<string, string> = {
    starting: 'Starting', warming: 'Warming up', ready: 'Ready', stopping: 'Stopping',
};
const serviceLabel = (s: string) => SERVICE_LABEL[s] ?? s;
const lifecycleLabel = (s: string) => LIFECYCLE_LABEL[s] ?? s;

/** The state worth reading first: '' when the instance is ready and OK. */
export function instanceBadge(row: InstanceRow | undefined): string {
    if (!row) return '';
    if (row.service && row.service !== 'ok')
        return serviceLabel(row.service) + (row.reason_code ? `: ${row.reason_code}` : '');
    return row.lifecycle && row.lifecycle !== 'ready' ? lifecycleLabel(row.lifecycle) : '';
}

export function instanceView(row: InstanceRow | undefined, plugin: string, status: string,
                             usedBy: string[]): ItemView {
    const badge = instanceBadge(row);
    const custom = row?.custom ?? '';
    const description = [
        badge, plugin, custom, status !== custom ? status : '',
        usedBy.length ? `used by ${usedBy.join(', ')}` : '',
    ].filter(Boolean).join(' · ');

    const tip = plugin ? [`Plugin: ${plugin}`] : [];
    if (row) {
        if (row.lifecycle) tip.push(`Lifecycle: ${lifecycleLabel(row.lifecycle)}`);
        if (row.service) {
            tip.push(`Service: ${serviceLabel(row.service)}`
                + (row.service !== 'ok' && row.origin
                    ? ` (reported by ${row.origin === 'plugin' ? 'the plugin' : 'the core'})` : ''));
        }
        if (row.reason_code) tip.push(`Reason: ${row.reason_code}`);
        if (row.detail) tip.push(`Detail: ${row.detail}`);
        if (row.service !== 'ok' && row.since_ms) tip.push(`Since: ${formatTime(row.since_ms)}`);
        if (custom) tip.push(`Custom state: ${custom}`);
        if (row.crash_count) tip.push(`Crashes: ${row.crash_count}`);
    }
    if (status) tip.push(`Status: ${status}`);
    if (usedBy.length) tip.push(`Used by ${usedBy.length > 1 ? 'workflows' : 'workflow'}: ${usedBy.join(', ')}`);
    return { ...instanceIcon(row), description, tooltip: tip.join('\n') };
}

function instanceIcon(row: InstanceRow | undefined): { icon: string; color?: string } {
    if (!row || (!row.service && !row.lifecycle)) return { icon: 'symbol-class' };
    if (row.service === 'fault') return { icon: 'error', color: BAD };
    if (row.service === 'unavailable') return { icon: 'circle-slash', color: BAD };
    if (row.service !== 'ok') return { icon: 'warning', color: WARN };
    if (row.lifecycle === 'starting' || row.lifecycle === 'warming') return { icon: 'sync' };
    if (row.lifecycle === 'stopping') return { icon: 'stop-circle' };
    return { icon: 'pass', color: GOOD };
}

/** Local `YYYY-MM-DD HH:MM:SS`. */
export function formatTime(ms: number): string {
    const d = new Date(ms);
    if (!ms || Number.isNaN(d.getTime())) return '';
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} `
        + `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// ---- workflows -------------------------------------------------------------

export interface WorkflowIo { key: string; type: string; required: boolean; def?: string }
export interface WorkflowLane {
    group: string; max_parallel: number; queue_depth: number; overflow: string;
    queue_now: number; running: number; high_watermark: number; dropped: number;
}
export interface Workflow {
    name: string;
    legacy: boolean;
    inputs: WorkflowIo[];
    outputs: WorkflowIo[];
    subscriptions: Array<{ source: string; tags: string[] }>;
    lanes: WorkflowLane[];
    state: string;       // ready | running | error
    health: string;      // ok | degraded | unknown
    reason_code: string;
    wf_gen: number;
    used: string[];
}

const parseIo = (v: unknown): WorkflowIo => {
    const d = obj(v);
    return {
        key: str(d.key), type: str(d.type), required: d.required === true,
        ...(d.default === undefined ? {}
            : { def: typeof d.default === 'string' ? d.default : JSON.stringify(d.default) }),
    };
};

export function parseWorkflows(data: unknown): Workflow[] {
    return arr(obj(data).workflows).map(obj).filter((w) => str(w.name)).map((w) => ({
        name: str(w.name),
        legacy: w.legacy === true,
        inputs: arr(w.inputs).map(parseIo),
        outputs: arr(w.outputs).map(parseIo),
        subscriptions: arr(w.subscriptions).map(obj).map((s) => ({ source: str(s.source), tags: strs(s.tags) })),
        lanes: arr(w.lanes).map(obj).map((l) => ({
            group: str(l.group), max_parallel: num(l.max_parallel), queue_depth: num(l.queue_depth),
            overflow: str(l.overflow), queue_now: num(l.queue_now), running: num(l.running),
            high_watermark: num(l.high_watermark), dropped: num(l.dropped),
        })),
        state: str(w.state),
        health: str(w.health),
        reason_code: str(w.reason_code),
        wf_gen: num(w.wf_gen),
        used: strs(w.used),
    }));
}

/** Fold one `workflow_state` journal event in. False = unknown workflow (re-pull the list). */
export function applyWorkflowEvent(list: Workflow[], data: unknown): boolean {
    const d = obj(data);
    const wf = list.find((w) => w.name === str(d.workflow));
    if (!wf) return false;
    wf.state = str(d.state) || wf.state;
    wf.health = str(d.health) || wf.health;
    wf.reason_code = str(d.reason_code);
    wf.wf_gen = num(d.wf_gen) || wf.wf_gen;
    if (Array.isArray(d.used)) wf.used = strs(d.used);
    return true;
}

/** instance name -> the workflows whose use-trace holds it. */
export function usedByMap(list: Workflow[]): Map<string, string[]> {
    const m = new Map<string, string[]>();
    for (const w of list) for (const n of w.used) m.set(n, [...(m.get(n) ?? []), w.name]);
    return m;
}

export const droppedOf = (w: Workflow): number => w.lanes.reduce((n, l) => n + l.dropped, 0);

const WF_STATE: Record<string, string> = { ready: 'Ready', running: 'Running', error: 'Error' };
const WF_HEALTH: Record<string, string> = { ok: 'OK', degraded: 'Degraded', unknown: 'Unknown (no instance used yet)' };
const reasonOf = (w: Workflow) => (w.reason_code ? ` (${w.reason_code})` : '');

export function workflowView(w: Workflow): ItemView {
    const dropped = droppedOf(w);
    const state = WF_STATE[w.state] ?? w.state;
    const description = [
        state,
        w.health === 'degraded' ? `Degraded${w.reason_code ? `: ${w.reason_code}` : ''}` : '',
        dropped ? `${dropped} dropped` : '',
    ].filter(Boolean).join(' · ');
    const tooltip = [
        `Workflow: ${w.name}${w.legacy ? ' (script without a workflow table)' : ''}`,
        `State: ${state}`,
        `Health: ${WF_HEALTH[w.health] ?? w.health}${reasonOf(w)}`,
        `Generation: ${w.wf_gen}`,
        w.lanes.length ? `Dropped since start: ${dropped}` : '',
    ].filter(Boolean).join('\n');
    let icon: { icon: string; color?: string } = { icon: 'circle-outline' };
    if (w.state === 'error') icon = { icon: 'error', color: BAD };
    else if (w.health === 'degraded') icon = { icon: 'warning', color: WARN };
    else if (w.state === 'running') icon = { icon: 'play-circle', color: GOOD };
    else if (w.health === 'ok') icon = { icon: 'pass', color: GOOD };
    return { ...icon, description, tooltip };
}

export interface DetailView { id: string; label: string; description: string; icon: string; color?: string }

const ioText = (io: WorkflowIo) => `${io.key}: ${io.type}`
    + (io.def !== undefined ? ` = ${io.def}` : io.required ? ' (required)' : '');

/** The rows under a workflow. */
export function workflowDetails(w: Workflow): DetailView[] {
    const list = (xs: string[], none: string) => (xs.length ? xs.join(', ') : none);
    return [
        { id: 'health', label: 'Health', icon: 'pulse', description: (WF_HEALTH[w.health] ?? w.health) + reasonOf(w) },
        { id: 'inputs', label: 'Inputs', icon: 'arrow-right', description: list(w.inputs.map(ioText), 'none declared') },
        { id: 'outputs', label: 'Outputs', icon: 'arrow-left', description: list(w.outputs.map((o) => `${o.key}: ${o.type}`), 'none declared') },
        {
            id: 'subscriptions', label: 'Subscribed to', icon: 'radio-tower',
            description: list(w.subscriptions.map((s) =>
                (s.source === '*' ? 'every source' : s.source) + (s.tags.length ? ` [${s.tags.join(', ')}]` : '')), 'nothing'),
        },
        { id: 'used', label: 'Uses', icon: 'extensions', description: list(w.used, 'nothing yet') },
        ...w.lanes.map((l, i): DetailView => ({
            id: `lane${i}`,
            label: l.group ? `Lane ${l.group}` : 'Lane',
            icon: l.dropped ? 'warning' : 'list-ordered',
            color: l.dropped ? WARN : undefined,
            description: `${l.dropped} dropped · ${l.queue_now}/${l.queue_depth} queued (peak ${l.high_watermark})`
                + ` · ${l.running}/${l.max_parallel} running · ${l.overflow}`,
        })),
    ];
}

// ---- open_project_warnings ---------------------------------------------------

export type WarningKind = 'collision' | 'orphan' | 'mismatch' | 'other';
export interface ProjectWarning {
    kind: WarningKind;
    instance: string;
    plugin: string;
    key?: string;        // collision: the overridden key
    reason: string;      // backend text
    title: string;
}

export function parseWarnings(data: unknown): ProjectWarning[] {
    return arr(obj(data).warnings).map((v) => {
        const d = obj(v);
        const reason = str(d.reason);
        const base = { instance: str(d.instance), plugin: str(d.plugin), reason };
        if (/^orphaned machine override/.test(reason))
            return { ...base, kind: 'orphan' as const, title: 'Override without an instance' };
        const hit = /^machine override collision:.*? key '(.*)' since /.exec(reason);
        if (hit) return { ...base, kind: 'collision' as const, key: hit[1], title: `Project changed overridden "${hit[1]}"` };
        if (/^machine override not applied/.test(reason))
            return { ...base, kind: 'mismatch' as const, title: 'Override not applied' };
        return { ...base, kind: 'other' as const, title: reason };
    });
}

export const warningKey = (w: ProjectWarning): string => `${w.instance}\n${w.reason}`;
