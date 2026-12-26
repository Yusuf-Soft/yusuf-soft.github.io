// The highlight stories: node src/film/stories.mjs   writes brand/social/instagram/stories/*.jpg and one page of all of them
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { writeFileSync, existsSync, mkdirSync } from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = path.join(ROOT, 'brand/social/instagram/stories'); mkdirSync(OUT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(await readFile(f)); }); await new Promise(k => server.listen(0, '127.0.0.1', k));
const at = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch({ channel: 'chrome' });
try {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto(at + '/src/film/reel.html'); await p.evaluate(() => start('store')); await p.addScriptTag({ url: at + '/src/film/stories.js' }); const L = await p.evaluate(() => stories());
  for (const [k, i] of L) writeFileSync(path.join(OUT, `${k}-${i + 1}.jpg`), Buffer.from((await p.evaluate(([k, i]) => story(k, i), [k, i])).split(',')[1], 'base64'));
  const url = await p.evaluate(L => { const o = sheet(364 * 10, 648 * 2), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; L.forEach(([k, i], n) => { story(k, i); g.drawImage(c.canvas, n % 10 * 364, Math.floor(n / 10) * 648, 360, 640); }); return o.toDataURL('image/jpeg', .88); }, L); writeFileSync(path.join(ROOT, 'brand/film/work/stories.jpg'), Buffer.from(url.split(',')[1], 'base64')); console.log(L.length, 'stories');
} finally { await b.close(); server.close(); }
