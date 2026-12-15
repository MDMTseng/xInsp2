"""Run the real plugin chain once per testset item, in teach order."""
import json
import os
from pathlib import Path
import sys
import time

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
sys.path.insert(0, str(REPO / "tools/xinsp2_py"))
sys.path.insert(0, str(REPO / "qa/lib"))
from ports import free_port
from backends import spawn_backend, connect
from xex1 import decode_xex1


def check_overlay(c, index):
    packet = decode_xex1(c._inbox_binary.get(timeout=5))
    assert packet["channel"] == "ui/tracked"
    values = packet["values"]
    settings = values["plet/xi.overlay/meta"]["settings"]
    assert settings["target"] == "cam2" and settings["follow"] == "part"
    result, template = values["plet/xi.overlay/draw"]
    assert result["target"] == template["target"] == "img"
    assert result["prims"][0]["layer"] == "results"
    assert template["prims"][0]["layer"] == "settings"
    assert template["space"]["id"] == "template" and template["space"]["parent"] == "img"
    a, b, tx, d, e, ty = template["space"]["to_parent"]
    assert abs(d - (0, 0.7071, -0.8660)[index]) < 0.02
    pts = template["prims"][0]["pts"]
    assert pts == [40, 37, 46, 37, 46, 43, 40, 43]
    used = result["prims"][0]["pts"]
    for i in range(0, len(pts), 2):
        x, y = pts[i:i+2]
        assert abs(used[i] - (a*x + b*y + tx)) < 0.01
        assert abs(used[i+1] - (d*x + e*y + ty)) < 0.01


def main():
    port = int(os.environ.get("PORT", "0")) or free_port()
    proc = spawn_backend(port, ROOT / f"backend_{port}.log", tag="xi_roi_measure_ex")
    try:
        c = connect(port)
        assert c
        c.call("open_project", {"path": str(ROOT)})
        for name in ("fixed", "tracked"):
            config = c.call("get_instance_def", {"name": name})
            if isinstance(config, str):
                config = json.loads(config)
            leaf, = config["$schema"]["children"]
            roi = config["roi"]
            assert leaf["widget"] == "geom" and leaf["bind"] == "roi"
            assert leaf["shape"] == "rect" and leaf["target"] == "cam2"
            assert leaf.get("follow") == roi.get("follow")
            c.call("set_instance_def", {"name": name, "def": {"roi": dict(roi, x=41)}})
            edited = c.call("get_instance_def", {"name": name})
            if isinstance(edited, str):
                edited = json.loads(edited)
            assert edited["roi"] == dict(roi, x=41)
            c.call("set_instance_def", {"name": name, "def": {"roi": roi}})
        c.compile_and_load(str(ROOT / "inspect.cpp"), timeout=300)
        c.exchange_instance("expose", {"command": "subscribe", "channels": ["ui/tracked"]})
        c.call("set_timer_fps", {"fps": -1})
        for index in range(4):
            c.exchange_instance("src", {"command": "next"})
            deadline = time.monotonic() + 10
            while True:
                event = c._inbox_events.get(timeout=max(0, deadline - time.monotonic()))
                if event.get("name") == "run_result":
                    break
            result = event["data"]
            msg = result["msg"]
            print(msg)
            assert result["code"] == 1, result
            if index == 3:
                assert msg == "blank no_blob"
                continue
            item, number, *values = msg.split()
            assert item == "item" and int(number) == index
            stats = dict(v.split("=") for v in values)
            for key in ("tracked", "min", "max"):
                assert abs(float(stats[key]) - 220) <= 1, stats
            assert abs(float(stats["fixed"]) - (220 if index == 0 else 0)) <= 1, stats
            check_overlay(c, index)
        c.call("set_timer_fps", {"fps": 0})
        # A blank frame must clear the teach candidate, leaving image 0 saved.
        reply = c.exchange_instance("locator", {"command": "teach", "ref": "blank"})
        if isinstance(reply, str):
            reply = json.loads(reply)
        assert reply == {"ok": False, "error": "no_blob"}, reply
        config = c.call("get_instance_def", {"name": "locator"})
        if isinstance(config, str):
            config = json.loads(config)
        assert config["reference"] == {"ref": "image0", "x": 30, "y": 40, "angle": 0}
        c.call("close_project")
        c.close()
    finally:
        proc.terminate()
        proc.wait(10)


if __name__ == "__main__":
    main()
    print("VERDICT: PASS")
