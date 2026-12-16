//
// service_unsaved.cpp — which live values are not saved (cmd:get_unsaved, the event
// unsaved_changed, the `unsaved` block of get_health), and which unsaved values of the session
// before were lost when the project was opened again.
//
// A value set live (set_instance_def, set_param, a recipe, a rollback) runs at once and is in
// the history, but a restart loads what the disk has. Each target has up to three values here:
// live, on disk (what a restart loads) and, with a working copy, the one in the project itself.
// They come from the config choke point (apply_config_change_), the script swap and the save
// path, so nothing is read from a plugin for this and nothing runs per frame. A plugin that
// changes its own def without a command is not seen.
//
// What is compared is the PROJECT layer: a machine override is on disk as soon as it is set.
// The keys a plugin declares as `manifest.runtime` (counters) are no configuration and are left
// out. The core only reports. It saves when told to, and never puts a lost value back.
//
#include <algorithm>
#include <atomic>
#include <cstdlib>
#include <filesystem>
#include <map>
#include <mutex>
#include <optional>
#include <set>
#include <string>
#include <utility>
#include <vector>

#include <yyjson.h>

#include "service_cmds.hpp"
#include "service_config.hpp"
#include "service_override.hpp"
#include <xi/xi_clock.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_project.hpp>
#include <xi/xi_save_set.hpp>
#include <xi/xi_ws_server.hpp>

