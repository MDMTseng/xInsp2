#pragma once
// service_audit.hpp — Command audit (`control`) records. They are persisted as journal
// events (xi_event_journal.hpp, audit family); this file only builds the record body.

#include <xi/xi_clock.hpp>
#include <xi/xi_json.hpp>
#include <cstdlib>
#include <string>
#include <string_view>

namespace xi::audit {
struct Record {
    int64_t ts = wall_ms();
    std::string boot_id, principal;
    uint64_t conn = 0;
    std::string cmd = "<malformed>", args, error;
    bool ok = true;   // explicit result (set from the reply sent), never inferred from error text
    double duration_ms = 0;
    int64_t run_id = -1;   // the run a cmd:run launched (its run_result carries the same run_id)

    static constexpr size_t limit = 2048;
    bool truncated = false;

    void capture(std::string_view name, std::string_view json) {
        cmd = name.substr(0, limit);
        args = json.substr(0, limit);
        truncated = json.size() > limit;
    }

    // Empty on allocation failure (the caller counts it as a dropped record).
    std::string line() const {
        // Parse only complete, bounded args. Never splice untrusted text into JSONL.
        auto doc = yyjson_mut_doc_new(nullptr);
        if (!doc) return {};
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_str(doc, obj, "type", "control");
        yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
        yyjson_mut_obj_add_str(doc, obj, "boot_id", boot_id.c_str());
        yyjson_mut_obj_add_str(doc, obj, "principal", principal.c_str());
        yyjson_mut_obj_add_uint(doc, obj, "conn", conn);
        yyjson_mut_obj_add_strn(doc, obj, "cmd", cmd.data(), cmd.size());
        auto parsed = truncated ? nullptr : yyjson_read(args.data(), args.size(), 0);
        if (parsed) {
            yyjson_mut_obj_add_val(doc, obj, "args", yyjson_val_mut_copy(doc, yyjson_doc_get_root(parsed)));
            yyjson_doc_free(parsed);
        } else yyjson_mut_obj_add_strn(doc, obj, "args", args.data(), args.size());
        yyjson_mut_obj_add_bool(doc, obj, "truncated", truncated);
        yyjson_mut_obj_add_bool(doc, obj, "ok", ok);
        if (!ok) yyjson_mut_obj_add_strn(doc, obj, "error", error.data(), error.size());
        yyjson_mut_obj_add_real(doc, obj, "duration_ms", duration_ms);
        if (run_id >= 0) yyjson_mut_obj_add_sint(doc, obj, "run_id", run_id);
        // A truncated prefix can end in the middle of a UTF-8 character.
        char* data = yyjson_mut_write(doc, YYJSON_WRITE_ALLOW_INVALID_UNICODE | YYJSON_WRITE_ESCAPE_UNICODE, nullptr);
        yyjson_mut_doc_free(doc);
        if (!data) return {};
        std::string out;
        try { out = data; } catch (...) {}
        std::free(data);
        return out;
    }
};

} // namespace xi::audit
