{
  "name": "{{NAME}}",
  "description": "{{DESCRIPTION}}",
  "dll": "{{NAME}}.dll",
  "factory": "xi_plugin_create",
  "external": true,
  "_external_doc": "This template is the place for a real camera or device. true = an instance works with something outside the backend: a device, a PLC, the network, another system, files of its own. An offline replay never starts such a plugin. Keep it right when the code changes.",
  "has_ui": true,
  "manifest": {
    "switch": "source",
    "inputs": [],
    "outputs": [{ "key": "frame", "type": "image" }, { "key": "seq", "type": "int" }]
  },
  "contributes": {
    "panel": { "entry": "ui/index.html" }
  }
}
