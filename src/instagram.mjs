// node src/instagram.mjs   makes the Instagram profile picture and highlight covers in brand/social/instagram.
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, 'brand/social/instagram'); fs.mkdirSync(OUT, { recursive: true });
const data = f => `data:image/${f.endsWith('svg') ? 'svg+xml' : 'webp'};base64,${fs.readFileSync(path.join(ROOT, f)).toString('base64')}`;
const b = await chromium.launch({ channel: 'chrome' });
const shot = async (file, w, h, html) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}</style>${html}`); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); await p.screenshot({ path: path.join(OUT, file) }); await p.close(); };
// The logo is centred by the smallest circle around its corners, so it sits evenly inside Instagram's round crop.
const pts = [[9.56, 20.5], [20.06, 2.31], [88.44, 23.96], [98.94, 42.15], [46, 90.54], [25, 90.54]]; let c = [54, 46];
for (let i = 1; i < 20000; i++) { const f = pts.reduce((a, q) => Math.hypot(q[0] - c[0], q[1] - c[1]) > Math.hypot(a[0] - c[0], a[1] - c[1]) ? q : a); c = [c[0] + (f[0] - c[0]) / (i + 1), c[1] + (f[1] - c[1]) / (i + 1)]; }
const r = Math.max(...pts.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))), k = 365 / r, logo = fs.readFileSync(path.join(ROOT, 'brand/logo/app-icon.svg'), 'utf8').match(/<path.*\/>/s)[0];
await shot('profile.png', 1080, 1080, `<svg width="1080" height="1080"><rect width="1080" height="1080" fill="#FDBE14"/><g transform="translate(540 540) scale(${k}) translate(${-c[0]} ${-c[1]})">${logo}</g></svg>`);
const COVERS = [['1-stores', 'scene/bag', 600], ['2-booking', 'scene/calendar', 590], ['3-odoo', 'scene/paperq', 600], ['4-robots', 'scene/robot', 620], ['5-start', 'art/rocket', 590]];
for (const [n, f, s] of COVERS) await shot(`highlight-${n}.png`, 1080, 1920, `<body style="background:#EFEEEA;display:grid;place-items:center"><img src="${data(`docs/assets/${f}.webp`)}" style="width:${s}px;height:${s}px;object-fit:contain">`);
const u = f => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
await shot('../../film/work/insta-check.png', 1200, 560, `<body style="background:#fff;font:14px sans-serif"><div style="padding:30px;display:flex;gap:26px;align-items:center"><img src="${u('profile.png')}" style="width:300px;border-radius:50%"><img src="${u('profile.png')}" style="width:90px;border-radius:50%"><img src="${u('profile.png')}" style="width:32px;border-radius:50%"></div><div style="padding:0 30px;display:flex;gap:26px">${COVERS.map(([n]) => `<img src="${u(`highlight-${n}.png`)}" style="width:150px;height:150px;object-fit:cover;border-radius:50%;outline:1px solid #ddd;outline-offset:4px">`).join('')}</div>`);
await b.close(); console.log(fs.readdirSync(OUT).join(', '));
