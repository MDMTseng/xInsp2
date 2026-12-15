# Plets in packages — runtime UI loading and version negotiation

> **Status:** steps 1-3 of [Migration](#migration) are done on the client side
> (production-readiness item 8,
> [`README.md`](README.md#production-readiness-supplement-2026-12-14)): what is built is
> in [`../reference/plet-host.md`](../reference/plet-host.md). Open: serving plets through
> the backend (HMI, remote VS Code) and step 4.
> Permissions: open now, tighten later.

## Today

- Plets (pluginlets) live under `toolbox/pluginlets/` (`controls`, `live-view`,
  `overlay`). Each has `pluginlet.json` with a native half (header, compiled into
  the host plugin via `xi_use_pluginlet`) and a UI half shipped as **source**
  (`ui/*.mjs`, `*.svelte`) that the consumer's build bundles
  ([`../new_gen/37-pluginlet-model.md`](../new_gen/37-pluginlet-model.md),
  "UI half — bundled at BUILD time, no runtime UI-plugin loader").
- So `ui-components` (`src/pluginlet-mount.mjs`, `auto-panel.mjs`) and the
  extension/HMI must be rebuilt to pick up a new or updated plet; a third-party
  package cannot add UI without a platform release.
- `package.json` already reserves `"plets": []` and `"assets": []`
  (`sdk/package.schema.json`, [`../reference/packages.md`](../reference/packages.md),
  [`../guides/create-a-package.md`](../guides/create-a-package.md)); nothing
  reads `plets` yet.

## Proposal

**Core/clients know one concept: "plets a package brought".** No plet is special
— the official `controls` / `overlay` become ordinary package plets.

1. **Package layout.** A package lists plet folders in `plets`. Each plet folder
   keeps `pluginlet.json`, extended with:
   - `ui.artifact` — a **prebuilt** ES module (`dist/<name>.mjs`, self-contained,
     Svelte compiled in) produced by the package's own build;
   - `pletApi` — the plet-host API version it needs (semver range, e.g. `^1.2`).
   The native half is unchanged (header, compile-time).
2. **Serving.** The backend exposes plet artifacts as package files through the
   generic asset/file read path ([`project-assets.md`](project-assets.md)) —
   no plet-specific core command. Clients get the list from the loaded packages
   (`list_packages` / existing package info) and fetch `ui.artifact`.
3. **Runtime load.** Clients (`ui-components` mount, extension webview, HMI)
   `import()` the module from a blob/object URL and call its documented entry
   (`mount(el, ctx)`), where `ctx` is the **plet-host API**: `exchange`,
   `get_def`/`set_def`, frame subscribe, theme, numpad. That API is the only
   versioned surface (`xi.plet-host/1`).
4. **Version negotiation — client decides.** The client knows which
   `xi.plet-host` versions it implements. If a plet's `pletApi` range is
   satisfied → load; if not → fall back to auto-webui from `$schema` and show
   "plet needs host API X". Two packages bringing the same plet name: the higher
   version satisfying the range wins, with a warning (same rule as the package
   load-time check).
5. **Ecosystem per package.** A toolbox package may carry its own plets and its
   own widgets; nothing is registered centrally. The official full toolbox (separate
   repo) is just a package set.
6. **No sandbox now.** Plets are trusted like plugins; they run in the client
   page. CSP/iframe isolation is a later tightening.

## ABI / contract impact

- C ABI: none. WS: none beyond the generic asset read.
- New contract: `xi.plet-host/1` (client-side JS API) — documented in
  `docs/reference/`, versioned independently of the C ABI.
- `pluginlet.json` gains `ui.artifact`, `pletApi`; `sdk/package.schema.json`
  `plets` items become validated paths.

## Hot-path cost

Zero on the backend. Client cost is one fetch + `import()` per plet per session,
cached by artifact hash.

## Migration

1. Define `xi.plet-host/1` from what `pluginlet-mount.mjs` already passes to UI
   halves.
2. Add a per-plet build step (vite library mode) emitting `ui.artifact`; keep the
   source form so the bundled path still works.
3. Clients prefer the runtime artifact when present, else the bundled copy.
4. Move `controls` / `overlay` / `live-view` into a package under `toolbox/`;
   drop them from the `ui-components` bundle once all clients load at runtime.
5. Update `37-pluginlet-model.md` (build-time decision superseded) and
   `create-a-package.md`.

## Decided

- `controls` stays bundled as the guaranteed fallback.
- VS Code loads plets from a local resource root. The webview's policy refuses a
  `blob:` import unless `script-src` lists `blob:`, so a client that gets the bytes
  from the backend has to add that.
- `xi.plet-host/1` starts with what the mount function was already given: the instance,
  its settings and `exchange`, plus the theme variables. Frames and the keypad can come
  in a minor version when a package plet needs them.
