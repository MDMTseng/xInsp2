# QA Agent EDGE — resource / security / edge-case plan

Viewpoint: resource exhaustion, security, and edge cases for the FE/BE split.
Maps to [`fe-be-split-test-plan.md`](../../docs/archive/fe-be-split-test-plan.md)
§1 (CR-U* crash-report parsing), §3 (FE-E3 orphan guarantee), §5 (SP5 no
orphan). Complements — does **not** duplicate — `examples/fe_supervisor`
(crash-storm loop), `examples/fe_supervisor_healthy` (happy path),
`examples/plugin_crash_forensics` (BE-side minidump forensics), and
`backend/tests/test_safe_state.cpp` (sink contract).

> **2026-12 note.** All four complements above are gone from the tree (the
> examples were removed at THE CUT, 2026-07; `test_safe_state.cpp` went with the
> FE safe-state removal). The parser header now lives at
> `fe/include/xi/xi_crash_report.hpp` (yyjson, not cJSON), the ctest is
> registered as `qa_edge`, and the driver uses ephemeral `free_port()` ports
> instead of the 7910-7916 band. The sections below keep the original plan text
> with those facts corrected inline.

Status legend: ✅ implemented here · 📄 documented check · ⏭ SKIP on non-nt.

---

## A. Crash-report parser edges — C++ unit (`backend/tests/test_qa_edge.cpp`)

Against the portable `xi::enrich_from_crash_report`
(`fe/include/xi/xi_crash_report.hpp`, extracted from `fe_main.cpp`). Each
case writes a self-contained `be.log` + sibling `.dmp`/`.json` into a unique
temp dir so the minidump path the log names resolves to a real file — the exact
runtime contract. CHECK(cond) + CHECK_NOTHROW harness.

| ID | Proves | Pass criteria |
|---|---|---|
| CR-U1 ✅ | known-good report | `exception_name=ACCESS_VIOLATION`, `module=plugin_v0.dll`, `last_phase=inspect`, `report_path` ends `.json` |
| CR-U2 ✅ | `context.last_phase` empty → `threads[]` fallback | picks `inspect` even when an earlier thread breadcrumb (`idle`) precedes it |
| CR-U3 ✅ | be.log has NO `minidump:` line | no throw; `report_path` + all forensic fields empty |
| CR-U3b ✅ | be.log file missing entirely | no throw; everything empty |
| CR-U4 ✅ | sibling `.json` MISSING | `report_path` set (operator can look); other fields empty; no throw |
| CR-U4b ✅ | sibling `.json` CORRUPT | `report_path` set; forensic fields empty; no throw (yyjson parse fails → null doc) |
| CR-U5 ✅ | multiple `minidump:` lines | LAST wins — reads `new.dmp`/`new.json`, not the stale first |
| CR-U6 ✅ | path with spaces + trailing CR/ws | trims correctly; `report_path` is the `.json` sibling; no throw |

Crafted standalone fixtures (illustrative, human-readable) under `fixtures/`:
`good/`, `threads_fallback/`, `no_minidump/`, `multi_minidump/`, `corrupt_json/`.

## B. Orphan / leak / quoting / security edges — Python driver (`driver.py`)

Need a live FE; uses ephemeral ports from `qa/lib/ports.py` `free_port()`
(originally the private band 7910-7913 + 7916). Windows-only (the driver has no
explicit non-nt skip).

| ID | Proves | Pass criteria |
|---|---|---|
| QE-O1 ✅⏭ | hard `taskkill /F` of FE (FE-E3 / SP5) | Job Object `KILL_ON_JOB_CLOSE` reaps BE; its port closed afterward — no orphan |
| QE-O2 ✅⏭ | FE killed DURING respawn-backoff | kill lands in the 1.5 s gap; still no orphan on its port |
| QE-L1 📄⏭ | no growing handle leak across many respawns | FE `HandleCount` roughly flat early vs late across a crash-storm; soft-skip if no tooling (re-run with handle.exe / Process Explorer) |
| QE-Q1 ✅⏭ | `--project` path WITH SPACES launches (`build_cmdline` quoting) | BE boots, opens its port — quoted path arrived as one argv token |
| QE-S1 ✅⏭ | `--project` shell-injection value is a PATH, not a shell | value `bogus" & calc.exe & "tail` spawns **no** calc.exe; no orphan (CreateProcessA → no cmd.exe) |

## C. Safety property coverage

- **SP5** (FE never leaves an orphan): QE-O1 + QE-O2 + every driver's post-exit
  port check.
- Negative-path robustness (CR-U3/U3b/U4/U4b): the parser is on the BE-death
  path, so a throw would abort going safe — `CHECK_NOTHROW` guards every case.

## Run

```
# C++ unit (registered in backend/CMakeLists.txt as ctest `qa_edge`):
ctest --test-dir backend/build -C Release -R qa_edge
#   or directly: backend/build/Release/test_qa_edge.exe

# Live edge driver (Windows; ephemeral ports):
python qa/qa_edge/driver.py
```
