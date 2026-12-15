# Save frames and reproduce them offline

Production gave an NG you do not understand. With a save bundle you can run exactly that
frame again at your desk: same image, same settings, same script, and see whether you get
the same code. Format: [`xi.bundle/1`](../contracts/bundle.md).

## Record

1. In the script, attach the input pack at the start of each workflow (or of
   `XI_INSPECT_ENTRY`):

   ```cpp
   XI_WORKFLOW(top_insp) {
       xi::result_attach(wf.in);      // XI_INSPECT_ENTRY(t, frame): xi::result_attach(t.pack())
       ...
   }
   ```

   Attach the **input**, not your result pack: it is what gets replayed. Everything in it
   is saved, also [`acq`](../contracts/frame.md#acq-the-settings-really-used), the
   settings the image was taken with.
2. Add a `record_save` instance and set `enabled: true` and `bundle_dir` to a folder. The
   script does not call it.

From then on every live result is recorded. Saving runs on its own thread and never holds
an inspection up. When the disk cannot keep up, frames are skipped, not queued without
limit: the instance turns `degraded` (`bundle_overload`), `bundle_status` counts them, and
the bundle has a record for each one without an image. `bundle_queue` (default 64) is how
many frames may wait in memory. Results that could not even be recorded are counted as
`lost`, in `bundle_status` and in the bundle.

**What to keep** (settings of the instance):

| Setting | Meaning |
|---|---|
| `bundle_ok_every` | `1` (default) every OK result, `0` none (NG only), `N` every Nth of each workflow. Everything that is not OK is always saved. What is left out is counted as `filtered`, not lost |
| `bundle_max_mb` | size limit of the folder; the oldest frames go first. `-1` (default) = automatic: 50 GB, but at most a tenth of the disk. `0` = none |
| `bundle_max_age_days` | age limit. `0` (default) = none |
| `bundle_min_free_mb` | free disk space below which nothing is saved. Default `5120` (5 GB). `0` = no floor |

| `bundle_compress_ok`, `bundle_compress_ng` | how saved frames are kept: `lossless` (default), `off` or `jpeg:<1..100>`. `ng` is everything that is not OK |

A config snapshot, its defs, the [assets](../reference/assets.md) they name (models, templates) and the script stay as long as a kept frame needs them, and the
newest frame always stays. Only files the saver wrote are counted and removed; others in the
folder stay. **Copy a bundle you want to keep**: in the folder itself the limit removes it
in time. Assets count toward `bundle_max_mb`: with a model of several GB, set the limit well above it.

Why these defaults: 50 GB is about 10 000 frames of 5 MP mono. That is long for NGs, but
under 20 minutes of every frame at 10 per second: set `bundle_ok_every` for a longer history. A
tenth of the disk leaves a 256 GB panel PC its space. With a limit, `records.jsonl` itself
stays below 512 MB (about half a million results), also when the script attaches no packs.
5 GB is what Windows, its page file and the project need to go on. The inspection matters more
than its recording, so the saver stops first: the instance turns `degraded`
(`bundle_low_disk`), `bundle_status` counts each result under `skipped_by.low_disk`, and the
bundle says which are missing. Saving goes on by itself once a tenth more than the floor is free.
The floor is for the bundle; packs the script saves itself (`output_dir`) have no limit and
no floor.

**Compression.** A frame is first saved as it is, at the speed of the disk. A background
thread of the lowest priority then makes it smaller, oldest first, checks the result against
the original and removes that. It stops while frames wait to be saved and while the rest of
the machine uses more than 70 % of the CPU, so it costs the inspection nothing; on a machine that is
always busy the frames stay raw. `compress_waiting` in `bundle_status` is the backlog,
`compress_paused` says that the machine is busy. Closing does not wait for the backlog: the
next start goes on with it. `bundle_max_mb` and `bundle_status` count the real size of the files, also the
second copy while one is being made.

| 2448 x 2048, with sensor noise | `lossless` | compress / read |
|---|---|---|
| mono, 8 bit | 1.9 to 2.7 times smaller | 150 / 180 MB/s |
| mono, 12 bit in 16 | 2.2 to 2.4 times | 220 / 220 MB/s |
| RGB, 8 bit | 2.7 to 2.9 times | 150 / 210 MB/s |

More noise (gain) costs the most. With the thread's low priority and the check it was about 11
frames of 5 MB per second.

`jpeg:80` is 20 to 100 times smaller, but the pixels are no longer those the script saw:
**such a frame is never `reproduced`**. The same code is `same_code_unverified`, another one
`cannot_reproduce`. Common is `bundle_compress_ok: "jpeg:80"` with `bundle_compress_ng:
"lossless"`: a long history to look at, and every NG exact. A frame that an OK and an NG result
share is kept as the NG one needs it, and a JPEG of a lower quality than asked for is made again. 16 bit images are never made lossy. A change
of these settings counts for the frames that come after it; one that still waits to be written, or was saved
before, stays as it was meant to be.

On a change of the folder, the filter or the compression, and when the project closes, the recording ends
with a record that says whether it is complete. Closing takes at most about 5 s, also when
the disk does not answer; what was cut is recorded.

The config of a frame is asked for when its result arrives. When the project closes before
the answer came, the frame is saved as `config_pending` (`bundle_status` counts them). Open
the project once more on that machine, with the same `bundle_dir`: the instance takes the
config from the history within a few seconds. It is lost only when the history's own
retention has removed it.

Config history must be on (it is, unless another backend owns the machine directory).

## Reproduce

```
python tools/xi_repro.py path/to/bundle --out reports
```

For each config and workflow in the bundle the tool writes a project into a temporary
folder, starts its own backend on an empty machine directory, replays the frames one by
one through `record_replay`, and compares the codes. It never opens the live project, its
backend or the machine directory, and does not pass `XINSP*` environment variables on.

| Status | Meaning |
|---|---|
| `reproduced` | every condition the bundle knows was restored and checked, and the code is the same |
| `same_code_unverified` | the same code, but the conditions were not the recorded ones or could not be checked. **Not a reproduction**; the reason says why |
| `differs` | it ran and gave another code |
| `cannot_reproduce` | with the reason |

`reproduced` is about the code. The same code can hide another finding, so the message, the class and the
`reason_code` are compared as well: a difference is in the frame's line (`details: {"msg":
[recorded, got]}`) and in the summary (`reproduced_details_differ`), and the exit code is `1`. A script whose
message has a time or a counter in it differs each time: use `--ignore-details`. The values of
[declared outputs](write-a-script.md#workflows--xi_workflow-named-entries-with-declared-io) are not compared: the host hands them
only to a calling workflow, so neither the `run_result` nor the bundle has them. Put what must be
compared into the message.

Checked before a frame counts as `reproduced`: the hashes of the image (unpacked, if it is compressed), script, defs, assets and
plugin DLLs; every def and param, read back from the running backend; that no setting was
changed while the recorded frame ran; that the script calls no instance that is missing
here; that the result belongs to this very frame (its trigger id). A script that uses
`xi::kv`, or whose source does not rule that out (see below), is never more than
`same_code_unverified`.

The report is printed and written to `repro-<time>.json` (`xi.repro/1`), with one line per
frame in `repro-<time>.frames.jsonl`. Exit code: `0` every frame reproduced **and** the
bundle accounts for every result of its recording; `1` some differ, in the code or only in the details; `3` none differ, but
some are not reproduced or results are missing; `2` nothing was run.

### What it creates: real equipment stays alone

Only the instances the replayed workflows really used (recorded by the host) and the
capability providers are created. Never:

- a plugin declared [`"sink": true`](../reference/c-abi.md#7-plugin-manifest--pluginjson). What the script
  pushes to it goes nowhere; if the script also *asks* it something, the frame is not
  reproduced;
- a plugin declared `"external": true`: a PLC gateway, a real light or motion controller, one
  that reads or writes files of its own. A workflow that used one `cannot_reproduce`;
- a plugin that **does not declare `external`**: it could be any of those. A workflow that
  used one `cannot_reproduce`, and the reason names the plugin. Declare it, true or false, in
  its `plugin.json`: what the installed plugin says also counts for older bundles. Or run it
  once with `--allow-undeclared`.

`record_save` is `external` but is created: it writes into the temporary folder, whatever its
def says.

| Option | Use |
|---|---|
| `--project DIR` | copy `plugins/` and `assets/` of this project, for in-project plugins and files a script or def names by a project path. An in-project plugin is compiled again, so it also needs `--allow-plugin-mismatch` |
| `--plugins-dir DIR` | another plugin folder (repeatable) |
| `--workflow NAME`, `--limit N` | only a part |
| `--keep` | keep the temporary projects, to open one in VS Code |

With one of these the replay goes on where it would stop, and a frame it affects is at best
`same_code_unverified`:

| Option | Use |
|---|---|
| `--allow-plugin-mismatch` | another plugin build, for example to see what an update changes |
| `--allow-def-mismatch` | a def or param that could not be restored, or that the plugin reports differently |
| `--ignore-hashes` | changed bundle files |
| `--skip INSTANCE` | do not create this instance |
| `--create INSTANCE` | create this one although it is a sink, `external`, undeclared or was not used. **It connects to what it connects to in production** |
| `--allow-undeclared PLUGIN` | create the instances of this plugin although it does not declare `external`. Same warning. It does not help a plugin that says `true` |
| `--backend-arg FLAG` | an extra backend flag |

To check a new script or setting against recorded images, see
[batch testing](./batch-testing.md).

## What a bundle does not hold

- **State across frames.** `xi::kv()`, `static` variables and memory inside a plugin start
  empty. The tool looks for `xi::kv` in the source and, when in doubt, takes it as used: any
  name or comment with `kv` in it, `##` in a macro, or an include from outside the script's
  folder. It cannot see the rest. When a
  result depends on earlier frames, put what it reads into the pack you attach. Frames
  replay in the recorded order, one at a time.
- **Files.** A def that names a file (a model, a template) holds the path, not the file.
- **`exchange` calls from the script** that change a plugin's settings during a run: they
  are in no config generation.
- **Origin.** A replayed pack has `$origin: "replay"`. A script that treats non-live
  frames differently gives another code.
- **The physical scene.** `acq` tells what a camera was set to. Light, part position and
  the part itself are gone.
- **The machine.** Codes can differ on a CPU or GPU with other numeric results.
