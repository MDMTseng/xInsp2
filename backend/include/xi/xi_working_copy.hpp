#pragma once
//
// xi_working_copy.hpp — filesystem mechanics for transactional working-copy
// edits (the <project>/.xinsp_work scratch model).
//
// Extracted from xi_plugin_manager.hpp: these are pure, stateless filesystem
// operations (seed / mirror / exclusion / gitignore) — the "how to copy a
// project tree transactionally" mechanic. The PluginManager keeps the stateful
// transactional methods (open/commit/discard, which touch canonical_path_ and
// reopen the project) and calls into these.
//
// TODO(linux): std::filesystem only — already portable.
//
#include "xi_atomic_io.hpp"   // flush_file

#include <chrono>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <sstream>
#include <string>
#include <system_error>
#include <thread>
#include <vector>

namespace xi {
namespace wc {

// The scratch dir holding the working copy, under the canonical project root.
inline constexpr const char* kWorkingCopyDir = ".xinsp_work";
inline constexpr const char* kPartSuffix = ".part";   // of a tree while it is being copied
// A discarded or finished one while it is being deleted.
inline constexpr const char* kDiscardedDir = ".xinsp_discarded";

// The journal of a commit: a complete copy of the working copy as it was committed. It gets
// this name when it is complete and on disk, before the first file of the project changes,
// and goes when the last one has. While it is there the project may be a mixture of old and
// new files, and the next commit, discard or open finishes it from HERE: the working copy can
// have later edits (from the backend or an editor) that nobody committed.
inline constexpr const char* kCommittedDir = ".xinsp_committed";
inline constexpr const char* kCannotFinish =
    "an interrupted commit of this project cannot be finished (a file is in use, or the disk is full "
    "or read-only): free it and open the project again";

// What a backend before that left of a commit that was cut short: the working copy is then the
// only complete copy of the project, until it is committed again.
inline constexpr const char* kOldMarker = ".xinsp_commit_pending";
// A mark that could not be removed counts no more once this file is there and not older.
inline constexpr const char* kOldMarkerDone = ".xinsp_commit_finished";
inline bool only_copy(const std::filesystem::path& canon) {
    std::error_code ec, e2, e3;
    if (!std::filesystem::exists(canon / kOldMarker, ec) && !ec) return false;
    const auto done = std::filesystem::last_write_time(canon / kOldMarkerDone, e2), mark = std::filesystem::last_write_time(canon / kOldMarker, e3);
    return e2 || e3 || done < mark;
}
// The project was committed: the mark of an older backend is out of date.
inline void drop_old_marker(const std::filesystem::path& canon) {
    std::error_code ec, e2;
    std::filesystem::permissions(canon / kOldMarker, std::filesystem::perms::owner_write, std::filesystem::perm_options::add, ec);
    std::filesystem::remove(canon / kOldMarker, ec);
    if (!ec) { std::filesystem::remove(canon / kOldMarkerDone, ec); return; }
    const bool noted = xi::atomic_write(canon / kOldMarkerDone, std::string_view());
    std::fprintf(stderr, "[xinsp2] WARNING: %s cannot be removed (%s). The project is committed and complete; %s\n", (canon / kOldMarker).string().c_str(),
                 ec.message().c_str(), noted ? "the file counts no more" : "remove it by hand, or the working copy cannot be discarded");
}

// True if a project-relative path should be skipped when seeding/mirroring the
// working copy. PRECISE on purpose: matching these names at ANY depth (the old
// behaviour) silently dropped a USER directory that happened to share a name —
// e.g. an asset/data folder named "build" under instances/<x>/ — from BOTH the
// seed AND the commit prune, i.e. silent data loss the user never sees.
//   - .xinsp_* (what this host keeps beside the project: the trees above, .xinsp_owner) and
//     .git: only ever exist at the project ROOT, so anchor them there.
//   - "build": the only in-tree build output is a CMake plugin's plugins/<name>/build
//     (regenerated on rebuild — no point copying, and committing it back would
//     clobber the canonical build). So exclude "build" ONLY under plugins/.
inline bool is_excluded(const std::filesystem::path& rel) {
    if (rel.empty()) return false;
    const std::string first = rel.begin()->string();
    if (first.starts_with(".xinsp_") || first == ".git") return true;
    if (first == "plugins") {
        for (const auto& part : rel)
            if (part.string() == "build") return true;
    }
    return false;
}

// Recursively copy `src` -> `dst`, skipping is_excluded paths. Used to seed a
// fresh working copy from the canonical project.
// Returns false if any directory-create or file-copy failed: a swallowed error
// here (disk full, read-only dest, a locked file) would leave a torn tree while
// the caller reports success — see commit_working_copy.
// `durable`: each file is on disk, not only in the system's cache, when this returns true.
inline bool copy_tree_excluding(const std::filesystem::path& src,
                                const std::filesystem::path& dst, bool durable = false) {
    std::error_code ec;
    bool ok = true;
    std::filesystem::create_directories(dst, ec);
    if (ec) ok = false;
    for (auto it = std::filesystem::recursive_directory_iterator(
             src, std::filesystem::directory_options::skip_permission_denied, ec);
         !ec && it != std::filesystem::recursive_directory_iterator(); it.increment(ec)) {
        auto rel = std::filesystem::relative(it->path(), src, ec);
        if (ec || rel.empty()) continue;
        if (is_excluded(rel)) { if (it->is_directory()) it.disable_recursion_pending(); continue; }
        auto target = dst / rel;
        std::error_code op;
        if (it->is_directory()) {
            std::filesystem::create_directories(target, op);
        } else {
            std::filesystem::create_directories(target.parent_path(), op);
            if (op) { ok = false; continue; }
            std::filesystem::copy_file(it->path(), target,
                std::filesystem::copy_options::overwrite_existing, op);
            if (!op && durable && !flush_file(target)) ok = false;
        }
        if (op) ok = false;
    }
    // A failure during iteration itself (not skip_permission_denied) is also a
    // torn copy — surface it.
    if (ec) ok = false;
    return ok;
}

// Copy a tree that is there as a whole or not at all: it gets its name when it is complete, so
// neither a failed copy nor a crash leaves a half one that somebody takes for the real thing.
// (A torn working copy would be edited, and its commit would delete the project's files that
// merely failed to copy in.)
inline bool copy_whole_tree(const std::filesystem::path& src, const std::filesystem::path& dst, bool durable = false) {
    std::error_code ec;
    auto part = dst;
    part += kPartSuffix;
    std::filesystem::remove_all(part, ec);
    bool ok = copy_tree_excluding(src, part, durable);
    if (ok) { std::filesystem::rename(part, dst, ec); ok = !ec; }
    if (!ok) std::filesystem::remove_all(part, ec);
    return ok;
}

// Seed a FRESH working-copy scratch at `scratch` from the canonical project `canon`.
inline bool seed_working_copy(const std::filesystem::path& canon,
                              const std::filesystem::path& scratch) {
    std::error_code ec;
    std::filesystem::remove_all(scratch, ec);
    return copy_whole_tree(canon, scratch);
}

// Mirror `src` (a committed snapshot) onto `dst` (canonical): copy/overwrite every
// file, then delete files/dirs in `dst` that aren't in `src` — so removals
// (e.g. a deleted instance) propagate. Excluded paths are left untouched on
// both sides (the canonical .git stays; build/ is regenerated). Idempotent, so
// a crash-interrupted commit can be rolled forward by re-running it.
// Returns false if the add/overwrite copy or any prune-removal failed. When it returns true
// every file is on disk: what it was copied from may go.
inline bool mirror_tree(const std::filesystem::path& src,
                        const std::filesystem::path& dst) {
    std::error_code ec;
    bool ok = copy_tree_excluding(src, dst, /*durable=*/true);   // adds + overwrites
    // Prune: remove dst entries with no src counterpart.
    std::vector<std::filesystem::path> to_remove;
    for (auto it = std::filesystem::recursive_directory_iterator(
             dst, std::filesystem::directory_options::skip_permission_denied, ec);
         !ec && it != std::filesystem::recursive_directory_iterator(); it.increment(ec)) {
        auto rel = std::filesystem::relative(it->path(), dst, ec);
        if (ec || rel.empty()) continue;
        if (is_excluded(rel)) { if (it->is_directory()) it.disable_recursion_pending(); continue; }
        if (!std::filesystem::exists(src / rel)) to_remove.push_back(it->path());
    }
    for (auto& p : to_remove) {
        std::error_code rm;
        std::filesystem::remove_all(p, rm);
        if (rm) ok = false;
    }
    return ok;
}

// Take a tree away: at once, by its name, then delete it. False: it is there as it was (a file
// in it is open elsewhere).
inline bool retire_tree(const std::filesystem::path& canon, const char* name) {
    const auto tree = canon / name, gone = canon / kDiscardedDir;
    std::error_code ec;
    for (int tries = 0; tries < 25; ++tries) {
        if (tries) std::this_thread::sleep_for(std::chrono::milliseconds(20));   // a virus scanner, say
        if (!std::filesystem::exists(tree, ec)) return !ec;
        std::filesystem::remove_all(gone, ec);      // of an earlier one
        std::filesystem::rename(tree, gone, ec);
        if (ec) continue;
        std::filesystem::remove_all(gone, ec);      // what stays is deleted by the next one
        return true;
    }
    return false;
}

// Finish a commit that was cut short (a crash, a disk error): the project gets exactly what was
// committed. True = there is none pending (any more). False = it could not be finished; the
// snapshot stays, and until it is done the project must not be taken for a whole one.
inline bool finish_commit(const std::filesystem::path& canon) {
    const auto snapshot = canon / kCommittedDir;
    std::error_code ec;
    if (!std::filesystem::exists(snapshot, ec)) return !ec;
    if (mirror_tree(snapshot, canon) && retire_tree(canon, kCommittedDir)) return true;
    std::fprintf(stderr, "[xinsp2] working copy: the commit in %s could not be finished (a file in use, disk error?); "
                 "it is tried again by the next commit, discard or open\n", snapshot.string().c_str());
    return false;
}

// Commit the working copy: the snapshot first, then the project. False before the snapshot is
// complete = nothing happened; after it = pending, see finish_commit().
inline bool commit_tree(const std::filesystem::path& scratch, const std::filesystem::path& canon) {
    if (!finish_commit(canon) ||   // an earlier one: its snapshot is all that can heal the project
        !copy_whole_tree(scratch, canon / kCommittedDir, /*durable=*/true) || !finish_commit(canon)) return false;
    drop_old_marker(canon);
    return true;
}

// Throw the working copy away as a whole, so no half-deleted one can be resumed (and
// committed) later. False: it is there as it was.
inline bool drop_working_copy(const std::filesystem::path& canon) { return retire_tree(canon, kWorkingCopyDir); }

// Append `line` to <dir>/.gitignore if not already present (so the scratch dir
// isn't accidentally committed). Best-effort; ignores I/O errors.
inline void ensure_gitignore(const std::filesystem::path& dir,
                             const std::string& line) {
    auto gi = dir / ".gitignore";
    std::string content;
    { std::ifstream f(gi); std::stringstream ss; ss << f.rdbuf(); content = ss.str(); }
    if (content.find(line) != std::string::npos) return;
    std::ofstream f(gi, std::ios::app);
    if (!f) return;
    if (!content.empty() && content.back() != '\n') f << "\n";
    f << line << "\n";
}

} // namespace wc
} // namespace xi
