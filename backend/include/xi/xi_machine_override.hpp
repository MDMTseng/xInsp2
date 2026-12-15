#pragma once
//
// xi_machine_override.hpp — per-machine base override of instance defs
// (production-ready-core.md §3.1, phase P4a).
//
//   <machine-dir>/overrides/<instance>.json
//     {"schema":"xi.machine-override/1", "instance":..., "plugin":...,
//      "patch":{...},   // RFC 7386 JSON merge patch over the project def
//      "base":{...},    // the project-layer def the patch was last written against
//      "by_project":{"<project folder>":{...}}}   // the machine_only keys, per project
//
// Effective def = merge_patch(project def, patch). The core computes it on load
// and on every def change; the plugin only ever sees the effective def. Keyed by
// instance name MACHINE-WIDE on purpose (a calibration outlives recipes); applied
// only when `plugin` matches the instance's plugin.
// Exception: the keys a plugin declares machine_only (they arm equipment) apply only in
// the project they were set in. Another project with an instance of that name does not get
// them; Override::ignored names them until somebody sets them there too. A rename moves
// the open project's entry only (Store::rename).
//
// Control plane only: nothing here runs per frame. All JSON goes through yyjson.
//
#include "xi_atomic_io.hpp"
#include "yyjson.h"

#include <algorithm>
#include <cctype>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <map>
#include <mutex>
#include <optional>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>

namespace xi::override_ {

// The identity of a project on this machine: its normalized folder ("" = none).
inline std::string project_id(const std::string& folder) {
    namespace fs = std::filesystem;
    if (folder.empty()) return {};
    std::error_code ec;
    const fs::path in(std::u8string(folder.begin(), folder.end()));
    auto p = fs::weakly_canonical(in, ec);
    if (ec) p = fs::absolute(in, ec);
    const auto u = p.lexically_normal().generic_u8string();
    std::string s(u.begin(), u.end());
    while (s.size() > 1 && s.back() == '/') s.pop_back();
#ifdef _WIN32
    std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return (char)std::tolower(c); });
#endif
    return s;
}

