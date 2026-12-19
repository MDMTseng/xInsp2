//
// service_cmd_project.cpp — project-CRUD command handlers, split from
// service_main.cpp (behavior-preserving; see service_state.hpp / service_cmds.hpp).
// The PARAM + INSTANCE surface WITHIN an already-open project: cmd:set_param /
// list_params, cmd:set_instance_def / get_instance_def / list_instances,
// cmd:create_instance / remove_instance / rename_instance, save_instance_config.
//
// Deliberately NOT here: the project-FILE lifecycle — open/close/create/save/
// load_project and commit/discard_working_copy — lives in service_cmd_project_lc.cpp.
// The swap-time replay of set_param / set_instance_def across a hot recompile lives
// with compile_and_load in service_cmd_script.cpp. The guarded_plugin_call /
// script_grow_retry fault boundaries live in service_guard.hpp.
//
#include <algorithm>
#include <cstdio>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <string>
#include <string_view>
#include <vector>

#include <yyjson.h>
#include <xi/xi_project.hpp>

#include "service_cmds.hpp"
#include "service_override.hpp"       // P4a machine base override
#include "service_guard.hpp"          // guarded_plugin_call + script_grow_retry + seh_exception (fault boundaries)
#include <xi/xi_health.hpp>            // IWYU: xi::health()/CompHealth/SysState (formerly transitive via service_state.hpp)
#include <xi/xi_plugin_manager.hpp>  // IWYU: PluginManager methods (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_script_loader.hpp>    // IWYU: LoadedScript members (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_ws_server.hpp>

// ---- config snapshots (choke-point old/new defs) ----------------------------
std::optional<std::string> snapshot_def_(const std::string& name) {
    if (auto inst = xi::InstanceRegistry::instance().find(name)) {
        auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        std::string def;
        auto r = guarded_plugin_call(name.c_str(), adapter, inst->plugin_name(),
                                     "get_def()", /*gate_quarantined=*/false, [&] { def = inst->get_def(); });
        if (r.kind != PluginCallResult::Kind::Ok) return std::nullopt;
        return def.empty() ? std::string("{}") : def;
    }
    std::lock_guard<std::mutex> lk(g_eng.script_mu);
    if (!g_eng.script().ok() || !g_eng.script().get_instance_def) return std::nullopt;
    try {
        std::vector<char> buf(256 * 1024);
        int n = script_grow_retry(buf, /*minus_one_is_terminal=*/true, [&](char* b, int len) {
            return g_eng.script().get_instance_def(name.c_str(), b, len);
        });
        if (n >= 0) return std::string(buf.data(), (size_t)n);
    } catch (const seh_exception& e) {
        xi::recover_seh_stack_or_die(e.code, "config snapshot get_instance_def");
    } catch (const std::exception&) {}
    return std::nullopt;
}

// The effective value of a script param as the DLL reports it (list_params), as a
// raw JSON token; nullopt when unknown. Takes script_mu — call without it held.
std::optional<std::string> param_value_(const std::string& name) {
    auto all = live_params_();
    auto it = all.find(name);
    return it == all.end() ? std::nullopt : std::optional<std::string>(it->second.value);
}

// What a list thunk of the loaded script answers. Takes script_mu.
template <class Thunk>
static std::string script_list_(Thunk&& thunk) {
    std::lock_guard<std::mutex> lk(g_eng.script_mu);
    if (!g_eng.script().ok() || !thunk()) return {};
    std::vector<char> buf(xi::detail::kExchangeInitialCap);
    int n = script_grow_retry(buf, /*minus_one_is_terminal=*/false, [&](char* b, int len) { return thunk()(b, len); });
    return n > 0 ? std::string(buf.data(), (size_t)n) : std::string();
}
std::map<std::string, LiveParam> parse_params_(const std::string& json) {
    std::map<std::string, LiveParam> out;
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    if (!d) return out;
    size_t i, n; yyjson_val* it;
    if (yyjson_is_arr(yyjson_doc_get_root(d))) yyjson_arr_foreach(yyjson_doc_get_root(d), i, n, it) {
        const char* nm = yyjson_get_str(yyjson_obj_get(it, "name"));
        const char* ty = yyjson_get_str(yyjson_obj_get(it, "type"));
        yyjson_val* v = yyjson_obj_get(it, "value");
        if (!nm || !v) continue;
        if (char* w = yyjson_val_write(v, 0, nullptr)) { out[nm] = {ty ? ty : "", w}; std::free(w); }
    }
    yyjson_doc_free(d);
    return out;
}

