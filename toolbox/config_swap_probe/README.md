# config_swap_probe

Reference plugin for the orchestrator config-swap design
([docs/roadmap/config-bundles-and-orchestration.md](../../docs/roadmap/config-bundles-and-orchestration.md)).
It demonstrates the **double-slot (prepare/commit)** pattern a heavy-resource
plugin uses so its config can be swapped frame-perfectly without stalling the
pipeline while assets load: `prepare()` builds the (simulated heavy) resource in
a background staging slot, and `commit()` swaps staging → live in one atomic
pointer store.

Its pack-door `process()` is a no-op observation (it only records what value
the live slot held), so it has **no process input/output contract**. Its
script/UI-facing surface is its **config** (`{value}`), its `get_status`
**command**, and the **status** object that command returns — and that status is
the only way the double-slot behaviour is observable. It follows the plugin data
contract on those surfaces.

## Keys — one source of truth

Every key name is declared **once** in
[`../../contract/plugins/config_swap_probe.decl.json`](../../contract/plugins/config_swap_probe.decl.json),
from which `contract/codegen/gen_contract.py` generates
`contract/codegen/generated/plugins/config_swap_probe_keys.gen.h` (the
`xi::config_swap_probe::keys::` constants + `kSchemaVersion`). (The Record-era
`_io.gen.h` typed `Config`/`Command`/`Status` view was retired at v12 with
`xi::Record` — see `contract/codegen/README.md`; consumers build/parse the small
JSON over the generated key constants.)

| Surface | Key | Type | Notes |
|---------|-----|------|-------|
| config  | `value`        | int | the loaded resource value (set_def / prepare) |
| command | `command`      | string | `get_status` (anything else → `{"error":"unknown_command",...}`) |
| status  | `active`       | int | value in the LIVE slot |
| status  | `staged`       | bool | is a resource staged? |
| status  | `staged_value` | int | value in the STAGING slot (`-1` if none) |
| status  | `last_seen`    | int | value the last `process()` observed (`-1` before any) |
| status  | `proc`         | int | `process()` call count |

Schema version: `xi::config_swap_probe::kSchemaVersion` (currently **1**). A
config or `prepare` def carrying a different `_schema` stamp is rejected
(`set_def` / `prepare` return false) and the live slot is left untouched. A def
with no `_schema` stamp is tolerated (legacy persisted `instance.json`).

There are **no required process inputs** to fail loud on; the schema-skew
rejection above is this plugin's structured-error surface.

## The `xi.pack@1` door

The data plane is the `xi.pack@1` pack-in/pack-out door (`XI_PLUGIN_PACK_DOOR`;
the Record `process()` was deleted at v12). Because this probe's `process()` is
a **no-op observation** step (read the live slot into `last_seen`, bump the call
counter), the door returns an **empty pack** — empty is not failure. It has no
input contract, so there are **no required-input faults** and unknown pack
entries are ignored. The real surface stays the config/prepare/commit control
plane (`XI_PLUGIN_STAGED` opts into the ABI v7 `prepare()`/`commit()` verbs),
observed through `get_status`.

## Using it from a driver

Over the WS protocol (`example/driver.py` runs the prepare → commit_group → get_status leg):

```python
# tools/xinsp2_py client
c.set_instance_def("probe", {"value": 42})                               # tier-1 immediate
c.call("prepare_instance", {"name": "probe", "def": {"value": 99, "_schema": 1}})  # stage in background
c.commit_group(instances=["probe"])                                      # frame-perfect swap
st = c.exchange_instance("probe", {"command": "get_status"})
# st: {active, staged, staged_value, last_seen, proc}
```

## Tests

`tests/test_config_swap_probe_pack.cpp` (ctest `config_swap_probe_pack_test`)
drives the real built DLL through the host adapter: the capability probe
(`xi.pack@1` published), N door drives → `proc == N` and `last_seen` == the live
value with an empty, fault-free result pack, unknown-entry tolerance, the
two-phase `prepare`/`commit` observability (staged value visible while the live
slot is unchanged, then swapped on commit), and pool / pack-registry balance.
(The Record-era `test_config_swap_probe.cpp` was deleted at v12.) Run via
`ctest -C Release -R config_swap_probe_pack_test` from the toolbox build dir.

End to end: `example/` (`python tools/run_qa.py example_config_swap_probe`) and
`qa/qa_pack_config_swap/`.