namespace detail {

inline std::string write(yyjson_mut_doc* doc, yyjson_mut_val* v) {
    size_t n = 0;
    char* s = yyjson_mut_val_write(v, 0, &n);
    (void)doc;
    if (!s) return {};
    std::string out(s, n);
    std::free(s);
    return out;
}

// Parse `json` into `doc` (null when it does not parse).
inline yyjson_mut_val* parse(yyjson_mut_doc* doc, const std::string& json) {
    yyjson_doc* in = yyjson_read(json.data(), json.size(), 0);
    if (!in) return nullptr;
    yyjson_mut_val* v = yyjson_val_mut_copy(doc, yyjson_doc_get_root(in));
    yyjson_doc_free(in);
    return v;
}

inline yyjson_mut_val* get(yyjson_mut_val* obj, const char* k, size_t n) {
    return yyjson_mut_is_obj(obj) ? yyjson_mut_obj_getn(obj, k, n) : nullptr;
}

inline void put(yyjson_mut_doc* doc, yyjson_mut_val* obj, const char* k, size_t n, yyjson_mut_val* v) {
    yyjson_mut_obj_remove_keyn(obj, k, n);
    yyjson_mut_obj_add(obj, yyjson_mut_strncpy(doc, k, n), v);
}

// An asset reference {"$asset":..,"sha256":..} (xi_assets.hpp) is one value: its name and
// its hash belong together, so the layers never mix two of them.
inline bool is_ref(yyjson_mut_val* v) { return yyjson_mut_is_obj(v) && yyjson_mut_obj_get(v, "$asset"); }
// An object whose keys the layers handle one by one.
inline bool is_tree(yyjson_mut_val* v) { return yyjson_mut_is_obj(v) && !is_ref(v); }

// RFC 7386 MergePatch(target, patch), but a reference in the patch replaces what is there.
// Returns a new value in `doc`.
inline yyjson_mut_val* merge(yyjson_mut_doc* doc, yyjson_mut_val* target, yyjson_mut_val* patch) {
    if (!is_tree(patch)) return yyjson_mut_val_mut_copy(doc, patch);
    yyjson_mut_val* out = yyjson_mut_is_obj(target) ? yyjson_mut_val_mut_copy(doc, target)
                                                    : yyjson_mut_obj(doc);
    size_t idx, max; yyjson_mut_val *k, *v;
    yyjson_mut_obj_foreach(patch, idx, max, k, v) {
        const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
        if (yyjson_mut_is_null(v)) { yyjson_mut_obj_remove_keyn(out, ks, kn); continue; }
        put(doc, out, ks, kn, merge(doc, get(out, ks, kn), v));
    }
    return out;
}

// Update `old_patch` so merge(project, result) yields `requested` on every key
// PRESENT in `requested` (absent keys keep their current override). A key whose
// requested value equals the project value leaves the patch; an explicit null
// deletes the key from the effective def.
inline yyjson_mut_val* diff(yyjson_mut_doc* doc, yyjson_mut_val* project, yyjson_mut_val* requested,
                            yyjson_mut_val* old_patch) {
    yyjson_mut_val* out = yyjson_mut_is_obj(old_patch) ? yyjson_mut_val_mut_copy(doc, old_patch)
                                                       : yyjson_mut_obj(doc);
    size_t idx, max; yyjson_mut_val *k, *r;
    yyjson_mut_obj_foreach(requested, idx, max, k, r) {
        const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
        yyjson_mut_val* p = get(project, ks, kn);
        if (yyjson_mut_is_null(r)) {
            if (p) put(doc, out, ks, kn, yyjson_mut_null(doc));
            else yyjson_mut_obj_remove_keyn(out, ks, kn);
        } else if (p && yyjson_mut_equals(p, r)) {
            yyjson_mut_obj_remove_keyn(out, ks, kn);
        } else if (p && is_tree(p) && is_tree(r)) {
            yyjson_mut_val* sub = diff(doc, p, r, get(out, ks, kn));
            if (yyjson_mut_obj_size(sub) == 0) yyjson_mut_obj_remove_keyn(out, ks, kn);
            else put(doc, out, ks, kn, sub);
        } else {
            put(doc, out, ks, kn, yyjson_mut_val_mut_copy(doc, r));
        }
    }
    return out;
}

// The project layer behind `effective`: every key the patch touches is restored
// from `project` (or dropped when the project layer does not have it); every
// other key is the plugin's current value.
inline yyjson_mut_val* unmerge(yyjson_mut_doc* doc, yyjson_mut_val* effective, yyjson_mut_val* patch,
                               yyjson_mut_val* project) {
    if (!yyjson_mut_is_obj(effective) || !yyjson_mut_is_obj(patch))
        return yyjson_mut_val_mut_copy(doc, effective);
    yyjson_mut_val* out = yyjson_mut_val_mut_copy(doc, effective);
    size_t idx, max; yyjson_mut_val *k, *pv;
    yyjson_mut_obj_foreach(patch, idx, max, k, pv) {
        const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
        yyjson_mut_val* e = get(out, ks, kn);
        yyjson_mut_val* p = get(project, ks, kn);
        if (is_tree(pv) && is_tree(e) && is_tree(p))
            put(doc, out, ks, kn, unmerge(doc, e, pv, p));
        else if (p) put(doc, out, ks, kn, yyjson_mut_val_mut_copy(doc, p));
        else yyjson_mut_obj_remove_keyn(out, ks, kn);
    }
    return out;
}

// The patch value `v` with merge(project value `p`, v) == `want`, or null when RFC
// 7386 cannot say it (a null inside an object means "delete").
inline yyjson_mut_val* exact(yyjson_mut_doc* doc, yyjson_mut_val* p, yyjson_mut_val* want) {
    if (yyjson_mut_is_null(want)) return nullptr;
    if (!is_tree(want)) return yyjson_mut_val_mut_copy(doc, want);
    yyjson_mut_val* out = yyjson_mut_obj(doc);
    size_t idx, max; yyjson_mut_val *k, *w;
    yyjson_mut_obj_foreach(want, idx, max, k, w) {
        const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
        yyjson_mut_val* pv = get(p, ks, kn);
        if (pv && yyjson_mut_equals(pv, w)) continue;
        yyjson_mut_val* v = exact(doc, pv, w);
        if (!v) return nullptr;
        put(doc, out, ks, kn, v);
    }
    if (yyjson_mut_is_obj(p)) {
        yyjson_mut_obj_foreach(p, idx, max, k, w) {
            const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
            if (!get(want, ks, kn)) put(doc, out, ks, kn, yyjson_mut_null(doc));
        }
    }
    return out;
}

// Split the effective def `want` over the two layers: the keys `patch` overrides
// get their value in `new_patch` and keep their `project` value in `new_project`;
// every other key goes to `new_project`. A value a patch cannot express goes to
// `new_project` and leaves the patch.
inline void split(yyjson_mut_doc* doc, yyjson_mut_val* want, yyjson_mut_val* patch, yyjson_mut_val* project,
                  yyjson_mut_val*& new_project, yyjson_mut_val*& new_patch) {
    new_project = yyjson_mut_val_mut_copy(doc, want);
    new_patch = yyjson_mut_obj(doc);
    size_t idx, max; yyjson_mut_val *k, *pv;
    yyjson_mut_obj_foreach(patch, idx, max, k, pv) {
        const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
        yyjson_mut_val* w = get(want, ks, kn);
        yyjson_mut_val* p = get(project, ks, kn);
        yyjson_mut_val* v = nullptr;
        if (!w) {
            if (!p) continue;
            v = yyjson_mut_null(doc);
        } else if (is_tree(pv) && is_tree(w) && is_tree(p)) {
            yyjson_mut_val* sub = nullptr;
            split(doc, w, pv, p, sub, v);
            put(doc, new_project, ks, kn, sub);
            if (yyjson_mut_obj_size(v)) put(doc, new_patch, ks, kn, v);
            continue;
        } else if (!(v = exact(doc, p, w))) {
            continue;
        }
        put(doc, new_patch, ks, kn, v);
        if (p) put(doc, new_project, ks, kn, yyjson_mut_val_mut_copy(doc, p));
        else yyjson_mut_obj_remove_keyn(new_project, ks, kn);
    }
}

// Key paths the patch overrides whose project value differs between `base` and
// `now` (a program update changed an overridden key).
inline void collisions(yyjson_mut_val* base, yyjson_mut_val* now, yyjson_mut_val* patch,
                       const std::string& prefix, std::vector<std::string>& out) {
    size_t idx, max; yyjson_mut_val *k, *pv;
    yyjson_mut_obj_foreach(patch, idx, max, k, pv) {
        const char* ks = yyjson_mut_get_str(k); size_t kn = yyjson_mut_get_len(k);
        std::string path = prefix.empty() ? std::string(ks, kn) : prefix + "." + std::string(ks, kn);
        yyjson_mut_val* b = get(base, ks, kn);
        yyjson_mut_val* n = get(now, ks, kn);
        if (is_tree(pv) && is_tree(b) && is_tree(n)) {
            collisions(b, n, pv, path, out);
        } else if ((b == nullptr) != (n == nullptr) || (b && !yyjson_mut_equals(b, n))) {
            out.push_back(path);
        }
    }
}

template <class F>
inline std::optional<std::string> with_doc(F&& f) {
    yyjson_mut_doc* doc = yyjson_mut_doc_new(nullptr);
    if (!doc) return std::nullopt;
    yyjson_mut_val* v = f(doc);
    std::optional<std::string> out;
    if (v) out = write(doc, v);
    yyjson_mut_doc_free(doc);
    return out;
}

} // namespace detail

