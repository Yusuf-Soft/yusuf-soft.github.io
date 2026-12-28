// The street cat, alive. She is one flat drawing until somebody presses her; then the same cat, drawn standing and cut into pieces (catparts.py), takes her place as a puppet on a skeleton:
// a spine, two-bone legs that keep their paws where they land, a tail. She gets up, stretches, walks the way cats walk, hunts, runs off, washes, and sits down again in the same spot.
// Units: her sitting height is 100, the ground is y = 0, she faces left.
(() => {
  const d = document, base = new URL('scene/', d.currentScript.src).href, V = new URL(d.currentScript.src).search, INK = '#121010', SUN = '#FDBE14', T2 = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, cl = v => Math.max(0, Math.min(1, v)), io = k => k * k * (3 - 2 * k), ss = (a, b, v) => io(cl((v - a) / (b - a)));
  // spine: head, neck, chest, middle, hips, rump; paws: near front, far front, near back, far back; tail: four angles in degrees, 0 is straight back
  const P = {
    stand: { sp: [[-23, -67.5], [-20, -59], [-14.5, -47], [7, -46], [29.5, -46], [40, -51]], pw: [[-24, -1.6], [-28, -2.4], [35, -1.6], [21, -2.4]], tl: [-35, -65, -104, -136], rot: 0 },
    down: { sp: [[-8, -80], [-8, -70], [-9, -50], [4, -38], [16, -23], [24, -11]], pw: [[-14, -1.6], [-21, -2.4], [3, -1.6], [-3, -2.4]], tl: [40, 12, 0, -14], rot: 0 },
    rise: { sp: [[-16, -74], [-14, -64], [-12, -49], [8, -42], [27, -33], [36, -31]], pw: [[-21, -1.6], [-27, -2.4], [27, -1.6], [15, -2.4]], tl: [15, 0, -20, -40], rot: 0 },
    bow: { sp: [[-38, -34], [-33, -27], [-22, -21], [3, -31], [28, -46], [38, -52]], pw: [[-56, -1.6], [-49, -2.4], [35, -1.6], [24, -2.4]], tl: [-62, -84, -100, -124], rot: .12 },
    reach: { sp: [[-34, -65], [-30, -56], [-21, -46], [2, -45], [24, -43], [34.5, -45]], pw: [[-28, -1.6], [-34, -2.4], [48, -2], [37, -2.4]], tl: [0, -10, -8, 4], rot: -.16 },
    low: { sp: [[-31, -40], [-27, -33], [-18, -25], [5, -27], [28, -27], [38.5, -27]], pw: [[-33, -1.6], [-25, -2.4], [30, -1.6], [18, -2.4]], tl: [22, 12, -5, -22], rot: .06 },
    leap: { sp: [[-34, -65], [-30, -57], [-22, -48], [0, -43], [22.5, -37], [32, -33]], pw: [[-54, -40], [-48, -31], [39, -5], [44, -11]], tl: [-10, -2, 8, 4], rot: -.1 },
    land: { sp: [[-29, -43], [-25, -36], [-17, -30], [6, -36], [28, -40], [38, -44]], pw: [[-31, -1.6], [-24, -2.4], [27, -1.6], [16, -2.4]], tl: [-40, -62, -84, -104], rot: .16 },
    hiss: { sp: [[-17, -58], [-14, -52], [-9, -45], [7, -57], [23, -47], [31, -45]], pw: [[-15, -1.6], [-20, -2.4], [23, -1.6], [14, -2.4]], tl: [-74, -90, -94, -88], rot: .1 },
  };
  const copy = v => Array.isArray(v) ? v.map(copy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)])) : v, between = (a, b, k) => Array.isArray(a) ? a.map((v, i) => between(v, b[i], k)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(n => [n, between(a[n], b[n], k)])) : mix(a, b, k);

  // ---- the drawing on its bones
  const U = 6.1, un = (x, y) => [(x - 346) / U, (y - 602) / U], R0 = P.stand.sp, FACE = un(110, 160), SH = un(262, 330), EL = un(272, 422), WR = un(232, 538), FP = un(200, 592), HJ = un(532, 340), KN = un(512, 436), HK = un(600, 500), BP = un(560, 592), TR = un(569, 297), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const REST = { body: [[R0[0], FACE], [R0[0], R0[1]], [R0[1], R0[2]], [R0[2], R0[3]], [R0[3], R0[4]], [R0[4], R0[5]]], front: [[R0[2], R0[3]], [SH, EL], [EL, WR], [WR, FP]], back: [[R0[3], R0[4]], [HJ, KN], [KN, HK], [HK, BP]] };
  const far = ([x, y], [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = cl(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); };
  // how much each bone pulls a point of the drawing
  const pull = (part, q) => { const B = REST[part], w = B.map(b => 1 / (far(q, b) + 1.2) ** 5); if (part === 'body') { const n = un(152, 238), m = un(243, 112), side = ((m[0] - n[0]) * (q[1] - n[1]) - (m[1] - n[1]) * (q[0] - n[0])) / len(n, m), h = ss(3, -4, side); w[0] = 0; const s = w.reduce((a, b) => a + b); return w.map((v, i) => i ? v / s * (1 - h) : h); } const r = ss(5, -4, q[1] - B[1][0][1]); w[0] = 0; const s = w.reduce((a, b) => a + b); return w.map((v, i) => i ? v / s * (1 - r) : r); };
  const bone = ([a, b], A, B, wide = 1) => { const t0 = ang(a, b), t1 = ang(A, B), s = Math.max(.7, Math.min(1.4, len(A, B) / len(a, b))), c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1), m = [c1 * s * c0 + s1 * wide * s0, s1 * s * c0 - c1 * wide * s0, c1 * s * s0 - s1 * wide * c0, s1 * s * s0 + c1 * wide * c0]; return [...m, A[0] - m[0] * a[0] - m[2] * a[1], A[1] - m[1] * a[0] - m[3] * a[1]]; }, on = (m, q) => [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5]];
  const bend = (a, b, l1, l2, side) => { let dx = b[0] - a[0], dy = b[1] - a[1]; const q = Math.hypot(dx, dy) || 1e-6, L = l1 + l2; if (q >= L * .999) return [mix(a[0], b[0], l1 / L), mix(a[1], b[1], l1 / L)]; const x = (q * q + l1 * l1 - l2 * l2) / (2 * q), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); dx /= q; dy /= q; return [a[0] + dx * x - dy * h * side, a[1] + dy * x + dx * h * side]; };
  const pose = (S, t) => {
    const sp = copy(S.p.sp), br = Math.sin(t * 2.6) * .3; sp[2][1] -= br; sp[3][1] -= br; const hr = S.p.rot + S.nod, fv = [FACE[0] - R0[0][0], FACE[1] - R0[0][1]], face = [sp[0][0] + fv[0] * Math.cos(hr) - fv[1] * Math.sin(hr), sp[0][1] + fv[0] * Math.sin(hr) + fv[1] * Math.cos(hr)];
    const body = [bone(REST.body[0], sp[0], face), ...[0, 1, 2, 3, 4].map(i => bone(REST.body[i + 1], sp[i], sp[i + 1]))];
    const leg = (kind, q, off, tip) => { const f = kind === 'front', B = REST[kind], root = f ? body[3] : body[4], J = B[1][0], top = on(root, [J[0] + off, J[1]]), rf = Math.atan2(B[3][0][1] - B[3][1][1], B[3][0][0] - B[3][1][0]) + tip, fl = len(...B[3]), an = [q[0] + Math.cos(rf) * fl, q[1] + Math.sin(rf) * fl], l1 = len(...B[1]), l2 = len(...B[2]), over = len(top, an) - (l1 + l2) * 1.04; if (over > 0) { const k = Math.min(over, 9) / len(top, an); top[0] += (an[0] - top[0]) * k; top[1] += (an[1] - top[1]) * k; } const mid = bend(top, an, l1, l2, f ? -1 : 1); return [[...root.slice(0, 4), root[4] + top[0] - on(root, J)[0], root[5] + top[1] - on(root, J)[1]], bone(B[1], top, mid), bone(B[2], mid, an), bone(B[3], an, q)]; };
    const tip = (q, m) => cl((-q[1] - 2.4) / 9) * m, [a, b, c, e] = S.p.pw;
    // the tail: one soft line, the wave runs down it from the root to the tip
    const line = [on(body[5], TR)]; for (let i = 0; i < 24; i++) { const k = i / 23, j = cl(k * 1.33 - .165) * 3, n = Math.min(2, Math.floor(j)), g = mix(S.p.tl[n], S.p.tl[n + 1], io(j - n)), A = (g + Math.sin(t * S.wag - k * 3) * S.swish * (.2 + k * 3)) / 57.3, z = line[i], l = TAIL / 24; line.push([z[0] + Math.cos(A) * l, Math.min(-3.4, z[1] + Math.sin(A) * l)]); }
    return { head: body[0], list: [['tail', line, 1], ['back', leg('back', e, -5, tip(e, .7)), .5], ['front', leg('front', b, -3.5, tip(b, -.7)), .5], ['body', body, 1], ['back', leg('back', c, 0, tip(c, .7)), 1], ['front', leg('front', a, 0, tip(a, -.7)), 1]] };
  };
  // other drawings of her: where the neck is, and how far the head goes with it. [x, y] of the pivot, then the line above which everything is head
  let TAIL = 54; const FLAT = { sit: { at: [-7, -76], top: -76, low: -58 }, loaf: { u: 7, x: 12, y: 3, at: [-7, -42], top: -48, low: -36, right: -4 }, wash: { u: 6.6, x: 2, y: 0, at: [-13, -60], top: -58, low: -51, right: -12 } };

  // ---- a net of small triangles over one piece; every knot knows its bones. Ten numbers a knot: place, place in the picture, six pulls
  const knots = (x0, y0, x1, y1, uv, weigh) => { const nx = Math.max(2, Math.round((x1 - x0) / 3.2)), ny = Math.max(2, Math.round((y1 - y0) / 3.2)), v = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), y = mix(y0, y1, j / ny), w = weigh([x, y]); v.push(x, y, mix(uv[0], uv[2], i / nx), mix(uv[1], uv[3], j / ny), ...w, ...Array(6 - w.length).fill(0)); if (i < nx && j < ny) { const o = j * (nx + 1) + i; ix.push(o, o + 1, o + nx + 1, o + 1, o + nx + 2, o + nx + 1); } } return { v, ix }; };
  const ribbon = (v, L, wide, half, U4) => { const W = i => 1 + (wide - 1) * Math.sin(Math.min(1, i / 9) * 1.571); L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(24, i + 1)], m = len(a, b) || 1, nx = -(b[1] - a[1]) / m * half * W(i), ny = (b[0] - a[0]) / m * half * W(i), u = mix(U4[0], U4[2], i / 24); v.set([q[0] - nx, q[1] - ny, u, U4[1], 1, 0, 0, 0, 0, 0, q[0] + nx, q[1] + ny, u, U4[3], 1, 0, 0, 0, 0, 0], i * 20); }); };
  const lift = F => q => { const h = ss(F.low, F.top, q[1]) * (F.right === undefined ? 1 : ss(F.right + 8, F.right, q[0])); return [1 - h, h]; }, uvs = (J, p) => [p.x / J.w, p.y / J.h, (p.x + p.w) / J.w, (p.y + p.h) / J.h];
  // every piece she has: name, corners, place in the picture, who pulls it
  const pieces = (J, add) => { for (const n of ['body', 'front', 'back']) { const p = J.parts[n]; add(n, [...un(p.ox, p.oy), ...un(p.ox + p.w / J.k, p.oy + p.h / J.k)], uvs(J, p), q => pull(n, q)); } for (const n of ['loaf', 'wash']) if (J.parts[n] && FLAT[n]) { const p = J.parts[n], F = FLAT[n], w = p.w / J.k / F.u, h = p.h / J.k / F.u; add(n, [F.x - w / 2, F.y - h, F.x + w / 2, F.y], uvs(J, p), lift(F)); } }, SIT = [[-36.8, -100, 36.8, 0], [0, 0, 1, 1]];

  // ---- the same pieces painted by hand, for a browser whose graphics card is switched off: no WebGL, the same cat
  const hand = (J, im) => {
    const cv = d.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true }), nets = {}, tail = J.parts.tail, half = tail.h / J.k / U / 2, U4 = uvs(J, tail), tv = new Float32Array(500), ti = Array.from({ length: 48 }, (_, i) => [i, i + 1, i + 2]).flat(); let w = 0, h = 0, px = 1, out, buf; TAIL = tail.w / J.k / U;
    const skin = (i, per) => { let at = 0, t; return () => { if (at !== px) { at = px; const k = Math.min(1, px * 1.2 / per), W = Math.max(1, Math.round((i.naturalWidth || i.width) * k)), H = Math.max(1, Math.round((i.naturalHeight || i.height) * k)), x = d.createElement('canvas'); x.width = W; x.height = H; const q = x.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, W, H); const D = q.getImageData(0, 0, W, H).data, a = new Float32Array(D.length); for (let n = 0; n < D.length; n += 4) { const o = D[n + 3] / 255; a[n] = D[n] * o; a[n + 1] = D[n + 1] * o; a[n + 2] = D[n + 2] * o; a[n + 3] = D[n + 3]; } t = { W, H, a }; } return t; }; }, sheet = skin(im, J.k * U);
    pieces(J, (n, box, uv, f) => { nets[n] = { ...knots(...box, uv, f), tx: sheet }; });
    const paint = (v, ix, M, k, T) => {
      const N = v.length / 10, X = new Float32Array(N), Y = new Float32Array(N), { W, H, a } = T; for (let i = 0; i < N; i++) { const o = i * 10; let x = 0, y = 0; for (let b = 0; b < M.length; b++) { const q = v[o + 4 + b]; if (q) { const m = M[b]; x += q * (m[0] * v[o] + m[2] * v[o + 1] + m[4]); y += q * (m[1] * v[o] + m[3] * v[o + 1] + m[5]); } } X[i] = (x + 110) * px; Y[i] = (y + 150) * px; }
      for (let n = 0; n < ix.length; n += 3) {
        const A = ix[n], B = ix[n + 1], C = ix[n + 2], ar = (X[B] - X[A]) * (Y[C] - Y[A]) - (X[C] - X[A]) * (Y[B] - Y[A]); if (Math.abs(ar) < 1e-6) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(X[A], X[B], X[C]) - .5)), x1 = Math.min(w - 1, Math.floor(Math.max(X[A], X[B], X[C]) - .5)), y0 = Math.max(0, Math.ceil(Math.min(Y[A], Y[B], Y[C]) - .5)), y1 = Math.min(h - 1, Math.floor(Math.max(Y[A], Y[B], Y[C]) - .5)), ua = v[A * 10 + 2], va = v[A * 10 + 3], ub = v[B * 10 + 2] - ua, vb = v[B * 10 + 3] - va, uc = v[C * 10 + 2] - ua, vc = v[C * 10 + 3] - va;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const dx = x + .5 - X[A], dy = y + .5 - Y[A], b = (dx * (Y[C] - Y[A]) - dy * (X[C] - X[A])) / ar, e = (dy * (X[B] - X[A]) - dx * (Y[B] - Y[A])) / ar; if (b < 0 || e < 0 || b + e > 1) continue;
          const tx = Math.max(0, Math.min(W - 1.001, (ua + b * ub + e * uc) * W - .5)), ty = Math.max(0, Math.min(H - 1.001, (va + b * vb + e * vc) * H - .5)), ix0 = tx | 0, iy0 = ty | 0, fx = tx - ix0, fy = ty - iy0, p = (iy0 * W + ix0) * 4, q = p + (iy0 < H - 1 ? W * 4 : 0), g = ix0 < W - 1 ? 4 : 0, w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy, al = a[p + 3] * w0 + a[p + g + 3] * w1 + a[q + 3] * w2 + a[q + g + 3] * w3; if (al < .5) continue;
          const o = (y * w + x) * 4, z = 1 - al / 255; for (let i = 0; i < 3; i++) buf[o + i] = (a[p + i] * w0 + a[p + g + i] * w1 + a[q + i] * w2 + a[q + g + i] * w3) * k + buf[o + i] * z; buf[o + 3] = al + buf[o + 3] * z;
        }
      }
    };
    return { cv, nets, sit: i => { nets.sit ||= { ...knots(...SIT[0], SIT[1], lift(FLAT.sit)), tx: skin(i, (i.naturalHeight || i.height) / 100) }; },
      begin: (W, H, z) => { if (w !== W || h !== H) { cv.width = w = W; cv.height = h = H; out = c.createImageData(w, h); buf = new Float32Array(w * h * 4); } px = z; buf.fill(0); },
      put: (n, M, k, wide) => { if (n === 'tail') { ribbon(tv, M, wide, half, U4); return paint(tv, ti, [ID], 1, sheet()); } const N = nets[n]; paint(N.v, N.ix, M, k, N.tx()); },
      end: () => { const D = out.data; for (let i = 0; i < buf.length; i += 4) { const a = buf[i + 3]; if (a) { const k = 255 / a; D[i] = buf[i] * k; D[i + 1] = buf[i + 1] * k; D[i + 2] = buf[i + 2] * k; } D[i + 3] = a; } c.putImageData(out, 0, 0); } };
  };

  // ---- the graphics card moves the pieces where there is one
  let kit; const load = () => kit ||= (async () => {
    const [J, im] = await Promise.all([fetch(base + 'cat-parts.json' + V).then(r => r.json()), (async () => { const i = new Image(); i.src = base + 'cat-parts.webp' + V; await i.decode(); return i; })()]); let K; try { K = card(J, im); K.spare = () => hand(J, im); K.cv.addEventListener('webglcontextlost', () => { kit = Promise.resolve(hand(J, im)); }); } catch { K = hand(J, im); } return K;
  })(), card = (J, im) => {
    const cv = d.createElement('canvas'), gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) throw 0;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
