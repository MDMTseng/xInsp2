//
// service_mode.cpp — production mode: what the backend refuses in it, the exported bundle it
// may be running from (xi_deploy.hpp), and the two optional hooks of a bundle, the
// capabilities xi.asset.decode and xi.license.check (docs/internals/production-mode.md).
//
// Control thread only, except `g_production` and the one licence check that may be in flight
// on a g_eng.inflight thread. Nothing here runs per frame.
//
#include <algorithm>
#include <atomic>
#include <cstdint>
#include <filesystem>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <string_view>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

#include "service_cmds.hpp"
#include <xi/xi_assets.hpp>
#include <xi/xi_clock.hpp>
#include <xi/xi_deploy.hpp>
#include <xi/xi_health.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_atomic_io.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_ws_server.hpp>

namespace fs = std::filesystem;
using xi::assets::u8;

namespace {

constexpr const char* kKindHost = "host";
constexpr const char* kLicense  = "xi.license.check";
constexpr const char* kDecode   = "xi.asset.decode";
constexpr int64_t kRetryS = 60;                  // after a timed check that gave no answer

std::atomic<bool> g_production{false};


std::shared_ptr<const xi::deploy::Manifest> g_bundle;   // null: not an exported bundle
std::vector<std::string> g_bundle_errors;               // of bin/, plugins/, hmi/: for good
std::vector<std::string> g_open_errors, g_tuned;        // of the project, at the last open

// ---- the refusal table --------------------------------------------------------------
// Production runs what was built and tested: no compiler, no other set of plugins or
// instances, no other project. A command that is in neither list is refused, so a new one is
// a decision made here. get_mode hands the refused ones to clients.
struct Rule { const char* cmd; const char* instead; };
constexpr const char* kNewBundle = "change it in dev mode, test it, and export a new bundle";
constexpr Rule kRefused[] = {
    {"compile_and_load",         kNewBundle},   // but the bundle's own script DLL
    {"recompile_project_plugin", kNewBundle},
    {"rebuild_plugins",          kNewBundle},
    {"export_project_plugin",    kNewBundle},
    {"set_toolchain_override",   kNewBundle},
    {"rescan_plugins",           "the plugins are those that were loaded at start; restart the backend"},
    {"create_project",           kNewBundle},
    {"open_project",             "only the project of an exported bundle opens (its own backend opens it); for a source project use dev mode"},
    {"create_instance",          kNewBundle},
    {"remove_instance",          "disable the output or stop the source instead; a smaller instance set needs a new bundle"},
    {"rename_instance",          kNewBundle},
    {"discard_working_copy",     "it would build the project again: roll back single instances (rollback), or discard in dev mode"},
};
// Allowed: reading, tuning, recipes, assets, switches, seats, process control.
const std::unordered_set<std::string_view> kAllowed = {
    "ping", "version", "machine_info", "audit_tail", "subscribe_events", "unsubscribe_events", "history",
    "get_history_def", "get_config_gen", "rollback", "crash_reports", "clear_crash_reports", "set_watchdog_ms",
    "set_process_priority", "set_timer_fps", "shutdown", "run", "start", "stop", "reset_dispatch_stats",
    "accept_partial_commit", "list_params", "set_param", "list_instances", "set_instance_def", "clear_override",
    "get_instance_def", "exchange_instance", "get_state", "prepare_instance", "commit_group", "save_project",
    "commit_working_copy", "load_project", "list_plugins", "recent_errors", "status", "image_pool_stats",
    "close_project", "dispatch_stats", "metrics", "open_project_warnings", "save_instance_config", "get_plugin_ui",
    "list_assets", "get_asset", "put_asset", "get_dashboard", "toolchain_health", "get_health", "list_workflows",
    "claim_control", "get_mode", "set_mode", "get_unsaved", "accept_lost_values",
};

bool same_path_(const fs::path& a, const fs::path& b) {
    std::error_code ec;
    return fs::equivalent(a, b, ec) && !ec;
}
fs::path project_() { return g_bundle->root / "project"; }

// The bundle's script and no other file, whatever it is called.
bool is_bundle_script_(const std::string& path) {
    fs::path p(path);
    if (p.is_relative()) p = fs::path(g_eng.project_folder) / p;
    const auto want = g_bundle->files.find(g_bundle->script);
    std::error_code ec;
    const auto rel = fs::weakly_canonical(p, ec).lexically_relative(fs::weakly_canonical(project_(), ec));
    return !ec && want != g_bundle->files.end() && !rel.empty() && *rel.begin() != ".." &&
           xi::assets::store().file_sha(p) == want->second;
}

std::string list_(const std::vector<std::string>& v, size_t n = 5) {
    std::string s;
    for (size_t i = 0; i < v.size() && i < n; ++i) s += (i ? "; " : "") + v[i];
    return v.size() > n ? s + "; and " + std::to_string(v.size() - n) + " more" : s;
}

// What `tree` (a working copy, an unfinished commit; nothing when it is not there) has besides
// config that its project must not get in production mode.
std::vector<std::string> strange_in_(const fs::path& tree, const fs::path& project, const char* what) {
    std::error_code ec;
    if (!fs::exists(tree, ec)) return {};
    auto bad = g_bundle ? xi::deploy::check(*g_bundle, xi::deploy::Part::Project, tree).errors
                        : xi::deploy::code_changes(tree, project, tree.filename() == xi::wc::kCommittedDir);
    for (auto& b : bad) b = std::string(what) + b;
    return bad;
}
std::vector<std::string> strange_commit_(const fs::path& project) {
    return strange_in_(project / xi::wc::kCommittedDir, project, "in the unfinished commit: ");
}

// Why production mode refuses this command; "" = it does not.
std::string refusal_(const xp::ParsedCmd& cmd) {
    const auto& a = cmd.args_json;
    const std::string_view n = cmd.name;
    const auto path = xp::get_string_field(a, "path");
    if (n == "save_project" && path) {
        // It writes JSON anywhere it is told to: not over the code of a project.
        std::error_code ec;
        const auto p = fs::weakly_canonical(fs::path(*path), ec);
        for (const auto& root : {g_bundle ? g_bundle->root : fs::path(), fs::path(g_eng.project_folder)}) {
            if (root.empty()) continue;
            const auto rel = p.lexically_relative(fs::weakly_canonical(root, ec));
            if (rel.empty() || *rel.begin() == "..") continue;
            const auto top = u8(*rel.begin());
            const auto sub = top == "project" || top == ".xinsp_work" ? rel.lexically_relative(top) : rel;
            const auto dir = sub.empty() ? std::string() : xi::deploy::lower(u8(*sub.begin()));
            const bool listed = g_bundle && g_bundle->files.count(u8(rel)) && sub != fs::path("project.json");
            const bool beside = g_bundle && root == g_bundle->root && top != "project";   // bin/, deploy.json, ...
            if (xi::deploy::is_code(p) || listed || beside || dir == "plugins" || dir == "packages" || dir == "bin")
                return "save a recipe to a file of its own";
        }
        return {};
    }
    // Both first finish a commit that was cut short, from its snapshot.
    if ((n == "commit_working_copy" || n == "discard_working_copy") && g_eng.plugin_mgr().has_working_copy()) {
        const fs::path canon(g_eng.plugin_mgr().canonical_path());
        auto code = strange_commit_(canon);
        if (code.empty() && n == "commit_working_copy") code = strange_in_(g_eng.plugin_mgr().project().folder_path, canon, "");
        std::error_code ec;   // a discard opens the project as it is now: somebody may have worked on it since
        if (code.empty() && n == "discard_working_copy" && g_bundle && !fs::exists(canon / xi::wc::kCommittedDir, ec))
            code = xi::deploy::check(*g_bundle, xi::deploy::Part::Project).errors;
        if (n == "discard_working_copy" && code.empty() && !g_bundle) return kRefused[std::size(kRefused) - 1].instead;
        return code.empty() ? std::string()
                            : "the working copy has more than values and assets (" + list_(code) + "); commit that in dev mode";
    }
    if (kAllowed.count(n)) return {};
    if (g_bundle) {
        if (n == "open_project") {
            auto f = xp::get_string_field(a, "folder");
            if (!f) f = path;
            if (f && same_path_(fs::path(*f), project_())) return {};
        }
        if (n == "compile_and_load" && path && is_bundle_script_(*path)) return {};
        if (n == "discard_working_copy") return {};   // its DLLs are in the bundle: nothing is built
    }
    for (auto& r : kRefused) if (n == r.cmd) return r.instead;
    return "use dev mode";
}

// ---- capabilities ---------------------------------------------------------------------
// One call with strings in. `take` reads the reply. False: there is no usable answer, `why`.
template <class Take>
bool call_cap_(const char* name, const std::vector<std::pair<const char*, std::string>>& in, std::string& why, Take&& take) {
    const auto* cap = static_cast<const xi_cap_v1*>(xi::ImagePool::cap_iface_slot().load(std::memory_order_acquire));
    const auto* pk  = static_cast<const xi_pack_v1*>(xi::ImagePool::pack_iface_slot().load(std::memory_order_acquire));
    if (!cap || !pk || !cap->available(name)) { why = std::string("no plugin provides ") + name; return false; }
    xi_pack_builder b = pk->builder_new();
    for (auto& [k, v] : in) pk->builder_add_str(b, k, v.data(), (int32_t)v.size());
    const xi_pack_handle req = pk->builder_seal(b);
    if (req == XI_PACK_NULL) { why = "out of memory"; return false; }
    xi_pack_handle rep = XI_PACK_NULL;
    const int32_t rc = cap->call(name, req, &rep);
    pk->release(req);
    if (rc != XI_CAP_OK || rep == XI_PACK_NULL) { why = std::string(name) + " failed (" + std::to_string(rc) + ")"; return false; }
    const char* s = nullptr;
    int32_t n = 0;
    const bool fault = pk->get_str(rep, "$fault", &s, &n) != 0;
    if (fault) why = std::string(name) + ": " + std::string(s, (size_t)n);
    else take(*pk, rep);
    pk->release(rep);
    return !fault;
}
std::string str_(const xi_pack_v1& pk, xi_pack_handle p, const char* key) {
    const char* s = nullptr;
    int32_t n = 0;
    return pk.get_str(p, key, &s, &n) && s ? std::string(s, (size_t)n) : std::string();
}

bool decode_(const fs::path& src, const fs::path& dst, const xi::assets::Store::Encoded& e, std::string& err) {
    return call_cap_(kDecode, {{"src", u8(src)}, {"dst", u8(dst)}, {"sha256", e.sha256}, {"encoding", e.encoding}}, err,
                     [](const xi_pack_v1&, xi_pack_handle) {});   // the store checks the bytes
}

// ---- the licence ------------------------------------------------------------------------
struct Answer { bool given = false, ok = false; std::string detail; int64_t again_s = 0; };
struct License {
    bool asked = false;           // somebody is asked: the project provides the check, or the bundle wants one
    Answer last;                  // the one that counts
    std::string trouble;          // the last timed check gave no answer: why
    int64_t next_ms = 0;          // mono; 0 = no timed check
    int64_t since_ms = 0;
    int64_t down_ms = 0;          // mono; a stuck inspection kept dispatch up: when to try again
} g_license;
// A timed check runs beside the control thread; this is how its answer comes back. It is for
// the session it was asked in: an open or a close since then makes it nobody's.
std::mutex g_check_mu;
struct Checked { uint64_t session; Answer answer; };
std::optional<Checked> g_checked;                // guarded by g_check_mu
uint64_t g_session = 0;                          // control thread, as is
bool g_checking = false;                         // control thread

Answer ask_license_(const std::string& bundle, const std::string& event) {
    Answer a;
    a.given = call_cap_(kLicense, {{"bundle", bundle}, {"event", event}}, a.detail, [&](const xi_pack_v1& pk, xi_pack_handle r) {
        int32_t ok = 0;
        if (!pk.get_bool(r, "ok", &ok)) { a.detail = std::string(kLicense) + " gave no `ok`"; return; }
        a.ok = ok != 0;
        a.detail = str_(pk, r, "detail");
        (void)pk.get_i64(r, "check_again_s", &a.again_s);
        a.again_s = std::clamp<int64_t>(a.again_s, 0, 31 * 86400);
    });
    if (a.given && a.detail == std::string(kLicense) + " gave no `ok`") a.given = false;
    return a;
}

bool project_open_() { return !g_eng.project_folder.empty(); }
const char* license_reason_() { return g_license.last.given ? "license_refused" : "license_no_answer"; }

void license_health_() {
    const bool bad = license_hold_();
    xi::health().note_component(kKindHost, "license", bad ? xi::CompHealth::Failed : g_license.trouble.empty() ? xi::CompHealth::Ok : xi::CompHealth::Degraded,
                                bad ? license_reason_() : g_license.trouble.empty() ? "" : "license_no_answer");
}

// Put `a` into effect. Runs in flight end first; no command is under way (control thread), so
// no commit is. Throws when an inspection is stuck: nothing is queued any more then either.
void license_apply_(xi::ws::Server& srv, Answer a) {
    const bool refuse = !a.given || !a.ok, was = license_hold_(), up = dispatch_is_up_();
    const bool had_trouble = !g_license.trouble.empty();
    g_license.trouble.clear();
    const bool news = refuse != was || a.detail != g_license.last.detail;
    g_license.last = std::move(a);
    if (news) g_license.since_ms = xi::wall_ms();
    if (refuse != was) {
        license_hold_set_(refuse);
        license_health_();
        const std::string text = refuse ? "licence refused, dispatch is held: " + g_license.last.detail : std::string("licence accepted");
        std::fprintf(stderr, "[xinsp2] %s\n", text.c_str());
        if (refuse) emit_error_log(srv, text);
        { auto guard = quiesce_dispatch_for_lifecycle_op_("license", &srv); }   // its end brings dispatch up, or down
        if (refuse && up) dispatch_held_(license_reason_());
    } else if (had_trouble) license_health_();
}

void license_reset_() {
    const bool had = g_license.asked;
    license_hold_set_(false);
    ++g_session;
    g_license = {};
    if (had) xi::health().note_component(kKindHost, "license", xi::CompHealth::Ok, "");
}

// Once, now: a project was opened in production mode, or production mode begins.
void license_begin_(xi::ws::Server& srv) {
    license_reset_();
    if (!g_production || !project_open_()) return;
    const auto* cap = static_cast<const xi_cap_v1*>(xi::ImagePool::cap_iface_slot().load(std::memory_order_acquire));
    if (!(g_bundle && g_bundle->license) && !(cap && cap->available(kLicense))) return;
    g_license.asked = true;
    auto a = ask_license_(g_bundle ? g_bundle->id : std::string(), "open");
    const auto again = a.given ? a.again_s : kRetryS;
    license_apply_(srv, std::move(a));
    g_license.next_ms = again ? xi::mono_ms() + again * 1000 : 0;
}

xi::Json strings_(const std::vector<std::string>& v) {
    auto a = xi::Json::array();
    for (auto& s : v) a.push(s);
    return a;
}

std::string mode_json_() {
    auto j = xi::Json::object();
    const bool prod = g_production;
    j.set("mode", prod ? "production" : "dev");
    j.set("locked", (bool)g_bundle);
    if (g_bundle) {
        std::vector<std::string> errors = g_bundle_errors;
        errors.insert(errors.end(), g_open_errors.begin(), g_open_errors.end());
        auto b = xi::Json::object();
        b.set("id", g_bundle->id).set("name", g_bundle->name).set("created", g_bundle->created).set("ok", errors.empty());
        b.set("errors", strings_(errors)).set("tuned", strings_(g_tuned));
        j.set("bundle", b);
    } else j.set_null("bundle");
    if (g_license.asked) {
        auto l = xi::Json::object();
        l.set("state", license_hold_() ? (g_license.last.given ? "refused" : "no_answer") : "ok");
        l.set("detail", g_license.last.detail).set("trouble", g_license.trouble).set("since_ms", g_license.since_ms);
        j.set("license", l);
    } else j.set_null("license");
    auto r = xi::Json::object();
    if (prod) for (auto& x : kRefused) if (!(g_bundle && std::string_view(x.cmd) == "discard_working_copy")) r.set(x.cmd, x.instead);
    j.set("refused", r);
    return j.dump();
}

void set_production_(bool on) {
    g_production = on;
    g_eng.plugin_mgr().set_prebuilt_only(on);
}

} // namespace

