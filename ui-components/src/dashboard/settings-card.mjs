// settings: the settings of one instance, drawn by its plugin's plets (a package's
// own UI or the bundled ones), else by the automatic panel. bind: { instance }.
// The dashboard host may set `pletSource` (plet-source.mjs) and `readOnly` (this page
// does not control the backend, so the controls are shown but inert).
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
  pletSource = backendPletSource();
  #client = null; #readOnly = false; #revision = 0; #panel = null; #stop = null;

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style><header></header><main><p role="status"></p><div></div></main>`;
      root.querySelector("header").textContent = this.config?.title || this.binding?.instance || "";
      this.status = root.querySelector("p");
      this.body = root.querySelector("div");
    }
    void this.#start();
  }
  disconnectedCallback() { this.#clear(); }
  feed() {}   // not fed by run events
  get client() { return this.#client; }
  set client(c) { if (c !== this.#client) { this.#client = c; if (this.isConnected) void this.#start(); } }
  get readOnly() { return this.#readOnly; }
  set readOnly(v) {
    if (this.#readOnly === !!v) return;
    this.#readOnly = !!v;
    if (this.#panel) this.#showSeat();
  }

  #t(key, args) { return t(langOf(this.config?.lang || this.getAttribute("lang") || navigator.language), key, args); }
  #showSeat() { this.body.inert = this.#readOnly; this.status.textContent = this.#readOnly ? this.#t("card.readOnly") : ""; }
  #clear() {
    this.#revision++;
    this.#stop?.(); this.#stop = null;
    this.#panel?.destroy(); this.#panel = null;
    this.body?.replaceChildren();
  }
  async #start() {
    this.#clear();
    const rev = this.#revision, client = this.#client, name = this.binding?.instance;
    this.status.textContent = this.#t("hmi.pill.connecting");
    if (!client) return;
    try {
      const instances = new Promise((res) => { this.#stop = client.onInstances((m) => res(m.instances ?? [])); });
      const [plugins] = await Promise.all([client.cmd("list_plugins"), client.listInstances()]);
      const found = (await instances).find((i) => i.name === name);
      if (rev !== this.#revision) return;
      if (!found) { this.status.textContent = this.#t("card.noInstance", { name: name ?? "" }); return; }
      const pluginlets = plugins.find((p) => p.name === found.plugin)?.pluginlets ?? [];
      const el = document.createElement("div");
      this.body.replaceChildren(el);
      const panel = await mountInstancePanel(el, { client, instance: name, pluginlets, source: this.pletSource });
      if (rev !== this.#revision) { panel.destroy(); return; }
      this.#panel = panel;
      this.#showSeat();
    } catch (e) {
      if (rev === this.#revision) this.status.textContent = String(e?.message ?? e);
    }
  }
}
