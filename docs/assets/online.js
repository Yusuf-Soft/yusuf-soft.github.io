// The green light by "Get a price". It is on only in our real working hours, Sunday to Thursday, 9:00 to 18:00 in Cairo: the same hours as call.js and the booking server. The rest of the time it says when we are back, in the visitor's own time.
(() => {
  const d = document, HOUR = 36e5, f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', hourCycle: 'h23' });
  const open = t => { const p = Object.fromEntries(f.formatToParts(t).map(x => [x.type, x.value])); return !/Fri|Sat/.test(p.weekday) && +p.hour >= 9 && +p.hour < 18; };
  const next = t => { t = Math.ceil(t / HOUR) * HOUR; for (let i = 0; i < 200 && !open(t); i++) t += HOUR; return t; };
  const dock = d.querySelector('.dk-q>span'), top = d.querySelector('.top .btn[data-ask]'), say = d.createElement('small'); dock?.append(say); let was, box;
  const shut = () => { box?.remove(); box = null; };
  const look = () => { const now = Date.now(), on = open(now); if (on === was) return; was = on; say.classList.toggle('on', on); top?.classList.toggle('lit', on); say.textContent = on ? 'Online now' : `Back ${new Date(next(now)).toLocaleString('en', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`; if (!on) shut(); };
  look(); setInterval(look, 3e4);
  const told = () => { try { return sessionStorage.getItem('ys-online'); } catch { return 1; } };
  const hello = () => {
    if (!was || !dock || told()) return; const wait = d.hidden || d.querySelector('dialog[open],.onp.open,.nav-open,.hi-on') || /^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement?.tagName) || getComputedStyle(dock.closest('.dock')).visibility === 'hidden';
    if (wait) { setTimeout(hello, 6000); return; } try { sessionStorage.setItem('ys-online', 1); } catch { /* storage is off */ }
    box = d.createElement('div'); box.className = 'hi-on'; box.setAttribute('role', 'status'); box.innerHTML = '<b>We are online now</b><p>Send us your idea and we answer you right away.</p><a class="btn" data-ask>Write to us</a><button type="button" class="hi-x" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M5 5l14 14M19 5L5 19"/></svg></button>';
    box.querySelector('a').href = dock.closest('a').href; box.addEventListener('click', e => { if (e.target.closest('.hi-x,a')) setTimeout(shut, 0); }); d.querySelector('.dock').after(box);
  };
  if (dock) setTimeout(hello, 9000);
  d.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
})();
