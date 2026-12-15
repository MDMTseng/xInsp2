// The plugin conventions' switches ("Switches" in docs/guides/plugin-conventions.md): which
// instance has one, how it is switched, what it reports. "Stop All" switches the outputs off
// first, so that nothing the line still has in its queues reaches a device; then the sources.
// Free of `vscode` so node can test it.

export interface SwitchInstance { name: string; plugin: string }
export interface SwitchPlugin { name: string; manifest?: { switch?: string }; readonly_commands?: string[] }
export interface StopAllResult {
    outputs: string[];   // confirmed off
    sources: string[];
    failed: { name: string; reason: string }[];   // may still be on
}
export type SwitchKind = 'output' | 'source';

export const SWITCH = {
    output: { on: 'enable', off: 'disable', state: 'enabled' },
    source: { on: 'start', off: 'stop', state: 'streaming' },
} as const;

type Reply = { ok?: boolean; error?: string; data?: any } | undefined;
type SendCmd = (name: string, args?: Record<string, unknown>) => Promise<Reply>;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** The on/off switch of a plugin, undefined = it has none. */
export function switchKind(p: SwitchPlugin | undefined): SwitchKind | undefined {
    const k = isObj(p?.manifest) ? p?.manifest?.switch : undefined;
    return k === 'output' || k === 'source' ? k : undefined;
}

/** Instances and plugins as the backend has them NOW. Throws when either list is not
 *  complete: an output that is missing from a list would stay on unseen. */
export async function discoverSwitches(send: SendCmd): Promise<{ instances: SwitchInstance[]; plugins: SwitchPlugin[] }> {
    const ask = async (cmd: string) => {
        const r = await send(cmd);
        if (r?.ok !== true) throw new Error(`${cmd}: ${r?.error || 'no answer'}`);
        return r.data;
    };
    const plugins = await ask('list_plugins');
    const instances = (await ask('list_instances'))?.instances;
    if (!Array.isArray(plugins)) throw new Error('list_plugins: no plugin list in the answer');
    if (!Array.isArray(instances)) throw new Error('list_instances: no instance list in the answer');
    const known = new Set(plugins.map((p: SwitchPlugin) => p?.name));
    const project = instances.filter((i: any) => i?.def === undefined);   // a script instance has no switch
    const odd = project.filter((i: any) => !i?.name || !known.has(i?.plugin));
    if (odd.length) throw new Error(`unknown plugin of ${odd.map((i: any) => `${i?.name} (${i?.plugin})`).join(', ')}`);
    return { instances: project.map((i: any) => ({ name: i.name, plugin: i.plugin })), plugins };
}

export async function stopAll(send: SendCmd): Promise<StopAllResult> {
    const { instances, plugins } = await discoverSwitches(send);
    const kindOf = new Map(plugins.map((p) => [p.name, switchKind(p)]));
    const result: StopAllResult = { outputs: [], sources: [], failed: [] };
    for (const kind of ['output', 'source'] as const) {
        const { off, state } = SWITCH[kind];
        await Promise.all(instances.filter((i) => kindOf.get(i.plugin) === kind).map(async ({ name }) => {
            try {
                const r = await send('exchange_instance', { name, cmd: { command: off } });
                if (r?.ok === false) throw new Error(r.error || 'refused');
                if (r?.data?.[state] !== false) throw new Error(`did not confirm "${state}": false`);
                (kind === 'output' ? result.outputs : result.sources).push(name);
            } catch (e: any) {
                result.failed.push({ name, reason: e?.message || String(e) });
            }
        }));
    }
    return result;
}

export function stopAllText(r: StopAllResult): string {
    const list = (what: string, names: string[]) => (names.length ? `${what} off: ${names.join(', ')}` : '');
    const done = [list('outputs', r.outputs), list('sources', r.sources)].filter(Boolean).join('; ');
    if (r.failed.length)
        return `NOT confirmed off: ${r.failed.map((f) => `${f.name} (${f.reason})`).join(', ')}${done ? `. ${done}` : ''}`;
    return done || 'no instance has an on/off switch';
}

/** What the switch of one instance says. `on` undefined: the plugin does not tell. */
export interface SwitchState {
    kind: SwitchKind;
    on?: boolean;
    connected?: boolean;   // output only
    blocked: number;       // output: arrived while it was off or disconnected
    held: number;
}

/** From the reply to `get_status` (or to a switch command: the same status). */
export function parseSwitch(kind: SwitchKind, status: unknown): SwitchState {
    const d = isObj(status) ? status : {};
    const n = (v: unknown) => (typeof v === 'number' && v > 0 ? v : 0);
    const b = (v: unknown) => (typeof v === 'boolean' ? v : undefined);
    const on = b(d[SWITCH[kind].state]);
    return kind === 'output' ? { kind, on, connected: b(d.connected), blocked: n(d.blocked), held: n(d.held) }
        : { kind, on, blocked: 0, held: 0 };
}

/** `alert`: frames are being blocked, or an output that is on cannot reach its device. */
export function switchView(s: SwitchState): { on?: boolean; text: string; tip: string; alert: boolean } {
    const what = s.kind === 'output' ? 'Output' : 'Source';
    if (s.on === undefined) return { text: `${what} state unknown`, tip: `${what}: the plugin does not report its state`, alert: s.kind === 'output' };
    const lost = s.on && s.connected === false;
    const closed = s.kind === 'output' && (!s.on || lost);
    const text = [`${what} ${s.on ? 'on' : 'off'}${lost ? ', not connected' : ''}`,
        closed && s.blocked ? `${s.blocked} blocked` : '', s.held ? `${s.held} held` : ''].filter(Boolean).join(' · ');
    const tip = [`${what}: ${s.on ? 'on' : 'off'}`, lost ? 'The device is not connected' : '',
        s.blocked ? `Blocked while it was off or not connected: ${s.blocked}${s.held ? ` (${s.held} held)` : ''}` : ''].filter(Boolean).join('\n');
    return { on: s.on, text, tip, alert: closed && s.blocked > 0 || lost };
}
