//
// service_cmd_project_lc.cpp — PROJECT + working-copy lifecycle command handlers:
// open/close/create/save/load_project and commit/discard_working_copy, plus the
// small session handlers cmd:ping / cmd:version / cmd:shutdown (generic service
// lifecycle, homed here rather than with the narrow script-compile machinery).
// Split from the former service_cmd_lifecycle.cpp (behavior-preserving code motion).
//
// Deliberately NOT here: cmd:compile_and_load and the script hot-swap / cross-frame
// state migration live in service_cmd_script.cpp. The set_param / set_instance_def /
// list_params / list_instances handlers live in service_cmd_project.cpp. The
// guarded_* / script_grow_retry fault-boundary templates live in service_guard.hpp.
//
#include <algorithm>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <cstdio>
#include <string>
#include <string_view>
#include <vector>

#include <yyjson.h>
#include <xi/xi_assets.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_project.hpp>
#include <xi/xi_owner_lock.hpp>

#include "service_override.hpp"   // P4a: recipe defs merge the machine override
#include "service_cmds.hpp"
#include "service_guard.hpp"          // script_grow_retry (save_project) + seh_exception (load set_def)
#include <xi/xi_health.hpp>            // IWYU: xi::health()/CompHealth/SysState (formerly transitive via service_state.hpp)
#include <xi/xi_plugin_manager.hpp>  // IWYU: PluginManager / InstanceRegistry (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_script_loader.hpp>    // IWYU: LoadedScript members — list_params/set_param (formerly transitive; now pimpl-hidden)
#include <xi/xi_ws_server.hpp>

// ---- service session lifecycle: ping / version / shutdown ------------------
void cmd_ping_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        char buf[128];
        std::snprintf(buf, sizeof(buf), R"({"pong":true,"ts":%.3f})", now_seconds());
        send_rsp_ok(srv, id, buf);
}

void cmd_version_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        std::string vd = std::string(R"({"version":")") + XINSP2_VERSION
                       + R"(","commit":")" + XINSP2_COMMIT
                       + R"(","abi":)" + std::to_string(xi::proto::kWsProtocolAbi) + "}";
        send_rsp_ok(srv, id, vd);
}

void cmd_shutdown_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Controlled teardown while everything is still alive, so nothing runs a
        // bus emit / module_lifetime deleter against a half-destroyed process at
        // static-destruction time. Single source of truth (see the function).
        controlled_shutdown_teardown_();
        send_rsp_ok(srv, id);
        g_eng.should_exit = true;
}

// ---- project + working-copy lifecycle --------------------------------------
// Config choke point for a project (re)load: every backend instance's def now comes
// from disk, so each gets one record. `persisted` is true only when that disk is
// the canonical project. With a working copy the defs come from the scratch, which
// may be a resumed (crash-recovered) edit not yet committed (review #8): an
// instance is persisted only if its scratch instance.json is byte-identical to the
// canonical one.
static bool same_file_(const std::filesystem::path& a, const std::filesystem::path& b) {
    auto read = [](const std::filesystem::path& p, std::string& out) {
        std::ifstream in(p, std::ios::binary);
        if (!in) return false;
        out.assign(std::istreambuf_iterator<char>(in), std::istreambuf_iterator<char>());
        return true;
    };
    std::string x, y;
    return read(a, x) && read(b, y) && x == y;
}

static void record_loaded_instances_(xi::ws::Server& srv, const char* op) {
    const std::string principal = config_principal_(srv);
    auto& pm = g_eng.plugin_mgr();
    std::vector<std::pair<std::string, bool>> names;
    for (auto& [k, v] : pm.project().instances) {
        bool persisted = true;
        if (pm.has_working_copy()) {
            const auto rel = std::filesystem::u8path("instances") / std::filesystem::u8path(k) / "instance.json";
            persisted = same_file_(std::filesystem::path(pm.project().folder_path) / rel,
                                   std::filesystem::path(pm.canonical_path()) / rel);
        }
        names.emplace_back(k, persisted);
    }
    config_drop_gone_(principal, op);   // first: a renamed one has its old name back, and goes on there
    unsaved_project_(op);
    for (auto& [n, persisted] : names) {
        ConfigExtra extra; extra.persisted = persisted;
        const auto before = config_head_(config_project_(), n);   // of the last session
        const auto def = snapshot_def_(n);
        apply_config_change_(principal, n, op, std::nullopt, def, extra);
        unsaved_loaded_(n, def, persisted);
        unsaved_lost_(before, def);
    }
    config_sync_providers_(principal);
    assets_project_loaded_(principal, op);
}