// ---- pure JSON operations (string in, string out; nullopt = input did not parse)

inline std::optional<std::string> merge_patch(const std::string& target, const std::string& patch) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto t = detail::parse(d, target), p = detail::parse(d, patch);
        if (!t || !p) return nullptr;
        return detail::merge(d, t, p);
    });
}

inline std::optional<std::string> diff_patch(const std::string& project, const std::string& requested,
                                             const std::string& old_patch) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto p = detail::parse(d, project), r = detail::parse(d, requested), o = detail::parse(d, old_patch);
        if (!p || !r || !o || !yyjson_mut_is_obj(r)) return nullptr;
        return detail::diff(d, p, r, o);
    });
}

inline std::optional<std::string> unmerge(const std::string& effective, const std::string& patch,
                                          const std::string& project) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto e = detail::parse(d, effective), pt = detail::parse(d, patch), p = detail::parse(d, project);
        if (!e || !pt || !p) return nullptr;
        return detail::unmerge(d, e, pt, p);
    });
}

// The layers that give `effective` while the machine layer keeps the keys `patch`
// overrides: merge_patch(project, patch) of the result == `effective`.
struct Layers { std::string project, patch; };
inline std::optional<Layers> split_layers(const std::string& effective, const std::string& patch,
                                          const std::string& project) {
    Layers out;
    bool same = false;
    detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto e = detail::parse(d, effective), pt = detail::parse(d, patch), p = detail::parse(d, project);
        if (!yyjson_mut_is_obj(e) || !yyjson_mut_is_obj(pt) || !p) return nullptr;
        yyjson_mut_val *np = nullptr, *npt = nullptr;
        detail::split(d, e, pt, p, np, npt);
        out = {detail::write(d, np), detail::write(d, npt)};
        same = yyjson_mut_equals(detail::merge(d, np, npt), e);
        return nullptr;
    });
    if (!same) return std::nullopt;
    return out;
}

