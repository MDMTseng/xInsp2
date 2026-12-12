#pragma once
// xi_expose_gate.hpp — the expose subscription GENERATION WORD (Step Map D5).
//
// Plugin-safe, dependency-free: included by the expose plugin (which owns the
// word) and by the script-side transport (xi_step_transport.hpp, which reads it).
//
// WHY: a script must know whether anyone watches "xi.steps" / "xi.show:<path>"
// BEFORE it builds a pack (building copies pixels). Asking expose through an
// exchange per run is serialized with expose's process() (CallScope cap=1), so
// the inspect thread would wait behind another worker's JPEG encode. Instead
// expose hands out, ONCE, the address of this word; the script reads `gen`
// (one acquire load) every run and re-queries the subscribed set through an
// exchange ONLY when `gen` changed.
//
// PROTOCOL (expose exchange, see toolbox/expose/README.md):
//   {command:"gate"} -> {ok:true, word:"<hex address>", magic:<u32>, gen:<u64>}
//   1. The reader checks word->magic == kExposeGateMagic before trusting it.
//   2. Every change to expose's subscribed set does gen.fetch_add(1, release),
//      AFTER the set changed (so a reader that saw the new gen and re-queries
//      sees at least that set).
//   3. When the expose instance is destroyed it sets dead = 1 and bumps gen;
//      the reader then drops the word and asks the (possibly new) instance for
//      a fresh one.
//
// LIFETIME: the word is NEVER freed. expose allocates it from the PROCESS heap
// (not the DLL's CRT heap), so it stays readable after the instance is
// destroyed and even after the expose DLL is unloaded (rebuild_plugins). One
// word per expose instance construction: 16 bytes, construction is rare.
// Plugins are trusted (same process), so handing out an address is fine.
#include <atomic>
#include <cstdint>

namespace xi {

constexpr uint32_t kExposeGateMagic = 0x58475731u;   // 'XGW1'

struct ExposeGateWord {
    uint32_t              magic;   // kExposeGateMagic once constructed
    std::atomic<uint32_t> dead;    // 1 after the owning instance is destroyed
    std::atomic<uint64_t> gen;     // bumps on every subscribed-set change
};

static_assert(std::atomic<uint64_t>::is_always_lock_free,
              "the gate word is read across DLLs without locks");

} // namespace xi