in vec2 p;in vec2 u;in vec4 a;in vec2 b;uniform vec4 M[6];uniform vec2 T[6];uniform vec4 V;out vec2 q;void main(){vec2 r=vec2(0);float w[6]=float[6](a.x,a.y,a.z,a.w,b.x,b.y);for(int i=0;i<6;i++)r+=w[i]*(mat2(M[i])*p+T[i]);q=u;gl_Position=vec4(r*V.xy+V.zw,0,1);}`)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float;in vec2 q;uniform sampler2D s;uniform float k;out vec4 o;void main(){o=texture(s,q,-.6);o.rgb*=k;}`)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0; gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const at = n => gl.getAttribLocation(pr, n), un1 = n => gl.getUniformLocation(pr, n), loc = { M: un1('M'), T: un1('T'), V: un1('V'), k: un1('k') }, tex = i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }, sheet = tex(im);
    const net = (tx, box, uv, weigh) => { const { v, ix } = knots(...box, uv, weigh); const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); [['p', 2, 0], ['u', 2, 2], ['a', 4, 4], ['b', 2, 8]].forEach(([n, c, o]) => { gl.enableVertexAttribArray(at(n)); gl.vertexAttribPointer(at(n), c, gl.FLOAT, false, 40, o * 4); }); return { va, n: ix.length, tx }; };
    const nets = {}; pieces(J, (n, box, uv, f) => { nets[n] = net(sheet, box, uv, f); });
    { const p = J.parts.tail, U4 = uvs(J, p); TAIL = p.w / J.k / U; const half = p.h / J.k / U / 2, va = gl.createVertexArray(), buf = gl.createBuffer(), v = new Float32Array(50 * 10); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, v.byteLength, gl.DYNAMIC_DRAW); [['p', 2, 0], ['u', 2, 2], ['a', 4, 4], ['b', 2, 8]].forEach(([n, c, o]) => { gl.enableVertexAttribArray(at(n)); gl.vertexAttribPointer(at(n), c, gl.FLOAT, false, 40, o * 4); });
      nets.tail = { strip: (L, wide) => { ribbon(v, L, wide, half, U4); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.uniform4fv(loc.M, Array(6).fill([1, 0, 0, 1]).flat()); gl.uniform2fv(loc.T, Array(12).fill(0)); gl.uniform1f(loc.k, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 50); } }; }
    return { cv, gl, nets, sit: i => { nets.sit ||= net(tex(i), SIT[0], SIT[1], lift(FLAT.sit)); },
      begin: (w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(loc.V, 2 / 220, -2 / 160, 220 / 220 - 1, 1 - 300 / 160); },
      put: (n, M, k, wide) => { if (n === 'tail') return nets.tail.strip(M, wide); const N = nets[n], m = [...M, ...Array(6 - M.length).fill(ID)]; gl.bindVertexArray(N.va); gl.bindTexture(gl.TEXTURE_2D, N.tx); gl.uniform4fv(loc.M, m.flatMap(b => b.slice(0, 4))); gl.uniform2fv(loc.T, m.flatMap(b => b.slice(4))); gl.uniform1f(loc.k, k); gl.drawElements(gl.TRIANGLES, N.n, gl.UNSIGNED_SHORT, 0); }, end: () => {} };
  };
  const ID = [1, 0, 0, 1, 0, 0], spin = ([x, y], r, up = 0) => { const c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y - up]; };

  // draws her on a plain canvas c whose own transform is already set; px is how many pixels one unit has
  function draw(c, S, K, t, px) {
    const { cv } = K, L = 110, UP = 150, W = 220, H = 160; K.begin(Math.ceil(W * px), Math.ceil(H * px), px); let head, eyes; const put = (n, M, k) => K.put(n, M, k, 1 + S.puff * .7);
    if (S.d === 'rig') { const z = pose(S, t); z.list.forEach(a => put(...a)); head = z.head; eyes = [[...un(124.5, 158), 2.7, 2.35], [...un(88, 158), 1, 1.7]]; }
    else { const F = FLAT[S.d], b = Math.sin(t * 2.6) * .35; head = spin(F.at, S.nod, b); put(S.d, [[1, 0, 0, 1 + b * .006, 0, 0], head], 1); eyes = S.d === 'sit' ? [[-33.9, -80.4, 2.7, 3.5], [-23.9, -80.4, 3.8, 3.6]] : []; }
    K.end(); c.drawImage(cv, 0, 0, W * px, H * px, -L, -UP, W, H); c.save(); c.transform(...head);
    if (S.lid > .02) for (const [x, y, rx, ry] of eyes) { c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, T2); c.clip(); c.fillStyle = INK; c.fillRect(x - rx, y - ry, rx * 2, ry * 2 * S.lid); c.restore(); if (S.lid > .8) { c.strokeStyle = SUN; c.lineWidth = .55; c.beginPath(); c.ellipse(x, y - .3, rx * .85, ry * .5, 0, .3, 2.8); c.stroke(); } }
    c.restore();
    if (S.moth) { const f = Math.abs(Math.sin(t * 26)); c.save(); c.translate(...S.moth); c.rotate(Math.sin(t * 5) * .4); c.fillStyle = SUN; c.strokeStyle = INK; c.lineWidth = .8; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 3 * f, -.6, 3.2 * f + .3, 4.4, s * .5, 0, T2); c.fill(); c.stroke(); } c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -2.4); c.lineTo(0, 3); c.stroke(); c.restore(); }
  }

  let next = 0; const still = () => ({ d: 'sit', p: copy(P.down), x: 0, y: 0, f: 1, nod: 0, lid: 0, wag: 2.4, swish: 5, puff: 0, sq: 1, sy: 1, moth: null });
  async function wake(img, pick) {
    const pre = new Image(); pre.src = img.currentSrc || img.src; let K; try { [K] = await Promise.all([load(), pre.decode()]); K.sit(pre); } catch { return false; }
    const host = img.offsetParent || img.parentElement, unit = img.clientHeight / 100, cv = d.createElement('canvas'), L = 110, UP = 150, WD = 220, dpr = Math.min(2, devicePixelRatio || 1); if (!unit) return; cv.className = 'prs cat'; cv.setAttribute('aria-hidden', 'true'); cv.width = WD * unit * dpr; cv.height = (UP + 10) * unit * dpr;
    Object.assign(cv.style, { width: WD * unit + 'px', height: (UP + 10) * unit + 'px', left: img.offsetLeft + img.clientWidth / 2 - L * unit + 'px', top: img.offsetTop + (100 - UP) * unit + 'px', zIndex: getComputedStyle(img).zIndex }); host.append(cv); const c = cv.getContext('2d'), S = still(); let end = 0, jobs = [], was = performance.now();
    const paint = t => { if (K.gl?.isContextLost()) { K = K.spare(); K.sit(pre); } c.setTransform(dpr * unit, 0, 0, dpr * unit, 0, 0); c.clearRect(0, 0, WD, UP + 10); c.translate(L, UP); c.scale(S.f * S.sq * (2 - S.sy), S.sy); draw(c, S, K, t, dpr * unit); cv.style.transform = `translate(${S.x * unit}px,${S.y * unit}px)`; };
    const tick = now => { if (end) return; const dt = Math.min(.05, Math.max(0, now - was) / 1000), go = jobs; was = now; jobs = []; jobs = go.filter(j => !j(dt)).concat(jobs); paint(now / 1000); requestAnimationFrame(tick); };
    const run = f => new Promise(r => jobs.push(dt => { if (f(dt)) { r(); return true; } })), over = (s, f, e = io) => { let q = 0; return run(dt => { q = Math.min(1, q + dt / s); f(e(q), q); return q >= 1; }); }, rest = s => over(s, () => {}), flat = k => k;
    const to = (name, s, e) => { const a = copy(S.p), b = P[name]; return over(s, k => { S.p = between(a, b, k); }, e); }, blink = async (n = 1) => { while (n--) await over(.2, (k, q) => { S.lid = Math.sin(q * 3.1416); }); S.lid = 0; }, look = (a, s = .3) => { const o = S.nod; return over(s, k => { S.nod = mix(o, a, k); }); }, tailUp = (w, s) => { S.wag = w; S.swish = s; };
    // from one drawing to another in the middle of a movement: a small give in the knees hides the change
    const swap = n => { S.d = n; S.sy = .93; over(.2, k => { S.sy = mix(.93, 1, k); }); }, up = async () => { await over(.12, k => { S.sy = 1 - .07 * k; }); S.p = copy(P.down); S.nod = 0; swap('rig'); await to('rise', .26); await to('stand', .28); }, sit = async () => { await to('rise', .28); await to('down', .24, k => k * k); swap('sit'); S.nod = 0; await rest(.12); };
    const turn = async () => { const a = copy(S.p); await over(.13, k => { S.sq = 1 - .82 * k; S.p = between(a, P.land, k * .5); }); S.f = -S.f; const b = copy(S.p); await over(.16, k => { S.sq = .18 + .82 * k; S.p = between(b, P.stand, k); }); S.sq = 1; };
    // the walk of a cat: back foot, front foot of the same side, then the other side; a paw on the ground stays on its spot
    const go = (dist, { T = .74, v: V = 78, duty = .62, lift = 7, run: fast = 0 } = {}) => {
      let gone = 0, ph = 0, q = 0; const from = copy(S.p), OFF = fast ? [.08, 0, .56, .64] : [.25, .75, 0, .5];
      return run(dt => {
        q += dt; const left = dist - gone, v = V * Math.min(1, .15 + q / .35, .2 + left / (V * .28)), step = Math.min(left, v * dt); gone += step; ph += dt / T; S.x -= S.f * step;
        const inn = cl(q / .28), g = inn * cl(left / (V * .16)), reach = v * T * duty, base = between(from, P.stand, io(cl(q / .3))), beat = Math.sin(ph * T2 * (fast ? 1 : 2)), m = fast ? 7 : 1.1;
        base.pw = [[-24, 0], [-23, 0], [33, 0], [31, 0]].map((w, i) => { const u = (ph + OFF[i]) % 1, down = u < duty, k = down ? u / duty : (u - duty) / (1 - duty), x = down ? mix(-reach / 2, reach / 2, k) : mix(reach / 2, -reach / 2, io(k)), y = down ? 0 : -Math.sin(k * 3.1416) * lift; return [mix(mix(from.pw[i][0], w[0], inn), w[0] + x, g), y * g - (i % 2 ? 2.4 : 1.6)]; });
        base.sp.forEach((s, i) => { s[1] += beat * m * g * (fast ? [-.6, -.5, -.7, .6, .9, .8] : [.35, .5, 1, .6, -1, -1])[i] - (fast ? 4 * g : 0); });
        if (fast) { base.sp[4][0] += beat * 6 * g; base.sp[5][0] += beat * 6 * g; base.tl = base.tl.map((w, i) => mix(w, -8 + i * 6 + beat * 8, g)); } else { base.sp[0][0] += Math.sin(ph * T2 * 2 + 1) * 1.1 * g; S.nod = Math.sin(ph * T2 * 2) * .025 * g; }
        S.p = base; return left <= .4;
      });
    };
    const home = async () => { if (Math.abs(S.x) > 2) { if (Math.sign(S.x) !== S.f) await turn(); await go(Math.abs(S.x)); } if (S.f < 0) await turn(); const x = S.x; over(.3, k => { S.x = x * (1 - k); }); await sit(); };
    const ACTS = [
      // she gets up, stretches with a yawn, takes a walk and comes back
      async () => {
        await blink(); await look(-.12, .25); await up(); await rest(.1); await to('bow', .55); await over(.25, k => { S.lid = k; S.nod = -.1 * k; }); await rest(.55); await over(.25, k => { S.lid = 1 - k; S.nod = -.1 * (1 - k); }); await to('reach', .5); await rest(.2); await to('stand', .32);
        tailUp(3.4, 9); await go(150); await look(.14, .25); await blink(2); await rest(.2); S.nod = 0; await home();
      },
      // a moth: she drops low, wiggles, leaps, misses, and pretends nothing happened
      async () => {
        let q = 0, live = 1; S.moth = [-75, -118]; run(dt => { q += dt; if (live) S.moth = [mix(-75, -96, cl(q / 1.6)) + Math.sin(q * 3) * 9, -92 + Math.sin(q * 4.3) * 9 - 26 * cl(1 - q)]; return !live; });
        await look(-.16, .3); await rest(.35); await up(); await to('low', .3); tailUp(9, 13); for (let i = 0; i < 6; i++) { const a = copy(S.p), o = i % 2 ? 4 : -4; await over(.1, k => { S.p = between(a, P.low, k); S.p.sp[4][0] += o * k; S.p.sp[5][0] += o * 1.2 * k; }, flat); }
        const a = copy(S.p), x = S.x; over(.2, k => { S.p = between(a, P.leap, k); }); await over(.52, (k, r) => { S.x = x - 82 * r; S.y = -44 * Math.sin(r * 3.1416); if (r > .62) S.p = between(P.leap, P.land, cl((r - .62) / .38)); if (r > .4 && live) { live = 0; const m = [...S.moth], x0 = S.x; over(1.5, z => { S.moth = [m[0] + (x0 - S.x) + 24 * z + Math.sin(z * 16) * 8, m[1] - 60 * z]; }, flat).then(() => { S.moth = null; }); } }, flat);
        S.y = 0; tailUp(3, 8); await rest(.12); await to('stand', .28); await look(-.34, .3); await rest(.7); await look(.05, .25); await blink(); await home();
      },
      // a fright: arched back, every hair up, gone; she comes back from the other side as if she owned the street
      async () => {
        S.p = copy(P.down); swap('rig'); const a = copy(S.p); over(.16, k => { S.puff = k; }); await over(.34, (k, r) => { S.p = between(a, P.hiss, cl(k * 1.5)); S.y = -30 * Math.sin(r * 3.1416); }, flat); S.y = 0; tailUp(22, 4); await rest(.5); tailUp(3, 5); over(.4, k => { S.puff = 1 - k; }); await to('low', .14);
        const box = cv.getBoundingClientRect(), mid = box.left + L * unit, off = mid / unit + 130, back = (d.documentElement.clientWidth - mid) / unit + 120; await go(off, { T: .34, v: 520, duty: .3, lift: 11, run: 1 }); S.p = copy(P.stand); await rest(.5); S.x = back; tailUp(3.2, 9); if (back > 330) await go(back - 230, { T: .42, v: 260, duty: .5, lift: 9 }); await home(); await blink(2);
      },
      // she washes a paw, then her face, and lies down for a moment
      async () => {
        await blink(); if (K.nets.wash) { swap('wash'); for (let i = 0; i < 7; i++) await over(.34, (k, r) => { S.nod = Math.sin(r * 3.1416) * .11; }, flat); S.nod = 0; swap('sit'); await rest(.2); } await look(.12, .25); await blink(); await look(0, .2);
        if (K.nets.loaf) { await over(.2, k => { S.sy = 1 - .16 * k; }); swap('loaf'); for (let i = 0; i < 2; i++) await over(1, (k, r) => { S.nod = Math.sin(r * 3.1416) * .07; }, flat); S.nod = 0; await over(.16, k => { S.sy = 1 + .05 * k; }); swap('sit'); } await blink(2);
      },
    ];
    const act = pick ?? next++ % ACTS.length; cv.dataset.act = act; paint(was / 1000); img.style.visibility = 'hidden'; requestAnimationFrame(tick);
    try { await Promise.race([ACTS[act](), new Promise(r => setTimeout(r, 24000))]); } finally { end = 1; img.style.visibility = ''; cv.remove(); }
  }
  // her pieces are fetched when she comes near the screen, so she answers at once
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !matchMedia('(prefers-reduced-motion:reduce)').matches) { near.disconnect(); load().catch(() => {}); } }, { rootMargin: '300px' }); d.querySelectorAll('.f-cat,.toy[data-toy=cat]').forEach(e => near.observe(e));
  window.ysCat = Object.assign(wake, { P, draw, still, load });
})();
