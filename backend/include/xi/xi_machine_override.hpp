#pragma once
//
// xi_machine_override.hpp — per-machine base override of instance defs
// (production-ready-core.md §3.1, phase P4a).
//
//   <machine-dir>/overrides/<key>.json
//     {"schema":"xi.machine-override/1", "instance":..., "plugin":...,
//      "patch":{...},   // RFC 7386 JSON merge patch over the project def
//      "base":{...},    // the project-layer def the patch was last written against
//      "by_project":{"<project folder>":{...}}}   // the machine_only keys, per project
//
// Effective def = merge_patch(project def, patch). The core computes it on load
// and on every def change; the plugin only ever sees the effective def. Keyed by
// instance name MACHINE-WIDE on purpose (a calibration outlives recipes); applied
// only when `plugin` matches the instance's plugin.
// <key> is the name the instance was created with. A rename keeps it (instance.json
// `override_key`), so it never touches a file here: the key is saved, committed and
// discarded together with the instance it belongs to. See assign_keys().
// Exception: the keys a plugin declares machine_only (they arm equipment) apply only in
// the project they were set in. Another project with an instance of that name does not get
// them; Override::ignored names them until somebody sets them there too.
//
// Control plane only: nothing here runs per frame. All JSON goes through yyjson.
//
#include "xi_atomic_io.hpp"
#include "xi_sha256.hpp"
#include "yyjson.h"

#include <algorithm>
#include <cctype>
#include <cmath>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <random>
#include <set>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>

#ifdef _WIN32
#  include <process.h>
#else
#  include <unistd.h>
#endif

namespace xi::override_ {

// ---- sticky keys --------------------------------------------------------------------
// A def key that says "somebody decided this" (an operator switched an output off). The plugin
// names them in plugin.json `manifest.sticky` and reports a string: sticky_mark() = decided (or
// nobody knows any more), "" = taken back. Any other text, or no such key, says nothing about
// that. The host keeps a mark, also across a restart (Store::put_marks), and puts it in the
// first def of each new object of the instance. State, never configuration: no project and no
// override file holds it. What a key means is the plugin's business; doubt is always a mark.
inline std::string sticky_mark() {
#ifdef _WIN32
    return std::to_string(_getpid());
#else
    return std::to_string(getpid());
#endif
}

// File names: the same key on Windows whatever the case, so everywhere.
inline std::string fold(std::string s) {
    for (char& c : s) if (c >= 'A' && c <= 'Z') c = char(c - 'A' + 'a');
    return s;
}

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

// `def` as a COMPLETE def for an object that runs `live`. To a plugin a top-level key that is
// not there means "keep what you have", so a key that somebody removed has to be sent: with
// the plugin's default (`defaults`: what a new object reports), or null when it reports none.
// Then the object that runs and the one made from the files at the next open agree.
inline std::string complete(const std::string& def, const std::string& live, const std::string& defaults,
                            const std::vector<std::string>& sticky) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto p = detail::parse(d, def), l = detail::parse(d, live), f = detail::parse(d, defaults);
        if (!yyjson_mut_is_obj(p) || !yyjson_mut_is_obj(l)) return nullptr;
        size_t i, n; yyjson_mut_val *k, *v;
        yyjson_mut_obj_foreach(l, i, n, k, v) {
            const std::string name(yyjson_mut_get_str(k), yyjson_mut_get_len(k));
            if (detail::get(p, name.data(), name.size()) || std::find(sticky.begin(), sticky.end(), name) != sticky.end()) continue;
            auto was = detail::get(f, name.data(), name.size());
            detail::put(d, p, name.data(), name.size(), was ? yyjson_mut_val_mut_copy(d, was) : yyjson_mut_null(d));
        }
        return p;
    }).value_or(def);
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

