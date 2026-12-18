//
// service_cmd_override.cpp — P4a machine base override (production-ready-core.md §3.1).
//
// The core merges <machine-dir>/overrides/<instance>.json (an RFC 7386 merge patch)
// over the project def; the plugin only ever sees the effective def. This TU holds
// the WS surface that writes the MACHINE layer:
//   - override_plan_set_def_   (set_instance_def {layer} planning, used by
//                               cmd_set_instance_def_ in service_cmd_project.cpp)
//   - override_plan_rollback_  split a stored effective def over both layers
//                               (cmd_rollback_ in service_cmd_dispatch.cpp)
//   - cmd_clear_override_      clear_override {instance, keys?}
//   - override_layers_json_    get_instance_def {layers:true}
//   - override_apply_on_create_ create_instance adopts a waiting override
// Every write goes through apply_config_change_ with layer "machine". Control plane
// only: nothing here runs per frame.
//
#include <algorithm>
#include <optional>
#include <string>
#include <vector>

#include <yyjson.h>

#include "service_cmds.hpp"
#include "service_guard.hpp"
#include "service_override.hpp"
#include <xi/xi_assets.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_machine_override.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_ws_server.hpp>

namespace ov = xi::override_;

// set_def through the one plugin fault boundary — THE way a def change is applied to a
// plugin instance outside set_instance_def (machine override, load_project recipe): a
// crash is counted and the on_fault policy runs, the instance state follows, and a def
// staged before becomes obsolete. `err` gets the failure text.
bool override_guarded_set_def_(const std::string& name, const std::string& def, std::string& err) {
    auto inst = xi::InstanceRegistry::instance().find(name);
    if (!inst) { err = "instance not found: " + name; return false; }
    auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    bool ok = false;
    auto r = guarded_plugin_call(name.c_str(), adapter, inst->plugin_name(), "set_def()",
                                 /*gate_quarantined=*/false, [&] { ok = inst->set_def(def); });
    switch (r.kind) {
    case PluginCallResult::Kind::Ok:
        if (ok) { staged_def_superseded_(name); set_inst_state(name, InstState::Active); return true; }
        if (adapter) err = adapter->asset_error();
        if (!err.empty()) {   // not asked: it keeps the def it has
            if (adapter->refused()) set_inst_state(name, InstState::Faulted, err);
            return false;
        }
        if (adapter) err = adapter->unconfirmed();
        if (err.empty()) err = "set_def returned false";
        break;
    case PluginCallResult::Kind::Crashed: {
        char msg[256];
        std::snprintf(msg, sizeof(msg), "set_def '%s' crashed: 0x%08X (%s)", name.c_str(), r.seh_code, r.what.c_str());
        err = msg;
        break;
    }
    case PluginCallResult::Kind::Threw: err = "set_def error: " + r.what; break;
    case PluginCallResult::Kind::Quarantined: err = "quarantined"; break;
    }
    set_inst_state(name, InstState::Faulted, err);
    return false;
}

std::string complete_def_(const std::string& name, const std::string& def, const std::string& live) {
    const auto inst = xi::InstanceRegistry::instance().find(name);
    const auto* a = dynamic_cast<const xi::CAbiInstanceAdapter*>(inst.get());
    return a ? ov::complete(def, live, a->default_def(), a->sticky()) : def;
}

static bool restore_override_(const std::string& name, const std::optional<ov::Override>& old) {
    std::string err;
    bool ok = old ? machine_overrides_().put(name, *old, err) : machine_overrides_().remove(name, err);
    if (!ok)
        std::fprintf(stderr, "[xinsp2] ERROR: machine override '%s' could not be restored after a failed "
                             "set_def: %s\n", name.c_str(), err.c_str());
    return ok;
}

const std::vector<std::string>& machine_only_keys_(const std::string& plugin) {
    static const std::vector<std::string> none;
    auto* pi = g_eng.plugin_mgr().find_plugin(plugin);
    return pi ? pi->machine_only : none;
}

bool machine_only_unchanged_(const std::string& name, const std::string& plugin, const std::string& def, std::string& err) {
    const auto& keys = machine_only_keys_(plugin);
    if (keys.empty() || ov::is_empty_object(ov::pick_keys(def, keys))) return true;
    const std::string now = snapshot_def_(name).value_or("{}");
    for (auto& k : keys) {
        const std::string want = ov::pick_keys(def, {k});
        if (ov::is_empty_object(want) || want == ov::pick_keys(now, {k})) continue;
        err = "'" + k + "' of '" + name + "' belongs to this machine (machine_only in the plugin.json of '" + plugin +
              "'): set it with layer \"machine\", not in the project";
        return false;
    }
    return true;
}

