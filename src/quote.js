// Fills in the estimate as the visitor chooses, and sends the same words to email, print or the brief. The sum itself is in prices.mjs.
import { KINDS, LANGS, VALID_DAYS, NOTE, PAYS, payPart, estimate, langCount, upTo } from './prices.mjs'; import { site } from './content.mjs';
(() => {
  const d = document, $ = s => d.querySelector(s), f = $('#q'); if (!f) return; const M = window.ysMoney, know = k => KINDS.some(x => x.id === k), extra = () => [...f.querySelectorAll('[name=x]')], num = n => n.toLocaleString('en'), rng = ([a, b]) => `${num(a)} to ${num(b)}`, TITLE = 'Estimate from Yusuf Soft';
  let ask = new URLSearchParams(location.search).get('k'); if (!ask) try { ask = JSON.parse(localStorage.getItem('ys-need')); } catch { /* nothing chosen yet */ } if (know(ask)) f.querySelector(`[name=k][value=${ask}]`).checked = true;
  // A link to an estimate opens the same estimate. Older links said x=two for a second language.
  const H = new URLSearchParams(location.hash.slice(1)); if (know(H.get('k'))) { f.querySelector(`[name=k][value=${H.get('k')}]`).checked = true; if (/^[012]$/.test(H.get('z'))) f.z.value = H.get('z'); const X = (H.get('x') || '').split(','); extra().forEach(i => { if (X.includes(i.value)) i.checked = true; }); f.l.value = X.includes('two') ? 2 : langCount(H.get('l')); f.care.checked = H.get('care') === '1'; }
  const day = new Date(), until = new Date(day.getTime() + VALID_DAYS * 864e5), date = x => x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); let text = '', was = '', est; const hint = $('#q-fit').textContent, lhint = $('#q-lng').textContent;
  const draw = () => {
    const k = KINDS.find(x => x.id === f.k.value); $('#q-size').textContent = k.size[0]; [...f.z].forEach((r, i) => { r.nextElementSibling.textContent = upTo(k.steps[i][0]); });
    extra().forEach(i => { const off = [...(i.closest('label').dataset.not || '').split(',')].includes(k.id); i.closest('label').hidden = off; if (off) i.checked = false; });
    const e = estimate({ k: k.id, z: +f.z.value, x: extra().filter(i => i.checked).map(i => i.value), l: f.l.value, care: f.care.checked }, M.conv), { sum, parts, time } = e;
    $('#q-lng').textContent = e.n > 1 ? LANGS.base + '.' : lhint;
    const tb = $('#paper tbody'); tb.textContent = ''; e.rows.forEach(([n, more, p]) => { const tr = d.createElement('tr'), a = d.createElement('td'), b = d.createElement('td'); a.textContent = n; if (more) { const m = d.createElement('small'); m.textContent = more; a.append(m); } b.textContent = rng(p); tr.append(a, b); tb.append(tr); });
    const who = f.n.value.trim(), total = M.range(sum), link = `${site.url}quote/#${e.hash}&c=${M.cur}`; $('.pq-sum b').textContent = $('.qbar b').textContent = total; $('.pq-time').textContent = `Time: ${time}`; $('.pq-meta').textContent = [who && `For: ${who}`, date(day), `good until ${date(until)}`].filter(Boolean).join(', ');
    const note = [NOTE, M.note()].filter(Boolean).join(' '); est = { who, made: date(day), until: date(until), rows: e.rows.map(r => [r[0], r[1], M.range(r[2])]), total, time, pays: PAYS.map(([a, b, p]) => [a, b, payPart(sum, p)]), note, link };
    text = [TITLE, who && `For: ${who}`, '', 'What you get', ...e.rows.flatMap(r => [`- ${r[0]}`, `  ${M.range(r[2])}`]), '- Changes: as many as you like until handover', '', `Total: ${total}`, `Time: ${time}`, `Good until: ${date(until)}`, '', 'How you pay', ...PAYS.map(p => `- ${p[0]} ${p[1]}`), '', note, '', 'See it laid out:', link].filter((l, i) => l || i !== 1).join('\n');
    $('#q-said').dataset.text = text; $('#q-said').dataset.est = JSON.stringify(est); if (!site.booking) $('#q-em').href = `mailto:${site.email}?subject=${encodeURIComponent(TITLE + (who ? `, ${who}` : ''))}&body=${encodeURIComponent(text)}`; $('#q-said').textContent = '';
    d.querySelectorAll('[data-pay]').forEach(b => { b.textContent = payPart(sum, +b.dataset.pay); }); $('#q-wkb').style.setProperty('--f', 3 + e.weeks[1] / 1.5);
    if (was && was !== total) { const b = $('.pq-sum b'), last = parts.at(-1)?.name; b.classList.remove('hit2'); void b.offsetWidth; b.classList.add('hit2'); $('#q-bub').textContent = [`${k.name[0]}, ${e.up} ${k.size[0].toLowerCase()}. Got it.`, `${last}? Added.`, 'Good list. Still one page.', 'Now we’re talking.'][Math.min(3, parts.length)]; } was = total;
    const bud = +$('#q-bud').value.replace(/[^\d]/g, ''), fit = $('#q-fit'); if (!bud) fit.textContent = hint; else if (bud >= sum[1]) fit.textContent = 'Yes. It covers even the top of this estimate.'; else if (bud >= sum[0]) fit.textContent = 'Yes, if we keep the scope tight. We would settle it in writing first.'; else { const cut = [...parts].sort((a, b) => a.price[0] - b.price[0]).find(p => sum[0] - p.price[0] <= bud); fit.textContent = cut ? `Not all of it. Leave “${cut.name}” for later and it fits.` : e.small <= bud ? `Not at this size. Start with the smallest one, from ${M.fmt(e.small)}, and grow later.` : `Not this one yet. The smallest version starts at ${M.fmt(e.small)}. Tell us anyway: a smaller first step is often enough.`; }
  };
  f.addEventListener('input', draw); f.l.addEventListener('change', () => { f.l.value = langCount(f.l.value); draw(); }); f.addEventListener('submit', e => e.preventDefault()); d.addEventListener('ys-cur', draw); draw();
  new IntersectionObserver(e => $('.qbar').classList.toggle('off', e[0].isIntersecting || e[0].boundingClientRect.top < 0)).observe($('#paper'));
  // The estimate as a picture: the share sheet where there is one, a saved file where there is not.
  $('#q-pic').addEventListener('click', async e => {
    const b = e.currentTarget, said = $('#q-said'); b.disabled = true; said.textContent = 'Drawing it.';
    try { const file = new File([await ysCard(est, new URL('.', d.querySelector('script[src*="card.js"]').src).href)], 'yusuf-soft-estimate.png', { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { said.textContent = ''; await navigator.share({ files: [file], title: TITLE }); } else { const a = d.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); said.textContent = 'Saved as a picture.'; } } catch (x) { said.textContent = x.name === 'AbortError' ? '' : 'The picture did not work here. Save it as a PDF instead.'; } b.disabled = false;
  });
  // With the server the designed email is sent for you. Without it, a mail program can only be handed plain words, so on a computer the designed one is copied, ready to paste.
  $('#q-em').addEventListener('click', e => {
    if (site.booking) { e.preventDefault(); const k = d.querySelector('.keepf'); k.scrollIntoView({ block: 'center', behavior: 'smooth' }); k.email.focus({ preventScroll: true }); return; }
    if (!window.ClipboardItem || !matchMedia('(pointer:fine)').matches) return; const blob = (s, type) => new Blob([s], { type }); navigator.clipboard.write([new ClipboardItem({ 'text/html': blob(ysEstimate(est, site.url), 'text/html'), 'text/plain': blob(text, 'text/plain') })]).then(() => { $('#q-said').textContent = 'The designed version is copied. Paste it into the email in place of the text.'; }, () => {});
  });
  $('#q-pr').addEventListener('click', () => print());
  $('#q-br').addEventListener('click', () => sessionStorage.setItem('ys-note', JSON.stringify({ need: [f.k.value, ...(f.care.checked ? ['care'] : [])], company: f.n.value.trim(), text })));
})();