// What a plugin reports against what it was given: 0 all there, 1 something is not reported,
// 2 something has another value.
inline int diff_vals(yyjson_val* want, yyjson_val* have) {
    if (yyjson_is_num(want) && yyjson_is_num(have)) {
        const double a = yyjson_get_num(want), b = yyjson_get_num(have);   // float32 fields round
        return std::fabs(a - b) <= 1e-6 * (std::max)({1.0, std::fabs(a), std::fabs(b)}) ? 0 : 2;
    }
    if (yyjson_get_type(want) != yyjson_get_type(have)) return 2;
    size_t i, n;
    yyjson_val *k, *v;
    int r = 0;
    if (yyjson_is_obj(want)) {
        yyjson_obj_foreach(want, i, n, k, v) {
            yyjson_val* h = yyjson_obj_getn(have, yyjson_get_str(k), yyjson_get_len(k));
            r = (std::max)(r, h ? diff_vals(v, h) : yyjson_is_null(v) ? 0 : 1);   // null: "the default" (complete_def_)
        }
        return r;
    }
    if (yyjson_is_arr(want)) {
        if (yyjson_arr_size(want) != yyjson_arr_size(have)) return 2;
        yyjson_arr_foreach(want, i, n, v) r = (std::max)(r, diff_vals(v, yyjson_arr_get(have, i)));
        return r;
    }
    return yyjson_equals(want, have) ? 0 : 2;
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

inline bool is_empty_object(const std::string& json) {
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    bool e = d && yyjson_is_obj(yyjson_doc_get_root(d)) && yyjson_obj_size(yyjson_doc_get_root(d)) == 0;
    if (d) yyjson_doc_free(d);
    return e;
}

// What `def` says for a sticky key, or nothing.
inline std::optional<std::string> sticky_value(const std::string& def, const std::string& key) {
    yyjson_doc* d = yyjson_read(def.data(), def.size(), 0);
    yyjson_val* s = yyjson_obj_getn(d ? yyjson_doc_get_root(d) : nullptr, key.data(), key.size());
    auto out = yyjson_is_str(s) ? std::optional(std::string(yyjson_get_str(s), yyjson_get_len(s))) : std::nullopt;
    if (d) yyjson_doc_free(d);
    return out;
}
inline bool is_marked(const std::string& def, const std::vector<std::string>& sticky) {
    return std::any_of(sticky.begin(), sticky.end(), [&](auto& k) { return sticky_value(def, k) == sticky_mark(); });
}
inline std::string with_sticky(const std::string& def, const std::string& key, const std::string& value) {
    return detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
        auto o = detail::parse(d, def);
        if (yyjson_mut_is_obj(o)) detail::put(d, o, key.data(), key.size(), yyjson_mut_strncpy(d, value.data(), value.size()));
        return o;
    }).value_or(def);
}
// The def that has nothing but a mark for each sticky key.
inline std::string all_marked(const std::vector<std::string>& sticky) {
    std::string def = "{}";
    for (auto& k : sticky) def = with_sticky(def, k, sticky_mark());
    return def;
}

// Does `have`, what the plugin reports, show that it took `want`? A key that still has the
// plugin's default (`defaults`) although another value was asked for says no: what a new object
// reports proves nothing. Any other value is the plugin's way of writing what it got. `told`:
// the plugin said that it took the def, so a key that it does not report is no sign against it.
// `not_config`: sticky and runtime keys (a counter in the def). They say nothing either way.
inline bool shows(const std::string& want, const std::string& have, const std::string& defaults,
                  const std::vector<std::string>& not_config, bool told) {
    if (is_empty_object(have)) return is_empty_object(defaults);   // a plugin that never reports: nobody can say
    const auto doc = [](const std::string& t) { return std::unique_ptr<yyjson_doc, void (*)(yyjson_doc*)>(yyjson_read(t.data(), t.size(), 0), yyjson_doc_free); };
    const auto w = doc(want), h = doc(have), d = doc(defaults);
    if (!w || !h || !yyjson_is_obj(yyjson_doc_get_root(h.get()))) return false;
    bool seen = told, asked = false;
    size_t i, n; yyjson_val *k, *v;
    yyjson_obj_foreach(yyjson_doc_get_root(w.get()), i, n, k, v) {
        const std::string name(yyjson_get_str(k), yyjson_get_len(k));
        if (yyjson_is_null(v) || std::find(not_config.begin(), not_config.end(), name) != not_config.end()) continue;
        asked = true;
        auto now = yyjson_obj_getn(yyjson_doc_get_root(h.get()), name.data(), name.size());
        auto was = yyjson_obj_getn(d ? yyjson_doc_get_root(d.get()) : nullptr, name.data(), name.size());
        if (!now) continue;
        if (diff_vals(v, now) > 1 && was && yyjson_equals(now, was)) return false;
        seen = true;
    }
    return seen || !asked;
}