namespace {

using Text = std::optional<std::string>;   // canonical JSON; nullopt = there is none

struct Slot {
    Text live, disk, project;   // project = disk without a working copy
    std::string plugin, principal;
    uint64_t gen = 0;
    int64_t since = 0;          // of the unsaved state; 0 = saved
    bool loses() const { return live != disk; }
    bool unsaved() const { return loses() || live != project; }
};
struct Lost {
    std::string target, plugin, principal, was, now;
    uint64_t gen = 0;
    int64_t ts = 0;
};

std::mutex g_mu;
std::map<std::string, Slot> g_slots;
std::vector<Lost> g_lost;
std::map<std::string, std::string> g_file, g_canon;   // script values in project.json: of the disk / of the project
bool g_wc = false;
std::string g_sent;   // the last event; main loop only

constexpr std::string_view kParam = "$param:";
bool is_param(const std::string& t) { return t.starts_with(kParam); }

std::string canon_(const std::string& json) { return xi::config::canonical(json).value_or(json); }

// The part of an instance's def that its instance.json would get, as far as it is configuration.
std::string normal_(const std::string& name, const std::string& plugin, std::string def, bool effective = true) {
    if (plugin.empty()) return canon_(def);
    if (effective) def = xi::override_::without_keys(machine_overrides_().project_layer(name, plugin, def), machine_only_keys_(plugin));
    if (auto* p = g_eng.plugin_mgr().find_plugin(plugin)) def = xi::override_::without_keys(def, p->runtime);
    return canon_(def);
}

// What a plugin that reports `live` would report with the config `file`: a file may lack keys
// (the plugin has its default) and may have some that the plugin does not know.
std::string as_reported_(const std::string& file, const std::string& live) {
    yyjson_doc* f = yyjson_read(file.data(), file.size(), 0);
    yyjson_doc* l = yyjson_read(live.data(), live.size(), 0);
    yyjson_val *fr = yyjson_doc_get_root(f), *lr = yyjson_doc_get_root(l);
    std::string out = file;
    if (yyjson_is_obj(fr) && yyjson_is_obj(lr)) {
        out = "{";
        size_t i, n; yyjson_val *k, *v;
        yyjson_obj_foreach(lr, i, n, k, v) {
            yyjson_val* in_file = yyjson_obj_getn(fr, yyjson_get_str(k), yyjson_get_len(k));
            char* w = yyjson_val_write(in_file ? in_file : v, 0, nullptr);
            if (out.size() > 1) out += ",";
            xp::json_escape_into(out, std::string(yyjson_get_str(k), yyjson_get_len(k)));
            out += ":" + std::string(w ? w : "null");
            std::free(w);
        }
        out += "}";
    }
    yyjson_doc_free(f);
    yyjson_doc_free(l);
    return canon_(out);
}

void settle_(Slot& s) {   // g_mu held
    if (!s.unsaved()) s.since = 0;
    else if (!s.since) s.since = xi::wall_ms();
}

// The values of the script in a project.json: target -> canonical def, as in the history.
std::map<std::string, std::string> script_values_(const std::string& project_json, const std::set<std::string>& plugins) {
    std::map<std::string, std::string> out;
    yyjson_doc* d = yyjson_read(project_json.data(), project_json.size(), 0);
    if (!d) return out;
    auto text = [](yyjson_val* v) {
        std::string s;
        if (char* w = v ? yyjson_val_write(v, 0, nullptr) : nullptr) { s = w; std::free(w); }
        return s;
    };
    auto param = [&](const char* n, yyjson_val* v) {
        if (n && v) out[std::string(kParam) + n] = canon_("{\"value\":" + text(v) + "}");
    };
    size_t i, n; yyjson_val *k, *it;
    yyjson_val* root = yyjson_doc_get_root(d);
    yyjson_val* params = yyjson_obj_get(root, "params");
    if (yyjson_is_arr(params)) yyjson_arr_foreach(params, i, n, it) param(yyjson_get_str(yyjson_obj_get(it, "name")), yyjson_obj_get(it, "value"));
    if (yyjson_is_obj(params)) yyjson_obj_foreach(params, i, n, k, it) param(yyjson_get_str(k), it);
    yyjson_val* insts = yyjson_obj_get(root, "instances");
    if (yyjson_is_arr(insts)) yyjson_arr_foreach(insts, i, n, it) {
        const char* name = yyjson_get_str(yyjson_obj_get(it, "name"));
        yyjson_val* def = yyjson_obj_get(it, "def");
        if (name && yyjson_is_obj(def) && !plugins.count(name)) out[name] = canon_(text(def));
    }
    yyjson_doc_free(d);
    return out;
}

// ---- what differs -----------------------------------------------------------------------
struct Diff { std::string key; yyjson_val *was, *now; };
void diff_(const std::string& at, yyjson_val* was, yyjson_val* now, std::vector<Diff>& out) {
    if (was && now && yyjson_equals(was, now)) return;
    if (yyjson_is_obj(was) && yyjson_is_obj(now) && !yyjson_obj_get(was, "$asset") && !yyjson_obj_get(now, "$asset")) {
        size_t i, n; yyjson_val *k, *v;
        auto name = [&](yyjson_val* key) { return (at.empty() ? "" : at + ".") + yyjson_get_str(key); };
        yyjson_obj_foreach(now, i, n, k, v) diff_(name(k), yyjson_obj_get(was, yyjson_get_str(k)), v, out);
        yyjson_obj_foreach(was, i, n, k, v) if (!yyjson_obj_get(now, yyjson_get_str(k))) out.push_back({name(k), v, nullptr});
        return;
    }
    out.push_back({at, was, now});
}

constexpr size_t kMaxItems = 50, kMaxChanges = 8, kMaxValue = 200;

void add_value_(std::string& out, const char* key, yyjson_val* v) {
    if (!v) return;   // it did not exist
    char* w = yyjson_val_write(v, 0, nullptr);
    const std::string s = w ? w : "null";
    std::free(w);
    out += std::string(",\"") + key + "\":";
    if (s.size() <= kMaxValue) out += s;
    else out += "{\"$bytes\":" + std::to_string(s.size()) + "}";   // a list, an image: too long to show
}

// `"changes":[{"key","<was_key>","<now_key>"}..][,"more":n]`
void add_changes_(std::string& out, const Text& was, const Text& now, const char* was_key, const char* now_key) {
    yyjson_doc* a = was ? yyjson_read(was->data(), was->size(), 0) : nullptr;
    yyjson_doc* b = now ? yyjson_read(now->data(), now->size(), 0) : nullptr;
    std::vector<Diff> d;
    if (a) diff_("", yyjson_doc_get_root(a), yyjson_doc_get_root(b), d);   // nothing to compare with: no list
    out += "\"changes\":[";
    for (size_t i = 0; i < d.size() && i < kMaxChanges; ++i) {
        out += i ? ",{\"key\":" : "{\"key\":";
        xp::json_escape_into(out, d[i].key);
        add_value_(out, was_key, d[i].was);
        add_value_(out, now_key, d[i].now);
        out += "}";
    }
    out += "]";
    if (d.size() > kMaxChanges) out += ",\"more\":" + std::to_string(d.size() - kMaxChanges);
    yyjson_doc_free(a);
    yyjson_doc_free(b);
}

void add_name_(std::string& out, const std::string& target, const std::string& plugin) {
    out += "{\"target\":"; xp::json_escape_into(out, target);
    out += std::string(",\"kind\":\"") + (is_param(target) ? "param" : "instance") + "\",\"name\":";
    xp::json_escape_into(out, is_param(target) ? target.substr(kParam.size()) : target);
    if (!plugin.empty()) { out += ",\"plugin\":"; xp::json_escape_into(out, plugin); }
}

std::string summary_() {   // g_mu held
    size_t n = 0;
    int64_t since = 0;
    for (auto& [t, s] : g_slots) if (s.unsaved()) { ++n; if (!since || s.since < since) since = s.since; }
    return "\"count\":" + std::to_string(n) + ",\"since_ms\":" + (since ? std::to_string(since) : "null") +
           ",\"lost\":" + std::to_string(g_lost.size());
}

std::string json_() {
    std::lock_guard<std::mutex> lk(g_mu);
    std::string out = "{" + summary_() + ",\"working_copy\":" + (g_wc ? "true" : "false") +
                      ",\"save_command\":\"" + (g_wc ? "commit_working_copy" : "save_project") + "\",\"items\":[";
    size_t n = 0;
    for (auto& [t, s] : g_slots) {
        if (!s.unsaved() || n == kMaxItems) continue;
        if (n++) out += ",";
        add_name_(out, t, s.plugin);
        // memory: a restart loses it. working_copy: a restart keeps it, a discard does not.
        out += std::string(",\"where\":\"") + (s.loses() ? "memory" : "working_copy") + "\",\"since_ms\":" + std::to_string(s.since) +
               ",\"def_gen\":" + std::to_string(s.gen) + ",\"principal\":";
        xp::json_escape_into(out, s.principal);
        out += ",";
        add_changes_(out, s.loses() ? s.disk : s.project, s.live, "saved", "live");
        out += "}";
    }
    out += "],\"lost_values\":[";
    n = 0;
    for (auto& l : g_lost) {
        if (n == kMaxItems) break;
        if (n++) out += ",";
        add_name_(out, l.target, l.plugin);
        out += ",\"ts\":" + std::to_string(l.ts) + ",\"def_gen\":" + std::to_string(l.gen) + ",\"principal\":";
        xp::json_escape_into(out, l.principal);
        out += ",";
        add_changes_(out, l.was, l.now, "was", "now");
        out += "}";
    }
    return out + "]}";
}

// "min_width: 8 -> 5, ..." for people.
std::string changes_text_(const Text& was, const Text& now) {
    std::string j = "{";
    add_changes_(j, was, now, "was", "now");
    j += "}";
    yyjson_doc* d = yyjson_read(j.data(), j.size(), 0);
    std::string out;
    size_t i, n; yyjson_val* c;
    auto text = [](yyjson_val* v) {
        if (!v) return std::string("(none)");
        if (yyjson_obj_get(v, "$bytes")) return std::string("(long)");
        char* w = yyjson_val_write(v, 0, nullptr);
        std::string s = w ? w : "";
        std::free(w);
        return s;
    };
    yyjson_arr_foreach(yyjson_obj_get(yyjson_doc_get_root(d), "changes"), i, n, c)
        out += (i ? ", " : "") + std::string(yyjson_get_str(yyjson_obj_get(c, "key"))) + ": " +
               text(yyjson_obj_get(c, "was")) + " -> " + text(yyjson_obj_get(c, "now"));
    if (auto* m = yyjson_obj_get(yyjson_doc_get_root(d), "more")) out += " and " + std::to_string(yyjson_get_uint(m)) + " more";
    yyjson_doc_free(d);
    return out;
}

std::atomic<bool> g_dirty{false};
bool g_report_lost = false;   // the project was opened, not reset by a discard

std::set<std::string> plugin_instances_() {
    std::set<std::string> out;
    for (auto& [n, _] : g_eng.plugin_mgr().project().instances) out.insert(n);
    return out;
}

void read_files_() {
    auto& pm = g_eng.plugin_mgr();
    const auto names = plugin_instances_();
    auto values = [&](const std::string& folder) {
        return folder.empty() ? std::map<std::string, std::string>{}
                              : script_values_(xi::saveset::read(std::filesystem::path(folder) / "project.json").value_or(""), names);
    };
    auto file = values(pm.project().folder_path);
    auto canon = pm.has_working_copy() ? values(pm.canonical_path()) : file;
    std::lock_guard<std::mutex> lk(g_mu);
    g_file = std::move(file);
    g_canon = std::move(canon);
}

} // namespace

