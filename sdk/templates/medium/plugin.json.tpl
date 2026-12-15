{
  "name": "{{NAME}}",
  "description": "{{DESCRIPTION}}",
  "dll": "{{NAME}}.dll",
  "factory": "xi_plugin_create",
  "external": false,
  "_external_doc": "true = an instance works with something outside the backend: a device, a PLC, the network, another system, files of its own. An offline replay never starts such a plugin. Keep it right when the code changes.",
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
