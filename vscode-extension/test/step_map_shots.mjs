// step_map_shots.mjs — deterministic screenshots of the step map panel (P2b)
// for visual review: docs/screenshots/step_map/p2b_<state>_<theme>[_<width>].png
//
// The REAL webview (media/step-map/shell.mjs + panel.css + panel.mjs bundled
// with esbuild, exactly as the extension builds it) runs in Chromium with
// VS Code theme variables injected (Dark Modern / Light Modern / High
// Contrast) and a stubbed acquireVsCodeApi; the host messages are posted the
// way stepMapPanel.ts posts them (init / scan / trace / select …).
// Data: helpers/step_map_scenarios.mjs (shared fixtures + generated cases).
//
// Also audits every status ink on screen: WCAG contrast against the composited
// background must be ≥ 4.5:1 (D11). Failures are printed and fail the run.
//
//   node --experimental-strip-types test/step_map_shots.mjs [outDir] [--only=<state>] [--lang=zh-TW|en]
// --lang (D14) renders the panel in that UI language; a non-default language
// names the files p2b_<state>_<theme>[_<width>]_<lang>.png.
// Needs ui-components/node_modules (Playwright + its Chromium).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { renderStepMapHtml } from '../media/step-map/shell.mjs';
import * as SC from './helpers/step_map_scenarios.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXT = path.resolve(HERE, '..');
const REPO = path.resolve(EXT, '..');
const args = process.argv.slice(2);
const OUT = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(REPO, 'docs', 'screenshots', 'step_map'));
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').slice(7);
const LANG = (args.find((a) => a.startsWith('--lang=')) || '--lang=zh-TW').slice(7) === 'en' ? 'en' : 'zh-TW';
const SUFFIX = LANG === 'zh-TW' ? '' : `_${LANG}`;
mkdirSync(OUT, { recursive: true });
const require = createRequire(path.join(REPO, 'ui-components', 'package.json'));
const { chromium } = require('playwright');

const bundle = (await esbuild.build({ entryPoints: [path.join(EXT, 'media/step-map/panel.mjs')], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'chrome108' })).outputFiles[0].text;
const css = readFileSync(path.join(EXT, 'media/step-map/panel.css'), 'utf8');

// ---- VS Code theme variable sets (subset the panel reads) -----------------
const FONT = { '--vscode-font-family': '"Segoe WPC", "Segoe UI", "Microsoft JhengHei", sans-serif',
    '--vscode-font-size': '13px', '--vscode-editor-font-family': 'Consolas, "Courier New", monospace' };
export const THEMES = {
    dark: { cls: 'vscode-dark', vars: { ...FONT, '--vscode-foreground': '#cccccc', '--vscode-editor-background': '#1f1f1f',
        '--vscode-editorWidget-background': '#202020', '--vscode-widget-border': '#313131', '--vscode-panel-border': '#2b2b2b',
        '--vscode-descriptionForeground': '#9d9d9d', '--vscode-focusBorder': '#0078d4', '--vscode-button-secondaryBackground': '#313131',
        '--vscode-button-secondaryForeground': '#cccccc', '--vscode-button-secondaryHoverBackground': '#3c3c3c',
        '--vscode-button-border': '#ffffff12', '--vscode-dropdown-background': '#313131', '--vscode-dropdown-foreground': '#cccccc' } },
    light: { cls: 'vscode-light', vars: { ...FONT, '--vscode-foreground': '#3b3b3b', '--vscode-editor-background': '#ffffff',
        '--vscode-editorWidget-background': '#f8f8f8', '--vscode-widget-border': '#e5e5e5', '--vscode-panel-border': '#e5e5e5',
        '--vscode-descriptionForeground': '#3b3b3b', '--vscode-focusBorder': '#005fb8', '--vscode-button-secondaryBackground': '#e5e5e5',
        '--vscode-button-secondaryForeground': '#3b3b3b', '--vscode-button-secondaryHoverBackground': '#cccccc',
        '--vscode-button-border': '#0000001a', '--vscode-dropdown-background': '#ffffff', '--vscode-dropdown-foreground': '#3b3b3b' } },
    hc: { cls: 'vscode-high-contrast', vars: { ...FONT, '--vscode-foreground': '#ffffff', '--vscode-editor-background': '#000000',
        '--vscode-editorWidget-background': '#0c141f', '--vscode-widget-border': '#6fc3df', '--vscode-panel-border': '#6fc3df',
        '--vscode-contrastBorder': '#6fc3df', '--vscode-contrastActiveBorder': '#f38518',
        '--vscode-descriptionForeground': '#ffffffb3', '--vscode-focusBorder': '#f38518', '--vscode-button-secondaryBackground': '#000000',
        '--vscode-button-secondaryForeground': '#ffffff', '--vscode-button-border': '#6fc3df',
        '--vscode-dropdown-background': '#000000', '--vscode-dropdown-foreground': '#ffffff' } },
};