void unsaved_install_() {
    // Under the plugin manager's lock: nothing in here goes back into it.
    g_eng.plugin_mgr().on_saved = [](const std::string& name, const std::string& config) {
        std::lock_guard<std::mutex> lk(g_mu);
        auto& s = g_slots[name];
        s.live = s.disk = canon_(config);
        if (!g_wc) s.project = s.disk;
        settle_(s);
        g_dirty = true;
    };
}

void unsaved_project_(const char* op) {
    {
        std::lock_guard<std::mutex> lk(g_mu);
        g_slots.clear();
        g_lost.clear();
        g_wc = g_eng.plugin_mgr().has_working_copy();
        g_report_lost = std::string_view(op) == "open_project";
    }
    read_files_();
    g_dirty = true;
}

void unsaved_loaded_(const std::string& name, const Text& def, bool same_file) {
    const std::string plugin = config_plugin_of_(name);
    Slot s;
    s.plugin = plugin;
    if (def) s.live = normal_(name, plugin, *def);
    s.disk = s.project = s.live;
    if (!same_file) {   // a working copy that was resumed: the project has something else, or nothing
        const auto p = std::filesystem::path(g_eng.plugin_mgr().canonical_path()) / "instances" / std::filesystem::u8path(name) / "instance.json";
        s.project.reset();
        if (const auto text = xi::saveset::read(p))
            if (std::string cfg; xp::detail::find_key(text->data(), text->data() + text->size(), "config", cfg))
                s.project = as_reported_(normal_(name, plugin, cfg, /*effective=*/false), s.live.value_or("{}"));
    }
    s.gen = config_gen_(name);
    settle_(s);
    std::lock_guard<std::mutex> lk(g_mu);
    g_slots[name] = std::move(s);
    g_dirty = true;
}

