// Renting or owning, and the pretend trip paid in parts. Nothing here is sent or saved.
(() => {
  const M = window.ysMoney, egp = n => M.fmt(Math.round(n)), usd = n => '$' + n.toLocaleString('en'), DAY = 864e5;
  document.querySelectorAll('[data-oc]').forEach(box => {
    const q = s => box.querySelector(s), v = k => { const e = q(`[data-k=${k}]`); return e.type === 'checkbox' ? e.checked : Math.max(0, +e.value || 0); };
    const draw = () => {
      const y = v('years'), a = v('month') * 12 + v('sales') * v('cut') / 100, b = v('run') + (v('care') ? M.conv(+box.dataset.care) * 12 : 0), rent = a * y, own = v('build') + b * y, top = Math.max(rent, own, 1);
      q('[data-y]').textContent = y + (y === 1 ? ' year' : ' years'); q('[data-rent]').textContent = egp(rent); q('[data-own]').textContent = egp(own); q('[data-br]').style.width = rent / top * 100 + '%'; q('[data-bo]').style.width = own / top * 100 + '%';
      const back = a > b ? Math.ceil(v('build') / (a - b) * 12) : 0, when = back < 24 ? `${back} month${back === 1 ? '' : 's'}` : `${Math.floor(back / 12)} years${back % 12 ? ` and ${back % 12} month${back % 12 === 1 ? '' : 's'}` : ''}`;
      q('[data-say]').textContent = !back ? 'On these numbers renting costs less. Keep the subscription, unless it cannot do what you need.' : rent > own ? `Your own system pays for itself in ${when}. After ${y === 1 ? 'a year' : y + ' years'} you have kept ${egp(rent - own)}.` : `Your own system pays for itself in ${when}. Before that, renting costs less.`;
    };
    // The example numbers follow the currency until the visitor types their own.
    const ex = [...box.querySelectorAll('[data-dol]')], turn = () => { ex.forEach(i => { if (!i.dataset.typed) i.value = M.conv(+i.dataset.dol); }); draw(); };
    box.addEventListener('input', e => { if (e.target.dataset.dol) e.target.dataset.typed = 1; draw(); }); document.addEventListener('ys-cur', turn); turn();
  });

  document.querySelectorAll('[data-pp]').forEach(box => {
    const q = s => box.querySelector(s), v = k => { const e = q(`[data-k=${k}]`); return e.type === 'checkbox' ? e.checked : e.value; };
    const now = new Date(); now.setHours(12, 0, 0, 0); const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; }, iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const short = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const inp = q('[data-k=date]'); inp.min = iso(plus(now, 45)); inp.max = iso(plus(now, 540)); inp.value = iso(plus(now, 150));
    let list = [], pay = [], at = 0;
    const plan = () => {
      const n = +v('n'), total = v('price') * v('qty'), ok = inp.value >= inp.min && inp.value <= inp.max, trip = new Date((ok ? inp.value : iso(plus(now, 150))) + 'T12:00');
      const min = plus(now, 21), wish = plus(trip, -37), end = wish < min ? min : wish; let left = total;   // the last part is due 37 days before travel, never sooner than three weeks from today
      pay = Array.from({ length: n }, (_, i) => { const sum = i === n - 1 ? left : Math.ceil(left / (n - i)); left -= sum; const d = new Date(now.getTime() + (end - now) / (n - 1) * i); d.setHours(12, 0, 0, 0); return { sum, d }; });
      const E = [], soon = d => d <= now ? plus(now, 1) : d, add = (d, o) => E.push({ d: soon(d), ...o }), miss = v('late') ? 1 : -1;
      E.push({ d: now, st: [0, 'Paid'], mail: ['Your place is booked', `We received ${usd(pay[0].sum)} of ${usd(total)}. Here is your private page for the travel forms.`], note: `New booking. ${usd(total - pay[0].sum)} to come in ${n - 1} part${n > 2 ? 's' : ''}.` });
      pay.forEach((p, i) => { if (!i) return; const k = `Payment ${i + 1}`;
        add(plus(p.d, -7), { st: [i, 'Link ready'], note: `The link for payment ${i + 1} made itself and is ready to send.` });
        add(plus(p.d, -5), { st: [i, 'Reminded'], mail: [`Reminder: ${usd(p.sum)} is due on ${short(p.d)}`, `${k} of ${n}. Press here to pay by card or bank transfer.`], note: 'The guest has been reminded.' });
        if (i === miss) { add(p.d, { st: [i, 'Due today'], mail: [`${k} is due today`, `${usd(p.sum)}. Here is your link again.`], note: 'Not paid yet. The guest was told again.' }); add(plus(p.d, 3), { st: [i, 'Late'], mail: [`${k} is still open`, 'If you have just paid, please ignore this. If you need another date, answer this email.'], note: `Payment ${i + 1} is late. We told you as well, so you can call the guest.` }); }
        add(i === miss ? plus(p.d, 4) : p.d, { st: [i, 'Paid'], mail: [`Thank you. We received ${usd(p.sum)}`, i === n - 1 ? 'Everything is paid. See you soon.' : `Next: ${usd(pay[i + 1].sum)} on ${short(pay[i + 1].d)}.`], note: i === n - 1 ? 'Paid in full. Nothing left to collect.' : `Payment ${i + 1} arrived and was written on the booking.` });
      });
      list = E.map((e, i) => [e, i]).sort((a, b) => a[0].d - b[0].d || a[1] - b[1]).map(x => x[0]); at = 0; draw();
    };
    const el = (t, x, c) => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
    const draw = () => {
      const seen = list.slice(0, at + 1), cur = list[at], st = pay.map(() => 'Waiting'); seen.forEach(e => st[e.st[0]] = e.st[1]);
      q('[data-day]').textContent = at ? long(cur.d) : 'Today'; q('[data-left]').textContent = at ? `${Math.round((cur.d - now) / DAY)} days after booking` : long(now);
      q('[data-in]').replaceChildren(...seen.filter(e => e.mail).reverse().map(e => { const li = document.createElement('li'); li.append(el('time', short(e.d)), el('b', e.mail[0]), el('p', e.mail[1])); return li; }));
      q('[data-rows]').replaceChildren(...pay.map((p, i) => { const tr = document.createElement('tr'), s = el('td', st[i], st[i] === 'Paid' ? 'ok' : st[i] === 'Late' ? 'no' : ''); tr.append(el('td', usd(p.sum)), el('td', i ? short(p.d) : 'Today'), s); return tr; }));
      q('[data-note]').textContent = cur.note; q('[data-next]').disabled = at === list.length - 1; q('[data-in]').parentNode.scrollTop = 0;
    };
    q('[data-next]').addEventListener('click', () => { if (at < list.length - 1) { at++; draw(); } if (at === list.length - 1) q('[data-again]').focus({ preventScroll: true }); });
    q('[data-again]').addEventListener('click', () => { at = 0; draw(); q('[data-next]').focus({ preventScroll: true }); });
    box.querySelector('.pp-f').addEventListener('change', plan); plan();
  });
})();
