//
// hmi_demo — a source-less script that synthesises a live stream for the HMI:
// a verdict (OK/NG), a metric (fg_pct, slow sine), and an image (moving dot).
// Run it on timer ticks (the HMI runner uses --autostart-fps) and point the HMI at it.
//
// The HMI's cards (verdict / yield / throughput / groups) read only the
// run_result / dispatch_stats event stream, i.e. the xi::ok / xi::ng verdict
// below. The metric + image go out on the `expose` plugin's "hmi_demo" channel
// for any subscriber (e.g. the expose instance's own webUI) — the HMI itself
// carries no value/image decoding.
//
// It also carries XI_STEP markers (backend/include/xi/xi_step.hpp) so the HMI's
// `steps` card (<xi-step-map>) has a live xi.steps trace to show: an in-band
// frame runs "pass" (green) and skips "diagnose" (grey); an out-of-band
// frame runs "diagnose", which writes the NG (red), and skips "pass". The trace
// goes to the project's `expose` instance (instances/expose).
//
#include <xi/xi.hpp>
#include <xi/xi_cv.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_step.hpp>
#include <cmath>

XI_INSPECT_ENTRY(t, frame) {
    XI_TRACE_RUN();                      // arms this run's step trace (first line)
    (void)t;

    XI_STEP("synth");
    // Metric: a slow sine that occasionally drifts out of the [0.4, 0.6] band.
    const double m = 0.5 + 0.13 * std::sin(frame * 0.13);

    XI_STEP("fg band");
    const bool ok = (m > 0.4 && m < 0.6);

    // The one per-run verdict the HMI verdict/yield cards consume. Two distinct
    // ng sub-codes so the verdict card's message line shows *why* it failed.
    if (!ok) {
        XI_STEP("diagnose");             // out-of-band frame only: writes the NG (red)
        if (m <= 0.4) xi::ng(1, "fg too low");
        else          xi::ng(2, "fg too high");
    } else {
        XI_STEP("pass");                 // in-band frame only (grey on an NG run)
        xi::ok(1, "fg in band");
    }

    XI_STEP("report");
    // Synthetic image: a dot orbiting on a dark field, coloured by the verdict.
    cv::Mat bgr(240, 320, CV_8UC3, cv::Scalar(24, 24, 24));
    const int cx = 160 + (int)std::lround(110 * std::cos(frame * 0.10));
    const int cy = 120 + (int)std::lround(70  * std::sin(frame * 0.10));
    cv::circle(bgr, {cx, cy}, 26, ok ? cv::Scalar(70, 200, 70) : cv::Scalar(70, 70, 230), -1);
    cv::Mat rgb;
    cv::cvtColor(bgr, rgb, cv::COLOR_BGR2RGB);   // pack images are RGB

    // Values + image on the expose data plane (encoded only while subscribed).
    xi::ScriptPackBuilder b;
    b.add_str("$channel", "hmi_demo");
    b.add_i64("$seq", (int64_t)xi::run_id());
    b.add_f64("fg_pct", m);
    b.add_str("verdict", ok ? "OK" : "NG");
    b.add_image("result", rgb.cols, rgb.rows, 3, rgb.data);
    xi::use("expose").push(b.seal());
}
