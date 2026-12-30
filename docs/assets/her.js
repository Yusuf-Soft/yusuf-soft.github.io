// Razanne's message: one button, the shape of her voice, and the English words lighting up as she says them. Without this file the browser's own player is there.
(() => {
  const box = document.querySelector('[data-her]'); if (!box) return; const $ = s => box.querySelector(s), a = $('audio'), b = $('.her-b'), bars = [...box.querySelectorAll('.her-w i')], lines = [...box.querySelectorAll('[data-s]')], left = $('.her-t'), ALL = 63; let on = false, raf = 0;
  a.controls = false; a.hidden = true; b.hidden = left.hidden = false; box.classList.add('live');
  const hush = v => document.dispatchEvent(new CustomEvent('ys-hush', { detail: v })), len = () => a.duration || ALL;
  const draw = () => { const t = a.currentTime, k = t / len(), go = on || t > 0; bars.forEach((x, i) => x.classList.toggle('on', (i + .5) / bars.length < k)); let at = -1; lines.forEach((l, i) => { if (+l.dataset.s <= t + .1) at = i; }); lines.forEach((l, i) => l.classList.toggle('now', go && i === at)); const r = Math.max(0, Math.round(len() - t)); left.textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; if (on) raf = requestAnimationFrame(draw); };
  const set = v => { if (on === v) return; on = v; box.classList.toggle('on', v); b.setAttribute('aria-label', v ? 'Pause' : 'Play Razanne’s message'); hush(v); cancelAnimationFrame(raf); draw(); };
  a.addEventListener('playing', () => set(true)); a.addEventListener('pause', () => set(false)); a.addEventListener('ended', () => { a.currentTime = 0; set(false); draw(); });
  a.addEventListener('error', () => { set(false); a.hidden = false; a.controls = true; });
  const play = () => a.play().catch(() => set(false)); b.addEventListener('click', () => on ? a.pause() : play());
  const jump = s => { const go = () => { a.currentTime = s; draw(); }; if (a.readyState) go(); else a.addEventListener('loadedmetadata', go, { once: true }); play(); };
  $('.her-w').addEventListener('click', e => { const r = $('.her-w').getBoundingClientRect(); jump((e.clientX - r.left) / r.width * len()); }); lines.forEach(l => l.addEventListener('click', () => jump(+l.dataset.s)));
})();
