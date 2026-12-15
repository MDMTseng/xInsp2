// Instance settings + history page (webview side). Draws the PanelState posted by
// src/instanceConfigPanel.ts; keeps only what the user is doing: the chosen layer,
// unsaved edits, the opened history entry.
import { parseValue, sameJson, settingRows, valueKind, valueText } from '../../src/instanceConfig.ts';
import { formatTime } from '../../src/coreState.ts';

const vscode = acquireVsCodeApi();
const app = document.getElementById('app');
const live = document.getElementById('live');

let S = null;                 // PanelState
let layer = 'project';
const edits = new Map();      // row id -> text (of the chosen layer)
let openGen = 0;
let diff = null;              // {gen, rows} | {gen, error}
let notice = null;            // {ok, text}
let busy = false;

const LONG = 2000;            // longer values (embedded images) are shown shortened, read-only

// h('tag.class', {attr, onEvent}, ...children)
function h(spec, props = {}, ...kids) {
    const [tag, ...cls] = spec.split('.');
    const el = document.createElement(tag);
    if (cls.length) el.className = cls.join(' ');
    for (const [k, v] of Object.entries(props)) {
        if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
        else if (v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false && k !== ''));
    return el;
}
const post = (m) => vscode.postMessage(m);
const write = (m) => { if (busy) return; busy = true; notice = null; render(); post(m); };
const shown = (v) => {
    if (v === undefined) return '(not set)';
    const t = valueText(v);
    return t === '' ? '(empty)' : t.length > 200 ? `${t.slice(0, 200)}… (${t.length} characters)` : t;
};
const canWrite = () => S.connected && !S.readOnly && !S.error;

const layerValue = (r) => (layer === 'machine' ? r.effective : r.project);
const rowKind = (r) => valueKind(layerValue(r) ?? r.project ?? r.effective);

/** The pending changes, or the first input that does not parse. */
function pending(rows) {
    const changes = [];
    let bad = null;
    for (const r of rows) {
        if (!edits.has(r.id)) continue;
        try {
            const value = parseValue(rowKind(r), edits.get(r.id));
            if (layerValue(r) === undefined || !sameJson(value, layerValue(r))) changes.push({ path: r.path, value });
        } catch (e) { bad ??= { id: r.id, text: e.message }; }
    }
    return { changes, bad };
}

function control(r) {
    const value = layerValue(r);
    const kind = rowKind(r);
    const text = edits.get(r.id) ?? valueText(value);
    const common = { 'aria-label': r.label, 'data-id': r.id };
    if (!canWrite() || valueText(value).length > LONG || (r.machineOnly && layer === 'project')) return h('span.value', {}, shown(value));
    const edit = (t) => { edits.set(r.id, t); notice = null; updateActions(); };
    if (kind === 'boolean') {
        const unset = value === undefined && !edits.has(r.id);
        return h('select', { ...common, onChange: (e) => edit(e.target.value) },
            unset ? h('option', { value: '', selected: true }, '(not set)') : null,
            ['true', 'false'].map((o) => h('option', { value: o, selected: o === text }, o)));
    }
    if (kind === 'json') {
        return h('textarea', { ...common, rows: Math.min(6, Math.max(1, Math.ceil(text.length / 48))), spellcheck: 'false',
            value: text, onInput: (e) => edit(e.target.value) });
    }
    return h('input', { ...common, type: 'text', inputmode: kind === 'number' ? 'decimal' : undefined, spellcheck: 'false',
        placeholder: value === undefined ? '(not set)' : undefined, value: text, onInput: (e) => edit(e.target.value) });
}

function settingRow(r) {
    const collision = S.warnings.some((w) => w.kind === 'collision' && w.key === r.label);
    let note = null;
    if (r.overridden) {
        const other = layer === 'machine' ? `Project value: ${shown(r.project)}`
            : r.machine === null ? 'Removed on this machine' : `This machine uses: ${shown(r.effective)}`;
        note = h('div.note', {},
            h('span.tag', {}, 'Machine override'), h('span.other', {}, other),
            canWrite() && r.clearKey !== undefined
                ? h('button.link', { 'aria-label': `Clear the machine override of ${r.label}`, disabled: busy,
                    onClick: () => write({ type: 'clear', keys: [r.clearKey] }) }, 'Clear') : null,
            r.machine !== null && !sameJson(r.machine, r.effective)
                ? h('div.warn', {}, `The override value ${shown(r.machine)} is not live now. It applies again when the settings are saved or the project opens.`) : null,
            collision ? h('div.warn', {}, 'The project value changed after this override was written.') : null);
    }
    if (r.machineOnly && !r.overridden)
        note = h('div.note', {}, h('span.tag', {}, 'This machine only'),
            h('span.other', {}, layer === 'project' ? 'Not stored in the project. Choose “This machine” to change it.' : 'Not set on this machine'));
    return h(r.overridden ? 'div.row.overridden' : 'div.row', {}, h('div.key', {}, r.label), h('div.val', {}, control(r), note));
}

