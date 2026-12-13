import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeXEX1 } from '../../ui-components/src/xex1.mjs';
import { livePanelMessage } from '../src/liveFrame.ts';

test('ui_egress keeps values and overlay with the JPEG even without live-view fields', () => {
    const frame = decodeXEX1(readFileSync(new URL('../../ui-components/test/fixtures/ui-egress.xex1', import.meta.url)));
    const msg = livePanelMessage(frame);
    assert.equal(msg.type, 'live_frame');
    assert.equal(msg.seq, 5001);
    assert.equal(msg.key, 'img');
    assert.equal(msg.values.score, 43);
    assert.equal(msg.values['plet/xi.overlay/draw'][0].target, msg.key);
    assert.equal(msg.projection.crop.w, 320);
    assert.equal(msg.projection.scale, 1);
    assert.match(msg.jpeg, /^\/9j\//);
    const crop = { x: 40, y: 10, w: 640, h: 480 };
    const keyed = livePanelMessage({ ...frame, images: [{ ...frame.images[0], key: 'roi' }],
        values: { $key: 'roi', crop, w: 800, h: 600, scale: 0.5, score: 45 } });
    assert.equal(keyed.key, 'roi');
    assert.deepEqual(keyed.projection, { crop, w: 800, h: 600, scale: 0.5 });
    assert.equal(keyed.values.score, 45);
    const update = livePanelMessage({ ...frame, seq: 5002, images: [], values: { score: 44 } });
    assert.deepEqual(update, { type: 'live_values', channel: 'ui/x', seq: 5002, values: { score: 44 } });
});
