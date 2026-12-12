{
  "name": "{{NAME}}",
  "description": "{{DESCRIPTION}}",
  "dll": "{{NAME}}.dll",
  "factory": "xi_plugin_create",
  "has_ui": true,
  "manifest": {
    "inputs": [],
    "outputs": [{ "key": "frame", "type": "image" }, { "key": "seq", "type": "int" }]
  },
  "contributes": {
    "panel": { "entry": "ui/index.html" }
  }
}
