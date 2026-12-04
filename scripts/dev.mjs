import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { publicDir, distDir } from './paths.mjs';

const preview = process.argv.includes('--dist');
const directory = preview ? distDir : publicDir;
const portIndex = process.argv.indexOf('--port');
const port = Number(portIndex < 0 ? 4173 : process.argv[portIndex + 1]);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid --port');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return; }
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(directory, '.' + (pathname === '/' ? '/index.html' : pathname));
    const relative = file.startsWith(directory + sep) && !['/_headers', '/_redirects'].includes(pathname);
    let status = 200, body, extension = extname(file);
    if (relative && (await stat(file).catch(() => null))?.isFile()) body = await readFile(file);
    else { status = 404; body = await readFile(resolve(directory, '404.html')); extension = '.html'; }
    response.writeHead(status, {
      'Content-Type': `${types[extension] || 'application/octet-stream'}; charset=utf-8`,
      'Content-Length': body.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch { response.writeHead(400); response.end('Bad request'); }
});
server.listen(port, '127.0.0.1', () => console.log(`form: http://127.0.0.1:${server.address().port} (${preview ? 'dist' : 'public'})`));
