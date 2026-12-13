"""Rebuild the monochrome xi.testset/1 fixtures with only the standard library."""
from math import sin, cos, radians
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parent / "assets/testsets/parts"
W, H = 144, 96


def chunk(tag, data):
    return (struct.pack(">I", len(data)) + tag + data
            + struct.pack(">I", zlib.crc32(tag + data)))


def pixel(x, y, cx, cy, angle):
    if cx is None:
        return 0
    if x < 4 and y < 4:
        return 255  # smaller, brighter distractor
    c, s = cos(angle), sin(angle)
    u = (x - cx)*c + (y - cy)*s
    v = (y - cy)*c - (x - cx)*s
    if abs(u) > 24 or abs(v) > 9:
        return 0
    return 220 if abs(u - 13) <= 6 and abs(v) <= 6 else 140


if __name__ == "__main__":
    scenes = [(30, 40, 0), (85, 32, 45), (105, 65, -60), (None, None, 0)]
    for i, (cx, cy, deg) in enumerate(scenes):
        rows = b"".join(b"\0" + bytes(pixel(x, y, cx, cy, radians(deg))
                                     for x in range(W)) for y in range(H))
        header = struct.pack(">IIBBBBB", W, H, 8, 0, 0, 0, 0)
        (ROOT / f"{i}.png").write_bytes(
            b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
            + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))
