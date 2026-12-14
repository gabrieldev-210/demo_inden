// Comprueba recursos locales referenciados en el HTML construido
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');
const files = [];
async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
}
await walk(DIST);

const checked = new Set();
const broken = [];
for (const file of files) {
  const raw = await fs.readFile(file, 'utf8');
  const html = raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  const refs = [
    ...html.matchAll(/(?:src|href)="([^"]+)"/g),
    ...html.matchAll(/url\(([^)]+)\)/g),
  ].map((m) => m[1].replace(/&amp;/g, '&'));

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(ref)) continue;
    const clean = decodeURIComponent(ref.split('#')[0].split('?')[0]);
    if (!clean) continue;
    const target = clean.startsWith('/')
      ? path.join(DIST, clean)
      : path.resolve(path.dirname(file), clean);
    const candidates = [target, path.join(target, 'index.html'), `${target}.html`];
    const key = candidates[0];
    if (checked.has(key)) continue;
    checked.add(key);
    let ok = false;
    for (const candidate of candidates) {
      try {
        await fs.access(candidate);
        ok = true;
        break;
      } catch {}
    }
    if (!ok) broken.push({ page: path.relative(DIST, file), ref });
  }
}

console.log(`Páginas HTML: ${files.length}`);
console.log(`Recursos comprobados: ${checked.size}`);
console.log(`Recursos roos: ${broken.length}`);
for (const item of broken.slice(0, 50)) console.log(`- ${item.page} -> ${item.ref}`);
