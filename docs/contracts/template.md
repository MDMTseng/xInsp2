# xi.template/1

A template is a taught image plus what the teacher knew about it. The image is a
[project asset](../reference/assets.md). The rest is a small JSON object in the def of the tool
that uses it, so another locator can read what this one taught.

```json
{"template": {
  "schema": "xi.template/1",
  "image": {"$asset": "templates/part.png", "sha256": "9f2c..."},
  "media_type": "image/png",
  "anchor": {"x": 120.5, "y": 80.0, "angle": 0.0},
  "roi": {"shape": "rect", "x": 10, "y": 12, "w": 200, "h": 140},
  "teacher": {"plugin": "my_matcher", "min_score": 0.7}
}}
```

| Field | Type | Meaning |
|---|---|---|
| `schema` | str | `xi.template/1`, required. A reader refuses another major |
| `image` | reference | Required. The image as `{"$asset", "sha256"}`. Its pixels are the template coordinates |
| `media_type` | str | Format of the image file. A path from the host has no extension, so read this or the file's header |
| `anchor` | object | Origin of the part in template pixels; `angle` in radians from +X toward +Y. Default: pixel (0,0), angle 0 |
| `roi` | object | The part of the image that counts, a shape as in [xi.pose/1](pose.md#roi-definition) without `target` and `follow`. Default: the whole image |
| `teacher` | object | Parameters of the plugin that taught it. Others ignore them |

A reader keeps fields it does not know when it writes the object back. Without a template, or with
one it cannot use, a locator returns a [fault](fault.md), never a pose from an older template. Load
the image in `prepare`, not per frame.

[`template_probe`](../../toolbox/template_probe/template_probe.cpp) is the smallest plugin that
does this. It reads PGM images, loads them in `prepare` and swaps them in `commit`.
