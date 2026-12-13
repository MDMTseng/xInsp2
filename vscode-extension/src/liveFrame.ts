import type { decodeXEX1 } from '../../ui-components/src/xex1.mjs';

// Keep the values (including overlay entries) and preview from one WS message.
// A values-only update must never borrow a previous frame's pixels.
export function livePanelMessage(frame: NonNullable<ReturnType<typeof decodeXEX1>>) {
    const { values, seq, channel } = frame;
    const key = values.$key || 'img';
    const image = frame.images.find(im => im.key === key && im.preview)
        ?? frame.images.find(im => im.key === 'image' && im.preview);
    const preview = image?.preview;
    if (!image || preview?.enc !== 'jpeg') return { type: 'live_values', channel, seq, values };

    // Plain ui_egress previews can omit the live-view projection.
    const { w = preview.w, h = preview.h, crop = { x: 0, y: 0, w, h },
        scale = preview.w / Number(w), ...extras } = values;
    return { type: 'live_frame', channel, seq, key: image.key, projection: { w, h, crop, scale },
        values: extras, jpeg: Buffer.from(preview.data).toString('base64') };
}
