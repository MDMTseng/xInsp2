# Export and production mode

> **Status:** shipped 2026-12-16 (production-readiness item 7,
> [`README.md`](README.md#production-readiness-supplement-2026-12-14)).
> Use: [`../guides/deploy.md`](../guides/deploy.md). Wire:
> [`get_mode` / `set_mode`](../reference/ws-protocol.md#get_mode--set_mode). Formats and hooks:
> [`xi.deploy/1`](../contracts/deploy.md), [`xi.asset.decode`](../contracts/asset-decode.md),
> [`xi.license.check`](../contracts/license-check.md). Inside:
> [`../internals/production-mode.md`](../internals/production-mode.md).

## What differs from the design

- The manifest is `deploy.json` (`xi.deploy/1`). `bundle.json` / `xi.bundle/1` had become the
  [save bundle](../contracts/bundle.md) in the meantime.
- A refused licence does more than refuse `run`: dispatch is held, so emitted frames are not
  inspected either. No answer to a timed check is not a no; the line goes on.
- Commands that are in no list are refused, not allowed.
- Creating, removing and renaming instances is refused too: the set of instances is part of
  what was tested.

## Decided

- `put_asset` is allowed in production and audited: teaching a template again is tuning.
- "The same" is proven by verdicts **and** by the config hash of every def behind each result.
- `xinsp-runner.exe` is not extended. It stays a CI tool for the legacy `xi_inspect_entry(int64_t)`;
  retire it together with that entry.

## Open

- **A decoded asset is a plain file** in the machine's asset store, because plugins read assets by path.
  Bytes instead of a path need a second read function in `xi.asset@1` (v13).
- **The manifest is not signed.** A signature needs a key scheme, which would be a third hook.
- **Values tuned on the line do not come back by themselves** when the next release replaces `project/`.
- **Measurements on `expose`** are not compared by `verify_bundle.py`, only what is in `run_result`.
- Windows only, like the script DLL. Linux: [`linux-port.md`](linux-port.md#the-runtime-compile-constraint--aot-bundle-strategy).
