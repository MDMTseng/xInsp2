# Pack data contracts

A contract names a data shape carried in a sealed pack. A plugin can produce
or consume several shapes in one pack. Scripts, pluginlets, tools, HMI cards
and sinks can agree on keys without sharing a plugin implementation. The
core does no contract negotiation or validation. Existing pack mechanics
such as fault propagation still apply.

Use `xi.<name>/<major>` with a stable lowercase name and a positive decimal
major. Breaking changes (removing a key, changing a type, unit or meaning,
or requiring a new field) need a new major. Within a major, add optional
fields only. Readers ignore unknown fields and tolerate missing additions.
The major is independent of ABI and plugin schema versions.

For an explicit [package](../reference/packages.md), put the combined
`contracts` object in `package.json`. Loose plugins use their own declarations.
Document `xi.widget/1` in `docs/contracts/widget.md` or the package's
`contracts/widget.md`. Package lint checks both locations.

For a loose plugin, declare support at the top level of `plugin.json`. For example, a detector
that accepts frames and can return faults declares

```json
{
  "contracts": {
    "produces": ["xi.fault/1"],
    "consumes": ["xi.frame/1"]
  }
}
```

Use both arrays, even if one is empty. This is descriptive metadata only.
It installs no dependencies and adds no keys. Omission makes no claim.
See [plugin conventions](../guides/plugin-conventions.md) for manifest I/O.
C++ names live in `xi::pack_contract` in
[xi_pack_contract.hpp](../../backend/include/xi/xi_pack_contract.hpp).

| Contract | Scope |
|---|---|
| [xi.frame/1](frame.md) | Image input and UI projection |
| [xi.pose/1](pose.md) | Named template-to-image transforms and ROI definitions |
| [xi.report/1](report.md) | Status and producer-defined measurements |
| [xi.overlay/1](overlay.md) | UI geometry and coordinate spaces |
| [xi.origin/1](origin.md) | Live and non-live runs |
| [xi.fault/1](fault.md) | Failure, provenance and sequence |

## Assets

A project asset is a set of plain files under `<project>/assets/` in a named,
versioned format. Users and tools create and edit them like any project
file. Assets travel with the project, including the working copy. The core
never parses an asset or gives it runtime meaning; it
[stores, versions and hands out](../reference/assets.md) bytes. Plugins and tools read
them, and an asset contract keeps them in agreement. Asset contracts use the
same `xi.<name>/<major>` naming and versioning rules as pack contracts. The
format version sits in the asset's own manifest, or in the object of the def
that names the asset, not in `plugin.json` `contracts`.

| Asset | Location | Scope |
|---|---|---|
| [xi.testset/1](testset.md) | `assets/testsets/<name>/` | Labelled test images and expectations |
| [xi.template/1](template.md) | object in a def + image asset | Taught image with its anchor and region |
| [xi.model/1](model.md) | object in a def + model asset | Model file with its tensors and preprocessing |

## Deployment

| Contract | Scope |
|---|---|
| [xi.deploy/1](deploy.md) | Manifest of an exported bundle: every file, and what it was built from |
| [xi.asset.decode](asset-decode.md) | Capability: decode the assets of a bundle |
| [xi.license.check](license-check.md) | Capability: may this machine run the bundle? |

## Recorded data

| Contract | Location | Scope |
|---|---|---|
| [xi.bundle/1](bundle.md) | any folder (`record_save` `bundle_dir`) | Inspected frames with results and config, to reproduce offline |
