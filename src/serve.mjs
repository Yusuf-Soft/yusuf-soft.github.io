// npm start   serves docs/ and the studio at http://localhost:4173
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', xml: 'application/xml', txt: 'text/plain', json: 'application/json', mp3: 'audio/mpeg' };
export const serve = port => new Promise(r => { const s = http.createServer((q, a) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html';
  const studio = /^\/(company\/|brand\/|src\/(fonts|cast|scene)\/|src\/mail\.js$)/.test(u), home = path.join(ROOT, studio ? '' : 'docs'), f = path.join(home, u);
  if (!f.startsWith(home) || f.startsWith(path.join(ROOT, 'company', 'private')) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404, { 'content-type': T.html }); return a.end(fs.readFileSync(path.join(ROOT, 'docs/404.html'))); }
  const type = { 'content-type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, all = fs.statSync(f).size, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''), from = m ? +m[1] : 0, to = m && m[2] ? Math.min(+m[2], all - 1) : all - 1;
  if (m && from < all) { a.writeHead(206, { ...type, 'content-range': `bytes ${from}-${to}/${all}`, 'content-length': to - from + 1 }); return fs.createReadStream(f, { start: from, end: to }).pipe(a); } // a jump inside a recording, as on the live server
  a.writeHead(200, type); fs.createReadStream(f).pipe(a);
}); s.listen(port, '127.0.0.1', () => r(s)); });
if (process.argv[1] === import.meta.filename) { await serve(4173); console.log('http://localhost:4173'); }
