import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, publicDir, assets } from './paths.mjs';

const unexpected = (await readdir(publicDir)).filter(name => !assets.includes(name));
if (unexpected.length) throw new Error(`Unexpected public files: ${unexpected.join(', ')}`);
for (const name of assets) await readFile(resolve(publicDir, name));
const html = await readFile(resolve(publicDir, 'index.html'), 'utf8');
for (const [, url] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  if (/^(?:https?:|data:|#)/.test(url)) continue;
  const file = url.split(/[?#]/)[0].replace(/^\//, '');
  if (!assets.includes(file)) throw new Error(`Missing asset: ${url}`);
}
for (const name of ['public', 'scripts', 'tests']) {
  for (const file of await readdir(resolve(root, name))) {
    if (!/\.(?:js|mjs|cjs)$/.test(file)) continue;
    const result = spawnSync(process.execPath, ['--check', resolve(root, name, file)], { stdio: 'inherit' });
    if (result.status !== 0) process.exit(result.status || 1);
  }
}
console.log('Syntax and public asset references are valid.');
