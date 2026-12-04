import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { build } from '../scripts/build.mjs';
import { publicDir, distDir, assets } from '../scripts/paths.mjs';

test('production build contains only intended assets with current content hashes', async () => {
  await build();
  assert.deepEqual((await readdir(distDir)).sort(), [...assets].sort());
  const html = await readFile(resolve(distDir, 'index.html'), 'utf8');
  assert.ok(!/audit|qa-status|127\.0\.0\.1|localhost/.test(html));
  for (const [, url] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const resource = new URL(url);
    assert.equal(resource.origin, 'https://form-lumatl.gagarinuletelnalunu123.workers.dev');
    const path = resource.pathname, query = resource.search.slice(1);
    const hash = createHash('sha256').update(await readFile(resolve(publicDir, path.replace(/^\//, '')))).digest('hex').slice(0, 10);
    assert.equal(query, `v=${hash}`, path);
  }
  for (const asset of assets.filter(name => name !== 'index.html')) {
    assert.deepEqual(await readFile(resolve(distDir, asset)), await readFile(resolve(publicDir, asset)), asset);
  }
});