inline std::vector<std::string> collisions(const std::string& base, const std::string& now,
                                           const std::string& patch) {
    std::vector<std::string> out;
    yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
    if (!d) return out;
    auto b = detail::parse(d, base), n = detail::parse(d, now), p = detail::parse(d, patch);
    if (b && n && yyjson_mut_is_obj(p)) detail::collisions(b, n, p, "", out);
    yyjson_mut_doc_free(d);
    return out;
}

// Remove `keys` (top-level, or dotted paths into nested objects) from a patch.
inline std::optional<std::string> remove_keys(const std::string& patch, const std::vector<std::string>& keys) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto p = detail::parse(d, patch);
        if (!yyjson_mut_is_obj(p)) return nullptr;
        for (const auto& key : keys) {
            yyjson_mut_val* cur = p;
            std::vector<std::pair<yyjson_mut_val*, std::string>> chain;
            size_t at = 0;
            while (cur) {
                auto dot = key.find('.', at);
                std::string seg = key.substr(at, dot == std::string::npos ? std::string::npos : dot - at);
                chain.push_back({cur, seg});
                if (dot == std::string::npos) { yyjson_mut_obj_remove_keyn(cur, seg.data(), seg.size()); break; }
                cur = detail::get(cur, seg.data(), seg.size());
                if (!yyjson_mut_is_obj(cur)) break;
                at = dot + 1;
            }
            // Prune objects the removal emptied.
            for (size_t i = chain.size(); i-- > 1;) {
                auto* child = detail::get(chain[i - 1].first, chain[i - 1].second.data(), chain[i - 1].second.size());
                if (yyjson_mut_is_obj(child) && yyjson_mut_obj_size(child) == 0)
                    yyjson_mut_obj_remove_keyn(chain[i - 1].first, chain[i - 1].second.data(), chain[i - 1].second.size());
            }
        }
        return p;
    });
}