// What the loaded script reports: its params, its own instances with their defs. "" = no script
// is loaded, or it has no such list: nobody knows the live values, so the saved ones must stay.
static void script_values_(std::string& params, std::string& instances) {
    std::lock_guard<std::mutex> lk(g_eng.script_mu);
    if (!g_eng.script().ok()) return;
    std::vector<char> buf(xi::detail::kExchangeInitialCap);
    // Over 64 KiB a list says -needed: grow and ask again (no -1 error return here).
    auto list = [&](auto fn, std::string& out) {
        if (!fn) return;
        int n = script_grow_retry(buf, /*minus_one_is_terminal=*/false, [&](char* b, int len) { return fn(b, len); });
        if (n > 0) out.assign(buf.data(), (size_t)n);
    };
    list(g_eng.script().list_params, params);
    list(g_eng.script().list_instances, instances);
}

// Save everything that is live into the project folder the backend runs on (the working copy,
// when there is one): every instance.json, and the script's values in project.json. All of it or
// nothing; `err` then says which instance stopped it. `saved`: the targets that were written.
static bool save_live_values_(std::set<std::string>& saved, std::string& err, std::string& data, bool commit = false) {
    std::string params, instances;
    script_values_(params, instances);
    std::vector<xi::PluginManager::SaveFailure> failed;
    auto& pm = g_eng.plugin_mgr();
    if (!pm.save_values(params, instances, failed, commit)) {
        data = "{\"failed\":[";
        for (auto& f : failed) {
            data += (data.back() == '[' ? "{\"instance\":" : ",{\"instance\":");
            xp::json_escape_into(data, f.instance);
            data += ",\"reason\":";
            xp::json_escape_into(data, f.why);
            data += "}";
            err += (err.empty() ? "" : "; ") + (f.instance.empty() ? "" : "'" + f.instance + "': ") + f.why;
        }
        data += "]}";
        return false;
    }
    assets_note_change_();   // the files may name other versions now
    for (auto& [n, _] : pm.project().instances) saved.insert(n);
    if (pm.project_damaged()) return true;   // its script values were not written
    for (auto& [n, _] : parse_params_(params)) saved.insert("$param:" + n);
    for (auto& n : script_instances_()) saved.insert(n);
    unsaved_saved_();
    return true;
}

// Is `path` (the folder or its project.json) the open project, or its working copy?
static bool is_open_project_(const std::filesystem::path& path) {
    auto& pm = g_eng.plugin_mgr();
    std::error_code ec, e2;
    for (const std::string& root : {pm.project().folder_path, pm.canonical_path()}) {
        if (root.empty()) continue;
        if (std::filesystem::equivalent(path, root, ec) && !ec) return true;
        if (std::filesystem::equivalent(path, std::filesystem::path(root) / "project.json", e2) && !e2) return true;
    }
    return false;
}

// save_project {path?}: the open project (no path, its folder, its project.json), or a recipe:
// another file that gets every value, for load_project.
void cmd_save_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto path = xp::get_string_field(parsed->args_json, "path");
        auto& pm = g_eng.plugin_mgr();
        if (!path && pm.project().folder_path.empty()) { send_rsp_err(srv, id, "save_project: no project is open and no path is given"); return; }
        if (!path || is_open_project_(*path)) {
            std::set<std::string> saved;
            std::string err, data;
            if (!save_live_values_(saved, err, data)) { send_rsp_err(srv, id, "nothing was saved: " + err, data); return; }
            // With a working copy the write lands in scratch: persisted at commit.
            if (!pm.has_working_copy()) config_mark_persisted_(saved);
            else for (auto& t : saved) config_wc_note_saved_(t);
            data = "{\"saved\":" + std::to_string(saved.size()) + ",\"working_copy\":" + (pm.has_working_copy() ? "true" : "false") + "}";
            send_rsp_ok(srv, id, data);
            return;
        }
        // Read-modify-write: only the keys this command owns (params / instances / schema) change,
        // every other one stays as it is (xi_project.hpp).
        std::string params, script, plugins = "[";
        script_values_(params, script);
        for (auto& [n, ii] : pm.project().instances) {
            std::string def;
            if (!ii.instance || !xi::get_def_quiet(*ii.instance, def)) {
                send_rsp_err(srv, id, "nothing was saved: the current def of '" + n + "' cannot be read");
                return;
            }
            // The project layer: what belongs to this machine is in no recipe.
            def = xi::override_::without_keys(machine_overrides_().project_layer(n, ii.plugin_name, def), machine_only_keys_(ii.plugin_name));
            if (auto* p = pm.find_plugin(ii.plugin_name)) def = xi::override_::without_keys(def, p->runtime);
            plugins += plugins.size() > 1 ? ",{\"name\":" : "{\"name\":";
            xp::json_escape_into(plugins, n);
            plugins += ",\"plugin\":";
            xp::json_escape_into(plugins, ii.plugin_name);
            plugins += ",\"def\":" + def + "}";
        }
        plugins += "]";
        const std::string existing = xi::project::read_text(*path);
        if (script.empty()) script = xi::project::script_instances(existing, pm.project().instances);
        if (xi::project::write_text(*path, xi::project::merge_project_json(existing, params, xi::project::join_arrays(plugins, script)))) {
            assets_note_change_();
            if (pm.project().folder_path.empty()) {   // a script without a project: this file is its only place
                std::set<std::string> saved;
                for (auto& [n, _] : parse_params_(params)) saved.insert("$param:" + n);
                for (auto& n : script_instances_()) saved.insert(n);
                config_mark_persisted_(saved);
            }
            send_rsp_ok(srv, id);
        } else {
            send_rsp_err(srv, id, "failed to write " + *path);
        }
}

