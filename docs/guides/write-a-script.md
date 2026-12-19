# Writing an inspection script

The inspection **script** is the C++ file the user authors per project
that runs once per inspection cycle. It's compiled to a DLL by the
backend's `cl.exe` driver and hot-reloaded on save.

This guide walks through the surface area an inspection author actually
uses, with pointers into the deeper reference for each piece.

> **Editor IntelliSense.** Opening a project in the VS Code extension writes a
> `.vscode/c_cpp_properties.json` into the project folder that matches the
> compiler's real include set (the extension reads the resolved paths from the
> backend via `cmd:toolchain_health` — the backend core no longer touches
> `.vscode`). With the
> Microsoft C/C++ extension installed, `<xi/...>` and OpenCV headers resolve,
> `XI_INSPECT_ENTRY`/`XI_SCRIPT_EXPORT` are known (the script support header is
> force-included), and go-to-definition works with no false errors. The file is
> written by the extension, not the backend: the backend core no longer touches
> `.vscode` (`backend/src/service_main.cpp:172`). The file is
> auto-generated — to hand-tune it, delete its `"_generated_by": "xinsp2"` stamp
> and it will stop being overwritten. See
> [`protocol.md`](../reference/ws-protocol.md) → `open_project`.

---

## The shape

```cpp
#include <xi/xi.hpp>           // xi::Image, xi::Param, xi::kv (OpenCV-free umbrella)
#include <xi/xi_cv.hpp>        // OpenCV interop — needed because we call cv:: below
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>   // xi::ScriptPackBuilder — build a pack to hand on
#include <xi/xi_result.hpp>    // xi::ok / xi::ng — the per-run verdict

// File-scope: parameters tunable from the UI without recompile.
xi::Param<int>    thresh{ "threshold", 128, {0, 255} };
xi::Param<double> sigma { "sigma",     2.0, {0.1, 10.0} };

// Explicit-trigger entry. The host passes the trigger in as `t`, so it's
// self-contained — no ambient thread_local state. `frame` is the id.
XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    if (!t.is_active()) return;         // skip synthetic timer ticks
    auto f = t.pack();                  // the sealed pack a source emitted
    if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }
    auto in = f.image_blob("frame");     // std::optional<ImageBlobView>
    if (!in || in->dt != "u8" || in->channels != 3) {   // say so: a plain return is no verdict
        xi::ng(9, "expected a u8 RGB frame"); return;
    }

    // Image ops: call cv:: directly. Wrap the pack image's zero-copy pixel span
    // in a cv::Mat view (no copy); for outputs you want the next plugin to
    // consume, write into a fresh pool-backed xi::Image.
    cv::Mat src(in->height, in->width, CV_8UC3,
                const_cast<uint8_t*>(in->payload.data()));
    cv::Mat gray_mat;
    cv::cvtColor(src, gray_mat, cv::COLOR_RGB2GRAY);

    cv::Mat blur_mat;
    int k = (int)(sigma * 2 + 1) | 1;        // odd-sized kernel
    cv::GaussianBlur(gray_mat, blur_mat, cv::Size(k, k), (double)sigma);

    // Copy a cv::Mat back into an OWNING xi::Image so it crosses the plugin
    // ABI. For inspection scripts this one-shot copy is fine; project plugins
    // skip it by writing cv:: output straight into pool memory (see
    // docs/guides/write-a-plugin.md).
    xi::Image blur = xi::from_cv_mat(blur_mat);

    // Chain into a plugin's pack door: build a pack, seal it, drive the door.
    xi::ScriptPackBuilder b;
    b.add_image("frame", blur);
    b.add_i64("thresh", (int)thresh);                // slider value, no recompile
    auto result = xi::use("detector0").process(b.seal());
    if (!result) {                          // missing, crashed, out of service, refused the input ...
        xi::ng(9, std::string(result.fault_reason().value_or("no answer")).c_str());
        return;
    }
    // The verdict needs it, so it is required. Never `value_or(0)`: "the detector did
    // not say" would then pass as "no blobs".
    auto count = result.get_i64("blob_count");
    if (!count) { xi::ng(9, "detector0 gave no blob_count"); return; }
    const int64_t blob_count = *count;

    // Surface per-run values/images to a UI via the `expose` sink (this
    // replaces the old VAR path). Requires an `expose` instance in project.json.
    xi::ScriptPackBuilder out;
    out.add_str("$channel", "inspection");
    out.add_i64("$seq", (int64_t)xi::run_id());       // producer-stamped ordering
    out.add_image("input", in->width, in->height, in->channels, in->payload.data());
    out.add_i64("blob_count", blob_count);
    xi::use("expose").push(out.seal());

    if (blob_count <= 3) xi::ok(1, "clean");          // the run's verdict
    else                 xi::ng(1, "too many blobs");
}
```

That's a full script. A few constructs do the heavy lifting:

| Primitive | Purpose | Lifetime |
|---|---|---|
| `xi::use("name")` → `xi::UseProxy&` | Proxy to a backend-managed instance (camera, model, etc.) | Instance lives across hot-reloads, persisted by host |
| `xi::Param<T>` | Tunable scalar with UI slider | Per script DLL, restored from `project.json` on reload |
| `xi::use("expose").push(pack)` | Surface per-run values/images to a UI (replaces VAR) — see [below](#surfacing-output--the-expose-plugin) | Per `inspect_entry` invocation |
| `t.pack()` → `xi::ScriptPack` | The sealed pack the trigger's source emitted — the frame + its metadata | Borrowed for the dispatch; the ScriptPack holds its own ref |

> **Output goes through the `expose` plugin.** The old VAR value-tracking and
> the `vars` wire message were **removed** from core well before the v12 cut,
> and the in-core JPEG preview encoder left at THE CUT (it lives in the
> `imgcodec` capability provider now). To show per-run values/images in a UI,
> build a pack with
> `xi::ScriptPackBuilder`, tag it with a channel, and push it to the **`expose`
> plugin** with `xi::use("expose").push(pack)` — the shipped data-out surface,
> documented [below](#surfacing-output--the-expose-plugin). The run's pass/fail
> verdict still leaves via `xi::result(...)` (also below).

Plus:
- `xi::ScriptPack` / `xi::ScriptPackBuilder` — the universal data container (one
  keyed, typed table: images + scalars + nested msgpack).
- `xi::async(fn, args...)` — parallel ops (returns `Future<R>`).
- `xi::kv()` — persistent typed key-value store that survives hot-reloads.

---

## The entry point — `XI_INSPECT_ENTRY` (preferred) vs the legacy signature

There are **two** ways to declare the entry, and new scripts should use the first:

```cpp
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>

// PREFERRED (script-entry ABI v2, "A4"): the host hands you the trigger EXPLICITLY.
XI_INSPECT_ENTRY(t, frame) {          // `t` is a xi::Trigger, `frame` is int
    if (!t.is_active()) return;
    auto f = t.pack();                // the source's sealed pack
    if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }
    // ... inspect f.image_blob("frame") / f.get_i64(...) ...
}
```

```cpp
// LEGACY (still supported forever): the trigger is ambient thread-local.
XI_SCRIPT_EXPORT
void xi_inspect_entry(int64_t frame) {
    auto t = xi::current_trigger();   // reads the ambient thread_local
    if (!t.is_active()) return;
    // ... inspect ...
}
```

`XI_INSPECT_ENTRY(t, frame)` expands to the exported entry
`xi_inspect_entry_tv(const xi_trigger_view*, int64_t)` (`frame` is `int64_t` since
ABI v13) and builds a **self-contained**
`xi::Trigger t` from a host-filled view — the event's pack handle + image handles +
the host API to resolve them all travel *in the argument*, with **no ambient
`thread_local` seam**. Two concrete wins over `xi::current_trigger()`:

- **`t` is valid on ANY thread** and is **safe to capture by value** into
  `xi::async` / `xi::parallel_for` — it is exactly the `trigger_snapshot()` you
  otherwise had to make by hand (see [Parallelism safety](#parallelism-safety--three-rules-for-worker-threads),
  rule 1). No accidental cross-thread read of the ambient trigger.
- The `t.*` accessor table below is **identical** for both entries — only *how you
  obtain `t`* differs. Everything else in this guide (`xi::use`, `xi::Param`,
  `expose`, `xi::result`, `xi::kv`) is unchanged.

A script exports **exactly one** of the two — the loader resolves
`xi_inspect_entry_tv` in preference to `xi_inspect_entry`, and falls back to the
legacy symbol when the new one is absent, so old scripts run untouched. Everywhere
below that shows `void xi_inspect_entry(int64_t)` + `xi::current_trigger()` is the
legacy form; the `XI_INSPECT_ENTRY(t, frame) { … }` form is a drop-in swap where
`t` replaces the `current_trigger()` call.

---

## Workflows — `XI_WORKFLOW` (named entries with declared I/O)

A **workflow** is a named function in the script whose inputs and outputs are
declared pack keys ([production-ready-core §1.2](../roadmap/production-ready-core.md#12-workflows)).
Include `<xi/xi_workflow.hpp>`:

```cpp
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_workflow.hpp>

XI_WORKFLOW(top_insp,
            XI_IN(image, img),            // required input
            XI_IN(json,  cfg, "{}"),      // optional, default given as JSON text
            XI_OUT(json, report)) {
    auto im = wf.in.tag_of("img");        // the checked input pack (wf.t = the Trigger); read blobs via xi_image_blob_io.hpp
    const char* cfg = wf.in.tag_of("cfg") < 0 ? wf.default_of("cfg") : nullptr;
    (void)im; (void)cfg;
    wf.out.add_str("report", "{\"ok\":true}");   // declared outputs go to wf.out
    xi::result(1, "ok");
}
```

- **Types** are the generic pack entry types: `image`, `json` (nested value or
  JSON text), `str`, `i64`, `f64`, `bool`, `bytes`, `blob`. A misspelled type is
  a compile error. **The check uses exactly the reader's rule:** a declared type
  accepts only the entry its typed reader returns a value for — `f64` is an F64
  entry (`get_f64`; an integer `5` injected as I64 is `bad_type`, send `5.0`),
  `i64` an I64, `str` a STR, `bool` a BOOL, `bytes` a BIN, `blob` any blob,
  `image` a blob whose descriptor `t` is `xi/image` (descriptor only, no pixel
  decode), `json` a nested value (`get_mp`) or JSON text (`get_str`).
- **Defaults** (`XI_IN(type, key, "json")`) must be valid JSON of the declared
  kind (`i64` an integer, `f64` a number, `str` a string, `bool` a bool, `json`
  anything); `image` / `blob` / `bytes` and outputs take no default. A bad
  default (or any malformed table) fails the load.
- **`wf.out` is lazy:** the reply builder opens on the first `wf.out.add_*`; a
  workflow that writes nothing costs no builder, seal or reply pack.
- **Checked once, at the boundary.** The host checks the declared inputs against
  the input pack before the body runs and the declared outputs against `wf.out`
  after it returns. A missing required input, a wrong entry type or an unset
  declared output is the run outcome `XI_SYS_BAD_IO` (`-999006`, class `bad_io`)
  with `reason_code` `missing_input:<key>` / `bad_type:<key>` /
  `missing_output:<key>` — never a silent default.
- **`main`.** Without a project [`workflows` block](#workflows-block--subscriptions-and-tag)
  every triggered frame runs the workflow `main`; with one, frames go to the
  workflows that subscribe to their source. A workflow can also be
  [called from another one](#calling-a-workflow--call--call_async).
  **Every script needs a `main`** (an entry or `XI_WORKFLOW(main)`), also when the
  project routes no source to it: a script with only other named workflows is refused
  at load. Add an empty `XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }`.
  A script without `XI_WORKFLOW(main)` keeps its `XI_INSPECT_ENTRY` /
  `xi_inspect_entry` as `main`, so existing scripts are unchanged. `XI_WORKFLOW(main, …)` replaces
  the entry (its input pack is the trigger's; `cmd:run` has none). Declaring both
  fails the load.
- **Discovery.** `xi::workflows()` lists the script's own table (name, inputs,
  outputs); the WS command [`list_workflows`](../reference/ws-protocol.md#list_workflows)
  adds state (`ready`/`running`/`error`), the propagated health of the instances
  each workflow actually `use()`d, `wf_gen` and the last `wf_seq`. Every
  `run_result` carries `workflow` + `prov {wf_seq, wf_gen, script_generation}`.
- A workflow's use-trace is recorded at runtime, so its health is `unknown` until
  it has run once and grows as rarely-taken branches execute. Removing or
  renaming an instance it used makes it `degraded`
  (`<instance>:dependency_missing`) until the trace is rebuilt (next script swap
  or project open); a new instance with the old name does not inherit the old
  relation.
- **Runner.** `xinsp-runner` drives `xi_inspect_entry(int64_t)` and `XI_INSPECT_ENTRY`
  (with an empty trigger view: the runner has no sources); a valid `XI_WORKFLOW(main)`
  script is refused there with `unsupported_in_runner` (run it on the backend), not
  `compile_error`.

### Calling a workflow — `call` / `call_async`

```cpp
XI_WORKFLOW(measure, XI_IN(image, img), XI_OUT(f64, width)) { /* ... */ }

XI_WORKFLOW(main, XI_IN(image, img)) {
    auto r = xi::workflow("measure").call(wf.in);        // sync, on this thread
    if (!r) { xi::ng(1, r.reason); return; }              // e.g. "missing_input:img"
    double w = *r.pack.get_f64("width");

    auto f = xi::workflow("measure").call_async(wf.in);  // on the host's call pool
    const xi::CallResult& r2 = f.get();                  // waits; may be repeated
    (void)w; (void)r2;
}
```

- **The result** (`xi::CallResult`) is the callee's outputs (`pack`) or an error:
  `code` is 0 or one of the codes below, `reason` names the cause, and `pack` is
  then a fault pack (`$fault` `workflow_call`, `$fault_detail` = `reason`). Passing
  that pack on keeps failing: an instance or a workflow that gets a fault pack does
  not run and hands the same fault back. A
  failing callee never throws into the caller. Check it: an ignored error is
  silent apart from the log line of a crash.

  | `code` | Meaning |
  |---|---|
  | `XI_WF_CALL_BAD_IO` (−999006) | the same I/O check as a triggered run: `missing_input:` / `bad_type:` / `missing_output:<key>` |
  | `XI_WF_CALL_CRASHED` (−999002) | the callee crashed or threw; also logged with the caller's `run_id` |
  | `XI_WF_CALL_NOT_DECLARED` (−999101) | no such `XI_WORKFLOW` (a legacy `XI_INSPECT_ENTRY` `main` has no pack I/O and is not callable) |
  | `XI_WF_CALL_CYCLE` (−999102) | recursion, see below |
  | `XI_WF_CALL_CANCELLED` (−999103) | cancelled before it produced its outputs. A cancelled callee that declares no outputs always reports this: nothing tells that it completed. A wrong input or output type stays `BAD_IO`. `commit_failed`: refused because a config commit failed half way and dispatch is stopping |
  | `XI_WF_CALL_NO_RUN` (−999104) | called outside a live run (a `spawn_worker` body, a static) or on a host without calls |
  | `XI_WF_CALL_QUEUE_FULL` (−999105) | `call_async` only: this run already has 256 unfinished calls |
  | `XI_WF_CALL_FAULT_INPUT` (−999106) | the input is a fault pack (`fault_input:<$fault>`); `pack` is that fault, with this hop in `$prov` |

- **The verdict stays the caller's.** Only the triggered run emits a `run_result`.
  What the callee passes to `xi::result()` comes back as `has_verdict` / `verdict` /
  `verdict_msg`; the caller decides what to do with it. A call takes no `wf_seq`
  and does not move the callee's `state` (`list_workflows` counts `calls`).
- **A failed call takes back its sink commands.** What the callee (and anything it
  called) staged with `use(sink).push()` is dropped when the call returns an error,
  so a crashed or rejected callee never actuates. Commands of the caller and of
  successful calls stay. A `process()` / `exchange()` on an ordinary instance has
  already happened and is not undone.
- **The callee sees the caller's run:** the same `xi::run_id()`, frame path and
  trigger identity (`wf.t.is_active()` is false when the run has no trigger);
  `wf.in` is the pack you passed, not the trigger's. Instances
  it uses count as used by the caller too (health, switch scope, `wf_gen`).
- **No recursion.** A call to a workflow that is already on the call chain
  (directly or through others, sync or async) is refused at once with
  `call_cycle:a>b>a`. The body does not run.
- **`call_async`** runs on a bounded host pool (half the cores, 2 to 8 threads) and
  never on the calling thread. A run may have 256 unfinished calls; the next one is
  refused at once with `XI_WF_CALL_QUEUE_FULL`: collect results first, or use
  `call()`. `get()` on a call no thread has started runs it on the waiting thread,
  so nested async calls do not deadlock. `ready()` does not wait for a running call;
  polling it inside an async call adds a pool thread when all are busy, so a child
  always gets to run. `get()` on a temporary future returns the result by value. The callee may run in parallel with the caller and with itself: guard
  its statics. `use(sink).push()` is rejected in an async call, as in `xi::async`;
  return the pack and push it from the caller.
- **`f.cancel()`** affects only that call and what it called in turn. A call not yet
  started never runs; a running one must poll `xi::cancellation_requested()`, and
  what it starts after the cancel does not run either. If it finishes with complete
  outputs anyway, you get them.
- **An async call ends with the run (or call) that started it.** Dropping the
  handle cancels it; whatever is still open when the starter ends, also by crashing,
  is cancelled and waited for. A callee that does not poll delays the end of the run.

### Workflows block — subscriptions and `$tag`

`project.json` may route triggered frames to workflows by **subscription**
([production-ready-core §1.2 "Two ways in"](../roadmap/production-ready-core.md#two-ways-in)):

```json
"workflows": {
  "top_insp":  { "subscribe": [{ "source": "cam0", "tag": "top" }],
                 "max_parallel": 2, "queue_depth": 8, "overflow": "drop_oldest",
                 "result_order": "arrival", "thread_priority": "high" },
  "side_insp": { "subscribe": [{ "source": "cam0", "tags": ["side"] }], "group": "bulk" },
  "audit":     { "subscribe": [{ "source": "cam0" }, { "source": "cam1" }] }
}
```

- **Fan-out without copy.** One emit from `cam0` goes to every workflow whose
  subscription accepts it. Each gets a reference to the **same** sealed pack
  (one `retain` per extra subscriber), never a copy. One physical camera = one
  source instance subscribed by many workflows.
- **One lane per workflow.** Each listed workflow gets its own dispatch lane:
  bounded queue, overflow policy, workers. The lane fields are the
  [dispatch-group fields](#parallel-dispatch-parallelismdispatch_threads)
  (`max_parallel` — alias `dispatch_threads` — `queue_depth`, `overflow`,
  `result_order`, `thread_priority`, `min_interval_ms`, `cpu_affinity`). A lane
  starts from the project `parallelism` defaults; `"group": "<name>"` copies that
  `parallelism.groups` entry (a group **is** a lane config); then the workflow's
  own fields override (a workflow's `cpu_affinity` replaces the template's;
  `[]` clears it). A workflow key may appear once (a repeated key is rejected
  with an open warning). A slow workflow drops (or, with `block`, back-pressures
  the shared source — and so every other subscriber of it) on its own lane only;
  a fast one keeps every frame. Drops are `XI_SYS_DROPPED` results tagged with
  that workflow and its `wf_seq`.
- **`$tag` filter.** A source may stamp the reserved pack key `$tag` (a `str`)
  on each frame, e.g. the light channel of a two-light camera (`mock_camera`'s
  `tags` config cycles one). A subscription with `tag` / `tags` receives only
  frames whose `$tag` equals one of them (exact, case-sensitive; untagged frames
  never match); no `tag` = every frame. The host reads `$tag` only when a
  subscription of that source filters. A malformed filter (`tag` not a
  non-empty string, `tags` not a non-empty array of them) rejects that
  subscription with an open warning — it never degrades to "every frame".
- **Every subscriber reports.** Each workflow run emits its own `run_result`
  (`workflow` + `prov.wf_seq`, gapless per workflow); `state: running` means that
  workflow's lane is active (the engine is started). A frame no subscription
  accepts is released at once and counted in `dispatch_stats.unrouted_lifetime`.
- **What changes with the block.** Routing is by subscription only: the source
  `group` field and `default_group` are not used for routing (groups still serve
  as lane templates). Timer ticks (`set_timer_fps`) are the generic source
  `$timer`: subscribe a workflow to `{"source": "$timer"}` to receive them (none
  subscribed = ticks are discarded). A
  subscription to a workflow the active script does not declare is **not
  routed** (no lane, frames count in `unrouted_lifetime`); the names are listed
  in the `compile_and_load` reply (`unrouted_workflows`, plus a `warn` log) and
  in `dispatch_stats.unrouted_workflows`. `map` (input key renaming, a
  per-subscription field) is not supported yet (warned at open). Renaming a
  source instance renames it in every subscription (in memory and in the saved
  block). The block is read at project open; edit it and reopen.
- **A project switch unloads the script.** `open_project` / `create_project`
  unload the active script, so the new project never runs the previous
  project's inspection logic; nothing runs until its own script is compiled.
- **No block = legacy, unchanged.** `main` is subscribed to every source;
  `parallelism.groups` + the source `group` field keep routing exactly as before
  (each group lane runs `main`; a group entry's `dispatch_threads` stays ignored
  — only `max_parallel` sets its workers).

---

## Lifecycle

```
              ┌──────── on save (auto) ─────────┐
              │                                 ▼
[user edits]→[host compiles via cl.exe]→[load DLL]
              │                                 │
              │                  on cmd:run     ▼
              │              ┌─ XI_INSPECT_ENTRY(t, frame) ┐
              │              │  │                          │
              │              │  ├ xi::use(...)             │
              │              │  │   .process(...)          │
              │              │  ├ xi::Param<T> reads       │
              │              │  └ xi::result(code, msg)    │
              │              └────────────────────────────┘
              │
              └─ on next save: ─→ kv_get() (mp bytes) ─→ unload DLL ─→
                 load new DLL ─→ kv_set(mp bytes) ─→ restore params ─→ ready
```

State that survives the reload:
- `xi::kv()` canonical-mp bytes (persisted by `xi_script_kv_get` /
  `xi_script_kv_set` — the sole cross-frame state channel, see *`xi::kv()`* below).
- `xi::Param<T>` values (replayed by `xi_script_set_param`).

State that does NOT survive:
- Static / global C++ objects in your script (the DLL is unloaded).
- Anything you stored in plain heap.

If you need persistence, write to `xi::kv()`.

---

## `xi::use` — calling plugins

The host owns instances; the script proxies to them via `xi::UseProxy`.

```cpp
auto& det = xi::use("detector0");
xi::ScriptPackBuilder b;
b.add_image("frame", img);
b.add_i64("t", 50);
auto out = det.process(b.seal());       // drives det's xi.pack@1 door
```

`UseProxy` exposes `process(ScriptPack)`, `push(ScriptPack)`, and
`exchange(string)`. `process()` is the request-reply chain — it returns the
door's reply pack; `push()` feeds a **sink** fire-and-forget (see
[expose](#surfacing-output--the-expose-plugin)).

### What `process()` returns when there is no result

`process()` fails closed: whatever kept the instance from answering comes back as a
[fault pack](../contracts/fault.md), so `is_fault()` is true. `fault_reason()` says why,
`fault_key()` and `src()` name the instance:

| `fault_reason()` | What happened |
|---|---|
| `instance_missing` | no instance of that name |
| `instance_crashed` | `process()` crashed or threw on this frame |
| `instance_quarantined` | out of service: after a crash with `on_fault: "refuse"`, or its config was refused |
| `instance_recovering` | it crashed and is being rebuilt (`on_fault: "reinit"`) |
| `instance_no_pack_door` | the plugin has no `xi.pack@1` door |
| `instance_is_sink` | it is an output: use `push()` |
| `instance_failed` | its door returned the hard-failure null handle |
| `instance_commit_failed` | held, because a config commit failed half way or dispatch is stopping |
| `instance_no_host` | this host does not wire `process()` |

Any other reason is the plugin's own (`missing_input`, `not_taught`, ...) or came in with the
input: a fault pack that you pass on never enters the next plugin.

Two answers carry no data and are **not** faults:

- The input pack was empty (`!in.valid()`): nothing was asked, and the result is empty too
  (`!out.valid()`).
- The plugin ran and wrote nothing: `out.valid()`, without entries. A source whose door is
  only a tick answers like this.

**The check to use.** `if (!out)` is true for an empty pack and for a fault pack, and
`fault_reason()` says which:

```cpp
auto out = xi::use("det0").process(in);
if (!out) { xi::ng(9, std::string(out.fault_reason().value_or("no answer")).c_str()); return; }
auto count = out.get_i64("count");                  // required: a missing value is an NG
if (!count) { xi::ng(9, "det0 gave no count"); return; }
```

`is_fault()` alone misses only the empty pack. `out.valid()` asks something else: is there a
pack at all? A fault pack is one, so use `valid()` where you hand a pack on and the next one
should see the fault. Scripts written before 2026-12-17, when these failures gave an empty
pack, keep working with `if (!out)` after a recompile; one that checks `!out.valid()` must
change to `!out`.

`value_or(...)` is for values that only go to a log or a display. `xi::workflow(..).call`
follows the same rule: a failed call has `code != 0` and its `pack` is a fault pack; a call
that worked but set no output gives an empty one.

`xi::use` works seamlessly across script reloads: the proxy
re-resolves to the host's current instance after each load.

> **`xi::use("name")` vs `xi::Instance<T>` — two distinct tools, not two ways to
> do one thing.** `xi::use("name")` reaches a **host-registered** instance (created
> via the UI / `cmd:create_instance`, owned and persisted by the host) — this is
> the normal path and comes in through the `xi/xi.hpp` umbrella. `xi::Instance<T>`
> is a **script-owned** instance you declare and own *inline* in the script — an
> advanced capability you opt into explicitly with `#include <xi/xi_instance.hpp>`
> (it is no longer auto-included by the umbrella). Reach for `xi::use` first; use
> `xi::Instance<T>` only when you deliberately want the script to own the instance.
> `if (handle)` is false, and using it throws, while its saved def lacks an
> [asset](../reference/assets.md).

Image sources are ordinary plugins too — they don't sit behind a pull/`grab`
API. A source seals a pack and emits it (a pack-mode source emits a sealed pack),
and the script reads the resulting frame from `t.pack()` (see *Triggers /
multi-camera* below), not by polling the source proxy.

---

## `xi::Param<T>` — tunable parameters

Declared at file scope. Host syncs them to the UI panel and persists in
`project.json`.

```cpp
xi::Param<int>    thresh { "threshold", 128, { 0, 255 }   };
xi::Param<double> sigma  { "sigma",     2.0, { 0.1, 10.0 } };
xi::Param<bool>   invert { "invert",    false             };

XI_INSPECT_ENTRY(t, frame) {
    int th = thresh;           // implicit cast to T
    if (invert) {/*…*/}
}
```

When the user drags a slider, `cmd:set_param` updates the value; the
next `cmd:run` picks up the new value. No compile.

`xi::kv()` is flat and typed, so it is not the place for richer config. For
nested/structured config (arrays, sub-objects), carry it as a nested `add_mp`
subtree in a pack, or expose it through a plugin's `get_def` / `set_def`.

---

## Output channels at a glance — which one do I use?

Historically a script had six-plus ways to emit something (VAR, EMIT, result,
status, expose, emit_binary). That is now **two blessed surfaces** plus one
operator-status side-channel. When you ask *"how do I show this value?"* the
answer is almost always **expose**:

| I want to… | Use | What it is |
|---|---|---|
| Ship the run's **pass/fail verdict** (one per run) | `xi::result(code,msg)` / `xi::ok(...)` / `xi::ng(...)` | The single verdict record MES/PLC/HMI consume. Exactly one per run, last-write-wins. |
| Show **any other value or image** (scores, counts, previews, debug channels) | `xi::use("expose").push(pack)` | The official observational data-out surface. Build a pack with `xi::ScriptPackBuilder`, tag `"$channel"`, push. |
| Set the operator-facing **"what am I doing right now"** string | `xi::status("...")` | One sticky, human, last-write-wins status line (`xi_status.hpp`). Not a value, not a log. |
| Write a diagnostic **log line** | `host->log(...)` / plugin `log_*` | Event stream for debugging, not UI values. |

Everything else is legacy: **`VAR` / `EMIT` were removed** (they no longer
compile — `C3861` — see below), and the old
per-key `VAR`/`vars`/JPEG-preview wire paths are gone. There is **no** author-facing
`emit_binary` verb to reach for — image output rides on the `expose` pack.

## Surfacing output — the `expose` plugin

VAR used to ship per-run values/images to a viewer panel; that path was removed
from core. The shipped replacement is the **`expose` plugin** — the official
script data-out surface: build a pack with `xi::ScriptPackBuilder`, tag it with a
**channel id**, and push it. A UI tabs between channels — per stage / per thread /
per camera. There is **no special header and no macro** — `expose` is a declared
**sink** you feed via the generic `xi::use("expose").push(pack)`:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    // ... compute img, score ...

    xi::ScriptPackBuilder r;
    r.add_str("$channel", "bright");            // channel id (string) — reserved key
    r.add_i64("$seq", (int64_t)xi::run_id());   // ordering identity, producer-stamped
    r.add_i64("frame", frame);                  // a value
    r.add_f64("score", score);                  // a value
    r.add_image("edges", img);                  // an image, tagged by key

    xi::use("expose").push(r.seal());           // fire-and-forget sink feed
}
```

- **The pack *is* the payload.** Build it with `xi::ScriptPackBuilder`
  (`add_i64`/`add_f64`/`add_str`/… for values, `add_image(...)` for images).
  **Display order = the pack's own key order** — insertion order is preserved, so
  fields render top-to-bottom in the order you wrote them. No `__LINE__` /
  `$layout` machinery.
- **`"$channel"`** (reserved key, a string) selects the output channel; it is
  **created implicitly** on first send — no pre-declaration. Stamp **`"$seq"`**
  yourself with `xi::run_id()` before you seal — the host never stamps a sealed
  pack (it is immutable), and `$seq` is the ordering identity `expose` reads.
  Multiple channels per run is fine — build another pack with a different
  `"$channel"` and `push()` again.
- Image entries are previewed for the live wire through the `xi.jpeg.encode`
  capability (an `imgcodec` instance; without a provider `expose` reports
  itself degraded and falls back to raw pixels). Whether a buffer attached under
  two keys is encoded only once depends on the encode/egress path in use — do
  not rely on it (*unverified for the v3 capability path*).

> **`expose` is an ordered output sink.** Its `plugin.json` declares
> `"sink": true`, so under parallel dispatch (`parallelism.dispatch_threads > 1`)
> the host **stages** each `use("expose").push(...)` and delivers it after the inspect,
> one run at a time per worker. Frames reach a sink **in arrival order only** when the
> lane has one worker or `"result_order": "arrival"` ([below](#parallel-dispatch-parallelismdispatch_threads));
> the default `"completion"` delivers them as the workers finish. Opening a project with a
> sink, several workers and `"completion"` gives a warning. The pack's own
> producer-stamped `$seq` carries the ordering identity. Any plugin can be a sink the same
> way — see [`../reference/c-abi.md`](../reference/c-abi.md).
>
> Feeding a sink is `push()`, not `process()`: calling `process()` on a declared
> sink is **rejected** (a fault pack `instance_is_sink` + a once-per-name log
> naming the fix), because a staged sink has no reply yet. `process()` is the reply
> chain; `push()` is the sink feed.
>
> **Was it delivered?** `push()` returns false when the target is missing, has no pack door
> or is held. A sink that then crashes, is out of service or answers with a fault fails after
> your script has returned. Both show in the run's [`run_result`](../reference/ws-protocol.md):
> `"undelivered": ["plc0"]`, and as `undelivered` on the instance in `get_health`, whose state
> is `degraded` until the target takes a pack again. The verdict code stays what the script set, so a consumer that acts on the verdict must look at
> `undelivered` as well. A sink that never returns trips the [watchdog](./debug.md).

> **Legacy `VAR` / `EMIT`?** They no longer surface anything. See
> [Appendix: legacy `VAR`/`EMIT`](#appendix-legacy-varemit-compatibility) at the
> end of this guide — new scripts should ignore them and use `expose` above.

## `xi::result(code, msg)` — the one per-run verdict

`xi::result` ships the **single verdict record** for the run — the thing MES /
PLC / the HMI verdict-yield cards consume. It is the one script-output path that
remains live in core (VAR/EMIT no longer surface anything — see above). Exactly
one Result per run (last write wins); a run that calls no `xi::result` defaults
to `0` (NA).

```cpp
#include <xi/xi_result.hpp>

XI_INSPECT_ENTRY(t, frame) {
    if (chip > 0.3)      xi::ng(2, "edge chip > 0.3mm");   // code -2  (ng2)
    else if (smudge)     xi::ng(1, "surface smudge");      // code -1  (ng1)
    else                 xi::ok(1, "clean");               // code +1  (ok1)
}
```

Code convention: **sign = verdict, magnitude = sub-class** — `>0` ok-class,
`0` NA/none, `-1…` ng-class. The band `<= -990000` is **reserved** for framework
system-fails (a dropped frame is auto-emitted as `XI_SYS_DROPPED`); if a script
passes a code in that band the host records the run as NA (`0`) and **logs a
warning naming the bad code** (it doesn't silently fake a verdict). The host emits
a `run_result` event per run (and one
per *dropped* trigger, so the stream has no gaps). Full spec + the system enum:
[`../roadmap/run-result.md`](../roadmap/run-result.md).

### `xi::result_attach(pack)` — hand the result pack to a saver

```cpp
auto out = xi::use("det0").process(t.pack());
xi::result_attach(out);          // travels with this run's run_result event
if (out.is_fault()) xi::ng(9, "det0 gave no result");
else                xi::ok(1, "measured");
```

A plugin subscribed through [`xi.events@1`](../reference/c-abi.md#66-xievents1--in-process-event-subscription)
receives the pack with the `run_result` (zero copy) and can save its images or record
its values without being called from the script. The last attach of a run wins; an
empty pack detaches. The host holds the pack for a bounded window only (the last
`ring_size` events, at most `pack_ref_bytes`, 256 MiB by default), so the saver must
keep up. WS clients see only the pack id. It returns `false` off a run. In a called
workflow it has no effect: return the pack to the caller instead. A run that does not
call it pays nothing.

To be able to [reproduce a frame offline](./save-bundle.md), attach the **input** pack
first thing: `xi::result_attach(t.pack())`, in a workflow `xi::result_attach(wf.in)`.
`record_save` with a `bundle_dir` then saves it with the config of the run.

## Step markers (`XI_STEP`)

> **Experimental — API may change.** Branch `feat/step-map` (Step Map P0 → P3);
> `xi_step.hpp` carries the same `EXPERIMENTAL` banner. This section describes
> the P0 header. The trace it sends, `xi.trace/1`, is frozen in
> [`../roadmap/step-map-ui/contract.md`](../roadmap/step-map-ui/contract.md) §2;
> the design is [`../roadmap/step-map-and-hmi.md`](../roadmap/step-map-and-hmi.md).
> The VS Code panel that draws it is being rebuilt (P2). Its UI language
> (panel, CodeLens, step-scan warnings in Problems) is the setting
> `xinsp2.stepMap.language` (`auto` follows VS Code: Chinese → 繁體中文, else
> English); your step, scope and check names are always shown as written.
> While the line runs, the panel jumps to each NG run's failing step and
> iteration (`跟隨 NG` / `Follow NG` toolbar toggle, setting
> `xinsp2.stepMap.followNg`, default on); it waits 5 s after you click the map
> or move the editor cursor, and never jumps during replay.

Mark regions of the script as named **steps**, loops as **iteration scopes**, and
attach values and pass/fail **checks** to the step that is running. Each run
produces a trace: which steps ran, in what order, for how long, with what values,
and which check decided the verdict.

```cpp
#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
    XI_TRACE_RUN();                                   // FIRST statement: owns trace + verdict
    XI_STEP("取像");
    auto img = load(t);
    xi::show("img", img);                             // image: an index entry, no pixel copy
    xi::show("exposure_us", 1200);

    if (!img) {
        XI_STEP("補光重拍");                           // runs only on a missing frame
        img = retake(t);
    }

    for (auto& slot : xi::each("slot", slotRois)) {   // scope: slot[0], slot[1], ...
        XI_STEP("找零件");
        auto parts = findParts(img, slot);
        for (auto& part : xi::each("part", parts)) {  // nested: slot[i]/part[j]
            XI_STEP("量測");
            double w = caliper(img, part);
            xi::show("w", w);
            XI_STEP("判定零件");
            xi::check("寬度", w, xi::in_range(wMin, wMax), {.code = 2, .unit = "mm"});
        }
    }
    XI_STEP("回報");
}   // the guard closes the open step, writes the verdict (auto), sends the trace
```

**API**

| Call | Meaning |
|---|---|
| `XI_TRACE_RUN(opts?)` | RAII guard, first statement of the entry. Options below. `XI_STEP_RUN()` is an alias for one release. |
| `XI_STEP("name")` | Close the open step of the current scope, open `name`. Plain `"…"` UTF-8 literal only (`u8"…"` does not compile). |
| `xi::step_end()` | Close the open step; time after it belongs to the scope. |
| `auto v = xi::step("name", [&]{ …; return x; })` | A step that ends exactly when the lambda returns (or throws: `error`). |
| `for (auto& x : xi::each("name", range))` | Iteration scope `name[i]`. An rvalue range is owned by the adaptor. |
| `xi::each_index()` / `xi::iter_label("A1")` | Index of the innermost iteration (-1 outside); a label for the current iteration. |
| `xi::each_parallel("name", range, fn)` | Like `xi::parallel_for` over a random-access range; each task runs inside its `name[i]` scope. |
| `xi::step_context()` + `xi::StepScope s(ctx)` | Carry the current scope into an `xi::async` task. |
| `xi::show("key", v)` | Number, bool, string (≤ 63 bytes), small number array (≤ 8), or `xi::Image`. |
| `xi::check("name", v, rule, {.code, .unit})` | Rules `xi::le/ge/lt/gt/eq(x)`, `xi::in_range(lo, hi)`; a bare `bool` needs no rule. Returns pass. `xi::Param` limits convert implicitly. |

`XI_TRACE_RUN({...})` options:

| Option | Default | Meaning |
|---|---|---|
| `.auto_verdict` | `true` | write the verdict when the script wrote none (below) |
| `.level` | `xi::trace::summary` | `off` / `summary` / `full` for an OK run on the product path (`summary` = tables, iterations and verdict without the step entries of an OK run). A live viewer (the step map panel, CodeLens) always gets `full`. `off` is truly off: nothing is sent, not even for NG or a crash; the verdict is still written. |
| `.full_on_fail` | `true` | an NG or error run (a failing check counts, even when the script wrote OK) is sent `full` |
| `.ok_max_hz` | `10` | OK runs are sent at most this often per destination (`<= 0`: every run); NG and error runs always |
| `.product_sink` | none | an instance name that receives the trace pack every run (for `record_save`, the HMI NG log), subscribed or not |
| `.max_steps` | 0 | cap on step entries (0 = 2048) |

**Rules**

- **Boundaries.** A step runs from its marker to the next marker that *executes*
  in the same scope, `xi::step_end()`, or the end of the scope. C++ blocks do not
  matter: a marker inside an `if` stays open after the block. Entering an
  `xi::each` closes the parent scope's open step, so `找零件`'s time never includes
  the `part` loop; the time before the first inner marker belongs to the scope.
- **Flat.** Only `xi::each` / `xi::each_parallel` create a level. An iteration
  opens when its element is fetched (no phantom `slot[3]` after the last
  element) and closes on the next element, on `break`, or on an exception.
- **Identity is the site** (file + line). Two markers with the same name are two
  sites (the panel numbers them `name#2` in source order). A site that runs again
  inside one iteration (a retry loop, a helper called twice) gets occurrence
  `~2`, `~3`… A helper called from two scopes is one site line in two scopes.
- **Names** must not contain `/ [ ] # : ~ |`; the runtime escapes them (and `%`)
  as `%XX` and never fails. Chinese names are fine.
- **Status** per step: `error` (an exception left it) > `ng` (a check in it
  failed, or an NG verdict was written while it was open) > `ok` (it has checks
  and all passed) > `ran`. An iteration takes the worst status under it.
- **Verdict.** Every `xi::ok/ng/result` write of the run is counted (worker
  threads too). With `.auto_verdict` on and **no** script write, the guard writes
  `xi::ng(code, "<path>:<check> <value> <failed rule>")` from the first failing
  check in execution order (e.g. `slot[1]/part[1]/判定零件:寬度 6.31 ∉ [5.80, 6.20]`,
  run_result code `-2`), else `xi::ok(1, "OK")`. A check without `.code` uses 1
  and warns once. If the script wrote anything, the guard writes nothing; a
  script OK with a failing check is marked `check_failed_but_ok` in the trace and
  logged (WARN, at most once per 2 s per check), a script NG with every check
  passing is logged too. A crashed run gets no verdict from the guard (the host
  records `XI_SYS_CRASHED`).
- **Workers.** A marker, check or show on a worker with no installed scope (an
  unscoped `xi::async`, a raw `xi::parallel_for` body, an OpenMP region) goes to
  the `<async>` scope. A late write from a task that outlives the run is dropped.

**Output and cost**

- **Who receives it.** While some client subscribes `xi.steps` on the sink
  (`expose` by default; `#define XI_STEP_SINK "name"` identically in every file,
  before the first include), the guard pushes one pack per sent run: `$channel` =
  `xi.steps`, `$seq` = `xi::run_id()`, str `trace` (the `xi.trace/1` JSON), str
  `level`, str `run_uid`, i64 `verdict`. Nobody subscribed → nothing is built.
  `.product_sink` receives the same pack, subscribed or not. The transport
  (levels, rate, gating, images, the crash command) is
  [`xi_step_transport.hpp`](../../backend/include/xi/xi_step_transport.hpp).
- **Demand gating.** expose hands out, once, the address of its gate word
  (`{"command":"gate"}`); each run reads its generation (one load) and re-asks
  the subscribed set only when a client subscribed or unsubscribed. A sink
  without a gate word: `xi.steps` is treated as subscribed, asked again at most
  once per second.
- **Images.** `xi::show("img", image)` records `[step, key, "image", w, h]`.
  Pixels are copied only while the concrete channel `xi.show:<step path>` (for
  example `xi.show:slot[1]/量測`) is subscribed: one pack to `xi.ui.egress`
  (`$channel`, `$key`, `$seq` = run, `run_uid`, `site` = the step's marker
  `file:line`, the image), which encodes it and hands it to expose. A `#n` in
  the subscription is ignored (the runtime cannot know it); `site` tells the
  sites apart.
- **Exceptions.** The host drops a crashed run's staged pushes, so the guard sends
  the partial trace (`crashed: 1`, `verdict: null`, the throwing step `error`) at
  once through expose's `publish_diag`, encoded into a buffer preallocated with
  the arena (no allocation on unwind), and logs one short WARN line,
  `xi.steps: run N threw in step "slot[0]/量測" (inspect.cpp:29)`, throttled to one
  per 2 s per step.
- **Cost** (ctest `xi_step`, Release): `XI_STEP` 31–46 ns, `xi::check` 22–31 ns,
  `xi::show` 17–19 ns, an unsubscribed image show 13–20 ns, a whole unsubscribed
  run with 3 markers under 0.5 µs, encoding + pushing 150 step entries 25–39 µs.
  No allocation on the steady-state path; per-run state lives in an arena from a
  pool of 16 (a 17th concurrent run is not traced, with one warning).
- **Misuse fails loud.** `XI_STEP` outside a traced run is ignored and warned
  once per marker; a nested `XI_TRACE_RUN()` (a helper, a worker of a traced run,
  parallel code) is ignored with a warning.

## Reading a frame from disk

The host still hands the script a `frame_path` per `cmd:run` (the Python
SDK's `c.run(frame_path=...)`), readable via `xi::current_frame_path()`:

```cpp
#include <xi/xi.hpp>

XI_INSPECT_ENTRY(t, frame) {
    if (auto f = t.pack()) {                        // decoded frame rides the pack
        if (auto img = f.image_blob("frame")) { /* ... pipeline ... */ }
    }
}
```

There is **no in-script decode** — the old `xi::Image` decode call was removed
at THE CUT. Turning a file path into pixels is the `xi.image.decode`
capability's job (provided by an `imgcodec` instance in the project, or a
machine-wide `--autoload-lib` provider). For a `cmd:run` with a `frame_path`,
the **host** does this for you: it decodes the file through the capability and
injects the image into a sealed pack under the key `"frame"` (plus any
top-level scalar `meta` entries) — so your script's code path is identical to a
live camera: read `t.pack()`. With no decode provider in the deployment the
frame is simply not injected (the trigger pack has no `"frame"` entry).

If the run was started with no `frame_path` arg, `current_frame_path()`
returns an empty string. Supported formats (PNG / JPEG / BMP / TGA / GIF / PSD /
HDR / PIC) are whatever the `imgcodec` provider decodes; the decode engine lives
in the plugin, not the script DLL.

(To view a frame back in a UI, push a pack carrying it to the `expose` plugin
with `r.add_image("name", ...)` — see
[Surfacing output](#surfacing-output--the-expose-plugin).)

---

## `pack` — the universal container

One sealed, keyed, typed table — images, scalars, strings, binary, and nested
msgpack subtrees all live in the same `key → (type, bytes)` map, with no
image/metadata split. It is the input + output of a plugin's pack door, the
trigger's payload (`t.pack()`), and what you push to a sink. **Read** it as a
`xi::ScriptPack` (from `t.pack()` or a door reply); **build** one with
`xi::ScriptPackBuilder`.

```cpp
#include <xi/xi_script_pack.hpp>

// ---- read (a ScriptPack: t.pack(), or a door reply) --------------------------
auto f = t.pack();
// `if (!f)` = no pack, or a fault pack: check it BEFORE reading, and keep the reason
if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }
auto    n  = f.get_i64("count");                   // typed, std::optional, nullopt on miss
if (!n) { xi::ng(9, "no count"); return; }         // the verdict needs it: a miss is not a 0
bool    ok = f.get_bool("pass").value_or(false);   // a miss must fall on the NG side
auto    im = f.image_blob("binary");                // std::optional<ImageBlobView>
auto    lbl= f.get_str("label");                   // std::optional<string_view>

// Nested tree (ONE canonical-msgpack subtree, read with xi::mp::Reader):
if (auto pts = f.get_mp("points")) {
    xi::mp::Reader rd(pts->data(), pts->size());
    // ... walk the array/map ...
}

// ---- build (a ScriptPackBuilder → seal into a first-class ScriptPack) --------
xi::ScriptPackBuilder b;
b.add_i64("count", 5);
b.add_bool("pass", true);
b.add_image("binary", img);
xi::mp::Writer roi;                                // one nested subtree
roi.map(2); roi.key("x"); roi.int_(3); roi.key("y"); roi.int_(4);
b.add_mp("roi", roi);
auto out = b.seal();                               // empty ScriptPack if a rule was violated
```

Every `add_*` returns `bool` (accepted); a violated pack rule makes `seal()`
return an empty ScriptPack — never a crash. Reserved `$`-prefixed keys carry
routing and provenance: `$channel` (sink routing), `$seq` (ordering),
`$fault`/`$fault_key`/`$fault_detail` (the fail-loud error path — `is_fault()`,
`fault_reason()`), `$src`/`$prov` (producer + hop chain). A sealed ScriptPack
holds its own ref on the host pack, so it is safe to hold past the dispatch and
**capture by value into `xi::async` / `xi::parallel_for`**. Enumerate an unknown
pack with `f.for_each([](std::string_view key, int32_t tag){ … })`, or read a
declared keyset compile-checked with `f.typed<Schema>()`.

---

## `xi::async` — parallel ops

```cpp
auto fa = xi::async([&]{ cv::Mat g; cv::cvtColor(src, g, cv::COLOR_RGB2GRAY); return g; });
auto fb = xi::async([&]{ cv::Mat b; cv::GaussianBlur(src, b, {0,0}, 2.0); return b; });
auto [g, b] = xi::await_all(fa, fb);    // tuple<cv::Mat, cv::Mat>
```

Wrap the cv:: call in a lambda so `xi::async` can capture by value /
reference as needed. `Future<T>` is consumed once; reuse compiles to an
error.
SEH-translated, so a segfault inside a parallel branch surfaces as an
exception at the await site rather than crashing the backend.

### Operator parallelism — picking a tool

| You want | Use | Needs a flag? |
|---|---|---|
| Run several independent operators at once | `xi::async` (above) | no |
| Parallelize one operator's inner loop | `cv::parallel_for_(cv::Range(0,h), …)` — uses OpenCV's thread pool | no |
| A parallel pixel/row loop, **fault-safe** | `xi::parallel_for(n, body)` (below) — SEH-safe, cancellable, owner-attributed | yes (`/openmp`) |
| Process a list of ROIs/blobs each | `std::for_each(std::execution::par, …)` (`#include <execution>`) | no |

> **A raw `#pragma omp` in your script is rejected at compile time** — write the
> loop through `xi::parallel_for` / `xi::async` instead (both are SEH-safe and
> owner-attributed). See [OpenMP (opt-in)](#openmp-opt-in) for why, and the
> `allow_raw_omp` escape hatch.

### OpenMP (opt-in)

`project.json`'s `"openmp_max_threads"` is a **single knob** that both enables
OpenMP and caps its threads (the cap is built into the switch precisely because
of the oversubscription risk below):

| value | effect |
|---|---|
| `0` / absent | OFF — no `/openmp` (default; production compiles unchanged) |
| `N` (>0) | ON, capped to **N** threads (auto `omp_set_num_threads(N)` at load) |
| `-1` | ON, uncapped (all cores) |

Enabling OpenMP turns on `/openmp` **for `xi::parallel_for` / `xi::async`** — the
blessed wrappers that carry the crash-isolation translator onto worker threads.
You write the parallel loop through them, not a hand-rolled pragma:

```jsonc
// project.json
{ "openmp_max_threads": 4 }
```
```cpp
auto f = t.pack();                           // on the inspect thread
xi::parallel_for(h, [&, f](int y) {          // honours the cap automatically
    /* per-row work */
});
```

The cap is applied for you at DLL load — you don't call `omp_set_num_threads()`.
Links `vcomp140.dll` (in System32; `tools/export_bundle.py` bundles it for AOT).
Right after the DLL loads, the host also runs a one-time **pool warmup**
(pre-spawns the team so the first frame doesn't pay thread creation) and pins
`vcomp140.dll` for the process lifetime. Never start threads (a parallel region,
`std::thread` + join, ...) from a **global/static initializer** in your script:
static init runs inside `DllMain` under the OS loader lock, new threads wait on
that lock, and the script load deadlocks.

> **A raw `#pragma omp` written in your script's own source is rejected at
> compile time** with an error pointing you here (`allow_raw_omp` below overrides
> it). Why: a hardware fault inside a raw omp region runs on a worker thread that
> has **no SEH translator**, so it skips crash isolation and **takes down the
> whole backend**, and any pool image it creates is tagged `owner=0` and leaks
> past the per-script sweep. `xi::parallel_for` / `xi::async` install the
> translator **and** the image-pool owner on every worker, so their faults are
> caught and their images are attributed. (Dropping `/openmp` is not the fix —
> the wrappers are header-only and need it to parallelize.)
>
> **Escape hatch:** if you genuinely need a raw pragma (e.g. a per-loop
> `num_threads` override for IO-wait work) and accept the three worker-thread
> rules below, set `"allow_raw_omp": true` in `project.json`. You then own the
> SEH + owner discipline yourself — the script-load warmup (run by the host right
> after the DLL loads, never from static init) installs a translator on
> the persistent OpenMP team as a best-effort floor, but nested / dynamic / grown
> teams spawn fresh untranslated threads.

Caveat — **oversubscription**: inspects already run in parallel across dispatch
threads, and `cv::` ops are internally multi-threaded, so stacking OpenMP on top
can exceed core count and *slow down*. That's why the switch is a thread cap, not
a bool: for **CPU-bound** work set it around `cores ÷ dispatch_threads` and
**measure** end-to-end throughput, not just single-op latency (see
[`../internals/dispatch.md`](../internals/dispatch.md)).

OpenMP is a **CPU-bound** fork-join model — sizing a thread pool to cores. For
**IO-wait** operators (PLC / network / disk), don't reach for OpenMP: the threads
would just block. Use **`xi::async`** — one task per concurrent wait, not tied to
core count, and SEH-safe + owner-attributed like `xi::parallel_for`. (A per-loop
`num_threads(32)` override that beats the global cap needs a raw pragma, so it
requires the `allow_raw_omp` opt-out — prefer `xi::async` for IO-wait fan-out.)
Keep the global `openmp_max_threads` sized for the CPU-bound default.

### Parallelism safety — three rules for worker threads

Your `inspect` runs on the **inspect thread**. Three pieces of ambient context
live in *thread-local* state on that thread and **do not cross** into the worker
threads `xi::async` / `xi::parallel_for` (or, under `allow_raw_omp`, a raw
`#pragma omp` region) spawn. `xi::parallel_for` / `xi::async` handle all three for
you; a raw region makes them your problem. Get them wrong and the failure modes
range from silent-wrong-output to a backend crash:

1. **Read the trigger's pack on the inspect thread; capture it by value into
   parallel regions.** The explicit `XI_INSPECT_ENTRY(t, frame)` trigger `t` and
   the `xi::ScriptPack` from `t.pack()` are **self-contained** — a ScriptPack holds
   its own ref on the pack (and its pool buffers), so capturing it by value is safe
   on any worker thread. (The legacy ambient `xi::current_trigger()` thunks read
   thread-local host state and are valid *only* on the inspect thread — a worker
   call fails loud; the pack path has no such seam.) Read once, capture by value:

   ```cpp
   auto f = t.pack();                                  // inspect thread
   auto img = f.image_blob("frame");
   xi::parallel_for(rows, [&, f](int y){               // any worker thread
       // f is valid here — the ScriptPack copy keeps the pack + pixels alive
       process_row(img->payload, y);
   });
   ```

   The ScriptPack copy keeps the pack's pool buffers alive for the whole region;
   its accessors touch no thread-local.

2. **A C++ exception must not cross a `#pragma omp` boundary** — OpenMP requires
   it caught inside the same structured block. A hardware fault (access
   violation, divide-by-zero) is *SEH*, not a C++ exception, and a worker thread
   the OpenMP runtime spawned has no SEH translator → an escaping fault
   **terminates the whole backend**.

3. **Pool images created on a worker are tagged anonymous (`owner=0`)** — still
   thread-safe, but outside the per-owner leak sweep, so a genuinely leaked one
   isn't reclaimed until process exit and shows as "anonymous" in
   `image_pool_stats`.

**`xi::parallel_for(n, body)` handles all three for you** — and a hand-written
`#pragma omp parallel for` in your script is rejected at compile time (use this):

```cpp
#include <xi/xi.hpp>      // xi::parallel_for comes in via the umbrella

auto f = t.pack();        // read on the inspect thread
xi::parallel_for(h, [&, f](int y) {
    // runs across the OpenMP pool; faults here are caught and rethrown
    // on the inspect thread, not propagated out of the omp region.
    process_row(y);
});
```

It installs the SEH translator on each worker, polls
`xi::cancellation_requested()` and skips remaining iterations when the
enclosing task's cancel token is flipped (`Future::cancel()` / a dropped
unconsumed `Future`), catches every fault inside the region and rethrows the
first one on the inspect thread, and re-installs the inspect-thread image-pool
owner per worker so parallel-created images stay attributed. `xi::async` already
does the same (SEH + owner propagation) for independent-branch fan-out.

> **Per-run identity is *not* one of these hazards.** `xi::run_id()`,
> `xi::current_frame_path()` and `xi::result()` read the host's explicit
> per-run **RunContext**, which `xi::async` / `xi::parallel_for` /
> `xi::spawn_worker` all propagate — they are correct on any xi-spawned worker,
> and a verdict set from an `xi::async` / `xi::parallel_for` worker **reaches
> the run** (it is no longer silently dropped). A `xi::spawn_worker` worker gets
> its own by-value snapshot: `run_id()` / `current_frame_path()` stay valid even
> if the worker outlives the inspect, while its `xi::result()` is a deliberate
> no-op (a detached worker can't verdict a finished run). Such a worker is no run for a
> `commit_group` either: each `use()` sees the group before or after the commit (it may
> wait for it), but two `use()`s can fall on the two sides. Read what belongs together
> in the run and hand it to the worker. The explicit trigger
> also carries the identity self-contained: `t.run_id()` / `t.frame_path()`.
> Off a run entirely, the free functions fail loud — Debug aborts; Release
> warns once and returns the `0` / `""` sentinel. Needs `/openmp`
(`"openmp_max_threads"` set); without it `xi::parallel_for` runs serially with
identical semantics.

> Raw `#pragma omp` in a script is **rejected at compile time** — the compiler
> error routes you to `xi::parallel_for` / `xi::async`. It is not a style
> preference: a hardware fault in a raw region terminates the whole backend and
> its pool images leak (`owner=0`). If you deliberately opt out with
> `"allow_raw_omp": true`, you own rules 1–3: the script-load **pool warmup**
> installs a translator on the persistent OpenMP team so common-case raw regions
> are covered, but nested / dynamic / grown teams spawn fresh untranslated
> threads — route fault-prone loops through `xi::parallel_for`.

---

## `xi::kv()` — persistent typed key-value state

The single cross-frame state channel: a **flat, typed, mutable key-value store**
— scalar slots (`i64 / f64 / bool / str / bin`) plus an `mp` slot holding one
nested **canonical msgpack** value for rebuilt-each-frame structures. It lives
SDK-side and crosses the host boundary as canonical msgpack bytes — one codec,
byte-deterministic (sorted keys), no JSON anywhere on the path (decision record:
`docs/new_gen/16-script-state-shape.md`).

```cpp
#include <xi/xi.hpp>          // umbrella includes xi_kv.hpp

XI_INSPECT_ENTRY(t, frame) {
    std::lock_guard<std::mutex> lk(xi::kv_mutex());  // needed only with xi::async
    long long n = xi::kv().get_i64("count", 0) + 1;
    xi::kv().set_i64("count", n);
    xi::kv().set_str("last_serial", "A-1042");

    xi::mp::Writer pts;                    // nested structure, rebuilt per frame
    pts.array(1); pts.map(2);
    pts.key("x"); pts.int_(3); pts.key("y"); pts.int_(4);
    xi::kv().set_mp("prev_centroids", pts);
}
```

Typed getters take a default and return it on absent/wrong-type
(`get_i64(key, def)`, …); `has()` / `type_of()` are the strict path; `get_mp()`
hands back the canonical bytes for `xi::mp::Reader`. `set_mp` refuses malformed /
ext-bearing / duplicate-keyed bytes (the same canonical gate as
`ScriptPackBuilder::add_mp`). Use it for cross-frame counters, calibration
results, "have we seen this serial number" caches.

Survives:
- Hot-reload (DLL unload + reload) — the host captures the store from the old DLL
  and restores it into the new one, **in memory** (host exports
  `xi_script_kv_get` / `xi_script_kv_set` — byte-length convention, never
  NUL-terminated).

A result that depends on `kv` cannot be reproduced from a
[save bundle](./save-bundle.md#what-a-bundle-does-not-hold): the store is not in it. If you
need that, add the values the run read to the pack you attach.

Does NOT survive (deliberately — the project boundary reset is pinned by
`qa_param_state_isolation`):
- Backend restart (the store is never written to disk).
- Project open/close (a fresh project starts from its own defaults).

### Schema versioning + migration across a code change

By default a hot-reload that **changes the shape** of the store would let the old
DLL's persisted bytes default-fill the new shape incorrectly. Guard against it by
declaring a **schema version** at file scope — bump it whenever the shape changes:

```cpp
XI_KV_SCHEMA(2);              // this script's kv shape is version 2
                              // (read back by xi_script_kv_schema_version)
```

On reload the host compares the saved version to the new one; on a **mismatch** it
**drops** the store (emits `event:state_dropped` carrying `"store":"kv"`) rather
than restore a mismatched shape. Version `0` (absent) means "unversioned" —
blind-restore.

If you want cross-version **continuity** instead of a drop, register a migrator —
the same discipline as Erlang's `code_change/3`. It runs in the NEW DLL (which
alone knows both shapes) and gets the old store **already parsed** into a `xi::Kv`
(no string-wrangling — the host calls the script's `xi_script_kv_change` export):

```cpp
namespace { static int _mig = [] {
    xi::set_kv_migrate([](const xi::Kv& old, int from, int to)
                           -> std::optional<xi::Kv> {
        xi::Kv out;
        out.set_i64("frames", old.get_i64("count", 0));   // rename, carry value
        out.set_i64("migrated_from", from);
        return out;               // std::nullopt to DECLINE -> host drops
    });
    return 0;
}(); }
```

Register it at static-init time (it runs at DLL load, before the host's first
restore). The migrator must be **pure** w.r.t. the call — it must not read live
`xi::kv()`, which has not been restored yet. On success the host restores the
migrated store and emits `event:state_migrated` (also carrying `"store":"kv"`).
Live proof: `qa/qa_kv_reload`.

---

## Triggers / multi-camera

For multi-camera setups, a "gathering" plugin captures from N cameras and emits
**one pack carrying N named images**; the host dispatches one inspect call per
pack. There is no bus correlation step — the gathering plugin decides what
makes up a complete frame set before it emits.

Inside the script:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    if (!t.is_active()) return;
    auto f = t.pack();
    if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }

    auto left  = f.image_blob("cam_left");
    auto right = f.image_blob("cam_right");
    if (left && right) { /* stereo_match(*left, *right) ... */ }
}
```

The `is_active()` guard matters for runs without a frame: a plain `cmd:run`, and
the synthetic timer ticks when the project configures them
(`runtime.timer_fps`, `$timer`). They arrive with no pack attached
(`is_active() == false`, and `t.pack()` is empty); without the guard your script
would read a nullopt frame.

See the `synced_stereo` reference plugin for a worked gathering source.

### `xi::Trigger` accessors

| Accessor                  | Returns                                                               |
| ------------------------- | --------------------------------------------------------------------- |
| `t.is_active()`           | `false` for synthetic timer ticks; `true` once a real event landed    |
| `t.id()` / `t.id_string()`| 128-bit trigger id (struct or 32-char hex)                            |
| `t.timestamp_us()`        | μs since Unix epoch when the source emitted this event                |
| `t.dequeued_at_us()`      | μs (same clock) when the dispatcher worker popped this event          |
| `t.sources()`             | source identity of this event (the emitting instance + the pack's `$src`) |
| `t.pack()`                | the sealed `xi::ScriptPack` this event carried (empty if none) — the frame + all its metadata |

The frame and any routing/context metadata the source attached **ride the pack**:
read them with `t.pack()` and the typed getters — there is no separate metadata
plane.

#### Reading trigger metadata

Metadata the source attached — a command id, recipe, lane hint, whatever the line
needs to route the run — rides the pack as ordinary entries. Read it back,
correlated to the frame, straight off `t.pack()`:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    if (!t.is_active()) return;
    auto f = t.pack();
    if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }

    auto cmd   = f.get_str("command");          // std::optional<string_view>
    int recipe = (int)f.get_i64("recipe").value_or(-1);
}
```

Each getter is total in the sense that it yields `std::nullopt` / the default when
the key is absent (a source that emitted only a frame, or a timer tick with no
pack). This is the supported way to carry per-trigger routing context — no
side-channel queue to keep in lock-step.

#### Routing by source

Multi-source scripts often need different processing per source. A pack trigger's
source identity is the emitting instance (`t.primary_source()`) plus the pack's
own `$src` stamp; `has_source(name)` consults both:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    if (!t.is_active()) return;

    if (t.has_source("camera_left")) {
        // ... route on the emitting source ...
    }
}
```

For gathering sources that pack several images under distinct keys, branch on the
image keys instead — enumerate them with `f.for_each(...)` or probe with
`f.image_blob("camera_left")`. The gathering plugin chooses the keys it emits, so
the script and the source agree without any host-side correlation policy.

### Latency: queue-wait vs inspect-time

End-to-end latency (`now - emit_ts`) lumps two very different things
together: time the trigger sat in the dispatch queue waiting for a free
worker, and time spent actually executing `xi_inspect_entry`. Under
bursty load with `dispatch_threads > 1` the distribution goes bimodal —
median is the post-surge tail running at full pipeline; p95 is the
front of the surge waiting in queue. You can't tell which one is your
bottleneck from the lump.

Use `dequeued_at_us()` to split:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    if (!t.is_active()) return;

    int64_t now = xi::wall_us();
    double queue_wait_us = (double)(t.dequeued_at_us() - t.timestamp_us());  // grows during surge
    double inspect_us    = (double)(now              - t.dequeued_at_us());  // your code's actual cost
    // surface these however you like — a log line, the `expose` plugin, a custom
    // comm plugin — since VAR no longer ships values to a viewer.
}
```

Both clocks are `std::chrono::system_clock` microseconds, so subtraction
is meaningful across the host/script boundary. Reading from
`qa/multi_source_surge/`, a 200-frame surge into `queue_depth=32`
with a single ~30 ms inspect produces `queue_wait_us` that grows roughly
linearly across the surge (FIFO accumulation) while `inspect_us` stays
near 30 ms — which is the diagnostic signature of "I need more
`dispatch_threads`," not "my inspect is too slow." Bumping to N=8 with
`queue_depth=128` collapses `queue_wait_us` while leaving `inspect_us`
unchanged.

`dequeued_at_us()` is 0 in single-shot `cmd:run` and on synthetic timer
ticks where there's no trigger event — always check `is_active()`
first, and treat 0 as "no split available, fall back to end-to-end
latency."

### The pack data plane — `t.pack()`

A **source** (e.g. `mock_camera`) emits its output as a **sealed pack** on the
`xi.pack@1` data plane — one uniform `key → (type, bytes)` table with no
image/metadata split (docs/new_gen/07). Read it back with `t.pack()`:

```cpp
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>

XI_INSPECT_ENTRY(t, frame) {
    if (!t.is_active()) return;

    auto f = t.pack();                       // borrowed, read-only view
    if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }

    int64_t seq = f.get_i64("seq").value_or(-1);   // typed reads, std::nullopt on miss
    if (auto img = f.image_blob("frame")) {         // descriptor + zero-copy pixels
        if (seq >= 0 && img->dt == "u8" && img->channels == 3) xi::ok(1);
        else                                xi::ng(1, "malformed frame");
    } else xi::ng(1, "no frame image");
}
```

`t.pack()` returns an empty view — `bool`-false, every getter
`std::nullopt` — when the event carried no pack (a synthetic timer tick), when
the host publishes no pack plane, or on the legacy ambient entry
(`xi::current_trigger()`). **The pack rides the explicit
`XI_INSPECT_ENTRY(t, frame)` entry** (§ the entry point). Absent-pack is
fail-loud in your hands — the reads just return `std::nullopt`, so
always check `if (!f)` before reading. A source that failed sends a fault pack: that is
`bool`-false too, and `f.fault_reason()` has the reason.

Getters (all borrowed, valid for the life of the pack view): `get_i64`,
`get_f64`, `get_bool`, `get_str`, `get_bin`, `image_blob`, `get_mp`, plus
`count()`, `tag_of(key)`, and a generic `for_each([](std::string_view key,
int32_t tag){ … })` walk. A returned `ScriptPack` holds its own ref on the
pack, so it is cheap to copy and **safe to capture by value into
`xi::async` / `xi::parallel_for`** — same discipline as an `xi::Image`.
Before reading results off a pack that came from a door, check `f.is_fault()`
(and `f.fault_reason()`): a fault is a normal sealed pack carrying `$fault`, not
a null (doc 15).

For a **declared keyset**, `f.typed<Schema>()` gives a compile-time-checked
view where a bad slot is a *compile error* (the key is fixed at compile
time; the read is still by key string through the door — the cross-DLL
reality, docs/new_gen/08):

```cpp
struct CamPack {
    static constexpr std::array<std::string_view, 2> keys = { "seq", "frame" };
    enum { kSeq, kFrame };
};
auto tf  = t.pack().typed<CamPack>();
auto seq = tf.get_i64<CamPack::kSeq>();
```

**Pushing the pack onward (expose-from-script).** A script can push a pack it
holds — the trigger's own, or a `ScriptPackBuilder`-built one — to a pack-door
**sink** with no intervening plugin:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    if (auto f = t.pack(); f.valid()) xi::use("expose").push(f);   // as-is, a fault too
}
```

`push()` is fire-and-forget: a sink target is staged and flushed after the
inspect (in frame order under `result_order: "arrival"` or with one worker);
the ack is dropped. The sealed pack crosses the seam **untouched** — no
re-encode, no host `$seq` stamping (a sealed pack is immutable) — so expose's
XEX1-v3 dump of a pushed pack is byte-identical to a host-side dump of the same
pack (`toolbox/expose/tests/expose_script_push_test.cpp` asserts this). Routing comes from the
pack's own `$channel`/`$seq` entries; without them it lands on channel
`"default"` with seq 0, so stamp `$seq` yourself
(`b.add_i64("$seq", (int64_t)xi::run_id())`) before you seal a pack you build.
Returns `false` on an older host, an empty pack, a missing instance/door, or a
held instance. What fails later is in [`undelivered`](#surfacing-output--the-expose-plugin).

**Chaining through a plugin's pack door.** Driving a plugin (pack in → pack
**out**, reading the reply) is `xi::use("name").process(pack)` — the request-reply
path shown under [`xi::use`](#xiuse--calling-plugins). A fault input
short-circuits host-side: the plugin never runs and you get back a fault pack
with this instance appended to `$prov`. Runnable end to end in the
`qa/qa_pack_pilot/` regression.

## Parallel dispatch (`parallelism.dispatch_threads`)

Dispatch is on whenever the script is loaded. By default one dispatcher thread
runs — every inspect call is serial. Add to `project.json`:

```json
{
  "name": "my_project",
  "script": "inspect.cpp",
  "parallelism": {
    "dispatch_threads": 4,
    "queue_depth": 100,
    "overflow": "drop_oldest",
    "result_order": "completion"
  }
}
```

…to fan out across **N concurrent inspect calls**. A burst of 4 frames
arriving in the same 10 ms window now lands on 4 worker threads that
all run `xi_inspect_entry` simultaneously. `qa/multi_source_surge/` sweeps
`dispatch_threads` 1 vs N under bursty multi-source load, and
`qa/qa_group_parallelism/` checks the per-group `max_parallel` cap.

`queue_depth` (default 100) bounds how many trigger events buffer
when workers are busy. `overflow` picks the policy when the queue
fills:

- **`drop_oldest`** (default): pop front, push new. Latest frame
  always gets in. Right for live inspection where stale frames
  are useless.
- **`drop_newest`**: refuse new, preserve FIFO. Right when downstream
  ordering matters (archival, ML training capture).
- **`block`** (opt-in): the producer parks until a slot frees (interruptible —
  a stop/teardown wakes it to drop, so it cannot hang teardown). Only for a
  back-pressure-tolerant source (a dedicated timer/emit thread, a file/disk
  batch) — never a real-time camera callback thread, and never two lanes whose
  runs feed each other. A frame that a run emits into its own lane (the script calls
  a source's pack door) does not wait: it is queued if there is room, else dropped
  with a marker. `queue_depth: 0` (rendezvous / synchronous hand-off) is valid **only**
  with `block`.

Any other value warns to stderr and falls back to `drop_oldest`
(`backend/include/xi/xi_pm_project.hpp:481-498`). `queue_depth` is clamped to
0–10000 and `dispatch_threads` to ≤ 32.

`result_order` controls how per-frame results land on the wire under N > 1:

- **`completion`** (default): emit as each worker finishes — lowest latency,
  but with uneven inspect times the stream is out of frame order (sort
  client-side by `run_id` if you care).
- **`arrival`**: emit in frame-arrival order. A worker that finishes early
  waits its turn before emitting, so the `run_result`/`run_finished` stream
  matches trigger order and `run_id` is monotonic on the wire. Sinks get their
  packs in that order too; under `completion` they do not. Compute still
  runs fully parallel; only emission is gated (a small latency cost). Use it
  when a downstream consumer assumes in-order results. See
  `qa/qa_pack_order/` (arrival vs completion under `dispatch_threads=4`).

Probe live state with `cmd:dispatch_stats` (Python: `c.call("dispatch_stats")`):

```python
{ "queue_depth_now": 4,
  "queue_depth_cap": 100,
  "queue_depth_high_watermark": 27,
  "overflow": "drop_oldest", "dispatch_threads": 4,
  "dropped": 88, "running": 1, "idle": False,
  "dropped_lifetime": 88, "queue_depth_high_watermark_lifetime": 27,
  # … plus last_emit_age_ms, per-source "sources", per-group "groups",
  # "routing" ("groups" | "workflows"), "unrouted_lifetime" and one
  # "workflows" block per workflow lane set (P2b-2: its own dropped/queue)
}
```

- `queue_depth_now` — current size.
- `queue_depth_cap` — the configured `queue_depth` from project.json.
- `queue_depth_high_watermark` — peak depth observed since the last
  `cmd:reset_dispatch_stats`. **This is the
  real tuning signal**: if peak << cap you have headroom; if peak
  == cap you're saturating.
- `dropped` — overflow drops (summed across lanes) since the last
  `cmd:reset_dispatch_stats`; `dropped_lifetime` / `queue_depth_high_watermark_lifetime` are the
  process-uptime cumulatives that do **not** reset
  (`backend/src/service_cmd_observability.cpp:329-346`).

- `idle` — nothing queued, nothing running. Poll it to wait until a burst is
  worked off.

A def change or a script reload does not reset the counters.

**Priority lanes (dispatch groups).** For "critical work must stay fast,
best-effort may lag", give `parallelism.groups` instead of a single pool: each
group owns its own `max_parallel` worker threads at its OS `thread_priority`, and
a source's triggers route to the group named in its `instance.json` `"group"`. A
saturated low-priority group can't steal the critical group's threads or CPU.
`dispatch_stats` then includes a per-group breakdown. See
[`../internals/dispatch.md`](../internals/dispatch.md).

If `queue_depth_high_watermark` stays pinned at the cap and
`dropped` keeps growing, your source is producing faster than
your pipeline can keep up — bump `dispatch_threads`, optimise the
plugin, or accept the drops.

**Plugin instances are safe by default — declared reentrancy.** A plugin
called via `xi::use("det").process(...)` from N dispatch workers would
otherwise see N concurrent `process()` calls into the *same* instance. To
keep `dispatch_threads > 1` safe out of the box, the host **serializes calls
per instance with a mutex** (covering `process` / `exchange` / `get_def` /
`set_def`, so a live config change can't race an in-flight frame). A plugin
opts into true per-instance parallelism by declaring, in its `plugin.json`:

```json
{ "name": "det", "dll": "det.dll", "reentrant": true }
```

`reentrant: true` (alias: `thread_safe: true`) tells the host "my `process()`
is safe to call concurrently on one instance" — then it runs N-up with no
lock. Leave it off and your plugin can never be re-entered, whatever
`dispatch_threads` is. Parallelism still flows across *different* instances
either way; the lock only serializes a single non-reentrant instance.

**Per-instance concurrency cap.** A reentrant plugin can be bounded to *M*
concurrent calls on a given instance via `max_concurrency` in that instance's
`instance.json` (e.g. a reentrant detector backed by 2 GPU streams):

```json
{ "plugin": "det", "max_concurrency": 2 }
```

The host then admits at most M workers into that instance's entry points at once
(a counting semaphore; the non-reentrant lock is just the M=1 case). `0`/absent =
unlimited (full `dispatch_threads`-wide). Ignored for a non-reentrant plugin
(always 1). Lets one slow/resource-bound instance run narrower than the pool
without throttling the rest. The three modes are: serialized (non-reentrant → 1),
concurrent (reentrant → N), and capped (reentrant + `max_concurrency: 1` → 1). The
non-reentrant-serialized vs reentrant-races split is proven by
`backend/tests/test_set_def_race.cpp`; `qa/qa_reentrancy/` demonstrates all
three end-to-end under a live 4-thread dispatch pool (a probe plugin reports the
max concurrency it observed per instance).

**Other caveats once N > 1 (your responsibility):**

- **`xi::kv()`** is a single shared store. Concurrent reads/writes
  race. Wrap mutations in `xi::kv_mutex()` (or your own `std::mutex`), or design
  the pipeline so only one thread writes a given key.
- **Reentrant plugins** (those that opted in above) must themselves be
  thread-safe: cv:: ops on pool-backed Images are mostly fine; member
  counters / caches are not — guard them with atomics or a mutex.
- **Watchdog now covers every worker** (it tracks a deadline slot per
  in-flight inspect, not a single slot). It has **one phase**:
  overrun → 1000 ms grace → hard exit. A frame that exceeds its budget but
  returns during the grace produces a **normal trusted verdict** — merely-slow
  frames are never aborted. If an inspect is still wedged after the grace, the
  backend **exits** (`_Exit`) so the FE supervisor respawns a clean one — it
  does **not** force-kill a worker (that would leak the per-instance lock).
  There is no cooperative soft-cancel layer anymore: the watchdog never asks
  the script to bail, and `xi::cancellation_requested()` reads **only** the
  per-task `xi::async` cancel token (`Future::cancel()` / a dropped unconsumed
  `Future`).
- **`run_result` events** arrive interleaved across run_ids in the default
  `result_order: "completion"`. Set `result_order: "arrival"` (above) for an
  in-order wire stream, or sort client-side by `run_id`.
- **`xi::Param<T>`** reads are atomic and safe.

When in doubt, leave `dispatch_threads` at 1.

---

## Splitting a script across files

When a script grows — e.g. one block of logic per lane — split it into multiple
**headers** and `#include` them into `inspect.cpp`. Everything works in those
headers exactly as inline: `xi::use()`, `xi::status()`, `xi::kv()`, the pack
reads/builders.

**Naming convention:** the script-side files share the script's stem — the
primary `inspect.cpp` plus `inspect_*.hpp` siblings in the same folder. The
extension associates files by that prefix, so saving any `inspect_*.hpp`
recompiles the whole script (and an unrelated header dropped in the folder
doesn't). If your script is named `foo.cpp`, the prefix is `foo_`.

```
my_project/
  inspect.cpp           // #include "inspect_lane_a.hpp" + "inspect_lane_b.hpp"; calls them
  inspect_lane_a.hpp    // inline run_lane_a(const xi::Trigger& t) { auto f = t.pack(); xi::use("..."); }
  inspect_lane_b.hpp    // inline run_lane_b(const xi::Trigger& t) { ... }
```

```cpp
// inspect.cpp
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include "inspect_lane_a.hpp"
#include "inspect_lane_b.hpp"

XI_INSPECT_ENTRY(t, frame) {
    run_lane_a(t);
    run_lane_b(t);
}
```

Saving **any** `inspect*` file recompiles the whole script, and hover /
`xi::use("…")` underlines work in every one of them.

**Why headers, not separate `.cpp` files?** A script compiles as a single
translation unit. The script-support thunks and the `xi::use()` callback globals
are force-included into that one TU; `xi_use.hpp` reaches them with `extern`
declarations that only resolve **within** that TU. A second `.cpp` would fail to
link (unresolved `xi::use()` globals) — or, if you force-included the support
header into it too, duplicate the exported thunks. Headers `#include`d into the
one TU sidestep both. (Plugins are different — they export a C ABI and *do* use
multiple `.cpp` files; a script can't follow that model for this reason.)

A header that genuinely is a *reusable processing stage* (its own params, state,
UI) wants to be a **plugin**, not a script header — see the discussion in
[`write-a-plugin.md`](./write-a-plugin.md).

---

## Using an external library / DLL

Two ways to pull a third-party SDK into a script:

**Best for anything reusable — wrap it in a plugin.** Plugins can ship their
dependency DLLs in their own folder and get a config UI; the script just
`xi::use()`s them. See [`write-a-plugin.md`](./write-a-plugin.md).

**Directly in the script — declare it in `project.json`:**

```jsonc
{
  "name": "my_project",
  "script": "inspect.cpp",
  "include_dirs": ["include", "C:/abs/sdk/include"],  // extra cl /I (relative = from project)
  "link_libs":    ["deps/foo.lib"]                     // import libs to link (relative = from project)
}
```

Then `#include <foo.h>` and call into it. At runtime the dependency DLL
(`foo.dll`) must be found: the backend puts the **project folder** on the DLL
search path, so dropping `foo.dll` in the project folder works (it's also fine
next to `xinsp-backend.exe`). Relative `include_dirs`/`link_libs` resolve against
the project folder.

> Why the project folder and not next to the script: the compiled script DLL
> lives in a temp build dir, loaded with `LOAD_LIBRARY_SEARCH_USER_DIRS` so only
> the app dir + System32 + the project folder are searched (CWD/PATH are not).

If you'd rather not touch `project.json`, you can also `LoadLibraryEx` the DLL
yourself by absolute path inside the script and `GetProcAddress` — that keys on
the full path and sidesteps search rules entirely.

---

## Common pitfalls

- **No exported entry.** `XI_INSPECT_ENTRY(t, frame)` exports the entry for
  you; a hand-written legacy `xi_inspect_entry` without `XI_SCRIPT_EXPORT` is not
  exported, and the loader refuses the DLL with "script missing
  xi_inspect_entry / xi_inspect_entry_tv export"
  (`backend/include/xi/xi_script_loader.hpp:166`).
- **Holding raw pointers across reloads**. The DLL's static memory is
  gone after a script reload (`compile_and_load`) or project close.
  Use `xi::kv()` for persistence.
- **Stack overflow / heap corruption** still crashes the process —
  SEH translation handles segfaults / div0 / array overrun, not
  unbounded recursion or write-past-buffer-end. The script runs
  in-process; on a hard crash the backend auto-respawns and writes a
  crash report + minidump (see [`debug.md`](./debug.md)).
- **`sleep_for(1ms)` takes ~15.6 ms on Windows.** Timed waits end on the system tick. Use
  `xi::precise_sleep` (`<xi/xi_wait.hpp>`) where it matters, see
  [Waits and timing](./plugin-conventions.md#waits-and-timing).
- **`xi::Param<T>` declared inside the entry body** — won't be
  registered. They must be at file scope.

---

## Where to look next

- [`docs/reference/c-abi.md`](../reference/c-abi.md) — the C ABI
  the script's plugins consume.
- [`docs/reference/ws-protocol.md`](../reference/ws-protocol.md) — the WS commands a UI client
  sends to drive a script (`run` / `set_param` / `compile_and_load` /
  …).
- [`qa/`](../../qa/) — working v12 scripts, e.g. `qa/qa_pack_pilot/`
  (use-funnel chain), `qa/qa_use_pack_door/` (build → chain → push),
  `qa/qa_pack_walk/` (generic walk + `typed<Schema>()`), `qa/qa_kv_reload/`
  (`xi::kv` + migration).

---

## Appendix: legacy `VAR`/`EMIT` (compatibility)

> **You do not need this for new scripts.** Prefer `XI_INSPECT_ENTRY` (top of
> this guide) and surface output through the `expose` plugin. This appendix
> exists only to explain what happens to old scripts that still contain
> `VAR`/`EMIT`.

`VAR` / `EMIT` are **gone from the SDK headers entirely** — an old script that
still contains `VAR(name, expr)` / `EMIT(name)` **no longer compiles** (cl.exe
fires C3861, *identifier not found*). Port the script: delete the
`EMIT(...)` lines, turn each `VAR(name, expr)` into a plain local, and surface
whatever the UI should see through the `expose` plugin (a pack + `"$channel"` +
`xi::use("expose").push(pack)`).

The legacy entry signature `XI_SCRIPT_EXPORT void xi_inspect_entry(int64_t frame)`
paired with `xi::current_trigger()` also still works (the host falls back to it
when the `XI_INSPECT_ENTRY`-generated symbol is absent) — see
[The entry point](#the-entry-point--xi_inspect_entry-preferred-vs-the-legacy-signature)
above. New scripts should use `XI_INSPECT_ENTRY(t, frame)` instead.