function settings() {
    const rows = settingRows(S.layers);
    const overrides = rows.filter((r) => r.overridden).length;
    const head = S.history.rows.find((r) => r.current);
    const unsaved = head && !head.persisted && head.layer !== 'machine' && !S.script;
    const box = h('section', {}, h('h2', {}, 'Settings'));
    if (S.error) { box.append(h('p.empty', {}, `The settings could not be read: ${S.error}`)); return box; }
    if (!rows.length) { box.append(h('p.empty', {}, 'This instance has no settings.')); return box; }
    if (S.machineLayer) {
        const choice = (id, label, hint) => h('label', {},
            h('input', { type: 'radio', name: 'layer', checked: layer === id, onChange: () => {
                layer = id; edits.clear(); notice = null; render();
                document.querySelector('input[name=layer]:checked')?.focus();
            } }), h('span', {}, h('b', {}, label), h('span.hint', {}, hint)));
        box.append(h('fieldset.layers', {}, h('legend', {}, canWrite() ? 'Show and edit the values of' : 'Show the values of'),
            choice('project', 'Project', 'Stored in the project, the same on every machine'),
            choice('machine', 'This machine', 'Stored outside the project; wins over the project value')));
    } else if (S.machineNote) box.append(h('p.hint', {}, S.machineNote));
    box.append(h('div.rows', {}, rows.map(settingRow)));
    if (canWrite()) {
        box.append(h('div.actions', {},
            h('button', { id: 'save', onClick: () => {
                const p = pending(settingRows(S.layers));
                if (!p.bad && p.changes.length) write({ type: 'save', layer, changes: p.changes });
            } }, layer === 'machine' ? 'Save for This Machine' : 'Save to Project'),
            h('button.secondary', { id: 'discard', onClick: () => { edits.clear(); notice = null; render(); } }, 'Discard'),
            unsaved ? h('button.secondary', { disabled: busy, title: 'The live settings are not in the project on disk yet',
                onClick: () => write({ type: 'persist' }) }, 'Write to Disk') : null,
            overrides ? h('button.secondary', { disabled: busy, onClick: () => write({ type: 'clear' }) },
                `Clear All Machine Overrides (${overrides})`) : null),
            h('div.problem', { id: 'problem', role: 'alert' }));
    }
    return box;
}

/** Button state and the parse error follow typing without redrawing the inputs. */
function updateActions() {
    const save = document.getElementById('save');
    if (!save) return;
    const { changes, bad } = pending(settingRows(S.layers));
    save.disabled = busy || !!bad || !changes.length;
    document.getElementById('discard').disabled = busy || !edits.size;
    for (const el of document.querySelectorAll('[data-id]')) el.toggleAttribute('aria-invalid', el.dataset.id === bad?.id);
    document.getElementById('problem').textContent = bad ? `${JSON.parse(bad.id).join('.')}: ${bad.text}` : '';
    if (!notice) document.getElementById('notice')?.remove();
}

function historyDetail(r) {
    const box = h('div.detail', {});
    if (!r.hash) { box.append(h('p.hint', {}, r.blocked)); return box; }
    if (diff?.gen !== r.gen) box.append(h('p.hint', {}, 'Loading…'));
    else if (diff.error) box.append(h('p.hint', {}, diff.error));
    else if (!diff.rows.length) box.append(h('p.hint', {}, r.blocked || 'No difference from the current settings.'));
    else {
        box.append(h('table', {},
            h('thead', {}, h('tr', {}, h('th', {}, 'Setting'), h('th', {}, `Generation ${r.gen}`), h('th', {}, 'Now'))),
            h('tbody', {}, diff.rows.map((d) => h('tr', {}, h('td', {}, d.label), h('td', {}, shown(d.then)), h('td', {}, shown(d.now)))))));
        if (r.blocked) box.append(h('p.hint', {}, r.blocked));
    }
    if (!r.blocked && canWrite())
        box.append(h('button', { disabled: busy, onClick: () => write({ type: 'rollback', gen: r.gen }) }, `Roll Back to Generation ${r.gen}`));
    return box;
}

function toggleGen(gen) {
    openGen = openGen === gen ? 0 : gen;
    diff = null;
    if (openGen) post({ type: 'diff', gen });
    render();
    document.querySelector(`button[data-gen="${gen}"]`)?.focus();
}