bool production_mode_() { return g_production.load(); }
bool bundle_start_(const fs::path& exe_dir) {
    std::string err;
    g_bundle = xi::deploy::read(exe_dir.parent_path(), err);
    if (!g_bundle && err.empty()) return false;
    if (!g_bundle) {   // it is one, but nobody can say what belongs to it
        auto m = std::make_shared<xi::deploy::Manifest>();
        m->root = exe_dir.parent_path();
        g_bundle = m;
        g_bundle_errors = {err};
    } else {
        const auto t0 = xi::mono_ms();
        auto c = xi::deploy::check(*g_bundle, xi::deploy::Part::Program);
        g_bundle_errors = std::move(c.errors);
        std::fprintf(stderr, "[xinsp2] bundle '%s' %s: %zu files checked in %lld ms\n", g_bundle->name.c_str(),
                     g_bundle->id.substr(0, 12).c_str(), g_bundle->files.size(), (long long)(xi::mono_ms() - t0));
        std::unordered_map<std::string, xi::assets::Store::Encoded> enc;
        for (auto& [p, e] : g_bundle->encoded) enc[e.file_sha] = {e.sha256, e.encoding};
        xi::assets::store().set_encoded(std::move(enc), &decode_);
        g_eng.plugin_mgr().set_release(g_bundle->id);
    }
    if (!g_bundle_errors.empty()) {
        const auto what = "this bundle is not what was exported: " + list_(g_bundle_errors);
        std::fprintf(stderr, "[xinsp2] ERROR: %s\n[xinsp2] ERROR: no plugin is loaded and no project opens\n", what.c_str());
        push_recent_error("bundle", what);
        xi::health().note_component(kKindHost, "bundle", xi::CompHealth::Failed, "bundle_mismatch");
    }
    return true;
}
bool bundle_usable_() { return g_bundle && g_bundle_errors.empty(); }
fs::path bundle_plugins_() { return g_bundle->root / "plugins"; }

