# xi.model/1

A model file is a [project asset](../reference/assets.md). How to feed it and read it stands in a
small JSON object beside the reference, in the def of the plugin that runs it. So another plugin
can run the same model without guessing its preprocessing.

```json
{"model": {
  "schema": "xi.model/1",
  "file": {"$asset": "models/det.onnx", "sha256": "9f2c..."},
  "media_type": "application/onnx",
  "inputs":  [{"name": "images", "dtype": "f32", "shape": [1, 3, 640, 640], "layout": "NCHW"}],
  "outputs": [{"name": "boxes", "dtype": "f32", "shape": [1, null, 6]}],
  "preprocess": {"color": "rgb", "resize": "letterbox", "pad": 114, "scale": 0.00392157,
                 "mean": [0, 0, 0], "std": [1, 1, 1]},
  "labels": ["scratch", "dent"],
  "runtime": {"provider": "cuda", "precision": "fp16"}
}}
```

| Field | Type | Meaning |
|---|---|---|
| `schema` | str | `xi.model/1`, required. A reader refuses another major |
| `file` | reference | Required. The model as `{"$asset", "sha256"}` |
| `extra` | object | More files the model needs, each a reference, by the relative name the model uses: `{"weights.bin": {"$asset", "sha256"}}`. The plugin puts them where its runtime looks |
| `media_type` | str | Format of the file. A path from the host has no extension |
| `inputs[]`, `outputs[]` | object | Tensor `name`, `dtype` (`f16`, `f32`, `u8`, `i32`, `i64`), `shape` (`null` = any), and for an image input `layout` (`NCHW`, `NHWC`) |
| `preprocess` | object | From the image to the input, in this order: `color` (`mono`, `rgb`, `bgr`), `resize` (`none`, `stretch`, `letterbox`, `crop`; `pad` = the image value around a letterbox), `value * scale`, `(value - mean) / std` per channel |
| `labels` | [str] | Class names by index |
| `runtime` | object | Wishes for the runtime. A plugin that cannot follow them uses its default and says so |

When a declared tensor does not match the file, the plugin refuses the def: wrong preprocessing
gives plausible but wrong results. A reader keeps fields it does not know. Load the model in
`prepare` and swap it in `commit`
([how](../guides/write-a-plugin.md#heavy-config-changes--frame-perfect-swap-optional)).

No plugin in this repository runs models, so nothing here has tested this format yet.
