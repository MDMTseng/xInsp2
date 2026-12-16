#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>
static xi::Param<int> crash{"crash", 0, {0, 1}};   // the run makes the source plugin crash
XI_SCRIPT_EXPORT
void xi_inspect_entry(int) {
    if (crash) { xi::ScriptPackBuilder q; q.add_i64("x", 1); xi::use("cam").process(q.seal()); }
    xi::result(1, "ok");
}