void mode_start_(bool production) {
    set_production_(production || g_bundle);
    if (g_production) std::fprintf(stderr, "[xinsp2] production mode: prebuilt plugin and script DLLs only\n");
}

const char* mode_name_() { return g_production ? "production" : "dev"; }

bool mode_refuses_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd& cmd) {
    if (!g_production) return false;
    const auto instead = refusal_(cmd);
    if (instead.empty()) return false;
    send_rsp_err(srv, id, "mode_refused: '" + cmd.name + "' is not available in production mode; " + instead,
                 xi::Json::object().set("code", "mode_refused").set("mode", "production").set("command", cmd.name)
                     .set("instead", instead).dump());
    return true;
}

bool bundle_may_open_(const std::string& folder, bool working_copy, std::string& err) {
    if (!g_bundle) return true;
    g_open_errors.clear();
    g_tuned.clear();
    if (g_bundle_errors.empty()) {
        // Once per open, also after a close: the folder may have been worked on since the start.
        // What is checked is what will be loaded, so an interrupted commit is finished first
        // (its snapshot is what counts, the project's files may be torn).
        const fs::path dir(folder), scratch = dir / xi::wc::kWorkingCopyDir;
        std::error_code ec;
        working_copy = working_copy && fs::exists(scratch / "project.json", ec);
        g_open_errors = strange_commit_(dir);
        const bool whole = g_open_errors.empty() && xi::wc::finish_commit(dir);
        if (whole) {
            auto c = xi::deploy::check(*g_bundle, xi::deploy::Part::Project);
            g_open_errors = std::move(c.errors);
            g_tuned = std::move(c.tuned);
        } else if (g_open_errors.empty() && !working_copy) {
            err = xi::wc::kCannotFinish;
            return false;
        }
        if (working_copy)
            for (auto& f : strange_in_(scratch, dir, "in the working copy: ")) g_open_errors.push_back(f);
    }
    const auto& bad = g_bundle_errors.empty() ? g_open_errors : g_bundle_errors;
    xi::health().note_component(kKindHost, "bundle", bad.empty() ? xi::CompHealth::Ok : xi::CompHealth::Failed, bad.empty() ? "" : "bundle_mismatch");
    if (bad.empty()) return true;
    err = "bundle_mismatch: this bundle is not what was exported: " + list_(bad) + ". Copy the bundle again, or export a new one";
    std::fprintf(stderr, "[xinsp2] ERROR: %s\n", err.c_str());
    return false;
}