// `json` without its top-level `keys`, taken literally: a dot in a key is part of its name
// (machine_only keys; remove_keys() is for the dotted paths a client sends).
inline std::string without_keys(const std::string& json, const std::vector<std::string>& keys) {
    if (keys.empty()) return json;
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto p = detail::parse(d, json);
        if (!yyjson_mut_is_obj(p)) return nullptr;
        for (const auto& k : keys) yyjson_mut_obj_remove_keyn(p, k.data(), k.size());
        return p;
    }).value_or(json);
}

// The top-level `keys` of `json` that are present, as an object ("{}" = none).
inline std::string pick_keys(const std::string& json, const std::vector<std::string>& keys) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto p = detail::parse(d, json);
        auto out = yyjson_mut_obj(d);
        for (const auto& k : keys)
            if (auto v = detail::get(p, k.data(), k.size())) detail::put(d, out, k.data(), k.size(), yyjson_mut_val_mut_copy(d, v));
        return out;
    }).value_or("{}");
}

// `json` with exactly the `keys` `from` has: the machine_only part comes from there.
inline std::string with_keys_of(const std::string& json, const std::string& from, const std::vector<std::string>& keys) {
    if (keys.empty()) return json;
    return merge_patch(without_keys(json, keys), pick_keys(from, keys)).value_or(json);
}

// `json` with the top-level keys of `from` put in as they are (a null stays a null).
inline std::string overlay(const std::string& json, const std::string& from) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto p = detail::parse(d, json), f = detail::parse(d, from);
        if (!yyjson_mut_is_obj(p) || !yyjson_mut_is_obj(f)) return nullptr;
        size_t i, n; yyjson_mut_val *k, *v;
        yyjson_mut_obj_foreach(f, i, n, k, v)
            detail::put(d, p, yyjson_mut_get_str(k), yyjson_mut_get_len(k), yyjson_mut_val_mut_copy(d, v));
        return p;
    }).value_or(json);
}

inline std::vector<std::string> key_names(const std::string& json) {
    std::vector<std::string> out;
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    size_t i, n; yyjson_val *k, *v;
    if (d && yyjson_is_obj(yyjson_doc_get_root(d)))
        yyjson_obj_foreach(yyjson_doc_get_root(d), i, n, k, v) out.emplace_back(yyjson_get_str(k), yyjson_get_len(k));
    if (d) yyjson_doc_free(d);
    return out;
}

// The same value, whatever the order of the keys.
inline bool same_json(const std::string& a, const std::string& b) {
    yyjson_doc *x = yyjson_read(a.data(), a.size(), 0), *y = yyjson_read(b.data(), b.size(), 0);
    const bool same = x && y && yyjson_equals(yyjson_doc_get_root(x), yyjson_doc_get_root(y));
    yyjson_doc_free(x);
    yyjson_doc_free(y);
    return same;
}

inline bool is_empty_object(const std::string& json) {
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    bool e = d && yyjson_is_obj(yyjson_doc_get_root(d)) && yyjson_obj_size(yyjson_doc_get_root(d)) == 0;
    if (d) yyjson_doc_free(d);
    return e;
}

// ---- the on-disk store ---------------------------------------------------

struct Override {
    std::string plugin;
    std::string patch = "{}";   // RFC 7386 merge patch, as it applies in the open project
    std::string base = "{}";    // project-layer def last merged against
    std::map<std::string, std::string> by_project;   // project id -> its machine_only keys
    std::string unplaced = "{}";          // machine_only keys in the shared patch: no project set them
    std::vector<std::string> ignored;     // machine_only keys set elsewhere and not in this project
};

class Store {
public:
    // `dir` = <machine-dir>/overrides (created on first write).
    void set_dir(std::filesystem::path dir) { std::lock_guard lk(mu_); dir_ = std::move(dir); }
    bool enabled() const { std::lock_guard lk(mu_); return !dir_.empty(); }

