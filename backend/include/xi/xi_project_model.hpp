#pragma once
//
// xi_project_model.hpp — the project DATA MODEL: the plain-old-data structs that
// describe an opened project (instances, trigger policy, parallelism / dispatch
// groups, compile environment). Extracted from xi_plugin_manager.hpp so the
// model is separable from the manager that loads/mutates it. No behaviour here,
// just shapes + a tiny find_group helper.
//
// (NOTE: distinct from xi_project.hpp, which is a thin set of project.json
// read/write helpers in namespace xi::project — not the model.)
//
#include "xi_instance.hpp"      // InstanceBase (held by InstanceInfo)
#include "xi_fault_policy.hpp"  // OnFault (per-instance post-fault policy, item 14)

#include <memory>
#include <string>
#include <unordered_map>
#include <vector>

namespace xi {

// Host-tracked instance lifecycle state (set_instance_def / prepare / commit_group
// move it; get_state reads it). Lives here (not in service_main) so the
// PluginManager can OWN the state map alongside the instance set and migrate it
// atomically on create/remove/rename — see PluginManager's inst_state_. The state
// is keyed by name across BOTH backend (plugin-manager) and script-declared
// instances, which is why it's a name map, not a field on InstanceInfo.
enum class InstState { Created, Active, Faulted };

struct InstStateRec {
    InstState   state = InstState::Created;
    std::string last_error;
    // Count of process() faults (SEH crash / thrown exception) for this instance.
    // A plugin null-deref'ing every frame on a bad part keeps the instance Active
    // and just returns NA — so without a count the operator only sees "NA result",
    // never that it's a crash loop. Surfaced via get_state for alerting.
    long long   crash_count = 0;
    bool        refused = false; // faulted because it did not take the def it must have
};

struct InstanceInfo {
    std::string          name;
    std::string          plugin_name;
    int                  max_concurrency = 0;  // instance.json cap; 0 = unlimited (reentrant)
    std::string          folder_path;  // project/instances/<name>/
    std::string          group;        // instance.json "group" → dispatch group for this source's triggers ("" = default)
    // Effective post-fault policy (item 14): resolved at load as the instance.json
    // "on_fault" override if present, else the plugin.json default, else Reuse.
    // Carried into the CAbiInstanceAdapter at (re)construction, like max_concurrency.
    OnFault              on_fault = OnFault::Reuse;
    // P2a opt-in inferred outage: instance.json "health":{"fault_streak":N}.
    // N consecutive fault-pack replies -> core degraded/fault_streak. 0 = off.
    int                  fault_streak = 0;
    // instance.json "override_key": the name this instance had when it was created, if a
    // rename changed it since. Its machine override stays under it. "" = its name.
    std::string          override_key;
    // instance.json "machine_layer": the machine layer it was saved with, when a rollback moved
    // both layers (override_::KeptLayers). As it is on disk.
    mutable std::string  layer;
    const std::string&   key() const { return override_key.empty() ? name : override_key; }
    std::shared_ptr<InstanceBase> instance;
};

struct ProjectInfo {
    std::string name;
    std::string folder_path;
    std::string script_path;
    bool        script_named = true;   // false: project.json names none, script_path is only the default
    std::unordered_map<std::string, InstanceInfo> instances;

    // Declarative plugin model (project.json). `plugin_dirs` = portable search
    // roots (relative / ${ENV} / ~; empty = falls back to ["./plugins"] at load).
    // `plugins` = the per-project plugin declarations resolved against them. Stored
    // here so save_project_locked round-trips them — a save must NOT drop the
    // plugin declarations. See docs/guides/write-a-plugin.md.
    struct PluginRef { std::string label, path; bool compile = false; };
    std::vector<std::string> plugin_dirs;
    std::vector<PluginRef>   plugins;

    // `parallelism.dispatch_threads`: how many dispatcher threads run
    // xi_inspect_entry concurrently. Default 1 (single
    // threaded). With no explicit `groups`, this becomes the synthesized default
    // dispatch lane's max_parallel (see start_lane_workers_). Caveats (xi::state,
    // plugin process() reentrance, watchdog) — see docs/guides/write-a-script.md.
    int           dispatch_threads = 1;

    // `parallelism.queue_depth`: size of the core's residual buffer (real bus emits
    // + synthetic timer ticks) while workers are busy. Default 100. The depth ladder
    // (docs/new_gen/24): 0 = RENDEZVOUS (synchronous handoff — the producer blocks
    // until a worker TAKES the event; zero core buffer; plugin owns 100% of the
    // queue), 1 = 1-deep pipeline (producer may run one ahead), N = N-slot buffer.
    // depth 0 REQUIRES overflow:block (the parser warns + clamps to 1 otherwise).
    int           queue_depth      = 100;