void cmd_commit_working_copy_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Mirror the <project>/.xinsp_work scratch back onto the canonical
        // project — the UI "Save Project" action. Persist any live instance
        // configs to the scratch first so the commit captures them.
        // Drain the dispatch pool first (same constraint as discard_working_copy
        // / open_project): the commit reads instance configs + does a filesystem
        // mirror (add/overwrite/delete) on the scratch that the lane workers
        // are concurrently reading/writing.
        if (!g_eng.plugin_mgr().has_working_copy())
            return send_rsp_err(srv, id, "no working copy active (open with working_copy:true)");
        auto _wc_commit_guard = quiesce_dispatch_for_lifecycle_op_("commit_working_copy", &srv);  // resumes at block end
        std::string save_fail, fail_data;
        std::set<std::string> saved;
        // An instance whose config cannot be written: the scratch is itself stale, so nothing is committed.
        if (!save_live_values_(saved, save_fail, fail_data, /*commit=*/true))
            return send_rsp_err(srv, id, "nothing was committed: " + save_fail, fail_data);
        const std::string lacking = assets_complete_();
        if (!lacking.empty()) {
            // Committed, the project would name bytes that only this machine has, or nobody.
            send_rsp_err(srv, id, "nothing was committed: the project would not have every asset its defs name: " + lacking);
        } else if (g_eng.plugin_mgr().commit_working_copy(_wc_commit_guard.token())) {
            // Review #7/#17: exactly what this commit wrote — the instances saved
            // above, targets saved into scratch earlier, and the removals mirrored.
            config_wc_commit_(std::move(saved));
            unsaved_committed_();
            send_rsp_ok(srv, id, "{\"committed\":true,\"canonical\":" +
                        ([]{ std::string s; xp::json_escape_into(s, g_eng.plugin_mgr().canonical_path()); return s; }()) + "}");
        } else {
            std::error_code ec;
            const bool began = std::filesystem::exists(std::filesystem::path(g_eng.plugin_mgr().canonical_path()) / xi::wc::kCommittedDir, ec);
            send_rsp_err(srv, id, began
                ? "the project could not be written completely (a file is in use, or the disk is full or read-only). The working "
                  "copy has everything: commit again. What was begun (this commit, or an earlier one that has to be finished "
                  "first), the next commit, discard or open finishes as it was committed"
                : "nothing was committed: the working copy could not be copied (a file in it is in use, or the disk is full)");
        }
}

void cmd_discard_working_copy_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2: workflow_state events follow this reply
        // Blow away the scratch + re-seed from canonical, then reopen. Same
        // teardown constraint as open_project — drain the dispatch pool first.
        if (!g_eng.plugin_mgr().has_working_copy()) {
            send_rsp_err(srv, id, "no working copy active");
            return;
        }
        if (xi::wc::only_copy(g_eng.plugin_mgr().canonical_path()))
            return send_rsp_err(srv, id, "nothing was discarded: an older backend was interrupted while it committed this working copy, so "
                                         "the project may be half written and the working copy is the only complete one. Commit it "
                                         "(commit_working_copy); after that it can be discarded");
        auto _wc_discard_guard = quiesce_dispatch_for_lifecycle_op_("discard_working_copy", &srv, /*keep_frames=*/false);  // starts again at block end
        health_instances_stopping_();
        using D = xi::PluginManager::Discard;
        const D done = g_eng.plugin_mgr().reopen_fresh_working_copy(_wc_discard_guard.token());
        health_project_replaced_(done != D::Failed);   // P2a rows (keeps survivors on failure)
        if (done != D::Failed) {
            config_fault_project_gone_();   // every def was loaded again
            if (done == D::Done) config_wc_discard_();
            record_loaded_instances_(srv, "discard_working_copy");
        }
        if (done == D::Done) send_rsp_ok(srv, id, g_eng.plugin_mgr().to_json());
        else if (done == D::Kept)
            send_rsp_err(srv, id, "nothing was discarded: files of the working copy are in use or cannot be written. "
                                  "It was opened again with what had been saved in it; try again");
        else send_rsp_err(srv, id, "discard failed: the project could not be opened again");
}