void unsaved_note_(const std::string& target, const std::string& plugin, const std::string& op, const std::string& principal,
                   const Text& def, uint64_t gen, bool persisted) {
    if (g_eng.project_folder.empty()) return;   // no project: there is nothing a value could be saved in
    if (target.empty() || (target.front() == '$' && !is_param(target)) || target.front() == '@') return;
    // A load and a script swap say it themselves: unsaved_loaded_, unsaved_script_.
    if (op == "open_project" || op == "discard_working_copy" || op == "compile_and_load") return;
    Text live;
    if (def) live = normal_(target, plugin, *def);
    std::lock_guard<std::mutex> lk(g_mu);
    g_dirty = true;
    if (!live) {   // removed, or it has another name now
        g_slots.erase(target);
        std::erase_if(g_lost, [&](auto& l) { return l.target == target; });
        return;
    }
    auto& s = g_slots[target];
    if (s.live != live) {
        s.principal = principal;
        s.gen = gen;
        std::erase_if(g_lost, [&](auto& l) { return l.target == target; });   // somebody decided on a value
    }
    s.plugin = plugin;
    s.live = std::move(live);
    if (persisted) s.disk = s.project = s.live;
    settle_(s);
}

// After a script swap: what its params and own instances have now. A value that somebody set is
// replayed into the new DLL and is as unsaved as before; one that nobody set comes from the
// source, and a restart gives it again.
void unsaved_script_() {
    if (g_eng.project_folder.empty()) return;
    std::map<std::string, std::string> live, set;
    for (auto& [n, p] : live_params_()) live[std::string(kParam) + n] = canon_("{\"value\":" + p.value + "}");
    for (auto& n : script_instances_())
        if (!xi::InstanceRegistry::instance().find(n)) if (auto d = snapshot_def_(n)) live[n] = canon_(*d);
    {
        std::lock_guard<std::mutex> lk(g_eng.script_mu);
        for (auto& [n, v] : g_eng.param_cache)
            if (!g_eng.saved_param_warned.count(n)) set[std::string(kParam) + n] = canon_("{\"value\":" + v + "}");
        for (auto& [n, d] : g_eng.instance_def_cache) set[n] = canon_(d);
    }
    const auto plugins = plugin_instances_();
    std::lock_guard<std::mutex> lk(g_mu);
    g_dirty = true;
    std::erase_if(g_slots, [&](auto& e) { return !plugins.count(e.first) && !live.count(e.first); });
    for (auto& [t, v] : live) {
        auto& s = g_slots[t];
        const auto c = set.find(t), f = g_file.find(t), p = g_canon.find(t);
        const bool from_file = c != set.end() && f != g_file.end() && c->second == f->second;
        s.live = v;
        if (c == set.end() || from_file) s.disk = v;
        else if (f != g_file.end()) s.disk = f->second;
        const bool same = (f == g_file.end()) == (p == g_canon.end()) && (f == g_file.end() || f->second == p->second);
        if (same) s.project = s.disk;
        else if (p != g_canon.end()) s.project = p->second;
        else s.project.reset();
        settle_(s);
    }
}

