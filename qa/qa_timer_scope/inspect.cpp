// qa_timer_scope: how long do the plain sleeps of this process take? Reported in the
// verdict text. OpenCV is used first when the host has it, so that its DLLs are loaded.
#include <xi/xi.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_wait.hpp>
#if __has_include(<opencv2/imgproc.hpp>)
#  include <opencv2/imgproc.hpp>
#  define HAS_CV 1
#else
#  define HAS_CV 0
#endif
#include <algorithm>
#include <chrono>
#include <string>
#include <thread>
#include <vector>

template <class F> static double median_ms(F f) {
    std::vector<double> v;
    for (int i = 0; i < 25; ++i) {
        const auto t0 = std::chrono::steady_clock::now();
        f();
        v.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count());
    }
    std::sort(v.begin(), v.end());
    return v[v.size() / 2];
}

XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    if (t.is_active()) return;   // a camera frame
#if HAS_CV
    cv::Mat a(480, 640, CV_8UC1, cv::Scalar(7)), b;
    cv::GaussianBlur(a, b, {5, 5}, 0);
#endif
    const double plain = median_ms([] { std::this_thread::sleep_for(std::chrono::milliseconds(1)); });
    const double precise = median_ms([] { xi::precise_sleep(std::chrono::milliseconds(1)); });
    const std::string s = "{\"plain\":" + std::to_string(plain) + ",\"precise\":" + std::to_string(precise) +
                          ",\"cv\":" + std::to_string(HAS_CV) + "}";
    xi::ok(1, s.c_str());
}
