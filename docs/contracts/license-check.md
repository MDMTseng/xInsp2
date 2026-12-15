# xi.license.check

An optional [capability](../reference/c-abi.md): may this machine run this bundle? The core has
no licence format. A `lib` plugin of the project answers.

| Request | |
|---|---|
| `bundle` | str, `id` of [deploy.json](deploy.md); empty on the dev box |
| `event` | str, `open` (a project was opened, or production mode began) or `timer` |

| Reply | |
|---|---|
| `ok` | bool, required |
| `detail` | str, for the operator: "expired on 2026-12-01" |
| `check_again_s` | i64, ask again after so many seconds; 0 or absent = not again. At most 31 days |
| `$fault` | str: no answer, and why |

It is asked in production mode only. `deploy.json` says whether a bundle has a check
(`hooks.license`), so a provider that fails to load is not a way around it.

| Answer | At `open` | At `timer` |
|---|---|---|
| `ok: true` | runs | runs, also after a refusal |
| `ok: false` | refused: `license_refused` | refused: `license_refused` |
| none (`$fault`, no `ok`, no provider) | refused: `license_no_answer` | the line goes on; health `degraded`, `license_no_answer` |

After no answer it is asked again in 60 s. **Refused** means: inspections that run end and
report as always, then dispatch is down. Frames that arrive are dropped with the reason, `run`
fails with it, and health has a `host` / `license` component (`failed`). Tuning, commits and reading go on, and a
commit is never cut in half. The next `ok: true` brings dispatch up again.

A `timer` call runs on a thread of its own beside inspection, so the provider must be thread-safe
(`reentrant`, as capability providers are). A command that unloads plugins waits for it: answer
within a few seconds. An answer counts only for the project that was open when it was asked: opening
the project again asks again.

Reference provider, for tests only: `qa/qa_production_mode/plugins/license_file`.
