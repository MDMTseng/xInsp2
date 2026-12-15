# How project assets work in the host

What a user or plugin sees: [`../reference/assets.md`](../reference/assets.md). Code:

| File | Part |
|---|---|
| `backend/include/xi/xi_assets.hpp` | store, names, references, `xi.asset@1` |
| `backend/src/service_assets.cpp` | commands, the project folder |
| `backend/src/service_config.hpp` | versions, retention |
| `backend/include/xi/xi_cabi_adapter.hpp` | the check before a plugin gets a def |

**Store.** A blob is a read-only file named after the SHA-256 of its bytes. `Store::Writer` hashes
while it writes a `.tmp` file, flushes it and renames it. A blob is hashed again once per process
before it is used, and whenever its size or time changed. The next put replaces a damaged one, or
it comes back from the project folder. Files are read in pieces of 1 MiB, never held whole.

**A version is a history entry.** Its target is `$asset:<name>`, its def
`{"$asset", "sha256", "size", "media_type"}`. So generations, `persisted`, audit, `history` and
`get_history_def` are the ones every def has. Such a target advances no `wf_gen` and is not among
the `targets` of `get_config_gen`, because a new version changes no run. An index line whose def
names assets lists their hashes in `assets`, so retention does not have to read defs.

**Order of a put:** blob, human file, history entry, reply. After a crash between two steps, the
next open finds a file whose hash is not the recorded one and records it. The file itself is
always one whole version.

**Pins.** Only the history's retention thread deletes blobs, and only those that no kept index
line names and nobody pins. Pins are held by the adapter for the live and the staged def, by a
plugin's open handles, and by commands while they work. A pass first notes the pins and the time
(`begin_pass`), so a def that arrives while it runs is safe. A blob that was pinned in the last
10 minutes stays as well.

**The check** is in `CAbiInstanceAdapter::set_def` and `prepare`. It pins every reference, or
returns false without entering the plugin; that does not count as a fault of the plugin. When a
project loads there is no running config to keep. The instance then stays out of service until it
accepts a def (`refuse_until_set`), and `get_def` keeps giving the configured def, so a save does
not lose it.

**`.pinned/`** follows the defs after each command that changed one (`assets_note_change_`,
`assets_sync_`). This runs outside the lane, and before a commit of the working copy. It counts
what the files on disk name, what runs, and a project reference that an override hides.

**In use is not gone.** Every read tells a file that is not there from one that cannot be opened
(a virus scanner, a copy in progress). The second is tried for up to a second and then is its own
error: an open records no removal for it, and while an `instance.json` cannot be read no pinned
version is removed.

**Local or remote.** `get_asset` gives a path only when the peer of the socket is this machine
(loopback, or one of its own addresses) and the handshake has no proxy header. Nothing the client
says turns a remote connection into a local one.

**Files of a package.** `get_asset {package}` looks the folder up in the package report of the last
scan or open, checks the name against the listed paths (`Package::offers`), and puts the file into
the store like any other read without a put. So pieces and hashes work the same, and retention
removes the blob when nobody has read it for 10 minutes. The core reads nothing of the content.

**Locks.** `Plane::mu_` before `Store::mu_`, `Store::adopt_mu_` before `Store::mu_`. No file
content is read under either `mu_`. Nothing here runs per frame.

**Cost.** A 268 MB template switched under a running line (`backend/tests/test_ws_assets.py <exe>
16384`, Release, `template_probe` behind `mock_camera`):

| Step | Time |
|---|---|
| first import with hash | 1.8 to 3.3 s |
| `prepare_instance` (the line runs on: about 240 results during 8 of them) | 520 to 640 ms |
| `commit_group`, with the drain of the frame in flight | 4 to 11 ms |
| longest gap between two results (median 18 ms) | 25 ms |

A plugin that frees the old object inside `commit` adds that time to the lane: with
`template_probe` written that way, `commit_group` took 12 to 20 ms. It now leaves that to the next
load.