// ---- whose override is whose ----------------------------------------------

// A key for a new instance `name`: its name, unless another instance (one renamed away
// from that name) has it. `~` is in no instance name, so nothing else can want that key.
inline std::string new_key(const std::string& name, const std::string& project, const std::map<std::string, std::string>& owner) {
    if (!owner.count(fold(name))) return name;
    uint32_t h = 2166136261u;
    for (unsigned char c : project) h = (h ^ c) * 16777619u;
    char hex[12];
    std::snprintf(hex, sizeof hex, "~%08x", h);
    std::string key = name + hex;
    for (int n = 2; owner.count(fold(key)); ++n) key = name + hex + "." + std::to_string(n);
    return key;
}

// The keys of a project's instances. `said`: name -> `override_key` of its instance.json
// ("" = none: its name). No two get the same. One that was said (by a rename) goes first;
// `lost` gets the names whose key another one has: files copied by hand.
inline std::map<std::string, std::string> assign_keys(const std::map<std::string, std::string>& said,
                                                      const std::string& project, std::vector<std::string>& lost) {
    std::map<std::string, std::string> out, owner;
    for (const bool was_said : {true, false})
        for (auto& [name, key] : said) {
            if (key.empty() == was_said) continue;
            const std::string& want = key.empty() ? name : key;
            if (owner.emplace(fold(want), name).second) out[name] = want;
            else lost.push_back(name);
        }
    for (auto& name : lost) {
        // Never its plain name, also if that is free: it is not the one that override was for.
        auto taken = owner;
        taken.emplace(fold(name), "");
        owner[fold(out[name] = new_key(name, project, taken))] = name;
    }
    return out;
}

// ---- the on-disk store ---------------------------------------------------

// A rollback moves both layers. The machine layer is in the override file at once, the project
// layer in the project on disk with the next save, and in a working copy that is not the project
// yet: until a commit a discard goes back. So the two say who belongs together: instance.json has
// the id of its machine layer, and the override file keeps the others while one of them may come
// back (Store::settle).
struct Layer {
    std::string id;        // "" = from before the first rollback
    std::string patch;     // without the machine_only keys: those are not rolled back
    std::string project;   // the project layer it was made with
};
struct KeptLayers {
    std::string now;            // of the patch of the override
    std::vector<Layer> others;  // the oldest first
};

struct Override {
    std::string plugin;
    std::string patch = "{}";   // RFC 7386 merge patch, as it applies in the open project
    std::string base = "{}";    // project-layer def last merged against
    std::map<std::string, std::string> by_project;   // project id -> its machine_only keys
    std::string unplaced = "{}";          // machine_only keys in the shared patch: no project set them
    std::vector<std::string> ignored;     // machine_only keys set elsewhere and not in this project
    std::map<std::string, KeptLayers> layers;   // project id -> a rollback that it does not have on disk for good
};

class Store {
public:
    // `dir` = <machine-dir>/overrides (created on first write).
    void set_dir(std::filesystem::path dir) { std::lock_guard lk(mu_); dir_ = std::move(dir); rolled_.reset(); }
    bool enabled() const { std::lock_guard lk(mu_); return !dir_.empty(); }