bool override_plan_set_def_(const std::string& name, const std::string& plugin, const std::string& layer,
                            const std::string& requested, OverridePlan& plan, std::string& err) {
    // Checked on its own: an override can hide a reference of the project from the plugin.
    xi::assets::Hold assets;
    if (!xi::assets::store().hold(requested, assets, err)) return false;
    auto& store = machine_overrides_();
    plan = OverridePlan{};
    plan.apply = requested;
    std::string rerr;
    plan.old = store.get(name, &rerr);
    const bool applies = plan.old && plan.old->plugin == plugin;
    if (!rerr.empty() && store.project(name)) { err = rerr; return false; }   // it was applied: not absent, unknown
    if (layer == "machine") {
        if (!store.enabled()) { err = "machine overrides unavailable"; return false; }
        if (!rerr.empty()) { err = rerr; return false; }
        if (plan.old && !applies) {
            err = "a machine override for '" + name + "' exists for plugin '" + plan.old->plugin +
                  "' (instance uses '" + plugin + "'); clear_override it first";
            return false;
        }
        auto eff_now = snapshot_def_(name);
        if (!eff_now) { err = "cannot read the current def of '" + name + "'"; return false; }
        const std::string project = applies ? store.project_layer(name, plugin, *eff_now) : *eff_now;
        // The project says nothing about a machine_only key: setting it is a decision, also to
        // the value the plugin has now.
        auto patch = ov::diff_patch(ov::without_keys(project, machine_only_keys_(plugin)), requested, applies ? plan.old->patch : "{}");
        if (!patch) { err = "machine layer: def must be a JSON object"; return false; }
        auto eff = ov::merge_patch(project, *patch);
        if (!eff) { err = "machine layer: merge failed"; return false; }
        plan.apply = complete_def_(name, *eff, *eff_now);
        plan.write = true;
        if (plan.old) plan.next = *plan.old;
        plan.next.plugin = plugin;
        plan.next.patch = *patch;
        plan.next.base = project;
        // Whatever becomes of a rollback that is not saved, what is set now holds.
        for (auto& [_, l] : plan.next.layers) for (auto& b : l.others)
            b.patch = ov::diff_patch(b.project, ov::without_keys(requested, machine_only_keys_(plugin)), b.patch).value_or(b.patch);
        plan.project = project;
        return true;
    }
    if (!machine_only_unchanged_(name, plugin, requested, err)) return false;
    if (!applies) return true;   // project layer, no override: unchanged behaviour
    // Project layer under an override: the plugin still gets the merged def, and the
    // override's base follows the new project value (a local edit is no collision).
    const std::string old_project = store.project(name).value_or(plan.old->base);
    auto project = ov::merge_patch(old_project, ov::with_keys_of(requested, "{}", machine_only_keys_(plugin)));
    auto eff = ov::merge_patch(requested, plan.old->patch);
    if (!project || !eff) { err = "def is not JSON"; return false; }
    plan.apply = *eff;
    plan.write = true;
    plan.next = *plan.old;
    plan.next.base = *project;
    plan.project = *project;
    return true;
}

bool override_plan_rollback_(const std::string& name, const std::string& plugin, const std::string& target,
                             OverridePlan& plan, std::string& err) {
    auto& store = machine_overrides_();
    plan = OverridePlan{};
    plan.apply = target;
    err.clear();
    plan.old = store.get(name, &err);
    if (!err.empty()) return false;   // unreadable is not absent: it applies again once it can be read
    if (!plan.old || plan.old->plugin != plugin) return true;   // no override applies
    auto eff_now = snapshot_def_(name);
    if (!eff_now) { err = "cannot read the current def of '" + name + "'"; return false; }
    const std::string project = store.project_layer(name, plugin, *eff_now, *plan.old);
    auto l = ov::split_layers(target, plan.old->patch, project);
    if (!l) { err = "the stored def cannot be split over the project and the machine override; clear_override it first"; return false; }
    plan.write = true;
    plan.next = *plan.old;
    plan.next.patch = l->patch;
    plan.next.base = l->project;
    plan.project = l->project;
    store.note_rollback(plan.next, *plan.old, project, g_eng.plugin_mgr().saved_layer(name));
    return true;
}

