// Press a drawing and it answers, each in its own way (the owner asked for this on 2026-12-27). A drawing is one flat picture, so for a second
// it is swapped for a small stage where its parts are cut out and move on their own: palm leaves, wheels, eyelids, bricks. Numbers are percent of the picture.
(() => {
  const d = document, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, INK = '#141212', SUN = '#FDBE14', busy = new WeakSet(), SPRING = 'cubic-bezier(.2,1.7,.4,1)';
  const poly = P => P.map(([x, y]) => `${x}% ${y}%`).join(','), ring = (x, y, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i / n * 6.2832), y + ry * Math.sin(i / n * 6.2832)]);
  async function stage(img) {
    const src = img.currentSrc || img.src, pre = new Image(); pre.src = src; try { await pre.decode(); } catch { return null; } const at = img.offsetParent || img.parentElement;
    const nw = img.naturalWidth, nh = img.naturalHeight, bw = img.clientWidth, bh = img.clientHeight, fits = getComputedStyle(img).objectFit === 'contain', k = Math.min(bw / nw, bh / nh), w = fits ? nw * k : bw, h = fits ? nh * k : bh; if (!w || !h) return null;
    let x = img.offsetLeft + (bw - w) / 2, y = img.offsetTop + (bh - h) / 2; const host = at.contains(img.parentElement) && getComputedStyle(img.parentElement).position !== 'static' ? img.parentElement : at;
    const el = d.createElement('span'), cs = getComputedStyle(img); el.className = 'prs'; el.setAttribute('aria-hidden', 'true'); Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', mixBlendMode: cs.mixBlendMode, zIndex: cs.zIndex }); host.append(el);
    const holes = [], all = []; let base;
    const S = {
      el, w, h, img,
      go: (e, frames, o = {}) => { const a = e.animate(frames, { duration: 900, easing: 'ease-in-out', ...o }); all.push(a.finished.catch(() => {})); return a; },
      add: (css, cls = '') => { const e = d.createElement('i'); e.className = cls; Object.assign(e.style, css); el.append(e); return e; },
      cut: (P, o, hole = P) => { const e = S.add({ inset: 0, background: `url("${src}") 0 0/100% 100% no-repeat`, clipPath: `polygon(${poly(P)})`, transformOrigin: `${o[0]}% ${o[1]}%` }); if (hole?.length) holes.push(hole); if (holes.length) base.style.clipPath = `polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${holes.map(H => poly([...H, H[0], [0, 0]])).join(',')})`; return e; },
      dot: (x, y, r, fill = SUN, ry = r * w / h, line = Math.max(1, w * .008)) => S.add({ left: x - r + '%', top: y - ry + '%', width: r * 2 + '%', height: ry * 2 + '%', borderRadius: '50%', background: fill, border: line ? `${line}px solid ${INK}` : 0 }),
      lid: (x, y, rx, ry, times = 2, wait = 0) => { const e = S.dot(x, y, rx, INK, ry, 0); e.style.transformOrigin = '50% 0'; e.style.transform = 'scaleY(0)'; S.go(e, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)', offset: .4 }, { transform: 'scaleY(1)', offset: .6 }, { transform: 'scaleY(0)' }], { duration: 210, iterations: times, delay: wait }); },
      puff: (x, y, dx, dy, r, wait = 0) => { const e = S.dot(x, y, r, '#fff'); e.style.opacity = 0; S.go(e, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${dx * w / 100}px,${dy * h / 100}px) scale(1.5)`, opacity: 0 }], { duration: 620, delay: wait, easing: 'ease-out' }); },
      rays: (x, y, r0, r1, n = 8, wait = 0) => { for (let i = 0; i < n; i++) { const e = S.add({ left: x + '%', top: y + '%', width: w * (r1 - r0) / 100 + 'px', height: Math.max(2, w * .016) + 'px', background: i % 2 ? SUN : INK, borderRadius: '9px', transformOrigin: '0 50%', opacity: 0 }), R = `rotate(${i * 360 / n + 12}deg)`; S.go(e, [{ transform: `${R} translateX(${w * r0 / 100}px) scaleX(0)`, opacity: 1 }, { transform: `${R} translateX(${w * r0 / 100}px) scaleX(1)`, opacity: 1, offset: .5 }, { transform: `${R} translateX(${w * r1 / 100}px) scaleX(0)`, opacity: 1 }], { duration: 420, delay: wait, easing: 'ease-out' }); } },
      done: () => Promise.race([Promise.all(all), new Promise(r => setTimeout(r, 5000))]),
    };
    base = S.add({ inset: 0, background: `url("${src}") 0 0/100% 100% no-repeat` }); img.style.visibility = 'hidden'; S.off = () => { img.style.visibility = ''; el.remove(); }; return S;
  }
  const rot = (...a) => a.map(v => ({ transform: `rotate(${v}deg)` })), hop = (S, up = 16, o = {}) => { S.el.style.transformOrigin = '50% 100%'; const t = (y, x, z) => ({ transform: `translateY(${-y * S.h / 100}px) scale(${x},${z})` }); S.go(S.el, [t(0, 1, 1), { ...t(0, 1.08, .86), offset: .2 }, { ...t(up, .95, 1.07), offset: .5, easing: 'ease-in' }, { ...t(0, 1.07, .9), offset: .78 }, t(0, 1, 1)], { duration: 760, easing: 'ease-out', ...o }); };
  const ACT = {
    // the leaves sway, dates come loose, land, bounce and roll
    tree(S) {
      const P = [[0, 0], [100, 0], [100, 56], [57, 56], [56, 41], [45, 41], [44, 56], [0, 56]], e = S.cut(P, [50, 43], [[0, 0], [100, 0], [100, 56], [57, 56], [57, 38], [44, 38], [44, 56], [0, 56]]); S.go(e, rot(0, 5, -4.5, 3.5, -2, 1, 0), { duration: 1500 });
      [[38, 48, -20], [62, 50, 17], [67, 46, 30]].forEach(([x, y, to], i) => { const b = S.dot(x, y, 3.6, SUN, 3.2), D = (98 - y - 3) * S.h / 100, X = to * S.w / 100, f = (q, z, r) => ({ transform: `translate(${X * q}px,${D * z}px) rotate(${r}deg)` }); S.go(b, [{ ...f(0, 0, 0), easing: 'cubic-bezier(.5,0,.9,.6)' }, { ...f(.3, 1, 90), offset: .42, easing: 'ease-out' }, { ...f(.5, .84, 160), offset: .55, easing: 'ease-in' }, { ...f(.7, 1, 250), offset: .68, easing: 'ease-out' }, { ...f(1, 1, 400), offset: .88 }, { ...f(1, 1, 400), opacity: 0 }], { duration: 1500, delay: 160 + i * 170, fill: 'both' }); });
    },
    // somebody knocked on the post: it shivers, a moth leaves the light
    lamp(S) {
      S.el.style.transformOrigin = '50% 100%'; S.go(S.el, rot(0, 1.6, -1.4, 1, -.6, .3, 0), { duration: 620 });
      const m = S.add({ left: '50%', top: '17%', width: S.w * .09 + 'px', height: S.w * .07 + 'px' }, 'moth'); S.go(m, Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 12.57 - 1.5, r = .34 + i * .012; return { transform: `translate(${Math.cos(a) * S.w * r}px,${Math.sin(a) * S.w * r * .72}px)`, opacity: i > 22 || !i ? 0 : 1 }; }), { duration: 2300, easing: 'linear' }); S.go(m, [{ scale: '1 1' }, { scale: '.25 1' }], { duration: 90, iterations: 26, direction: 'alternate' });
    },
    // the cat is a character of her own (cat.js); where the browser cannot draw her she jumps
    cat(S) { hop(S, 42, { duration: 820 }); S.puff(20, 98, -16, -4, 4, 610); S.puff(82, 98, 14, -4, 4, 610); },
    // the engine starts: lights, smoke, wheels that really turn
    tuk(S) {
      const T = S.img.closest('.f-tuk') ? 3600 : 2600; [[11.6, 86.4, 8.7], [84.4, 84.6, 8.1]].forEach(([x, y, r]) => { const e = S.cut(ring(x, y, r, r * S.w / S.h), [x, y]); S.go(e, [{ transform: 'rotate(0)' }, { transform: 'rotate(-2520deg)' }], { duration: T, easing: 'cubic-bezier(.45,0,.4,1)' }); });
      S.go(S.el, Array.from({ length: 9 }, (_, i) => ({ transform: `translateY(${i % 2 ? -S.h * .014 : 0}px)` })), { duration: 380, iterations: Math.floor(T / 380), easing: 'linear' });
      const g = S.add({ left: '-34%', top: '30%', width: '50%', height: '46%', background: `radial-gradient(ellipse at 96% 48%,${SUN}e0,${SUN}00 68%)`, opacity: 0 }); S.go(g, [0, 1, .2, 1, 1, 0].map(opacity => ({ opacity })), { duration: 900 }); for (let i = 0; i < 6; i++) S.puff(100, 80, 20 + i % 3 * 6, -14 - i % 2 * 12, 3.4, i * 120);
    },
    // the bag swings, its tag turns and two coins jump in
    bag(S) {
      hop(S, 8); const h = S.cut([[18, 0], [76, 0], [76, 31], [18, 31]], [47, 31]); S.go(h, rot(0, 7, -6, 3, 0)); const t = S.cut([[60, 46], [70, 44], [79, 51], [79, 68], [62, 72], [58, 54]], [67, 49], null); S.go(t, rot(0, -26, 22, -12, 6, 0), { duration: 1000 });
      [[34, -30], [58, -44]].forEach(([x, up], i) => { const e = S.dot(x, 28, 7), H = S.h / 100; S.go(e, [{ transform: `translateY(${up * H}px) scale(.4)`, opacity: 0 }, { transform: `translateY(${up * H}px) scaleX(1)`, opacity: 1, offset: .2 }, { transform: `translateY(${up * .5 * H}px) scaleX(.2)`, offset: .55 }, { transform: 'translateY(0) scaleX(1)', opacity: 1, offset: .9 }, { transform: 'translateY(0)', opacity: 0 }], { duration: 640, delay: i * 130, fill: 'both', easing: 'ease-in' }); });
    },
    // the window gets its picture and its words
    browser(S) {
      const c = S.add({ left: '14%', top: '69%', width: '72%', height: '17%', background: '#fff', transformOrigin: '100% 50%' }); S.go(c, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(1)', offset: .25 }, { transform: 'scaleX(0)' }], { duration: 800, fill: 'both', easing: 'steps(9)' }); const b = S.add({ left: '17%', top: '30%', width: '64%', height: '32%', background: SUN, border: `${Math.max(1.5, S.w * .02)}px solid ${INK}`, borderRadius: '4px', transformOrigin: '50% 50%' }); S.go(b, [{ transform: 'scale(0) rotate(-8deg)' }, { transform: 'scale(1) rotate(-3deg)', offset: .35, easing: 'linear' }, { transform: 'scale(1) rotate(-3deg)', offset: .85 }, { transform: 'scale(0) rotate(-3deg)' }], { duration: 1200, easing: SPRING, fill: 'both' }); [12, 22.5, 32.7].forEach((x, i) => S.go(S.dot(x, 15 - i * .8, 2.8, '#fff', undefined, 0), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 300, delay: i * 110, fill: 'both' }));
    },
    // a day is torn off
    calendar(S) {
      const P = [[7, 28], [92, 22], [98, 86], [13, 96]], a = S.cut(P, [50, 24], null), H = S.h / 100; S.go(a, [{ transform: 'none' }, { transform: `translateY(${6 * H}px) rotate(5deg)`, offset: .25 }, { transform: `translate(${50 * H}px,${-20 * H}px) rotate(38deg)`, opacity: 1, offset: .7 }, { transform: `translate(${84 * H}px,${30 * H}px) rotate(70deg)`, opacity: 0 }], { duration: 900, fill: 'both', easing: 'ease-in' }); const day = S.cut([[41, 44], [59, 42], [61, 61], [43, 64]], [51, 53], null); S.go(day, [{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: .5 }, { transform: 'scale(1.7) rotate(-8deg)', offset: .72 }, { transform: 'scale(1)' }], { duration: 1100 }); S.el.style.transformOrigin = '50% 0'; S.go(S.el, rot(0, 4, -3, 1, 0), { duration: 700 });
    },
    // he says yes, blinks, and has an idea
    robot(S) {
      const e = S.cut([[0, 0], [100, 0], [100, 91], [0, 91]], [47, 88]); [[29.6, 59.4], [63.6, 58.4]].forEach(([x, y]) => { S.lid(x, y, 7, 6.6, 2, 260); e.append(S.el.lastChild); }); const g = S.dot(47, 6, 5.4, SUN, undefined, 0); e.append(g); S.go(g, [0, 1, 0, 1, 0, 1, 0].map(opacity => ({ opacity })), { duration: 1100, fill: 'both' }); S.go(e, rot(0, -11, 10, -7, 5, 0), { duration: 1100 }); S.rays(47, 6, 9, 20, 7, 640);
    },
    // it draws a line under itself, then taps twice
    pencil(S) { S.el.style.transformOrigin = '50% 50%'; S.go(S.el, [[0, 0], [-14, -9], [10, -6], [-10, -9], [8, -5], [0, 3], [0, -4], [0, 0]].map(([x, r]) => ({ transform: `translateX(${x * S.w / 100}px) rotate(${r}deg)` })), { duration: 900 }); const l = S.add({ left: '12%', top: '98%', width: '76%', height: Math.max(3, S.w * .05) + 'px', background: SUN, borderRadius: '9px', transformOrigin: '0 50%' }); S.go(l, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: .7 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: 1000, fill: 'both' }); },
    // it takes a hit and turns once
    shield(S) { S.go(S.el, [{ transform: 'perspective(500px) rotateY(0) scale(1)' }, { transform: 'perspective(500px) rotateY(180deg) scale(1.1)', offset: .5 }, { transform: 'perspective(500px) rotateY(360deg) scale(1)' }], { duration: 800 }); S.rays(50, 48, 52, 72, 10, 620); },
    // work starts on the empty land
    plot(S) {
      const H = S.h / 100, W = S.w / 100, br = [[[20, 55], [33, 44], [40, 52], [40, 60], [33, 62], [20, 58]], [[31, 74], [48, 64], [49, 77], [36, 83]]]; br.forEach((P, i) => { const e = S.cut(P, [30, 60], null); S.go(e, [{ transform: 'none' }, { transform: `translateY(${-13 * H}px) rotate(${i ? 9 : -10}deg)`, offset: .4, easing: 'ease-in' }, { transform: 'none', offset: .75 }, { transform: `translateY(${-2 * H}px)`, offset: .86 }, { transform: 'none' }], { duration: 760, delay: i * 140, easing: 'ease-out' }); });
      const s = S.cut([[56, 86], [57, 69], [68, 63], [83, 36], [87, 36], [87, 43], [74, 68], [72, 80]], [60, 82], null); S.go(s, [{ transform: 'none' }, { transform: `translate(${-3 * W}px,${4 * H}px) rotate(-7deg)` }, { transform: `translate(${1 * W}px,${-5 * H}px) rotate(9deg)` }, { transform: 'none' }], { duration: 640, iterations: 2 }); [0, 640].forEach(t => { S.puff(60, 80, -12, -12, 1.8, t + 230); S.puff(63, 82, -4, -18, 1.4, t + 260); S.puff(58, 83, -16, -4, 1.4, t + 290); });
      const b = S.cut([[63.5, 0], [84.5, 2], [84, 28], [63, 25]], [74, 26]); S.go(b, rot(0, -7, 6, -4, 2, 0), { duration: 1200 });
    },
    // the pen signs, the seal is pressed
    paperq(S) { const e = S.cut([[56, 78], [60, 64], [88, 31], [101, 38], [99, 48], [66, 79]], [62, 72], [[70, 56], [90, 31], [101, 38], [99, 48], [84, 62]]), W = S.w / 100; S.go(e, Array.from({ length: 13 }, (_, i) => ({ transform: i % 12 ? `translate(${-22 + i * 2.4}${''}px,${i % 2 ? -5 : 4}px)`.replace(/(-?[\d.]+)px/g, (m, n) => n * W + 'px') : 'none' })), { duration: 900 }); const q = S.cut(ring(45.6, 81, 9.4, 8.6), [45.6, 81], null); S.go(q, [{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: .6 }, { transform: 'scale(1.6)', offset: .8 }, { transform: 'scale(1)' }], { duration: 1100 }); },
    sun(S) { const D = ring(50, 49, 31, 32.5), e = S.cut(D, [50, 49], D), out = S.el.firstChild; out.style.transformOrigin = '50% 49%'; S.go(out, [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(90deg) scale(1.14)', offset: .6 }, { transform: 'rotate(180deg) scale(1)' }], { duration: 1200 }); S.go(e, [1, .88, 1.1, 1].map(v => ({ transform: `scale(${v})` })), { duration: 800 }); },
    moon(S) { S.go(S.el, rot(0, -28, 20, -10, 5, 0), { duration: 1500 }); S.lid(29, 28, 10, 8, 2, 400); S.lid(73, 30, 9, 9, 2, 400); },
  };
  const NAMES = new RegExp(`/scene/(${Object.keys(ACT).join('|')})\\b(?!-)`), who = i => i && (NAMES.exec(i.currentSrc || i.src)?.[1] || (/\/cast\//.test(i.src) && !i.closest('a,button,.ys,dialog') && 'cast'));
  async function answer(img) { const k = who(img); if (!k || calm || busy.has(img)) return; busy.add(img); try { if (k === 'cat' && window.ysCat && await window.ysCat(img) !== false) return; const S = await stage(img); if (S) { try { k === 'cast' ? hop(S, 3) : ACT[k](S); await S.done(); } finally { S.off(); } } } finally { busy.delete(img); } }
  // wood on nails: the plank you press swings, its neighbours feel it
  const swing = a => a.closest('ul').querySelectorAll('a').forEach(x => { const me = x === a, m = me ? 1 : .22; if (me) x.style.zIndex = 2; x.animate([0, -6, 4.5, -3, 1.5, 0].map((v, i) => ({ transform: `translateX(${me && i === 1 ? 14 : 0}px) rotate(${v * m}deg)`, transformOrigin: '50% 50%' })), { duration: me ? 760 : 520, delay: me ? 0 : 70, easing: 'ease-out' }); });
  // under the mouse a sign gives on its nail and settles; the one above and the one below feel it
  if (!calm && matchMedia('(hover:hover)').matches) d.querySelectorAll('.post li').forEach(li => li.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; const give = (x, m, wait) => x?.querySelector('a')?.animate([0, 3.2, -2.2, 1.2, -.5, 0].map(v => ({ transform: `rotate(${v * m}deg)`, transformOrigin: '50% 50%' })), { duration: 720, delay: wait, easing: 'ease-out' }); give(li, 1, 0); give(li.previousElementSibling, -.28, 60); give(li.nextElementSibling, -.28, 60); }));
  // a client's card is stamped down and its logo jumps
  const stamp = a => { const i = a.querySelector('img'); a.animate([{ transform: 'none' }, { transform: 'scale(.9)', background: SUN, offset: .3 }, { transform: 'scale(1.05) rotate(-1.5deg)', background: SUN, offset: .65 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); i?.animate([{ transform: 'none' }, { transform: 'scale(.82)', offset: .3 }, { transform: 'translateY(-12%) scale(1.12) rotate(3deg)', offset: .62 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); };
  const plainClick = e => !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey), HOLD = [['.lg-v a', 300, stamp], ['.mad-l a', 620, a => answer(a.querySelector('img'))], ['.dk-q', 420, a => answer(a.querySelector('img'))]];
  // these lead somewhere: the answer is seen first, then the link does its work
  d.addEventListener('click', e => { const h = HOLD.find(x => e.target.closest?.(x[0])); if (!h || calm || !e.detail || !plainClick(e)) return; const a = e.target.closest(h[0]);   // the keyboard, and our own second click, go straight on
    e.preventDefault(); e.stopPropagation(); if (a.dataset.held) return; a.dataset.held = 1; h[2](a); setTimeout(() => { delete a.dataset.held; a.click(); }, h[1]); }, true);
  d.addEventListener('click', e => {
    const T = e.target; if (!T.closest || T.closest('.lg-v,.mad-l,.dk-q')) return; const p = T.closest('.post a'); if (p && !calm) swing(p);
    const box = T.closest('.toy,.f-tuk,.plot .ground'), inSky = i => { const r = i.getBoundingClientRect(); return r.width && getComputedStyle(i).opacity > .5 && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2; };
    const img = T.matches('img') ? T : box ? box.querySelector('img') : T.closest('a,button,input,select,form,.plan,h1,h2,p') ? null : [...d.querySelectorAll('.orb img')].find(inSky); if (!img) return;   // the sun hangs behind the street, so it is found by where the press fell
    if (img.matches('.f-lamp')) { const g = img.nextElementSibling, on = g.classList.toggle('on'); if (on && !calm) g.animate([0, .9, .1, .7, .2, 1].map(opacity => ({ opacity })), { duration: 520 }); }
    if (box?.matches('.toy[data-toy=lamp]') && !calm) box.animate([0, .9, .1, .7, .2, 1].map(opacity => ({ opacity })), { duration: 520, pseudoElement: '::before' }); answer(img);
  });
})();
