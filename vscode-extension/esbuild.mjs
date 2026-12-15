import * as esbuild from 'esbuild';

const watch = process.argv.includes('--watch');

const ctx = await esbuild.context({
    entryPoints: ['src/extension.ts'],
    bundle: true,
    outfile: 'out/extension.js',
    external: ['vscode'],
    format: 'cjs',
    platform: 'node',
    target: 'node18',
    sourcemap: true,
    minify: !watch,
});

// The step map webview (media/step-map/panel.mjs + the shared model in
// ui-components/src/step-model.mjs and the decoder step-trace.mjs) → one
// browser bundle served from out/step-map/ (stepMapPanel.ts).
const panel = await esbuild.context({
    entryPoints: ['media/step-map/panel.mjs'],
    bundle: true,
    outfile: 'out/step-map/panel.js',
    format: 'iife',
    platform: 'browser',
    target: 'chrome108',
    sourcemap: true,
    minify: !watch,
});

// The instance settings + history webview (instanceConfigPanel.ts).
const config = await esbuild.context({
    entryPoints: ['media/instance-config/panel.mjs'],
    bundle: true,
    outfile: 'out/instance-config/panel.js',
    format: 'iife',
    platform: 'browser',
    target: 'chrome108',
    sourcemap: true,
    minify: !watch,
});

if (watch) {
    await ctx.watch();
    await panel.watch();
    await config.watch();
    console.log('[esbuild] watching...');
} else {
    await ctx.rebuild();
    await ctx.dispose();
    await panel.rebuild();
    await panel.dispose();
    await config.rebuild();
    await config.dispose();
    console.log('[esbuild] done');
}