    // The open project, and what its plugins declare machine_only.
    void set_project_folder(const std::string& folder) { std::lock_guard lk(mu_); project_id_ = override_::project_id(folder); }
    void set_machine_only(const std::string& plugin, const std::vector<std::string>& keys) {
        std::lock_guard lk(mu_);
        machine_only_[plugin] = keys;
    }

    // Instance names are already validated by the core (no separators / dots-only),
    // re-checked here so a bad name can never leave the overrides folder.
    static bool valid_name(const std::string& n) {
        if (n.empty() || n == "." || n == "..") return false;
        for (char c : n) if (c == '/' || c == '\\' || c == ':' || c == '\0') return false;
        return true;
    }

    std::optional<Override> get(const std::string& name, std::string* err = nullptr) const {
        std::lock_guard lk(mu_);
        return read_(name, err);
    }

    // Atomic write + read-back check. False (with `err`) when it did not land. An override
    // that holds nothing any more, for no project, is deleted.
    bool put(const std::string& name, const Override& o, std::string& err) {
        std::lock_guard lk(mu_);
        return put_(name, o, err);
    }
    bool put_(const std::string& name, const Override& o, std::string& err) {
        if (dir_.empty()) { err = "machine overrides unavailable"; return false; }
        if (!valid_name(name)) { err = "invalid instance name"; return false; }
        auto by_project = o.by_project;
        auto keys = machine_only_keys_(o.plugin);
        if (auto it = by_project.find(project_id_); it != by_project.end()) {
            const auto had = key_names(it->second);
            keys.insert(keys.end(), had.begin(), had.end());
        }
        if (!project_id_.empty()) by_project[project_id_] = pick_keys(o.patch, keys);
        for (auto it = by_project.begin(); it != by_project.end();)
            it = is_empty_object(it->second) ? by_project.erase(it) : std::next(it);
        const std::string shared = overlay(project_id_.empty() ? o.patch : without_keys(o.patch, keys), o.unplaced);
        if (by_project.empty() && is_empty_object(shared)) return remove_(name, err);
        std::string text;
        {
            yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
            auto root = yyjson_mut_obj(d);
            yyjson_mut_doc_set_root(d, root);
            yyjson_mut_obj_add_str(d, root, "schema", "xi.machine-override/1");
            yyjson_mut_obj_add_strncpy(d, root, "instance", name.data(), name.size());
            yyjson_mut_obj_add_strncpy(d, root, "plugin", o.plugin.data(), o.plugin.size());
            auto pv = detail::parse(d, shared), bv = detail::parse(d, o.base);
            if (!yyjson_mut_is_obj(pv) || !bv) { yyjson_mut_doc_free(d); err = "patch/base is not JSON"; return false; }
            yyjson_mut_obj_add_val(d, root, "patch", pv);
            yyjson_mut_obj_add_val(d, root, "base", bv);
            if (!by_project.empty()) {
                auto bp = yyjson_mut_obj(d);
                for (auto& [id, v] : by_project) detail::put(d, bp, id.data(), id.size(), detail::parse(d, v));
                yyjson_mut_obj_add_val(d, root, "by_project", bp);
            }
            size_t n = 0;
            char* s = yyjson_mut_write(d, YYJSON_WRITE_PRETTY, &n);
            yyjson_mut_doc_free(d);
            if (!s) { err = "serialize failed"; return false; }
            text.assign(s, n);
            std::free(s);
            text += "\n";
        }
        const auto path = path_(name);
        if (!xi::atomic_write(path, text)) { err = "write failed: " + u8_(path); return false; }
        std::string rerr;
        auto back = read_(name, &rerr);
        if (!back || back->plugin != o.plugin) { err = "read-back check failed: " + (rerr.empty() ? u8_(path) : rerr); return false; }
        return true;
    }