void cmd_load_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2: workflow_state events follow this reply
        // The params, then the instance defs, are applied while dispatch is held: no
        // inspection sees a part of the recipe. It does not roll back. What does not exist
        // here (no such param / instance) is a warning. What exists and did not take its
        // value leaves the recipe half applied: dispatch stays held, like after a partial
        // commit, until every target has the recipe's value or every one is back
        // (config_fault_settle_), or the operator accepts it.
        // The top-level `status` tells a clean load ("ok") from one with warnings or
        // failures ("partial") from one that touched nothing ("rejected"); `ok:false` on the
        // last two, so a generic client (`if (resp.ok) show "loaded"`) is not misled.
        // A hard failure BEFORE any param/instance is touched: nothing was applied,
        // so status is "rejected" (and ok:false). Carry the status field so a generic
        // client sees the same shape it does on partial.
        auto send_rejected = [&](const std::string& err) {
            send_rsp_err(srv, id, err, "{\"status\":\"rejected\"}");
        };
        auto path = xp::get_string_field(parsed->args_json, "path");
        if (!path) { send_rejected("missing path"); return; }
        std::string content = xi::project::read_text(*path);
        if (content.empty()) { send_rejected("failed to read " + *path); return; }

        // Use yyjson to parse the project file properly
        std::unique_ptr<yyjson_doc, void (*)(yyjson_doc*)> doc(yyjson_read(content.c_str(), content.size(), 0), yyjson_doc_free);
        yyjson_val* root = doc ? yyjson_doc_get_root(doc.get()) : nullptr;
        if (!root) { send_rejected("invalid JSON in project file"); return; }
        xi::assets::Hold warm;   // of the whole recipe, hashed before dispatch is held
        std::string no_asset;
        (void)xi::assets::store().hold(content, warm, no_asset);
        DispatchPoolGuard guard;
        try { guard = quiesce_dispatch_for_lifecycle_op_("load_project", &srv); }
        catch (const std::exception& e) { send_rejected(e.what()); return; }   // an inspection is stuck
        // Every target that exists here, as for a commit. failed: it did not take its value.
        FaultGroup group;
        bool failed = false;
        auto track = [&](const std::string& target, const std::optional<std::string>& before, std::string want,
                         const std::optional<std::string>& after, bool took) {
            auto [it, first] = group.targets.try_emplace(target);
            auto& t = it->second;   // a recipe may name a target twice: the last one counts
            if (first) t.before = before;
            t.want = std::move(want);
            t.after = took ? after : std::nullopt;
            t.state = took ? FaultGroup::State::New : FaultGroup::State::Unknown;
        };

        // Restore params. Collect any that DON'T apply (unknown name / rejected
        // value) so a partially-restored recipe isn't reported as a clean success —
        // otherwise the operator thinks the full recipe loaded while some params
        // silently kept their old/default values (a fail-reads-as-pass for recipes).
        std::vector<std::string> param_warnings;
        // Review #19: each applied transition is routed through the config choke
        // point AT APPLICATION TIME with its own before/after snapshots, so a recipe
        // naming one target twice yields two distinct, correct generations.
        const std::string principal = config_principal_(srv);
        auto record_loaded = [&](const std::string& target, std::optional<std::string> before,
                                 std::optional<std::string> after) {
            apply_config_change_(principal, target, "load_project", std::move(before), std::move(after));
        };
        yyjson_val* params = yyjson_obj_get(root, "params");
        if (params && yyjson_is_arr(params)) {
            size_t _i, _n; yyjson_val* item;
            yyjson_arr_foreach(params, _i, _n, item) {
                yyjson_val* nm = yyjson_obj_get(item, "name");
                yyjson_val* val = yyjson_obj_get(item, "value");
                if (nm && yyjson_is_str(nm) && val) {
                    char vbuf[64] = {};
                    // Format EXACTLY: an int with %lld (not "%g", which turns a big int
                    // like 1000000 into "1e+06" -> set_param's stoll yields 1) and a
                    // real with full precision (%.17g, like VAR's round-trip).
                    if (yyjson_is_int(val))       std::snprintf(vbuf, sizeof(vbuf), "%lld", (long long)yyjson_get_sint(val));
                    else if (yyjson_is_real(val)) std::snprintf(vbuf, sizeof(vbuf), "%.17g", yyjson_get_real(val));
                    else if (yyjson_is_bool(val)) std::snprintf(vbuf, sizeof(vbuf), "%s", yyjson_get_bool(val) ? "true" : "false");
                    else continue;
                    // Params live in the script DLL. Also write g_eng.param_cache so a
                    // later compile_and_load replays THESE loaded values, not a stale
                    // pre-load cache — without this, editing the script + recompiling
                    // silently reverted every param to whatever was last set_param'd
                    // before load_project (the replay shadow had never been refreshed).
                    const std::string pn = yyjson_get_str(nm);
                    auto pbefore = param_value_(pn);
                    bool applied = false, rejected = false;
                    {
                    std::lock_guard<std::mutex> lk(g_eng.script_mu);
                    if (g_eng.script().ok() && g_eng.script().set_param) {
                        int rc = g_eng.script().set_param(pn.c_str(), vbuf);
                        if (rc == 0) {
                            g_eng.param_cache[pn] = vbuf;
                            g_eng.saved_param_types.erase(pn);   // the recipe's value now, not the project's
                            applied = true;
                        }
                        else {
                            rejected = rc != -1;
                            param_warnings.push_back(pn + (rejected ? ": value rejected" : ": no such param"));
                        }
                    } else {
                        param_warnings.push_back(pn + ": no script loaded");
                    }
                    }
                    auto wrap = [](const std::optional<std::string>& v) {
                        return v ? std::optional<std::string>("{\"value\":" + *v + "}") : std::nullopt;
                    };
                    if (rejected) track("$param:" + pn, wrap(pbefore), *wrap(std::string(vbuf)), std::nullopt, false);
                    if (applied) {
                        auto pafter = param_value_(pn);
                        if (pafter) {
                            std::lock_guard<std::mutex> lk(g_eng.script_mu);
                            g_eng.param_cache[pn] = *pafter;
                        }
                        track("$param:" + pn, wrap(pbefore), *wrap(std::string(vbuf)),
                              wrap(pafter ? pafter : std::optional<std::string>(vbuf)), true);
                        config_fault_touch_("$param:" + pn);
                        record_loaded("$param:" + pn, wrap(pbefore),
                                      wrap(pafter ? pafter : std::optional<std::string>(vbuf)));
                    }
                }
            }
        }

        // Restore instance configs. Like the params above, collect any that DON'T
        // apply so a partial restore isn't reported as a clean ok. Critically, the
        // instances saved by list_instances include SCRIPT-declared xi::Instance
        // objects, which live in the script DLL's OWN registry — NOT the backend
        // InstanceRegistry singleton. find() can't see them, so resolving through
        // the backend registry alone would silently drop every script-instance def
        // (the recipe loads green while the line runs on default thresholds/models:
        // a fail-reads-as-pass). So mirror the set_instance_def handler: try the
        // backend registry first, then fall through to g_eng.script().set_instance_def.
        std::vector<std::string> instance_warnings;
        yyjson_val* instances = yyjson_obj_get(root, "instances");
        if (instances && yyjson_is_arr(instances)) {
            size_t _i, _n; yyjson_val* item;
            yyjson_arr_foreach(instances, _i, _n, item) {
                yyjson_val* nm = yyjson_obj_get(item, "name");
                yyjson_val* def = yyjson_obj_get(item, "def");
                if (nm && yyjson_is_str(nm) && def) {
                    const char* iname = yyjson_get_str(nm);
                    char* def_str = yyjson_val_write(def, 0, NULL);
                    auto inst = xi::InstanceRegistry::instance().find(iname);
                    auto ibefore = snapshot_def_(iname);
                    bool applied = false, exists = inst != nullptr;
                    std::string wanted = def_str;   // the def it is given
                    // set_def / set_instance_def enter plugin code — a throwing/faulting
                    // plugin must degrade to a recipe warning, not terminate the backend.
                    try {
                    if (inst) {
                        // P4a: a recipe writes the PROJECT layer; the plugin gets it
                        // merged with any machine override (machine value wins).
                        OverridePlan plan;
                        std::string perr, want = def_str;
                        if (!machine_only_unchanged_(iname, inst->plugin_name(), want, perr)) {
                            instance_warnings.push_back(std::string(iname) + ": ignored: " + perr);
                            want = xi::override_::with_keys_of(want, "{}", machine_only_keys_(inst->plugin_name()));
                        }
                        if (!override_plan_set_def_(iname, inst->plugin_name(), "project", want, plan, perr) ||
                            !override_commit_plan_(iname, plan, perr)) {
                            instance_warnings.push_back(std::string(iname) + ": " + perr);
                        } else {
                            wanted = plan.apply;
                            // The shared fault boundary: a crash in set_def is counted, the
                            // on_fault policy runs and the state row follows (it used to be a
                            // bare catch here: known-issues "def change written once per command").
                            std::string why;
                            const bool ok = override_guarded_set_def_(iname, plan.apply, why);
                            override_finish_plan_(iname, plan, ok);
                            if (!ok) instance_warnings.push_back(std::string(iname) + ": " + (why.empty() ? "set_def failed" : why));
                            else applied = true;
                        }
                    } else {
                        // Not a backend plugin-manager instance — try the script DLL's
                        // own registry (where script-declared instances live).
                        xi::assets::Hold assets;
                        std::string why;
                        const bool whole = xi::assets::store().hold(def_str, assets, why);
                        std::lock_guard<std::mutex> lk(g_eng.script_mu);
                        if (g_eng.script().ok() && g_eng.script().set_instance_def) {
                            exists = ibefore.has_value();
                            int rc = !whole && exists ? -2 : script_set_def_(iname, def_str);
                            // Mirror the param path above: write g_eng.instance_def_cache so a
                            // later compile_and_load replays THIS recipe's def, not a stale
                            // pre-load value — else editing the script + recompiling reverts
                            // the just-loaded instance to the source default.
                            if (rc == 0) { g_eng.instance_def_cache[iname] = def_str; applied = true; }
                            else
                                instance_warnings.push_back(std::string(iname) + ": " + (rc == -2 && !whole ? why : "set_instance_def failed"));
                        } else {
                            instance_warnings.push_back(std::string(iname) + ": instance not found");
                        }
                    }
                    } catch (const seh_exception& e) {
                        char msg[128];
                        std::snprintf(msg, sizeof(msg), ": set_def crashed 0x%08X", e.code);
                        instance_warnings.push_back(std::string(iname) + msg);
                        xi::recover_seh_stack_or_die(e.code, "load set_def");
                    } catch (const std::exception& e) {
                        instance_warnings.push_back(std::string(iname) + ": set_def threw: " + e.what());
                    }
                    free(def_str);
                    auto iafter = applied ? snapshot_def_(iname) : std::nullopt;
                    if (exists) track(iname, ibefore, std::move(wanted), iafter, applied);
                    if (applied) { staged_def_superseded_(iname); config_fault_touch_(iname); }
                    if (applied) record_loaded(iname, std::move(ibefore), std::move(iafter));
                }
            }
        }

        // Still under the barrier: does a part of the recipe run while another part does not?
        std::set<std::string> all;
        for (auto& [n, t] : group.targets) {
            all.insert(n);
            failed = failed || t.state != FaultGroup::State::New;
        }
        bool held = false;
        if (!failed) {
            config_fault_covered_(all);
        } else {
            // A failed target that still has its old def, with nothing else moved: no harm done.
            bool moved = false;
            for (auto it = group.targets.begin(); it != group.targets.end();) {
                auto& t = it->second;
                const auto now = t.state == FaultGroup::State::New ? t.after : live_def_(it->first).def;
                const bool same = now && t.before && same_def_(*now, *t.before);
                moved = moved || !same;
                it = same && t.state == FaultGroup::State::New ? group.targets.erase(it) : std::next(it);
            }
            if ((held = moved)) config_fault_add_(std::move(group));
        }
        const bool was_running = dispatch_is_up_();
        guard.resume();   // defs and params that fit may also have ended an earlier hold
        if (held) {
            if (was_running) dispatch_held_("partial_recipe");
            set_status_internal("@commit",
                "config fault: recipe half applied — dispatch held, operator intervention required");
        }
        // Honest result (review 04 #2/#3, P0). status distinguishes:
        //   "ok"      — every param + instance applied (warnings empty)  -> ok:true
        //   "partial" — some applied, some failed (warnings non-empty)   -> ok:false
        // A "rejected" (nothing applied) can only come from the pre-parse guards above
        // via send_rejected(); by the time we get here at least the parse succeeded, so
        // the two live outcomes are ok / partial. On partial we set ok:false so a generic
        // client (`if (resp.ok) show "loaded"`) does NOT read a half-applied recipe as a
        // clean load; the param_warnings/instance_warnings arrays stay (additive) so
        // detailed clients can still enumerate exactly what didn't apply.
        bool partial = !param_warnings.empty() || !instance_warnings.empty();
        std::string data = "{\"status\":";
        data += partial ? "\"partial\"" : "\"ok\"";
        if (held) data += ",\"dispatch\":\"held\"";
        data += ",\"param_warnings\":[";
        for (size_t i = 0; i < param_warnings.size(); ++i) {
            if (i) data += ",";
            xp::json_escape_into(data, param_warnings[i]);
        }
        data += "],\"instance_warnings\":[";
        for (size_t i = 0; i < instance_warnings.size(); ++i) {
            if (i) data += ",";
            xp::json_escape_into(data, instance_warnings[i]);
        }
        data += "]}";
        if (partial) {
            send_rsp_err(srv, id,
                std::string("project loaded only partially — see param_warnings/instance_warnings") +
                    (held ? "; dispatch is held: load it again, set those values, or accept_partial_commit" : ""),
                data);
        } else {
            send_rsp_ok(srv, id, data);
        }
}

