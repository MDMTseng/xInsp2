# folder_source — example project

**A labelled testset through an inspection.** There is no camera. The project
ships one [testset asset](../../../docs/contracts/testset.md) under
`assets/testsets/demo/`: three 64x48 parts and a `testset.json` that labels
them `OK`, `NG`, `OK`. A fourth image, `scratch/unlisted.png`, sits on disk but
is not listed, so it is not part of the set.

```
item index=0 file=ok/part_01.png label=OK verdict=OK bright=0  origin=inject match=1
item index=1 file=ng/part_02.png label=NG verdict=NG bright=64 origin=inject match=1
item index=2 file=ok/part_03.png label=OK verdict=OK bright=0  origin=inject match=1
```

The script counts pixels brighter than 200, calls the part NG above 20, and
compares that verdict with `$label`. Each frame also carries `$file`, so a
result can be traced to its image, and `$origin:"inject"`, so production
counters and sinks ignore it.

**Three ways to drive it** (the driver runs all three):

- **timed**: dispatch trigger-only (`start {fps:-1}`), then the source's own
  `configure {fps}` + `start`. It stops by itself after the last item.
- **on demand**: `seek {index}` re-runs one item and `next` advances. This is
  what the instance UI's Next / Prev buttons and item list send.
- **pump**: on a synthetic timer tick the script calls
  `xi::use("src").process(...)` and the emitted item arrives as the next
  trigger, as in the record_replay example.

`path` is `assets/testsets/demo`, relative to the project folder, so the
project can be moved or copied as a unit.

**Files**: `project.json` (`src` + an `imgcodec` instance, the decoder),
`assets/testsets/demo/` (the asset), `inspect.cpp`, `driver.py`.

```
python tools/run_qa.py example_folder_source
```
