import { decodeXEX1 } from "../xex1.mjs";
import { sessionOf } from "../expose-session.mjs";
import { t, langOf } from "../step-i18n.mjs";
// Overlay plet UI half (xi.overlay/1): app layer depends on the plet, never the reverse.
import { overlayFromFrame, groupFor } from "../../../toolbox/pluginlets/overlay/ui/lib/overlay.mjs";
import "../../../toolbox/pluginlets/overlay/ui/widgets/xi-overlay-layer.mjs";

// Decode once per socket. Expose counts independent owners sharing a channel.
const viewers = new WeakMap();
let nextOwner = 0;
function watch(client, card) {
  let group = viewers.get(client);
  if (!group) {
    const cards = new Set();
    const off = client.onBinary(data => {
      const bytes = new Uint8Array(data);
      // Native live-view may send a bare JPEG without a channel envelope.
      if (bytes[0] === 255 && bytes[1] === 216) {
        const raw = [...cards].filter(c => c.binding.liveView === true && c instanceof ImageCard);
        if (new Set(raw.map(c => c.binding.channel)).size === 1)
          for (const c of raw) c.show({ values: {}, images: [{ key: c.binding.key, jpeg: bytes }] });
        return;
      }
      const frame = decodeXEX1(bytes);
      if (!frame?.channel) return;
      if (frame.v === 1) {
        try { frame.values = JSON.parse(frame.json); } catch { return; }
      }
      if (!frame.values) return;
      for (const c of cards) if (frame.channel === c.binding.channel) c.show(frame);
    });
    group = { cards, off };
    viewers.set(client, group);
  }
  group.cards.add(card);
  const exchange = command => client.exchange(card.binding.sink || "expose", {
    command, channels: [card.binding.channel], owner: card.owner, session: sessionOf(client)
  });
  const subscribe = () => exchange("subscribe").catch(() => {
    if (group.cards.has(card)) card.message("hmi.pill.noSource");
  });
  const open = client.onOpen(subscribe);
  const close = client.onClose(() => card.message("hmi.pill.staleWaiting"));
  if (client.ws?.readyState === 1) subscribe();
  return () => {
    open(); close();
    group.cards.delete(card);
    if (!group.cards.size) { group.off(); viewers.delete(client); }
    if (client.ws?.readyState === 1) exchange("unsubscribe").catch(() => {});
  };
}

function node(tag, text) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  return el;
}

class ChannelCard extends HTMLElement {
  owner = "hmi-" + (++nextOwner);
  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.locale = langOf(this.config?.lang || this.lang || navigator.language);
      const title = node("header", this.config?.title || this.binding?.key || this.binding?.channel);
      if (this.binding?.instance) title.append(node("small", this.binding.instance));
      this.body = node("div");
      this.body.className = "body";
      this.shadowRoot.append(node("style", styles), title, this.body);
    }
    this.start();
  }
  disconnectedCallback() { this.stop?.(); this.stop = null; this.revision++; }
  set client(client) {
    if (this._client === client) return;
    this.stop?.(); this.stop = null;
    this._client = client;
    if (this.isConnected) this.start();
  }
  get client() { return this._client; }
  start() {
    this.message("hmi.pill.waiting");
    if (this.client && this.binding?.channel) this.stop = watch(this.client, this);
  }
  feed() {} // Only channel frames change these cards.
  revision = 0;
  message(key) { this.revision++; this.body.replaceChildren(node("span", t(this.locale, key))); }
  show(frame) {
    const rev = ++this.revision;
    const { $origin, run_id } = frame.values;
    const id = run_id ?? (this.binding.seqIsRunId ? frame.seq : undefined);
    if ($origin !== undefined && $origin !== "live" && id != null)
      this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: true, detail: id }));
    this.render(frame, rev).catch(() => { if (rev === this.revision) this.message("card.error"); });
  }
}

