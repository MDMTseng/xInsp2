# Batch testing

Run the project's inspection over a folder of saved images and score the result:
how many images it judged right, how the measurements are distributed, and what
changed since the last run. The tool is `tools/xi_batch.py`, a CLI that drives a
running backend over WS. It writes a JSON result and, if you ask, a static HTML
report. The core gains nothing for this. The tool only uses `cmd:run`
injection, the `run_result` event and the `expose` plugin.

## 1. Make a testset

A testset is a plain project asset folder, `<project>/assets/testsets/<name>/`.
The format is [`xi.testset/1`](../contracts/testset.md). The short version:

- Image files (`.png`, `.bmp`, `.jpg`, `.tif`), in any sub-folders.
- An optional `testset.json`, which assigns labels and expectations:

```json
{
  "schema": "xi.testset/1",
  "name": "line3-week12",
  "items": [
    {"file": "ok/0001.png", "label": "OK"},
    {"file": "ng/scratch_07.png", "label": "NG", "tags": ["scratch"]},
    {"file": "ok/0002.png", "label": "OK",
     "expect": {"blob_count": 3, "diameter": {"min": 7.95, "max": 8.05}}}
  ],
  "defaults": {"label": null}
}
```

Without `testset.json`, every image becomes an unlabeled item, sorted by path.
With it, only the listed files run (the explicit list wins), and a listed file
that is missing becomes an `ERROR` item. `expect` keys name measurement values
(see section 3). A number must match exactly (within float rounding), a string
must be equal, and `{min, max}` is an inclusive range where either side may be
left out.

## 2. Run it

The project needs an image decoder (an `imgcodec` instance) because the host
decodes each file through `xi.image.decode`. It also needs an `expose` instance
if you want values and not only verdicts.

```bash
# Backend already running (VS Code started it, project open):
python tools/xi_batch.py line3-week12 --project path/to/project --html

# Headless: start backend/build/Release/xinsp-backend.exe on a free port, open
# and compile the project, run, then stop that backend:
python tools/xi_batch.py path/to/testset --project path/to/project --spawn --html
```

A spawned backend has an empty machine directory: an `auto_enable` of this machine must not
switch an output on during a batch. So the machine overrides (a calibration, say) do not apply
either. To test with them, start the backend yourself and leave out `--spawn`.

Without `--project`, the tool runs whatever the backend has loaded. With it,
the tool opens the project and compiles its script first. A bare name is looked
up under `<project>/assets/testsets/`. Any folder path also works.

| Option | Meaning |
|---|---|
| `--url ws://host:port/` | Backend to use (default `ws://127.0.0.1:7823/`). `--token` / `--auth-mode` for an `--auth` backend. |
| `--force` | Take the control seat without asking. Without it, the tool asks on a terminal and aborts when nobody can answer. |
| `--timeout S` | Per-item limit (default 10 s). A run with no `run_result` in time becomes an `ERROR` item and the batch moves on. |
| `--settle S` | The backend cannot cancel a run, and `cmd:run` is serial. After a timeout, the tool waits up to S seconds (default 30) for that run to end before it starts the next item, so the next item's timeout measures only its own run. The timed-out item stays `ERROR`, with how the run ended added to its error. If the run is still going after S seconds, the batch stops and the rest are reported as not run. |
| `--max-failures N` | Abort after N consecutive timed-out or refused runs (default 3; `0` = never). The rest are reported as not run. |
| `--grace S` | How long to wait for expose frames after a run (default 0.3 s). |
| `--expose NAME`, `--channels a,b` | Which expose instance and channels to read. Default: the first `expose` instance, all channels except `ui/*` and `xi.show:*`. |
| `--limit key=min:max` | Spec limits for Cpk. Either side may be empty. Repeatable. |
| `--out DIR` | Where `batch-<timestamp>.json` / `.html` go (default: current folder). |
| `--fail-on-mismatch` | Exit 3 when there is an error, a misjudged labeled item or a failed `expect`. Use it in CI. |

`cmd:run` needs the control seat, so the batch takes it from a VS Code or HMI
client that holds it. That client becomes read-only until it presses Take
control again. Dispatch is always on: sources that stream mix their runs in and
push to the same outputs. Switch them and the PLC output off first.

`frame_path` is read by the backend, so the tool sends absolute paths and the
backend must see the same file system as the tool.

## 3. Where the values come from

Verdicts come from each run's `run_result` (`ok` → `OK`, `ng` → `NG`, `na` →
`NA`; a crash, `no_verdict`, timeout or missing file → `ERROR`). `run_result`
carries no measurements, so values come from what the script pushes to
`expose`:

