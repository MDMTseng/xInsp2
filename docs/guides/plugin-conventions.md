# Toolbox plugin conventions v1

Use these rules for new plugins and migrations. The lint validates
`plugin.json` offline against the [SDK plugin schema](../../sdk/plugin.schema.json).

For distribution with other plugins, pluginlets or assets, see the
[package format](../reference/packages.md).

## Declare the interface

```json
{
  "name": "measure",
  "description": "Measure the part in a monochrome frame",
  "dll": "xi-measure.dll",
  "factory": "xi_plugin_create",
  "has_ui": false,
  "manifest": {
    "inputs": [{"key":"frame","type":"image"}],
    "outputs": [{"key":"diameter","type":"double"},{"key":"report","type":"mp"}]
  },
  "contracts": {
    "produces": ["xi.report/1","xi.fault/1"],
    "consumes": ["xi.frame/1"]
  }
}
```

Include all five identity and UI fields shown above. `has_ui` must be
boolean. Use `manifest.inputs` and `manifest.outputs` arrays of fixed
pack entries, with non-empty `key` and `type` strings. Optional metadata
such as `required:false` or `doc` can clarify conditional entries. List
known fields across commands, replies and emissions. Use `[]` where
there are no fixed keys (for example, cache accepts arbitrary packs).
Keep capability signatures and configuration in their own sections.
Omit `json_fallback`. The optional top-level `contracts` declaration
advertises supported shapes independently of the key list. When present,
include both `produces` and `consumes` as arrays of versioned contract IDs.
See the [pack contract catalogue](../contracts/README.md).

## Process a frame

1. Read the primary image from `frame` with `in.image_blob("frame")`.
   Validate channels and dtype. The blob_analysis schema v2 rename from
   `gray` requires callers to update the key even for monochrome images.
2. Report contract errors with `out.fault(xi::contract::kMissingInput, "frame")`
   or `xi::contract::kWrongType` as appropriate and return immediately.
   See [fault semantics](../contracts/fault.md).
3. Return measured values and [report](../contracts/report.md) only in
   product results. Send debug images and [overlays](../contracts/overlay.md)
   on the UI pack path with the matching frame. Never paint product images.
   Source packs can naturally contain images. The [blob_analysis](../../toolbox/blob_analysis/README.md)
   v3 detector sends its threshold mask through live-view.
4. Before sealing a pack for `push`, stamp `$seq` with `xi::run_id()`
   and preserve [origin](../contracts/origin.md). Sinks must check both
   `$origin` and `$fault` before acting. Skip or segregate non-live
   output and route faults as failures, never successful production.
   Use `builder.inherit_origin(t.pack())` for each rebuilt pack.

## Waits and timing

On Windows `std::this_thread::sleep_for`, `sleep_until` and `condition_variable::wait_for`
end on the system tick, up to ~15.6 ms late: `sleep_for(1ms)` takes ~15.6 ms and a 30 fps
loop runs at ~21 fps. The backend leaves it that way on purpose, and a plugin must not call
`timeBeginPeriod`: it changes the waits of the whole process, also inside the SDKs of other
cameras.

| Need | Use |
|---|---|
| A frame or a reply arrived | Notification: the SDK's callback, a condition variable, a blocking read. Never a timed poll |
| A pace: frame rate, replay | `xi::SourceSwitch` (precise by itself), or `xi::precise_sleep(d)` of `<xi/xi_wait.hpp>` |
| A pace that can be interrupted | `xi::PreciseCv`: `precise_wait_for(lock, d, pred)`, one thread at a time |
| A timeout that only limits a wait | The ordinary functions |

The precise waits are never early and typically 0.1 to 0.6 ms late. For a steady rate wait
until a deadline that you advance by the period, not for the period.

## Switches

Dispatch is always on: the core runs what the sources emit, whenever a script is loaded.
Stopping an inspection is the **source's** job, and protecting equipment is the **output
plugin's**. Both do it with a switch of their own, in the same way. The helper for both is
`<xi/xi_switch.hpp>`. Declare the switch, so that a client's "stop all" button finds it:
`"manifest": {"switch": "source"}` or `"output"`.

### Source: on / off

`xi::SourceSwitch` owns the capture thread. Rules:

- Off after every open, unless `auto_start` is set on this machine. The state is not
  configuration: do not turn the source on in `set_def` yourself.
- `exchange {"command":"start"}` / `{"command":"stop"}`; the status carries `streaming`.
- `stop` replies **at once and never joins the thread**. The thread may wait inside `emit()`
  for a slot in a full `"block"` lane, and the run that would free the slot may be waiting to
  enter your plugin, which is inside `exchange`. Joining there is a deadlock. One frame that
  was being made may still come out after the reply.
- `stop` ends the stream, not the queue: frames already emitted are still inspected. Poll
  `dispatch_stats` until `idle` to wait for them.
