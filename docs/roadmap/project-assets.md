# Project assets — one read/write entry, `xi.model/1`, `xi.template/1`

> **Status:** design, not scheduled (production-readiness item 6,
> [`README.md`](README.md#production-readiness-supplement-2026-12-14)).
> Builds on P0b history, P4a overrides, the working copy and `prepare`/`commit`.

## Today

- Assets are files under `<project>/assets/` that each consumer reads by its own
  path logic. The one formal asset is the testset
  ([`../contracts/testset.md`](../contracts/testset.md),
  `<project>/assets/testsets/<name>/`), read directly by `folder_source`.
- Plugins that need a model or template either embed it in their def
  (e.g. base64 blobs round-tripped through `get_def`, see the comment in
  `backend/src/service_cmd_project.cpp` near the save path) or open a path from
  their def. Neither is versioned, hashed or switchable with the config.
- **Symptom:** `get_dashboard` (`cmd_get_dashboard_`,
  `backend/src/service_cmd_project.cpp`) is a core command that knows one
  special file name (`dashboard[.<name>].json`) so the HMI
  (`hmi/app.mjs`) can read a project file over WS. It exists only because there
  is no general "read a project asset" entry. Every new UI/plugin file would
  otherwise grow its own command.
- Config versioning exists but covers defs only: P0b content-addressed
  `history/defs/<sha256>.json` + `workflows.jsonl`, `rollback`; P4a
  `<machine-dir>/overrides/`; the working copy (`.xinsp_work` scratch + commit);
  `prepare_instance` → `commit_group` with a drain barrier
  ([`../reference/ws-protocol.md`](../reference/ws-protocol.md#config-history-and-rollback)).

## Proposal

**Core knows "asset" only:** an opaque byte blob addressed by a project-relative
name, with `sha256` and a media type. No asset kinds in core.

1. **Store.** `<project>/assets/<name>` stays the human layout. On write the core
   also records the blob in the P0b content-addressed store
   (`<machine-dir>/history/assets/<sha256>`) and appends to the history index —
   the same mechanism defs use, one new record type.
2. **WS entry.** `list_assets {prefix?}`, `get_asset {name, hash?}`
   (returns `{name, sha256, media_type, size, bytes|chunked}`), `put_asset {name,
   media_type, bytes}` (writes into the working copy, not the project, until
   commit). Media type is caller-supplied, never interpreted.
3. **Defs reference assets by name, pinned by hash.** A def field holds
   `{"$asset":"models/det.onnx","sha256":"…"}`. The core resolves only the
   `$asset` shape (one generic rule, like `$origin`), so history/rollback of a def
   automatically pins the exact asset bytes.
4. **Switching = existing prepare/commit.** A def change that points at a new
   asset hash goes through `prepare_instance` (plugin loads the heavy asset off the
   hot path) → `commit_group` (pointer swap under the drain barrier). No new verb.
5. **Machine overrides.** A P4a override may replace an `$asset` reference
   (e.g. a per-machine calibrated template); `<machine-dir>/assets/` holds
   machine-local blobs. Same layering, no new rule.
6. **Plugin access.** In-process, plugins get a host slot / `xi.asset@1`
   interface: `resolve(name, sha) → path or (ptr,len)` read-only. Writing
   (a plugin that teaches a template) uses `put_asset` through the same
   choke point, so it is audited and versioned.
7. **Meaning lives in contracts** under `docs/contracts/`:
   `xi.model/1` (media type, input/output tensor names+shapes, preprocessing
   keys, runtime hint) and `xi.template/1` (image blob + ROI/pose anchor + params
   of the teacher). Owned by plugins/the toolbox; core never parses them.
8. **`get_dashboard` is replaced** by `get_asset {name:"dashboard.json"}`
   (the HMI changes one call); `get_dashboard` is kept as a deprecated alias for
   one release, then deleted.

## ABI / contract impact

- WS: additive `list_assets` / `get_asset` / `put_asset`; `get_dashboard`
  deprecated then removed (command count −1 +3).
- C ABI: one additive interface `xi.asset@1` via `get_interface` (no slot change,
  no version bump; could ride v13 if that lands first).
- Contracts: new `xi.model/1`, `xi.template/1` docs; testset becomes an asset
  consumer like any other.

## Hot-path cost

Zero. Resolution happens in `prepare`/load (control plane); the run sees the
plugin's already-loaded object. Hashing cost is paid on `put_asset` only.

## Phases

1. `get_asset` / `list_assets` read-only + HMI moves off `get_dashboard`.
2. `put_asset` through working copy + content-addressed history + audit.
3. `$asset` def references + rollback pinning + P4a override of references.
4. `xi.asset@1` in-process interface; contracts `xi.model/1`, `xi.template/1`
   with one reference plugin each (in the official toolbox repo).

## Open questions

- Large assets (GB models): store in history by hash forever, or keep only the
  last N generations (retention policy shared with P1 segments)?
- Should `get_asset` stream in chunks over WS, or hand out a local path when the
  client is on the same machine?