void cmd_create_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2: workflow_state events follow this reply
        auto folder = xp::get_string_field(parsed->args_json, "folder");
        auto pname  = xp::get_string_field(parsed->args_json, "name");
        if (!folder || !pname) { send_rsp_err(srv, id, "missing folder or name"); return; }
        // Quiesce like open/close_project: create_project clears the previous
        // project's instances + registry entries (adapter dtors run) — before
        // this guard, a dispatch worker mid-inspect into one of those adapters
        // raced the teardown (the quiesce-hole kin of P0-AB-3).
        auto create_guard = quiesce_dispatch_for_lifecycle_op_("create_project", &srv, /*keep_frames=*/false);
        // Wave-2 #3: create_project REPLACES the project just like open/close,
        // but never cleared the project-boundary state — the old project's bus
        // per-source map, param_cache / instance_def_cache replay shadows and
        // captured xi::kv() survived into the fresh project, so its first
        // compile_and_load replayed the REPLACED project's tuned values /
        // carried state (the documented cross-project leak class). Same reset,
        // same point in the sequence as open_project (before the PM swap).
        auto clients_switch = reset_project_boundary_state_();
        health_instances_stopping_();
        const bool created = g_eng.plugin_mgr().create_project(create_guard.token(), *folder, *pname);
        health_project_replaced_(created);   // P2a: drop the replaced project's rows (only if replaced)
        const bool unloaded = created && unload_script_for_project_switch_();   // P2b-2 #2: never run the replaced project's script
        if (created) {
            config_fault_project_gone_();
            set_timer_interval_(0);
            xi::health().set_state(xi::SysState::ProjectLoaded);
            g_eng.project_folder = *folder;   // history identity of the new project
            config_begin_session_();
            unsaved_project_("create_project");
            config_wc_discard_();
            journal_lifecycle_("project_open", xi::Json::object().set("folder", *folder).set("created", true).dump());
            send_rsp_ok(srv, id, g_eng.plugin_mgr().to_json());
            if (unloaded) workflows_after_swap_({}, g_eng.script_generation.load(std::memory_order_relaxed));
        } else {
            send_rsp_err(srv, id, "failed to create project");
        }
}