// ---- states: scenario + what the "host" and the "user" do -------------------
const init = (s, extra = {}) => ({ type: 'init', file: s.scan.file, scan: s.scan, trace: s.trace || undefined, layout: s.layout || undefined, conn: 'live', lang: LANG, ...extra });
const STATES = {
    'no-script':   { msgs: () => [{ type: 'init', file: '', scan: { v: 1, file: '', files: [], steps: [], scopes: [], items: [], uses: [], warnings: [] }, conn: 'idle', lang: LANG }] },
    'no-markers':  { msgs: () => [{ type: 'init', file: 'inspect.cpp', scan: SC.fullScan({ steps: [] }), conn: 'live', lang: LANG }] },
    'overview':    { msgs: () => [init(SC.overview())] },
    'scanned':     { msgs: () => { const s = SC.sample(); return [init({ ...s, trace: null })]; } },
    'ok':          { msgs: () => [init(SC.sampleOk())] },
    'ng':          { msgs: () => [init(SC.sample())] },
    'amber':       { msgs: () => [init(SC.amber())] },
    'aborted':     { msgs: () => [init(SC.crash())] },
    'trunc':       { msgs: () => [init(SC.trunc())] },
    'stale':       { msgs: () => { const s = SC.stale(); return [init(s), { type: 'scan', file: s.scan.file, scan: s.scan, stale: true }]; } },
    'disconnected': { msgs: () => [init(SC.sample()), { type: 'conn', conn: 'stale' }] },
    'helper':      { msgs: () => [init(SC.helper())], act: (m) => m.select('判定寬度') },
    'async':       { msgs: () => [init(SC.asyncRun())], act: (m) => m.select('背景存檔') },
    'branches':    { msgs: () => [init(SC.branches())], act: (m) => { m.S.route = true; m.render(); } },
    'big':         { msgs: () => [init(SC.big())] },
    'big-zoom':    { msgs: () => [init(SC.big())], act: (m) => { m.applyZoom(1); window.postMessage({ type: 'select', tpl: 'slot/part/判定零件', reveal: true, from: 'codelens' }, '*'); } },
    'route':       { msgs: () => [init(SC.sample())], act: (m) => { m.S.route = true; m.render(); } },
    'replay':      { msgs: () => [init(SC.sample())], act: (m) => { m.goto(12); m.nav('iterNext'); } },
    'replay-big':  { msgs: () => [init(SC.big())], act: (m) => { m.goto(420); } },
    'held':        { msgs: () => [init(SC.sample())], act: (m) => { m.goto(5); window.postMessage({ type: 'trace', trace: { ...m.S.wire, run: 1047, run_uid: 'x-1047' }, origin: 'live' }, '*'); } },
    // Tab walks the toolbar (5 chips + 4 buttons) and then the nodes in code order;
    // Alt+↓ moves the focused node (定位口袋) by 8 px twice.
    'keyboard':    { msgs: () => [init(SC.sample())], keys: [...Array(12).fill('Tab'), 'Alt+ArrowDown', 'Alt+ArrowDown'] },
    // → enters replay at the first position; Shift+→ walks the same step to the next iteration
    'keyboard-replay': { msgs: () => [init(SC.sample())], keys: ['ArrowRight', 'ArrowRight', 'ArrowRight', 'Shift+ArrowRight', 'Control+ArrowRight'] },
};
const WIDTHS = { default: 1000, narrow: 720, wide: 1500 };
const SIZED = ['ng', 'big', 'replay'];

function page(theme) {
    const th = THEMES[theme];
    const vars = Object.entries(th.vars).map(([k, v]) => `${k}:${v}`).join(';');
    const html = renderStepMapHtml({ cspSource: 'http://shots.local', nonce: 'SHOT', cssUri: 'http://shots.local/panel.css', jsUri: 'http://shots.local/panel.js', lang: LANG });
    const boot = `<script nonce="SHOT">window.__posted=[];window.acquireVsCodeApi=()=>({postMessage(m){window.__posted.push(m)},setState(){},getState(){return undefined}});
      document.documentElement.setAttribute('style', ${JSON.stringify(vars)});
      addEventListener('DOMContentLoaded',()=>document.body.classList.add(${JSON.stringify(th.cls)}));</script>`;
    return html.replace('</head>', boot + '</head>');
}