    bool remove(const std::string& name, std::string& err) {
        std::lock_guard lk(mu_);
        return remove_(name, err);
    }
    bool remove_(const std::string& name, std::string& err) {
        if (dir_.empty() || !valid_name(name)) return true;
        std::error_code ec;
        std::filesystem::remove(path_(name), ec);
        if (ec) { err = "remove failed: " + ec.message(); return false; }
        return true;
    }

    // The override follows the instance `from` (of `plugin`) of the open project to the name
    // `to`: what applies to it there is afterwards what applied before. False (with `err`) =
    // nothing changed. No override that applies = nothing to move.
    //
    // Only this project's machine_only entry moves; the other projects' stay under `from`,
    // where their instance still is. The shared keys are theirs as well: while an entry of
    // another project remains they stay AND go along, as a copy; else the file moves whole.
    //
    // A file `to` already has is another instance's. It is in the way unless it says the same
    // for this project (no entry of it, equal shared keys): a rename and back leaves that.
    bool rename(const std::string& from, const std::string& to, const std::string& plugin, std::string& err) {
        std::lock_guard lk(mu_);
        if (dir_.empty() || !valid_name(from) || !valid_name(to)) return true;
        std::string rerr;
        auto src = read_(from, &rerr);
        if (rerr.empty() && src && src->plugin != plugin) src.reset();   // not of this instance
        auto dst = rerr.empty() ? read_(to, &rerr) : std::nullopt;
        if (!rerr.empty()) { err = rerr; return false; }
        const auto mine = [&](const Override& o) {
            auto it = o.by_project.find(project_id_);
            return it == o.by_project.end() ? std::string("{}") : it->second;
        };
        const auto shared = [&](const Override& o) { return without_keys(o.patch, key_names(mine(o))); };
        const Override none{plugin};
        const Override& s = src ? *src : none;
        if (dst && (dst->plugin != plugin || !is_empty_object(mine(*dst)) || !same_json(shared(*dst), shared(s)) ||
                    !same_json(dst->unplaced, s.unplaced))) {
            err = "a machine override for '" + to + "' already exists; clear_override it or choose another name";
            return false;
        }
        if (!src) return true;
        // First the new file, then the old one: between the two steps both say the same.
        Override next = dst ? *dst : *src;
        if (!dst) next.by_project.clear();
        next.patch = src->patch;
        next.base = src->base;
        if (!put_(to, next, err)) return false;
        Override rest = *src;
        rest.by_project.erase(project_id_);
        rest.patch = shared(*src);
        if (rest.by_project.empty() ? remove_(from, err) : put_(from, rest, err)) return true;
        std::string undo;
        (void)(dst ? put_(to, *dst, undo) : remove_(to, undo));
        return false;
    }

    std::vector<std::string> names() const {
        std::lock_guard lk(mu_);
        std::vector<std::string> out;
        std::error_code ec;
        if (dir_.empty() || !std::filesystem::is_directory(dir_, ec)) return out;
        for (auto& e : std::filesystem::directory_iterator(dir_, ec)) {
            if (e.path().extension() != ".json") continue;
            auto s = e.path().stem().u8string();
            out.emplace_back(s.begin(), s.end());
        }
        return out;
    }

    // ---- project-layer memory (the project def behind each overridden instance) ----
    void clear_project() { std::lock_guard lk(mu_); project_.clear(); }
    void set_project(const std::string& name, std::string def) { std::lock_guard lk(mu_); project_[name] = std::move(def); }
    std::optional<std::string> project(const std::string& name) const {
        std::lock_guard lk(mu_);
        auto it = project_.find(name);
        if (it == project_.end()) return std::nullopt;
        return it->second;
    }
    void rename_project(const std::string& from, const std::string& to) {
        std::lock_guard lk(mu_);
        auto it = project_.find(from);
        if (it == project_.end()) return;
        project_[to] = std::move(it->second);
        project_.erase(from);
    }