void cmd_open_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2: workflow_state events follow this reply
        // Accept either `folder` (historical) or `path` (matches what
        // the protocol doc + Python SDK / load_project use). Same arg,
        // different name; this defuses the inconsistency the AI agent
        // hit on the size-buckets case.
        auto folder = xp::get_string_field(parsed->args_json, "folder");
        if (!folder) folder = xp::get_string_field(parsed->args_json, "path");
        if (!folder) { send_rsp_err(srv, id, "missing folder/path"); return; }
        // P0-AB-3: must drain dispatch pool BEFORE the old project is
        // torn down. open_project (the PluginManager method) destroys
        // the previous project's instances and FreeLibrary's its
        // plugin DLLs; if a worker is mid-inspect into a now-freed
        // plugin function we SEGV.
        // working_copy: operate on a <project>/.xinsp_work scratch copy
        // (resume if present, else seed) so edits are transactional + crash-
        // durable. Default false = legacy in-place behaviour.
        bool working_copy = xp::get_bool_field(parsed->args_json, "working_copy");
        if (std::string why; !bundle_may_open_(*folder, working_copy, why)) { send_rsp_err(srv, id, why); return; }
        auto open_guard = quiesce_dispatch_for_lifecycle_op_("open_project", &srv, /*keep_frames=*/false);
        // Wave-2 #3: drop everything owned by the project being replaced — the
        // per-source emit-time map AND the script replay
        // shadows / kv channel (see reset_project_boundary_state_ for the full
        // cross-project-leak rationale) — before tearing it down + opening the
        // new one. A fresh project starts from its own file-scope defaults.
        auto clients_switch = reset_project_boundary_state_();
        config_wc_discard_();
        health_instances_stopping_();   // P2a: the old project's instances pass through stopping
        const bool opened = g_eng.plugin_mgr().open_project(open_guard.token(), *folder, working_copy);
        // P2a rows: on success drop the replaced project's rows, resync the fresh
        // adapters (keeping their startup reports) and mark real load failures;
        // on failure the surviving project keeps its rows (review #22).
        health_project_replaced_(opened);
        const bool unloaded = opened && unload_script_for_project_switch_();   // P2b-2 #2: never run the previous project's script
        if (opened) {
            config_fault_project_gone_();   // every def was loaded again
            // F5: advisory single-writer stamp. If another LIVE backend already
            // owns this canonical, warn — two writers to one project clobber each
            // other when a working-copy commit mirrors over the canonical. A stale
            // stamp (the owning pid is gone) is silently taken over; never refuses.
            {
                auto prev = xi::ownerlock::read(*folder);
                if (prev.present && prev.pid != xi::ownerlock::self_pid() &&
                    xi::ownerlock::pid_alive(prev.pid)) {
                    std::string s = "project may already be open in another backend (pid "
                        + std::to_string(prev.pid) + "); concurrent writes can be lost "
                        "when a working-copy commit mirrors over them";
                    xp::LogMsg lm; lm.level = "warn"; lm.msg = s; srv.send_text(lm.to_json());
                    push_recent_error("open_project", s);
                }
                xi::ownerlock::write(*folder, xi::wall_ms());
            }
            auto& proj = g_eng.plugin_mgr().project();
            int inst_count = (int)proj.instances.size();
            std::fprintf(stderr, "[xinsp2] project opened: %s (%d instances)\n",
                         proj.name.c_str(), inst_count);
            // Apply project.json "runtime" knobs. process_priority is live now;
            // timer_fps: synthetic ticks, off unless configured. A workflow that
            // subscribes $timer without a rate gets 10 fps.
            apply_process_priority_(proj.runtime_priority);
            int tick_ms = proj.runtime_timer_fps > 0 ? std::max(1, 1000 / proj.runtime_timer_fps) : 0;
            if (proj.runtime_timer_fps < 0)
                for (auto& w : proj.workflows)
                    for (auto& s : w.subscribe) if (s.source == kTimerSource) tick_ms = 100;
            set_timer_interval_(tick_ms);
            for (auto& [k, v] : proj.instances) {
                std::fprintf(stderr, "[xinsp2]   instance: %s (%s)\n",
                             k.c_str(), v.plugin_name.c_str());
            }
            // Surface skip-bad-instance warnings to the user. The project
            // open still succeeds; bad instances are simply absent from
            // the runtime registry. Extension can show a toast.
            log_package_diagnostics(srv);
            auto warns = g_eng.plugin_mgr().open_warnings();
            if (!warns.empty()) {
                std::string s = "project opened with " + std::to_string(warns.size())
                              + " skipped instance(s):";
                for (auto& w : warns) {
                    s += "\n  - " + w.instance;
                    if (!w.plugin.empty()) s += " (" + w.plugin + ")";
                    s += ": " + w.reason;
                }
                xp::LogMsg lm;
                lm.level = "warn";
                lm.msg = s;
                srv.send_text(lm.to_json());
            }
            // Remember the canonical folder + apply any per-project toolchain
            // override (project.json "toolchain" block) so the compiler and the
            // IntelliSense config below both pick up the user's path fixes.
            g_eng.project_folder = *folder;
            config_begin_session_();
            seed_saved_script_values_(xi::project::read_text(
                (std::filesystem::path(proj.folder_path) / "project.json").string()));
            // Health contract: a project is open (boot/prior → project_loaded). Any
            // prior project's runtime-fault overlay belongs to the project we just
            // replaced, so drop it. The new project's instances register their
            // health lazily (derived from InstState at get_health time).
            // P2a: the new instances pass starting -> ready (their defs were applied
            // by the load); skipped ones get a fault/load_failed row.
            xi::health().set_state(xi::SysState::ProjectLoaded);
            resolve_toolchain_(*folder);
            // Put the project folder on the DLL search path so a script's
            // statically-linked external dep DLL can live in the project folder.
            set_project_dll_search_(*folder);
            // (IDE IntelliSense config: the VS Code extension writes
            // <project>/.vscode/c_cpp_properties.json itself, reading the compile
            // paths via cmd:toolchain_health — the core no longer touches .vscode.)
            record_loaded_instances_(srv, "open_project");
            journal_lifecycle_("project_open", xi::Json::object().set("folder", *folder).dump());
            mode_project_opened_(srv);
            send_rsp_ok(srv, id, g_eng.plugin_mgr().to_json());
            if (unloaded) workflows_after_swap_({}, g_eng.script_generation.load(std::memory_order_relaxed));
        } else {
            // Prefer a specific hard-refusal reason (e.g. an unrecognized future
            // project-file schema) over the generic message.
            std::string oe = g_eng.plugin_mgr().open_error();
            send_rsp_err(srv, id, !oe.empty() ? oe : ("failed to open project in " + *folder));
        }
}

