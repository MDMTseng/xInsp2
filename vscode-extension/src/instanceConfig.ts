// Instance settings + history: pure model shared by the extension host
// (instanceConfigPanel.ts), the webview (media/instance-config/panel.mjs) and the
// unit tests. No `vscode`, no DOM.

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
export type JsonObject = { [k: string]: Json };
export type Layer = 'project' | 'machine';

export interface Layers { project: JsonObject; machine: JsonObject | null; effective: JsonObject; mismatchPlugin?: string;
    machineOnly?: string[] }   // top-level keys the plugin declares machine_only

const isObj = (v: unknown): v is JsonObject => !!v && typeof v === 'object' && !Array.isArray(v);
export const sameJson = (a: unknown, b: unknown): boolean => canonical(a) === canonical(b);
function canonical(v: unknown): string {
    if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
    if (isObj(v)) return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
    return v === undefined ? 'undefined' : JSON.stringify(v);
}

/** A `get_instance_def {layers:true}` reply. An older backend ignores `layers`
 *  and answers the bare def: `supported` is false and the def is the project layer. */
export function parseLayers(data: unknown): { supported: boolean; layers: Layers } {
    const d = isObj(data) ? data : {};
    if (isObj(d.project) && isObj(d.effective) && 'machine' in d) {
        const mm = isObj(d.machine_mismatch) ? d.machine_mismatch.plugin : undefined;
        return {
            supported: true,
            layers: {
                project: d.project, effective: d.effective,
                machine: isObj(d.machine) && Object.keys(d.machine).length ? d.machine : null,
                ...(typeof mm === 'string' ? { mismatchPlugin: mm } : {}),
                ...(Array.isArray(d.machine_only) ? { machineOnly: d.machine_only.filter((k): k is string => typeof k === 'string') } : {}),
            },
        };
    }
    return { supported: false, layers: { project: d, machine: null, effective: d } };
}

/** Leaf values by path. Objects are walked key by key (the merge-patch unit);
 *  arrays, scalars and empty objects are leaves. */
export function leaves(def: Json | undefined, path: string[] = []): Array<{ path: string[]; value: Json }> {
    if (isObj(def) && (path.length === 0 || Object.keys(def).length))
        return Object.keys(def).flatMap((k) => leaves(def[k], [...path, k]));
    return def === undefined ? [] : [{ path, value: def }];
}

function at(def: Json | null | undefined, path: string[]): Json | undefined {
    let cur: Json | undefined = def ?? undefined;
    for (const k of path) {
        if (!isObj(cur) || !Object.prototype.hasOwnProperty.call(cur, k)) return undefined;
        cur = cur[k];
    }
    return cur;
}

export interface SettingRow {
    id: string;               // JSON of the path: unique even when a key has a dot
    path: string[];
    label: string;
    project?: Json;           // undefined = absent in that layer
    effective?: Json;
    overridden: boolean;
    machine?: Json;           // the patch value (null = the key is removed on this machine)
    machineOnly?: boolean;    // the project layer cannot hold it
    clearKey?: string;        // clear_override key; absent when a key contains a dot
}

export function settingRows(l: Layers): SettingRow[] {
    const rows = new Map<string, SettingRow>();
    const add = (path: string[]) => {
        const id = JSON.stringify(path);
        if (rows.has(id)) return;
        const machine = at(l.machine, path);
        rows.set(id, {
            id, path, label: path.join('.'),
            project: at(l.project, path), effective: at(l.effective, path),
            overridden: machine !== undefined, machine,
            ...(l.machineOnly?.includes(path[0]) ? { machineOnly: true } : {}),
            ...(path.some((k) => k.includes('.')) ? {} : { clearKey: path.join('.') }),
        });
    };
    // The plugin's own key order first; a merged layer may list its keys in another one.
    for (const src of [l.effective, l.project, l.machine]) for (const x of leaves(src ?? {})) add(x.path);
    // `{}` in one layer and `{a:1}` in the other: the child rows show the difference.
    const filled = (v: Json | undefined) => isObj(v) && Object.keys(v).length > 0;
    return [...rows.values()].filter((r) => !(isObj(r.project) && isObj(r.effective)
        && (filled(r.project) || filled(r.effective))));
}

export type ValueKind = 'boolean' | 'number' | 'string' | 'json';
export const valueKind = (v: Json | undefined): ValueKind =>
    typeof v === 'boolean' ? 'boolean' : typeof v === 'number' ? 'number' : typeof v === 'string' ? 'string' : 'json';

export const valueText = (v: Json | undefined): string =>
    v === undefined ? '' : typeof v === 'string' ? v : JSON.stringify(v);

/** Parse what the user typed for a value of `kind`. Throws a readable error. */
export function parseValue(kind: ValueKind, text: string): Json {
    if (kind === 'string') return text;
    if (kind === 'boolean') return text === 'true';
    if (kind === 'number') {
        const n = Number(text);
        if (!text.trim() || !Number.isFinite(n)) throw new Error('Enter a number');
        return n;
    }
    try { return JSON.parse(text) as Json; } catch { throw new Error('Enter valid JSON'); }
}

export interface Change { path: string[]; value: Json }

