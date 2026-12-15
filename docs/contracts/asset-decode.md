# xi.asset.decode

An optional [capability](../reference/c-abi.md): turns an encoded asset file of an exported
bundle back into the bytes the project was developed with. The core has no cipher. A project
that wants one brings a `lib` plugin that provides this capability, has an instance of it, and
names an encoder at [export](../guides/deploy.md#encoded-assets-and-a-licence-check).

| Request | |
|---|---|
| `src` | str, absolute path of the encoded file |
| `dst` | str, absolute path to write the decoded bytes to; it does not exist |
| `sha256` | str, hash of the decoded bytes |
| `encoding` | str, what `--encoding` said at export |

Any reply without `$fault` means `dst` is complete. `$fault` (str) is shown to the operator.

- The host hashes `dst` and takes it only when it is `sha256`.
- It is called when a def that names the asset is applied, and once: the decoded version is then
  in this machine's [asset store](../internals/assets.md). Never per frame.
- It can be called while the project is being opened, from inside another instance's `set_def`. Instances of `lib`
  plugins are created first. The provider must not name encoded assets in its own def.
- An asset that is put in production is a plain file.

**What it protects.** The bundle as it is copied and stored. Plugins read assets by path, so the
decoded file lies readable in `machine/history/assets/` of the machine that ran it. A model that must not
be readable there has to be decoded by the plugin that uses it, in memory.

Reference provider, for tests only: `qa/qa_production_mode/plugins/asset_xor`.
