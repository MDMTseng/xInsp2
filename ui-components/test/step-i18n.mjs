// step-i18n.mjs — the Step Map string tables (D14) stay complete and in step:
//   * both locales have the same keys, none empty, the same {placeholders};
//   * every key the views use (panel, shell, host, CodeLens, scan, model, HMI)
//     exists in both locales;
//   * no Chinese text is left in the UI code itself (it all lives in the table);
//   * resolveLang: setting + VS Code / browser language → zh-TW | en.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { STRINGS, LANGS, t, resolveLang, langOf, placeholders, warningText, statusWords } from "../src/step-i18n.mjs";
import { scanSources } from "../src/step-scan.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "..", "..");

/** Every file that renders Step Map UI text. */
const SOURCES = [
  "ui-components/src/step-model.mjs",
  "ui-components/src/step-scan.mjs",
  "ui-components/src/components/xi-step-map.mjs",
  "ui-components/src/dashboard/cards.mjs",
  "vscode-extension/media/step-map/panel.mjs",
  "vscode-extension/media/step-map/shell.mjs",
  "vscode-extension/src/stepMapLens.ts",
  "vscode-extension/src/stepMapDecorations.ts",
  "vscode-extension/src/stepMapDiagnostics.ts",
  "vscode-extension/src/stepMapPanel.ts",
  "vscode-extension/src/stepMapHost.ts",
];
const PREFIXES = "status|rule|sep|why|verdict|panel|shell|bar|conn|banner|empty|ov|node|frame|route|replay|det|host|lens|scan|hmi";
/** Keys built at run time from a status / kind (template literals the regex cannot see). */
const DYNAMIC = [
  ...["ok", "ng", "ran", "error", "notrun", "none", "unknown", "stale", "idle", "future"].map((s) => `status.${s}`),
  ...["ok", "ng", "ran", "error"].map((s) => `lens.${s}`),
  ...["ok", "ng", "none"].map((s) => `hmi.${s}`),
  ...["staleWaiting", "downStale", "down", "live", "waiting", "fed", "connecting", "noSource"].map((s) => `hmi.pill.${s}`),
  ...["stale", "crashed", "summary", "trunc"].map((s) => `node.why.${s}`),
  ...["stale", "crashed", "summary", "trunc"].map((s) => `why.${s}`),
];

test("both locales have the same keys, none empty", () => {
  for (const l of LANGS) for (const o of LANGS) {
    const missing = Object.keys(STRINGS[o]).filter((k) => !(k in STRINGS[l]));
    assert.deepEqual(missing, [], `keys in ${o} missing from ${l}`);
  }
  // empty is allowed only where it is a deliberate spacing difference
  const EMPTY_OK = new Set(["lens.underGap"]);
  for (const l of LANGS) for (const [k, v] of Object.entries(STRINGS[l]))
    assert.ok(typeof v === "string" && (v.length > 0 || EMPTY_OK.has(k)), `${l} ${k} is empty`);
});

test("both locales use the same {placeholders} per key", () => {
  for (const k of Object.keys(STRINGS["zh-TW"]))
    assert.deepEqual(placeholders(STRINGS.en[k]), placeholders(STRINGS["zh-TW"][k]), `placeholders differ for ${k}`);
});

test("every key the UI code uses exists in both locales", () => {
  const re = new RegExp(`['"\`]((?:${PREFIXES})\\.[A-Za-z][\\w.]*)['"\`]`, "g");
  const used = new Set(DYNAMIC);
  for (const f of SOURCES) {
    const src = readFileSync(resolve(REPO, f), "utf8");
    for (const m of src.matchAll(re)) used.add(m[1]);
  }
  // settings / ids that share a prefix but are not strings
  for (const id of ["panel.mjs", "shell.mjs", "panel.css", "panel.js", "scan.stale"]) used.delete(id);   // file names, message fields
  const missing = [];
  for (const k of used) for (const l of LANGS) if (!(k in STRINGS[l])) missing.push(`${l}:${k}`);
  assert.deepEqual(missing, [], "keys used by the UI but missing from a table");
  assert.ok(used.size > 150, `found ${used.size} keys in use`);
});

test("no Chinese UI text left in the UI code (it all lives in step-i18n.mjs)", () => {
  const CJK = /[一-鿿　-〿！-～]/;
  const bad = [];
  for (const f of SOURCES) {
    readFileSync(resolve(REPO, f), "utf8").split("\n").forEach((line, i) => {
      const s = line.trim();
      if (s.startsWith("//") || s.startsWith("*") || s.startsWith("/*")) return;
      const code = line.replace(/\s\/\/ .*$/, "");      // trailing comment
      if (CJK.test(code)) bad.push(`${f}:${i + 1}: ${s.slice(0, 100)}`);
    });
  }
  assert.deepEqual(bad, []);
});

test("resolveLang: auto follows the environment (zh-* → zh-TW, else en); explicit wins", () => {
  assert.equal(resolveLang("auto", "zh-tw"), "zh-TW");
  assert.equal(resolveLang("auto", "zh-cn"), "zh-TW");
  assert.equal(resolveLang("auto", "zh-Hant-TW"), "zh-TW");
  assert.equal(resolveLang("auto", "en"), "en");
  assert.equal(resolveLang("auto", "ja"), "en");
  assert.equal(resolveLang(undefined, "de-DE"), "en");
  assert.equal(resolveLang("en", "zh-tw"), "en");
  assert.equal(resolveLang("zh-TW", "en-US"), "zh-TW");
  assert.equal(langOf(""), "en");
});

test("t: placeholders, nested messages, literal braces, unknown key", () => {
  assert.equal(t("en", "banner.moved", { n: 3 }), "Line numbers differ from the trace (3 steps)");
  assert.equal(t("zh-TW", "banner.moved", { n: 3 }), "掃描與執行紀錄的行號不同（3 步）");
  assert.equal(t("en", "scan.nameStep", { name: "量測", problem: { key: "scan.name.spaces" } }), "Step “量測”: the name has leading or trailing spaces");
  assert.match(t("en", "scan.eachForm"), /\{ … \}/, "code braces stay literal");
  assert.equal(t("en", "no.such.key"), "no.such.key");
  assert.equal(t("en-US", "status.notrun"), "Not run");
  assert.equal(statusWords("zh-TW").notrun, "本次未執行");
});

test("scan warnings carry key + args and re-render in either language; names untouched", () => {
  const scan = scanSources([{ file: "inspect.cpp", text: 'void f(){ XI_TRACE_RUN(); XI_STEP("取像"); XI_STEP("取像"); for (int i=0;i<2;i++) { XI_STEP("迴圈步驟"); } }' }], { lang: "en" });
  const w = scan.warnings.find((x) => x.code === "marker-in-loop");
  assert.ok(w && w.key === "scan.markerInLoop");
  assert.match(w.msg, /^Step “迴圈步驟” is in a plain loop/);
  assert.match(warningText(w, "zh-TW"), /^步驟「迴圈步驟」在一般迴圈裡/);
  for (const x of scan.warnings) assert.ok(x.key && STRINGS.en[x.key] && STRINGS["zh-TW"][x.key], `warning ${x.code} has a known key`);
  const zh = scanSources([{ file: "inspect.cpp", text: 'void f(){ XI_TRACE_RUN(); for (int i=0;i<2;i++) { XI_STEP("a"); } }' }]);
  assert.match(zh.warnings[0].msg, /一般迴圈/, "default language is zh-TW (the original wording)");
});