std::map<std::string, LiveParam> live_params_() {
    return parse_params_(script_list_([] { return g_eng.script().list_params; }));
}

// "params": save_project's array [{name, type, value}] or a plain {name: value} object.
// "instances": entries with a def whose name is not a plugin instance are script
// instances (plugin instances load from their instance.json).
void seed_saved_script_values_(const std::string& project_json) {
    yyjson_doc* d = yyjson_read(project_json.data(), project_json.size(), 0);
    if (!d) return;
    yyjson_val* root = yyjson_doc_get_root(d);
    auto text = [](yyjson_val* v) {
        std::string s;
        if (char* w = yyjson_val_write(v, 0, nullptr)) { s = w; std::free(w); }
        return s;
    };
    {
        std::lock_guard<std::mutex> lk(g_eng.script_mu);
        auto add = [&](const char* name, const char* type, yyjson_val* v) {
            if (!name || !(yyjson_is_num(v) || yyjson_is_bool(v) || yyjson_is_str(v))) return;
            g_eng.param_cache[name] = text(v);
            g_eng.saved_param_types[name] = type ? type : "";
        };
        size_t i, n; yyjson_val *k, *it;
        yyjson_val* params = yyjson_obj_get(root, "params");
        if (yyjson_is_arr(params)) yyjson_arr_foreach(params, i, n, it)
            add(yyjson_get_str(yyjson_obj_get(it, "name")), yyjson_get_str(yyjson_obj_get(it, "type")), yyjson_obj_get(it, "value"));
        if (yyjson_is_obj(params)) yyjson_obj_foreach(params, i, n, k, it) add(yyjson_get_str(k), nullptr, it);
        yyjson_val* insts = yyjson_obj_get(root, "instances");
        if (yyjson_is_arr(insts)) yyjson_arr_foreach(insts, i, n, it) {
            const char* name = yyjson_get_str(yyjson_obj_get(it, "name"));
            yyjson_val* def = yyjson_obj_get(it, "def");
            if (name && yyjson_is_obj(def) && !g_eng.plugin_mgr().project().instances.count(name))
                g_eng.instance_def_cache[name] = text(def);
        }
    }
    yyjson_doc_free(d);
}
std::vector<std::string> script_instances_() {
    std::vector<std::string> out;
    const std::string json = script_list_([] { return g_eng.script().list_instances; });
    if (yyjson_doc* d = yyjson_read(json.data(), json.size(), 0)) {
        size_t i, n; yyjson_val* it;
        if (yyjson_is_arr(yyjson_doc_get_root(d))) yyjson_arr_foreach(yyjson_doc_get_root(d), i, n, it)
            if (const char* nm = yyjson_get_str(yyjson_obj_get(it, "name"))) out.push_back(nm);
        yyjson_doc_free(d);
    }
    return out;
}

static std::string param_def_(const std::optional<std::string>& raw) {
    return raw ? "{\"value\":" + *raw + "}" : std::string("null");
}

// ---- project-CRUD ----------------------------------------------------------
// The registry listing: in the reply, so any caller (a plugin has no socket to hear a
// broadcast on) gets it with its own request, and as the `instances` message every
// client follows.
static void send_instances_(xi::ws::Server& srv, int64_t id, const std::string& instances, const std::string& params) {
    const std::string body = "\"instances\":" + instances + ",\"params\":" + params + "}";
    send_rsp_ok(srv, id, "{" + body);
    srv.send_text("{\"type\":\"instances\"," + body);
}

// The same message as list_instances: every client takes the `instances` broadcast for the
// complete list, so it must never go out without them.
void cmd_list_params_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        cmd_list_instances_(srv, id, parsed);
}

