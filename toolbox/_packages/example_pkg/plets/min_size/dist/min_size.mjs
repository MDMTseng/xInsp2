const h = `
  :host { color:var(--xi-fg,inherit); font:var(--xi-font,13px system-ui,sans-serif); }
  form { display:flex; flex-wrap:wrap; align-items:center; gap:16px 24px; }
  fieldset { border:0; margin:0; padding:0; display:grid; gap:10px; }
  label { display:grid; gap:4px; }
  input { width:9em; box-sizing:border-box; padding:5px 8px; font:inherit; color:inherit;
    background:var(--xi-bg,#fff); border:1px solid var(--xi-border,#888); border-radius:3px; }
  input:focus-visible { outline:2px solid var(--xi-accent,#3b82f6); outline-offset:1px; }
  svg { width:180px; height:130px; }
  rect { fill:none; stroke:var(--xi-accent,#3b82f6); stroke-width:2; }
  text { fill:currentColor; font-size:12px; text-anchor:middle; dominant-baseline:middle; }
`;
async function b(c, { client: s, instance: l }) {
  const r = c.attachShadow({ mode: "open" });
  r.innerHTML = `<style>${h}</style>
    <form>
      <fieldset>
        <label>Minimum width (px)<input name="min_width" type="number" min="0" step="1" required></label>
        <label>Minimum height (px)<input name="min_height" type="number" min="0" step="1" required></label>
      </fieldset>
      <svg viewBox="0 0 180 130" role="img" aria-label="Shape of the smallest allowed frame">
        <rect rx="2"></rect><text x="90" y="65"></text>
      </svg>
    </form>`;
  const n = r.querySelector("form"), f = r.querySelector("rect"), m = r.querySelector("text"), o = [...r.querySelectorAll("input")];
  function d() {
    const [e, t] = o.map((a) => Number(a.value)), i = e > 0 && t > 0 ? Math.min(170 / e, 120 / t) : 0, x = { width: e * i, height: t * i, x: 90 - e * i / 2, y: 65 - t * i / 2 };
    for (const [a, u] of Object.entries(x)) f.setAttribute(a, u);
    m.textContent = i ? `${e} × ${t}` : "Any size";
  }
  async function p() {
    const e = await s.getInstanceDef(l);
    for (const t of o) t.value = e[t.name] ?? 0;
    d();
  }
  return n.addEventListener("submit", (e) => e.preventDefault()), n.addEventListener("input", d), n.addEventListener("change", () => {
    if (!n.reportValidity()) return;
    const e = Object.fromEntries(o.map((t) => [t.name, Number(t.value)]));
    s.setInstanceDef(l, e).catch(() => {
    });
  }), await p(), { refresh: p, destroy() {
    r.replaceChildren();
  } };
}
export {
  b as mount
};
