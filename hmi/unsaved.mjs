// Live values that are not saved (get_unsaved, unsaved_changed; docs/reference/ws-protocol.md):
// a header chip with a list and a Save button, and a bar for values that a restart has lost.
// Nothing is saved by itself. An older backend does not know the command: neither is shown.
const TEXT = {
  en: { unsaved: n => `${n} unsaved`, title: "Values that are not saved", tip: "Changed values that are not saved. Click to see and save them.",
        memory: "A restart loses these.", copy: "Saved in the working copy, not in the project yet.", save: "Save", saving: "Saving…",
        saved: "Saved", failed: "Not saved", observer: "Take control to save.", none: "(none)", long: "(long value)", changed: "changed",
        more: n => `${n} more`, by: (t, who) => `since ${t}, ${who}`, close: "Close", setBy: (t, who) => `set ${t}, ${who}`,
        lost: n => n === 1 ? "A value that was not saved was lost at the restart" : `${n} values that were not saved were lost at the restart`,
        running: "The saved values run now. Set these again if they are still wanted.", seen: "OK, seen", show: "Show", hide: "Hide" },
  "zh-TW": { unsaved: n => `${n} 項未儲存`, title: "尚未儲存的數值", tip: "有調整過但尚未儲存的數值。點選以檢視並儲存。",
        memory: "重新啟動後會遺失。", copy: "已存入工作副本，尚未寫回專案。", save: "儲存", saving: "儲存中…",
        saved: "已儲存", failed: "未儲存", observer: "取得控制後才能儲存。", none: "（無）", long: "（內容過長）", changed: "已變更",
        more: n => `另有 ${n} 項`, by: (t, who) => `${t} 起，${who}`, setBy: (t, who) => `${t} 設定，${who}`, close: "關閉",
        lost: n => `重新啟動時遺失了 ${n} 項未儲存的數值`,
        running: "目前使用已儲存的數值。若仍需要，請重新設定。", seen: "我知道了", show: "顯示", hide: "隱藏" },
};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