void cmd_set_param_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto pname = xp::get_string_field(parsed->args_json, "name");
        if (!pname) {
            send_rsp_err(srv, id, "set_param: missing name");
            return;
        }
        // Extract the value's RAW JSON token and pass it verbatim to set_from_json.
        // The old path reformatted the number via "%g", which turned a big integer
        // (e.g. area_min=1000000) into "1e+06" -> std::stoll stops at 'e' -> the param
        // was SILENTLY set to 1; floats lost precision too (%g = 6 sig figs). It also
        // scanned the whole args for "value":true, which could false-match a string
        // value. find_key returns only the top-level value token (a number / true|false
        // / "quoted string"), exact and un-reformatted; the param's set_from_json
        // validates it (rc -2 if it rejects). A missing value isn't a missing param.
        std::string val;
        if (!xp::detail::find_key(parsed->args_json.data(),
                                  parsed->args_json.data() + parsed->args_json.size(),
                                  "value", val)) {
            send_rsp_err(srv, id, "set_param: missing 'value' for '" + *pname + "'");
            return;
        }
        // xi_script_set_param contract: 0 = set, -1 = no such param, -2 = the param
        // exists but rejected this value (set_from_json failed).
        int rc = 0; bool called = false;
        // Review #18: record the EFFECTIVE values the DLL reports (a ranged param
        // clamps), before and after — not the requested token or a cache miss.
        std::optional<std::string> old_val = param_value_(*pname);
        {
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (!old_val)
                if (auto it = g_eng.param_cache.find(*pname); it != g_eng.param_cache.end()) old_val = it->second;
            if (g_eng.script().ok() && g_eng.script().set_param) {
                called = true;
                rc = g_eng.script().set_param(pname->c_str(), val.c_str());
                // Cache an accepted value so compile_and_load replays it into the next
                // DLL load (else the new DLL's file-scope default silently overwrites it).
                if (rc == 0) {
                    g_eng.param_cache[*pname] = val;
                    g_eng.saved_param_types.erase(*pname);   // the operator's value now, not the file's
                }
            }
        }
        if (!called) { send_rsp_err(srv, id, "set_param: no script loaded"); return; }
        if (rc == 0) {
            auto new_val = param_value_(*pname);
            if (new_val) {
                std::lock_guard<std::mutex> lk(g_eng.script_mu);
                g_eng.param_cache[*pname] = *new_val;   // replay the effective value
            } else {
                new_val = val;
            }
            const auto old_def = old_val ? std::optional<std::string>(param_def_(old_val)) : std::nullopt;
            uint64_t gen = apply_config_change_(config_principal_(srv), "$param:" + *pname, "set_param",
                                                old_def, param_def_(new_val));
            send_rsp_ok(srv, id, with_def_gen_("{}", gen));
            if (config_fault_()) {   // a half-applied recipe: this value may complete it (guard's dtor)
                config_fault_touch_("$param:" + *pname);
                auto settle = quiesce_dispatch_for_lifecycle_op_("set_param", &srv);
            }
            return;
        }
        if (rc == -1) { send_rsp_err(srv, id, std::string("no such param: ") + *pname); return; }
        send_rsp_err(srv, id, "set_param: '" + *pname + "' rejected the value (out of range / wrong type)");
}

void cmd_list_instances_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        std::string inst_json, params_json;
        {
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (g_eng.script().ok()) {
                std::vector<char> buf(xi::detail::kExchangeInitialCap);
                // list_instances / list_params have no -1 error return — every
                // negative is -needed (grow + retry).
                if (g_eng.script().list_instances) {
                    int n = script_grow_retry(buf, /*minus_one_is_terminal=*/false,
                        [&](char* b, int len) { return g_eng.script().list_instances(b, len); });
                    if (n > 0) inst_json.assign(buf.data(), (size_t)n);
                }
                if (g_eng.script().list_params) {
                    int n = script_grow_retry(buf, /*minus_one_is_terminal=*/false,
                        [&](char* b, int len) { return g_eng.script().list_params(b, len); });
                    if (n > 0) params_json.assign(buf.data(), (size_t)n);
                }
            }
        }
        // Also include backend-managed instances (from PluginManager)
        auto& proj = g_eng.plugin_mgr().project();
        std::string backend_inst = "[";
        int bi = 0;
        for (auto& [k, v] : proj.instances) {
            if (bi++) backend_inst += ",";
            backend_inst += "{\"name\":\"" + v.name + "\",\"plugin\":\"" + v.plugin_name + "\"}";
        }
        backend_inst += "]";

        // Merge: script instances + backend instances
        std::string merged_inst;
        if (!inst_json.empty() && inst_json != "[]" && bi > 0) {
            // Both have entries — merge arrays
            merged_inst = inst_json.substr(0, inst_json.size() - 1) + "," + backend_inst.substr(1);
        } else if (bi > 0) {
            merged_inst = backend_inst;
        } else {
            merged_inst = inst_json.empty() ? "[]" : inst_json;
        }

        send_instances_(srv, id, merged_inst, params_json.empty() ? "[]" : params_json);
}

