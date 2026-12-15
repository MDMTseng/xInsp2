"""TEST ONLY: what plugins/asset_xor undoes. An asset encoder is any program `CMD <src> <dst>`."""
import sys
open(sys.argv[2], "wb").write(bytes(b ^ 0x5A for b in open(sys.argv[1], "rb").read()))
