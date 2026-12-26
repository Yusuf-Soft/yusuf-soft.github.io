// The film, scene by scene. Every scene gets q, the seconds since it began, and t, the film's own clock.
const w = (id, i) => T.lines[id].words[i].t, s0 = id => T.scenes[id].a, s1 = id => T.scenes[id].b, TX = () => at(110, 80);
const hits = (t, ...a) => a.reduce((m, [h, p]) => t >= h ? m + kick(t - h, 11, 11) * p : m, 0);
const cam = (t, dx, dy, z, f) => save(() => { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2 + dx, -H / 2 + dy); f(); });
const lift = (t, a, d = 0) => spring(t - a - d, 2.2, .5);
function bills(t, a, x, y, n, k) { for (let i = 0; i < n; i++) { const q = (t - a - i * .11) / .42; if (q < 0) continue; const e = Math.min(1, q), X = x + rs(i * 3.3) * k * .5, Y = mix(-300, y - i * 13, inn(e)), r = mix(rs(i) * 1.6, rs(i + 9) * .16, e); save(() => { c.translate(X, Y); c.rotate(r); box(-k * .5, -k * .3, k, k * .6, { w: 5, t, seed: i, j: 1.4 }); text('Rent', -k * .42, k * .02, k * .2, { wt: 800 }); c.fillStyle = GREY; c.fillRect(-k * .42, k * .12, k * .84, 5); c.fillRect(-k * .42, k * .2, k * .5, 5); }); } }