// `name`: a script instance that does not run, and why; why "" = it got its def; name "" = those of the script before.
void script_refused_(const std::string& name, const std::string& why) {
    if (name.empty()) {
        for (const auto& [n, _] : std::exchange(g_eng.script_refused, {})) {
            set_inst_state(n, InstState::Active);
            xi::health().remove_row(n);
        }
        return;
    }
    if (why.empty()) {
        if (g_eng.script_refused.erase(name)) set_inst_state(name, InstState::Active);
        return;
    }
    g_eng.script_refused[name] = why;
    std::fprintf(stderr, "[xinsp2] ERROR: instance '%s' does not run: %s\n", name.c_str(), why.c_str());
    set_inst_state(name, InstState::Faulted, why);
    push_recent_error(name, why);
}
std::string script_refused_text_(const std::string& name) {
    const auto it = g_eng.script_refused.find(name);
    return it == g_eng.script_refused.end() ? std::string() : "instance '" + name + "' does not run: " + it->second + "; set its def";
}
int script_set_def_(const std::string& name, const std::string& def) {
    // Every attempt, before the call: a setter that changes the def and then fails or
    // throws has still made what was staged obsolete (the shared setter boundary).
    script_def_changing_(name);
    const int rc = g_eng.script().set_instance_def(name.c_str(), def.c_str());
    if (rc == 0) script_refused_(name, {});
    return rc;
}

