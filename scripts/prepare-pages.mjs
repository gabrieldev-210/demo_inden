// Prepara el build de Astro para GitHub Pages en /demo_inden/
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');
const BASE_PATH = '/demo_inden';
const SITE = 'https://gabrieldev-210.github.io';
const SITE_WITH_BASE = `${SITE}${BASE_PATH}`;

async function walk(dir) {
  const files = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

const files = await walk(DIST);
let changed = 0;

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  if (!['.html', '.css', '.xml', '.txt', '.webmanifest', '.json'].includes(ext)) continue;

  const original = await fs.readFile(file, 'utf8');
  let text = original;

  if (ext === '.html') {
    // Enlaces e imágenes absolutas del sitio -> /demo_inden/...
    text = text.replace(/(href|src)="\/(?!\/|demo_inden\/)/g, `$1="${BASE_PATH}/`);
    // Estilos inline con url(/...)
    text = text.replace(/url\(\/(?!\/|demo_inden\/)/g, `url(${BASE_PATH}/`);
    // URLs absolutas de canonical, Open Graph, JSON-LD y sitemap
    text = text.replace(
      /https:\/\/gabrieldev-210\.github\.io\/([^"'\s<]*)/g,
      (match, rest) => (rest === 'demo_inden' || rest.startsWith('demo_inden/')) ? match : `${SITE_WITH_BASE}/${rest}`,
    );
  }

  if (ext === '.css') {
    text = text.replace(/url\(\/(?!\/|demo_inden\/)/g, `url(${BASE_PATH}/`);
  }

  if (ext === '.xml' || ext === '.txt') {
    text = text.replace(
      /https:\/\/gabrieldev-210\.github\.io\/([^"'\s<]*)/g,
      (match, rest) => (rest === 'demo_inden' || rest.startsWith('demo_inden/')) ? match : `${SITE_WITH_BASE}/${rest}`,
    );
  }

  if (text !== original) {
    await fs.writeFile(file, text, 'utf8');
    changed++;
  }
}

// GitHub Pages no debe procesar el sitio con Jekyll
await fs.writeFile(path.join(DIST, '.nojekyll'), '', 'utf8');

console.log(`GitHub Pages: ${changed} archivos ajustados para ${SITE_WITH_BASE}/`);
console.log('Creado dist/.nojekyll');
