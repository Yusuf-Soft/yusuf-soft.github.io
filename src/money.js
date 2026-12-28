// Prices are set once, in US dollars (prices.mjs). This shows them in the visitor's own currency, on every page, and lets them choose another.
// The rates are our own copy (rates.mjs refreshes it), so nobody else is asked anything. It also runs two small things prices need: the language counter and the questions behind the "?".
import R from './rates.json'; import { WHY } from './why.mjs';
(() => {
  const d = document, KEY = 'ys-cur', has = c => Object.hasOwn(R.rates, c), all = s => [...d.querySelectorAll(s)]; let cur;
  const near = () => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return Object.keys(R.zones).find(c => R.zones[c].split(' ').includes(z)) || 'USD'; } catch { return 'USD'; } };
  const linked = new URLSearchParams(location.hash.slice(1)).get('c'); try { cur = localStorage.getItem(KEY); } catch { /* storage is off */ } if (has(linked)) cur = linked; if (!has(cur)) cur = near();
  // Dollars stay as written. Anything else is rounded to a number a person would say: two figures, or steps of five when it starts with a one.
  const conv = n => { if (cur === 'USD' || !n) return n; const v = n * R.rates[cur], p = 10 ** (Math.floor(Math.log10(v)) - 1), s = v / p < 20 ? p / 2 : p; return Math.round(Math.round(v / s) * s); };
  const fmt = n => new Intl.NumberFormat('en', { style: 'currency', currency: cur, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(n).replace(/\u00a0/g, ' ');
  const M = { get cur() { return cur; }, date: new Date(R.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), conv, fmt, show: n => fmt(conv(n)), range: ([a, b]) => `${fmt(a)} to ${b.toLocaleString('en')}`,
    note: () => cur === 'USD' ? '' : `Shown in ${cur} from our price in US dollars, at the rate of ${M.date}.`,
    set(c) { if (!has(c)) return; cur = c; try { localStorage.setItem(KEY, c); } catch { /* storage is off */ } paint(); d.dispatchEvent(new CustomEvent('ys-cur')); },
    picker(sel) { const n = new Intl.DisplayNames('en', { type: 'currency' }); sel.replaceChildren(...Object.keys(R.rates).map(c => [c, n.of(c)]).sort((a, b) => a[0].localeCompare(b[0])).map(([c, x]) => { const o = d.createElement('option'); o.value = c; o.textContent = `${c} ${x}`; return o; })); sel.value = cur; } };
  const paint = () => { all('[data-usd]').forEach(e => { e.textContent = M.show(+e.dataset.usd); }); all('[data-usd2]').forEach(e => { e.textContent = M.range(e.dataset.usd2.split(',').map(n => conv(+n))); }); all('[data-cur]').forEach(e => { e.textContent = cur; }); all('[data-rate]').forEach(e => { e.textContent = M.note(); }); all('select[data-money]').forEach(s => { if (!s.options[1]) M.picker(s); s.value = cur; s.closest('[hidden]')?.removeAttribute('hidden'); }); };
  window.ysMoney = M; paint(); d.addEventListener('change', e => { if (e.target.matches?.('select[data-money]')) { e.stopPropagation(); M.set(e.target.value); } });

  // − and + beside the number of languages
  d.addEventListener('click', e => { const b = e.target.closest?.('[data-lng]'); if (!b) return; const i = b.parentElement.querySelector('input'); i.value = Math.max(+i.min, Math.min(+i.max, (+i.value || 1) + +b.dataset.lng)); i.dispatchEvent(new Event('input', { bubbles: true })); });

  // the "?" under a price
  let box; const el = (t, x, c) => { const n = d.createElement(t); if (x) n.textContent = x; if (c) n.className = c; return n; };
  d.addEventListener('click', e => {
    const b = e.target.closest?.('[data-why]'); if (!b) return; if (!box) {
      box = el('dialog', '', 'why'); box.setAttribute('aria-labelledby', 'why-h'); const h = el('h2', 'Questions about the price'), x = el('button', 'Close', 'btn ink'), top = el('header'); h.id = 'why-h'; x.type = 'button'; x.addEventListener('click', () => box.close()); top.append(h, x);
      box.append(top, ...WHY.map(([q, a, list], i) => { const w = el('details'), s = el('summary', q); w.open = !i; w.append(s, el('p', a)); if (list) { const u = el('ul', '', 'ticks'); u.append(...list.map(l => el('li', l))); w.append(u); } return w; }));
      box.addEventListener('click', e => { if (e.target === box) box.close(); });
    }
    d.body.append(box); box.showModal();
  });
})();
