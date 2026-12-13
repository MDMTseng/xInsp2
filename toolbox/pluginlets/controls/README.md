# Controls pluginlet

Declare `"pluginlets":["controls"]` in plugin.json and wire the target with
`xi_wire_pluginlets`. The [header](controls.hpp) builds the settings tree
consumed by [mountSchema](ui/mount-schema.mjs). See the [schema](contract.ts)
and [controls_demo](../../controls_demo/controls_demo.cpp) for the scalar widgets.

## Geometry

```cpp
xi::pluginlet::Controls controls;
controls.geom("inspection.roi", xi::Json::parse(
    R"({"shape":"rect","target":"cam2","follow":"part","x":40,"y":37,"w":6,"h":6})"))
    .caption("Measurement ROI");
```

The default object declares the shape, target (default `frame`) and optional
pose name. A geometry leaf emits `widget:"geom"`, `shape` and `bind` in
`$schema`, along with its image and pose binding. Trees with geometry use
`$v:2`. The value lives at the dot-separated object path, here
`{"inspection":{"roi":{...}}}`. Use distinct paths without arrays or
overlapping leaves. Supply the entire geometry object when changing it.
A declaration fixes its shape and binding. The [roi_measure plugin](../../roi_measure)
builds its declaration on read from the configured ROI so existing projects
can choose any of the four area shapes.

Use [xi.pose/1](../../../docs/contracts/pose.md) for `rect`, `rrect`, `circle`
and `poly`. The SDK validates area shapes with `parse_roi`. Controls also
accepts a `point` with numeric `x,y` and a `line` with two distinct endpoints
`x0,y0,x1,y1`, matching [overlay](../../../docs/contracts/overlay.md).
These two shapes have no measurement area. An invalid declaration throws
`std::invalid_argument`. Coordinates stay in template pixels.

For image editing, register `xi-overlay-layer` (included in the UI bundle)
and supply `client.onLiveFrame(instance, receive) -> unsubscribe`. Pass
`receive({image,key,projection,values})` with a decoded image, image entry
key, full dimensions and optional crop, and values from the same frame.
A projected `img` can identify its source in overlay `meta.settings.target`.
The editor reads the named pose or the matching template group published
by roi_measure. Without a frame the numeric inputs remain usable.
See the [VS Code panel](../../roi_measure/ui/index.html).

## Draft definitions

```cpp
auto candidate = controls.draft(patch);
if (!candidate) return false;
auto roi = candidate.geom("inspection.roi");  // configuration-time JSON
// Evaluate with candidate here. Only an explicit set_def publishes changes.
```

`draft` returns a Snapshot copied under a shared lock. Both `draft` and
`set_def` use the same partial update rules. Missing keys retain their
values, numbers clamp, unknown enum options retain the previous choice,
and readouts and buttons ignore writes. Malformed JSON, non-object roots
and invalid geometry reject the whole patch. A rejected draft converts to
false. A rejected write preserves all live values. Compile geometry once
at configuration time to avoid JSON parsing during processing.

### Plugins with their own definitions

Share one parser between the preview and commit paths. For example, with
a plugin-owned immutable Settings type and a lock-protected current value,

```cpp
std::optional<Settings> parse_candidate(const std::string& text, Settings base) {
    auto j = xi::Json::parse(text);
    if (!j.is_object()) return {};
    if (j["roi"].valid()) {
        auto r = xi::pose::parse_roi(j["roi"]);
        if (!r) return {};
        base.roi = std::move(*r);
    }
    // Validate other fields and build any derived data in base.
    return base;
}

bool set_def(const std::string& text) override {
    std::lock_guard lock(config_mu_);
    auto next = parse_candidate(text, current_);
    if (!next) return false;
    current_ = std::move(*next);
    return true;
}
```

For a draft, take a synchronized copy of current settings, release the
lock, then pass the copy to `parse_candidate`. Use the result locally
and discard it after evaluation. No host command or ABI extension is needed.
