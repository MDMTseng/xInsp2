# Zstandard 1.5.7

For the save bundle's compressed frames (`../../bundle_codec.hpp`), nothing else.
Upstream: <https://github.com/facebook/zstd>, release `v1.5.7`
(`zstd-1.5.7.tar.gz`, SHA-256 `eb33e51f49a15e023950cd7825ca74a4a2b43db8354825ac24fc1b7ee09e6fa3`),
used under its BSD license (`LICENSE`).

`zstd.c` is the upstream single-file build without the dictionary builder and without
threads; not edited by hand. To make it again, in `build/single_file_libs`: copy
`zstd-in.c` to `in.c`, delete its `dictBuilder/` lines and `#define ZSTD_MULTITHREAD`, then

    python combine.py -r ../../lib -x legacy/zstd_legacy.h -o zstd.c in.c

`zstd.h` and `zstd_errors.h` are `lib/`'s.