void cmd_close_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2: workflow_state events follow this reply
        // P0-AB-3: must drain dispatch pool BEFORE close_project tears
        // down instances and FreeLibrary's plugin DLLs. (PR #33 fixed
        // the in-PluginManager teardown order; this fixes the
        // dispatcher-still-running case.)
        // Health contract: if dispatch was live, the quiesce below drains it →
        // mark `draining` before the pool teardown, `boot` after.
        const xi::SysState live = xi::health().state();
        const bool draining = live == xi::SysState::Running || live == xi::SysState::Degraded;
        if (draining) xi::health().set_state(xi::SysState::Draining);
        auto close_guard = [&] {
            try { return quiesce_dispatch_for_lifecycle_op_("close_project", &srv, /*keep_frames=*/false); }
            catch (...) { if (draining) xi::health().set_state(live); throw; }   // refused: still running
        }();
        // Wave-2 #3: clear the script replay shadows + kv, which belong to the project
        // being closed (see reset_project_boundary_state_ for the cross-project-leak
        // rationale).
        auto clients_switch = reset_project_boundary_state_();
        health_instances_stopping_();
        g_eng.plugin_mgr().close_project(close_guard.token());
        config_fault_project_gone_();
        set_timer_interval_(0);
        clear_inst_state();   // instances are gone — drop host-tracked state
        // P2b-3: the script belongs to the closed project, like on open/create.
        const bool unloaded = unload_script_for_project_switch_();
        // Health contract: no project → `boot`. The instances (and their runtime-
        // fault overlay) and the script are gone.
        xi::health().remove_all_rows();   // P2a: one removed:true record per instance
        xi::health().set_state(xi::SysState::Boot);
        // (script replay shadows + kv already cleared by
        // reset_project_boundary_state_ above — one primitive, no second copy.)
        // No project is open now: later config/history records must not be filed
        // under the project just closed.
        mode_project_closed_();
        const std::string closed_folder = std::move(g_eng.project_folder);
        g_eng.project_folder.clear();
        config_begin_session_();
        unsaved_project_("close_project");
        journal_lifecycle_("project_close", xi::Json::object().set("folder", closed_folder).dump());
        wf_project_closed_();   // P2b-1: the instances are gone; reset the use-traces
        send_rsp_ok(srv, id, "{\"closed\":true}");
        if (unloaded) workflows_after_swap_({}, g_eng.script_generation.load(std::memory_order_relaxed));
}

