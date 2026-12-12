{
  "name": "{{NAME}}",
  "description": "{{DESCRIPTION}}",
  "dll": "{{NAME}}.dll",
  "factory": "xi_plugin_create",
  "has_ui": true,
  "manifest": {
    "inputs": [{ "key": "gray", "type": "image" }],
    "outputs": [
      { "key": "binary", "type": "image" },
      { "key": "fg_pct", "type": "double" },
      { "key": "threshold", "type": "int" }
    ]
  },
  "contributes": {
    "panel": { "entry": "ui/index.html" }
  }
}
