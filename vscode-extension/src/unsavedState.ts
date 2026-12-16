// Live values that are not saved, and the ones a restart has lost (get_unsaved, unsaved_changed;
// docs/reference/ws-protocol.md). Pure: no vscode import, so it is unit tested.

export interface Change { key: string; before?: unknown; after?: unknown }
export interface UnsavedItem { target: string; name: string; kind: string; where: string; changes: Change[]; more: number }
export interface UnsavedState { count: number; saveCommand: string; items: UnsavedItem[]; lost: UnsavedItem[] }

const text = (v: unknown): string => typeof v === 'string' ? v : '';

function items(list: unknown, before: string, after: string): UnsavedItem[] {
    if (!Array.isArray(list)) return [];
    return list.filter((i) => i && typeof i === 'object' && typeof i.name === 'string').map((i: any) => ({
        target: text(i.target), name: i.name, kind: text(i.kind), where: text(i.where), more: typeof i.more === 'number' ? i.more : 0,
        changes: (Array.isArray(i.changes) ? i.changes : []).map((c: any) => ({ key: text(c?.key), before: c?.[before], after: c?.[after] })),
    }));
}

/** `data` of get_unsaved or unsaved_changed. Undefined: an older backend, or junk. */
export function parseUnsaved(data: unknown): UnsavedState | undefined {
    const d = data as any;
    if (!d || typeof d !== 'object' || typeof d.count !== 'number') return undefined;
    return { count: d.count, saveCommand: d.save_command === 'commit_working_copy' ? d.save_command : 'save_project',
        items: items(d.items, 'saved', 'live'), lost: items(d.lost_values, 'was', 'now') };
}

const value = (v: any): string => v === undefined ? '(none)' : v && typeof v === 'object' && '$bytes' in v ? '(long value)' : JSON.stringify(v);

/** "cam0: exposure 800 -> 1200, gain (none) -> 2 and 3 more" */
export function itemLine(i: UnsavedItem): string {
    const c = i.changes.map((x) => `${i.kind === 'param' && x.key === 'value' ? '' : x.key + ' '}${value(x.before)} -> ${value(x.after)}`).join(', ');
    return `${i.name}: ${c || 'changed'}${i.more ? ` and ${i.more} more` : ''}`;
}

export function listText(list: UnsavedItem[], total = list.length, max = 20): string {
    const lines = list.slice(0, max).map(itemLine);
    if (total > lines.length) lines.push(`and ${total - lines.length} more`);
    return lines.join('\n');
}

/** The status bar item. Undefined: none, everything is saved. */
export function unsavedStatus(s: UnsavedState | undefined): { text: string; tooltip: string } | undefined {
    if (!s || !s.count) return undefined;
    const memory = s.items.some((i) => i.where === 'memory') || s.count > s.items.length;
    return { text: `$(circle-filled) ${s.count} unsaved`,
        tooltip: (memory ? 'Live values that are not saved. A restart of the backend loses them.'
                         : 'Saved in the working copy, not in the project yet.') + '\n' + listText(s.items, s.count) + '\nClick to save.' };
}

/** The lost values that `seen` (targets) does not have yet. */
export function newLost(s: UnsavedState | undefined, seen: ReadonlySet<string>): UnsavedItem[] {
    return (s?.lost ?? []).filter((l) => !seen.has(l.target));
}