bool override_merge_(const std::string& name, const std::string& plugin, std::string& def, std::optional<std::string>& project,
                     std::string& err) {
    OverridePlan plan;
    if (!override_plan_set_def_(name, plugin, "project", def, plan, err)) return false;
    if (!plan.write) return true;
    def = plan.apply;
    project = plan.project;
    return true;
}
void override_project_live_(const std::string& name, const std::string& project) {
    // The def that runs may not show it: an override can hide the key.
    for (const auto& p : {machine_overrides_().project(name).value_or(""), project})
        if (!xi::assets::refs_of(p).empty()) assets_note_change_();
    machine_overrides_().set_project(name, project);
}

bool override_commit_plan_(const std::string& name, const OverridePlan& plan, std::string& err) {
    if (!plan.write) return true;
    return machine_overrides_().put(name, plan.next, err);
}
bool override_finish_plan_(const std::string& name, const OverridePlan& plan, bool set_def_ok) {
    if (!plan.write) return true;
    if (!set_def_ok) return restore_override_(name, plan.old);
    override_project_live_(name, plan.project);
    return true;
}

std::string override_layers_json_(const std::string& name, const std::string& plugin, const std::string& effective) {
    auto& store = machine_overrides_();
    auto o = store.get(name);
    const bool applies = o && o->plugin == plugin;
    const std::string project = ov::with_keys_of(applies ? store.project_layer(name, plugin, effective) : effective,
                                                 "{}", machine_only_keys_(plugin));
    std::string out = "{\"project\":" + project + ",\"machine\":" + (applies ? o->patch : std::string("null")) +
                      ",\"effective\":" + effective;
    if (const auto key = store.key(name); key != name) {   // it was renamed
        out += ",\"machine_file\":";
        xp::json_escape_into(out, key + ".json");
    }
    if (o && !applies) {
        out += ",\"machine_mismatch\":";
        auto j = xi::Json::object();
        j.set("plugin", o->plugin);
        out += j.dump();
    }
    if (const auto& keys = machine_only_keys_(plugin); !keys.empty()) {
        out += ",\"machine_only\":[";
        for (size_t i = 0; i < keys.size(); ++i) { if (i) out += ","; xp::json_escape_into(out, keys[i]); }
        out += "]";
    }
    if (applies && !o->ignored.empty()) {   // set in another project only: not applied here
        out += ",\"machine_ignored\":[";
        for (size_t i = 0; i < o->ignored.size(); ++i) { if (i) out += ","; xp::json_escape_into(out, o->ignored[i]); }
        out += "]";
    }
    return out + "}";
}

void override_apply_on_create_(const std::string& name, const std::string& plugin) {
    auto& store = machine_overrides_();
    std::string err;
    auto o = store.get(name, &err);
    if (!err.empty()) std::fprintf(stderr, "[xinsp2] WARNING: machine override for '%s' not applied on create: %s\n", name.c_str(), err.c_str());
    const bool applies = o && o->plugin == plugin;
    const auto& mo = machine_only_keys_(plugin);
    if (!applies && mo.empty()) return;
    const auto def = snapshot_def_(name);
    if (applies && def) store.set_project(name, *def);
    auto eff = applies && def ? ov::merge_patch(*def, o->patch) : def;
    eff = g_eng.plugin_mgr().with_remembered(name, plugin, eff.value_or("{}"));   // removed before: still off
    // A plugin with machine_only keys always gets a first def, so that a later edit is not its first.
    if ((def && *eff == *def && mo.empty()) || override_guarded_set_def_(name, *eff, err)) return;
    std::fprintf(stderr, "[xinsp2] WARNING: machine override for '%s' not applied on create: %s\n",
                 name.c_str(), err.c_str());
    g_eng.plugin_mgr().refuse_def(name, *eff);   // it does not run with the plugin's defaults instead
    health_instance_faulted_(name);
}

