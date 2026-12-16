// Event cards use feed(state). Channel cards share the host's XiClient.
import { ValueCard, ImageCard, TableCard } from "./channel-cards.mjs";
import { SettingsCard } from "./settings-card.mjs";
import "../components/xi-step-map.mjs";
import { t, langOf } from "../step-i18n.mjs";

const css = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
  .undelivered { flex:none; max-width:100%; box-sizing:border-box; padding:2px 8px; border-radius:4px; font-weight:600;
                 color:var(--xi-fg,#ddd); border:1px solid var(--xi-warn,#ffb454); border-left-width:5px;
                 overflow:hidden; overflow-wrap:anywhere; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:4; }
  .undelivered[hidden] { display:none; }
`;
function shell(el, title) {
  el.attachShadow({ mode: "open" });
  el.shadowRoot.innerHTML = `<style>${css}</style>
    <div class="hd"></div><div class="body"></div>`;
  el.shadowRoot.querySelector(".hd").textContent = title || "";
  return el.shadowRoot.querySelector(".body");
}
const titleOf = (el, fallback) => (el.config && el.config.title) || fallback;
const locOf = (el) => langOf(el.config?.lang || el.getAttribute("lang") || globalThis.navigator?.language);
// Outputs that did not take a pack of this run. The verdict stands, so it is said beside it.
const undeliveredOf = (r) => (Array.isArray(r?.undelivered) ? r.undelivered : []);

// Interpret a run_result code into a verdict bucket (see docs/roadmap/run-result.md):
// >0 ok-class, 0 NA, -1..-989999 ng-class, <=-990000 framework system-fail.
function classifyResult(code) {
  if (code == null)        return { kind: "none", label: "—",  color: "#bbb"  };
  if (code <= -990000)     return { kind: "sys",  label: "SYS", color: "#c084fc" };
  if (code > 0)            return { kind: "ok",   label: code > 1 ? `OK${code}` : "OK", color: "var(--xi-ok,#3ad17a)" };
  if (code < 0)            return { kind: "ng",   label: code < -1 ? `NG${-code}` : "NG", color: "var(--xi-ng,#ff5b5b)" };
  return                          { kind: "na",   label: "NA",  color: "var(--xi-warn,#ffb454)" };  // 0
}

// ---- verdict: big OK/NG tile (run_result) -----------------------------------
class VerdictCard extends HTMLElement {
  connectedCallback() { this.body = shell(this, titleOf(this, "Verdict"));
    this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center";
    this.big = document.createElement("div"); this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1";
    this.sub = document.createElement("div"); this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    this.lost = document.createElement("div"); this.lost.className = "undelivered"; this.lost.hidden = true;
    this.body.append(this.big, this.sub, this.lost); }
  feed(st) {
    const r = st.result, c = classifyResult(r ? r.code : null), lost = undeliveredOf(r);
    this.lost.hidden = !lost.length;
    this.lost.textContent = lost.length ? t(locOf(this), "card.undelivered", { names: lost.join(", ") }) : "";
    this.lost.title = this.lost.textContent;
    this.big.textContent = c.label; this.big.style.color = c.color;
    this.sub.textContent = r && r.msg ? r.msg : "";
  }
}

// A tagged UI pack may arrive before or after the matching run_result.
class CounterCard extends HTMLElement {
  excluded = new Set();
  live(r) {
    return r?.run_id != null && (r.$origin === undefined || r.$origin === "live") &&
      !this.excluded.has(r.run_id);
  }
  excludeRun(id) {
    if (this.excluded.has(id)) return;
    this.excluded.add(id);
    if (this.excluded.size > 512) this.excluded.delete(this.excluded.values().next().value);
    this.retract(id);
  }
}

// ---- throughput: completed-parts rate over a wall-clock window ---------------
// BREAKING (staged, not on master): this card used to derive parts/min from
// `run_finished.ms` (inspect COMPUTE duration) as `60000 / avg_ms`. That reports
// service capacity, not production rate — fast compute showed an unrealistic
// parts/min even when triggers arrived slowly (external review 05 #20 / P0). It
// now counts terminal run_result events (one per completed run) over a rolling
// wall-clock window and reports actual completed rate. The inspect COMPUTE time
// is shown as a secondary readout, honestly labelled, and no longer drives rate.
class ThroughputCard extends CounterCard {
  connectedCallback() { this.body = shell(this, this.config?.title || "Throughput");
    // windowSec: rolling wall-clock window for the completed-parts rate.
    this.windowSec = this.config?.windowSec || 60;
    this.stamps = [];        // arrival times and run ids for late origin corrections
    this.lastResult = -1;    // last counted run_result run_id (dedupe)
    this.lastCompute = null; // most recent inspect compute ms (secondary readout)
    this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px";
    this.big = document.createElement("div"); this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)";
    this.sub = document.createElement("div"); this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)";
    this.body.append(this.big, this.sub);
    // Tick so the rate decays toward 0 when parts stop arriving (feed() is only
    // called on new events, which would otherwise freeze a stale rate).
    this.timer = setInterval(() => this.render(), 1000);
  }
  disconnectedCallback() { if (this.timer) { clearInterval(this.timer); this.timer = 0; } }
  feed(st) {
    // Count each terminal run_result exactly once (run_id-deduped), stamped with
    // the wall-clock arrival time — NOT the inspect duration. This measures the
    // rate at which completed parts actually leave the line.
    const r = st.result;
    if (this.live(r) && r.run_id !== this.lastResult) {
      this.lastResult = r.run_id;
      this.stamps.push({ time: Date.now(), id: r.run_id });
    }
    if (st.compute_ms != null) this.lastCompute = st.compute_ms;  // secondary, non-driving
    this.render();
  }
  retract(id) { this.stamps = this.stamps.filter(s => s.id !== id); this.render(); }
  render() {
    const now = Date.now(), cutoff = now - this.windowSec * 1000;
    while (this.stamps.length && this.stamps[0].time < cutoff) this.stamps.shift();
    // Rate over the actual observed span (bounded by the window), so a short
    // history doesn't understate the rate by dividing by the full window.
    const n = this.stamps.length;
    const spanSec = n ? Math.max((now - this.stamps[0].time) / 1000, 1) : this.windowSec;
    const perMin = n > 1 ? (n / spanSec) * 60 : 0;
    this.big.textContent = `${perMin.toFixed(0)} /min`;
    this.sub.textContent = `${n} in ${this.windowSec}s` +
      (this.lastCompute != null ? ` · compute ${this.lastCompute.toFixed?.(1) ?? this.lastCompute} ms` : "");
  }
}

// ---- yield: OK/NG counts + pass-rate % (run_result) -------------------------
class YieldCard extends CounterCard {
  recent = new Map();
  retract(id) {
    const { kind, lost } = this.recent.get(id) || {};
    if (lost) this.lost--;
    if (["ok", "ng", "na"].includes(kind)) this[kind]--;
    this.recent.delete(id);
    this.feed({});
  }
  connectedCallback() { this.body = shell(this, this.config?.title || "Yield"); this.ok = 0; this.ng = 0; this.lost = 0; this.last = -1;
    this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px";
    this.big = document.createElement("div"); this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700";
    this.sub = document.createElement("div"); this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)";
    this.miss = document.createElement("div"); this.miss.className = "undelivered"; this.miss.hidden = true;
    this.body.append(this.big, this.sub, this.miss); }
  feed(st) {
    const r = st.result;                          // count from run_result (inspected runs)
    if (this.live(r) && r.run_id !== this.last) { this.last = r.run_id;
      const c = classifyResult(r.code), lost = undeliveredOf(r).length > 0;
      if (lost) this.lost++;
      this.recent.set(r.run_id, { kind: c.kind, lost });
      if (this.recent.size > 512) this.recent.delete(this.recent.keys().next().value);
      if (c.kind === "ok") this.ok++; else if (c.kind === "ng") this.ng++;
      else if (c.kind === "na") this.na = (this.na || 0) + 1; }
    const n = this.ok + this.ng, pct = n ? (100 * this.ok / n) : 0;
    this.big.textContent = `${pct.toFixed(1)}%`; this.big.style.color = pct >= (this.config?.warn ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)";
    this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
    this.miss.hidden = !this.lost;
    this.miss.textContent = this.lost ? t(locOf(this), "card.undeliveredRuns", { n: this.lost }) : "";
  }
}

// ---- groups: live dispatch-group concurrency monitor ------------------------
// Reads st.groups (the dispatch_stats breakdown the host polls). One row per
// group: a bar of `max_parallel` cells with `running` lit, plus queue / dropped
// / peak. Makes per-group parallelism visible (each lane fills to its cap).
class GroupsCard extends HTMLElement {
  connectedCallback() { this.body = shell(this, this.config?.title || "Dispatch groups");
    this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto";
    this.peak = {}; this.rows = {}; }
  feed(st) {
    const groups = st.groups || [];
    if (!groups.length) { this.body.textContent = "no dispatch groups (legacy single pool)"; this.body.style.color = "var(--xi-muted,#aaa)"; return; }
    for (const g of groups) {
      const mp = g.max_parallel || 1, run = g.running || 0;
      this.peak[g.name] = Math.max(this.peak[g.name] || 0, run);
      let row = this.rows[g.name];
      if (!row) {
        row = document.createElement("div"); row.style.cssText = "display:flex;flex-direction:column;gap:3px";
        const head = document.createElement("div"); head.style.cssText = "display:flex;justify-content:space-between;font-size:12px";
        const name = document.createElement("span"); name.style.fontWeight = "600";
        const meta = document.createElement("span"); meta.style.color = "var(--xi-muted,#aaa)";
        head.append(name, meta);
        const bar = document.createElement("div"); bar.style.cssText = "display:flex;gap:3px;height:18px";
        row.append(head, bar); this.body.appendChild(row);
        this.rows[g.name] = row = { row, name, meta, bar, cells: [] };
      }
      row.name.textContent = `${g.name}  ${run}/${mp}`;
      row.name.style.color = run >= mp ? "var(--xi-ok,#3ad17a)" : run > 0 ? "#9ad" : "#bbb";
      row.meta.textContent = `q ${g.queue_now ?? 0} · drop ${g.dropped ?? 0} · peak ${this.peak[g.name]}`;
      if (row.cells.length !== mp) {                  // (re)build the cell strip
        row.bar.replaceChildren(); row.cells = [];
        for (let i = 0; i < mp; i++) { const c = document.createElement("div");
          c.style.cssText = "flex:1 1 0;border-radius:3px;border:1px solid var(--xi-border,#444);min-width:6px"; row.bar.appendChild(c); row.cells.push(c); }
      }
      row.cells.forEach((c, i) => { c.style.background = i < run ? "var(--xi-ok,#3ad17a)" : "#1a1a1a"; });
    }
  }
}

// ---- steps: the Step Map (xi.steps trace from the expose instance) ----------
// Like the channel cards this reads from expose. It hosts an
// <xi-step-map>, which subscribes + decodes the expose plugin's "xi.steps"
// binary channel itself. The dashboard host hands it the shared client
// (`el.client = client`, see mountDashboard / hmi/app.mjs) — the card opens no
// WS of its own. config: { title, sink? (default "expose"), lang? (zh-TW | en;
// default: the card's own `lang` attribute, else navigator.language) }. The
// default title is translated (D14); a configured title is the user's, shown as
// written. A node click re-emits as the element's `xi-step-select`
// {path,file,line} (bubbles).
class StepsCard extends HTMLElement {
  connectedCallback() {
    if (this.map) return;
    const lang = this.config?.lang || this.getAttribute("lang") || "";
    const loc = langOf(lang || (globalThis.navigator && navigator.language));
    this.body = shell(this, this.config?.title || t(loc, "hmi.card"));
    this.body.style.padding = "0";
    this.map = document.createElement("xi-step-map");
    if (this.config?.sink) this.map.setAttribute("sink", this.config.sink);
    if (lang) this.map.setAttribute("lang", lang);
    this.body.appendChild(this.map);
    if (this._client) this.map.client = this._client;
  }
  set client(c) { this._client = c; if (this.map) this.map.client = c; }
  get client() { return this._client; }
  feed() { /* fed by its own channel, not the event stream */ }
}

export const CARDS = {
  verdict: VerdictCard, throughput: ThroughputCard, yield: YieldCard, groups: GroupsCard,
  steps: StepsCard, value: ValueCard, image: ImageCard, table: TableCard,
  settings: SettingsCard,
};
for (const [k, C] of Object.entries(CARDS)) customElements.define(`xi-card-${k}`, C);
