// pluginlet-mount.mjs — the RUNTIME consumer of a plugin's `"pluginlets"`
// declaration (doc 37: "one declaration, three consumers").
//
//   plugin.json "pluginlets": ["controls"]
//        ├─ C++ build   → CMake xi_wire_pluginlets  (include + link the native half)
//        ├─ webui build → the xi-pluginlet-ui vite plugin (compile the UI half)
//        └─ RUNTIME     → THIS: the host reads the list off list_plugins and mounts
//                         each plet's UI, so a plugin gets a working panel with no
//                         bespoke UI of its own.
//
// A plet's UI comes from a package (a prebuilt module loaded at run time,
// docs/reference/plet-host.md) or, failing that, from this bundle: the registry maps
// plet name → mount function and is built from each toolbox pluginlet.json.
//
// This is APP-LAYER code: it depends on the plets, never the reverse.

import { createPletContext, label, resolvePlets, sentence } from "./plet-host.mjs";

/**
 * Mount every pluginlet a plugin declares, each in its own child element of `host`
 * (class `xi-plet` + data-pluginlet), in declaration order.
 *
 * opts:
 *   client      — needs getInstanceDef / setInstanceDef / exchange (an XiClient)
 *   instance    — the instance name to bind to
 *   pluginlets  — the plugin's declared list (from list_plugins' `pluginlets`)
 *   source      — PletSource of the loaded packages (plet-source.mjs); default: none
 *   registry    — name → mount(el, ctx) of the bundled plets; defaults to the generated one
 *   onMissing   — called with a plet name that has no UI anywhere
 *   onWarning   — called with a text for the log (default: console.warn)
 *
 * Per plet: the packages' versions this host can run (highest first), then the bundled
 * one. A plet that fails to load or throws in mount() leaves a visible reason in its
 * own element; the others are not affected. mount() may return null to decline.
 * Returns { mounted: [{name, panel}], failed: [name], refresh(), destroy() }.
 */
export async function mountPluginlets(host, opts) {
  const { pluginlets = [], source, onMissing, onWarning = (t) => console.warn(`[pluginlet] ${t}`) } = opts;
  const doc = host.ownerDocument || globalThis.document;
  const ctx = createPletContext(opts);
  const reg = opts.registry || (await defaultRegistry());
  let brought = new Map(), sourceError = "";
  if (source && pluginlets.length) {
    try { brought = resolvePlets(await source.list()); }
    catch (e) { sourceError = `The plets of the packages could not be read: ${reason(e)}`; }
  }

  async function mountOne(name, slot) {
    const { candidates = [], problems: known = [], warning } = brought.get(name) ?? {};
    const problems = [...known];
    if (warning) onWarning(warning);
    const tries = candidates.map((entry) => ({
      what: label(entry),
      load: async () => {
        const mod = await import(/* @vite-ignore */ await source.url(entry));
        if (typeof mod.mount !== "function") throw new Error("the module does not export mount(el, ctx)");
        return mod.mount;
      },
    }));
    if (Object.hasOwn(reg, name)) tries.push({ what: "the built-in version", load: async () => reg[name] });

    const note = (text) => { onWarning(text); slot.prepend(pletNotice(doc, text)); };
    for (const { what, load } of tries) {
      const el = doc.createElement("div");
      slot.appendChild(el);
      try {
        const panel = await (await load())(el, ctx);
        if (problems.length) note(`${problems.join(" ")} Using ${what} instead.`);
        if (!panel) el.remove();
        return { panel };
      } catch (e) {
        el.remove();
        problems.push(`${what} failed: ${reason(e)}`);
      }
    }
    if (!problems.length) {
      onMissing?.(name);
      problems.push(`No UI for the plet "${name}" was found.`, sourceError || source?.note || "");
    }
    note(problems.filter(Boolean).join(" "));
    return { failed: true };
  }

  // Elements first, so the order on the page does not depend on loading times.
  const slots = pluginlets.map((name) => {
    const slot = doc.createElement("div");
    slot.className = "xi-plet";
    slot.dataset.pluginlet = name;
    host.appendChild(slot);
    return slot;
  });
  const results = await Promise.all(pluginlets.map((name, i) => mountOne(name, slots[i])));
  const mounted = [], failed = [];
  results.forEach((r, i) => {
    if (r.panel) mounted.push({ name: pluginlets[i], panel: r.panel });
    else if (r.failed) failed.push(pluginlets[i]);
    else if (!slots[i].firstChild) slots[i].remove();   // declined, nothing to say
  });

  return {
    mounted,
    failed,
    // One plet's error must not stop the others.
    async refresh() {
      for (const { name, panel } of mounted)
        try { await panel.refresh?.(); } catch (e) { onWarning(`${name}.refresh(): ${reason(e)}`); }
    },
    destroy() {
      for (const { name, panel } of mounted)
        try { panel.destroy?.(); } catch (e) { onWarning(`${name}.destroy(): ${reason(e)}`); }
      host.innerHTML = "";
    },
  };
}

const reason = (e) => sentence(e?.message ?? e);

/** One line that tells the user what is wrong, in the host's theme colours. */
export function pletNotice(doc, text) {
  const el = doc.createElement("div");
  el.className = "xi-plet-notice";
  el.setAttribute("role", "status");
  el.textContent = text;
  el.style.cssText = "margin:0 0 10px;padding:6px 10px;border:1px solid var(--xi-border,#ccc);" +
    "border-left:4px solid var(--xi-warn,#d97706);font:var(--xi-font,13px system-ui,sans-serif);overflow-wrap:anywhere";
  return el;
}

// The generated registry is a build artifact (virtual:xi-pluginlet-registry). It
// is loaded lazily so this module stays importable in plain Node tests, where a
// registry is injected explicitly.
let _reg = null;
async function defaultRegistry() {
  if (_reg) return _reg;
  try {
    ({ PLUGINLET_UI: _reg } = await import("virtual:xi-pluginlet-registry"));
  } catch {
    _reg = {};   // no build-generated registry (plain Node / test): inject your own
  }
  return _reg;
}