// WCAG contrast of every status ink against its composited background.
const AUDIT = () => {
    const parse = (c) => {
        let m = /rgba?\(([^)]+)\)/.exec(c);
        if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
        m = /color\(srgb ([^)]+)\)/.exec(c);
        if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; }
        return [0, 0, 0, 0];
    };
    const over = (top, bot) => { const a = top[3] + bot[3] * (1 - top[3]); if (!a) return [0, 0, 0, 0]; return [0, 1, 2].map((i) => (top[i] * top[3] + bot[i] * bot[3] * (1 - top[3])) / a).concat(a); };
    const bgOf = (el) => {
        const layers = [];
        for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; }
        let acc = parse(getComputedStyle(document.body).backgroundColor);
        for (const l of layers.reverse()) acc = over(l, acc);
        return acc;
    };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const bad = []; let min = 99, n = 0;
    for (const el of document.querySelectorAll('.ink, .stw, .vd, .kv.bad .v, .kv.good .v, .chip, .gl, #banner .w b, .pill, .node .sub, .node .t .nm, .muted')) {
        if (!el.offsetParent || !el.textContent.trim()) continue;
        if (el.closest('.dim')) continue;           // dimmed future nodes are intentionally faint
        const fg = parse(getComputedStyle(el).color);
        const r = ratio(over(fg, bgOf(el)), bgOf(el));
        n++; min = Math.min(min, r);
        if (r < 4.5) bad.push(`${el.className} "${el.textContent.trim().slice(0, 24)}" ${r.toFixed(2)}`);
    }
    return { n, min: +min.toFixed(2), bad: bad.slice(0, 12) };
};

const browser = await chromium.launch();
const made = [], audits = [];
async function shot(state, theme, width, file) {
    const pg = await browser.newPage({ viewport: { width, height: 760 }, deviceScaleFactor: 1.5 });
    const errors = [];
    pg.on('pageerror', (e) => errors.push(String(e)));
    pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await pg.route('http://shots.local/**', (route) => {
        const u = new URL(route.request().url());
        if (u.pathname === '/') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: page(theme) });
        if (u.pathname === '/panel.css') return route.fulfill({ contentType: 'text/css; charset=utf-8', body: css });
        if (u.pathname === '/panel.js') return route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: bundle });
        return route.fulfill({ status: 404 });
    });
    await pg.goto('http://shots.local/');
    await pg.waitForFunction(() => !!window.__stepMap);
    const st = STATES[state];
    for (const m of st.msgs()) await pg.evaluate((msg) => window.postMessage(msg, '*'), m);
    await pg.waitForTimeout(150);
    if (st.act) await pg.evaluate(`(${st.act.toString()})(window.__stepMap)`);
    for (const k of st.keys || []) await pg.keyboard.press(k);
    await pg.waitForTimeout(400);
    const audit = await pg.evaluate(AUDIT);
    const overflow = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await pg.screenshot({ path: path.join(OUT, file) });
    audits.push({ file, ...audit, overflow, errors });
    await pg.close();
    made.push(file);
}

try {
    for (const theme of Object.keys(THEMES))
        for (const state of Object.keys(STATES)) {
            if (ONLY && state !== ONLY) continue;
            await shot(state, theme, WIDTHS.default, `p2b_${state}_${theme}${SUFFIX}.png`);
            if (SIZED.includes(state)) {
                await shot(state, theme, WIDTHS.narrow, `p2b_${state}_${theme}_narrow${SUFFIX}.png`);
                await shot(state, theme, WIDTHS.wide, `p2b_${state}_${theme}_wide${SUFFIX}.png`);
            }
        }
} finally { await browser.close(); }

let fail = 0;
for (const a of audits) {
    const flags = [a.bad.length ? `contrast<4.5 ×${a.bad.length}` : '', a.overflow ? 'PAGE-OVERFLOW' : '', a.errors.length ? `errors ×${a.errors.length}` : ''].filter(Boolean);
    if (flags.length) { fail++; console.log(`✗ ${a.file}: ${flags.join(', ')}`); for (const b of a.bad) console.log('    ', b); for (const e of a.errors) console.log('    ', e); }
}
writeFileSync(path.join(OUT, `p2b_audit${SUFFIX}.json`), JSON.stringify(audits, null, 1));
console.log(`${made.length} screenshots → ${OUT}; min contrast ${Math.min(...audits.map((a) => a.min))}; ${fail} with findings`);
process.exitCode = fail ? 1 : 0;
