// min_size — the UI of a plet that a package brings (xi.plet-host/1).
// Build the file that clients load: node ui-components/scripts/build-plet.mjs <this plet's folder>

const CSS = `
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

export async function mount(el, { client, instance }) {
  const root = el.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${CSS}</style>
    <form>
      <fieldset>
        <label>Minimum width (px)<input name="min_width" type="number" min="0" step="1" required></label>
        <label>Minimum height (px)<input name="min_height" type="number" min="0" step="1" required></label>
      </fieldset>
      <svg viewBox="0 0 180 130" role="img" aria-label="Shape of the smallest allowed frame">
        <rect rx="2"></rect><text x="90" y="65"></text>
      </svg>
    </form>`;
  const form = root.querySelector("form"), rect = root.querySelector("rect"), text = root.querySelector("text");
  const inputs = [...root.querySelectorAll("input")];

  function draw() {
    const [w, h] = inputs.map((i) => Number(i.value));
    const k = w > 0 && h > 0 ? Math.min(170 / w, 120 / h) : 0;
    const box = { width: w * k, height: h * k, x: 90 - (w * k) / 2, y: 65 - (h * k) / 2 };
    for (const [name, v] of Object.entries(box)) rect.setAttribute(name, v);
    text.textContent = k ? `${w} × ${h}` : "Any size";
  }
  async function refresh() {
    const def = await client.getInstanceDef(instance);
    for (const i of inputs) i.value = def[i.name] ?? 0;
    draw();
  }
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", draw);
  form.addEventListener("change", () => {
    if (!form.reportValidity()) return;
    const def = Object.fromEntries(inputs.map((i) => [i.name, Number(i.value)]));
    client.setInstanceDef(instance, def).catch(() => {});   // the host says that it was not saved
  });

  await refresh();
  return { refresh, destroy() { root.replaceChildren(); } };
}