// clear_override {instance, keys?}: drop keys (dotted paths) — or the whole patch —
// from <machine-dir>/overrides/<instance>.json and re-apply the effective def.
void cmd_clear_override_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
    auto name = xp::get_string_field(parsed->args_json, "instance");
    if (!name) name = xp::get_string_field(parsed->args_json, "name");
    if (!name) return send_rsp_err(srv, id, "clear_override: missing instance");
    std::vector<std::string> keys;
    bool have_keys = false;
    if (yyjson_doc* d = yyjson_read(parsed->args_json.data(), parsed->args_json.size(), 0)) {
        auto k = yyjson_obj_get(yyjson_doc_get_root(d), "keys");
        if (yyjson_is_arr(k)) {
            have_keys = true;
            size_t i, n; yyjson_val* v;
            yyjson_arr_foreach(k, i, n, v) if (yyjson_is_str(v)) keys.emplace_back(yyjson_get_str(v));
        }
        yyjson_doc_free(d);
    }
    auto& store = machine_overrides_();
    for (auto& [n, ii] : g_eng.plugin_mgr().project().instances)
        if (n != *name && ov::fold(ii.key()) == ov::fold(store.key(*name)))
            return send_rsp_err(srv, id, "the machine override '" + *name + "' is the one of instance '" + n + "' (it was renamed): clear that");
    std::string rerr;
    auto old = store.get(*name, &rerr);
    if (!old) return send_rsp_err(srv, id, rerr.empty() ? "no machine override for '" + *name + "'" : rerr);
    ov::Override next = *old;   // without keys: the whole file goes, what other projects set included
    if (have_keys) {
        // machine_only keys are names, not paths. One that no project set goes too.
        std::vector<std::string> names, paths;
        const auto& mo = machine_only_keys_(old->plugin);
        for (auto& k : keys) (std::find(mo.begin(), mo.end(), k) != mo.end() ? names : paths).push_back(k);
        auto p = ov::remove_keys(ov::without_keys(old->patch, names), paths);
        if (!p) return send_rsp_err(srv, id, "clear_override: override patch is not an object");
        next.patch = *p;
        next.unplaced = ov::without_keys(old->unplaced, names);
        for (auto& [_, l] : next.layers) for (auto& b : l.others) b.patch = ov::remove_keys(b.patch, paths).value_or(b.patch);
    } else {
        next = ov::Override{old->plugin, "{}", old->base};
    }
    const std::string next_patch = next.patch;
    const std::string principal = config_principal_(srv);
    ConfigExtra extra;
    extra.layer = "machine";
    auto inst = xi::InstanceRegistry::instance().find(*name);
    std::string err;
    if (!inst || inst->plugin_name() != old->plugin) {
        // Orphaned / mismatched: the file only — nothing live to re-apply.
        if (!store.put(*name, next, err)) return send_rsp_err(srv, id, "clear_override: " + err);
        if (!inst) extra.plugin = old->plugin;   // else its own: the generation is one of this instance
        extra.keep_hash = true;
        uint64_t gen = apply_config_change_(principal, *name, "clear_override", std::nullopt, std::nullopt, extra);
        return send_rsp_ok(srv, id, with_def_gen_("{\"patch\":" + next_patch + ",\"applied\":false}", gen));
    }
    xi::assets::Hold warm;   // what the override hid, hashed before dispatch is held
    std::string no_asset;
    (void)xi::assets::store().hold(store.project(*name).value_or(old->base), warm, no_asset);
    auto _guard = quiesce_dispatch_for_lifecycle_op_("clear_override", &srv);
    auto eff_now = snapshot_def_(*name);
    if (!eff_now) return send_rsp_err(srv, id, "clear_override: cannot read the current def");
    const std::string project = store.project_layer(*name, old->plugin, *eff_now);
    auto eff = ov::merge_patch(project, next_patch);
    if (!eff) return send_rsp_err(srv, id, "clear_override: merge failed");
    OverridePlan plan;
    plan.old = old;
    plan.write = true;
    plan.next = next;
    plan.next.base = project;
    plan.project = project;
    plan.apply = complete_def_(*name, *eff, *eff_now);
    if (!override_commit_plan_(*name, plan, err)) return send_rsp_err(srv, id, "clear_override: " + err);
    const bool ok = override_guarded_set_def_(*name, plan.apply, err);
    override_finish_plan_(*name, plan, ok);
    if (!ok) {
        extra.ok = false;
        extra.error = err;
        apply_config_change_(principal, *name, "clear_override", eff_now, *eff, extra);
        return send_rsp_err(srv, id, "clear_override: " + err);
    }
    staged_def_superseded_(*name);
    uint64_t gen = apply_config_change_(principal, *name, "clear_override", eff_now, snapshot_def_(*name), extra);
    send_rsp_ok(srv, id, with_def_gen_("{\"patch\":" + next_patch + ",\"applied\":true}", gen));
}
