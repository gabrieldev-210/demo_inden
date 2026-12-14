// Comprueba títulos, descripciones y H1 en el HTML construido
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

const issues = [];
for (const file of files) {
  const html = await fs.readFile(file, 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (!title || !description || h1 !== 1) {
    issues.push({ file: path.relative(DIST, file), title: Boolean(title), description: Boolean(description), h1 });
  }
}

console.log(`Páginas: ${files.length}`);
console.log(`Con problemas: ${issues.length}`);
for (const issue of issues.slice(0, 30)) console.log(issue);
