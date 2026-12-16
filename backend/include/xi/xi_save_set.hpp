#pragma once
//
// xi_save_set.hpp — write several project files so that all of them change, or none.
//
// Each single write is atomic (xi_atomic_io.hpp). For a set of them the new texts go into
// <root>/.xinsp_saving.json first, durably. A write that fails puts the files before it back.
// A process that dies in between leaves the journal, and the next open finishes the save from
// it (finish_save), file by file, where nobody else changed the file since.
//
// Control plane only: saving a project.
//
#include "xi_atomic_io.hpp"
#include "xi_sha256.hpp"
#include "yyjson.h"

#include <chrono>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <optional>
#include <string>
#include <thread>
#include <utility>
#include <vector>

namespace xi::saveset {

inline constexpr const char* kJournal = ".xinsp_saving.json";   // in the root of what is saved

struct File {
    std::string path;   // from the root: "project.json" or "instances/<name>/instance.json"
    std::string text;
};

// The journal may come with a project from elsewhere: it writes the files of a save, nothing else.
inline bool is_save_path(const std::string& p) {
    if (p == "project.json") return true;
    const std::string a = "instances/", b = "/instance.json";
    if (p.size() <= a.size() + b.size() || !p.starts_with(a) || !p.ends_with(b)) return false;
    const auto name = p.substr(a.size(), p.size() - a.size() - b.size());
    return name.find_first_of("/\\:") == std::string::npos && name.find("..") == std::string::npos && name != ".";
}

inline std::optional<std::string> read(const std::filesystem::path& p) {
    std::ifstream f(p, std::ios::binary);
    if (!f) return std::nullopt;
    return std::string((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
}

inline std::string id_of(const std::optional<std::string>& text) {
    return text ? sha256::sha256_bytes(text->data(), text->size()) : std::string();
}

// A virus scanner, an editor: try a few times.
inline bool write_retry(const std::filesystem::path& p, const std::string& text) {
    for (int i = 0; i < 5; ++i) {
        if (i) std::this_thread::sleep_for(std::chrono::milliseconds(20));
        if (atomic_write(p, text)) return true;
    }
    return false;
}

inline bool drop_journal(const std::filesystem::path& root) {
    std::error_code ec;
    for (int i = 0; i < 25; ++i) {
        if (i) std::this_thread::sleep_for(std::chrono::milliseconds(20));
        std::filesystem::remove(root / kJournal, ec);
        if (!ec) return true;
    }
    return false;
}

// False: `failed` is the file that could not be written, and the project is as it was.
inline bool write_all(const std::filesystem::path& root, const std::vector<File>& files, std::string& failed) {
    struct Change { const File* file; std::optional<std::string> was; };
    std::vector<Change> changes;
    for (auto& f : files) {
        auto was = read(root / std::filesystem::u8path(f.path));
        if (!was || *was != f.text) changes.push_back({&f, std::move(was)});
    }
    const bool journal = changes.size() > 1;   // one write is atomic by itself
    if (journal) {
        yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
        auto o = yyjson_mut_obj(d);
        yyjson_mut_doc_set_root(d, o);
        auto arr = yyjson_mut_obj_add_arr(d, o, "files");
        for (auto& c : changes) {
            auto e = yyjson_mut_arr_add_obj(d, arr);
            yyjson_mut_obj_add_strcpy(d, e, "path", c.file->path.c_str());
            yyjson_mut_obj_add_strcpy(d, e, "was", id_of(c.was).c_str());
            yyjson_mut_obj_add_strncpy(d, e, "text", c.file->text.data(), c.file->text.size());
        }
        size_t n = 0;
        char* s = yyjson_mut_write(d, YYJSON_WRITE_ALLOW_INVALID_UNICODE, &n);
        yyjson_mut_doc_free(d);
        const bool ok = s && write_retry(root / kJournal, std::string(s, n));
        std::free(s);
        if (!ok) { failed = kJournal; return false; }
    }
    for (size_t i = 0; i < changes.size(); ++i) {
        if (write_retry(root / std::filesystem::u8path(changes[i].file->path), changes[i].file->text)) continue;
        failed = changes[i].file->path;
        bool back = true;
        for (size_t k = 0; k < i; ++k) {
            const auto p = root / std::filesystem::u8path(changes[k].file->path);
            std::error_code ec;
            if (changes[k].was) back = write_retry(p, *changes[k].was) && back;
            else back = (std::filesystem::remove(p, ec), !ec) && back;
        }
        if (journal && back) drop_journal(root);   // else the next open finishes it: whole again either way
        return false;
    }
    if (journal && !drop_journal(root))
        std::fprintf(stderr, "[xinsp2] WARNING: %s of a finished save could not be deleted\n", kJournal);
    return true;
}

// Before a project is read: finish a save that was cut short. False: a file of it cannot be
// written, so the project is part old, part new.
inline bool finish_save(const std::filesystem::path& root) {
    const auto text = read(root / kJournal);
    if (!text) return true;
    bool ok = true;
    if (yyjson_doc* d = yyjson_read(text->data(), text->size(), YYJSON_READ_ALLOW_INVALID_UNICODE)) {
        size_t i, n;
        yyjson_val* e;
        yyjson_arr_foreach(yyjson_obj_get(yyjson_doc_get_root(d), "files"), i, n, e) {
            const char* p = yyjson_get_str(yyjson_obj_get(e, "path"));
            const char* was = yyjson_get_str(yyjson_obj_get(e, "was"));
            yyjson_val* t = yyjson_obj_get(e, "text");
            if (!p || !was || !yyjson_is_str(t) || !is_save_path(p)) continue;
            const auto file = root / std::filesystem::u8path(p);
            if (id_of(read(file)) != was) continue;   // written already, or somebody's later edit
            if (write_retry(file, std::string(yyjson_get_str(t), yyjson_get_len(t))))
                std::fprintf(stderr, "[xinsp2] finished an interrupted save: %s\n", p);
            else ok = false;
        }
        yyjson_doc_free(d);
    }
    return ok && drop_journal(root);
}

} // namespace xi::saveset
