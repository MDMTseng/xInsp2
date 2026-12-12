#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame)
{
  XI_TRACE_RUN();
  XI_STEP("取像");
  auto img = grab(t);

  if (!img)
  {
    XI_STEP("補光重拍");
    img = retake(t);
  }
  else
  {
    log("ok");
  }

  for (auto& slot :
       xi::each("slot", rois))
  {
    XI_STEP("定位");
    locate(slot);
  }
}