- `auto_start` (def key) starts the source after an open, **as soon as a script is loaded**:
  after a boot, after the FE has replaced a dead backend, after a fault reinit. It follows the
  rules of [`auto_enable`](#output-enabled--disabled): it is
  [`machine_only`](../reference/c-abi.md#7-plugin-manifest--pluginjson) (set it with
  `set_instance_def {layer:"machine"}`), it takes effect at the next open, and what somebody
  stopped stays stopped until somebody starts it, also across a restart. Without it a line
  that restarts waits for an operator.
- `max_gap_ms` (def key, 0 = not declared) is the longest normal time between two frames while
  the source is on. Set it with a margin. A trigger that can pause has none.
- The helper tells the host whether the source is on, whether it should be, and `max_gap_ms`
  ([`xi.source@1`](../reference/c-abi.md#68-xisource1--what-a-source-declares)). `get_health`,
  the HMI and `fe_status` then show a source that is off. One that is off although it should be
  on (`source_off`: `auto_start` is set, or it was on and its thread ended by a fault) or that
  is on and silent (`source_silent`) makes the line `degraded`, until it is right again.
- `finish()` instead of `stop()` when the source itself has no more frames (the end of a list).

```json
"machine_only": ["auto_start"],
"manifest": { "switch": "source", "sticky": ["switched_off"], "inputs": [], "outputs": [...] }
```

```cpp
~Cam() override { source_.close(); }              // joins
bool set_def(const std::string& j) override {
    auto d = xi::Json::parse(j); ...
    source_.read_def(d, host_, name() + "-source", [this](bool first) { return frame_(first); });   // last: it may start
    return true;
}
std::string get_def() const override { auto d = xi::Json::object(); ... source_.write_def(d); return d.dump(); }
...
if (command == "start") source_.start(name() + "-source", [this](bool first) { return frame_(first); });
if (command == "stop")  source_.stop();
...
xi::SourceSwitch source_;                         // the last member
```

A source without such a switch (a hardware trigger) is stopped where it is triggered. The
templates and `mock_camera` and `synced_stereo` work this way; `folder_source`, a test input,
has the switch without `auto_start`. A source that only emits when it is asked (a pack-door tick, `next`) needs no switch.

### Output: enabled / disabled

For a plugin that acts on equipment: a PLC, a robot, a rejector. `xi::OutputSwitch<T>` is the
gate in front of the device. (A recorder such as `record_save` is not one: what it saves is
configuration.) Rules:

- Off after every open. `exchange {"command":"enable"}` / `{"command":"disable"}`.
- The status carries `enabled`, `connected`, `sent`, `blocked` (arrived while the gate was
  closed), `held` and `expired`. Show them in the plugin's UI: a closed output must be
  visible, and so must what it cost.
- After the reply to `disable` nothing is sent any more, the backlog of the lanes included.
- `auto_enable` (def key) turns the output on with the first def after an open. It is a
  decision about **this machine**, so declare it
  [`machine_only`](../reference/c-abi.md#7-plugin-manifest--pluginjson): a project copied to
  another machine never moves anything there. Set it with `set_instance_def
  {layer:"machine"}`. It counts only in the project in which it was set; another project with
  an output of the same name says in a warning that it ignores it.
- Once somebody has switched the output off, **only `enable` turns it on again**. Not a def
  change, a recipe, a rollback, a commit, a rename, a discarded working copy, a plugin rebuild, a
  fault reinit, a script reload, closing and opening the project, or a restart of the backend.
  Where nobody switched it off, `auto_enable` turns it on at each open. (A script that switches
  it off has [a few ms](../reference/ws-protocol.md#machine-base-overrides) in which a dying
  backend forgets it.) The helper reports the
  state in the def as `switched_off`, named in `manifest.sticky`; the host keeps it, [also on
  disk](../reference/ws-protocol.md#machine-base-overrides), and puts it in the first def of
  each new object. If you write your own switch, do the same: the id of this process = switched
  off, `""` = enabled after that, the id + `":idle"` = off for another reason. An output
  enabled by hand, without `auto_enable`, is off after a rebuild. A plugin with `prepare` and
  `commit` calls `read_def` in both `set_def` and `commit`: either can bring its first def.
- `off_policy`: `"drop"` (default) forgets what arrives while the gate is closed. `"hold"`
  keeps at most `hold_max` items for at most `hold_max_age_ms`, and sends them in order when
  the gate opens; older ones are dropped and counted in `expired`. The age is checked again
  before each send, so a slow device does not get a command that became too old on the way. Use it only for a device
  that may act late (a database, not a rejector).
- A lost connection closes the same gate: `send` returns false, or `set_connected(false)`.
- `push()` returns **false when you must answer with a fault**: the output is enabled, and the item
  was neither sent nor held. The run's `run_result` then names the instance in `undelivered`, and the
  line is `degraded` until a push is taken again. An output that is switched off owes nothing: true.
  An item that is held counts as taken. If it is lost later (too old, pushed out, or `off_policy` set
  to `"drop"`), `expired` counts it at once and the **next** `push()` while it is
  enabled returns false, once, even when its own item is sent. `disable` gives up what is still held, not
  a loss that has happened. Until that push the line looks well, so a plugin that holds should also report
  a lost link through [`xi.health@1`](./write-a-plugin.md#reporting-your-own-service-state--xihealth1-optional).
  **Held items are lost without any report** when the instance is made new (a fault reinit, a plugin
  rebuild, a project opened again) or the backend ends: they live in the plugin object.

```json
"machine_only": ["auto_enable"],
"manifest": { "switch": "output", "sticky": ["switched_off"], "inputs": [...], "outputs": [] }
```

```cpp
bool set_def(const std::string& j) override { auto d = xi::Json::parse(j); ... out_.read_def(d); return true; }
std::string get_def() const override { auto d = xi::Json::object(); ... out_.write_def(d); return d.dump(); }
void process(xi::PackIn& in, xi::PackOut& out) override {
    if (!out_.push(command_of(in), send_)) out.fault("not_delivered", "plc");
}
std::string exchange(const std::string& j) override {
    if (out_.command(c)) out_.flush(send_);        // enable / disable / reset_counts
    auto s = xi::Json::object(); out_.write_status(s); return s.dump();
}
```

`qa/qa_source_output_switch` has a complete output plugin and checks all of this.

A switch does not replace an emergency stop. What must be safe when the backend dies belongs
in the plugin's [sidecar](../internals/comms-sidecar.md) and in the wiring.

### Stop all

VS Code's **Stop All** switches every `"output"` off first and then every `"source"`, and
reports each one that did not confirm. It asks the backend for the instances each time; when
it cannot get the complete list it says so and switches nothing.

The Instances view shows the switch of each instance (`Output off`, `Source on`), with a
button for it in the window that holds control. An output that is off while frames are blocked
gets a warning with the count. It polls `get_status`, so list that in `readonly_commands`:
without it the row says "state unknown".

## ROI that follows a locator

1. Run [blob_pose](../../toolbox/blob_pose/README.md) on the template
   image, then exchange `{"command":"teach","ref":"image0"}`. Save the
   resulting definition with the project.
2. Set [roi_measure](../../toolbox/roi_measure/README.md) to
   `{"roi":{"target":"cam2","shape":"rect","x":40,"y":37,"w":6,"h":6,"follow":"part"}}`.
   Keep the ROI in template coordinates. Use `follow:null` for a fixed ROI.
3. For each frame, check the locator output for faults and pass the five
   [pose entries](../contracts/pose.md) alongside the current image.
   In multi-image packs select the same key in both definitions. A pose
   for `frame` cannot correct an ROI on `cam2`. The
   [example script](../../toolbox/roi_measure/example/inspect.cpp) shows the join.
   In the consumer, `xi::pose::bind(in, out, follow, target)` reads the
   pose, checks its target and writes the standard fault.
   A consumer that needs every match, not only the best one, loops
   `xi::pose::read_match(in, name, i)` for `i < match_count(in, name)`.

### Edit the ROI on the image

Open the tracked instance in VS Code and run a frame with expose enabled.
Check **Following part**. Drag the centre to move the ROI or a corner to
resize it. The round handle rotates an oriented rectangle or sets the
radius of a circle. Drag polygon vertices individually. Arrow keys nudge
the focused handle by one current-image pixel. Release to commit the edit.
Use the numeric fields for precise template coordinates, including angles
in radians. Save the project to retain changes across sessions.

The measured result stays read-only. Check the
[editing rules](../contracts/pose.md#editing-a-followed-roi) before
editing a frame marked **Not following: no pose**.

## Declare trial support

In the root of the controls `$schema`, declare `"trial":"rerun"` for
safe stateless re-evaluation or `"trial":"next_frame"` for stateful
operators that need fresh input. This is a planned UI convention.
For rerun, exchange `{command:"trial",def,trial_seq}` with a draft,
evaluate only the matching cached frame, and emit a UI-only pack with
`$origin:"trial"` and its original `$seq`. Keep the live definition
unchanged until Apply. See the [pluginlet model](../new_gen/37-pluginlet-model.md).

## Check a plugin

Run `python tools/xi_plugin_lint.py toolbox` or pass a single plugin
directory. Warnings include file and line. Use `--strict` to fail on
warnings. The scan flags legacy pack APIs, preview encoding in
`get_preview` and interval polling in UI code. A top-level key outside the
schema is reported too; prefix notes with `_`. A plugin with `auto_enable` or `auto_start` in its source must
list it in `machine_only`. Use `tools/native_dll_lint.py` to find
[native DLL conflicts](write-a-plugin.md#shared-native-dlls) between plugins. Check behaviour and
declarations together during review.
