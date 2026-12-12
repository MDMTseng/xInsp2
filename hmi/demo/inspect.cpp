//
// hmi_demo — a source-less script that synthesises a live stream for the HMI:
// a verdict (OK/NG) from a metric (fg_pct, slow sine). Run continuous (the HMI
// runner uses --autostart-fps) and point the HMI at it.
//
// It also carries XI_STEP markers (backend/include/xi/xi_step.hpp) so the HMI's
// `steps` card (<xi-step-map>) has a live xi.steps trace to show: an in-band
// frame runs "judge/pass" (green) and skips "measure/diagnose" (grey); an
// out-of-band frame runs "measure/diagnose", which writes the NG (red), and skips
// "judge/pass". The trace goes to the project's `expose` instance
// (instances/expose).
//
// (VAR() was removed in v9: the HMI shows no per-run values/images; those are a
// plugin webUI's job — see hmi/README.md.)
//
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_step.hpp>
#include <cmath>

XI_INSPECT_ENTRY(t, frame) {
    XI_STEP_RUN();                       // arms this run's step trace (first line)
    (void)t;

    XI_STEP("acquire/synth");
    // Metric: a slow sine that occasionally drifts out of the [0.4, 0.6] band.
    const double m = 0.5 + 0.13 * std::sin(frame * 0.13);

    XI_STEP("measure/fg band");
    const bool ok = (m > 0.4 && m < 0.6);

    // The one per-run verdict the HMI verdict/yield cards consume. Two distinct
    // ng sub-codes so the verdict card's message line shows *why* it failed.
    if (!ok) {
        XI_STEP("measure/diagnose");     // out-of-band frame only: writes the NG (red)
        if (m <= 0.4) xi::ng(1, "fg too low");
        else          xi::ng(2, "fg too high");
    } else {
        XI_STEP("judge/pass");           // in-band frame only (grey on an NG run)
        xi::ok(1, "fg in band");
    }
    XI_STEP("report");
}