void mode_project_opened_(xi::ws::Server& srv) {
    if (g_bundle) {
        std::error_code ec;
        const auto mark = g_bundle->root / xi::deploy::kOpened;
        if (!fs::exists(mark, ec)) xi::atomic_write(mark, "{\"first_open_ms\":" + std::to_string(xi::wall_ms()) + "}\n");
        if (!g_tuned.empty()) std::fprintf(stderr, "[xinsp2] bundle: tuned since the export: %s\n", list_(g_tuned).c_str());
    }
    license_begin_(srv);
}
void mode_project_closed_() { license_reset_(); }


std::string license_text_() { return std::string(license_reason_()) + ": " + g_license.last.detail; }

void license_poll_(xi::ws::Server& srv) {
    if (license_hold_() && dispatch_is_up_() && !config_fault_() && xi::mono_ms() >= g_license.down_ms) {
        g_license.down_ms = xi::mono_ms() + kRetryS * 1000;
        try { auto guard = quiesce_dispatch_for_lifecycle_op_("license", &srv); }
        catch (const std::exception& e) { emit_error_log(srv, std::string("licence: ") + e.what()); }
    }
    if (g_checking) {
        std::optional<Checked> got;
        { std::lock_guard lk(g_check_mu); got.swap(g_checked); }
        if (!got) return;
        g_checking = false;
        if (got->session != g_session) return;
        Answer* a = &got->answer;
        const auto again = a->given ? a->again_s : kRetryS;
        g_license.next_ms = again ? xi::mono_ms() + again * 1000 : 0;
        if (a->given) {
            try { license_apply_(srv, std::move(*a)); }
            catch (const std::exception& e) { emit_error_log(srv, std::string("licence: ") + e.what()); }
        } else if (!license_hold_()) {   // no answer is not a no: the line goes on, and health says so
            g_license.trouble = a->detail;
            license_health_();
        }
        return;
    }
    if (!g_license.asked || !g_license.next_ms || xi::mono_ms() < g_license.next_ms) return;
    const std::string bundle = g_bundle ? g_bundle->id : std::string();
    // A command that unloads plugins waits for it (g_eng.inflight). Refused now: next time.
    g_checking = g_eng.inflight.launch([bundle, session = g_session] {
        auto a = ask_license_(bundle, "timer");
        std::lock_guard lk(g_check_mu);
        g_checked = Checked{session, std::move(a)};
    });
}

