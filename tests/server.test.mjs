import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { get } from 'node:http';
import { root } from '../scripts/paths.mjs';

function request(port, path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = get({ hostname: '127.0.0.1', port, path, method }, res => {
      const chunks = [];res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() }));
    });req.on('error', reject);
  });
}
test('local server serves the app and confines access to public files', { timeout: 10000 }, async t => {
  const child = spawn(process.execPath, ['scripts/dev.mjs', '--port', '0'], { cwd: root });
  t.after(() => child.kill());
  const port = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.stdout.on('data', data => { const match = String(data).match(/127\.0\.0\.1:(\d+)/);if (match) resolve(Number(match[1])); });
    child.once('exit', code => reject(new Error(`Server exited: ${code}`)));
  });
  const home = await request(port, '/');assert.equal(home.status, 200);assert.match(home.body, /form — списки дел/);
  const css = await request(port, '/responsive.css');assert.equal(css.status, 200);assert.match(css.headers['content-type'], /^text\/css/);
  for (const path of ['/_headers', '/_redirects', '/package.json', '/cloudflare/dns-beget-before.txt', '/%2e%2e%2fpackage.json']) {
    assert.equal((await request(port, path)).status, 404, path);
  }
  assert.equal((await request(port, '/%invalid')).status, 400);
  assert.equal((await request(port, '/', 'POST')).status, 405);
  assert.equal((await request(port, '/', 'HEAD')).body, '');
});
