// settings: the settings of one instance, drawn by its plugin's plets (a package's
// own UI or the bundled ones), else by the automatic panel. bind: { instance }.
// The dashboard host may set `readOnly` (this page does not control the backend, so the
// controls are shown but inert) and `pletSource` (plet-source.mjs; default: the packages of
// the backend). It is drawn again when an `instances` message finds another plugin, plet or
// package content than what is shown.
import { mountInstancePanel } from "../auto-panel.mjs";
import { backendPletSource } from "../plet-source.mjs";
import { t, langOf } from "../step-i18n.mjs";

const CSS = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box; overflow:hidden;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border:1px solid var(--xi-border,#444);
    border-radius:6px; font:14px/1.4 system-ui,sans-serif; }
  header { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
    color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  main { flex:1; min-height:0; overflow:auto; padding:12px; }
  p { margin:0 0 10px; color:var(--xi-muted,#aaa); } p:empty { display:none; }
  [inert] { opacity:.6; }
`;

export class SettingsCard extends HTMLElement {
  pletSource = null;
  #client = null; #readOnly = false; #instances = []; #revision = 0; #timer = 0;
  #panel = null; #shown = ""; #stop = null;

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style><header></header><main><p role="status"></p><div></div></main>`;
      root.querySelector("header").textContent = this.config?.title || this.binding?.instance || "";
      this.status = root.querySelector("p");
      this.body = root.querySelector("div");
    }
    this.#start();
  }
  disconnectedCallback() { this.#clear(); }
  feed() {}   // not fed by run events
  get client() { return this.#client; }
  set client(c) { if (c !== this.#client) { this.#client = c; if (this.isConnected) this.#start(); } }
  get readOnly() { return this.#readOnly; }
  set readOnly(v) {
    if (this.#readOnly === !!v) return;
    this.#readOnly = !!v;
    if (this.#panel) this.#showSeat();
  }

  #t(key, args) { return t(langOf(this.config?.lang || this.getAttribute("lang") || navigator.language), key, args); }
  #showSeat() { this.body.inert = this.#readOnly; this.status.textContent = this.#readOnly ? this.#t("card.readOnly") : ""; }
  #unmount() {
    this.#shown = "";
    this.#panel?.destroy(); this.#panel = null;
    this.body?.replaceChildren();
  }
  #clear() {
    this.#revision++;
    clearTimeout(this.#timer);
    this.#stop?.(); this.#stop = null;
    this.#unmount();
  }
  #start() {
    this.#clear();
    this.status.textContent = this.#t("hmi.pill.connecting");
    const client = this.#client, rev = this.#revision;
    if (!client) return;
    this.#stop = client.onInstances((m) => {
      this.#instances = m.instances ?? [];
      clearTimeout(this.#timer);   // several clients may ask for the list at once
      this.#timer = setTimeout(() => void this.#show(client), this.#shown ? 300 : 0);
    });
    client.listInstances().catch((e) => { if (rev === this.#revision) this.status.textContent = String(e?.message ?? e); });
  }
  async #show(client) {
    const rev = ++this.#revision, name = this.binding?.instance;
    try {
      const { data: plugins, packages } = await client.reply("list_plugins");
      const found = this.#instances.find((i) => i.name === name);
      const pluginlets = plugins.find((p) => p.name === found?.plugin)?.pluginlets ?? [];
      const source = this.pletSource ?? backendPletSource(client, packages);
      const plets = pluginlets.length ? (await source.list()).filter((p) => pluginlets.includes(p.name)) : [];
      const shown = JSON.stringify([found?.plugin, pluginlets, plets]);
      if (rev !== this.#revision || shown === this.#shown) return;
      this.#unmount();
      if (found) {
        const el = document.createElement("div");
        this.body.replaceChildren(el);
        const panel = await mountInstancePanel(el, { client, instance: name, pluginlets,
          source: { note: source.note, list: async () => plets, url: (p) => source.url(p) } });
        if (rev !== this.#revision) { panel.destroy(); return; }
        this.#panel = panel;
        this.#showSeat();
      } else this.status.textContent = this.#t("card.noInstance", { name: name ?? "" });
      this.#shown = shown;
    } catch (e) {
      if (rev !== this.#revision) return;
      this.#unmount();
      this.status.textContent = String(e?.message ?? e);
    }
  }
}
