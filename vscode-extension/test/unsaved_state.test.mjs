// Live values that are not saved, in the extension (src/unsavedState.ts): parsing, the status
// bar text, and what is told once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { itemLine, listText, newLost, parseUnsaved, unsavedStatus } from '../src/unsavedState.ts';

const item = (name, changes, more = {}) => ({ target: name, kind: 'instance', name, where: 'memory', changes, ...more });

test('an older backend, junk, nothing unsaved: no status', () => {
    for (const d of [undefined, null, 'x', {}, { items: [] }]) assert.equal(parseUnsaved(d), undefined);
    assert.equal(unsavedStatus(undefined), undefined);
    assert.equal(unsavedStatus(parseUnsaved({ count: 0, items: [], lost_values: [] })), undefined);
});

test('old and new value per key, params without the key, long and missing values', () => {
    const s = parseUnsaved({ count: 60, save_command: 'commit_working_copy', items: [
        item('cam', [{ key: 'gain', live: 2 }, { key: 'tpl', saved: { $bytes: 900 }, live: 'a' }], { more: 3 }),
        item('thr', [{ key: 'value', saved: 5, live: 7 }], { kind: 'param', target: '$param:thr' }), item('x', []), null, {}] });
    assert.equal(s.saveCommand, 'commit_working_copy');
    assert.deepEqual(s.items.map(itemLine), ['cam: gain (none) -> 2, tpl (long value) -> "a" and 3 more', 'thr: 5 -> 7', 'x: changed']);
    const v = unsavedStatus(s);
    assert.equal(v.text, '$(circle-filled) 60 unsaved');
    assert.match(v.tooltip, /A restart of the backend loses them[\s\S]*and 57 more/);
    assert.equal(listText(s.items, 3, 1), 'cam: gain (none) -> 2, tpl (long value) -> "a" and 3 more\nand 2 more');
});

test('only in the working copy', () => {
    assert.match(unsavedStatus(parseUnsaved({ count: 1, items: [item('a', [], { where: 'working_copy' })] })).tooltip, /not in the project yet/);
});

test('a save command that is not known is not sent', () => {
    assert.equal(parseUnsaved({ count: 1, save_command: 'shutdown', items: [] }).saveCommand, 'save_project');
});

test('a lost value is told once', () => {
    const s = parseUnsaved({ count: 0, items: [], lost_values: [item('a', [{ key: 'hi', was: 21, now: 9 }])] });
    assert.deepEqual(newLost(s, new Set()).map(itemLine), ['a: hi 21 -> 9']);
    assert.deepEqual(newLost(s, new Set(['a'])), []);
});
