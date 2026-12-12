// step_map_lang.cjs — language parameter of the step map E2E suites (D14).
// The launchers (runStepMap{Panel,Editor,Live}.mjs) run each suite once per
// language, passing STEP_MAP_LANG = zh-TW | en; a suite sets the setting
// `xinsp2.stepMap.language` to it, asserts the texts through the shared table
// (ui-components/src/step-i18n.mjs, so expectations never drift from the UI),
// and flips to the other language once to prove the switch is live.
const vscode = require('vscode');
const path = require('path');
const { pathToFileURL } = require('url');

const REPO = path.resolve(__dirname, '..', '..', '..');
const LANG = process.env.STEP_MAP_LANG === 'en' ? 'en' : 'zh-TW';
const other = (l) => (l === 'en' ? 'zh-TW' : 'en');
const reEsc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let mod;
async function i18n() {
    mod ??= await import(pathToFileURL(path.join(REPO, 'ui-components', 'src', 'step-i18n.mjs')).href);
    return mod;
}
/** `T(lang)(key, args)`: the UI string the extension should show. */
async function translator(lang) { const { t } = await i18n(); return (k, a) => t(lang, k, a); }

/** Set `xinsp2.stepMap.language` (user settings unless `target` says otherwise) and wait until the host applied it. */
async function setLang(lang, host, ms = 5000, target = vscode.ConfigurationTarget.Global) {
    await vscode.workspace.getConfiguration('xinsp2.stepMap').update('language', lang, target);
    const t0 = Date.now();
    while (host && host.lang !== lang) {
        if (Date.now() - t0 > ms) throw new Error(`host.lang stayed ${host.lang}, wanted ${lang}`);
        await sleep(50);
    }
}

module.exports = { LANG, other, reEsc, i18n, translator, setLang };
