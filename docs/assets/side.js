// "On this page": every part of a long page in one small menu on the right edge, so a visitor who chose one thing can change their mind at any moment.
// Wide screens show it all the time as a thin strip and open it under the mouse; smaller ones show a tab that opens with a press.
(() => {
  const d = document, main = d.querySelector('main'); if (!main || d.querySelector('.home .map,.street,.quote,.trip')) return;
  const secs = [], el = (t, c, x) => { const n = d.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  main.querySelectorAll('h2').forEach(h => { let s = h.closest('main section') || h.parentElement; if (s.querySelectorAll('h2').length > 2) s = h; if (h.closest('dialog,.cta,[hidden],form,[aria-live]') || !h.getClientRects().length || secs.some(x => x.s === s)) return; secs.push({ s, n: h.textContent.trim().replace(/\.$/, '') }); });
  if (secs.length < 3) return;
  const nav = el('nav', 'onp'), tab = el('button', 'onp-t'), ul = el('ul'); nav.setAttribute('aria-label', 'On this page'); tab.type = 'button'; tab.setAttribute('aria-label', 'On this page'); tab.setAttribute('aria-expanded', 'false'); ul.id = 'side-l'; tab.setAttribute('aria-controls', ul.id); tab.append(el('i'), el('span', '', 'On this page'));
  secs.forEach((x, i) => { x.s.id ||= 'part-' + (i + 1); const li = el('li'), a = x.a = el('a'), ic = d.querySelector(`.mad-l a[href="#${x.s.id}"] img`); a.href = '#' + x.s.id; if (ic) { const m = el('img'); m.src = ic.currentSrc || ic.src; m.alt = ''; a.append(m); li.className = 'pic'; nav.classList.add('pics'); } a.append(el('span', '', x.n)); li.append(a); ul.append(li); });
  nav.append(tab, ul); main.after(nav); let pin = false; const set = o => { nav.classList.toggle('open', o); tab.setAttribute('aria-expanded', o); };
  tab.addEventListener('click', () => { pin = !(pin && nav.classList.contains('open')); if (!pin && matchMedia('(hover:hover)').matches) nav.dataset.shut = 1; set(pin); });
  nav.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !nav.dataset.shut) set(true); }); nav.addEventListener('pointerleave', e => { delete nav.dataset.shut; if (e.pointerType === 'mouse' && !pin) set(false); });
  ul.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) set(true); }); nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget) && !pin && !nav.matches(':hover')) set(false); });
  ul.addEventListener('click', e => { if (e.target.closest('a')) { pin = false; nav.dataset.shut = 1; set(false); } });
  d.addEventListener('pointerdown', e => { if (!nav.contains(e.target)) { pin = false; set(false); } }); d.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { pin = false; set(false); } });
  let due = 0, was; const here = () => { due = 0; const y = innerHeight * .42; let c = null; secs.forEach(x => { if (x.s.getBoundingClientRect().top < y) c = x; }); if (c === was) return; was?.a.removeAttribute('aria-current'); c?.a.setAttribute('aria-current', 'true'); was = c; };
  addEventListener('scroll', () => { due ||= requestAnimationFrame(here); }, { passive: true }); here();
})();
