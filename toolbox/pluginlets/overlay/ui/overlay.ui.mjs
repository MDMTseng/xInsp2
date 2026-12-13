// overlay.ui.mjs — UI entry of the `overlay` pluginlet (xi.overlay/1).
//
// The overlay draws OVER an image some host shows (HMI image card, live-view,
// a plugin page). mountOverlayLayer puts one <xi-overlay-layer> into `host`
// (which must be the box that shows the full target image, or pass `view`).
//
//   const ov = mountOverlayLayer(box, { target: "img", legend: true, options: { ngOnly: true } });
//   transport.onFrame((frame) => ov.update(frame));   // decoded XEX1 frame
//   ov.setOptions({ labels: "off" }); ov.describe(); ov.hitTest(cx, cy); ov.destroy();
//
// Called by the generic pluginlet runtime (mountPluginlets: {client, instance})
// it declines (returns null): without a host image there is nothing to draw on.

import { XiOverlayLayer, XiOverlayLegend } from "./widgets/xi-overlay-layer.mjs";

export {
  OVERLAY_KEYS, OVERLAY_VERSION, overlayFromFrame, describe, overlayOps, drawOps, draw,
  hitTest, registerDrawHook, unregisterDrawHook, visiblePrims, strokeFor, screenToImage,
} from "./lib/overlay.mjs";
export { XiOverlayLayer, XiOverlayLegend };

export function mountOverlayLayer(host, opts = {}) {
  const { frame, overlay, target, options, view, legend, interactive } = opts;
  if (!frame && !overlay && !opts.image && (opts.client || opts.instance)) return null;
  const doc = host.ownerDocument || globalThis.document;
  const el = doc.createElement("xi-overlay-layer");
  if (legend) el.setAttribute("legend", "");
  if (interactive) el.setAttribute("interactive", "");
  if (target != null) el.target = target;
  if (options) el.options = options;
  if (view) el.view = view;
  host.appendChild(el);
  if (overlay || frame) el.overlay = overlay || frame;
  return {
    element: el,
    update(f) { el.overlay = f; },
    setOptions(patch) { el.setOptions(patch); },
    describe() { return el.describe(); },
    hitTest(cx, cy) { return el.hitTest(cx, cy); },
    destroy() { el.remove(); },
  };
}
