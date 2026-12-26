// Draws the film. node src/film/render.mjs h|v            the whole film (four parts at once), then joins it to the sound
//                node src/film/render.mjs store|booking|system|tour|email   one of the reels, from reels.js
//                node src/film/render.mjs store cover    the picture shown before the reel plays
//                node src/film/render.mjs h|v sheet 24   a page of 24 stills to look at      ... at 3.2 5.1   single stills
import { chromium } from 'playwright'; import { spawn, execFileSync } from 'node:child_process'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { writeFileSync, existsSync } from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), [F = 'h', MODE = 'film', ...REST] = process.argv.slice(2), REEL = F.length > 1, WORK = path.join(ROOT, 'brand/film/work', REEL ? 'reels/' + F : ''), V = F !== 'h', FPS = 60, PARTS = 4;
const { clients } = await import('../clients.mjs'); writeFileSync(path.join(WORK, 'projects.json'), JSON.stringify(clients.map(c => [c.id, c.name[0]])));
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }, SINK = {};
const server = createServer(async (q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (q.method === 'POST') { const b = []; for await (const x of q) b.push(x); const s = SINK[u.split('/')[2]]; if (!s.write(Buffer.concat(b))) await new Promise(k => s.once('drain', k)); return r.end(); }
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(await readFile(f));
}); await new Promise(k => server.listen(0, '127.0.0.1', k)); const URL0 = `http://127.0.0.1:${server.address().port}/src/film/${REEL ? 'reel' : 'film'}.html`;
const b = await chromium.launch({ channel: 'chrome', args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
async function open() { const p = await b.newPage({ viewport: { width: 960, height: 960 } }); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto(URL0); return [p, await p.evaluate(v => start(v), REEL ? F : V)]; }
try {
  if (MODE === 'cover') {
    const [p] = await open(), f = path.join(ROOT, 'brand/film', `cover-${F}.jpg`); writeFileSync(f, Buffer.from((await p.evaluate(() => cover())).split(',')[1], 'base64')); console.log(f);
  } else if (MODE !== 'film') {
    const [p, len] = await open(), ts = MODE === 'at' ? REST.map(Number) : Array.from({ length: +REST[0] || 24 }, (_, i) => +(len * (i + .5) / (+REST[0] || 24)).toFixed(2)), k = MODE === 'at' ? (V ? .5 : .6) : (V ? .22 : .25), cols = MODE === 'at' ? (V ? 4 : 2) : (V ? 8 : 4);
    const url = await p.evaluate(({ ts, k, cols }) => { const o = sheet(W * k * cols, (H * k + 4) * Math.ceil(ts.length / cols)), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; ts.forEach((t, i) => { draw(t); const x = i % cols * W * k, y = Math.floor(i / cols) * (H * k + 4); g.drawImage(c.canvas, x, y, W * k - 4, H * k); g.fillStyle = '#f0f'; g.font = '16px Arial'; g.fillText(t, x + 6, y + 18); }); return o.toDataURL('image/jpeg', .86); }, { ts, k, cols });
    const f = path.join(WORK, `${MODE}-${F}.jpg`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f);
  } else {
    const t0 = Date.now(), seg = i => path.join(WORK, `${F}-${i}.mkv`); let N;
    await Promise.all(Array.from({ length: PARTS }, async (_, i) => {
      const [p, len] = await open(); N = Math.round(len * FPS); const a = Math.round(N * i / PARTS), z = Math.round(N * (i + 1) / PARTS), ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'h264_nvenc', '-preset', 'p4', '-rc', 'constqp', '-qp', '12', '-pix_fmt', 'yuv420p', '-color_range', 'tv', seg(i)], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((k, x) => ff.on('close', e => e ? x(new Error('ffmpeg ' + e)) : k())); SINK[i] = ff.stdin;
      await p.evaluate(async ({ a, z, i, FPS }) => { for (let n = a; n < z; n++) { draw(n / FPS); const b = await new Promise(k => c.canvas.toBlob(k, 'image/jpeg', .96)); const r = await fetch('/f/' + i, { method: 'POST', body: b }); if (!r.ok) throw new Error('frame ' + n); } }, { a, z, i, FPS }); ff.stdin.end(); await done;
    }));
    writeFileSync(path.join(WORK, `${F}.txt`), Array.from({ length: PARTS }, (_, i) => `file '${seg(i).replaceAll('\\', '/')}'`).join('\n')); const dst = path.join(ROOT, 'brand/film', REEL ? `reel-${F}.mp4` : V ? 'yusuf-soft-vertical.mp4' : 'yusuf-soft-horizontal.mp4');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(WORK, `${F}.txt`), '-i', path.join(WORK, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'h264_nvenc', '-preset', 'p7', '-profile:v', 'high', '-rc', 'vbr', '-cq', '23', '-b:v', '9M', '-maxrate', '14M', '-bufsize', '20M', '-g', FPS, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-t', String(N / FPS), '-movflags', '+faststart', dst], { stdio: 'inherit' }); console.log(dst, N, 'frames', Math.round((Date.now() - t0) / 1000) + 's');
  }
} finally { await b.close(); server.close(); }