void cmd_set_instance_def_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto iname = xp::get_string_field(parsed->args_json, "name");
        if (!iname) { send_rsp_err(srv, id, "missing name"); return; }
        // G2: a SCRIPT xi::Instance<T> has NO adapter/CallScope (unlike a backend
        // instance, whose set_def serializes under one), yet the inspect worker
        // reads its fields outside script_mu. A live operator re-tuning a heavy-state
        // instance (cv::Mat / vector / shared_ptr) mid-stream would reassign a member
        // while a worker reads it → UAF. Quiesce dispatch for the def swap so no
        // worker is mid-deref, matching the other lifecycle ops (create/remove/...).
        // Assets it names are looked up (and hashed, once) before, not while dispatch is held.
        xi::assets::Hold warm;
        std::string no_asset;
        if (std::string d; xp::detail::find_key(parsed->args_json.data(), parsed->args_json.data() + parsed->args_json.size(), "def", d))
            (void)xi::assets::store().hold(d, warm, no_asset);
        auto _def_guard = quiesce_dispatch_for_lifecycle_op_("set_instance_def", &srv);
        // Extract the def object as a raw JSON substring
        std::string def_str;
        if (xp::detail::find_key(parsed->args_json.data(),
                                  parsed->args_json.data() + parsed->args_json.size(),
                                  "def", def_str)) {
            // def_str is the raw JSON value
        } else {
            def_str = "{}";
        }
        // P4a: layer "project" (default) or "machine" (writes the machine override).
        const std::string layer = xp::get_string_field(parsed->args_json, "layer").value_or("project");
        if (layer != "project" && layer != "machine") {
            send_rsp_err(srv, id, "set_instance_def: layer must be \"project\" or \"machine\"");
            return;
        }
        // Config choke point: one record per attempt; def_gen bumps on success only.
        const std::string principal = config_principal_(srv);
        auto old_def = snapshot_def_(*iname);
        auto record = [&](bool ok, const std::string& err) {
            ConfigExtra extra; extra.ok = ok; extra.error = err; extra.layer = layer;
            return apply_config_change_(principal, *iname, "set_instance_def", old_def,
                                        ok ? snapshot_def_(*iname) : std::optional<std::string>(def_str), extra);
        };
        // Try backend's InstanceRegistry first (plugin-manager instances)
        auto inst = xi::InstanceRegistry::instance().find(*iname);
        if (inst) {
            // set_def enters plugin code (C-ABI) — Wave-2 #1: it had the SEH
            // catch + stack recovery but no quarantine gate / crash bookkeeping;
            // guarded_plugin_call adds note_instance_crash_ + the on-fault
            // policy so a set_def-only crash-loop trips health/reinit/refuse.
            // NOT quarantine-gated: set_def's success path runs
            // set_inst_state(Active), the DOCUMENTED operator re-enable for an
            // on_fault=refuse quarantine (the quarantine error message names
            // set_instance_def) — gating it would make quarantine
            // unrecoverable via its own remedy.
            auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
            // P4a: the plugin gets the EFFECTIVE def (project layer + machine patch);
            // a machine-layer request rewrites the patch. The override file is
            // written before set_def and restored if set_def fails.
            OverridePlan plan;
            std::string perr;
            if (!override_plan_set_def_(*iname, inst->plugin_name(), layer, def_str, plan, perr) ||
                !override_commit_plan_(*iname, plan, perr)) {
                record(false, perr);
                send_rsp_err(srv, id, perr);
                return;
            }
            bool ok = false;
            auto r = guarded_plugin_call(iname->c_str(), adapter, inst->plugin_name(),
                                         "set_def()", /*gate_quarantined=*/false, [&] {
                ok = inst->set_def(plan.apply);
            });
            override_finish_plan_(*iname, plan, r.kind == PluginCallResult::Kind::Ok && ok);
            if (const auto why = adapter && r.ok() && !ok ? adapter->asset_error() : std::string(); !why.empty()) {
                record(false, why);   // the plugin was not asked: it runs what it ran
                return send_rsp_err(srv, id, "set_instance_def: " + why);
            }
            switch (r.kind) {
            case PluginCallResult::Kind::Ok:
                if (ok) {
                    staged_def_superseded_(*iname);
                    set_inst_state(*iname, InstState::Active);
                    send_rsp_ok(srv, id, with_def_gen_("{}", record(true, "")));
                } else {
                    std::string why = adapter ? adapter->unconfirmed() : std::string();
                    if (why.empty()) why = "set_def returned false";
                    set_inst_state(*iname, InstState::Faulted, why);
                    record(false, why);
                    send_rsp_err(srv, id, why);
                }
                break;
            case PluginCallResult::Kind::Quarantined:   // unreachable (ungated)
                break;
            case PluginCallResult::Kind::Crashed: {
                char msg[256];
                std::snprintf(msg, sizeof(msg), "set_def '%s' crashed: 0x%08X (%s)",
                             iname->c_str(), r.seh_code, r.what.c_str());
                set_inst_state(*iname, InstState::Faulted, msg);
                record(false, msg);
                send_rsp_err(srv, id, msg);
                break;
            }
            case PluginCallResult::Kind::Threw: {
                std::string em = "set_def error: " + r.what;
                set_inst_state(*iname, InstState::Faulted, em);
                record(false, em);
                send_rsp_err(srv, id, em);
                break;
            }
            }
        } else if (layer == "machine") {
            // Deferred: script-declared instances have no instance.json / project
            // layer in the core; the machine override covers plugin instances.
            send_rsp_err(srv, id, "layer \"machine\" is supported for plugin instances only");
        } else {
            // Script instance. The choke-point record is written after script_mu is
            // released (snapshot_def_ takes it).
            enum { NotFound, Applied, Failed } outcome = NotFound;
            std::string em;
            if (!no_asset.empty() && old_def) {   // like a plugin instance: it is not asked, and keeps its def
                record(false, no_asset);
                return send_rsp_err(srv, id, "set_instance_def: " + no_asset);
            }
            {
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (g_eng.script().ok() && g_eng.script().set_instance_def) {
                try {
                    int rc = script_set_def_(*iname, def_str);
                    // Cache an accepted def so compile_and_load replays it into the next
                    // DLL load (else the new DLL's file-scope ctor silently reverts it).
                    if (rc == 0) g_eng.instance_def_cache[*iname] = def_str;
                    if (rc == 0) { staged_def_superseded_(*iname); set_inst_state(*iname, InstState::Active); outcome = Applied; }
                    else { set_inst_state(*iname, InstState::Faulted, "set_instance_def failed");
                           outcome = Failed; em = "set_instance_def failed"; }
                } catch (const seh_exception& e) {
                    char msg[256];
                    std::snprintf(msg, sizeof(msg), "script set_instance_def '%s' crashed: 0x%08X (%s)",
                                 iname->c_str(), e.code, e.what());
                    set_inst_state(*iname, InstState::Faulted, msg);
                    outcome = Failed; em = msg;
                    xi::recover_seh_stack_or_die(e.code, "cmd script set_instance_def");
                } catch (const std::exception& e) {
                    em = std::string("script set_instance_def error: ") + e.what();
                    set_inst_state(*iname, InstState::Faulted, em);
                    outcome = Failed;
                }
            }
            }
            if (outcome == Applied) send_rsp_ok(srv, id, with_def_gen_("{}", record(true, "")));
            else if (outcome == Failed) { record(false, em); send_rsp_err(srv, id, em); }
            else send_rsp_err(srv, id, "instance not found: " + *iname);
        }
}

