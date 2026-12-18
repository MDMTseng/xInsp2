import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withBackend } from './helpers/client.mjs';
import { parseAbi } from '../../tools/compat_manifest.mjs';

const ABI = String(parseAbi().version);   // the host's XI_ABI_VERSION, never a literal

const example = fileURLToPath(new URL('../../toolbox/_packages/example_pkg', import.meta.url));

function commands(c, logs = []) {
    let id = 0;
    return async function command(name, args = {}) {
        c.send({ type: 'cmd', name, id: ++id, args });
        for (;;) {
            const m = await c.nextText(90000);
            if (m.type === 'log') logs.push(m);
            if (m.type === 'rsp' && m.id === id) {
                assert.ok(m.ok, m.error);
                return m;
            }
        }
    };
}

test('parallel project plugin builds leave no compiler PDB in a shared cwd', async () => {
    const cwd = mkdtempSync(fileURLToPath(new URL('../../backend/build/shared cwd-', import.meta.url)));
    async function compile(client, name) {
        const path = join(cwd, name);
        cpSync(example, join(path, 'packages', 'example'), { recursive: true });
        writeFileSync(join(path, 'project.json'), JSON.stringify({ name, plugin_dirs: ['./packages'] }));
        const command = commands(client);
        await command('open_project', { path });
        const { data } = await command('list_plugins');
        assert.ok(data.some(p => p.name === 'package_probe' && p.origin === 'project' && p.loaded));
        if (process.platform === 'win32') {
            const files = readdirSync(join(path, 'packages', 'example', 'probe', 'build'));
            const dll = files.find(f => /^plugin_v\d+\.dll$/i.test(f));
            assert.ok(dll, files.join(', '));
            assert.deepEqual(files.filter(f => /\.pdb$/i.test(f)), [dll.replace(/\.dll$/i, '.pdb')]);
        }
    }
    try {
        await withBackend(a => withBackend(async b => {
            await Promise.all([compile(a, 'first'), compile(b, 'second')]);
            assert.deepEqual(readdirSync(cwd).filter(f => /\.pdb$/i.test(f)), []);
        }, { cwd }), { cwd });
    } finally {
        rmSync(cwd, { recursive: true, force: true, maxRetries: 5 });
    }
});

test('project packages compile, report ABI refusal and shadow global plugins until project switch', async () => {
    const base = mkdtempSync(fileURLToPath(new URL('../../backend/build/pkg-test-', import.meta.url)));
    const project = join(base, 'project');
    const other = join(base, 'other');
    const manifest = (folder, file, data) => {
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, file), JSON.stringify(data));
    };
    try {
        manifest(other, 'project.json', { name: 'empty' });
        manifest(project, 'project.json', {
            name: 'probe', plugin_dirs: ['./packages'],
            plugins: { bypass: { path: 'future/tool' } }
        });
        cpSync(example, join(project, 'packages', 'example'), { recursive: true });
        const bad = join(project, 'packages', 'future');
        manifest(bad, 'package.json', { name: 'future', version: '1.0.0', abi: '>=99', plugins: ['tool'] });
        manifest(join(bad, 'tool'), 'plugin.json', { name: 'future_tool', build: 'cmake' });
        const prebuilt = join(project, 'packages', 'binary');
        manifest(prebuilt, 'package.json', {
            name: 'binary', version: '1.0.0', abi: ABI, plugins: ['golden'],
            contracts: { produces: [], consumes: ['xi.package_probe/1'] }
        });
        manifest(join(prebuilt, 'golden'), 'plugin.json', {
            name: 'package_golden', dll: 'golden_plugin.dll', prebuilt: true
        });
        cpSync(join(base, '..', 'Release', 'golden_plugin.dll'), join(prebuilt, 'golden', 'golden_plugin.dll'));
        const global = join(base, 'global');
        manifest(join(global, 'zzz'), 'package.json', {
            name: 'later', version: '1.0.0', abi: ABI, plugins: ['tool']
        });
        manifest(join(global, 'zzz', 'tool'), 'plugin.json', { name: 'package_probe', build: 'cmake' });
        manifest(join(global, 'loose'), 'plugin.json', {
            name: 'loose', contracts: { produces: ['xi.unused_probe/1'], consumes: [] }
        });
        manifest(join(global, 'aaa'), 'package.json', {
            name: 'fallback', version: '1.0.0', abi: ABI, plugins: ['tool']
        });
        manifest(join(global, 'aaa', 'tool'), 'plugin.json', { name: 'package_probe', build: 'cmake' });
        await withBackend(async c => {
            const logs = [];
            const command = commands(c, logs);
            await command('rescan_plugins', { dir: global });
            const initial = await command('list_plugins');
            assert.ok(initial.packages.find(p => p.name === 'fallback').ok);
            assert.match(initial.packages.find(p => p.name === 'later').errors[0], /duplicate plugin/);
            assert.ok(logs.some(l => l.level === 'info' && l.msg.includes('xi.unused_probe/1')));
            await command('open_project', { path: project });
            const { data, packages } = await command('list_plugins');
            const probe = data.find(p => p.name === 'package_probe');
            assert.equal(probe?.origin, 'project', JSON.stringify(logs));
            assert.equal(probe.loaded, true);
            assert.ok(data.find(p => p.name === 'package_golden')?.loaded);
            assert.ok(logs.some(l => l.level === 'warn' && l.msg.includes('xi.package_probe/1')));
            assert.ok(!data.some(p => p.name === 'future_tool'));
            assert.ok(packages.find(p => p.name === 'example_pkg').ok);
            assert.match(packages.find(p => p.name === 'fallback').errors[0], /duplicate plugin/);
            const refused = packages.find(p => p.name === 'future');
            assert.equal(refused.ok, false);
            assert.match(refused.errors[0], new RegExp(`>=99.*host ABI ${ABI}`));
            assert.equal(logs.filter(l => l.level === 'error' && new RegExp(`future.*>=99.*host ABI ${ABI}`).test(l.msg)).length, 1);
            await command('open_project', { path: other });
            const restored = await command('list_plugins');
            assert.equal(restored.data.find(p => p.name === 'package_probe')?.origin, 'global');
            assert.ok(restored.packages.find(p => p.name === 'fallback').ok);
            assert.ok(!restored.packages.some(p => p.name === 'future'));
        });
    } finally {
        rmSync(base, { recursive: true, force: true, maxRetries: 5 });
    }
});