const SCENE = {
  runs(q, t) {
    fill(PAPER); const g = at(950, 1480), h = at(500, 560), pan = 60 + q * at(230, 260); skyline(g + 4, at(330, 420), pan * .25, .38);
    const L = [['flaunt', 'Cosmetics', 'shop'], ['alamein', 'Furniture', 'interior'], ['sakkary1958', 'Factory', 'company'], ['cadeau', 'Flowers', 'shop'], ['razways', 'Travel', 'trip'], ['santi', 'Perfume', 'interior'], ['easycook', 'Kitchenware', 'food'], ['loak', 'Interiors', 'interior'], ['bostonpharma', 'Pharmacy', 'clinic']];
    cam(t, 0, 0, 1 + q * .012, () => {
      L.forEach(([id, name, m], i) => { const k = spring(q + .68 - i * .13, 2.3, .4), x = at(230, 250) + i * at(430, 500) - pan, lit = pr(t, w('runs', 0) + .05 + i * .1, .12); house(id, x, g, h, t, { grow: k, lit, sx: 1 + (1 - k) * .25, name, show: 'm-' + m }); });
      ground(g, t); const X = at(1500, 900) - q * at(900, 620), b = Math.abs(Math.sin(q * 17)) * 7; img('tuk', X, at(1048, 1640) - b, at(250, 300), { rot: Math.sin(q * 17) * .012 });
      for (let i = 0; i < 4; i++) { const k = ((q * 2.4 + i / 4) % 1); c.fillStyle = GREY; save(() => { c.globalAlpha = .45 * (1 - k); c.beginPath(); c.arc(X + at(190, 230) + k * 170, at(1000, 1580) - k * 60, 12 + k * 34, 0, 7); c.fill(); }); }
    });
    say('runs', t, at(960, 80), at(215, 400), at(112, 114), { align: at('center', 'left'), max: at(1760, 965), hot: ['software'] });
  },
  rent(q, t) {
    fill('#DEDBD5'); const g = at(930, 1500), h = at(560, 640), x = at(1370, 540), b = w('rent', 6), sq = io(pr(t, b, .55)), wob = Math.sin((t - b) * 34) * .02 * (t > b ? 1 : 0) * (1 - pr(t, s1('rent') - .1, .1)); ground(g, t);
    bills(t, w('rent', 3), at(1010, 180), g - 30, 9, at(230, 230)); bills(t, w('rent', 3) + .3, at(1800, 930), g - 30, 8, at(220, 230));
    house('plain', x, g, h, t, { sx: 1 - .44 * sq, sy: 1 + .1 * sq + wob, skew: -.15 * sq + wob * 2, lit: 0 });
    const d = out(pr(t, s0('rent') + .15, .3)), bw = mix(h * 1.28, h * .62, sq), top = mix(-H * .7, 0, d) + g - h * 1.19; const sh = hits(t, [s0('rent') + .43, 9]);
    save(() => { c.translate(sh, 0); pen([[x - bw / 2, top], [x + bw / 2, top], [x + bw / 2, top + h * 1.19], [x - bw / 2, top + h * 1.19]], { w: 22, close: true, t, seed: 8, j: 3 }); for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const X = x + m * (bw / 2 + 26), Y = top + h * (.26 + i * .24); pen([[X + m * at(70, 56), Y], [X, Y], [X + m * 24, Y - 20], [X, Y], [X + m * 24, Y + 20]], { w: 9 * sq, t, seed: i }); } box(x - 165, top - 44, 330, 84, { f: INK, t, seed: 3 }); text('Monthly plan', x, top + 13, 44, { align: 'center', col: WHITE }); });
    say('rent', t, TX(), at(290, 390), at(122, 130), { max: at(830, 940), hot: ['rent'], bar: INK, barText: WHITE });
  },
  fit(q, t) {
    const f = w('fit', 4) - .05, z = t - f, on = z > 0, x = at(1250, 540), g = at(1000, 1560), h = at(620, 700); fill(on ? SUN : '#DEDBD5'); if (on) rays(x, g - h * .5, t, '#FFCF47', 1, 20); const sh = hits(t, [f, 26]);
    save(() => { c.translate(sh, -sh * .6); ground(g, t); const s = on ? spring(z, 2.1, .3) : 0; house('plain', x, g, h, t, { sx: mix(.56, 1, s), sy: mix(1.1, 1, s), skew: -.15 * (1 - s), lit: pr(z, .1, .1), res: h });
      if (!on) { const bw = h * .62 * (1 + q * .06) + Math.sin(q * 70) * 5; pen([[x - bw / 2, g - h * 1.19], [x + bw / 2, g - h * 1.19], [x + bw / 2, g], [x - bw / 2, g]], { w: 22, close: true, t, seed: 8, j: 5 }); }
      else for (let i = 0; i < 6; i++) { const a = -2.9 + i * .52, d = 1500 * out(cl(z / .8)); save(() => { c.translate(x + Math.cos(a) * d, g - h * .6 + Math.sin(a) * d + 900 * z * z); c.rotate(z * (6 + i) * (i % 2 ? 1 : -1)); pen([[-150, 0], [150, 0]], { w: 22, t, seed: i }); }); }
      if (on) { const k = spring(z - .12, 2, .5); img('stand', x + at(-470, -330), g + 10, at(690, 760) * Math.max(.01, k), { edge: 9, res: at(690, 760) }); }
      burst(x, g - h * .5, z, 34, at(1000, 1100), 3, [WHITE, INK, INK]); });
    say('fit', t, TX(), at(230, 390), at(136, 150), { max: at(620, 940), hot: ['fit'], bar: INK, barText: SUN });
  },
  name(q, t) {
    fill(WHITE); const B = T.beat, k = [0, 1, 2].map(i => { const z = q + .13 - i * B * .5; return z <= 0 ? 0 : z < .13 ? inn(z / .13) : 1; }), sh = hits(q, [0, 12], [B * .5, 12], [B, 24]), x = at(480, 540), y = at(430, 610), m = at(400, 460);
    save(() => { c.translate(sh, sh * .5); mark(x, y, m * (1 + q * .012), { k }); }); burst(x, y, q - B, 24, at(700, 800), 12, [SUN, INK, SUN]);
    const r = out(pr(t, w('name', 3) - .1, .7)); skyline(at(1080, 1920) + (1 - r) * 420, at(330, 460), 120 + q * 26, .9); walker(at(1500, 760) + q * 26 - 60, at(1050, 1862) + (1 - r) * 500, at(250, 330), q * 170);
    say('name', t, at(790, 540), at(440, 1010), at(168, 164), { to: 2, align: at('left', 'center') }); say('name', t, at(796, 540), at(570, 1140), at(76, 78), { from: 2, max: at(1010, 940), align: at('left', 'center'), col: SOFT, lead: 1.14 });
  },
  store(q, t) {
    fill(INK); const g = at(960, 1540), h = at(560, 660), x = at(1330, 600), S = w('store', 5); for (let i = 0; i < 60; i++) { const b = .35 + .65 * Math.abs(Math.sin(t * 1.4 + i)); c.fillStyle = i % 5 ? WHITE : SUN; save(() => { c.globalAlpha = b * .8; c.fillRect(rnd(i) * W, rnd(i + 80) * g * .8, 5, 5); }); }
    img('moon', at(1740, 960), at(330, 1010) - out(pr(q, 0, 1.4)) * at(60, 90), at(220, 170), { edge: 6 }); ground(g, t, WHITE);
    save(() => { const p = .2 + .04 * Math.sin(t * 9); c.globalAlpha = p; c.fillStyle = SUN; c.beginPath(); const lx = at(1000, 128), ly = g - at(490, 640); c.moveTo(lx - 40, ly); c.lineTo(lx + 40, ly); c.lineTo(lx + 270, g); c.lineTo(lx - 270, g); c.fill(); }); img('lamp', at(1000, 128), g + 6, at(560, 740), { edge: 6 });
    const p = t > S ? .035 * kick((t - S) % .34, 6, 9) : 0; house('plain', x, g, h, t, { edge: 7, lit: 1, sy: 1 + p, sx: 1 - p }); const cat = w('store', 8), breathe = Math.sin(t * 3.2) * .016; img('cat', at(1125, 320), g + 6, at(190, 220), { edge: 6, sy: 1 + breathe });
    for (let i = 0; i < 3; i++) { const z = ((t - cat) * .75 - i * .33); if (z > 0 && z % 1 < .95) text('z', at(1175, 380) + (z % 1) * 70, g - at(200, 230) - (z % 1) * 150, 44 + (z % 1) * 40, { col: WHITE, a: 1 - (z % 1), wt: 800 }); }
    for (let i = 0; i < 9; i++) { const z = (t - S - i * .3) / 1.05; if (z <= 0 || z > 1.4) continue; const X = x + h * .33 + z * at(640, 620), Y = g - 30 - Math.sin(cl(z) * Math.PI) * at(420, 560) - (z > 1 ? 0 : 0); img('bag', X, Y, at(150, 180), { rot: z * .9 - .3, edge: 6 }); if (z > .12) { save(() => { c.translate(X + 20, Y - at(190, 225)); c.rotate(-.1); box(-58, -30, 116, 56, { f: WHITE, w: 5, t, seed: i }); text('Paid', 0, 12, 40, { align: 'center' }); }); } }
    say('store', t, TX(), at(240, 390), at(112, 122), { max: at(960, 940), col: WHITE, hot: ['sleep'] });
  },
  seat(q, t) {
    fill(PAPER); const nx = at(6, 5), ny = 5, s = at(140, 158), gx = at(20, 24), X0 = at(1010, 540 - (5 * 158 + 4 * 24) / 2), Y0 = at(150, 810), pos = (i, j) => [X0 + i * (s * at(.84, 1) + gx), Y0 + j * (s + gx)], A = w('seat', 3), Bk = w('seat', 8), tgt = [at(3, 2), 2], sw = s * at(.84, 1), no = kick(t - Bk, 9, 6) * 26;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const me = i === tgt[0] && j === tgt[1], taken = !me && rnd(i * 7 + j * 13 + 2) < .42, k = spring(q + .12 - (i + j) * .035, 2.4, .5), [x, y] = pos(i, j), mine = me && t > A; save(() => { c.translate(x + sw / 2 + (me ? no : 0), y + s / 2); c.scale(k, k); if (mine) { const p = 1 + .25 * (1 - spring(t - A, 3, .4)); c.scale(p, p); } box(-sw / 2, -s / 2, sw, s * .72, { f: mine ? SUN : taken ? '#B9B4AD' : WHITE, t: me ? t : 0, seed: i * 9 + j }); box(-sw / 2 - 8, s * .16, sw + 16, s * .3, { f: mine ? SUN : taken ? '#A39E97' : WHITE, t: me ? t : 0, seed: i * 5 + j * 3 }); if (mine) tick(0, -s * .12, s * .46, pr(t, A, .22), INK, 13); }); }
    const [tx, ty] = pos(...tgt), P = [tx + sw * .62, ty + s * .5], go = (from, a, ph) => { const k = io(pr(t, a - .75, .75)); return [mix(from[0], P[0], k) + Math.sin(k * 3.14) * ph, mix(from[1], P[1], k)]; }, c1 = go([at(1900, 1000), at(1150, 1900)], A, 90), pr1 = 1 - .22 * Math.max(0, 1 - Math.abs(t - A) / .09), ex = out(pr(t, A + .3, .5));
    img('arrow', c1[0] + ex * 220, c1[1] + ex * at(300, 520), 150 * pr1, { ax: .04, ay: .03 }); const c2 = go([at(700, -100), at(1150, 1900)], Bk, -120), bk = out(pr(t, Bk + .28, .5)), pr2 = 1 - .22 * Math.max(0, 1 - Math.abs(t - Bk) / .09); img('arrow', c2[0] + no - bk * 260, c2[1] + bk * 160, 150 * pr2, { ax: .04, ay: .03, flat: SOFT });
    stamp('Taken', tx + sw / 2 + at(190, 215), ty - 62, at(92, 104), t - Bk - .02, { rot: -.14, bg: INK, col: WHITE });
    say('seat', t, TX(), at(300, 370), at(112, 114), { max: at(840, 940), hot: ['never'] });
  },
  odoo(q, t) {
    fill(WHITE); const P = [0, 1, 2].map(i => at([110 + i * 590, 500, 520, 470], [110, 740 + i * 345, 860, 305])), W5 = [5, 7, 10].map(i => w('odoo', i) - .06), nm = ['Sales', 'Stock', 'Invoices'];
    const r = t * 1.3; gear(at(1650, 820), at(200, 1850), at(190, 170), r); gear(at(1650 - 238, 582), at(328, 1880), at(130, 116), -r * 1.46 + .2, WHITE);
    for (let i = 0; i < 2; i++) { const a = P[i], b = P[i + 1], k = pr(t, W5[i + 1] - .25, .3); if (k > 0) pen(V ? [[540, a[1] + a[3]], [540, mix(a[1] + a[3], b[1], k)]] : [[a[0] + a[2], 735], [mix(a[0] + a[2], b[0], k), 735]], { w: 14, t, seed: i }); }
    P.forEach((p, i) => { const z = t - W5[i], k = spring(z, 2.4, .45); if (z <= 0) return; save(() => { c.translate(p[0] + p[2] / 2, p[1] + p[3] / 2); c.scale(k, k); c.rotate((1 - k) * .12); const X = -p[2] / 2, Y = -p[3] / 2; box(X, Y, p[2], p[3], { f: PAPER, t, seed: 20 + i, w: 8 }); c.fillStyle = INK; c.fillRect(X, Y, p[2], 78); text(nm[i], X + 26, Y + 56, 50, { col: WHITE }); const cx = at(0, 130), cy = at(60, 40), hh = at(310, 210);
      if (i === 0) { const b = Math.abs(Math.sin(z * 6)) * Math.exp(-z * 1.6) * 50; img('bag', cx - at(60, 110), cy + hh / 2 + 8 - b, hh, { rot: .05 * Math.sin(z * 8) * Math.exp(-z) }); tick(cx + at(140, 130), cy, 90, pr(z, .3, .25), INK, 16); }
      if (i === 1) { const u2 = at(108, 84); for (let n = 0; n < 6; n++) { const gone = n === 5 ? pr(z, .45, .4) : 0, bx = cx - u2 * 1.75 + (n % 3) * u2 * 1.18, by = cy + u2 * .1 - Math.floor(n / 3) * u2 * 1.12 + at(40, 20); if (gone >= 1) { c.setLineDash([14, 12]); c.strokeStyle = GREY; c.lineWidth = 5; c.strokeRect(bx, by, u2, u2); c.setLineDash([]); continue; } save(() => { c.globalAlpha = 1 - gone; c.translate(gone * at(300, 0), gone * at(0, 160)); box(bx, by, u2, u2, { f: n === 5 ? SUN : WHITE, w: 6, t, seed: n }); pen([[bx, by + u2 * .32], [bx + u2, by + u2 * .32]], { w: 5, t, seed: n + 30 }); }); } }
      if (i === 2) { const pw = at(230, 190), rise = out(pr(z, .2, .5)); save(() => { c.beginPath(); c.rect(X + 6, Y + 82, p[2] - 12, p[3] - 88); c.clip(); c.translate(cx - at(0, 90), cy + (1 - rise) * hh); box(-pw / 2, -hh / 2 + 6, pw, hh, { w: 7, t, seed: 77 }); for (let n = 0; n < 4; n++) { const k2 = pr(z, .45 + n * .1, .14); c.fillStyle = n ? GREY : INK; c.fillRect(-pw * .36, -hh * .32 + n * hh * .16, pw * (n === 3 ? .4 : .72) * k2, n ? 9 : 14); } tick(pw * .16, hh * .3, 60, pr(z, .85, .2), INK, 13); }); } }); });
    say('odoo', t, TX(), at(190, 370), at(92, 92), { max: at(1240, 940), hot: ['odoo'] });
  },
  robot(q, t) {
    fill(PAPER); const HB = T.beat / 2, g = at(880, 1360), x = at(1130, 340), n = Math.floor((q + .02) / HB), z = (q + .02) - n * HB, up = z < .1 ? 1 - inn(z / .1) : out(cl((z - .1) / .12)), sq = z >= .1 && z < .2 ? Math.sin((z - .1) / .1 * 3.14) : 0, step = at(230, 240), mv = (n + io(cl((z - .14) / .13))) * step;
    pen([[-60, g], [W + 60, g]], { w: 20, t, seed: 4 }); pen([[-60, g + 86], [W + 60, g + 86]], { w: 10, t, seed: 6 }); for (let i = -1; i < W / 110 + 1; i++) { save(() => { c.translate(i * 110 + (mv % 110), g + 43); c.rotate(mv / 30); c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fillStyle = i % 2 ? WHITE : SUN; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); }); }
    for (let i = -8; i < 12; i++) { const X = x + i * step + (mv % step), done = i > 0 || (i === 0 && z > .1); if (X < -200 || X > W + 200) continue; box(X - 74, g - 34, 148, 30, { w: 6, t, seed: i + Math.floor(mv / step) * -1 + 50, f: done ? SUN : WHITE }); if (done) tick(X, g - 74, 46, i > 0 ? 1 : pr(z, .1, .12), INK, 11); }
    img('robot', x, g - 36 - up * at(120, 150), at(400, 460), { sy: 1 - sq * .16, sx: 1 + sq * .12, rot: up * .05 }); if (sq) burst(x, g - 30, z - .09, 10, 330, n, [INK, SUN]);
    const k = spring(q - .5, 1.7, .55); img('coffee', at(1650, 790), at(1090, 1930) + (1 - k) * 900, at(660, 760), { rot: Math.sin(t * 1.6) * .012, edge: V ? 9 : 0 });
    say('robot', t, TX(), at(260, 390), at(114, 128), { max: at(900, 940), hot: ['boring'] });
  },
  work(q, t) {                                                                 // thirty-one buildings and one empty plot: the camera goes to the plot and builds on it
    fill(PAPER); const nx = at(8, 4), ny = at(4, 8), cw = W / nx, ch = H / ny, go = w('work', 2) - .3, up = w('work', 4) - .05, k = io(pr(t, go, .75)), z0 = mix(2.6, 1, io(cl(q / .9))), Z = 4.2, F = [(nx - .5) * cw, H - 24], G = [W * at(.7, .5), at(1010, 1600)], built = t - up, zz = z0 * Z ** k;
    save(() => { if (t < go) { c.translate(W / 2, H / 2); c.scale(z0, z0); c.translate(-W / 2, -H / 2); } else { c.translate(mix(F[0], G[0], k), mix(F[1], G[1], k)); c.scale(zz, zz); c.translate(-F[0], -F[1]); }
      for (let n = 0; n < 31; n++) house(ORDER[n], (n % nx + .5) * cw, (Math.floor(n / nx) + 1) * ch - 14, at(236, 214), t, { res: at(500, 460), a: 1 - cl(k * 1.3), name: '' });
      const g = spring(built, 2.1, .36), sh = kick(built, 9, 7) * 3; if (k > 0) save(() => { c.globalAlpha = cl(k * 1.5); c.strokeStyle = INK; c.lineWidth = 7 / zz; c.beginPath(); c.moveTo(F[0] - 900, F[1]); c.lineTo(F[0] + 900, F[1]); c.stroke(); });
      if (built < .12) img('plot', F[0], F[1] + 4, at(140, 140) * (1 + .05 * kick(t - go - .75, 5, 6)), { res: 484 }); if (built > 0) house('plain', F[0] + sh, F[1], 190, t, { res: 190 * Z, grow: g, sx: 1 + (1 - g) * .3, lit: pr(built, .35, .15) }); });
    if (built > 0) { const e = spring(built - .3, 2, .45); burst(G[0], G[1] - 330, built, 34, at(850, 900), 31, [SUN, INK, WHITE]); if (e > 0) for (const m of [-1, 1]) img('tree', G[0] + m * at(470, 440), G[1] + 6, at(400, 500) * e, { res: at(400, 500) }); }
    const p = spring(t - w('work', 0) - .1, 2.6, .45), off = inn(pr(t, go - .12, .34)); if (p > 0 && off < 1) save(() => { c.translate(W / 2, H / 2 - off * H); c.scale(p, p); c.rotate(-.04 - off * .25); box(at(-650, -480), at(-160, -260), at(1300, 960), at(300, 500), { f: SUN, w: 12, t }); if (V) { text('31', 0, 10, 290, { align: 'center', wt: 850 }); text('projects', 0, 175, 170, { align: 'center', wt: 850 }); } else text('31 projects', 0, 70, 214, { align: 'center', wt: 850, max: 1180 }); });
    say('work', t, TX(), at(400, 420), at(158, 160), { from: 2, max: at(660, 940), hot: ['next'] });
  },
  price(q, t) {
    fill(WHITE); const a = s0('price'), x = at(1400, 540), y = at(560, 1190), k = spring(q, 2, .55), pw = at(640, 700), ph = at(850, 860), st = w('price', 6) + .12, sh = hits(t, [st, 16]); c.fillStyle = PAPER; c.fillRect(at(1010, 0), at(0, 700), W, H);
    save(() => { c.translate(x + sh, y + (1 - k) * 900); c.rotate(-.035 + (1 - k) * .3); c.fillStyle = 'rgba(20,18,18,.14)'; c.fillRect(-pw / 2 + 24, -ph / 2 + 26, pw, ph); box(-pw / 2, -ph / 2, pw, ph, { w: 9, t, seed: 3 }); mark(-pw / 2 + 80, -ph / 2 + 86, 76); text('The price', -pw / 2 + 150, -ph / 2 + 112, 66, { wt: 820 });
      ['What we build', 'When it is ready', 'What it costs'].forEach((s, i) => { const Y = -ph / 2 + 230 + i * 118, z = pr(t, a + .35 + i * .25, .25); text(s, -pw / 2 + 60, Y, 46, { wt: 640, a: z }); c.fillStyle = GREY; c.fillRect(-pw / 2 + 60, Y + 28, (pw - 200) * z, 7); tick(pw / 2 - 74, Y - 8, 54, pr(t, w('price', 3) + i * .16, .2), INK, 12); });
      const pts = Array.from({ length: 60 }, (_, i) => { const p = i / 59; return [-pw / 2 + 80 + p * (pw - 230), ph / 2 - 120 + Math.sin(p * 26) * 46 * (1 - p * .6) - Math.sin(p * 5) * 26]; }), n = Math.floor(60 * io(pr(t, w('price', 4), st - w('price', 4) - .1))); c.fillStyle = INK; c.fillRect(-pw / 2 + 60, ph / 2 - 60, pw - 120, 5); if (n > 1) pen(pts.slice(0, n), { w: 9, t: 0, j: 0 }); const e = pts[Math.max(0, Math.min(59, n - 1))], aw = out(pr(t, st, .3)); save(() => { c.translate(e[0] + aw * 700, e[1] - aw * 300); c.rotate(.5); c.fillStyle = SUN; c.beginPath(); c.moveTo(0, 0); c.lineTo(26, -54); c.lineTo(26, -290); c.lineTo(-26, -290); c.lineTo(-26, -54); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(9, -20); c.lineTo(-9, -20); c.closePath(); c.fillStyle = INK; c.fill(); c.stroke(); });
      stamp('Agreed', at(70, 90), ph / 2 - 270, 118, t - st, { rot: -.16 }); });
    say('price', t, TX(), at(330, 380), at(136, 116), { max: at(860, 940), hot: ['writing'] });
  },
  yours(q, t) {
    fill(SUN); const x = at(1330, 540), g = at(1100, 1960), h = at(900, 1010), k = spring(q + .05, 1.8, .6), A = w('yours', 4) - .05, z = t - A; rays(x, g - h * .45, t, '#FFCF47', 1, 20); img('handover', x, g + (1 - k) * 700, h, { edge: 10 }); const bx = x + at(6, 6), by = g - h * .43;
    [['The code', -1, at(.9, 1.23)], ['The accounts', 1, at(.9, 1.23)], ['The data', -1, at(.25, .36)], ['The keys', 1, at(.25, .36)]].forEach(([s, m, v], i) => { const p = z - i * .13; if (p <= 0) return; const e = spring(p, 1.7, .52), X = bx + m * at(316, 240) * e, Y = by - at(430, 520) * v * e - at(20, 40); save(() => { c.translate(X, Y + Math.sin(t * 2 + i) * 7); c.rotate(m * .07 * e); c.scale(e, e); face(at(60, 58), 800); const ww = c.measureText(s).width; box(-ww / 2 - 34, -58, ww + 68, 104, { w: 8, t, seed: i }); text(s, 0, 20, at(60, 58), { align: 'center', wt: 800 }); }); }); burst(bx, by, z, 26, 620, 9, [WHITE, INK]);
    say('yours', t, TX(), at(330, 380), at(128, 130), { max: at(690, 940), hot: ['yours'], bar: INK, barText: SUN });
  },
  any(q, t) {
    fill(WHITE); const x = at(960, 540), g = at(1092, 1840), h = at(660, 720), G = w('any', 4) - .05, z = t - G, sh = hits(t, [G, 28]), cy = g - h * .72; save(() => { c.translate(sh, sh * .4); rays(x, cy, t * 1.6, PAPER, 1, 22); const R = at(330, 390) * (z > 0 ? spring(z, 1.8, .4) : 0); if (R > 0) { c.fillStyle = SUN; c.beginPath(); c.arc(x, cy - 20, R, 0, 7); c.fill(); }
      const O = ['window', 'bag', 'calendar', 'robot', 'browser', 'shield', 'rocket', 'bulb', 'paperq', 'pencil']; O.forEach((n, i) => { const p = z - i * .035; if (p <= 0) return; const a = Math.PI * (1 + (i + .5) / O.length) + Math.sin(t * .9 + i) * .02, e = spring(p, 1.5, .5), rx = at(800, 420), ry = at(590, 570), X = x + Math.cos(a) * rx * e, Y = g - at(250, 330) + Math.sin(a) * ry * e * at(.92, 1), s = at(170, 190) * (.9 + .25 * rnd(i)); img(n, X, Y + Math.sin(t * 3 + i * 2) * 10 + s / 2, s * Math.max(.01, e), { res: s, rot: (1 - e) * 4 + Math.sin(t * 2 + i) * .06, edge: 6 }); });
      const k = spring(q + .1, 1.9, .55); img('figure', x, g + (1 - k) * 600, h, {}); });
    burst(x, cy, z, 40, 1200, 5); say('any', t, x, at(190, 360), at(102, 112), { align: 'center', max: at(1800, 940), hot: ['build'] });
  },
  follow(q, t) {
    fill(WHITE); const g = at(930, 1560), h = at(640, 760), let_ = w('follow', 3) - .05, d = q * T.stride.stride * h / (2 * T.beat), z = io(pr(t, let_, .8)); cam(t, -at(330, 160) * z, at(70, 70) * z, 1 + at(.12, .32) * z, () => { skyline(g + 4, at(300, 380), d * .5, .5); ground(g, t); const lx = at(1330, 700);
      for (let i = 11; i >= 0; i--) { const born = q + .15 - i * .12, k = cl(born / .3), X = lx - at(230, 210) * (i + 1) - (1 - out(k)) * 500 - z * 160, n = 1 - i * .035; walker(X, g + 4, h * .8 * n, d * .86 + i * 97, { flat: i % 2 ? '#B9B4AD' : '#9C978F', a: k }); } walker(lx, g + 6, h, d, {}); });
    say('follow', t, TX(), at(210, 370), at(124, 150), { max: at(1760, 940), hot: ['them'] });
  },
  tell(q, t) {
    fill(INK); const B = T.beat, k = [0, 1, 2].map(i => { const z = q + .13 - (i + 1) * B * .5; return z <= 0 ? 0 : z < .13 ? inn(z / .13) : 1; }), sh = hits(q, [B * .5, 14], [B, 14], [B * 1.5, 24]), mx = at(265, 540), my = at(400, 560), ms = at(230, 330); rays(at(1480, 540), at(640, 1350), t, '#1F1C1B', 1, 20);
    const p = spring(t - w('tell', 2) + .15, 1.7, .58); if (p > 0) { const hx = at(1550, 560), hh = at(860, 720), y = at(1095, 1935); c.fillStyle = SUN; c.beginPath(); c.arc(hx, y - hh * .42, at(390, 330) * p, 0, 7); c.fill(); img('hello', hx, y + Math.max(0, 1 - p) * 900 + 8, hh * (1 + Math.max(0, p - 1) * .35), { edge: 9, res: hh, rot: Math.sin(t * 5) * .008 }); }
    save(() => { c.translate(sh, sh * .5); mark(mx, my, ms, { k, col: WHITE }); }); burst(mx, my, q - B * 1.5, 20, 560, 21, [SUN, WHITE]);
    say('tell', t, at(440, 540), at(445, 880), at(120, 150), { to: 2, col: WHITE, align: at('left', 'center') }); say('tell', t, at(150, 540), at(670, 1030), at(104, 104), { from: 2, col: WHITE, max: at(860, 960), align: at('left', 'center'), hot: ['need'] });
  },
};
const IDS = Object.keys(SCENE), CUT = { fit: 0, any: 0, name: 0 };                             // these three start with a hard cut
function scene(i, t) { save(() => SCENE[IDS[i]](t - s0(IDS[i]), t)); }
let GRAIN = [];
function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; let i = IDS.findIndex(k => t < s1(k)); if (i < 0) i = IDS.length - 1; const id = IDS[i], q = t - s0(id), D = .3;
  if (i && !(id in CUT) && q < D) {                                                             // torn paper is pulled across, with a yellow strip in front
    scene(i - 1, t); const k = io(q / D), way = i % 2 ? 1 : -1, tear = (lead) => { const p = mix(-.25, 1.25, k) + lead, n = 16; c.beginPath(); if (V) { const y = way > 0 ? H * p : H * (1 - p), e = way > 0 ? -300 : H + 300; c.moveTo(-50, e); for (let a = 0; a <= n; a++) c.lineTo(-50 + a * (W + 100) / n, y + rs(a + i * 7) * 34 + (a / n - .5) * 170); c.lineTo(W + 50, e); } else { const x = way > 0 ? W * p : W * (1 - p), e = way > 0 ? -300 : W + 300; c.moveTo(e, -50); for (let a = 0; a <= n; a++) c.lineTo(x + rs(a + i * 7) * 34 + (a / n - .5) * 230, -50 + a * (H + 100) / n); c.lineTo(e, H + 50); } c.closePath(); };
    tear(.07); c.fillStyle = SUN; c.fill(); tear(.022); c.fillStyle = INK; c.fill(); save(() => { tear(0); c.clip(); scene(i, t); });
  } else scene(i, t);
  if (id in CUT && id !== 'name' && q < .07) { save(() => { c.globalAlpha = 1 - q / .07; fill(WHITE); }); }
  save(() => { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .3; const b = boil(t) % 3, g = GRAIN[b]; for (let x = 0; x < W; x += g.width) for (let y = 0; y < H; y += g.height) c.drawImage(g, x, y); });
  const end = T.length - .35; if (t > end) save(() => { c.globalAlpha = cl((t - end) / .3); fill(INK); });
}
async function start(vertical) {
  V = vertical; [W, H] = V ? [1080, 1920] : [1920, 1080]; const cv = document.querySelector('canvas'); cv.width = W; cv.height = H; c = cv.getContext('2d', { alpha: false }); c.imageSmoothingQuality = 'high'; const A = '/docs/assets/', J = u => fetch(u).then(r => r.json());
  T = await J('/brand/film/work/timeline.json'); T.stride = await J(A + 'cast/stride.json'); SC = await J(A + 'scene/scene.json'); const P = await J('/brand/film/work/projects.json'); ORDER = P.map(p => p[0]); NAMES = Object.fromEntries(P); NAMES.plain = 'Your business';
  await document.fonts.load('800 60px Archivo'); await document.fonts.ready;
  await Promise.all([...ORDER.flatMap(i => [load(i, A + 'scene/' + i + '.webp'), load(i + '-1', A + 'shots/' + i + '-1.webp').catch(() => 0)]), load('plain-1', A + 'sample/shop.webp'), ...'shop interior company trip food clinic'.split(' ').map(n => load('m-' + n, A + 'sample/' + n + '.webp')), ...'plain plot tree lamp cat moon tuk skyline bag arrow robot browser calendar shield paperq pencil'.split(' ').map(n => load(n, A + 'scene/' + n + '.webp')), ...'stride stand coffee handover hello'.split(' ').map(n => load(n, A + 'cast/' + n + '.webp')), ...'figure window rocket bulb'.split(' ').map(n => load(n, A + 'art/' + n + '.webp'))]);
  GRAIN = [1, 2, 3].map(s => { const k = sheet(256, 256), g = k.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 255 - Math.floor(rnd(i * .37 + s * 91) * 20); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); return k; }); return T.length;
}