    // `parallelism.overflow`: what to do when queue_depth is full and another
    // event arrives. "drop_oldest" (default; live prefers freshest) /
    // "drop_newest" (keep FIFO; archival) / "block" (back-pressure the source —
    // lossless). "block" is the SAFE interruptible form (a stop/teardown wakes a
    // parked producer to drop, never hangs), but OPT-IN and ONLY for a back-
    // pressure-tolerant source on a dedicated emit thread (file/disk batch, a
    // timer thread). NEVER for a self-feeding worker lane (deadlock until stop) or
    // a real-time camera-callback thread (stalls acquisition) — a config error.
    std::string   overflow         = "drop_oldest";

    // `parallelism.result_order`: how per-frame output (ordered-sink flushes +
    // run_result + run_finished) is ordered on the wire under N>1. "completion" (default;
    // emit as each worker finishes) / "arrival" (emit in frame-arrival order via
    // the lane's emit gate). Only meaningful when there's real concurrency.
    std::string   result_order     = "completion";

    // ---- Dispatch groups (priority + concurrency lanes) --------------------
    // Optional. Each group owns its own worker threads (`max_parallel`) at its OS
    // `thread_priority` + its own queue; a trigger is routed by the emitting
    // source instance's "group". When ABSENT, a single default lane is
    // synthesized from the parallelism fields above — dispatch is one unified
    // lane model either way. See docs/internals/dispatch.md.
    struct DispatchGroup {
        std::string name;
        int         max_parallel    = 1;          // worker threads this group owns
        std::string thread_priority = "normal";   // "high" | "normal" | "low" (OS)
        int         queue_depth     = 100;         // 0=rendezvous (block only) / 1=pipeline / N=buffer; see doc 24
        std::string overflow        = "drop_oldest";
        std::string result_order    = "completion"; // "completion" | "arrival" (per-group)
        int         min_interval_ms = 0;             // 0 = unlimited; else min spacing between dispatch starts (rate cap)
        // CPU affinity (OS). Empty = unbound (default — OS schedules freely). Each
        // inner vector is a core-set MASK (a worker may run on ANY of those cores,
        // not pinned to one). Sizes: 0 = unbound; 1 = all workers share that mask;
        // N = worker i uses set[i % N]. Parsed from "cpu_affinity":
        //   [0,1,2,3]      → one shared mask {0,1,2,3}
        //   [[0,1],[2,3]]  → per-worker masks
        std::vector<std::vector<int>> cpu_affinity;
    };
    std::vector<DispatchGroup> groups;            // empty = one synthesized default lane
    std::string                default_group;     // group for untagged triggers

    // ---- project.json `workflows` block (P2b-2, production-ready-core.md §1.2) --
    // Optional. When PRESENT, triggered frames are routed by SUBSCRIPTION instead
    // of by source group: each listed workflow gets its OWN lane (a DispatchGroup:
    // queue_depth / overflow / max_parallel / result_order / thread_priority /
    // min_interval_ms / cpu_affinity — inherited from a named `group` and/or the
    // project parallelism defaults, then overridden per workflow), and one source
    // emit fans out to every subscribing workflow (one pack, one ref each). When
    // ABSENT (`has_workflows == false`) nothing changes: `main` is subscribed to
    // every source through the groups / default lane above.
    struct WorkflowSub {
        std::string              source;   // emitting instance name
        std::vector<std::string> tags;     // empty = every frame; else the frame's `$tag` must be one of these
    };
    struct WorkflowCfg {
        std::string              name;
        std::vector<WorkflowSub> subscribe;
        DispatchGroup            lane;     // lane.name = the inherited group ("" = none)
    };
    bool                     has_workflows = false;
    std::vector<WorkflowCfg> workflows;

    // project.json "runtime" block — operational knobs that are also live-settable
    // (cmd:set_process_priority / set_timer_fps). Applied by the backend on open.
    std::string                runtime_priority;  // "" = leave OS priority as-is
    int                        runtime_timer_fps = -1;   // <0 = unset; 0 = no ticks; >0 = fps

    const DispatchGroup* find_group(const std::string& n) const {
        for (auto& g : groups) if (g.name == n) return &g;
        return nullptr;
    }
};

// A non-fatal diagnostic produced while opening a project: a referenced
// plugin missing, an instance.json that didn't parse, a config value that
// failed validation against its manifest. Collected (not thrown) so the
// backend can open as much of the project as possible and report the rest.
struct OpenWarning {
    std::string instance;   // folder name; "" if we couldn't determine it
    std::string plugin;     // referenced plugin (may be empty/unknown)
    std::string reason;     // human-readable
};

// Static compile environment for project-level plugins. Populated once at
// backend startup so PluginManager doesn't need to know about service-main
// globals; mirrors the fields service_main feeds into xi::script::compile
// for inspection scripts.
struct CompileEnv {
    std::string include_dir;
    std::string vcvars_path;
    std::string opencv_dir;
    std::string turbojpeg_root;
    std::string ipp_root;
    bool        aot = false;   // AOT bundle: load prebuilt plugin DLLs, don't compile
};

} // namespace xi