const styles = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border-radius:6px;
    border:1px solid var(--xi-border,#444); font:14px/1.4 system-ui,sans-serif; }
  header, th { color:var(--xi-muted,#aaa); font-size:11px; text-transform:uppercase;
    letter-spacing:.04em; font-weight:500; }
  header { display:flex; justify-content:space-between; padding:4px 8px; gap:8px;
    border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  small { text-transform:none; font-size:12px }
  .body { display:grid; flex:1; min-height:0; overflow:auto; padding:10px;
    align-items:safe center; justify-items:safe center; font-variant-numeric:tabular-nums; }
  strong { display:block; font-size:clamp(24px,4vw,52px); overflow-wrap:anywhere; }
  section { text-align:center; }
  b { font-size:13px; }
  [data-state=OK] { color:var(--xi-ok,#3ad17a) }
  [data-state=NG] { color:var(--xi-ng,#ff6868) }
  table { width:100%; border-collapse:collapse; align-self:start; }
  td,th { padding:6px; text-align:left; border-bottom:1px solid var(--xi-border,#444); }
  canvas { display:block; width:100%; height:100%; min-height:0; min-width:0; object-fit:contain; }
  :host(xi-card-image) .body { grid-template: minmax(0,1fr) / minmax(0,1fr); }
`;

export function measurement(input) {
  const { value, unit, min, max } = input && typeof input === "object" ? input : { value: input };
  if (!Number.isFinite(value) && typeof value !== "string") return null;
  const low = Number.isFinite(min), high = Number.isFinite(max);
  const bounded = Number.isFinite(value) && (low || high);
  return {
    text: String(value) + (typeof unit === "string" && unit ? " " + unit : ""),
    limits: bounded ? (low && high ? min + " – " + max : low ? "≥ " + min : "≤ " + max) : "",
    state: !bounded ? "" : (low && value < min || high && value > max) ? "NG" : "OK"
  };
}

function read(values, key) {
  const data = values.report?.data;
  return key ? (data && Object.hasOwn(data, key) ? data[key] : values[key]) : data;
}

export class ValueCard extends ChannelCard {
  async render({ values }) {
    const m = measurement(read(values, this.binding.key || "value"));
    if (!m) return this.message("card.empty");
    const box = node("section");
    box.dataset.state = m.state;
    box.append(node("strong", m.text));
    if (m.state) box.append(node("b", m.state + " · " + m.limits));
    this.body.replaceChildren(box);
  }
}

export class TableCard extends ChannelCard {
  async render({ values }) {
    const data = read(values, this.binding.key);
    if (!data || typeof data !== "object" || ArrayBuffer.isView(data)) return this.message("card.empty");
    const table = node("table");
    const head = table.createTHead().insertRow();
    for (const key of ["measure", "value", "limits", "status"]) head.append(node("th", t(this.locale, "card." + key)));
    const body = table.createTBody();
    for (const [name, input] of Object.entries(data)) {
      const m = measurement(input);
      if (!m) continue;
      const row = body.insertRow();
      row.append(node("td", input?.name ?? name), node("td", m.text), node("td", m.limits || "—"));
      const status = node("td", m.state || "—");
      status.dataset.state = m.state;
      row.append(status);
    }
    if (!body.rows.length) return this.message("card.empty");
    this.body.replaceChildren(table);
  }
}

// Keep the canvas at delivered resolution. Position the raster in the original
// coordinate space without allocating a full sensor-sized backing store.
export function projection({ w, h, crop, scale }, width, height) {
  const factor = scale > 0 ? scale : 1;
  const x = crop?.x ?? 0, y = crop?.y ?? 0;
  const cw = crop?.w ?? width / factor, ch = crop?.h ?? height / factor;
  return { x, y, cw, ch, w: w || x + cw, h: h || y + ch };
}

// Box aspect for an image-less frame before any image was seen (4:3).
const NO_IMAGE_BOX = Object.freeze({ w: 4, h: 3 });

export class ImageCard extends ChannelCard {
  async render(frameIn, rev) {
    const { images = [], values } = frameIn;
    const ov = this.config?.overlay === false ? null : overlayFromFrame(frameIn);
    const key = this.binding.key;
    const im = key ? images.find(i => i.key === key)
      : images.find(i => i.key === (values.$key || "img") && i.preview)
        || images.find(i => i.key === "image" && i.preview)
        || images.find(i => i.key === "frame")
        || images.find(i => i.key === (values.$key || "img")) || images[0];
    const jpeg = im?.preview?.data ?? im?.jpeg ?? values[key || "frame"];
    const canvas = node("canvas");
    let noImage = false;
    canvas.setAttribute("aria-label", this.config?.title || this.binding.channel);
    const ctx = canvas.getContext("2d");
    if (jpeg instanceof Uint8Array) {
      const bitmap = await createImageBitmap(new Blob([jpeg], { type: "image/jpeg" }));
      try {
        if (rev !== this.revision) return;
        canvas.width = bitmap.width; canvas.height = bitmap.height;
        ctx.drawImage(bitmap, 0, 0);
      } finally { bitmap.close(); }
    } else if (im?.pixels && im.dt === "u8" && [1,3,4].includes(im.c)) {
      const { w, h, c, pixels } = im;
      if (pixels.length !== w * h * c) return this.message("card.error");
      canvas.width = w; canvas.height = h;
      const img = ctx.createImageData(w, h);
      for (let i = 0, p = 0; i < pixels.length; i += c, p += 4) {
        img.data[p] = pixels[i];
        img.data[p+1] = pixels[i + (c === 1 ? 0 : 1)];
        img.data[p+2] = pixels[i + (c === 1 ? 0 : 2)];
        img.data[p+3] = c === 4 ? pixels[i+3] : 255;
      }
      ctx.putImageData(img, 0, 0);
    } else if (ov?.meta.reason) {
      // A failed run sent no image (LiveView::publish_values): an empty box with
      // the overlay's reason line, in the last image's shape so the card does
      // not jump. No previous pixels are implied.
      const g = groupFor(ov, key);
      const box = values.w ? values : this.lastBox || g || NO_IMAGE_BOX;
      canvas.width = box.w; canvas.height = box.h;
      noImage = true;
    } else return this.message("card.empty");
    const { x, y, cw, ch, w, h } = projection(noImage ? {} : values, canvas.width, canvas.height);
    if (!noImage) this.lastBox = { w, h };
    const box = node("div");
    box.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const frame = node("div");
    frame.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${w}/${h};width:min(100cqw,${100*w/h}cqh);overflow:hidden`;
    canvas.style.cssText = `position:absolute;left:${100*x/w}%;top:${100*y/h}%;width:${100*cw/w}%;height:${100*ch/h}%;object-fit:fill`;
    if (noImage) {
      frame.dataset.noImage = "";
      frame.style.background = "var(--xi-card-noimage-bg, color-mix(in srgb, var(--xi-fg, #1f2937) 10%, transparent))";
    }
    frame.append(canvas); box.append(frame);
    const layer = this.overlayLayer(ov, im?.key ?? key ?? "frame");
    if (layer) frame.append(layer);
    // The legend sits in the card chrome above the image, never over prims.
    const col = node("div");
    col.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:0";
    if (layer && this.overlayLegend) col.append(this.overlayLegend);
    col.append(box);
    this.body.replaceChildren(col);
  }

  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  // A failed run sends no shapes but a meta.reason line: mount for that too.
  overlayLayer(ov, target) {
    const cfg = this.config?.overlay;
    if (cfg === false) return null;
    const group = ov && groupFor(ov, target);
    if (!group && !ov?.meta.reason) return null;
    let el = this.overlayEl;
    if (!el) {
      el = this.overlayEl = document.createElement("xi-overlay-layer");
      if (cfg?.legend) {
        this.overlayLegend = document.createElement("xi-overlay-legend");
        this.overlayLegend.layer = el;
      }
      if (cfg?.interactive) el.setAttribute("interactive", "");
      if (cfg?.options) el.options = cfg.options;
    }
    el.target = group ? group.target : target;
    el.overlay = ov;
    return el;
  }
}