void unsaved_saved_() {   // every live script value is in project.json now; the instances said it themselves
    read_files_();
    std::lock_guard<std::mutex> lk(g_mu);
    for (auto& [t, s] : g_slots) {
        if (!g_file.count(t)) continue;
        s.disk = s.live;
        if (!g_wc) s.project = s.live;
        settle_(s);
    }
    g_dirty = true;
}

void unsaved_committed_() {
    std::lock_guard<std::mutex> lk(g_mu);
    g_canon = g_file;
    for (auto& [t, s] : g_slots) { s.project = s.disk; settle_(s); }
    g_dirty = true;
}

// `h`: the history head of the session before. Was it live, never saved, and something else than `now`?
void unsaved_lost_(const std::optional<xi::config::Entry>& h, const Text& now) {
    if (!h || h->persisted || h->hash.empty() || !now || h->op == "compile_and_load" ||
        h->plugin != config_plugin_of_(h->instance)) return;
    { std::lock_guard<std::mutex> lk(g_mu); if (!g_report_lost) return; }
    std::string err;
    const auto def = config_entry_def_(*h, err);
    if (!def) return;
    Lost l;
    l.target = h->instance; l.plugin = h->plugin; l.principal = h->principal; l.gen = h->def_gen; l.ts = h->ts;
    l.was = normal_(l.target, l.plugin, *def);
    l.now = normal_(l.target, l.plugin, *now);
    if (l.was == l.now) return;
    const std::string what = changes_text_(l.was, l.now);
    const std::string msg = "a value set live was not saved and is lost since the restart: " + what + " (generation " +
                            std::to_string(l.gen) + " of the history has it)";
    std::fprintf(stderr, "[xinsp2] WARNING: '%s': %s\n", l.target.c_str(), msg.c_str());
    g_eng.plugin_mgr().add_open_warning({l.target, l.plugin, msg});
    push_recent_error(l.target, msg);
    journal_lifecycle_("values_lost", xi::Json::object().set("target", l.target).set("def_gen", (int64_t)l.gen)
                                          .set("principal", l.principal).set("changes", what).dump());
    std::lock_guard<std::mutex> lk(g_mu);
    g_lost.push_back(std::move(l));
    g_dirty = true;
}

std::string unsaved_summary_() {
    std::lock_guard<std::mutex> lk(g_mu);
    return "{" + summary_() + "}";
}

void unsaved_tick_(xi::ws::Server& srv) {
    if (!g_dirty.load(std::memory_order_relaxed) || !g_dirty.exchange(false)) return;
    auto now = json_();
    if (now == g_sent) return;
    xp::Event ev;
    ev.name = "unsaved_changed";
    ev.data_json = now;
    srv.send_text(ev.to_json());
    g_sent = std::move(now);
}

void cmd_get_unsaved_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) { send_rsp_ok(srv, id, json_()); }

// Somebody has seen that values were lost. {target?}: only that one.
void cmd_accept_lost_values_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
    const auto target = xp::get_string_field(parsed->args_json, "target");
    {
        std::lock_guard<std::mutex> lk(g_mu);
        std::erase_if(g_lost, [&](auto& l) { return !target || l.target == *target; });
        g_dirty = true;
    }
    send_rsp_ok(srv, id, json_());
}