void cmd_get_instance_def_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Symmetric read of set_instance_def: returns the instance's full def
        // JSON (incl. any assets the plugin round-trips, e.g. image_png_b64), so
        // a host can snapshot an instance without scraping exchange:get_status.
        // Loop over list_instances to snapshot a whole project (the foundation
        // for portable product/instrument config bundles).
        auto iname = xp::get_string_field(parsed->args_json, "name");
        if (!iname) { send_rsp_err(srv, id, "missing name"); return; }
        const bool layers = xp::get_bool_field(parsed->args_json, "layers");   // P4a
        // Backend's InstanceRegistry first (plugin-manager instances).
        auto inst = xi::InstanceRegistry::instance().find(*iname);
        if (inst) {
            // get_def enters plugin code (C-ABI) — Wave-2 #1: gains the crash
            // bookkeeping + on-fault policy it lacked. NOT quarantine-gated:
            // reading the faulted config is how an operator inspects and
            // repairs a quarantined instance (the re-enable flow's read half).
            auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
            std::string def;
            auto r = guarded_plugin_call(iname->c_str(), adapter, inst->plugin_name(),
                                         "get_def()", /*gate_quarantined=*/false, [&] {
                def = inst->get_def();
            });
            switch (r.kind) {
            case PluginCallResult::Kind::Ok:
                if (def.empty()) def = "{}";
                send_rsp_ok(srv, id, layers ? override_layers_json_(*iname, inst->plugin_name(), def) : def);
                break;
            case PluginCallResult::Kind::Quarantined:   // unreachable (ungated)
                break;
            case PluginCallResult::Kind::Crashed: {
                char msg[256];
                std::snprintf(msg, sizeof(msg), "get_def '%s' crashed: 0x%08X (%s)",
                             iname->c_str(), r.seh_code, r.what.c_str());
                send_rsp_err(srv, id, msg);
                break;
            }
            case PluginCallResult::Kind::Threw:
                send_rsp_err(srv, id, "get_def error: " + r.what);
                break;
            }
        } else {
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (g_eng.script().ok() && g_eng.script().get_instance_def) {
                try {
                    std::vector<char> buf(256 * 1024);
                    // -1 = instance not found (terminal); other negatives = -needed
                    // (this site always had the correct fork — now the helper's).
                    int n = script_grow_retry(buf, /*minus_one_is_terminal=*/true,
                        [&](char* b, int len) {
                            return g_eng.script().get_instance_def(iname->c_str(), b, len);
                        });
                    if (n >= 0 && layers) {
                        std::string d(buf.data(), (size_t)n);
                        send_rsp_ok(srv, id, "{\"project\":" + d + ",\"machine\":null,\"effective\":" + d + "}");
                    } else if (n >= 0) send_rsp_ok(srv, id, std::string(buf.data(), (size_t)n));
                    else        send_rsp_err(srv, id, "instance not found: " + *iname);
                } catch (const seh_exception& e) {
                    char msg[256];
                    std::snprintf(msg, sizeof(msg), "script get_instance_def '%s' crashed: 0x%08X (%s)",
                                 iname->c_str(), e.code, e.what());
                    send_rsp_err(srv, id, msg);
                    xi::recover_seh_stack_or_die(e.code, "cmd script get_instance_def");
                } catch (const std::exception& e) {
                    send_rsp_err(srv, id, std::string("script get_instance_def error: ") + e.what());
                }
            } else {
                send_rsp_err(srv, id, "instance not found: " + *iname);
            }
        }
}

