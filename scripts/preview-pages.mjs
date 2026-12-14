// Servidor local para previsualizar el build como GitHub Pages (/demo_inden/)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), 'dist');
const BASE = '/demo_inden';
const PORT = Number(process.env.PORT || 5050);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function send(res, file, status = 200) {
  fs.readFile(file, (error, data) => {
    if (error) {
      const notFound = path.join(ROOT, '404.html');
      fs.readFile(notFound, (err, html) => {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(err ? '404' : html);
      });
      return;
    }
    res.writeHead(status, {
      'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
}

http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split('?')[0]);

  if (url === BASE) {
    res.writeHead(301, { Location: `${BASE}/` });
    res.end();
    return;
  }

  if (!url.startsWith(`${BASE}/`)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Usa /demo_inden/');
    return;
  }

  let rel = url.slice(BASE.length + 1);
  if (!rel || rel.endsWith('/')) rel += 'index.html';

  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  send(res, file);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Preview GitHub Pages: http://127.0.0.1:${PORT}${BASE}/`);
});
