#pragma once
//
// xi_pm_project.hpp — PluginManager project lifecycle + working-copy concern.
//
// Out-of-class inline definitions for:
//   create_project / close_project / commit_working_copy /
//   reopen_fresh_working_copy / open_project
//
// open_project also parses project.json (parallelism / runtime / plugin_dirs /
// plugins / instances) and drives project-plugin compile + external resolution.
//
// Mechanically extracted from xi_plugin_manager.hpp — bodies are byte-identical
// to the former in-class definitions.
//
#include "xi_pm_manager_core.hpp"
#include "xi_project.hpp"     // kProjectSchema* + parse_project_schema (loader gate)

#include <algorithm>          // std::min/std::max (group clamps)
#include <cstdio>
#include <filesystem>
#include <functional>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>

namespace xi {

inline bool PluginManager::create_project(const QuiesceToken& /*quiesced: proof the caller has quiesced dispatch*/,
                                          const std::string& folder, const std::string& name) {
    Building lk(*this);
    remember_all_locked_();
    set_project_id_locked_(folder);
    if (overrides_) overrides_->set_keys({});
    std::filesystem::create_directories(folder);
    std::filesystem::create_directories(std::filesystem::path(folder) / "instances");

    // Drop any stale folder/registry entries from a previous project
    for (auto& [k, v] : project_.instances) {
        InstanceRegistry::instance().remove(k);
        InstanceFolderRegistry::instance().clear(k);
    }
    project_.name = name;
    project_.folder_path = folder;
    assets::store().set_project(std::filesystem::path(folder) / "assets");
    project_.script_path = (std::filesystem::path(folder) / "inspect.cpp").string();
    project_.instances.clear();
    // New projects start with the local ./plugins root visible + an empty
    // plugins map; declare each plugin (or add it from the Plugin Browser).
    project_.plugin_dirs = {"./plugins"};
    project_.plugins.clear();
    // P2b-2 review #3: a fresh project starts with default dispatch config —
    // the replaced project's workflows block (subscriptions) and parallelism
    // settings must not keep routing this one (its project.json has neither).
    project_.dispatch_threads  = 1;
    project_.queue_depth       = 100;
    project_.overflow          = "drop_oldest";
    project_.result_order      = "completion";
    project_.groups.clear();
    project_.default_group.clear();
    project_.has_workflows = false;
    project_.workflows.clear();

    // Write initial project.json
    save_project_locked();

    // Create a starter inspect.cpp if it doesn't exist
    if (!std::filesystem::exists(project_.script_path)) {
        std::string body =
            "// " + name + " — inspection script\n"
            "#include <xi/xi.hpp>\n"
            "#include <xi/xi_use.hpp>\n"
            "// xi.hpp is OpenCV-free. For image ops add #include <xi/xi_cv.hpp>\n"
            "// and call cv:: on xi::as_cv_mat(img) / Image::create_in_pool().\n"
            "// Publish results through the `expose` plugin:\n"
            "//   xi::use(\"expose\").push(pack)  (pack: <xi/xi_script_pack.hpp>)\n\n"
            "XI_INSPECT_ENTRY(t, frame) {\n"
            "    (void)t; (void)frame;  // t = this run's trigger: t.image(\"cam\")\n"
            "    // TODO: add inspection logic\n"
            "}\n";
        xi::atomic_write(project_.script_path, body);
    }
    return true;
}

inline void PluginManager::close_project(const QuiesceToken& /*quiesced: proof the caller has quiesced dispatch*/) {
    Building lk(*this);
    remember_all_locked_();
    if (overrides_) overrides_->set_keys({});
    for (auto& [k, v] : project_.instances) {
        InstanceRegistry::instance().remove(k);
        InstanceFolderRegistry::instance().clear(k);
    }
    // Destroy instances FIRST — same constraint as open_project (line
    // ~995): CAbiInstanceAdapter's destructor calls the plugin's
    // destroy_fn, which lives in the project plugin's DLL. FreeLibrary
    // before the adapter dies leaves the destructor calling a dangling
    // function pointer and the backend SEGVs. Clearing project_
    // instances explicitly here lets us choose the order; the
    // subsequent project_ = ProjectInfo{} would only destroy them
    // after the FreeLibrary calls below if we relied on aggregate
    // assignment.
    // FL r8 P1 reproducer: harness_open_close_cycle.py iter 0.
    project_.instances.clear();
    inst_state_.clear();   // host-tracked lifecycle state dies with the instances
    // Now safe to drop the previous project's plugins — adapters are
    // gone, no live destroy_fn callers remain.
    // #9/#13: free EVERY plugin this project loaded — compiled project plugins
    // AND compile:false externals AND manifest-renamed ones — by the SAME key
    // that holds the HMODULE in plugins_ (the manifest name). The prior loop
    // iterated project_plugin_origin_ (folder-keyed, externals absent) and so
    // missed renamed handles + every external, leaking the HMODULE and leaving a
    // stale entry that shadowed the next project's same-named plugin.
    for (auto& key : project_loaded_plugins_) {
        auto it = plugins_.find(key);
        if (it != plugins_.end()) {
            // RT5/N1/J2/J3/L1/O2 family — DLL teardown without machine-provider
            // reconciliation. A machine autoload provider can be backed by a
            // module this loop is about to FreeLibrary (an autoload-eligible
            // PROJECT plugin, or a global lib plugin this project's same-named
            // plugin shadowed in plugins_). The autoload reconciler at the end
            // of close_project only ADDS providers — it never removes a stale
            // machine_instances_ entry, and for a plugin erased from plugins_
            // below it can't recreate one either — so pre-fix the provider's
            // InstanceRegistry entry + CapRegistry registrations stayed ACTIVE
            // with handlers pointing into the UNMAPPED module (forever, for an
            // erased plugin; and even transiently a plugin-owned thread is
            // outside close_project's host-dispatch drain and can call into
            // freed code). Evict BEFORE FreeLibrary — evict_machine_provider_
            // locked_ sweeps this owner's cap names synchronously, so no
            // handler outlives the module. close_project is full teardown, so
            // unload with NO reinstate is correct here; the reconciler below
            // reinstates any provider whose global DLL is still mapped,
            // exactly as before.
            unload_module_locked_(key);
            plugins_.erase(it);
        }
    }
    project_loaded_plugins_.clear();
    project_plugin_origin_.clear();
    project_ = ProjectInfo{};
    assets::store().set_project({});
    project_packages_.clear();
    resolve_packages_locked_();
    // V3: machine-autoloaded lib providers are machine-scoped — they survive the
    // project teardown above (never in project_.instances / project_loaded_
    // plugins_). Reinstate any that THIS project had displaced with its own
    // instance (their global DLL is still mapped in plugins_), so a capability
    // that was project-provided stays available after close. No-op at boot / when
    // nothing was displaced.
    autoload_machine_providers_locked_();
}

// ---- working copy (transactional edits at <project>/.xinsp_work) --------
// Constants + the filesystem mechanics (seed/mirror/exclude/gitignore) live
// in xi_working_copy.hpp; the aliases in the core header keep the references
// terse. The stateful transactional methods (open/commit/discard) stay here.

// Commit: mirror the working copy back onto the canonical project (adds +
// overwrites + deletes removed files), so the on-disk project reflects every
// edit made this session. No-op error if no working copy is active.
inline bool PluginManager::commit_working_copy(const QuiesceToken& /*quiesced: proof the caller has quiesced dispatch*/) {
    std::lock_guard<std::mutex> lk(mu_);
    if (canonical_path_.empty()) return false;
    if (!xi::wc::commit_tree(project_.folder_path, canonical_path_)) {
        std::fprintf(stderr, "[xinsp2] working copy: commit FAILED (disk full, a file in use?)\n");
        return false;
    }
    settle_layers_locked_();
    std::fprintf(stderr, "[xinsp2] working copy: committed to %s\n",
                 canonical_path_.c_str());
    return true;
}

// Discard: throw the working copy away, seed it again from the canonical project and reopen.
inline PluginManager::Discard PluginManager::reopen_fresh_working_copy(const QuiesceToken& quiesced /*proof the caller has quiesced dispatch*/) {
    std::string canon;
    {
        std::lock_guard<std::mutex> lk(mu_);
        if (canonical_path_.empty()) return Discard::Kept;
        canon = canonical_path_;
        reopening_ = true;
    }
    struct Done { bool& f; ~Done() { f = false; } } done{reopening_};
    // close_project()/open_project() each take mu_ — don't hold it here.
    // (Both are destructive; the caller's quiesce proof threads through.)
    close_project(quiesced);
    // Discard throws away UNCOMMITTED edits. A commit that was cut short is none of them: it is
    // finished first, from its own snapshot (bug #14), and only then the working copy goes.
    const bool gone = xi::wc::finish_commit(canon) && xi::wc::drop_working_copy(canon);
    if (!gone)
        std::fprintf(stderr, "[xinsp2] working copy: discard KEPT the working copy (a pending commit "
                     "could not be finished, or its files are in use)\n");
    if (!open_project(quiesced, canon, /*working_copy=*/true)) return Discard::Failed;   // seeds again if it is gone
    return gone ? Discard::Done : Discard::Kept;
}

inline bool PluginManager::open_project(const QuiesceToken& /*quiesced: proof the caller has quiesced dispatch*/,
                                        const std::string& folder_arg, bool working_copy) {
    Building lk(*this);

    // A commit that was cut short is finished before anything reads the project. When that is
    // not possible the project is a mixture: only a working copy that is there already can be
    // opened.
    if (!xi::wc::finish_commit(folder_arg) &&
        !(working_copy && std::filesystem::exists(std::filesystem::path(folder_arg) / kWorkingCopyDir / "project.json"))) {
        last_open_error_ = xi::wc::kCannotFinish;
        return false;
    }
    // The same for a save: of the project, and of its working copy.
    const auto scratch_dir = std::filesystem::path(folder_arg) / kWorkingCopyDir;
    if (!saveset::finish_save(folder_arg) || (working_copy && !saveset::finish_save(scratch_dir))) {
        last_open_error_ = "an interrupted save of this project cannot be finished (a file is in use, or the disk is full "
                           "or read-only): free it and open the project again";
        return false;
    }

    // Working-copy mode: operate on a scratch copy at <project>/.xinsp_work
    // so edits never touch the canonical project until an explicit commit
    // (and survive a backend crash — the scratch is on disk). Resume an
    // existing scratch (crash recovery / unsaved session); otherwise seed it
    // from the canonical project. `folder` is then rebased to the scratch so
    // ALL downstream logic (compile, instances, saves) uses the working copy.
    std::string folder = folder_arg, canonical;
    if (working_copy) {
        std::filesystem::path canon = folder_arg;
        if (!std::filesystem::exists(canon / "project.json")) return false;
        std::filesystem::path scratch = canon / kWorkingCopyDir;
        if (!std::filesystem::exists(scratch / "project.json")) {
            // Honour the seed result the SAME way commit_working_copy honours
            // mirror_tree's: a swallowed copy failure (disk full, locked/denied
            // file) would leave a TORN scratch that still happens to carry
            // project.json — the exists() guard below would then accept it as
            // authoritative, the user edits it, and the eventual commit's
            // mirror_tree PRUNES the canonical files that merely failed to copy
            // in. That's silent data loss. seed_working_copy returns false on a
            // failed copy AND has already removed the partial scratch (so no
            // later crash-resume / resume-existing path can adopt it) — we then
            // abort the working-copy open rather than present a torn scratch.
            if (!xi::wc::seed_working_copy(canon, scratch)) {
                std::fprintf(stderr, "[xinsp2] working copy: seed of %s FAILED "
                             "(disk full / locked file?) — removed partial scratch, "
                             "aborting working-copy open\n", scratch.string().c_str());
                return false;
            }
            std::fprintf(stderr, "[xinsp2] working copy: seeded %s from project\n",
                         scratch.string().c_str());
        } else {
            std::fprintf(stderr, "[xinsp2] working copy: resuming existing %s\n",
                         scratch.string().c_str());
        }
        xi::wc::ensure_gitignore(canon, ".xinsp_*/");
        canonical = canon.string();
        folder = scratch.string();
    }

    auto pj = std::filesystem::path(folder) / "project.json";
    if (!std::filesystem::exists(pj)) return false;   // up to here the old project stays open
    canonical_path_ = canonical;

    // Unregister old instances from the global registries.
    remember_all_locked_();
    if (overrides_) overrides_->set_keys({});
    for (auto& [k, v] : project_.instances) {
        InstanceRegistry::instance().remove(k);
        InstanceFolderRegistry::instance().clear(k);
    }
    // Destroy old instances FIRST — CAbiInstanceAdapter's destructor
    // calls its plugin's destroy_fn, which lives in the project
    // plugin's DLL. If we FreeLibrary the DLL before the adapter
    // dies (the prior order did), the destructor calls a dangling
    // function pointer and SEGVs the backend on a reopen.
    project_.instances.clear();

    // Now safe to drop the previous project's plugins — adapters
    // are gone, no live destroy_fn callers remain.
    // #9/#13: free EVERY plugin this project loaded by the manifest-name key
    // that holds the HMODULE (see close_project for the rationale) — externals
    // + renamed plugins included, so the prior project leaves no stale entry to
    // shadow this one's same-named plugin.
    for (auto& key : project_loaded_plugins_) {
        auto it = plugins_.find(key);
        if (it != plugins_.end()) {
            // RT5/N1 family, third evict site (project-over-project reopen):
            // this loop used to FreeLibrary with NO machine-provider evict, so
            // a live "@auto:" adapter backed by the previous project's module
            // kept ACTIVE CapRegistry handlers pointing into the unmapped DLL
            // — the first capability call after the reopen crashed. Unload
            // through the one primitive (evict-then-free, synchronous cap
            // sweep); the autoload reconcile after this open reinstates any
            // provider whose global DLL is still mapped.
            unload_module_locked_(key);
            plugins_.erase(it);
        }
    }
    project_loaded_plugins_.clear();
    project_plugin_origin_.clear();
    project_.folder_path = folder;
    assets::store().set_project(std::filesystem::path(folder) / "assets");

    // Parse project.json
    std::ifstream f(pj.string());
    std::stringstream ss;
    ss << f.rdbuf();
    std::string content = ss.str();

    // Minimal parsing — extract name, script, plugins, instances
    auto name_opt = extract_string(content, "name");
    if (name_opt) project_.name = *name_opt;
    auto script_opt = extract_string(content, "script");
    // SECURITY (P1): `script` is VERBATIM from project.json and becomes the
    // cl.exe SOURCE for the project compile — joined with operator/, an
    // absolute value discards the project folder and a "../" chain climbs out
    // of it, so a semi-trusted project could compile+run an out-of-tree,
    // pre-planted source file. Refuse the open loudly (same fail-loud shape
    // as the schema gate below: last_open_error_ + stderr + return false)
    // rather than degrade — a project whose script points outside its own
    // tree is hostile or broken either way. See path_is_contained
    // (xi_pm_parse.hpp) for the guard + threat model.
    if (script_opt &&
        !path_is_contained(std::filesystem::path(folder), *script_opt)) {
        last_open_error_ =
            "project.json 'script' (\"" + *script_opt + "\") is absolute or "
            "escapes the project folder ('..') — refusing to open: the "
            "inspection script must live inside the project tree "
            "(path-containment guard; an out-of-tree script would be compiled "
            "and executed from an arbitrary machine path).";
        std::fprintf(stderr, "[xinsp2] %s\n", last_open_error_.c_str());
        return false;
    }
    project_.script_named = script_opt.has_value();
    if (script_opt) project_.script_path = (std::filesystem::path(folder) / *script_opt).string();
    else            project_.script_path = (std::filesystem::path(folder) / "inspect.cpp").string();

    // Reset the dispatch knobs to their defaults, then parse project.json
    // with yyjson below — never substring scans (a tool / human formatting
    // the JSON with a space after the colon, Python's json.dumps default,
    // used to drop fields silently). A legacy `trigger_policy` block is
    // ignored: it was removed in the ABI-v6 dispatch cleanup (note below).
    project_.dispatch_threads  = 1;
    project_.queue_depth       = 100;
    project_.overflow          = "drop_oldest";
    project_.result_order      = "completion";
    project_.groups.clear();
    project_.default_group.clear();
    project_.has_workflows = false;
    project_.workflows.clear();
    project_.runtime_priority.clear();
    project_.runtime_timer_fps = -1;
    // Reset surfaced warnings here (before the project.json parse) so group
    // parse warnings, compile failures, and bad instances all accumulate.
    last_open_warnings_.clear();
    if (overrides_) {
        overrides_->clear_project();   // P4a: project layers of the new project
    }
    set_project_id_locked_(folder_arg);
    // Reset any prior hard-refusal reason (unrecognized schema) so it never
    // leaks into this open's result.
    last_open_error_.clear();
    // Was the top-level project.json itself well-formed? A malformed file
    // (truncated / garbage) used to load "successfully" with all defaults and
    // no signal to the user — surface it as an open warning below.
    bool project_json_malformed = false;
    // External plugin coordinates (resolved after project-local plugins build):
    // plugin_dirs = ordered search roots; plugins = { label: { path } } refs.
    std::vector<std::string> proj_plugin_dirs;
    std::vector<ProjectInfo::PluginRef> proj_plugin_refs;
    // H2: {name, plugin} entries declared in project.json's top-level `instances`
    // array. Instances only materialize from instances/<name>/instance.json
    // (scanned below); a project.json-only entry is inert. Collected here so the
    // post-scan cross-check can warn loudly about any phantom (no backing dir).
    std::vector<std::pair<std::string, std::string>> proj_declared_instances;
    // Project-level DEFAULT for a `plugins` entry that omits its own `compile`
    // flag; per-entry `compile` (parsed below) overrides it. Default off.
    bool proj_plugin_dirs_compile = json_flag_true(content, "plugin_dirs_compile");
    yyjson_doc* doc = yyjson_read(content.c_str(), content.size(), 0);
    yyjson_val* root = doc ? yyjson_doc_get_root(doc) : nullptr;
    if (root) {
        // Schema-identity gate (Finding 2 / adoption item 12) — same discipline
        // as the plugin ABI load gate: a MISSING schema is accepted as a legacy
        // (pre-schema) file and logged once; a RECOGNIZED family whose major is
        // this backend's (or older) loads normally; an unrecognized family or a
        // FUTURE major is REFUSED with both versions named, rather than silently
        // mis-read. A save later stamps the current schema onto a legacy file.
        if (yyjson_val* sv = yyjson_obj_get(root, "schema");
            sv && yyjson_is_str(sv) && yyjson_get_str(sv)) {
            std::string sch = yyjson_get_str(sv);
            int major = 0;
            bool recognized = xi::project::parse_project_schema(sch, major);
            if (!recognized || major > xi::project::kProjectSchemaMajor) {
                last_open_error_ =
                    "project.json declares schema \"" + sch + "\" but this backend "
                    "understands \"" + std::string(xi::project::kProjectSchema) +
                    "\" (family " + std::string(xi::project::kProjectSchemaFamily) +
                    ", major " + std::to_string(xi::project::kProjectSchemaMajor) +
                    ") — refusing to open a project file from a newer/unknown format "
                    "rather than silently mis-read it. Open it with a matching backend "
                    "version.";
                std::fprintf(stderr, "[xinsp2] %s\n", last_open_error_.c_str());
                yyjson_doc_free(doc);
                return false;
            }
            // recognized current-or-older major → load normally (no log).
        } else {
            std::fprintf(stderr,
                "[xinsp2] project.json has no \"schema\" field — treating as a "
                "legacy (pre-schema) project; the next save will stamp \"%s\".\n",
                xi::project::kProjectSchema);
        }
        if (yyjson_val* pd = yyjson_obj_get(root, "plugin_dirs"); pd && yyjson_is_arr(pd)) {
            size_t _pi, _pn; yyjson_val* it;
            yyjson_arr_foreach(pd, _pi, _pn, it)
                if (yyjson_is_str(it) && yyjson_get_str(it)) proj_plugin_dirs.push_back(yyjson_get_str(it));
        }
        if (yyjson_val* pl = yyjson_obj_get(root, "plugins"); pl && yyjson_is_obj(pl)) {
            size_t _pi, _pn; yyjson_val *k, *v;
            yyjson_obj_foreach(pl, _pi, _pn, k, v) {
                if (!yyjson_is_obj(v)) continue;
                const char* label = yyjson_get_str(k);
                yyjson_val* pathv = yyjson_obj_get(v, "path");
                if (label && pathv && yyjson_is_str(pathv) && yyjson_get_str(pathv)) {
                    bool compile = proj_plugin_dirs_compile;   // project default
                    if (yyjson_val* cv = yyjson_obj_get(v, "compile"); cv && yyjson_is_bool(cv))
                        compile = yyjson_get_bool(cv);          // per-plugin override
                    proj_plugin_refs.push_back({label, yyjson_get_str(pathv), compile});
                }
            }
        }
        // H2: collect the top-level `instances` array (shape: [{name, plugin}]).
        // We DON'T materialize from it — that stays the instances/<name>/
        // instance.json job below — but we remember the declared names so a
        // phantom entry (declared here, no backing dir) gets a loud warning
        // instead of silently doing nothing (found by qa_multi_graph).
        if (yyjson_val* insts = yyjson_obj_get(root, "instances"); insts && yyjson_is_arr(insts)) {
            size_t _ii, _in; yyjson_val* it;
            yyjson_arr_foreach(insts, _ii, _in, it) {
                if (!yyjson_is_obj(it)) continue;
                const char* nm = nullptr; const char* pl = nullptr;
                if (yyjson_val* nv = yyjson_obj_get(it, "name");   nv && yyjson_is_str(nv)) nm = yyjson_get_str(nv);
                if (yyjson_val* pv = yyjson_obj_get(it, "plugin"); pv && yyjson_is_str(pv)) pl = yyjson_get_str(pv);
                if (yyjson_obj_get(it, "def")) continue;   // the saved def of one that the script declares
                if (nm && *nm) proj_declared_instances.emplace_back(nm, pl ? pl : "");
            }
        }
        // (trigger_policy removed in the ABI-v6 dispatch cleanup — multi-cam
        // sync is now a gathering plugin, so the bus does no correlation. A
        // legacy trigger_policy block in project.json is simply ignored.)
        // runtime block — operational knobs (also live-settable). process_priority
        // applied on open; timer_fps seeds the live timer rate.
        if (yyjson_val* rt = yyjson_obj_get(root, "runtime"); rt && yyjson_is_obj(rt)) {
            if (yyjson_val* k = yyjson_obj_get(rt, "process_priority"); k && yyjson_is_str(k) && yyjson_get_str(k))
                project_.runtime_priority = yyjson_get_str(k);
            if (yyjson_val* k = yyjson_obj_get(rt, "timer_fps"); k && yyjson_is_num(k))
                project_.runtime_timer_fps = (int)yyjson_get_num(k);
        }
        // One lane's knobs (a parallelism.groups entry or a `workflows` entry —
        // P2b-2: a workflow's lane IS a dispatch group, parsed by the same code).
        // Only the keys present override `grp`; `who` names it in warnings.
        // `dispatch_threads` is accepted as an alias of max_parallel (the
        // project-level spelling) for WORKFLOW lanes only (`dt_alias`): a legacy
        // parallelism.groups entry keeps ignoring it exactly as before P2b-2
        // (review #22 — an old project must not gain workers on upgrade).
        auto parse_lane_fields = [&](yyjson_val* g, ProjectInfo::DispatchGroup& grp, const std::string& who,
                                     const std::function<void(const std::string&, const std::string&)>& warn,
                                     bool dt_alias) {
            if (yyjson_val* k = yyjson_obj_get(g, "dispatch_threads"); dt_alias && k && yyjson_is_num(k))
                grp.max_parallel = std::min(32, std::max(1, (int)yyjson_get_num(k)));
            if (yyjson_val* k = yyjson_obj_get(g, "max_parallel"); k && yyjson_is_num(k))
                grp.max_parallel = std::min(32, std::max(1, (int)yyjson_get_num(k)));   // #4 clamp [1,32]
            if (yyjson_val* k = yyjson_obj_get(g, "thread_priority"); k && yyjson_is_str(k) && yyjson_get_str(k)) {
                grp.thread_priority = yyjson_get_str(k);
                if (grp.thread_priority != "high" && grp.thread_priority != "normal" && grp.thread_priority != "low") {
                    warn(who, "unknown thread_priority '" + grp.thread_priority + "' — using normal");
                    grp.thread_priority = "normal";
                }
            }
            if (yyjson_val* k = yyjson_obj_get(g, "queue_depth"); k && yyjson_is_num(k))
                grp.queue_depth = std::min(10000, std::max(0, (int)yyjson_get_num(k)));  // 0 = rendezvous (block only)
            if (yyjson_val* k = yyjson_obj_get(g, "overflow"); k && yyjson_is_str(k) && yyjson_get_str(k)) {
                grp.overflow = yyjson_get_str(k);
                // "block" supported again (interruptible back-pressure; opt-in;
                // back-pressure-tolerant sources ONLY — deadlock risk on a self-
                // feeding worker lane or a camera-callback thread; see project-
                // level note above).
                if (grp.overflow != "drop_oldest" && grp.overflow != "drop_newest" && grp.overflow != "block") {
                    warn(who, "unknown overflow '" + grp.overflow + "' — using drop_oldest");
                    grp.overflow = "drop_oldest";
                }
            }
            if (yyjson_val* k = yyjson_obj_get(g, "result_order"); k && yyjson_is_str(k) && yyjson_get_str(k)) {
                grp.result_order = yyjson_get_str(k);
                if (grp.result_order != "completion" && grp.result_order != "arrival") {
                    warn(who, "unknown result_order '" + grp.result_order + "' — using completion");
                    grp.result_order = "completion";
                }
            }
            if (yyjson_val* k = yyjson_obj_get(g, "min_interval_ms"); k && yyjson_is_num(k))
                grp.min_interval_ms = std::min(3600000, std::max(0, (int)yyjson_get_num(k)));
            // cpu_affinity: flat [0,1,..] = one shared mask; nested
            // [[..],[..]] = per-worker masks. Empty/invalid → unbound.
            // Present = REPLACES any inherited masks (a workflow overriding its
            // group template); an empty array clears them (review #15).
            if (yyjson_val* k = yyjson_obj_get(g, "cpu_affinity"); k && yyjson_is_arr(k)) {
                grp.cpu_affinity.clear();
                auto parse_set = [&](yyjson_val* arr) {
                    std::vector<int> s;
                    size_t _ei, _en; yyjson_val* e;
                    yyjson_arr_foreach(arr, _ei, _en, e) {
                        if (!yyjson_is_num(e)) continue;
                        int c = (int)yyjson_get_num(e);
                        if (c >= 0 && c < 1024) s.push_back(c);
                        else warn(who, "cpu_affinity core " + std::to_string(c) + " out of range — ignored");
                    }
                    return s;
                };
                yyjson_val* first = yyjson_arr_get(k, 0);
                if (first && yyjson_is_arr(first)) {          // nested: per-worker
                    size_t _ri, _rn; yyjson_val* row;
                    yyjson_arr_foreach(k, _ri, _rn, row)
                        if (yyjson_is_arr(row)) { auto s = parse_set(row); if (!s.empty()) grp.cpu_affinity.push_back(std::move(s)); }
                } else {                                       // flat: one shared mask
                    auto s = parse_set(k);
                    if (!s.empty()) grp.cpu_affinity.push_back(std::move(s));
                }
            }
            // depth=0 (rendezvous) requires overflow:block (both fields now
            // parsed for this group, in either order) — else clamp to 1 + warn.
            // Keeps the depth==0 dispatch branch's "never front()-on-empty"
            // invariant true by construction (see enqueue_to_lane_).
            if (grp.queue_depth == 0 && grp.overflow != "block") {
                warn(who, "queue_depth:0 (rendezvous) requires overflow:block — clamping depth to 1");
                grp.queue_depth = 1;
            }
            // Advisory (honoured, not clamped): rendezvous is strict 1-in-flight,
            // so the pool clamps it to a single worker at spawn (RB2, doc 25).
            if (grp.queue_depth == 0 && grp.max_parallel > 1)
                warn(who, "queue_depth:0 (rendezvous) runs a SINGLE worker — max_parallel is clamped to 1 at spawn (strict serial; use the plugin-semaphore path for multi-threaded admission)");
        };
        // parallelism block.
        if (yyjson_val* par = yyjson_obj_get(root, "parallelism");
            par && yyjson_is_obj(par)) {
            if (yyjson_val* k = yyjson_obj_get(par, "dispatch_threads");
                k && yyjson_is_num(k)) {
                int n = (int)yyjson_get_num(k);
                if (n < 1) n = 1;
                if (n > 32) n = 32;  // sanity cap
                project_.dispatch_threads = n;
            }
            if (yyjson_val* k = yyjson_obj_get(par, "queue_depth");
                k && yyjson_is_num(k)) {
                int n = (int)yyjson_get_num(k);
                // 0 is now valid — the RENDEZVOUS (synchronous-handoff) rung (only
                // with overflow:block; validated below once overflow is also known).
                if (n < 0)     n = 0;
                if (n > 10000) n = 10000;
                project_.queue_depth = n;
            }
            if (yyjson_val* k = yyjson_obj_get(par, "overflow");
                k && yyjson_is_str(k) && yyjson_get_str(k)) {
                std::string s = yyjson_get_str(k);
                // "block" is supported again (safe interruptible back-pressure form:
                // the producer parks on a slot and a stop/teardown wakes it to DROP,
                // so it can't hang teardown). OPT-IN only, and ONLY for a back-
                // pressure-TOLERANT source (dedicated timer/emit or file/disk batch
                // thread). Do NOT point block at a self-feeding worker lane (parked
                // worker can't drain its own lane → deadlock until stop) or a real-
                // time camera-callback thread (stalls acquisition). Default stays
                // drop_oldest (the line wants the freshest frame).
                if (s == "drop_oldest" || s == "drop_newest" || s == "block") {
                    project_.overflow = s;
                } else {
                    std::fprintf(stderr,
                        "[xinsp2] project.json parallelism.overflow "
                        "unknown value '%s' — using drop_oldest\n",
                        s.c_str());
                }
            }
            if (yyjson_val* k = yyjson_obj_get(par, "result_order");
                k && yyjson_is_str(k) && yyjson_get_str(k)) {
                std::string s = yyjson_get_str(k);
                if (s == "completion" || s == "arrival") {
                    project_.result_order = s;
                } else {
                    std::fprintf(stderr,
                        "[xinsp2] project.json parallelism.result_order "
                        "unknown value '%s' — using completion\n",
                        s.c_str());
                }
            }
            // depth=0 (rendezvous) is ONLY valid with overflow:block. With a drop
            // policy it has no slot to hold the event and no rendezvous wait, so it
            // would degenerate to "drop unless a worker is idle this instant" AND
            // could hit front() on an empty queue. Validate now that BOTH fields are
            // known (either may have parsed first): clamp back to 1 + warn loudly.
            if (project_.queue_depth == 0 && project_.overflow != "block") {
                std::fprintf(stderr,
                    "[xinsp2] project.json parallelism.queue_depth:0 (rendezvous) "
                    "requires overflow:block — clamping depth to 1\n");
                project_.queue_depth = 1;
            }
            // Advisory: depth-0 (rendezvous) is strict serial by definition, so the
            // dispatch pool CLAMPS it to a single worker at spawn (RB2, doc 25) — with
            // >1 the release-on-take path would otherwise run inspections concurrently
            // and break the 1-in-flight guarantee. The config value is left as-set; the
            // runtime just honours the rendezvous semantics. For multi-threaded
            // admission use the plugin-semaphore path over a NORMAL lane (doc 24 §4).
            if (project_.queue_depth == 0 && project_.dispatch_threads > 1) {
                std::fprintf(stderr,
                    "[xinsp2] project.json parallelism.queue_depth:0 (rendezvous) runs a "
                    "SINGLE worker — dispatch_threads=%d is clamped to 1 at spawn "
                    "(rendezvous is strict serial; use the plugin-semaphore path for "
                    "multi-threaded admission)\n", project_.dispatch_threads);
            }
            // parallelism.groups + default_group (optional; empty = legacy pool)
            if (yyjson_val* arr = yyjson_obj_get(par, "groups"); arr && yyjson_is_arr(arr)) {
                auto warn = [&](const std::string& who, const std::string& msg) {
                    last_open_warnings_.push_back({who, "", msg});
                    std::fprintf(stderr, "[xinsp2] parallelism.groups: %s — %s\n", who.c_str(), msg.c_str());
                };
                size_t _gi, _gn; yyjson_val* g;
                yyjson_arr_foreach(arr, _gi, _gn, g) {
                    if (!yyjson_is_obj(g)) continue;
                    ProjectInfo::DispatchGroup grp;
                    if (yyjson_val* k = yyjson_obj_get(g, "name"); k && yyjson_is_str(k) && yyjson_get_str(k)) grp.name = yyjson_get_str(k);
                    if (grp.name.empty()) { warn("(unnamed)", "group missing 'name' — skipped"); continue; }
                    if (project_.find_group(grp.name)) { warn(grp.name, "duplicate group name — skipped"); continue; }  // #7
                    parse_lane_fields(g, grp, grp.name, warn, /*dt_alias=*/false);
                    project_.groups.push_back(std::move(grp));
                }
                if (yyjson_val* k = yyjson_obj_get(par, "default_group"); k && yyjson_is_str(k) && yyjson_get_str(k))
                    project_.default_group = yyjson_get_str(k);
                if (project_.default_group.empty() && !project_.groups.empty())
                    project_.default_group = project_.groups.front().name;
                if (!project_.default_group.empty() && !project_.find_group(project_.default_group))  // #6
                    warn(project_.default_group, "default_group names no declared group — falling back to '" +
                         (project_.groups.empty() ? std::string("(none)") : project_.groups.front().name) + "'");
            }
        }
        // P2b-2 `workflows` block (production-ready-core.md §1.2 "Two ways in"):
        //   "workflows": { "<name>": { "subscribe": [{"source": "cam0", "tag": "top"}],
        //                              "group"?: "<parallelism.groups name>",
        //                              <lane fields, as a group> } }
        // Present (even empty) = subscription routing; absent = legacy routing.
        // Each workflow's lane starts from the project parallelism defaults, then
        // the named group's lane config (a group IS a lane), then its own fields.
        if (yyjson_val* wfs = yyjson_obj_get(root, "workflows"); wfs) {
            auto warn = [&](const std::string& who, const std::string& msg) {
                last_open_warnings_.push_back({who, "", msg});
                std::fprintf(stderr, "[xinsp2] workflows: %s — %s\n", who.c_str(), msg.c_str());
            };
            if (!yyjson_is_obj(wfs)) {
                warn("(workflows)", "the workflows block must be an object keyed by workflow name — ignored (legacy routing)");
            } else {
                project_.has_workflows = true;
                size_t _wi, _wn; yyjson_val *wk, *wv;
                yyjson_obj_foreach(wfs, _wi, _wn, wk, wv) {
                    ProjectInfo::WorkflowCfg wc;
                    wc.name = yyjson_get_str(wk) ? yyjson_get_str(wk) : "";
                    if (wc.name.empty() || !yyjson_is_obj(wv)) { warn(wc.name.empty() ? "(unnamed)" : wc.name, "workflow entry must be a named object — skipped"); continue; }
                    // Review #14: a hand-edited object can repeat a key; one lane per
                    // workflow — the first entry wins, later ones are rejected.
                    bool dup_wf = false;
                    for (auto& o : project_.workflows) if (o.name == wc.name) dup_wf = true;
                    if (dup_wf) { warn(wc.name, "duplicate workflow key — skipped (one entry per workflow)"); continue; }
                    wc.lane.max_parallel = project_.dispatch_threads;
                    wc.lane.queue_depth  = project_.queue_depth;
                    wc.lane.overflow     = project_.overflow;
                    wc.lane.result_order = project_.result_order;
                    if (yyjson_val* g = yyjson_obj_get(wv, "group"); g && yyjson_is_str(g) && yyjson_get_str(g)) {
                        if (const auto* grp = project_.find_group(yyjson_get_str(g))) wc.lane = *grp;
                        else warn(wc.name, std::string("group '") + yyjson_get_str(g) + "' is not declared in parallelism.groups — using the project defaults");
                    } else {
                        wc.lane.name.clear();
                    }
                    parse_lane_fields(wv, wc.lane, wc.name, warn, /*dt_alias=*/true);
                    if (yyjson_val* m = yyjson_obj_get(wv, "map"); m)
                        warn(wc.name, "`map` belongs inside a subscription and is not supported yet — ignored");
                    if (yyjson_val* subs = yyjson_obj_get(wv, "subscribe"); subs && yyjson_is_arr(subs)) {
                        size_t _si, _sn; yyjson_val* sv;
                        yyjson_arr_foreach(subs, _si, _sn, sv) {
                            ProjectInfo::WorkflowSub sub;
                            yyjson_val* src = yyjson_is_obj(sv) ? yyjson_obj_get(sv, "source") : nullptr;
                            if (!src || !yyjson_is_str(src) || !*yyjson_get_str(src)) {
                                warn(wc.name, "subscription without a `source` — skipped");
                                continue;
                            }
                            sub.source = yyjson_get_str(src);
                            // Review #21: `map` is a per-subscription field (deferred).
                            if (yyjson_obj_get(sv, "map"))
                                warn(wc.name, "subscription `map` (source '" + sub.source + "') is not supported yet — ignored (inputs read the source pack's keys as-is)");
                            // Review #12: a malformed tag filter FAILS CLOSED — the
                            // subscription is rejected (never an empty = accept-all filter).
                            bool bad_tags = false;
                            if (yyjson_val* t = yyjson_obj_get(sv, "tag")) {
                                if (yyjson_is_str(t) && *yyjson_get_str(t)) sub.tags.emplace_back(yyjson_get_str(t));
                                else bad_tags = true;
                            }
                            if (yyjson_val* ts = yyjson_obj_get(sv, "tags")) {
                                if (!yyjson_is_arr(ts) || yyjson_arr_size(ts) == 0) bad_tags = true;
                                else {
                                    size_t _ti, _tn; yyjson_val* tv;
                                    yyjson_arr_foreach(ts, _ti, _tn, tv) {
                                        if (yyjson_is_str(tv) && *yyjson_get_str(tv)) sub.tags.emplace_back(yyjson_get_str(tv));
                                        else bad_tags = true;
                                    }
                                }
                            }
                            if (bad_tags) {
                                warn(wc.name, "subscription to '" + sub.source + "' has a malformed tag filter "
                                     "(`tag` must be a non-empty string, `tags` a non-empty array of them) — subscription rejected");
                                continue;
                            }
                            bool dup = false;
                            for (auto& o : wc.subscribe) if (o.source == sub.source) dup = true;
                            if (dup) { warn(wc.name, "duplicate subscription to '" + sub.source + "' — skipped (list its tags in one entry)"); continue; }
                            wc.subscribe.push_back(std::move(sub));
                        }
                    } else if (yyjson_obj_get(wv, "subscribe")) {
                        warn(wc.name, "`subscribe` must be an array — the workflow receives no triggered frames");
                    }
                    project_.workflows.push_back(std::move(wc));
                }
            }
        }
        yyjson_doc_free(doc);
    } else {
        yyjson_doc_free(doc);
        project_json_malformed = true;
    }
    // Compile project-local plugins BEFORE instances are loaded — the
    // instance loop below resolves plugin name → loaded DLL, and we
    // want project plugins to win over global ones with the same name.
    // (last_open_warnings_ was reset at the top of open_project so group-parse
    // warnings, compile failures, and bad instances all accumulate together.)
    // Record the malformed verdict for the lifetime of this open so the
    // save path can refuse the destructive rebuild (BUG#4). A clean open
    // sets this back to false (local default), so the flag never sticks
    // across a later good open.
    project_json_malformed_ = project_json_malformed;
    if (project_json_malformed) {
        last_open_warnings_.push_back({"", "",
            "project.json is not valid JSON - opened READ-ONLY/degraded; "
            "saves are blocked until it is fixed (check for a syntax error "
            "or truncation). Original bytes preserved as project.json.corrupt-<ts>."});
        std::fprintf(stderr, "[xinsp2] project.json malformed - opened degraded; saves blocked\n");
        // Preserve the recoverable original bytes BEFORE any later save can
        // overwrite project.json. Copy verbatim to a timestamped sibling so
        // the user (or a tool) can recover the extension-owned keys. Portable
        // timestamp via xi::wall_ms() (no platform-specific time call). Done
        // once here at open — the save path only refuses, it never copies.
        std::error_code qec;
        auto corrupt = pj;
        corrupt += ".corrupt-" + std::to_string(xi::wall_ms());
        std::filesystem::copy_file(pj, corrupt,
            std::filesystem::copy_options::overwrite_existing, qec);
        if (qec) {
            std::fprintf(stderr,
                "[xinsp2] project.json: could not write quarantine copy %s (%s)\n",
                corrupt.string().c_str(), qec.message().c_str());
        } else {
            std::fprintf(stderr, "[xinsp2] project.json: preserved original bytes as %s\n",
                         corrupt.string().c_str());
        }
    }
    // Alongside packages/, loose plugins (local + external) come from the
    // project.json `plugins` declarations, resolved against `plugin_dirs`. There
    // is NO auto-discovery of <project>/plugins/* — a folder there does nothing
    // until it's listed in `plugins`. `plugin_dirs` falls back to ["./plugins"]
    // only when unset; set it and you get exactly your roots (re-add "./plugins"
    // yourself if you still want it). Each `plugins` entry's `compile` decides
    // whether its resolved folder is cl.exe-compiled / treated as a trusted
    // project plugin (recompile/rebuild-able) or just registered.
    // Persist the declarations as-written (pre-fallback) so save_project_locked
    // round-trips them without baking in the implicit ./plugins.
    project_.plugin_dirs = proj_plugin_dirs;
    project_.plugins     = proj_plugin_refs;
    if (proj_plugin_dirs.empty()) proj_plugin_dirs.push_back("./plugins");
    resolve_external_project_plugins_locked_(folder, proj_plugin_dirs, proj_plugin_refs);

    // Scan instances/ subdirectories. A broken instance.json or a
    // factory that throws must NOT abort the whole project load —
    // record the failure in last_open_warnings_ and move on. The
    // user can read it via cmd:open_project_warnings and decide
    // whether to fix or delete the bad instance folder.
    // (last_open_warnings_ already cleared above before plugin compile.)
    auto inst_dir = std::filesystem::path(folder) / "instances";
    bool warned_iso_deprecated_ = false;
    // Whose machine override is whose, before any is applied.
    std::vector<std::string> lost;
    const auto keys = override_::assign_keys(override_keys_on_disk_(inst_dir), project_id_, lost);
    for (const auto& n : lost)
        last_open_warnings_.push_back({n, "", "another instance already has the machine override this one asks for "
            "(its instance.json, or one renamed from that name): '" + n + "' gets its own, overrides/" + keys.at(n) + ".json"});
    if (overrides_) overrides_->set_keys({keys.begin(), keys.end()});
    if (std::filesystem::exists(inst_dir)) {
        // Capability providers first: what the others load may need one (an encoded asset).
        std::vector<std::filesystem::directory_entry> entries, others;
        for (auto& entry : std::filesystem::directory_iterator(inst_dir)) {
            if (!entry.is_directory() || without_.count(entry.path().filename().string())) continue;
            const auto ij = entry.path() / "instance.json";
            std::ifstream f(ij);
            std::stringstream ss;
            ss << f.rdbuf();
            const auto it = plugins_.find(extract_string(ss.str(), "plugin").value_or(""));
            (it != plugins_.end() && it->second.is_lib ? entries : others).push_back(entry);
        }
        entries.insert(entries.end(), others.begin(), others.end());
        for (auto& entry : entries) {
            std::string inst_name = entry.path().filename().string();
            try {
            auto ij = entry.path() / "instance.json";
            if (!std::filesystem::exists(ij)) {
                // A removed instance (remove_instance keep-folder tombstone
                // instance.json.removed) or an empty leftover folder is not a
                // broken instance: skip it silently (no open warning, so no
                // load_failed health row).
                std::error_code tec;
                if (std::filesystem::exists(entry.path() / "instance.json.removed", tec) ||
                    std::filesystem::is_empty(entry.path(), tec))
                    continue;
                last_open_warnings_.push_back({inst_name, "", "missing instance.json"});
                std::fprintf(stderr, "[xinsp2] skip instance '%s': missing instance.json\n",
                             inst_name.c_str());
                continue;
            }
            std::ifstream ijf(ij.string());
            std::stringstream iss;
            iss << ijf.rdbuf();
            std::string ic = iss.str();
            auto plugin = extract_string(ic, "plugin");
            if (!plugin) {
                last_open_warnings_.push_back({inst_name, "", "instance.json missing 'plugin' field (or unparseable)"});
                std::fprintf(stderr, "[xinsp2] skip instance '%s': no plugin field\n",
                             inst_name.c_str());
                continue;
            }

            InstanceInfo ii;
            ii.name = inst_name;
            ii.plugin_name = *plugin;
            ii.folder_path = entry.path().string();
            if (auto k = keys.find(inst_name); k != keys.end() && k->second != inst_name) ii.override_key = k->second;
            ii.layer = extract_string(ic, "machine_layer").value_or("");
            if (auto g = extract_string(ic, "group")) ii.group = *g;   // dispatch group for this source's triggers
            // Optional per-instance concurrency cap (reentrant plugins only;
            // 0/absent = unlimited). Parse JSON for the numeric field.
            if (yyjson_doc* idoc = yyjson_read(ic.c_str(), ic.size(), 0)) {
                yyjson_val* iroot = yyjson_doc_get_root(idoc);
                if (yyjson_val* k = iroot ? yyjson_obj_get(iroot, "max_concurrency") : nullptr;
                    k && yyjson_is_num(k) && yyjson_get_num(k) > 0) {
                    ii.max_concurrency = (int)yyjson_get_num(k);
                }
                // P2a: opt-in "health":{"fault_streak":N} (N >= 1; absent/0 = off).
                if (yyjson_val* h = iroot ? yyjson_obj_get(iroot, "health") : nullptr;
                    h && yyjson_is_obj(h)) {
                    yyjson_val* n = yyjson_obj_get(h, "fault_streak");
                    if (n && yyjson_is_num(n) && yyjson_get_num(n) >= 1)
                        ii.fault_streak = (int)yyjson_get_num(n);
                }
                yyjson_doc_free(idoc);
            }
            // Auto-load the plugin if not yet loaded
            auto pit = plugins_.find(*plugin);
            if (pit != plugins_.end() && !pit->second.c_factory) {
                // Plugin discovered but not loaded — load it now
                auto& pi2 = pit->second;
                auto dll_path = std::filesystem::path(pi2.folder_path) / pi2.dll_name;
                if (std::filesystem::exists(dll_path)) {
                    pi2.handle = load_plugin_dll_(pi2, dll_path.string());
                    if (pi2.handle) {
                        // P0-D3: ABI compatibility check was missing
                        // on this code path. A stale plugin DLL built
                        // against a future ABI loaded silently and
                        // got called with the new ABI signatures —
                        // memory corruption risk. Mirror the load_plugin
                        // path's check.
                        std::string err;
                        if (!plugin_abi_compatible(pi2.handle, *plugin, pi2.json_fallback, &err)) {
                            FreeLibrary(pi2.handle);   // raw is fine: just-loaded module failed its load gate — no provider registered against it
                            pi2.handle = nullptr;
                            last_open_warnings_.push_back(
                                {inst_name, *plugin, "plugin ABI mismatch: " + err});
                            std::fprintf(stderr,
                                "[xinsp2] skip instance '%s': %s\n",
                                inst_name.c_str(), err.c_str());
                            continue;
                        }
                        // LV2-style capability handshake — same refuse-with-reason
                        // surfacing as the ABI gate just above (skip the instance,
                        // record the reason in last_open_warnings_).
                        if (!plugin_caps_compatible(pi2, &default_host_api(), *plugin, &err)) {
                            FreeLibrary(pi2.handle);   // raw is fine: failed-load-gate arm, nothing registered against this module
                            pi2.handle = nullptr;
                            last_open_warnings_.push_back(
                                {inst_name, *plugin, "plugin capability gate: " + err});
                            std::fprintf(stderr,
                                "[xinsp2] skip instance '%s': %s\n",
                                inst_name.c_str(), err.c_str());
                            continue;
                        }
                        pi2.c_factory = reinterpret_cast<PluginInfo::CFactoryFn>(
                            GetProcAddress(pi2.handle, pi2.factory_symbol.c_str()));
                        // P0-D3 (cont.): if the factory symbol doesn't
                        // resolve, the DLL is loaded but unusable.
                        // Previously left in place with handle set
                        // and factory=null; subsequent open_project
                        // attempts found a stale entry. FreeLibrary
                        // and clear handle so the entry stays in a
                        // clean "not loaded" state.
                        if (!pi2.c_factory) {
                            FreeLibrary(pi2.handle);   // raw is fine: failed-load-gate arm, nothing registered against this module
                            pi2.handle = nullptr;
                            last_open_warnings_.push_back(
                                {inst_name, *plugin,
                                 "plugin DLL has no factory symbol "
                                 + pi2.factory_symbol});
                            std::fprintf(stderr,
                                "[xinsp2] skip instance '%s': no factory '%s'\n",
                                inst_name.c_str(),
                                pi2.factory_symbol.c_str());
                            continue;
                        }
                        finish_plugin_load_(pi2, dll_path.string());   // change-gate for reload_changed
                    }
                }
            }
            if (pit != plugins_.end()) {
                auto& pi = pit->second;
                bool created = false;
                // Same registration as create_instance — needed for project-load too.
                InstanceFolderRegistry::instance().set(ii.name, entry.path());   // v13: UTF-8 from the native path
                // V3 precedence: an explicit project instance of an autoload lib
                // plugin displaces the boot machine provider so this instance
                // registers its capabilities cleanly (no ETAKEN). Reinstated on
                // close_project. (No-op unless *plugin is machine-provided.)
                evict_machine_provider_locked_(*plugin);

                // Every instance runs in-process: plugins are loaded
                // into the backend and called directly (zero-copy via
                // pointers into the host ImagePool).
                //
                // Architecture pivot (2026-05): process isolation + SHM
                // were removed in favour of a single in-process compute
                // core under a frontend supervisor. A dead plugin means
                // a dead pipeline regardless of isolation, so per-plugin
                // sandboxing bought nothing but the SHM / worker-process
                // complexity. `isolation:"process"` (and "in_process")
                // are accepted but ignored, with a one-time deprecation
                // warning, so old project.json files keep loading.
                if (auto iso = extract_string(ic, "isolation");
                    iso && *iso == "process" && !warned_iso_deprecated_) {
                    std::fprintf(stderr,
                        "[xinsp2] isolation:\"process\" is deprecated and ignored — "
                        "all plugins run in-process now (single compute core). "
                        "Remove the field from instance.json to silence this.\n");
                    warned_iso_deprecated_ = true;
                }

                // item 14: resolve the effective post-fault policy — instance.json
                // "on_fault" override if present, else the plugin default.
                ii.on_fault = parse_on_fault(extract_string(ic, "on_fault").value_or(""),
                                             pi.default_on_fault);
                if (!created && pi.c_factory) {
                    xi_host_api& host = default_host_api();
                    // ImagePoolOwnerScope tags the ctor's images and sweeps them
                    // automatically on a null return OR a throw (its dtor runs as
                    // the exception unwinds to the per-instance handler below) —
                    // the adapter never got built, so it can't sweep for us.
                    ImagePoolOwnerScope owner;
                    void* raw = owner.run_factory(
                        [&] { return pi.c_factory(&host, ii.name.c_str()); });
                    if (raw) {
                        auto adapter = std::make_shared<CAbiInstanceAdapter>(
                            ii.name, *plugin, pi.handle, raw, pi.reentrant, ii.max_concurrency, pi.is_sink);
                        // Hand the owner id to the adapter so subsequent process /
                        // exchange calls keep tagging into the same bucket.
                        adapter->adopt_owner_id(owner.release());
                        adapter->set_on_fault(ii.on_fault);             // item 14
                        adapter->set_fault_streak(ii.fault_streak);     // P2a
                        adapter->arm_reinit(pi.c_factory, &host, pi.machine_only, pi.sticky, pi.runtime);
                        adapter->set_readonly_commands(pi.readonly_commands);   // exchanges that never make a staged def stale
                        ii.instance = std::move(adapter);
                        created = true;
                    }
                }
                if (created && ii.instance) {
                    std::string cfg_val;
                    if (overrides_) {
                        overrides_->set_machine_only(*plugin, pi.machine_only, pi.sticky);
                        std::string why;
                        if (!overrides_->project_opened(inst_name, ii.layer, why))
                            last_open_warnings_.push_back({inst_name, *plugin, "its machine override is the one of a rollback that was never saved: " + why});
                    }
                    const bool live_state = !pi.machine_only.empty();   // always gets a first def, so a later edit is not its first
                    auto effective = [&](const std::string& cfg) {
                        return with_remembered_locked_(inst_name, *plugin, apply_machine_override_on_load_(inst_name, *plugin, cfg));
                    };
                    if (detail_find_key(ic, "config", cfg_val)) {
                        // FL r6 P2-3: validate instance.json.config against
                        // plugin.json.manifest.params before handing it to
                        // the plugin. Bad keys / out-of-range values still
                        // fall through to set_def() (which silently ignores
                        // unknown keys); the warnings here are how the user
                        // learns about a typo. Skipped if the plugin
                        // doesn't declare manifest.params (back-compat).
                        validate_config_against_manifest(
                            inst_name, *plugin, cfg_val,
                            pi.manifest_json, last_open_warnings_);
                        if (!pi.machine_only.empty()) {
                            const std::string ignored = override_::pick_keys(cfg_val, pi.machine_only);
                            if (!override_::is_empty_object(ignored))
                                last_open_warnings_.push_back({inst_name, *plugin,
                                    "ignored in the project: " + ignored + " (machine_only keys are read from "
                                    "<machine-dir>/overrides/" + ii.key() + ".json only)"});
                            cfg_val = override_::with_keys_of(cfg_val, def_to_carry(*ii.instance), pi.machine_only);
                        }
                        load_def_locked_(*ii.instance, inst_name, *plugin, effective(cfg_val));
                    } else if (live_state || (overrides_ && overrides_->get(inst_name))) {
                        // No project config: the project layer is the plugin's default def.
                        std::string dflt = def_to_carry(*ii.instance);
                        auto eff = effective(dflt.empty() ? "{}" : dflt);
                        if (eff != dflt || live_state) load_def_locked_(*ii.instance, inst_name, *plugin, eff);
                    }
                    InstanceRegistry::instance().add(ii.instance);
                }
                if (!created) {
                    // B-P1-2: factory failed → adapter wasn't created,
                    // but InstanceFolderRegistry::set ran a few lines
                    // up. Clear the folder-registry entry so a stale
                    // reference doesn't outlive this open_project.
                    InstanceFolderRegistry::instance().clear(inst_name);
                    const std::string why = pi.handle ? take_plugin_fault_text(pi.handle) : std::string();
                    const std::string msg = "factory " + (why.empty() ? std::string("returned null") : why);
                    last_open_warnings_.push_back({inst_name, *plugin, msg});
                    std::fprintf(stderr, "[xinsp2] skip instance '%s' (%s): %s\n",
                        inst_name.c_str(), plugin->c_str(), msg.c_str());
                } else {
                    // Only persist the InstanceInfo in project_.instances
                    // when we actually have a live adapter. Skip-bad
                    // entries shouldn't become "phantom" entries that
                    // close_project then iterates over.
                    project_.instances[ii.name] = std::move(ii);
                }
            } else {
                // B-P1-2: same gap as the factory-null branch above —
                // InstanceFolderRegistry::set wasn't called yet here
                // (we only set it after pit was found), but log+continue
                // shape stays consistent.
                last_open_warnings_.push_back(
                    {inst_name, *plugin, "plugin not loaded / not found"});
                std::fprintf(stderr,
                    "[xinsp2] skip instance '%s': plugin '%s' not loaded\n",
                    inst_name.c_str(), plugin->c_str());
            }
            } catch (const std::exception& e) {
                // B-P1-1: catch ran AFTER InstanceFolderRegistry::set
                // and (potentially) InstanceRegistry::add inside the
                // try block, but didn't undo either. Stale entries
                // leaked until the NEXT open_project's bulk clear.
                // Symmetric cleanup here:
                InstanceFolderRegistry::instance().clear(inst_name);
                InstanceRegistry::instance().remove(inst_name);
                last_open_warnings_.push_back(
                    {inst_name, "", std::string("exception: ") + e.what()});
                std::fprintf(stderr,
                    "[xinsp2] skip instance '%s': %s\n",
                    inst_name.c_str(), e.what());
            } catch (...) {
                InstanceFolderRegistry::instance().clear(inst_name);
                InstanceRegistry::instance().remove(inst_name);
                last_open_warnings_.push_back(
                    {inst_name, "", "unknown exception during load"});
                std::fprintf(stderr,
                    "[xinsp2] skip instance '%s': unknown exception\n",
                    inst_name.c_str());
            }
        }
    }

    // H2: cross-check the project.json `instances` array against what actually
    // materialized on disk. An instance ONLY exists via instances/<name>/
    // instance.json (scanned above); a project.json entry with no backing dir
    // is inert and used to vanish with NO signal — a project.json-only source
    // (e.g. an `expose` sink) that silently didn't exist (qa_multi_graph). Warn
    // loudly, naming each phantom, so the misconfig surfaces via
    // cmd:open_project_warnings instead of manifesting as a mystery-missing
    // instance far downstream. (A declared entry WHOSE dir exists but failed to
    // load was already warned by the scan loop; we key off the missing backing
    // file so we don't double-report it.)
    for (auto& [nm, pl] : proj_declared_instances) {
        auto backing = std::filesystem::path(folder) / "instances" / nm / "instance.json";
        if (std::filesystem::exists(backing)) continue;          // real dir handled above
        std::string msg =
            "declared in project.json 'instances' but has no instances/" + nm +
            "/instance.json — this entry is INERT (instances materialize only "
            "from their instance.json). Create the folder or remove the "
            "project.json entry.";
        last_open_warnings_.push_back({nm, pl, msg});
        std::fprintf(stderr,
            "[xinsp2] project.json declares instance '%s' (plugin '%s') with no "
            "backing instances/%s/instance.json — INERT, not created.\n",
            nm.c_str(), pl.c_str(), nm.c_str());
    }
    settle_layers_locked_();
    warn_unordered_outputs_locked_();
    // P4a: an override whose instance is not in this project is KEPT (overrides
    // are machine-wide: it may belong to another recipe) and reported.
    if (overrides_) {
        std::set<std::string> used;
        for (auto& [n, k] : keys) if (project_.instances.count(n)) used.insert(override_::fold(k));
        for (const auto& nm : overrides_->names()) {
            if (used.count(override_::fold(nm))) continue;
            const bool renamed = project_.instances.count(nm) != 0;   // an instance has that name, but another file
            auto o = renamed ? std::nullopt : overrides_->get(nm);
            last_open_warnings_.push_back({nm, o ? o->plugin : std::string(),
                "orphaned machine override: <machine-dir>/overrides/" + nm + ".json names no instance of this project "
                "(kept, not applied)" + (renamed ? "; instance '" + nm + "' uses " + keys.at(nm) + ".json" : std::string())});
        }
    }
    return true;
}

// Outputs ("sink": true) get their packs in frame order only from a lane with one worker or
// with result_order "arrival"; the default is "completion". Nobody sees that in a short test.
inline void PluginManager::warn_unordered_outputs_locked_() {
    std::set<std::string> sinks;
    for (auto& [n, ii] : project_.instances)
        if (auto p = plugins_.find(ii.plugin_name); p != plugins_.end() && p->second.is_sink) sinks.insert(n);
    if (sinks.empty()) return;
    std::string lanes;
    const auto look = [&](const std::string& lane, int workers, int depth, const std::string& order) {
        if (workers > 1 && depth != 0 && order != "arrival") lanes += (lanes.empty() ? "" : ", ") + lane;
    };
    if (project_.has_workflows)
        for (auto& w : project_.workflows)
            look("workflow '" + w.name + "'", w.lane.max_parallel, w.lane.queue_depth, w.lane.result_order);
    else if (!project_.groups.empty())
        for (auto& g : project_.groups) look("group '" + g.name + "'", g.max_parallel, g.queue_depth, g.result_order);
    else look("the default lane", project_.dispatch_threads, project_.queue_depth, project_.result_order);
    if (lanes.empty()) return;
    std::string names;
    for (auto& n : sinks) names += (names.empty() ? "" : ", ") + n;
    const std::string msg = "outputs (" + names + ") can get frames out of order: " + lanes + " has more than one worker "
                            "and result_order \"completion\"; set result_order \"arrival\" if an output relies on frame order";
    last_open_warnings_.push_back({"", "", msg});
    std::fprintf(stderr, "[xinsp2] WARNING: %s\n", msg.c_str());
}

// The first set_def of a new object. When it does not take the def, because an asset of it is
// not there or the plugin refuses it, the instance is out of service: faulted, quarantined,
// and the def stays its def (CAbiInstanceAdapter::refuse_until_set), sticky marks included.
// Never the plugin's defaults instead.
inline bool PluginManager::load_def_locked_(InstanceBase& inst, const std::string& name, const std::string& plugin,
                                            const std::string& def) {
    const bool ok = set_def_quiet(inst, def);
    if (auto* a = dynamic_cast<CAbiInstanceAdapter*>(&inst); a && !ok) {
        std::string why = a->asset_error();
        if (why.empty()) why = a->unconfirmed();
        if (why.empty()) why = "the plugin refused its def (the backend log has what it said)";
        a->refuse_until_set(def, why);
        set_state_locked_(name, InstState::Faulted, why);
        inst_state_[name].refused = true;
        last_open_warnings_.push_back({name, plugin, why + "; the instance does not run"});
        std::fprintf(stderr, "[xinsp2] ERROR: instance '%s' does not run: %s\n", name.c_str(), why.c_str());
    } else if (auto it = inst_state_.find(name); ok && it != inst_state_.end() && it->second.refused) {
        set_state_locked_(name, InstState::Created, "");   // it takes it now
    }
    return ok;
}

inline std::map<std::string, std::string> PluginManager::override_keys_on_disk_(const std::filesystem::path& instances) {
    std::map<std::string, std::string> said;
    std::error_code ec;
    for (std::filesystem::directory_iterator it(instances, ec), end; !ec && it != end; it.increment(ec)) {
        std::ifstream f(it->path() / "instance.json", std::ios::binary);
        if (!f) continue;
        std::stringstream ss;
        ss << f.rdbuf();
        auto key = extract_string(ss.str(), "override_key").value_or("");
        said[it->path().filename().string()] = override_::Store::valid_name(key) ? key : "";
    }
    return said;
}

inline void PluginManager::bind_override_keys_locked_(const InstanceInfo* extra) {
    if (!overrides_) return;
    std::unordered_map<std::string, std::string> keys;
    for (auto& [n, ii] : project_.instances) if (!ii.override_key.empty()) keys[n] = ii.override_key;
    if (extra && !extra->override_key.empty()) keys[extra->name] = extra->override_key;
    overrides_->set_keys(std::move(keys));
}

// What is known of an instance of this project: in memory, else from its file.
inline PluginManager::Remembered* PluginManager::recall_locked_(const std::string& key, bool make) {
    const auto id = identity_(key);
    if (auto it = remembered_.find(id); it != remembered_.end()) return &it->second;
    auto m = overrides_ ? overrides_->marks(project_id_, key) : std::nullopt;
    if (!m && !make) return nullptr;
    auto& r = remembered_[id];
    if (!m) return &r;
    r.plugin = m->plugin;
    r.known = r.file_ok = m->known;
    r.saved = m->keys;
    for (auto& k : m->keys) r.sticky[k] = override_::sticky_mark();
    return &r;
}

inline bool PluginManager::keep_switch_locked_(const InstanceInfo& ii, const std::optional<std::string>& def, std::string* err) {
    auto pit = plugins_.find(ii.plugin_name);
    if (pit == plugins_.end() || pit->second.machine_only.empty()) return true;
    auto& r = *recall_locked_(ii.key(), /*make=*/true);
    r.plugin = ii.plugin_name;
    r.known = def.has_value();
    const auto& sticky = pit->second.sticky;
    std::erase_if(r.sticky, [&](auto& e) { return std::find(sticky.begin(), sticky.end(), e.first) == sticky.end(); });
    for (auto& k : sticky)
        if (!r.known) r.sticky[k] = override_::sticky_mark();
        else if (auto v = override_::sticky_value(*def, k)) r.sticky[k] = *v;   // it says nothing: what was known before holds
    if (!overrides_) return true;
    override_::Store::Marks m{r.plugin, {}, true};
    for (auto& [k, v] : r.sticky) if (v == override_::sticky_mark()) m.keys.push_back(k);
    if (r.file_ok && m.keys == r.saved) return true;
    std::string why;
    if (!overrides_->put_marks(project_id_, ii.key(), m, why)) {
        std::fprintf(stderr, "[xinsp2] ERROR: '%s': what was switched off is not recorded for the next start: %s\n", ii.name.c_str(), why.c_str());
        if (err) *err = why;
        return false;
    }
    r.saved = m.keys;
    r.file_ok = true;
    return true;
}

inline void PluginManager::remember_switch_locked_(const InstanceInfo& ii) {
    if (!ii.instance) return;
    std::optional<std::string> def;
    auto* a = dynamic_cast<const CAbiInstanceAdapter*>(ii.instance.get());
    if (auto pit = plugins_.find(ii.plugin_name); pit == plugins_.end() || pit->second.machine_only.empty()) return;
    quiet_plugin_call(*ii.instance, "get_def()", [&] {
        def = a ? a->read_def() : std::optional<std::string>(ii.instance->get_def());
        return true;
    });
    (void)keep_switch_locked_(ii, def, nullptr);
}

inline void PluginManager::remember_all_locked_() {
    for (auto& [n, ii] : project_.instances) remember_switch_locked_(ii);
    if (reopening_) return;
    for (auto& [id, r] : remembered_) std::erase_if(r.sticky, [](auto& e) { return e.second != override_::sticky_mark(); });
    std::erase_if(remembered_, [](auto& e) { return e.second.known && e.second.sticky.empty(); });
}

inline std::string PluginManager::with_remembered_locked_(const std::string& name, const std::string& plugin,
                                                          const std::string& def) {
    auto pit = plugins_.find(plugin);
    if (pit == plugins_.end() || pit->second.machine_only.empty()) return def;
    const auto* known = recall_locked_(overrides_ ? overrides_->key(name) : name, /*make=*/false);
    if (!known) return def;
    const auto& r = *known;
    const auto& mo = pit->second.machine_only;
    const bool doubt = !r.known || r.plugin != plugin;
    if (doubt && pit->second.sticky.empty()) return override_::without_keys(def, mo);   // off by default, so off
    std::string out = def;
    for (auto& k : pit->second.sticky)
        if (doubt) out = override_::with_sticky(out, k, override_::sticky_mark());
        else if (auto v = r.sticky.find(k); v != r.sticky.end()) out = override_::with_sticky(out, k, v->second);
    return out;
}

inline std::string PluginManager::apply_machine_override_on_load_(const std::string& name,
                                                                  const std::string& plugin,
                                                                  const std::string& cfg) {
    if (!overrides_) return cfg;
    std::string err;
    auto o = overrides_->get(name, &err);
    if (!o) {
        if (!err.empty()) last_open_warnings_.push_back({name, plugin, "machine override not applied: " + err});
        return cfg;
    }
    if (o->plugin != plugin) {
        last_open_warnings_.push_back({name, plugin,
            "machine override not applied: it is for plugin '" + o->plugin +
            "' but the instance uses '" + plugin + "'"});
        std::fprintf(stderr, "[xinsp2] machine override for '%s' NOT applied (plugin '%s' != '%s')\n",
                     name.c_str(), o->plugin.c_str(), plugin.c_str());
        return cfg;
    }
    overrides_->set_project(name, cfg);
    if (!o->ignored.empty()) {
        std::string keys;
        for (auto& k : o->ignored) keys += (keys.empty() ? "'" : ", '") + k + "'";
        last_open_warnings_.push_back({name, plugin,
            "machine override ignored in this project: " + keys + " (machine_only) was set for an instance '" + name +
            "' of another project; set it here too (layer \"machine\") if it is meant for this one"});
        std::fprintf(stderr, "[xinsp2] machine override for '%s': %s ignored, it was set in another project\n",
                     name.c_str(), keys.c_str());
    }
    for (const auto& k : override_::collisions(o->base, cfg, o->patch)) {
        last_open_warnings_.push_back({name, plugin,
            "machine override collision: the project changed overridden key '" + k +
            "' since the override was written; the machine value wins"});
    }
    auto eff = override_::merge_patch(cfg, o->patch);
    if (!eff) {
        last_open_warnings_.push_back({name, plugin, "machine override not applied: project def is not JSON"});
        return cfg;
    }
    return *eff;
}

} // namespace xi