// defineProperty, not assignment: a key named "__proto__" must stay a plain key.
const put = (o: JsonObject, k: string, value: Json) =>
    Object.defineProperty(o, k, { value, enumerable: true, configurable: true, writable: true });

function setAt(root: JsonObject, path: string[], value: Json): void {
    let cur = root;
    for (const k of path.slice(0, -1)) {
        let next = Object.prototype.hasOwnProperty.call(cur, k) ? cur[k] : undefined;
        if (!isObj(next)) { next = {}; put(cur, k, next); }
        cur = next;
    }
    put(cur, path[path.length - 1], value);
}

/** The `def` to send: the whole project def with the edits, or (machine) only the
 *  edited keys; absent keys keep their current override. */
export function buildDef(layer: Layer, project: JsonObject, changes: Change[]): JsonObject {
    const def: JsonObject = layer === 'project' ? JSON.parse(JSON.stringify(project)) : {};
    for (const c of changes) setAt(def, c.path, c.value);
    return def;
}

// ---- history -----------------------------------------------------------------

export interface HistoryRow {
    gen: number;
    ts: number;               // Unix ms
    who: string;
    action: string;
    layer: string;            // project | machine | both (a rollback with an override)
    persisted: boolean;
    hash: string | null;
    current: boolean;
    /** '' = can be rolled back to; otherwise why not. */
    blocked: string;
}

const ACTION: Record<string, string> = {
    set_instance_def: 'Edited', clear_override: 'Override cleared', rollback: 'Rolled back',
    open_project: 'Project opened', create_instance: 'Created', remove_instance: 'Removed',
    exchange_instance: 'Changed by plugin UI', commit_group: 'Committed', prepare_instance: 'Prepared',
    discard_working_copy: 'Working copy discarded', load_project: 'Recipe loaded',
    recompile_project_plugin: 'Plugin recompiled', rebuild_plugins: 'Plugins rebuilt', reinit: 'Reinitialized',
};

/** `history` reply → newest first, one row per generation. A save appends a second
 *  index line for the same generation (persisted:true): the change keeps its own
 *  time and author, the save only sets the flag. */
export function historyRows(data: unknown, plugin: string): HistoryRow[] {
    const d = isObj(data) ? data : {};
    const head = typeof d.def_gen === 'number' ? d.def_gen : 0;
    const byGen = new Map<number, HistoryRow & { plugin: string }>();
    for (const v of Array.isArray(d.entries) ? d.entries : []) {
        if (!isObj(v) || typeof v.def_gen !== 'number') continue;
        const seen = byGen.get(v.def_gen);
        if (seen) { seen.persisted = seen.persisted || v.persisted === true; continue; }
        const op = String(v.op ?? '');
        byGen.set(v.def_gen, {
            gen: v.def_gen,
            ts: Number(v.ts) || 0,
            who: String(v.principal ?? '') || 'unknown',
            action: op === 'rename_instance' && typeof v.from === 'string' ? `Renamed from ${v.from}`
                : ACTION[op] ?? op.replace(/_/g, ' '),
            layer: String(v.layer ?? 'project'),
            persisted: v.persisted === true,
            hash: typeof v.hash === 'string' ? v.hash : null,
            current: v.def_gen === head,
            blocked: '',
            plugin: String(v.plugin ?? ''),
        });
    }
    const rows = [...byGen.values()].sort((a, b) => b.gen - a.gen);
    const headHash = rows.find((r) => r.current)?.hash;
    return rows.map(({ plugin: p, ...r }) => ({
        ...r,
        blocked: r.current ? 'This is the current generation.'
            : !r.hash ? 'No settings were stored for this entry.'
            : p && plugin && p !== plugin ? `Recorded for plugin "${p}".`
            : r.hash === headHash ? 'Same settings as the current generation.' : '',
    }));
}

/** The rollback question. `bothLayers` false = an older backend, whose rollback
 *  leaves the machine override as it is. */
export function rollbackDetail(overridden: boolean, bothLayers: boolean): string {
    return 'The settings of that generation go live now and become a new generation.'
        + (!overridden ? '' : bothLayers
            ? '\n\nThis instance has machine overrides. Overridden settings go back in the override of this machine, all others in the project.'
            : '\n\nThe machine override of this instance is not rolled back: it applies again the next time the project opens or the settings are saved.');
}

/** What the user reads after a rollback; `layer` is from the reply. */
export function rollbackDone(gen: number, layer: unknown): string {
    return `Rolled back to generation ${gen}. ${layer === 'both'
        ? 'It is live. The machine override is on disk, the project settings are not yet.'
        : 'It is live, but not on disk yet.'}`;
}

export interface DiffRow { label: string; then?: Json; now?: Json }

/** Key-level differences of two defs (undefined = the key is absent on that side). */
export function diffDefs(then: JsonObject, now: JsonObject): DiffRow[] {
    const ids = new Map<string, string[]>();
    for (const src of [then, now]) for (const x of leaves(src)) ids.set(JSON.stringify(x.path), x.path);
    return [...ids.values()]
        .map((path) => ({ label: path.join('.'), then: at(then, path), now: at(now, path) }))
        .filter((r) => !sameJson(r.then, r.now));
}
