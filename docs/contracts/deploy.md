# xi.deploy/1

`deploy.json` in the root of an exported bundle: every file with its hash, and what the bundle
was built from. Writer: `tools/export_bundle.py`. Readers: the bundle's own backend
(`xi_deploy.hpp`) and `tools/verify_bundle.py`. It is not the
[save bundle](bundle.md) (`bundle.json`, `xi.bundle/1`), which holds recorded frames.

```
<bundle>/
    deploy.json
    bin/  plugins/  project/  hmi/       # what is in them: guides/deploy.md
    fe.json  run.bat  README.txt
    .opened                              # written by the backend, see below
    machine/                             # this machine's state: overrides, history, journal, audit
```

| Key | Meaning |
|---|---|
| `schema`, `id`, `name`, `created` | `id` is a hash of the rest of the manifest, so two exports never share one |
| `abi` | the plugin ABI (`XI_ABI_VERSION`) of every DLL in it |
| `backend` | `{version, commit, ws_protocol}` of the backend in `bin/` |
| `script` | `{dll, main, source_hash}`: the DLL's path in the bundle, the source file it was built from, and the [history](../reference/ws-protocol.md#config-history-and-rollback)'s hash of the source tree |
| `config` | `{targets: [{name, plugin, hash}], assets: [{name, sha256, size}]}`: the effective def of each instance and param (`$param:<name>`), and each asset a def names |
| `cut_from` | `null`, or the config generations of the dev backend given with `--live`: `{boot_id, workflows, differs}`. `differs` names the defs that backend ran with another value |
| `project` | the parts of `project.json` that are the program: all but `params`, `instances` and `schema` |
| `instances` | `{name: plugin}` |
| `hooks.license` | a plugin of the project provides [`xi.license.check`](license-check.md): its answer is required |
| `encoded` | `{path: {sha256, encoding}}`: asset files that [`xi.asset.decode`](asset-decode.md) must decode, with the hash of the decoded bytes |
| `files` | `{path: sha256}` of every other file, `/`-separated, relative to the root |

A folder with a `deploy.json` that cannot be read, has another `schema` or a path that leaves
the folder is a damaged bundle, not "no bundle".

## What is checked

| When | What |
|---|---|
| backend start | all of `bin/`, `plugins/` and `hmi/`, before any plugin is loaded |
| each project open | `project/`, and the working copy that is opened in its place |
| before an interrupted [commit](../guides/deploy.md#lifecycle) is finished, and before a commit or a discard | its snapshot, the working copy |

| Found | Result |
|---|---|
| a listed file is missing or differs | damage |
| a `.dll`, `.exe`, `.so`, `plugin.json`, `package.json` or `pluginlet.json` in `bin/`, `plugins/` or `project/` that is not listed | damage |
| another `abi` than the backend's | damage |
| an instance more or fewer, or with another plugin; another `project` part in `project.json` | damage |
| after the first open: other bytes in `project/instances/`, `project/assets/`, or other params in `project.json` | tuned, reported by name |
| `fe.json`, `run.bat`, `README.txt` differ | tuned, at any time |
| any other file that is not listed | ignored: logs, recipes, results. Only a source file or CMakeLists.txt that a working copy brings is damage |

An open finishes an interrupted commit first and then checks the result, so a project that a power cut
left half written opens. The snapshot of that commit is checked before: the same instances with the same
plugins, the same program. In a working copy and a snapshot config may always differ.

The first open that succeeds writes `.opened`. Until then config must be as exported too: a
difference is a bad copy, because nobody has tuned anything yet. Afterwards it is what the
operators did, and the history and audit in `machine/` say who.

Damage found at the start means that no plugin is loaded. In both cases `open_project` fails with `bundle_mismatch` and the first
five files, and health has a `host` / `bundle` component with `reason_code: bundle_mismatch`.

**It is not signed.** The check finds a torn copy, a mixed-up DLL or a hand-edited file. It does
not stop somebody who can write to the folder and also edits `deploy.json`. Windows loads the
DLLs beside the exe before the check runs.
