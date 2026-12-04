import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const publicDir = resolve(root, 'public');
export const distDir = resolve(root, 'dist');
export const assets = [
  'index.html', '404.html', 'favicon.svg', '_headers', '_redirects',
  'hierarchy.css', 'responsive.css', 'ui-icons.js', 'data.js', 'hierarchy.js',
  'navigation.js', 'window-frame.js', 'sidebar-labels.js', 'scroll-rails.js',
  'ambient.js', 'lucide-LICENSE.txt',
];
