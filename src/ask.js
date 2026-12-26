// "Get a price" answers in a window over the page: four short questions, the price as they go, and everything sent to us by email.
// Without JavaScript, or opened in a new tab, the same links lead to the full price page.
import { KINDS, EXTRAS, CARE, VALID_DAYS } from './prices.mjs'; import { PLATFORMS } from './platforms.mjs'; import { site } from './content.mjs';
(() => {
  const d = document, num = n => n.toLocaleString('en'), rng = ([a, b]) => `${num(a)} to ${num(b)}`, en = x => x[0], here = new URL('.', d.currentScript?.src || location.href).href;
  if (typeof HTMLDialogElement !== 'function' || d.querySelector('.quote')) return;
  const el = (t, c, x) => { const n = d.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; }, read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const A = { k: '', z: 0, x: [], care: false, on: '', name: '', email: '', phone: '', note: '' }; let box, step = 0, from;
  const HEAD = ['What do you need?', 'How big is it?', 'Where should it live, and what else?', 'Who is asking?'];
  const opt = (type, name, value, label, small, on) => { const l = el('label'), i = el('input'), s = el('span', '', label); i.type = type; i.name = name; i.value = value; i.checked = on; if (small) s.append(el('small', '', small)); l.append(i, s); return l; };
  const group = (legend, cls, items) => { const f = el('fieldset'), q = el('div', 'qk ' + cls); f.append(el('legend', legend ? '' : 'sr', legend || HEAD[step]), q); q.append(...items); return f; };
  const field = (label, name, type, extra = {}) => { const l = el('label', 'ak-f', label), i = el(type === 'area' ? 'textarea' : 'input'); if (type !== 'area') i.type = type; i.name = name; i.value = A[name]; Object.assign(i, extra); l.append(i); return l; };
  // The same sums as the price page (quote.js); a test holds the two together.
  const sums = () => {
    const k = KINDS.find(k => k.id === A.k), s = k.steps[A.z], on = EXTRAS.filter(e => A.x.includes(e.id) && !e.not?.includes(k.id)), rows = [[en(k.name), `${en(k.size)}: up to ${num(s[0])}. ${en(k.base)}`, [k.price[0] + s[1], k.price[1] + s[2]]], ...on.map(e => [en(e.name), '', e.price])];
    const sum = rows.reduce((a, r) => [a[0] + r[2][0], a[1] + r[2][1]], [0, 0]), more = on.reduce((n, e) => n + e.weeks, 0) + A.z; if (A.care) rows.push([`${en(CARE.name)} (a month)`, 'Not in the total.', CARE.price]);
    return { k, on, rows, sum, total: `EGP ${rng(sum)}`, time: `${k.weeks[0] + more} to ${k.weeks[1] + more} weeks`, link: `${site.url}quote/#k=${k.id}&z=${A.z}${on.length ? '&x=' + on.map(e => e.id).join(',') : ''}${A.care ? '&care=1' : ''}` };
  };
  const words = () => {
    const s = sums(), want = (read('ys-bag') || []).map(x => x?.x).filter(Boolean), until = new Date(Date.now() + VALID_DAYS * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    return ['Hello Yusuf, I need a price for this.', '', `Name: ${A.name}`, !!A.email && `Email: ${A.email}`, !!A.phone && `Phone: ${A.phone}`, '', `What I need: ${en(s.k.name)}`, `${en(s.k.size)}: up to ${num(s.k.steps[A.z][0])}`, `Built on: ${A.on || 'Choose for me'}`, `Also: ${[...s.on.map(e => en(e.name)), A.care && en(CARE.name)].filter(Boolean).join(', ') || 'nothing else for now'}`, !!A.note && `\nMore about it:\n${A.note}`, !!want.length && `\nThings I liked on your website:\n${want.map(x => `- ${x}`).join('\n')}`, '', `Estimate: ${s.total}`, `Time: ${s.time}`, `Good until: ${until}`, `See it laid out: ${s.link}`].filter(l => l || l === '').join('\n');
  };
  const est = () => { const s = sums(), day = x => x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), k1 = n => n >= 1000 ? `${Math.round(n / 1000)}k` : num(n), pay = p => `${k1(s.sum[0] * p / 100)} to ${k1(s.sum[1] * p / 100)}`; return { who: A.name, made: day(new Date()), until: day(new Date(Date.now() + VALID_DAYS * 864e5)), rows: s.rows.map(r => [r[0], r[1], rng(r[2])]), total: s.total, time: s.time, pays: [['40%', 'to start', pay(40)], ['30%', 'when you approve the preview', pay(30)], ['30%', 'at handover', pay(30)]], note: 'This is an estimate. The final price is fixed in writing before any work starts.', link: s.link }; };
  const foot = () => { const s = A.k && sums(); box.querySelector('.ak-p b').textContent = s ? s.total : 'Choose and it appears'; box.querySelector('.ak-p span').textContent = s ? s.time : ''; };
  const draw = focus => {
    const f = box.querySelector('form'), body = box.querySelector('.ak-b'), k = KINDS.find(k => k.id === A.k), back = box.querySelector('.ak-back'), go = box.querySelector('.ak-go'); body.textContent = ''; box.querySelector('h2').textContent = HEAD[step]; box.querySelector('.ak-n').textContent = `Question ${step + 1} of 4`; box.querySelector('.ak-s').textContent = '';
    if (step === 0) body.append(group('', 'kinds2', KINDS.map(x => opt('radio', 'k', x.id, en(x.name), `from EGP ${num(x.price[0])}`, x.id === A.k))));
    if (step === 1) body.append(group(en(k.size), 'three', k.steps.map((s, i) => opt('radio', 'z', i, `up to ${num(s[0])}`, '', i === A.z))));
    if (step === 2) body.append(group('Built on', 'chips', [['', 'Choose for me'], ...PLATFORMS.filter(p => p.pick).map(p => [p.name, p.name]), ['Something else', 'Something else']].map(([v, n]) => opt('radio', 'on', v, n, '', v === A.on))), group('Add anything?', 'xs', [...EXTRAS.filter(e => !e.not?.includes(k.id)).map(e => opt('checkbox', 'x', e.id, en(e.name), `+ ${num(e.price[0])}`, A.x.includes(e.id))), opt('checkbox', 'care', '1', en(CARE.name), `${num(CARE.price[0])} a month`, A.care)]));
    if (step === 3) { const g = el('div', 'ak-g'); g.append(field('Your name', 'name', 'text', { maxLength: 80, autocomplete: 'name', required: true }), ...(site.booking ? [field('Your email', 'email', 'email', { maxLength: 120, autocomplete: 'email', required: true })] : []), field('Phone (optional)', 'phone', 'tel', { maxLength: 40, autocomplete: 'tel' })); body.append(g, field('Tell us about it (optional)', 'note', 'area', { maxLength: 1500, rows: 3 })); }
    back.hidden = !step; go.textContent = step < 3 ? 'Next' : site.booking ? 'Send' : 'Send by email'; foot(); if (focus) { const t = f.querySelector('.ak-b input:checked,.ak-b input'); (t || go).focus({ preventScroll: true }); body.scrollTop = 0; }
  };
  const say = x => { box.querySelector('.ak-s').textContent = x; };
  const sent = title => { const body = box.querySelector('.ak-b'), s = sums(); step = 4; say(''); box.querySelector('h2').textContent = title; box.querySelector('.ak-n').textContent = ''; body.textContent = ''; body.append(el('p', 'ak-l', site.booking ? 'Yusuf has it, and a copy is on its way to you. The answer comes by email.' : 'Your answers are written in a new email. Press send there and Yusuf has it.')); const b = el('ul', 'ak-r'); s.rows.forEach(r => { const li = el('li'); li.append(el('span', '', r[0]), el('b', '', `EGP ${rng(r[2])}`)); b.append(li); }); body.append(b); box.querySelector('.ak-back').hidden = true; box.querySelector('.ak-go').textContent = 'Close'; box.querySelector('.ak-go').focus(); };
  const send = async () => {
    if (!A.name) { say('Write your name, so we know who to answer.'); box.querySelector('[name=name]').focus(); return; }
    if (!site.booking) { const a = el('a'); a.href = `mailto:${site.email}?subject=${encodeURIComponent(`Price request from ${A.name}`)}&body=${encodeURIComponent(words())}`; box.append(a); a.click(); a.remove(); sent('Your request is ready.'); return; }
    if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(A.email)) { say('Write an email that works. The answer goes there.'); box.querySelector('[name=email]').focus(); return; }
    const go = box.querySelector('.ak-go'); go.disabled = true; say('Sending.'); let r; try { r = await (await fetch(site.booking, { method: 'POST', body: JSON.stringify({ kind: 'request', from: 'price window', name: A.name, email: A.email, phone: A.phone, text: words(), est: est(), trap: '' }) })).json(); } catch { r = {}; } go.disabled = false;
    if (r.ok) sent('Sent.'); else say('That did not go through. Try again, or write to us by email.');
  };
  const build = () => {
    box = el('dialog', 'ask'); box.setAttribute('aria-labelledby', 'ak-h');
    box.innerHTML = '<form novalidate><header><div><p class="ak-n" aria-live="polite"></p><h2 id="ak-h"></h2></div><button type="button" class="ak-x" aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M5 5l14 14M19 5L5 19"/></svg></button></header><div class="ak-b"></div><p class="ak-s" role="alert"></p><footer><p class="ak-p" role="status"><b></b><span></span></p><div><button type="button" class="link ak-back">Back</button><button class="btn ak-go"></button></div></footer></form>';
    const img = el('img', 'ak-w'); img.src = here + 'cast/understand.webp'; img.alt = ''; box.prepend(img); d.body.append(box);
    const f = box.querySelector('form'); box.querySelector('.ak-x').addEventListener('click', () => box.close()); box.querySelector('.ak-back').addEventListener('click', () => { step--; draw(true); });
    let down; box.addEventListener('pointerdown', e => { down = e.target === box; }); box.addEventListener('click', e => { if (e.target === box && down) box.close(); }); box.addEventListener('close', () => { if (step === 4) step = 0; from?.focus({ preventScroll: true }); });
    f.addEventListener('input', e => { const t = e.target; if (t.name === 'x') A.x = [...f.querySelectorAll('[name=x]:checked')].map(i => i.value); else if (t.name === 'care') A.care = t.checked; else if (t.name === 'z') A.z = +t.value; else if (t.name === 'k') { A.k = t.value; try { localStorage.setItem('ys-need', JSON.stringify(A.k)); } catch { /* storage is off */ } } else A[t.name] = t.value.trim(); say(''); foot(); });
    f.addEventListener('submit', e => { e.preventDefault(); if (step === 4) { box.close(); return; } if (step === 0 && !A.k) { say('Choose the closest one. You can explain it later.'); return; } if (step === 3) { send(); return; } step++; draw(true); });
  };
  // Every "Get a price" button opens it. The footer link and shared estimates still go to the full page.
  d.addEventListener('click', e => {
    const a = e.target.closest?.('a[data-ask]'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (!box) build(); from = a; const want = new URL(a.href).searchParams.get('k') || (A.k ? '' : read('ys-need')); if (KINDS.some(k => k.id === want)) { if (want !== A.k) { A.k = want; A.z = 0; } if (new URL(a.href).searchParams.get('k')) step = Math.max(step, 1); }
    draw(false); box.showModal(); box.querySelector('.ak-b input:checked,.ak-b input')?.focus({ preventScroll: true });
  }, true);
})();
