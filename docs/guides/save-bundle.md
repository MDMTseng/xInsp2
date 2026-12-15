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
many frames may wait in memory. There is no retention: use a new folder per batch or shift,
and delete old ones.

Config history must be on (it is, unless another backend owns the machine directory).

## Reproduce

```
python tools/xi_repro.py path/to/bundle --out reports
```

For each config and workflow in the bundle the tool writes a project into a temporary
folder, starts its own backend on an empty machine directory, replays the frames one by
one through `record_replay`, and compares the codes. It never opens the live project, its
backend or the machine directory.

| Status | Meaning |
|---|---|
| `reproduced` | it ran and gave the same code |
| `differs` | it ran and gave another code |
| `cannot_reproduce` | with the reason; never counted as a success |

Reasons: a plugin is missing, or its version or DLL is not the recorded one; a file does
not match its hash; the frame was skipped or never ran; the script uses `xi::kv` and the
code differs; a setting was changed while the frame ran; the script does not compile; no
result within `--timeout`.

The report is printed and written to `repro-<time>.json` (`xi.repro/1`). Exit code: `0`
every frame reproduced, `1` some differ, `3` none differ but some cannot be reproduced,
`2` nothing was run.

| Option | Use |
|---|---|
| `--project DIR` | copy `plugins/` and `assets/` of this project, for in-project plugins and files a script or def names by a project path. The files are today's, not the recorded ones |
| `--skip INSTANCE` | do not create this instance. **Use it for anything that talks to real equipment**: every instance of the config is created except the image sources and `record_save` |
| `--workflow NAME`, `--limit N` | only a part |
| `--allow-plugin-mismatch` | run with another plugin build, for example to see what an update changes |
| `--ignore-hashes` | run changed bundle files |
| `--backend-arg=--autoload-lib` | when a plugin needs a machine-wide provider |
| `--keep` | keep the temporary projects, to open one in VS Code |

To check a new script or setting against recorded images, see
[batch testing](./batch-testing.md).

## What a bundle does not hold

- **State across frames.** `xi::kv()`, `static` variables and memory inside a plugin start
  empty. The tool finds `xi::kv` in the source and says so; it cannot see the rest. When a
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