void mode_health_components_(std::string& out, bool& first) {
    const auto add = [&](const char* name, xi::CompHealth h, const std::string& reason, const std::string& detail, int64_t since) {
        if (!first) out += ",";
        first = false;
        std::string extra = ",\"detail\":";
        xp::json_escape_into(extra, detail);
        xi::HealthRegistry::append_component(out, kKindHost, name, h, reason, since, extra);
    };
    if (g_bundle) {
        const auto& bad = g_bundle_errors.empty() ? g_open_errors : g_bundle_errors;
        add("bundle", bad.empty() ? xi::CompHealth::Ok : xi::CompHealth::Failed, bad.empty() ? "" : "bundle_mismatch", list_(bad), 0);
    }
    if (g_license.asked) {
        const bool hold = license_hold_();
        add("license", hold ? xi::CompHealth::Failed : g_license.trouble.empty() ? xi::CompHealth::Ok : xi::CompHealth::Degraded,
            hold ? license_reason_() : g_license.trouble.empty() ? "" : "license_no_answer",
            hold || g_license.trouble.empty() ? g_license.last.detail : g_license.trouble, g_license.since_ms);
    }
}

// get_mode {} -> {mode, locked, bundle, license, refused: {command: what to do instead}}
void cmd_get_mode_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) { send_rsp_ok(srv, id, mode_json_()); }