void cmd_create_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto iname  = xp::get_string_field(parsed->args_json, "name");
        auto plugin = xp::get_string_field(parsed->args_json, "plugin");
        if (!iname || !plugin) { send_rsp_err(srv, id, "missing name or plugin"); return; }
        // Ensure plugin is loaded — surface WHY if it can't be (missing DLL,
        // missing factory symbol, ABI mismatch, etc.) instead of a generic failure.
        std::string load_err;
        if (!g_eng.plugin_mgr().load_plugin(*plugin, &load_err)) {
            send_rsp_err(srv, id, load_err.empty() ? "failed to load plugin" : load_err);
            return;
        }
        // RT5/J3: create_instance can EVICT a live machine-autoload provider of the
        // same plugin (evict_machine_provider_locked_ → ~CAbiInstanceAdapter →
        // destroy_fn_ + cap/ref/pack owner sweeps) — the identical un-quiesced
        // DLL-teardown that remove_instance guards. Quiesce dispatch across the
        // create so the owner-sweep can't race a worker releasing an owner-tagged
        // ref (the phantom-bucket window). Held after load succeeds so a load
        // failure returns without paying the quiesce.
        auto _create_guard = quiesce_dispatch_for_lifecycle_op_("create_instance", &srv);
        // G2.1 — create() runs the plugin's factory (untrusted native code); stamp
        // the culprit so a factory fault is attributed to this plugin.
        stamp_culprit_(iname->c_str(), *plugin);
        std::string create_err;
        auto* ii = g_eng.plugin_mgr().create_instance(_create_guard.token(), *iname, *plugin, &create_err);
        if (ii) {
            // create_instance records the Created state internally (atomic with the
            // instance add) — no separate set_inst_state needed. create_instance
            // also writes it to disk, so a non-working-copy create is persisted.
            override_apply_on_create_(*iname, *plugin);   // P4a: adopt a waiting machine override
            // P2a: constructed = ready, with or without a def command (like after a project
            // open). get_state keeps saying `created` until the first one.
            xi::health().set_lifecycle(*iname, xi::Lifecycle::Ready);
            ConfigExtra extra; extra.persisted = !g_eng.plugin_mgr().has_working_copy();
            uint64_t gen = apply_config_change_(config_principal_(srv), *iname, "create_instance",
                                                std::nullopt, snapshot_def_(*iname), extra);
            config_sync_providers_(config_principal_(srv));   // it may have displaced one
            send_rsp_ok(srv, id, with_def_gen_(g_eng.plugin_mgr().to_json(), gen));
        } else {
            send_rsp_err(srv, id, create_err.empty() ? "failed to create instance" : create_err);
        }
}

void cmd_remove_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto iname = xp::get_string_field(parsed->args_json, "name");
        if (!iname) { send_rsp_err(srv, id, "missing name"); return; }
        bool delete_folder = xp::get_bool_field(parsed->args_json, "delete_folder");
        // Finding 5 (red-team): remove_instance DESTROYS a DLL-backed runtime
        // object (adapter dtor → xi_plugin_destroy + pack/cap owner sweeps) while
        // dispatch workers and backpressured in-flight events may still hold
        // owner-tagged refs to that instance. This was the ONLY DLL-affecting
        // lifecycle op with no quiesce guard; every sibling (recompile/rebuild/
        // commit/close/open/rename-via-reload) quiesces first. Hold the
        // lanes and drain their runs BEFORE the destroy; the remaining instances
        // go on at scope exit. Closes the ledger
        // mis-attribution UAF window and narrows the cap-plane transient.
        auto _rm_guard = quiesce_dispatch_for_lifecycle_op_("remove_instance", &srv);
        auto old_def = xi::InstanceRegistry::instance().find(*iname) ? snapshot_def_(*iname) : std::nullopt;
        const std::string old_plugin = config_plugin_of_(*iname), old_key = machine_overrides_().key(*iname);
        if (xi::InstanceRegistry::instance().find(*iname))
            xi::health().set_lifecycle(*iname, xi::Lifecycle::Stopping);
        std::string rm_err = "instance not found: " + *iname;
        if (g_eng.plugin_mgr().remove_instance(_rm_guard.token(), *iname, delete_folder, &rm_err)) {
            // remove_instance drops the lifecycle state internally (atomic with the
            // unregister) — no separate drop_inst_state needed. Health contract:
            // drop any runtime-fault overlay for the removed instance so it no
            // longer holds the top-level state `degraded`.
            xi::health().remove_row(*iname);   // P2a: final record, removed:true
            config_fault_touch_(*iname);
            ConfigExtra extra; extra.persisted = !g_eng.plugin_mgr().has_working_copy();
            extra.plugin = old_plugin;
            extra.key = old_key;
            uint64_t gen = apply_config_change_(config_principal_(srv), *iname, "remove_instance",
                                                old_def, std::nullopt, extra);
            config_sync_providers_(config_principal_(srv));   // one may be back
            assets_note_change_();             // its file named versions, too
            wf_instance_gone_(*iname);         // P2b-1: users -> dependency_missing (they got their new wf_gen above)
            send_rsp_ok(srv, id, with_def_gen_(g_eng.plugin_mgr().to_json(), gen));
        } else {
            health_project_replaced_(false);   // it is still there: no longer stopping
            send_rsp_err(srv, id, rm_err);
        }
}

