// Zero-dependency local dev server: serves public/ and routes /api/* to the
// same serverless handlers Vercel runs. Usage: npm run dev  (PORT env optional)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const PORT = process.env.PORT || 3000;
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const handlers = {};
for (const name of ['health', 'discover', 'scan', 'verify']) {
  handlers[name] = (await import(path.join(root, 'api', name + '.js'))).default;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    const h = handlers[url.pathname.slice(5)];
    if (!h) { res.statusCode = 404; return res.end('{"error":"not found"}'); }
    try { await h(req, res); } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ error: String(e.message || e) })); }
    return;
  }
  let file = path.join(pub, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(pub) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(pub, 'index.html');
  res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`FIT Global Client Hunter dev server: http://localhost:${PORT}`));
