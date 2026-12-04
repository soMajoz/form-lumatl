import { mkdir, readdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { publicDir, distDir, assets } from './paths.mjs';

export async function build() {
  // Keep the document/storage origin on lumatl.ru; serve public resources from
  // the working delivery hostname when custom-domain connections stall.
  const assetOrigin = 'https://form-lumatl.gagarinuletelnalunu123.workers.dev';
  await mkdir(distDir, { recursive: true });
  const unknown = (await readdir(distDir)).filter(name => !assets.includes(name));
  if (unknown.length) throw new Error(`Unexpected dist files: ${unknown.join(', ')}. Inspect them before rebuilding.`);
  for (const name of assets) await copyFile(resolve(publicDir, name), resolve(distDir, name));
  const html = await readFile(resolve(publicDir, 'index.html'), 'utf8');
  const references = [...html.matchAll(/\b(src|href)="([^"]+)"/g)];
  let output = html;
  for (const [match, attribute, url] of references) {
    if (/^(?:https?:|data:|#)/.test(url)) continue;
    const file = url.split(/[?#]/)[0].replace(/^\//, '');
    if (!assets.includes(file)) throw new Error(`Unknown app asset: ${url}`);
    const hash = createHash('sha256').update(await readFile(resolve(publicDir, file))).digest('hex').slice(0, 10);
    output = output.replace(match, `${attribute}="${assetOrigin}/${file}?v=${hash}"`);
  }
  await writeFile(resolve(distDir, 'index.html'), output);
  console.log(`Built ${assets.length} files in dist/`);
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) await build();
