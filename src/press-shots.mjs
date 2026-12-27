// Presses every drawing with a real mouse (or a finger: "phone") and photographs its answer at six moments. node src/press-shots.mjs desk|phone OUT_FOLDER
import { chromium } from 'playwright'; import { serve } from './serve.mjs'; import fs from 'node:fs';
const phone = process.argv[2] === 'phone', OUT = process.argv.at(-1), PORT = phone ? 4322 : 4321, U = `http://127.0.0.1:${PORT}/`, web = await serve(PORT), b = await chromium.launch({ channel: 'chrome' }); fs.mkdirSync(OUT, { recursive: true });
const opt = phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } }, TT = [120, 300, 520, 760, 1050, 1500];
async function page(url, list) {
  const x = await b.newContext(opt), p = await x.newPage(); p.setDefaultTimeout(7000); p.on('pageerror', e => console.log('PAGE ERROR', url, e.message)); await p.route('**script.google.com/**', r => r.abort()); await p.goto(U + url); await p.waitForTimeout(900);
  for (const [name, sel, pre] of list) try {
    if (pre) await p.evaluate(pre); const l = p.locator(sel).filter({ visible: true }).first(); if (name !== 'plot') await l.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(name === 'plot' ? 2600 : 700); const r = await l.boundingBox(); const V = opt.viewport, m = Math.max(r.width, r.height) * .35, c = { x: Math.max(0, r.x - m), y: Math.max(0, r.y - m) }; c.width = Math.max(10, Math.min(V.width - c.x, r.width + 2 * m)); c.height = Math.max(10, Math.min(V.height - c.y, r.height + 1.6 * m));
    const at = [r.x + r.width * .5, r.y + r.height * .45]; phone ? await p.touchscreen.tap(...at) : await p.mouse.click(...at); await p.waitForTimeout(70);
    const n = await p.evaluate(() => document.querySelectorAll('.prs').length); for (const [i, t] of TT.entries()) { await p.evaluate(t => document.getAnimations().forEach(a => { if (a instanceof CSSTransition || (a instanceof CSSAnimation && a.animationName === 'lgs')) return; a.pause(); a.currentTime = t; }), t); await p.screenshot({ path: `${OUT}/${name}-${i}.png`, clip: c }); }
    await p.evaluate(() => document.getAnimations().forEach(a => { if (a instanceof CSSTransition || a.animationName === 'lgs' || a.effect.getTiming().iterations === Infinity) return; a.finish(); })); await p.waitForTimeout(300); const left = await p.evaluate(() => [document.querySelectorAll('.prs').length, [...document.images].filter(i => i.style.visibility === 'hidden').length]); console.log(name, 'stage', n, 'left', left.join());
  } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); }
  await x.close();
}
await Promise.all([
  page('about/', [['tree', '.f-tree', `document.querySelectorAll('.f-street img').forEach(i => { i.loading = 'eager'; })`], ['lamp', '.f-lamp'], ['cat1', '.f-cat'], ['cat2', '.f-cat'], ['cat3', '.f-cat'], ['tuk', '.f-tuk'], ['logo', '.lg-v li:nth-child(9) a']]),
  page('services/', [['bag', '.mad-l li:nth-child(1) a'], ['browser', '.mad-l li:nth-child(2) a'], ['calendar', '.mad-l li:nth-child(3) a']]), page('services/', [['robot', '.mad-l li:nth-child(4) a'], ['shield', '.mad-l li:nth-child(5) a']]),
  page('', [['post', '.post li:nth-child(2) a'], ['hcat', '.toy[data-toy=cat]', 'scrollTo(0,0)'], ['sun', '.o-sun', 'scrollTo(0,0)']]), page('work/', [['plot', '.plot .ground', `(() => { const s = document.querySelector('.plot').closest('.walks'), r = s.getBoundingClientRect(); scrollTo(0, scrollY + r.bottom - innerHeight - 2); })()`], ['paper', '.dk-q']]),
]); await b.close(); web.close();