- A [`report`](../contracts/report.md) entry (`xi.report/1`): every `data.<key>`
  that is a scalar, or a map with `value` (plus optional `min` / `max`, which
  become the Cpk limits), and `status.state`.
- Every other top-level scalar in the pack that is not a `$` key.

If two channels carry the same key, the later channel's (by name) becomes
`<channel>.<key>`. Set `$seq` to `xi::run_id()` on the pushed pack. The tool
then matches frames to runs exactly. Without it, the tool takes the frame that
arrived in the run's window. The tool subscribes to the channels while it runs
and releases them at the end. If no channel exists yet, it pulls the first
item's frames after the first run.

```cpp
xi::ScriptPackBuilder e;
e.inherit_origin(t.pack());              // keep $origin:"inject" on the output
e.add_str("$channel", "station");
e.add_i64("$seq", (int64_t)xi::run_id());
e.add_mp("report", doc.bytes().data(), doc.bytes().size());
xi::use("expose").push(e.seal());
```

## 4. Production stays clean

Every batch run is injected with `cmd:run` `frame_path` + `meta`. The host stamps
`$origin:"inject"` on the trigger pack, and the tool adds `$file` (the path
relative to the testset) and `$label`. The script can read both with
`t.pack().get_str(...)`. Under the [origin contract](../contracts/origin.md):

- `record_save` refuses non-live packs (`saved:false`, `reason:"non_live"`)
  as long as the script passes the origin on (`inherit_origin`). The qa test
  `qa/qa_batch_tool` proves this. The captures folder stays empty, and a control
  pack without the origin is saved.
- The HMI yield and throughput ignore a run only when a visible card shows a
  frame carrying the marker with `$seq` equal to the run ID (`seqIsRunId`). See
  [HMI cards](../reference/hmi-cards.md#production-counters). `run_result`
  itself carries no origin. Do not batch-test on a line whose HMI counts must
  stay exact unless its station channel inherits the origin.

## 5. Read the result

`batch-<timestamp>.json` (`schema: "xi.batch/1"`) holds:

- `items[]`: `file`, `label`, `tags`, `verdict`, `code`, `msg`, `run_id`, `ms`
  (the inspect compute time from `run_finished`), `values`, `limits`,
  `report_state`, `channels` and `error`.
- `summary.confusion`: the label × verdict matrix with `OK` / `NG` / custom
  label / `(unlabeled)` rows and `OK` / `NG` / `NA` / `ERROR` columns, plus
  `accuracy` (over labeled items), `false_reject` (labeled OK, judged NG),
  `escape` (labeled NG, judged OK) and `undecided` (labeled, judged NA or ERROR).
- `summary.measurements.<key>`: `n`, `mean`, `sigma` (the sample standard
  deviation, n − 1), `min`, `max`, `lsl` / `usl`, `limit_source` (`cli` >
  `report` > `testset`) and `cpk`. Cpk is `min(USL − μ, μ − LSL) / 3σ`, or the one
  side that exists. It is `null` with a `cpk_note` when n < 2, σ = 0, no limits
  are known or min > max. Errored items and non-finite values are left out. If
  the limits differ between items, the most common set is used and
  `limit_note` says so.
- `summary.expect_mismatches[]`: `file`, `key`, `expect`, `actual` and `reason`.

The HTML report shows the same data on one self-contained page with no external
files, so it can be attached or archived.

## 6. A/B: compare two runs

```bash
python tools/xi_batch.py line3-week12 --project P --html --compare batch-20261201-101500.json
```

Items are matched by `file`. The diff (`compare` in the new JSON and a section in
the HTML) lists verdict flips, per-item value changes with deltas, the mean / σ /
Cpk shift per measurement, accuracy before and after, and items that exist on
only one side. Typical loop: tune a parameter, run the batch again, and check
that the flips are the ones you wanted.

To recompute a saved result with other limits, or to compare two saved results
without a backend:

```bash
python tools/xi_batch.py --load new.json --limit diameter=7.95:8.05 --compare old.json --html
```

This writes `<name>-resummary.json/.html` and never overwrites the input.

## Limits

- One run at a time (`cmd:run` is serial). Throughput is about one image per
  inspect time plus the expose grace.
- A timed-out run keeps running in the backend (see `--settle`). Its frames are
  discarded before the next item, and `$seq` = run ID keeps the matching exact
  in any case.
- Nested `meta` objects are not injected. Only `$origin`, `$file` and `$label`
  are sent.