// set_mode {mode}. Nothing that runs changes; what may be done next does.
void cmd_set_mode_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    const auto want = xp::get_string_field(cmd->args_json, "mode").value_or("");
    if (want != "dev" && want != "production") return send_rsp_err(srv, id, "set_mode: mode must be \"dev\" or \"production\"");
    const bool on = want == "production";
    if (!on && g_bundle)
        return send_rsp_err(srv, id, "set_mode: this is an exported bundle, it has no dev mode; change the project on the dev machine",
                            "{\"code\":\"mode_refused\",\"mode\":\"production\",\"command\":\"set_mode\"}");
    if (on != g_production) {
        set_production_(on);
        const bool held = license_hold_();
        if (on) license_begin_(srv);
        else {
            license_reset_();
            if (held) { auto guard = quiesce_dispatch_for_lifecycle_op_("set_mode", &srv); }
        }
        const auto data = xi::Json::object().set("mode", want).set("principal", config_principal_(srv)).dump();
        journal_lifecycle_("mode_changed", data);
        xp::Event ev;
        ev.name = "mode_changed";
        ev.data_json = data;
        srv.send_text(ev.to_json());
        std::fprintf(stderr, "[xinsp2] %s mode\n", want.c_str());
    }
    send_rsp_ok(srv, id, mode_json_());
}
