// Asks every kind of broken instance for a result and reports what came back, then
// pushes to two outputs. The verdict is always OK: the driver checks what the host adds.
#include <xi/xi.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_use.hpp>

#include <string>

xi::Param<int> probe{"probe", 1, {0, 1}};       // ask the broken instances
xi::Param<int> rebuilt{"rebuilt", 0, {0, 1}};   // push to the output that is rebuilt after a crash
xi::Param<int> ghost{"ghost", 0, {0, 1}};       // push to an instance that is not there

XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    xi::ScriptPackBuilder b;
    b.add_i64("$seq", (int64_t)xi::run_id());
    const auto in = b.seal();

    std::string msg;
    if (probe) {
        for (const char* n : {"op", "quiet", "no_such", "crash", "quar", "hard", "nodoor", "out_a"}) {
            const auto r = xi::use(n).process(in);
            msg += std::string(n) + "=";
            if (!r.valid()) msg += "EMPTY";
            else if (!r.is_fault()) msg += r.get_i64("count") ? "result" : "nothing";
            else msg += std::string(*r.fault_reason()) + "/" + std::string(r.fault_key().value_or("-")) + "/"
                      + std::string(r.src().value_or("-")) + "/" + std::to_string(r.get_i64("$seq") == xi::run_id());
            if (bool(r) != (r.valid() && !r.is_fault())) msg += "/BOOL";   // both checks say the same
            if (r.is_fault()) {                       // handed on: same reason, next name in the chain
                const auto f = xi::use("op").process(r);
                if (f || f.fault_reason() != r.fault_reason() || f.prov() != std::string(n) + "/op"
                    || !xi::use("out_a").push(r)) msg += "/LOST";
            }
            msg += ";";
        }
        msg += std::string("absent=") + (xi::use("op").process(xi::ScriptPack{}).valid() ? "PACK" : "empty") + ";";
    }
    xi::use("out_a").push(in);
    xi::use("out_b").push(in);
    xi::use("out_b").push(in);
    if (rebuilt) xi::use("out_r").push(in);
    if (ghost) xi::use("no_such").push(in);
    xi::ok(1, msg.c_str());
}
