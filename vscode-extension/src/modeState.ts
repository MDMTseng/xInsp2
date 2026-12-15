// Production mode of the connected backend (get_mode, mode_changed; docs/reference/ws-protocol.md).
// Pure: no vscode import, so it is unit tested.

export interface ModeState {
    production: boolean;
    /** An exported bundle: it has no dev mode. */
    locked: boolean;
    /** command -> what to do instead */
    refused: Record<string, string>;
    bundle?: { name: string; id: string; ok: boolean; errors: string[]; tuned: string[] };
    license?: { state: string; detail: string; trouble: string };
}

export const DEV: ModeState = { production: false, locked: false, refused: {} };

const strings = (v: unknown): string[] => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
const text = (v: unknown): string => typeof v === 'string' ? v : '';

/** `data` of a get_mode reply. A backend without the command is a dev backend. */
export function parseMode(data: unknown): ModeState {
    const d = data as any;
    if (!d || typeof d !== 'object' || d.mode !== 'production') return DEV;
    const refused: Record<string, string> = {};
    for (const [k, v] of Object.entries(d.refused ?? {})) if (typeof v === 'string') refused[k] = v;
    return {
        production: true, locked: d.locked === true, refused,
        ...(d.bundle && typeof d.bundle === 'object' ? { bundle: { name: text(d.bundle.name), id: text(d.bundle.id),
            ok: d.bundle.ok !== false, errors: strings(d.bundle.errors), tuned: strings(d.bundle.tuned) } } : {}),
        ...(d.license && typeof d.license === 'object' ? { license: { state: text(d.license.state), detail: text(d.license.detail),
            trouble: text(d.license.trouble) } } : {}),
    };
}

/** The status bar item. Undefined: none (dev mode is the normal case here). */
export function modeStatus(m: ModeState): { text: string; tooltip: string; alert: boolean } | undefined {
    if (!m.production) return undefined;
    const held = m.license !== undefined && m.license.state !== 'ok';
    const lines = [m.locked ? 'This backend runs an exported bundle. The program can only be changed with a new bundle.'
                            : 'Compiling, building and changing the set of plugins or instances are refused. Click to go back to dev mode.',
                   'Values, defs, assets, switches and rollback work as always.'];
    if (m.bundle) lines.push(`Bundle: ${m.bundle.name} ${m.bundle.id.slice(0, 12)}`);
    if (m.bundle && !m.bundle.ok) lines.push('It is not what was exported: ' + m.bundle.errors.slice(0, 5).join('; '));
    if (m.bundle?.tuned.length) lines.push(`Tuned since the export: ${m.bundle.tuned.slice(0, 8).join(', ')}`);
    if (m.license) lines.push(`Licence: ${m.license.state}${m.license.detail ? ' (' + m.license.detail + ')' : ''}`
        + (m.license.trouble ? `; the last check gave no answer: ${m.license.trouble}` : ''));
    const alert = held || m.bundle?.ok === false;
    return { text: alert ? `$(error) Production: ${held ? 'no licence' : 'damaged bundle'}` : '$(lock) Production', tooltip: lines.join('\n'), alert };
}

/** Why a command the extension would send by itself is not sent; "" = send it. */
export function skipReason(m: ModeState, cmd: string): string {
    return m.production && cmd in m.refused ? `production mode: ${m.refused[cmd]}` : '';
}