export class Unsaved {
  /** lang: a key of TEXT. readOnly(): this page does not hold the control seat. */
  constructor(client, { lang, readOnly }) {
    this.client = client;
    this.lang = TEXT[lang] ? lang : "en";
    this.t = TEXT[lang] || TEXT.en;
    this.readOnly = readOnly;
    this.chip = document.getElementById("unsaved");
    this.panel = document.getElementById("unsaved-panel");
    this.bar = document.getElementById("lost");
    this.open = false; this.lostOpen = true; this.busy = false; this.error = ""; this.done = 0;
    this.chip.onclick = () => { this.open = !this.open; this.error = ""; this.render(); };
    document.addEventListener("keydown", e => { if (e.key === "Escape" && this.open) { this.open = false; this.render(); this.chip.focus(); } });
    client.onEvent(m => { if (m.name === "unsaved_changed") this.set(m.data); });
    client.onOpen(() => client.cmd("get_unsaved").then(d => this.set(d)).catch(() => this.set(null)));
    client.onClose(() => { this.open = false; this.error = ""; this.set(null); });
  }
  set(data) {
    const had = new Set((this.data?.lost_values || []).map(l => l.target));
    this.data = data && Array.isArray(data.items) ? data : null;
    if ((this.data?.lost_values || []).some(l => !had.has(l.target))) this.lostOpen = true;
    this.render();
  }
  async save() {
    if (this.busy || this.readOnly() || !this.data) return;
    this.busy = true; this.error = ""; this.render();
    try {
      await this.client.cmd(this.data.save_command, {});
      this.done = Date.now();
      setTimeout(() => this.render(), 4100);
      this.set(await this.client.cmd("get_unsaved"));
    } catch (e) { this.error = e?.message || String(e); }
    this.busy = false;
    this.render();
  }
  value(v) { return v === undefined ? this.t.none : v && typeof v === "object" && "$bytes" in v ? this.t.long : typeof v === "string" && v ? v : JSON.stringify(v); }
  // One target: its name, then "key  old -> new" per change.
  row(item, from, to) {
    const row = el("li"), head = el("div", "who");
    head.append(el("b", "", item.name));
    const at = new Date(item.since_ms ?? item.ts), today = at.toDateString() === new Date().toDateString();
    const when = at.toLocaleString(this.lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...(today ? {} : { month: "short", day: "numeric" }) });
    head.append(el("span", "by", (item.since_ms ? this.t.by : this.t.setBy)(when, item.principal || "–")));
    row.append(head);
    for (const c of item.changes) {
      const line = el("div", "change");
      if (!(item.kind === "param" && c.key === "value")) line.append(el("span", "key", c.key));
      const val = el("span", "val");
      val.append(el("s", "", this.value(c[from])), " → ", el("strong", "", this.value(c[to])));
      line.append(val); row.append(line);
    }
    if (!item.changes.length) row.append(el("div", "change", this.t.changed));
    if (item.more) row.append(el("div", "change by", this.t.more(item.more)));
    return row;
  }
  render() {
    const t = this.t, d = this.data, n = d?.count || 0, saved = !n && Date.now() - this.done < 4000;
    this.chip.hidden = !n && !saved;
    this.chip.textContent = n ? t.unsaved(n) : t.saved;
    this.chip.title = n ? t.tip : "";
    this.chip.dataset.kind = n ? "unsaved" : "saved";
    this.chip.setAttribute("aria-expanded", String(this.open && n > 0));
    this.panel.hidden = !(this.open && n);
    if (!n) this.open = false;
    this.renderLost(t, d?.lost_values || [], d?.lost || 0);
    if (this.panel.hidden) return;
    const above = this.bar.hidden ? document.querySelector("header") : this.bar;   // its buttons stay free
    document.documentElement.style.setProperty("--header-h", `${Math.round(above.getBoundingClientRect().bottom) + 4}px`);
    this.renderPanel(t, d, n);
  }
  renderPanel(t, d, n) {
    const top = this.panel.querySelector("ul")?.scrollTop || 0, focus = this.panel.contains(document.activeElement) && document.activeElement.className;
    const list = el("ul");
    for (const where of ["memory", "working_copy"]) {
      const items = d.items.filter(i => i.where === where);
      if (!items.length) continue;
      list.append(el("li", "note", where === "memory" ? t.memory : t.copy), ...items.map(i => this.row(i, "saved", "live")));
    }
    if (n > d.items.length) list.append(el("li", "note", t.more(n - d.items.length)));
    const foot = el("footer"), save = el("button", "save", this.busy ? t.saving : t.save), close = el("button", "close", t.close);
    save.type = close.type = "button";
    save.disabled = this.busy || this.readOnly();
    save.onclick = () => this.save();
    close.onclick = () => { this.open = false; this.render(); this.chip.focus(); };
    if (this.error) { const e = el("p", "error", `${t.failed}: ${this.error}`); e.setAttribute("role", "alert"); foot.append(e); }
    else if (this.readOnly()) foot.append(el("p", "note", t.observer));
    foot.append(close, save);
    this.panel.replaceChildren(el("h2", "", t.title), list, foot);
    list.scrollTop = top;
    if (focus) this.panel.querySelector(`button.${focus}`)?.focus();
  }
  renderLost(t, items, n) {
    this.bar.hidden = !n;
    if (!n) return;
    const head = el("div", "head"), more = el("button", "toggle"), ok = el("button", "seen", t.seen);
    more.type = ok.type = "button";
    const shown = this.lostOpen && this.panel.hidden;   // one list at a time
    more.textContent = shown ? t.hide : t.show;
    more.setAttribute("aria-expanded", String(shown));
    more.onclick = () => { this.lostOpen = !shown; this.open = this.open && shown; this.render(); };
    const buttons = el("div", "buttons");
    buttons.append(more, ok);
    ok.hidden = this.readOnly();
    ok.onclick = () => this.client.cmd("accept_lost_values", {}).then(d => this.set(d)).catch(e => { ok.title = e?.message || ""; });
    head.append(el("strong", "", t.lost(n)), el("span", "", t.running), buttons);
    this.bar.replaceChildren(head);
    if (shown) {
      const list = el("ul");
      list.append(...items.map(i => this.row(i, "was", "now")));
      if (n > items.length) list.append(el("li", "note", t.more(n - items.length)));
      this.bar.append(list);
    }
  }
}
