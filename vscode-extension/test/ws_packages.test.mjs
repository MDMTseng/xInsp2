import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withBackend } from './helpers/client.mjs';

test('project packages compile, report ABI refusal and shadow global plugins until project switch', async () => {
    const example = fileURLToPath(new URL('../../toolbox/_packages/example_pkg', import.meta.url));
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
            name: 'binary', version: '1.0.0', abi: '12', plugins: ['golden'],
            contracts: { produces: [], consumes: ['xi.package_probe/1'] }
        });
        manifest(join(prebuilt, 'golden'), 'plugin.json', {
            name: 'package_golden', dll: 'golden_plugin.dll', prebuilt: true
        });
        cpSync(join(base, '..', 'Release', 'golden_plugin.dll'), join(prebuilt, 'golden', 'golden_plugin.dll'));
        const global = join(base, 'global');
        manifest(join(global, 'zzz'), 'package.json', {
            name: 'later', version: '1.0.0', abi: '12', plugins: ['tool']
        });
        manifest(join(global, 'zzz', 'tool'), 'plugin.json', { name: 'package_probe', build: 'cmake' });
        manifest(join(global, 'loose'), 'plugin.json', {
            name: 'loose', contracts: { produces: ['xi.unused_probe/1'], consumes: [] }
        });
        manifest(join(global, 'aaa'), 'package.json', {
            name: 'fallback', version: '1.0.0', abi: '12', plugins: ['tool']
        });
        manifest(join(global, 'aaa', 'tool'), 'plugin.json', { name: 'package_probe', build: 'cmake' });
        const cwd = join(base, 'cwd');
        mkdirSync(cwd);
        await withBackend(async c => {
            let id = 0;
            const logs = [];
            async function command(name, args = {}) {
                c.send({ type: 'cmd', name, id: ++id, args });
                for (;;) {
                    const m = await c.nextText(90000);
                    if (m.type === 'log') logs.push(m);
                    if (m.type === 'rsp' && m.id === id) {
                        assert.ok(m.ok, m.error);
                        return m;
                    }
                }
            }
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
            assert.match(refused.errors[0], />=99.*host ABI 12/);
            assert.equal(logs.filter(l => l.level === 'error' && /future.*>=99.*host ABI 12/.test(l.msg)).length, 1);
            await command('open_project', { path: other });
            const restored = await command('list_plugins');
            assert.equal(restored.data.find(p => p.name === 'package_probe')?.origin, 'global');
            assert.ok(restored.packages.find(p => p.name === 'fallback').ok);
            assert.ok(!restored.packages.some(p => p.name === 'future'));
        }, { cwd });
    } finally {
        rmSync(base, { recursive: true, force: true, maxRetries: 5 });
    }
});
