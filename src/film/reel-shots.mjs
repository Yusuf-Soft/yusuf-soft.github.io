// Real screens of the site on a phone, one picture for every step the reels show. Nothing is sent: the request server's answer is made up here.
// node src/film/reel-shots.mjs
import { chromium } from 'playwright'; import { serve } from '../serve.mjs'; import fs from 'node:fs'; import path from 'node:path';
const OUT = path.resolve(import.meta.dirname, '../../brand/film/work/reels/shots'), U = 'http://127.0.0.1:4312/'; fs.mkdirSync(OUT, { recursive: true });
const web = await serve(4312), b = await chromium.launch({ channel: 'chrome' }), meta = {};
async function phone(url, go) { if (process.argv[2] && !process.argv[2].split(',').includes(url || 'home')) return;
  const x = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'Africa/Cairo' }), p = await x.newPage(); p.setDefaultTimeout(9000);
  await p.route('**script.google.com/**', async r => r.request().method() === 'GET' ? r.continue() : r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true,"mailed":true,"id":"x","meet":"https://meet.google.com/abc-defg-hij"}' }));
  await p.goto(U + url); await p.waitForTimeout(1600);
  const see = async (l, off = 150) => { await l.evaluate((e, o) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - o, behavior: 'instant' }), off); await p.waitForTimeout(700); };
  const shot = async (n, tap) => { await p.waitForTimeout(250); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 93 }); let t = null; if (tap) { const q = await tap.boundingBox(); t = [Math.round(q.x + q.width / 2), Math.round(q.y + q.height / 2)]; } meta[n] = { y: await p.evaluate(() => Math.round(scrollY)), tap: t }; };
  try { await go(p, see, shot); } catch (e) { console.log('FAIL', url, e.message.split('\n')[0]); await p.screenshot({ path: `${OUT}/fail-${url.replaceAll('/', '')}.jpg`, type: 'jpeg' }); } await x.close();
}
const lab = (p, n, v) => p.locator(`label:has(input[name="${n}"][value="${v}"])`);
const only = process.argv[2]; if (only) Object.assign(meta, JSON.parse(fs.readFileSync(OUT + '/shots.json')));
await Promise.all([
  phone('', async (p, see, shot) => {
    await shot('home', p.locator('a:visible', { hasText: 'Get a price' }).last());
    const f = p.locator('[name=n]').first(); await f.fill('N'); await p.waitForTimeout(2600); await f.fill(''); await shot('bb0', f); let i = 1; for (const s of ['No', 'Nour', 'Nour Ma', 'Nour Market']) { await f.fill(s); await shot('bb' + i++); }
  }),
  phone('services/', async (p, see, shot) => {
    const c = p.locator('input[type=number]:visible').first(); await see(c, 330); await shot('cost0', c); await c.fill('6'); await shot('cost1'); await c.fill('12'); await shot('cost2', c); await p.evaluate(() => scrollBy({ top: 330, behavior: 'instant' })); await shot('cost3');
  }),
  phone('', async (p, see, shot) => { const h = p.locator('.bld, [data-id], .st a[href*="work/"]').filter({ visible: true }); console.log('houses', await h.count()); await see(p.getByText('Go inside three of our projects').first(), 110); await shot('street', p.locator('a[href*="work/razways"]:visible').first()); }),
  phone('work/razways/', async (p, see, shot) => { await shot('inside0'); await p.evaluate(() => scrollTo({ top: 520, behavior: 'instant' })); await shot('inside1'); }),
  phone('quote/', async (p, see, shot) => {
    await shot('q0', lab(p, 'k', 'stores')); await lab(p, 'k', 'stores').click(); await shot('q1'); const z = lab(p, 'z', '1'); await see(z, 330); await shot('q2', z); await z.click(); await shot('q3', lab(p, 'x', 'pay')); await lab(p, 'x', 'pay').click(); await shot('q4');
    await see(p.getByText('Plan', { exact: true }).last(), 560); await shot('q5'); const n = p.locator('.keepf [name=name]'); await see(n, 230); await shot('q6', n); await n.fill('Nour Market'); await p.locator('.keepf [name=email]').fill('hello@example.com'); const s = p.locator('.keepf button'); await shot('q7', s); await s.click(); await p.waitForTimeout(900); await shot('q8');
    await see(p.locator('#q-pic'), 380); await shot('q9', p.locator('#q-pic'));
  }),
  phone('own/', async (p, see, shot) => { const s = p.getByText('Book a pretend trip').first(); await see(s, 110); await shot('trip0'); const n = p.locator('button', { hasText: 'Next thing' }); await see(n, 170); await shot('trip1', n); for (let i = 2; i < 6; i++) { await n.click(); await p.waitForTimeout(500); await shot('trip' + i, n); } }),
  phone('call/', async (p, see, shot) => {
    await p.locator('[data-day]').first().waitFor(); const nx = p.locator('button').filter({ has: p.locator('svg') }); await see(p.locator('[data-day]').first(), 420); const d = p.locator('[data-day]').nth(2); await shot('call0', d); await d.click(); const h = p.locator('[data-at]').nth(3); await see(h, 330); await shot('call1', h); await h.click(); await p.waitForTimeout(600); await shot('call2'); await see(p.locator('#c-why'), 170); await p.fill('#c-why', 'Our bookings get lost in messages.'); await p.fill('#c-goal', 'A plan and a price.'); await shot('call3');
    await p.fill('#c-name', 'Nour'); await p.fill('#c-email', 'hello@example.com'); const g = p.locator('#c-go'); await see(g, 480); await shot('call4', g); await g.click(); await p.locator('#c-ok:visible').waitFor(); await p.waitForTimeout(700); await shot('call5');
  }),
  phone('start/', async (p, see, shot) => { const n = lab(p, 'need', 'systems'); await shot('start0', n); await n.click(); await shot('start1'); const t = p.locator('#problem'); await see(t, 230); await shot('start2', t); const S = 'We copy every order by hand, from messages to a sheet.'; for (const [i, k] of [14, 32, S.length].entries()) { await t.fill(S.slice(0, k)); await shot('start' + (3 + i)); } await see(p.getByText('Project brief').first(), 200); await shot('start6'); }),
  phone('about/', async (p, see, shot) => { const m = p.locator('footer a[href^="mailto"]').filter({ visible: true }).first(); await see(m, 390); await shot('mail0', m); }),
  phone('try/', async (p, see, shot) => { await p.fill('#mk-n', 'Nour Market'); await see(p.locator('.mk-f').first(), 520); await p.evaluate(() => scrollTo({ top: 60, behavior: 'instant' })); await p.waitForTimeout(900); await shot('try0'); let i = 1; for (const c of ['#17594A', '#1F4FD8', '#6B2D5C']) { await p.locator(`label:has(input[value="${c}"])`).click(); await p.evaluate(() => scrollTo({ top: 60, behavior: 'instant' })); await p.waitForTimeout(700); await shot('try' + i++); } for (const s of ['1', '2']) { await lab(p, 'mk-s', s).click(); await p.evaluate(() => scrollTo({ top: 60, behavior: 'instant' })); await p.waitForTimeout(700); await shot('try' + i++); } }),
]);
const J = OUT + '/shots.json', had = process.argv[2] && fs.existsSync(J) ? JSON.parse(fs.readFileSync(J, 'utf8')) : {}; fs.writeFileSync(J, JSON.stringify({ ...had, ...meta })); await b.close(); web.close(); console.log(Object.keys(meta).length, 'pictures');
