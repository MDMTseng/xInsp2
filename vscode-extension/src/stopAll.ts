// "Stop All": the plugin conventions' switches ("Switches" in docs/guides/plugin-conventions.md).
// Outputs go off first, so that nothing the line still has in its queues reaches a device;
// then the sources. Free of `vscode` so node can test it.

export interface SwitchInstance { name: string; plugin: string }
export interface SwitchPlugin { name: string; manifest?: { switch?: string } }
export interface StopAllResult {
    outputs: string[];   // confirmed off
    sources: string[];
    failed: { name: string; reason: string }[];   // may still be on
}

const KINDS = [
    { kind: 'output', command: 'disable', state: 'enabled' },
    { kind: 'source', command: 'stop', state: 'streaming' },
] as const;

export async function stopAll(
    instances: SwitchInstance[], plugins: readonly SwitchPlugin[],
    exchange: (name: string, cmd: { command: string }) => Promise<any>,
): Promise<StopAllResult> {
    const kindOf = new Map(plugins.map((p) => [p.name, p.manifest?.switch]));
    const result: StopAllResult = { outputs: [], sources: [], failed: [] };
    for (const { kind, command, state } of KINDS) {
        await Promise.all(instances.filter((i) => kindOf.get(i.plugin) === kind).map(async ({ name }) => {
            try {
                const r = await exchange(name, { command });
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
