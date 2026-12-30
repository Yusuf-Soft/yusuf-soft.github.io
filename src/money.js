// Prices are set once, in US dollars (prices.mjs). This shows them in the visitor's own currency, on every page, and lets them choose another.
// The rates are our own copy (rates.mjs refreshes it), so nobody else is asked anything. It also runs two small things prices need: the language counter and the questions behind the "?".
import R from './rates.json'; import { WHY, SAID } from './why.mjs';
(() => {
  const d = document, KEY = 'ys-cur', has = c => Object.hasOwn(R.rates, c), all = s => [...d.querySelectorAll(s)]; let cur;
  const near = () => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return Object.keys(R.zones).find(c => R.zones[c].split(' ').includes(z)) || 'USD'; } catch { return 'USD'; } };
  const linked = new URLSearchParams(location.hash.slice(1)).get('c'); try { cur = localStorage.getItem(KEY); } catch { /* storage is off */ } if (has(linked)) cur = linked; if (!has(cur)) cur = near();
  // Dollars stay as written. Anything else is rounded to a number a person would say: two figures, or steps of five when it starts with a one.
  const conv = n => { if (cur === 'USD' || !n) return n; const v = n * R.rates[cur], p = 10 ** (Math.floor(Math.log10(v)) - 1), s = v / p < 20 ? p / 2 : p; return Math.round(Math.round(v / s) * s); };
  const fmt = n => new Intl.NumberFormat('en', { style: 'currency', currency: cur, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(n).replace(/\u00a0/g, ' ');
  // Nobody scrolls through a hundred currencies: type the first letters of your country, of the money or its code, and it is there. The plain list stays underneath for the code that reads it.
  const el = (t, x, c) => { const n = d.createElement(t); if (x) n.textContent = x; if (c) n.className = c; return n; }, money = new Intl.DisplayNames('en', { type: 'currency' }), land = new Intl.DisplayNames('en', { type: 'region' });
  const ALSO = { US: 'USA America United States', GB: 'UK England Scotland Wales Britain', AE: 'UAE Emirates Dubai Abu Dhabi', NL: 'Holland', TR: 'Turkey', KR: 'Korea', CI: 'Ivory Coast', CZ: 'Czech Republic', CD: 'Congo', SA: 'KSA' }, NAME = { PS: 'Palestine' }, plain = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ''); let lands, made = 0;
  const label = i => i.closest('.ask') ? cur : `${cur} ${money.of(cur)}`;
  const find = q => { lands ||= Object.entries(R.lands).flatMap(([c, l]) => l.split(' ').map(k => { const n = NAME[k] || land.of(k); return { c, n, m: `${c} ${money.of(c)}`, a: plain(`${n} ${ALSO[k] || ''}`), b: plain(`${c} ${money.of(c)}`) }; })).sort((a, b) => a.n.localeCompare(b.n)); q = plain(q).trim(); if (!q) return lands;
    const rank = x => ` ${x.a} `.includes(` ${q} `) ? -1 : x.a.startsWith(q) ? 0 : (' ' + x.a).includes(' ' + q) ? 1 : (' ' + x.b).includes(' ' + q) ? 2 : 9; return lands.map(x => [rank(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || (a[1].c === 'USD' && !/^United/.test(a[1].n)) - (b[1].c === 'USD' && !/^United/.test(b[1].n))).map(x => x[1]); };
  const finder = sel => {
    const w = el('span', '', 'cb'), i = el('input'), u = el('ul'), id = 'cb' + ++made; let hits = [], at = -1; w.dataset.cb = ''; u.id = id; u.hidden = true; u.setAttribute('role', 'listbox'); u.setAttribute('aria-label', 'Countries'); i.type = 'text'; i.placeholder = 'Type your country'; i.autocomplete = 'off'; i.spellcheck = false;
    for (const [k, v] of Object.entries({ role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list', 'aria-label': 'Currency. Type your country' })) i.setAttribute(k, v);
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true'); sel.classList.add('cb-s'); w.append(i, u); sel.before(w);
    const mark = n => { at = n; [...u.children].forEach((o, k) => o.setAttribute('aria-selected', k === n)); const o = u.children[n]; if (o && hits.length) { i.setAttribute('aria-activedescendant', o.id); if (o.offsetTop < u.scrollTop) u.scrollTop = o.offsetTop; else if (o.offsetTop + o.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = o.offsetTop + o.offsetHeight - u.clientHeight; } else i.removeAttribute('aria-activedescendant'); };
    const open = () => { const q = i.value; hits = find(q); u.replaceChildren(...(hits.length ? hits.map((x, k) => { const o = el('li'); o.id = `${id}-${k}`; o.setAttribute('role', 'option'); o.append(el('b', x.n), el('span', x.m)); return o; }) : [Object.assign(el('li', 'Nothing starts like that. Try another letter.'), { role: 'option', ariaDisabled: 'true' })])); u.hidden = false; u.scrollTop = 0; w.classList.add('open'); i.setAttribute('aria-expanded', 'true'); mark(q.trim() && hits.length ? 0 : -1); };
    const shut = () => { u.hidden = true; w.classList.remove('open'); i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); i.value = label(i); }, pick = k => { const x = hits[k]; if (!x) return; M.set(x.c); shut(); };
    i.addEventListener('focus', () => { i.value = ''; open(); }); i.addEventListener('click', () => { if (u.hidden) { i.value = ''; open(); } }); i.addEventListener('blur', shut);
    i.addEventListener('input', e => { e.stopPropagation(); open(); }); i.addEventListener('change', e => e.stopPropagation());
    i.addEventListener('keydown', e => { const n = hits.length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (u.hidden) { i.value = ''; return open(); } if (n) mark((at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + n) % n); } else if (e.key === 'Enter') { e.preventDefault(); if (!u.hidden) pick(at); } else if (e.key === 'Escape' && !u.hidden) { e.preventDefault(); e.stopPropagation(); shut(); } else if (u.hidden && e.key.length === 1 && !e.ctrlKey && !e.metaKey) { i.value = ''; } });
    u.addEventListener('mousedown', e => e.preventDefault()); u.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const o = e.target.closest('li'); if (o) pick([...u.children].indexOf(o)); });
  };
  const M = { get cur() { return cur; }, date: new Date(R.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), conv, fmt, show: n => fmt(conv(n)), range: ([a, b]) => `${fmt(a)} to ${b.toLocaleString('en')}`,
    note: () => cur === 'USD' ? '' : `Shown in ${cur} from our price in US dollars, at the rate of ${M.date}.`,
    set(c) { if (!has(c)) return; cur = c; try { localStorage.setItem(KEY, c); } catch { /* storage is off */ } paint(); d.dispatchEvent(new CustomEvent('ys-cur')); },
    picker(sel) { const n = new Intl.DisplayNames('en', { type: 'currency' }); sel.replaceChildren(...Object.keys(R.rates).map(c => [c, n.of(c)]).sort((a, b) => a[0].localeCompare(b[0])).map(([c, x]) => { const o = d.createElement('option'); o.value = c; o.textContent = `${c} ${x}`; return o; })); sel.value = cur; finder(sel); } };
  const paint = () => { all('[data-usd]').forEach(e => { e.textContent = M.show(+e.dataset.usd); }); all('[data-usd2]').forEach(e => { e.textContent = M.range(e.dataset.usd2.split(',').map(n => conv(+n))); }); all('[data-cur]').forEach(e => { e.textContent = cur; }); all('[data-rate]').forEach(e => { e.textContent = M.note(); }); all('select[data-money]').forEach(s => { if (!s.options[1]) M.picker(s); s.value = cur; s.closest('[hidden]')?.removeAttribute('hidden'); }); all('.cb input').forEach(i => { if (i !== d.activeElement) i.value = label(i); }); };
  window.ysMoney = M; paint(); d.addEventListener('change', e => { if (e.target.matches?.('select[data-money]')) { e.stopPropagation(); M.set(e.target.value); } });

  // − and + beside the number of languages
  d.addEventListener('click', e => { const b = e.target.closest?.('[data-lng]'); if (!b) return; const i = b.parentElement.querySelector('input'); i.value = Math.max(+i.min, Math.min(+i.max, (+i.value || 1) + +b.dataset.lng)); i.dispatchEvent(new Event('input', { bubbles: true })); });

  // the "?" under a price
  let box;
  d.addEventListener('click', e => {
    const b = e.target.closest?.('[data-why]'); if (!b) return; if (!box) {
      box = el('dialog', '', 'why'); box.setAttribute('aria-labelledby', 'why-h'); const h = el('h2', 'Questions about the price'), x = el('button', 'Close', 'btn ink'), top = el('header'); h.id = 'why-h'; x.type = 'button'; x.addEventListener('click', () => box.close()); top.append(h, x);
      box.append(top, ...WHY.map(([q, a, list], i) => { const w = el('details'), s = el('summary', q); w.open = !i; w.append(s, el('p', a)); if (list) { const u = el('ul', '', 'ticks'); u.append(...list.map(l => el('li', l))); w.append(u); } if (!i) { const c = el('blockquote', '', 'said'), g = el('a', SAID.go, 'link'); g.href = new URL('../' + SAID.to, document.querySelector('script[src*="money.js"]').src).href; c.append(el('p', SAID.q), el('footer', SAID.by + '. '), g); w.append(c); } return w; }));
      box.addEventListener('click', e => { if (e.target === box) box.close(); });
    }
    d.body.append(box); box.showModal();
  });
})();