test('get_asset serves what a loaded package lists, by hash; a compiled plugin reports its pluginlets', async () => {
    const base = mkdtempSync(fileURLToPath(new URL('../../backend/build/pkg-files-', import.meta.url)));
    const project = join(base, 'project'), pkg = join(project, 'packages', 'example');
    const file = join(pkg, 'plets/min_size/dist/min_size.mjs');
    const sha = (b) => createHash('sha256').update(b).digest('hex');
    try {
        cpSync(example, pkg, { recursive: true, filter: (f) => !/[\\/]build$/.test(f) });
        const refused = join(project, 'packages', 'future');
        cpSync(join(pkg, 'plets'), join(refused, 'plets'), { recursive: true });
        writeFileSync(join(refused, 'package.json'), JSON.stringify({ name: 'future', version: '1.0.0', abi: '>=99', plets: ['plets/min_size'] }));
        writeFileSync(join(project, 'project.json'), JSON.stringify({ name: 'files', plugin_dirs: ['./packages'] }));
        const global = join(base, 'global');
        cpSync(join(pkg, 'plets'), join(global, 'shared', 'plets'), { recursive: true });
        writeFileSync(join(global, 'shared', 'package.json'), JSON.stringify({ name: 'shared', version: '1.0.0', abi: ABI, assets: ['plets/min_size/pluginlet.json'] }));
        await withBackend(async c => {
            const command = commands(c);
            const get = (name, args = {}) => command('get_asset', { package: 'example_pkg', name, ...args }).then((m) => m.data);
            const no = (name, why, args) => assert.rejects(get(name, args), (e) => why.test(e.message) || assert.fail(e.message));
            const artifact = 'plets/min_size/dist/min_size.mjs';

            // A package of the machine, with no project open. Only the one file is listed.
            await command('rescan_plugins', { dir: global });
            assert.ok((await get('plets/min_size/pluginlet.json', { package: 'shared', offset: 0 })).bytes);
            await no(artifact, /does not list/, { package: 'shared' });
            await no(artifact, /no package 'example_pkg' is loaded/);

            await command('open_project', { path: project });
            const { data, packages } = await command('list_plugins');
            assert.deepEqual(packages.find(p => p.name === 'example_pkg').plets, ['plets/min_size']);
            assert.deepEqual(data.find(p => p.name === 'package_probe').pluginlets, ['min_size'], 'a plugin compiled from source');

            const one = readFileSync(file);
            const facts = await get(artifact, { length: 0 });
            assert.deepEqual([facts.sha256, facts.size, facts.layer, 'bytes' in facts], [sha(one), one.length, 'package', false]);
            assert.deepEqual(readFileSync(facts.path), one, 'a client on this machine gets a path');
            const first = await get(artifact, { offset: 0, length: 1000 });
            assert.equal(first.next_offset, 1000);

            // The package is updated while a client reads: the rest is of the version it began.
            const two = Buffer.from('export function mount() { return {}; }\n');
            writeFileSync(file, two);
            const rest = await get(artifact, { offset: 1000, sha256: first.sha256 });
            assert.deepEqual(Buffer.concat([first, rest].map((p) => Buffer.from(p.bytes, 'base64'))), one);
            assert.equal((await get(artifact, { length: 0 })).sha256, sha(two), 'and the next one is the new file');
            await no(artifact, /no longer has the content 000000000000/, { sha256: '0'.repeat(64), offset: 0 });

            for (const name of ['package.json', 'probe/plugin.cpp', 'plets/other/x.mjs'])
                await no(name, /does not list/);
            for (const name of ['plets/min_size/../../package.json', '../example/package.json', 'C:/x', '/x', ''])
                await no(name, /bad asset name/);
            await no('plets/min_size/dist/gone.mjs', /file 'plets\/min_size\/dist\/gone\.mjs' of package 'example_pkg' does not exist/);
            await no('plets/min_size/dist', /cannot be read/);   // a folder
            await no('plets/min_size/pluginlet.json', /'future' has an error: requires ABI/, { package: 'future' });
            if (process.platform === 'win32') await no('plets/min_size/dist/MIN_SIZE.mjs', /differs only in case/);
            await assert.rejects(command('put_asset', { package: 'example_pkg', name: artifact, bytes: 'eA==' }), /read-only/);
            assert.deepEqual(readFileSync(file), two);

            // pluginlets follow plugin.json on a recompile too.
            const manifest = join(pkg, 'probe', 'plugin.json');
            writeFileSync(manifest, JSON.stringify({ ...JSON.parse(readFileSync(manifest)), pluginlets: ['min_size', 'controls'] }));
            await command('recompile_project_plugin', { plugin: 'package_probe' });
            const again = await command('list_plugins');
            assert.deepEqual(again.data.find(p => p.name === 'package_probe').pluginlets, ['min_size', 'controls']);
        });
    } finally {
        rmSync(base, { recursive: true, force: true, maxRetries: 5 });
    }
});