    // The def to write into instance.json for `name`, whose plugin reports
    // `effective`: the machine-patched keys restored from the project layer.
    // `effective` unchanged when there is no applicable override.
    std::string project_layer(const std::string& name, const std::string& plugin, const std::string& effective) const {
        auto o = get(name);
        return o ? project_layer(name, plugin, effective, *o) : effective;
    }
    // The same with the override file already read.
    std::string project_layer(const std::string& name, const std::string& plugin, const std::string& effective,
                              const Override& o) const {
        if (o.plugin != plugin || is_empty_object(o.patch)) return effective;
        auto proj = project(name);
        auto out = unmerge(effective, o.patch, proj ? *proj : o.base);
        return out ? *out : effective;
    }

private:
    static std::string u8_(const std::filesystem::path& p) { auto s = p.u8string(); return std::string(s.begin(), s.end()); }
    std::vector<std::string> machine_only_keys_(const std::string& plugin) const {
        auto it = machine_only_.find(plugin);
        return it != machine_only_.end() ? it->second : std::vector<std::string>{};
    }
    std::filesystem::path path_(const std::string& name) const { return dir_ / std::filesystem::u8path(name + ".json"); }

    std::optional<Override> read_(const std::string& name, std::string* err) const {
        if (dir_.empty() || !valid_name(name)) return std::nullopt;
        const auto path = path_(name);
        std::error_code ec;
        if (!std::filesystem::exists(path, ec)) {
            if (ec && err) *err = "cannot read override file " + u8_(path) + ": " + ec.message();
            return std::nullopt;
        }
        std::ifstream f(path, std::ios::binary);
        std::stringstream ss; ss << f.rdbuf();
        const std::string text = ss.str();
        yyjson_doc* d = yyjson_read(text.data(), text.size(), 0);
        auto root = d ? yyjson_doc_get_root(d) : nullptr;
        auto plugin = yyjson_obj_get(root, "plugin");
        auto patch = yyjson_obj_get(root, "patch");
        auto base = yyjson_obj_get(root, "base");
        if (!yyjson_is_str(plugin) || !yyjson_is_obj(patch)) {
            if (d) yyjson_doc_free(d);
            if (err) *err = "unreadable override file " + u8_(path);
            return std::nullopt;
        }
        Override o;
        o.plugin = yyjson_get_str(plugin);
        auto w = [](yyjson_val* v) {
            size_t n = 0; char* s = yyjson_val_write(v, 0, &n);
            std::string r = s ? std::string(s, n) : std::string("{}");
            std::free(s); return r;
        };
        o.patch = w(patch);
        o.base = base ? w(base) : std::string("{}");
        size_t i, n; yyjson_val *k, *v;
        if (auto bp = yyjson_obj_get(root, "by_project"); yyjson_is_obj(bp))
            yyjson_obj_foreach(bp, i, n, k, v)
                if (yyjson_is_obj(v)) o.by_project[std::string(yyjson_get_str(k), yyjson_get_len(k))] = w(v);
        yyjson_doc_free(d);
        const auto keys = machine_only_keys_(o.plugin);
        o.unplaced = pick_keys(o.patch, keys);
        o.patch = without_keys(o.patch, keys);
        std::vector<std::string> here, elsewhere = key_names(o.unplaced);
        for (auto& [id, part] : o.by_project) {
            const auto names = key_names(part);
            if (id == project_id_) { here = names; o.patch = overlay(o.patch, part); }
            else elsewhere.insert(elsewhere.end(), names.begin(), names.end());
        }
        for (auto& e : elsewhere)
            if (std::find(here.begin(), here.end(), e) == here.end() &&
                std::find(o.ignored.begin(), o.ignored.end(), e) == o.ignored.end()) o.ignored.push_back(e);
        return o;
    }

    mutable std::mutex mu_;
    std::filesystem::path dir_;
    std::unordered_map<std::string, std::string> project_;
    std::string project_id_;
    std::unordered_map<std::string, std::vector<std::string>> machine_only_;   // by plugin
};

} // namespace xi::override_