void cmd_rename_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto old_name = xp::get_string_field(parsed->args_json, "name");
        auto new_name = xp::get_string_field(parsed->args_json, "new_name");
        if (!old_name || !new_name) { send_rsp_err(srv, id, "missing name or new_name"); return; }
        // L1 (RT5/J2/J3 family — the last un-quiesced live-adapter teardown): the
        // in-place rename destroys the OLD CAbiInstanceAdapter (InstanceRegistry::remove
        // + instances.erase → ~adapter → sweep_packs_for(owner)) to rebuild it under the
        // new name. A door-output pack is charged to the PRODUCER owner and transferred
        // single-owner to the script's `r`, so the co-owner fail-safe can't spare it —
        // sweep_packs_for frees a pack a lane worker still holds mid-inspect → UAF.
        // Quiesce dispatch first, exactly like every sibling lifecycle op.
        auto _rn_guard = quiesce_dispatch_for_lifecycle_op_("rename_instance", &srv);
        const std::string old_plugin = config_plugin_of_(*old_name);
        auto old_def = snapshot_def_(*old_name);
        using RR = xi::PluginManager::RenameResult;
        RR rr = g_eng.plugin_mgr().rename_instance(_rn_guard.token(), *old_name, *new_name);
        if (rr == RR::Rejected) {
            const std::string& why = g_eng.plugin_mgr().rename_error();
            send_rsp_err(srv, id, "rename failed — " + (why.empty() ? std::string("name in use or instance missing") : why));
        } else {
            // Ok OR NotPersisted: the runtime + folder were renamed. rename_instance
            // already migrated the host-tracked state inside the same locked op, so
            // there's nothing to sync here — only the disk-save status differs.
            // Health contract: the runtime-fault overlay is keyed by name; clear the
            // old key (a renamed crash-quarantined instance recovers — operator
            // re-runs; the overlay repopulates under the new name on the next fault).
            // P2a: the old row ends (its adapter was destroyed, its tokens are
            // stale); the new name starts a fresh row from the migrated base state.
            xi::health().remove_row(*old_name);
            config_fault_renamed_(*old_name, *new_name);
            {
                InstState base = InstState::Created; std::string e;
                g_eng.plugin_mgr().get_instance_state(*new_name, base, e);
                xi::health().set_lifecycle(*new_name, xi::Lifecycle::Starting);
                if (base != InstState::Faulted) xi::health().set_lifecycle(*new_name, xi::Lifecycle::Ready);
                else health_instance_faulted_(*new_name);
            }
            // Two entries, one new workflow generation: the old name has no def from here
            // on, the new one has it.
            ConfigBatch batch;
            ConfigExtra gone;
            gone.batch = &batch;
            gone.plugin = old_plugin;
            gone.key = machine_overrides_().key(*new_name);   // the history goes on under the new name
            gone.persisted = rr == RR::Ok && !g_eng.plugin_mgr().has_working_copy();
            apply_config_change_(config_principal_(srv), *old_name, "rename_instance", std::move(old_def), std::nullopt, gone);
            ConfigExtra extra;
            extra.batch = &batch;
            extra.from = *old_name;
            extra.persisted = gone.persisted;
            uint64_t gen = apply_config_change_(config_principal_(srv), *new_name, "rename_instance",
                                                std::nullopt, snapshot_def_(*new_name), extra);
            config_batch_publish_(batch);
            config_batch_write_(batch);
            assets_note_change_();          // its file was written again
            wf_instance_gone_(*old_name);   // P2b-1: users of the old name -> dependency_missing (after their bump)
            if (rr == RR::NotPersisted)
                send_rsp_err(srv, id, "renamed in memory but could not persist to disk "
                                      "(disk full / read-only?) — may revert on restart");
            else
                send_rsp_ok(srv, id, with_def_gen_(g_eng.plugin_mgr().to_json(), gen));
        }
}

/* [cmd_get_project_ RETIRED at THE CUT (v12) — app-team confirmed, doc 11.
 * Zero in-tree callers; list_plugins / list_instances cover the surface.] */

void cmd_save_instance_config_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto iname = xp::get_string_field(parsed->args_json, "name");
        if (!iname) { send_rsp_err(srv, id, "missing name"); return; }
        if (g_eng.plugin_mgr().save_instance(*iname)) {
            assets_note_change_();   // the file may name other versions now
            // Written to the canonical project only without a working copy (with one,
            // commit_working_copy is what persists).
            if (!g_eng.plugin_mgr().has_working_copy()) config_mark_persisted_({*iname});
            else config_wc_note_saved_(*iname);
            send_rsp_ok(srv, id);
        } else {
            send_rsp_err(srv, id, "instance not found: " + *iname);
        }
}