    // The override file of each instance that does not have the one of its own name.
    void set_keys(std::unordered_map<std::string, std::string> keys) { std::lock_guard lk(mu_); keys_ = std::move(keys); }
    std::string key(const std::string& name) const { std::lock_guard lk(mu_); return key_(name); }

    // The open project, and what its plugins declare machine_only. `release`: the id of the
    // exported bundle it is in. Another one in the same folder is another project here: what
    // was armed for the old program does not arm the new one.
    void set_project_folder(const std::string& folder, const std::string& release = {}) {
        std::lock_guard lk(mu_);
        project_id_ = override_::project_id(folder) + (release.empty() ? "" : "#" + release);
        rolled_.reset();
    }
    // `sticky`: those of them that are no configuration.
    void set_machine_only(const std::string& plugin, const std::vector<std::string>& keys, const std::vector<std::string>& sticky = {}) {
        std::lock_guard lk(mu_);
        machine_only_[plugin] = keys;
        sticky_[plugin] = sticky;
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
        const auto keys = kept_apart_(o);
        const std::string patch = without_keys(o.patch, of_(sticky_, o.plugin));
        if (!project_id_.empty()) by_project[project_id_] = pick_keys(patch, keys);
        for (auto it = by_project.begin(); it != by_project.end();)
            it = is_empty_object(it->second) ? by_project.erase(it) : std::next(it);
        const std::string shared = overlay(project_id_.empty() ? patch : without_keys(patch, keys), o.unplaced);
        if (by_project.empty() && o.layers.empty() && is_empty_object(shared)) return remove_(name, err);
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
            if (!o.layers.empty()) {
                auto all = yyjson_mut_obj(d);
                for (auto& [id, l] : o.layers) {
                    auto v = yyjson_mut_obj(d), others = yyjson_mut_arr(d);
                    yyjson_mut_obj_add_strncpy(d, v, "now", l.now.data(), l.now.size());
                    for (auto& b : l.others) {
                        auto e = yyjson_mut_arr_add_obj(d, others);
                        yyjson_mut_obj_add_strncpy(d, e, "id", b.id.data(), b.id.size());
                        yyjson_mut_obj_add_val(d, e, "patch", detail::parse(d, b.patch));
                        yyjson_mut_obj_add_val(d, e, "project", detail::parse(d, b.project));
                    }
                    yyjson_mut_obj_add_val(d, v, "others", others);
                    detail::put(d, all, id.data(), id.size(), v);
                }
                yyjson_mut_obj_add_val(d, root, "layers", all);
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
        const auto before = bytes_(path);
        if (!xi::atomic_write(path, text)) { err = "write failed: " + u8_(path); return false; }
        if (bytes_(path) == text) {
            if (rolled_) { if (o.layers.count(project_id_)) rolled_->insert(key_(name)); else rolled_->erase(key_(name)); }
            return true;
        }
        // Not what was written, or not readable: the caller goes on as if nothing had been.
        err = "read-back check failed: " + u8_(path);
        std::error_code ec;
        if (before ? !xi::atomic_write(path, *before) : (std::filesystem::remove(path, ec), (bool)ec))
            err += " (and the file before it could not be restored)";
        return false;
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
        if (rolled_) rolled_->erase(key_(name));
        return true;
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

    // ---- sticky marks across a restart ------------------------------------------------
    // <machine-dir>/switched_off/<sha256 of project + key>.json is there = the instance has
    // marks; what it says only tells which. One that cannot be read marks every sticky key.
    struct Marks { std::string plugin; std::vector<std::string> keys; bool known = false; };
    std::optional<Marks> marks(const std::string& project, const std::string& key) const {
        std::lock_guard lk(mu_);
        const auto p = marks_path_(project, key);
        std::error_code ec;
        if (p.empty() || (!std::filesystem::exists(p, ec) && !ec)) return std::nullopt;
        Marks m;
        const std::string text = bytes_(p).value_or("");
        yyjson_doc* d = yyjson_read(text.data(), text.size(), 0);
        auto root = d ? yyjson_doc_get_root(d) : nullptr;
        auto plugin = yyjson_obj_get(root, "plugin");
        auto keys = yyjson_obj_get(root, "keys");
        if (yyjson_is_str(plugin) && yyjson_is_arr(keys)) {
            m.plugin = yyjson_get_str(plugin);
            m.known = true;
            size_t i, n; yyjson_val* k;
            yyjson_arr_foreach(keys, i, n, k) if (yyjson_is_str(k)) m.keys.emplace_back(yyjson_get_str(k));
        } else std::fprintf(stderr, "[xinsp2] WARNING: %s cannot be read: '%s' counts as switched off\n", u8_(p).c_str(), key.c_str());
        if (d) yyjson_doc_free(d);
        return m;
    }
    // Durable when it returns true. No keys: the file goes.
    bool put_marks(const std::string& project, const std::string& key, const Marks& m, std::string& err) {
        std::lock_guard lk(mu_);
        const auto p = marks_path_(project, key);
        if (p.empty()) return true;   // no machine folder: this process only
        std::error_code ec;
        if (m.keys.empty()) {
            std::filesystem::remove(p, ec);
            if (ec) err = "cannot remove " + u8_(p) + ": " + ec.message();
            return !ec;
        }
        auto text = detail::with_doc([&](yyjson_mut_doc* d) -> yyjson_mut_val* {
            auto root = yyjson_mut_obj(d), keys = yyjson_mut_arr(d);
            yyjson_mut_obj_add_str(d, root, "schema", "xi.sticky/1");
            yyjson_mut_obj_add_strncpy(d, root, "project", project.data(), project.size());
            yyjson_mut_obj_add_strncpy(d, root, "instance", key.data(), key.size());
            yyjson_mut_obj_add_strncpy(d, root, "plugin", m.plugin.data(), m.plugin.size());
            for (auto& k : m.keys) yyjson_mut_arr_add_strncpy(d, keys, k.data(), k.size());
            yyjson_mut_obj_add_val(d, root, "keys", keys);
            return root;
        });
        if (text && xi::atomic_write(p, *text + "\n") && bytes_(p) == *text + "\n") return true;
        err = "cannot write " + u8_(p);
        return false;
    }

    // ---- which machine layer belongs to the project on disk ---------------------------
    // `next` is the override after a rollback, `now` the one before it, made with the project
    // layer `project`; its layer has the id `id` when none is on record.
    void note_rollback(Override& next, const Override& now, const std::string& project, const std::string& id) const {
        std::lock_guard lk(mu_);
        auto& l = next.layers.try_emplace(project_id_, KeptLayers{id, {}}).first->second;
        std::erase_if(l.others, [&](auto& b) { return b.id == l.now; });
        l.others.push_back({l.now, without_keys(now.patch, machine_only_keys_(now.plugin)), project});
        std::random_device rd;
        char buf[24];
        std::snprintf(buf, sizeof buf, "%08x%08x", (unsigned)rd(), (unsigned)rd());
        l.now = buf;
    }
    // The id of the layer that `name` runs with; nullopt: no rollback is on record.
    std::optional<std::string> layer_of(const std::string& name) const {
        std::lock_guard lk(mu_);
        if (!rolled_locked_().count(key_(name))) return std::nullopt;
        const auto o = read_(name, nullptr);
        const auto l = o ? o->layers.find(project_id_) : decltype(o->layers.find(project_id_)){};
        return o && l != o->layers.end() ? std::optional(l->second.now) : std::nullopt;
    }
    // An open found the layer id `id` in instance.json: that machine layer applies from now on.
    // An id nobody knows: the oldest, the one from before the rollbacks. False: not written.
    bool project_opened(const std::string& name, const std::string& id, std::string& err) {
        std::lock_guard lk(mu_);
        if (!rolled_locked_().count(key_(name))) return true;
        auto o = read_(name, nullptr);
        const auto it = o ? o->layers.find(project_id_) : decltype(o->layers.find(project_id_)){};
        if (!o || it == o->layers.end() || it->second.now == id || it->second.others.empty()) return true;
        auto& l = it->second;
        auto to = std::find_if(l.others.begin(), l.others.end(), [&](auto& b) { return b.id == id; });
        if (to == l.others.end()) to = l.others.begin();
        const auto keys = kept_apart_(*o);
        // The one that goes may be in the working copy: it is exchanged, not dropped.
        Layer b{l.now, without_keys(o->patch, keys), o->base};
        std::swap(b, *to);
        o->patch = overlay(b.patch, pick_keys(o->patch, keys));
        o->base = b.project;
        l.now = b.id;
        return put_(name, *o, err);
    }
    // THE place where a record goes: `on_disk` has the layer ids that instance.json files of this
    // project have, by override file, its working copy included. Nothing else than the present
    // layer there (also: no such instance any more): nothing can come back.
    bool has_layers() const { std::lock_guard lk(mu_); return !rolled_locked_().empty(); }
    void settle(const std::map<std::string, std::set<std::string>>& on_disk) {
        std::lock_guard lk(mu_);
        const auto all = rolled_locked_();
        const auto names = std::exchange(keys_, {});   // here they are files, not instances
        for (const auto& key : all) {
            auto o = read_(key, nullptr);
            if (!o || !o->layers.count(project_id_)) continue;
            auto& l = o->layers[project_id_];
            const auto it = on_disk.find(fold(key));
            const auto there = it == on_disk.end() ? std::set<std::string>{} : it->second;
            const size_t had = l.others.size();
            if (std::all_of(there.begin(), there.end(), [&](auto& i) { return i == l.now; })) o->layers.erase(project_id_);
            else {
                for (size_t i = l.others.size(); i-- > 1;) if (!there.count(l.others[i].id)) l.others.erase(l.others.begin() + i);
                if (l.others.size() == had) continue;
            }
            if (std::string err; !put_(key, *o, err))
                std::fprintf(stderr, "[xinsp2] WARNING: machine override '%s': %s\n", key.c_str(), err.c_str());   // the next one does it
        }
        keys_ = names;
    }

    // ---- project-layer memory (the project def behind each overridden instance) ----
    void clear_project() { std::lock_guard lk(mu_); project_.clear(); }
    void set_project(const std::string& name, std::string def) { std::lock_guard lk(mu_); project_[key_(name)] = std::move(def); }
    std::optional<std::string> project(const std::string& name) const {
        std::lock_guard lk(mu_);
        auto it = project_.find(key_(name));
        if (it == project_.end()) return std::nullopt;
        return it->second;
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
    std::filesystem::path marks_path_(const std::string& project, const std::string& key) const {
        const std::string id = project + "\n" + fold(key);
        return dir_.empty() ? dir_ : dir_.parent_path() / "switched_off" / (sha256::sha256_bytes(id.data(), id.size()) + ".json");
    }
    static std::string u8_(const std::filesystem::path& p) { auto s = p.u8string(); return std::string(s.begin(), s.end()); }
    using KeysOf = std::unordered_map<std::string, std::vector<std::string>>;   // by plugin
    static std::vector<std::string> of_(const KeysOf& m, const std::string& plugin) {
        auto it = m.find(plugin);
        return it != m.end() ? it->second : std::vector<std::string>{};
    }
    std::vector<std::string> machine_only_keys_(const std::string& plugin) const { return of_(machine_only_, plugin); }
    // The machine_only keys of an override, also when its plugin is not loaded (yet).
    std::vector<std::string> kept_apart_(const Override& o) const {
        auto keys = machine_only_keys_(o.plugin);
        if (auto it = o.by_project.find(project_id_); it != o.by_project.end()) {
            const auto had = key_names(it->second);
            keys.insert(keys.end(), had.begin(), had.end());
        }
        return keys;
    }
    std::string key_(const std::string& name) const {
        auto it = keys_.find(name);
        return it == keys_.end() ? name : it->second;
    }
    std::filesystem::path path_(const std::string& name) const { return dir_ / std::filesystem::u8path(key_(name) + ".json"); }
    // The override files with a record for the open project.
    std::set<std::string>& rolled_locked_() const {
        if (rolled_) return *rolled_;
        rolled_.emplace();
        std::error_code ec;
        for (std::filesystem::directory_iterator it(dir_, ec), end; !dir_.empty() && !ec && it != end; it.increment(ec)) {
            if (it->path().extension() != ".json") continue;
            const std::string text = bytes_(it->path()).value_or("");
            if (text.find("\"layers\"") == std::string::npos) continue;
            yyjson_doc* d = yyjson_read(text.data(), text.size(), 0);
            if (d && yyjson_obj_getn(yyjson_obj_get(yyjson_doc_get_root(d), "layers"), project_id_.data(), project_id_.size()))
                rolled_->insert(u8_(it->path().stem()));
            yyjson_doc_free(d);
        }
        return *rolled_;
    }
    static std::optional<std::string> bytes_(const std::filesystem::path& p) {
        std::ifstream f(p, std::ios::binary);
        if (!f) return std::nullopt;
        std::stringstream ss;
        ss << f.rdbuf();
        return ss.str();
    }

    std::optional<Override> read_(const std::string& name, std::string* err) const {
        if (dir_.empty() || !valid_name(name)) return std::nullopt;
        const auto path = path_(name);
        std::error_code ec;
        if (!std::filesystem::exists(path, ec)) {
            if (ec && err) *err = "cannot read override file " + u8_(path) + ": " + ec.message();
            return std::nullopt;
        }
        const std::string text = bytes_(path).value_or("");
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
        const auto str = [](yyjson_val* v) { return yyjson_is_str(v) ? std::string(yyjson_get_str(v), yyjson_get_len(v)) : std::string(); };
        if (auto all = yyjson_obj_get(root, "layers"); yyjson_is_obj(all))
            yyjson_obj_foreach(all, i, n, k, v) {
                auto& l = o.layers[std::string(yyjson_get_str(k), yyjson_get_len(k))];
                l.now = str(yyjson_obj_get(v, "now"));
                size_t x, m; yyjson_val* e;
                yyjson_arr_foreach(yyjson_obj_get(v, "others"), x, m, e)
                    if (auto p = yyjson_obj_get(e, "patch"), j = yyjson_obj_get(e, "project"); yyjson_is_obj(p) && j)
                        l.others.push_back({str(yyjson_obj_get(e, "id")), w(p), w(j)});
            }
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
        for (auto& k : of_(sticky_, o.plugin)) {   // written by hand or by an older backend
            o.patch = without_keys(o.patch, {k});
            std::erase(elsewhere, k);
        }
        for (auto& e : elsewhere)
            if (std::find(here.begin(), here.end(), e) == here.end() &&
                std::find(o.ignored.begin(), o.ignored.end(), e) == o.ignored.end()) o.ignored.push_back(e);
        return o;
    }

    mutable std::mutex mu_;
    mutable std::optional<std::set<std::string>> rolled_;   // see rolled_locked_()
    std::filesystem::path dir_;
    std::unordered_map<std::string, std::string> project_;   // by key
    std::unordered_map<std::string, std::string> keys_;      // instance -> key, where they differ
    std::string project_id_;
    KeysOf machine_only_, sticky_;
};

} // namespace xi::override_
