#pragma once
//
// xi_wf_subscribe.hpp — HOST side of workflow subscriptions (P2b-2,
// production-ready-core.md §1.2 "Two ways in"): the `$tag` filter and the
// zero-copy fan-out of one source emit to every subscribing workflow.
//
// Header-only and Engine-free so it is unit-testable (test_workflows.cpp) and
// benchable (bench_hotpath). The lane plumbing that consumes it lives in
// backend/src/service_dispatch.cpp.
//
// Hot-path budget (production-ready-core.md "Hot-path budget"):
//   * `$tag`  — one pack resolve + one key probe per emit, ONLY when some
//               subscription of the emitting source filters; then one string
//               compare per listed tag.
//   * fan-out — one retain_n (one exclusive registry acquisition for all the
//               extra refs) + one enqueue per extra subscriber. A single
//               subscriber takes no extra ref (the bus's event ref moves in).
//
#include <optional>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

#include "xi_pack.hpp"
#include "xi_pack_abi.hpp"
#include "xi_trigger_bus.hpp"

namespace xi::wf {

// The reserved pack key a source stamps with the frame's tag (a str entry).
inline constexpr std::string_view kTagKey = "$tag";

// Does a frame tagged `tag` (nullopt = untagged / not a str) pass a
// subscription listing `tags`? No tags = every frame; else exact match of one.
inline bool tag_matches(const std::vector<std::string>& tags, std::optional<std::string_view> tag) {
    if (tags.empty()) return true;
    if (!tag) return false;
    for (auto& t : tags) if (t == *tag) return true;
    return false;
}

// The frame's `$tag`, read on the event's borrowed pack (the caller holds the
// event ref, so the returned view is valid until it releases it).
inline std::optional<std::string_view> frame_tag(xi_pack_handle h) {
    if (h == XI_PACK_NULL) return std::nullopt;
    const xi::Pack* p = xi::PackRegistry::instance().pack(h);
    return p ? p->get_str(kTagKey) : std::nullopt;
}

// Hand `ev` (owning ONE pack ref) to `n` subscribers: subscriber i receives an
// event aliasing the SAME pack handle and owning its own ref. `deliver(i, ev&&)`
// takes ownership of each (it enqueues, or releases on a drop) — including when
// it throws. n == 0 is the caller's job (nothing is delivered; ev keeps its ref).
// Exception safe (review #16): if a copy or a deliver throws part-way, the refs
// of every subscriber not yet handed an event (and ev's own ref, if it was not
// handed off) are released before the exception propagates — a failed fan-out
// never pins the pack.
template <class Deliver>
inline void fan_out(xi::TriggerEvent&& ev, size_t n, Deliver&& deliver) {
    if (n == 0) return;
    if (n > 1 && ev.pack != XI_PACK_NULL)
        xi::PackRegistry::instance().retain_n(ev.pack, (uint32_t)(n - 1));
    struct Pending {
        xi_pack_handle h;
        size_t         left;   // refs not yet handed to a subscriber (incl. ev's own)
        ~Pending() {
            if (h == XI_PACK_NULL) return;
            for (; left > 0; --left) xi::PackRegistry::instance().release(h);
        }
    } pending{ev.pack, n};
    for (size_t i = 0; i + 1 < n; ++i) {
        xi::TriggerEvent c(ev);   // copy ALIASES the handle; the ref was taken above
        --pending.left;           // ownership of one ref passes to deliver (it releases on throw)
        deliver(i, std::move(c));
    }
    --pending.left;
    deliver(n - 1, std::move(ev));
}

} // namespace xi::wf
