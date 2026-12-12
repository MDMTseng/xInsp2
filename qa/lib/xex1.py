"""xex1.py — compatibility re-export of the XEX1 decoder for qa / example drivers.

The one implementation lives in the client package:
tools/xinsp2_py/xinsp2/xex1.py (`xinsp2.xex1`). It is loaded here by file path,
not as `xinsp2.xex1`, so drivers keep working without websocket-client and
without the package on sys.path. Existing `from xex1 import ...` lines
(including the private `_mp` / `_restore_nonfinite`) are unchanged.
"""
from __future__ import annotations

import importlib.util as _ilu
import sys as _sys
from pathlib import Path as _Path

_SRC = _Path(__file__).resolve().parents[2] / "tools" / "xinsp2_py" / "xinsp2" / "xex1.py"
_spec = _ilu.spec_from_file_location("_xinsp2_xex1_impl", _SRC)
_impl = _ilu.module_from_spec(_spec)
_sys.modules[_spec.name] = _impl          # dataclass/annotation lookups need it registered
_spec.loader.exec_module(_impl)

globals().update({k: v for k, v in vars(_impl).items()
                  if not (k.startswith("__") and k.endswith("__"))})
