// The film's drawing kit. Everything is a function of time, so any frame can be drawn on its own and two renders are always the same.
const INK = '#141212', SUN = '#FDBE14', PAPER = '#F1EFEB', WHITE = '#FFFFFF', GREY = '#8E8982', SOFT = '#55504A';
let c, W, H, V, T, u = 1;                                 // canvas, size, is it the tall film, timeline, one unit (1/1080 of the short side)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, pr = (t, a, d) => cl((t - a) / d);
const out = k => 1 - (1 - k) ** 3, out5 = k => 1 - (1 - k) ** 5, inn = k => k ** 3, io = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const spring = (t, f = 2.4, z = .42) => { if (t <= 0) return 0; const w = 2 * Math.PI * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
const kick = (t, f = 7, d = 9) => t < 0 ? 0 : Math.exp(-d * t) * Math.sin(2 * Math.PI * f * t);           // a shake that dies away
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, rs = s => rnd(s) * 2 - 1;
const at = (h, v) => V ? v : h;                           // one value for the wide film, another for the tall one
const IM = {}, CACHE = new Map();
const load = (name, url) => new Promise((r, x) => { const i = new Image(); i.onload = () => { IM[name] = i; r(); }; i.onerror = () => x(new Error('no file ' + url)); i.src = url; });
const save = f => { c.save(); f(); c.restore(); };
const fill = col => { c.fillStyle = col; c.fillRect(-200, -200, W + 400, H + 400); };

function sheet(w, h) { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; }
// A drawing at one size, kept. `edge` puts a cut-paper border round it so black ink stays readable on black. `flat` makes a silhouette.
function pic(name, h, { edge = 0, flat = '', edgeCol = WHITE } = {}) {
  const H2 = Math.round(h), key = [name, H2, edge, flat, edgeCol].join(); if (CACHE.has(key)) return CACHE.get(key);
  const i = IM[name]; if (!i) throw new Error('missing drawing ' + name); const w = i.width * H2 / i.height, p = Math.ceil(edge) + 2, k = sheet(w + 2 * p, H2 + 2 * p), g = k.getContext('2d'); g.imageSmoothingQuality = 'high';
  const sil = col => { const s = sheet(w, H2), q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, w, H2); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, H2); return s; };
  if (edge) { const s = sil(edgeCol); for (let a = 0; a < 24; a++) g.drawImage(s, p + Math.cos(a / 24 * 6.2832) * edge, p + Math.sin(a / 24 * 6.2832) * edge); }
  g.drawImage(flat ? sil(flat) : i, p, p, w, H2); const r = { k, w, h: H2, p }; CACHE.set(key, r); return r;
}
// x, y is where its feet stand unless ax, ay say otherwise. `res` is the size it is prepared at, for drawings that grow.
function img(name, x, y, h, { ax = .5, ay = 1, rot = 0, sx = 1, sy = 1, a = 1, edge = 0, flat = '', res = h, skew = 0, edgeCol } = {}) {
  if (h <= .5 || a <= 0) return; const q = pic(name, Math.max(8, res), { edge, flat, edgeCol }), s = h / q.h;
  save(() => { c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.transform(1, 0, skew, 1, 0, 0); c.scale(sx * s, sy * s); c.drawImage(q.k, -q.w * ax - q.p, -q.h * ay - q.p); });
}
// Pen lines that are never quite straight and move a little, nine times a second, like drawings on paper.
const boil = t => Math.floor(t * 9);
function pen(pts, { w = 6, col = INK, close = false, seed = 1, t = 0, j = 2, f = '' } = {}) {
  const b = boil(t), go = k => { c.beginPath(); pts.forEach(([x, y], i) => { const X = x + rs(seed + i * 7.3 + b * 3.1 + k * 50) * j, Y = y + rs(seed + i * 3.7 + b * 5.9 + k * 70) * j; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); if (close) c.closePath(); };
  c.lineJoin = c.lineCap = 'round'; if (f) { go(0); c.fillStyle = f; c.fill(); } if (w) { c.strokeStyle = col; c.lineWidth = w; go(0); c.stroke(); c.lineWidth = w * .45; go(1); c.stroke(); }
}
function box(x, y, w, h, o = {}) {
  const m = [], seg = (x1, y1, x2, y2) => { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 170)); for (let i = 0; i < n; i++) m.push([mix(x1, x2, i / n), mix(y1, y2, i / n)]); };
  seg(x, y, x + w, y); seg(x + w, y, x + w, y + h); seg(x + w, y + h, x, y + h); seg(x, y + h, x, y); pen(m, { f: WHITE, ...o, close: true });
}
const face = (px, wt = 800, wide = true) => { c.font = `${wt} ${px}px Archivo`; c.fontStretch = wide ? 'semi-expanded' : 'normal'; c.letterSpacing = `${(wide ? -.022 : -.01) * px}px`; };
function text(s, x, y, px, { col = INK, wt = 750, align = 'left', wide = true, a = 1, max = 0 } = {}) {
  face(px, wt, wide); if (max) { const w = c.measureText(s).width; if (w > max) { px *= max / w; face(px, wt, wide); } }
  save(() => { c.globalAlpha *= a; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y); }); return px;
}
// The spoken line, word by word on the voice. Words in `hot` sit on a brushed block of colour.
function say(id, t, x, y, px, { col = INK, hot = [], bar = SUN, barText = INK, max = W, align = 'left', from = 0, to = 99, lead = 1.06, off = 1e9 } = {}) {
  const L = T.lines[id].words.slice(from, to); face(px, 820); const sp = px * .25, rows = [[]]; let rw = 0;
  L.forEach(w => { const k = c.measureText(w.w).width; if (rw && rw + sp + k > max) { rows.push([]); rw = 0; } rows.at(-1).push({ ...w, k, x: rw ? rw + sp : 0 }); rw = (rw ? rw + sp : 0) + k; });
  let i = 0; rows.forEach((r, n) => { const full = r.at(-1).x + r.at(-1).k, x0 = align === 'center' ? x - full / 2 : x, Y = y + n * px * lead; r.forEach(w => {
    const q = t - w.t + .05, idx = i++; if (q < 0) return; const s = spring(q, 2.9, .5), gone = cl((t - off - idx * .018) / .16); if (gone >= 1) return; const h = hot.includes(w.w.toLowerCase().replace(/[^a-z0-9'-]/g, ''));
    save(() => { c.globalAlpha *= cl(q / .07) * (1 - gone); c.translate(x0 + w.x + w.k / 2, Y - px * .35 + (1 - s) * px * .75 - gone * px * .5); c.rotate((1 - s) * .09 * (idx % 2 ? 1 : -1)); c.scale(.6 + .4 * s, .6 + .4 * s);
      if (h) { const g = out(cl((q - .04) / .2)), hw = w.k / 2 + px * .13, hh = px * .53; if (g > 0) pen([[-hw, -hh + px * .03], [-hw + 2 * hw * g, -hh], [-hw + 2 * hw * g + px * .02, hh * .96], [-hw + px * .02, hh]], { w: 0, f: bar, close: true, seed: idx + 4, t, j: 2.4 }); }
      face(px, 820); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = h ? barText : col; c.fillText(w.w, 0, px * .35); }); }); });
  return rows.length * px * lead;
}
// ---------- the mark: three bars, each resting on the next ----------
const BARS = [['M46 46.15L46 90.54L25 90.54L25 34.03Z', 0, [0, 1]], ['M50 46.15L88.44 23.96L98.94 42.15L50 70.4Z', 1, [1, -.58]], ['M48 42.69L9.56 20.5L20.06 2.31L69 30.57Z', 0, [-1, -.58]]].map(([d, y, v]) => ({ p: new Path2D(d), y, v }));
function mark(x, y, size, { k = [1, 1, 1], col = INK, sun = SUN } = {}) { save(() => { c.translate(x, y); c.scale(size / 88.2, size / 88.2); c.translate(-54.2, -46.4); BARS.forEach((b, i) => { if (k[i] <= 0) return; const d = (1 - k[i]) * 190; save(() => { c.translate(b.v[0] * d, b.v[1] * d); c.fillStyle = b.y ? sun : col; c.fill(b.p); }); }); }); }
// ---------- a street of projects ----------
let SC = {}, NAMES = {}, ORDER = [];
function house(id, x, y, h, t, { grow = 1, lit = 1, edge = 0, skew = 0, sx = 1, sy = 1, res = h, a = 1, name = NAMES[id], show = id + '-1' } = {}) {
  const s = SC[id], w = h * s.w / s.h; if (grow <= 0 || a <= 0) return w;
  save(() => { c.globalAlpha *= a; c.translate(x, y); c.transform(1, 0, skew, 1, 0, 0); c.scale(sx, sy * grow); img(id, 0, 0, h, { edge, res });
    const R = ([a, b, d, e]) => [-w / 2 + a / 100 * w, -h + b / 100 * h, d / 100 * w, e / 100 * h], g = R(s.glass), shot = IM[show];
    if (lit > 0) save(() => { c.globalAlpha *= cl(lit); c.beginPath(); c.rect(...g); c.clip(); c.fillStyle = shot ? WHITE : INK; c.fillRect(...g); if (shot) { const k = Math.max(g[2] / shot.width, g[3] / shot.height); c.drawImage(shot, g[0], g[1], shot.width * k, shot.height * k); } else mark(g[0] + g[2] / 2, g[1] + g[3] / 2, g[3] * .6, { col: WHITE }); });
    const n = R(s.sign), px = Math.min(n[3] * .62, h * .05); text(name, n[0] + n[2] / 2, n[1] + n[3] / 2 + px * .35, px, { align: 'center', max: n[2] * .92, wt: 800 }); }); return w;
}
function walker(x, y, h, dist, { flat = '', edge = 0, a = 1 } = {}) {        // 24 drawings of one full step
  const M = T.stride, n = ((Math.floor(dist / (M.stride * h) * M.n) % M.n) + M.n) % M.n, key = 'w' + n;
  if (!IM[key]) { IM[key] = sheet(M.w, M.h); IM[key].getContext('2d').drawImage(IM.stride, n % M.cols * M.w, Math.floor(n / M.cols) * M.h, M.w, M.h, 0, 0, M.w, M.h); }
  img(key, x, y, h, { flat, edge, a });
}
function skyline(y, h, shift, a = 1) { const i = IM.skyline, w = i.width * h / i.height; let x = -(((shift % w) + w) % w) - 100; save(() => { c.globalAlpha *= a; c.globalCompositeOperation = 'multiply'; for (; x < W + 100; x += w) c.drawImage(i, x, y - h, w + 1, h); }); }
function ground(y, t, col = INK) { pen(Array.from({ length: 22 }, (_, i) => [-500 + i * (W + 1000) / 21, y]), { w: 7, col, t, seed: 5 }); }
function burst(x, y, t, n = 22, r = 700, seed = 1, cols = [SUN, INK, WHITE]) {            // torn triangles, like the ones round the portrait
  if (t <= 0 || t > 1.3) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rs(seed + i) * .3, v = (.45 + rnd(seed + i * 3) * .75) * r, d = v * out(cl(t / .9)), s = (16 + rnd(seed + i * 5) * 40) * (1 - inn(cl(t / 1.25))), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + 520 * t * t, q = rs(seed + i * 9) * 9 * t + i;
    if (s < 1) continue; c.fillStyle = cols[i % cols.length]; c.beginPath(); for (let k = 0; k < 3; k++) { const b = q + k * 2.1 + rs(seed + i + k) * .35; c.lineTo(X + Math.cos(b) * s, Y + Math.sin(b) * s); } c.closePath(); c.fill(); }
}
function rays(x, y, t, col, a = 1, n = 18) { save(() => { c.globalAlpha *= a; c.fillStyle = col; c.translate(x, y); c.rotate(t * .12); const R = Math.hypot(W, H) * 1.2; for (let i = 0; i < n; i++) { const b = i / n * 6.2832; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(b) * R, Math.sin(b) * R); c.lineTo(Math.cos(b + 3.1416 / n) * R, Math.sin(b + 3.1416 / n) * R); c.fill(); } }); }
function tick(x, y, s, k, col = INK, w = 9) { if (k <= 0) return; const a = cl(k / .4), b = cl((k - .4) / .6); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .5, y); c.lineTo(mix(x - s * .5, x - s * .12, a), mix(y, y + s * .38, a)); if (b > 0) c.lineTo(mix(x - s * .12, x + s * .55, b), mix(y + s * .38, y - s * .42, b)); c.stroke(); }
function stamp(s, x, y, px, q, { rot = -.12, col = INK, bg = SUN } = {}) { if (q <= 0) return; const z = 1 + (1 - out5(cl(q / .16))) * 2.2; save(() => { c.globalAlpha *= cl(q / .05); c.translate(x, y); c.rotate(rot); c.scale(z, z); face(px, 850); const w = c.measureText(s).width; pen([[-w / 2 - px * .45, -px * .85], [w / 2 + px * .45, -px * .85], [w / 2 + px * .45, px * .7], [-w / 2 - px * .45, px * .7]], { f: bg, col, w: 8, close: true, seed: px }); text(s, 0, px * .3, px, { align: 'center', wt: 850, col }); }); }
function gear(x, y, r, a, col = SUN, n = 10) { save(() => { c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < n * 4; i++) { const b = i / (n * 4) * 6.2832, R = i % 4 < 2 ? r : r * .8; c.lineTo(Math.cos(b) * R, Math.sin(b) * R); } c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.arc(0, 0, r * .34, 0, 7); c.fillStyle = PAPER; c.fill(); c.stroke(); }); }