function history() {
    const H = S.history;
    if (H.state === 'unsupported') return null;
    const box = h('section', {}, h('h2', {}, 'History'));
    if (H.state === 'readonly') box.append(h('p.empty', {}, 'Only the client in control can read the history.'));
    else if (H.state === 'error') box.append(h('p.empty', {}, `The history could not be read: ${H.error}`));
    else if (!H.rows.length) box.append(h('p.empty', {}, 'No changes recorded yet.'));
    else {
        box.append(h('ul.history', {}, H.rows.map((r) => h('li', {},
            h('button.entry', { 'aria-expanded': String(openGen === r.gen), 'data-gen': r.gen, onClick: () => toggleGen(r.gen) },
                h('span.gen', {}, `#${r.gen}`), h('span.when', {}, formatTime(r.ts)), h('span.who', {}, r.who),
                h('span.what', {}, r.action),
                h('span.tags', {},
                    r.current ? h('span.tag', {}, 'Current') : null,
                    h('span.tag', {}, r.layer === 'machine' ? 'Machine' : r.layer === 'both' ? 'Project + Machine' : 'Project'),
                    r.persisted || r.layer === 'machine' ? null :   // an override is on disk at once
                         h('span.tag', { title: 'This generation was not written to the project on disk' }, 'Not saved'))),
            openGen === r.gen ? historyDetail(r) : null))));
        if (H.more) box.append(h('button.secondary', { onClick: () => post({ type: 'more' }) }, 'Show Older Changes'));
    }
    return box;
}

function banners() {
    const out = [];
    if (!S.connected) out.push(h('div.banner', {}, 'The backend is not connected. The values below may be out of date.'));
    else if (S.readOnly) {
        out.push(h('div.banner', {}, h('span', {}, 'Read-only: another client controls this backend.'),
            h('button.secondary', { onClick: () => post({ type: 'takeControl' }) }, 'Take Control')));
    }
    const hits = S.warnings.filter((w) => w.kind === 'collision');
    if (hits.length) {
        const many = hits.length > 1;
        out.push(h('div.banner.warning', {},
            h('span', {}, `The project changed ${hits.length} overridden ${many ? 'values' : 'value'} (${hits.map((w) => w.key).join(', ')}). `
                + `This machine still uses its own. Keep ${many ? 'them' : 'it'}, or clear the override to use the project value.`),
            canWrite() ? h('button.secondary', { disabled: busy, onClick: () => write({ type: 'keep' }) },
                many ? 'Keep Machine Values' : 'Keep Machine Value') : null));
    }
    if (S.layers.mismatchPlugin) {
        out.push(h('div.banner.warning', {},
            h('span', {}, `This machine has an override for "${S.name}" written for plugin "${S.layers.mismatchPlugin}". It is not applied to "${S.plugin}".`),
            canWrite() ? h('button.secondary', { disabled: busy, onClick: () => write({ type: 'clear' }) }, 'Delete Override') : null));
    }
    for (const w of S.warnings) {
        if (w.kind === 'other' || w.kind === 'ignored' || (w.kind === 'mismatch' && !S.layers.mismatchPlugin))
            out.push(h('div.banner.warning', {}, w.reason));
    }
    return out;
}

function render() {
    if (!S) return;
    if (!S.machineLayer) layer = 'project';
    const focused = document.activeElement;
    const focus = focused?.dataset?.id;
    const caret = focus && 'selectionStart' in focused ? [focused.selectionStart, focused.selectionEnd] : null;
    const y = scrollY;
    app.replaceChildren(...[
        h('header', {}, h('h1', {}, S.name), h('span.plugin', {}, S.plugin), S.badge ? h('span.state', {}, S.badge) : null,
            h('button.link', { onClick: () => post({ type: 'reload' }), disabled: !S.connected }, 'Reload')),
        ...banners(),
        notice ? h(notice.ok ? 'div.banner' : 'div.banner.failed', { id: 'notice' }, notice.text) : null,
        settings(), history(),
    ].filter(Boolean));
    updateActions();
    if (focus) {
        const el = [...document.querySelectorAll('[data-id]')].find((e) => e.dataset.id === focus);
        el?.focus();
        if (caret && el && 'setSelectionRange' in el) el.setSelectionRange(...caret);
    }
    scrollTo(0, y);
}

addEventListener('message', ({ data: m }) => {
    if (m?.type === 'state') {
        // An opened entry compares with "now": ask again when now moved.
        const head = (s) => s?.history.rows.find((r) => r.current)?.gen;
        const moved = S && head(S) !== head(m.state);
        if (S && S.readOnly !== m.state.readOnly) notice = null;
        S = m.state;
        if (openGen && !S.history.rows.some((r) => r.gen === openGen)) { openGen = 0; diff = null; }
        else if (openGen && moved) post({ type: 'diff', gen: openGen });
    } else if (m?.type === 'diff') { if (m.gen === openGen) diff = m; }
    else if (m?.type === 'notice') {
        notice = m; live.textContent = m.text;
        if (m.saved) edits.clear();
    } else if (m?.type === 'idle') busy = false;
    else return;
    render();
});
post({ type: 'ready' });
