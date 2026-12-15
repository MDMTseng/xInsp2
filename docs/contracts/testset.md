# xi.testset/1

A testset is a project asset: a folder of images with an optional
`testset.json` that lists and labels them. Tools read it to feed images into
an inspection and compare results with expectations. The core never opens it.

## Location

```
<project>/assets/testsets/<name>/
    testset.json          optional
    a/img001.png          png, bmp, jpg, tif images in any sub-folder
    ...
```

Paths inside a testset are relative to its folder and use `/`. They must not
be absolute or contain `..`.

## testset.json

```json
{
  "schema": "xi.testset/1",
  "name": "scratches",
  "description": "Line 3 scratch samples, March",
  "items": [
    {"file": "a/img001.png", "label": "OK"},
    {"file": "a/img002.png", "label": "NG", "tags": ["scratch"],
     "expect": {"defects": 1, "area": {"min": 40, "max": 90}}}
  ],
  "defaults": {"label": null}
}
```

| Field | Type | Meaning |
|---|---|---|
| `schema` | str | `xi.testset/1`. A reader rejects another major |
| `name`, `description` | str | Display text. `name` defaults to the folder name |
| `items[].file` | str | Image path, required |
| `items[].label` | str or null | Expected verdict, usually `OK` or `NG`. Absent means `defaults.label` |
| `items[].tags` | [str] | Free-form grouping |
| `items[].expect` | object | Expected [report](report.md) values by key: a number or string for equality, or `{min, max}` for a range |
| `items[].acq` | object | The settings the image was taken with ([`acq` of xi.frame/1](frame.md#acq-the-settings-really-used)); an injecting source puts it on the pack unchanged |
| `defaults.label` | str or null | Label for items that omit `label` |

Without `testset.json`, every image file in the folder is an unlabeled item,
found recursively and sorted by path. With it, the explicit list wins. Files
on disk that are not listed are ignored. A listed file that is missing is an
error that tools report without dropping the other items. Readers ignore
unknown fields. A breaking change needs `xi.testset/2`.

## Injected frames

A source that injects a testset item marks the pack as non-live
([origin](origin.md)) and names the item so results can be correlated:

| Key | Meaning |
|---|---|
| `$origin` | `inject` |
| `$file` | The item's `file` |
| `$label` | The item's label, only when known |
| `acq` | The item's `acq`, only when it has one |

The image rides under `frame` ([xi.frame/1](frame.md)). A source that cannot
read or decode an item emits the same keys plus a [fault](fault.md) instead of
skipping the item. [`folder_source`](../../toolbox/folder_source/README.md) is
the reference reader and injector.
