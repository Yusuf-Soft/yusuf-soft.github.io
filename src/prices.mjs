// The numbers behind the instant estimate. US dollars, [from, to], one price for the whole world. Change them here only, then rebuild. money.js shows them in the visitor's currency.
// They are estimates shown to visitors as a range; the binding price is always the written one.
export const upTo = n => n === 1 ? '1' : `up to ${n}`;
export const VALID_DAYS = 14;
export const KINDS = [
  { id: 'websites', name: ['Company website', 'موقع شركة'], price: [850, 1400], weeks: [2, 4], size: ['Pages', 'الصفحات'], steps: [[5, 0, 0], [10, 350, 550], [20, 750, 1150]], base: ['Design, phone and computer, contact form, basic search setup', 'تصميم للهاتف والكمبيوتر ونموذج تواصل وإعداد أساسي للبحث'] },
  { id: 'stores', name: ['Online store', 'متجر إلكتروني'], price: [1300, 2250], weeks: [3, 5], size: ['Products', 'المنتجات'], steps: [[30, 0, 0], [100, 300, 500], [300, 650, 1050]], base: ['Shopify, WooCommerce, Odoo or another platform, products added, bag, checkout and delivery rules', 'Shopify أو WooCommerce مع إضافة المنتجات والسلة والدفع وقواعد التوصيل'] },
  { id: 'booking', name: ['Booking or courses', 'حجز أو دورات'], price: [1400, 2450], weeks: [4, 6], size: ['Services or courses', 'الخدمات أو الدورات'], steps: [[5, 0, 0], [15, 350, 550], [40, 750, 1150]], base: ['Calendar, limited places, confirmations and a page to manage them', 'مواعيد وأماكن محدودة ورسائل تأكيد وصفحة لإدارتها'] },
  { id: 'systems', name: ['Any system or automation', 'أي نظام أو أتمتة'], price: [2050, 4100], weeks: [4, 8], size: ['Tools to connect', 'الأدوات المطلوب ربطها'], steps: [[1, 0, 0], [3, 750, 1400], [6, 1800, 3100]], base: ['One job of your business mapped, built, tested and handed to your team, on Odoo or written for you', 'مهمة واحدة ندرسها ونبنيها ونختبرها ونسلّمها لفريقك'] },
  { id: 'ai', name: ['Made with AI, start to finish', 'معمول بالكامل بالذكاء الاصطناعي'], price: [1100, 2600], weeks: [2, 5], size: ['Jobs it does', 'المهام'], steps: [[1, 0, 0], [3, 700, 1300], [6, 1600, 2900]], base: ['AI does the job from the first step to the last, checked by a person, with the finished work or the running tool in your hands', 'الذكاء الاصطناعي ينفذ المهمة من أولها لآخرها مع مراجعة إنسان'] },
];
export const EXTRAS = [
  { id: 'pay', name: ['Card payments', 'الدفع بالبطاقة'], price: [200, 350], weeks: 0, not: ['systems', 'ai'] },
  { id: 'words', name: ['We write the words', 'نكتب لك المحتوى'], price: [250, 450], weeks: 1, not: ['systems', 'ai'] },
  { id: 'move', name: ['Move my old website', 'نقل موقعي القديم'], price: [200, 400], weeks: 0, not: ['systems', 'ai'] },
  { id: 'seo', name: ['Search and AI answers setup', 'الظهور في البحث وإجابات الذكاء الاصطناعي'], price: [300, 500], weeks: 0, not: ['systems', 'ai'] },
  { id: 'ai', name: ['AI assistant', 'مساعد ذكاء اصطناعي'], price: [650, 1300], weeks: 1, not: ['ai'] },
];
// The first extra language makes the site able to hold many. After that each one is mostly words, so it costs less.
export const LANGS = { max: 100, first: [300, 500], next: [100, 180], base: 'Every word, button and email, laid out right to left where the language reads that way' };
export const CARE = { name: ['Monthly care', 'متابعة شهرية'], price: [120, 230] };
export const langCount = n => Math.max(1, Math.min(LANGS.max, Math.round(+n) || 1));
export const langPrice = n => n < 2 ? [0, 0] : [0, 1].map(i => LANGS.first[i] + LANGS.next[i] * (n - 2));
// The one sum. The price page and the price window both use it. A: { k, z, x: [ids], l, care }, conv: dollars into the currency on the screen.
export function estimate(A, conv = n => n) {
  const two = p => p.map(conv), k = KINDS.find(k => k.id === A.k), s = k.steps[A.z], n = langCount(A.l), on = EXTRAS.filter(e => A.x.includes(e.id) && !e.not?.includes(k.id)), up = upTo(s[0]);
  const parts = [...(n > 1 ? [{ id: 'l', name: `${n} languages`, more: LANGS.base, price: two(langPrice(n)) }] : []), ...on.map(e => ({ id: e.id, name: e.name[0], more: '', price: two(e.price) }))];
  const base = two([k.price[0] + s[1], k.price[1] + s[2]]), rows = [[k.name[0], `${k.size[0]}: ${up}. ${k.base[0]}`, base], ...parts.map(p => [p.name, p.more, p.price])], sum = rows.reduce((a, r) => [a[0] + r[2][0], a[1] + r[2][1]], [0, 0]);
  const more = on.reduce((a, e) => a + e.weeks, 0) + A.z + (n > 1 ? 1 + Math.floor((n - 2) / 10) : 0), weeks = k.weeks.map(w => w + more); if (A.care) rows.push([`${CARE.name[0]} (a month)`, 'Not in the total.', two(CARE.price)]);
  return { k, n, up, parts, rows, sum, weeks, time: `${weeks[0]} to ${weeks[1]} weeks`, small: conv(k.price[0]), hash: `k=${k.id}&z=${A.z}${n > 1 ? `&l=${n}` : ''}${on.length ? '&x=' + on.map(e => e.id).join(',') : ''}${A.care ? '&care=1' : ''}` };
}
const short = n => n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1000)}k` : (n >= 1000 ? Math.round(n / 10) * 10 : Math.round(n)).toLocaleString('en');
export const PAYS = [['40%', 'to start', 40], ['30%', 'when you approve the preview', 30], ['30%', 'at handover', 30]], payPart = (sum, p) => `${short(sum[0] * p / 100)} to ${short(sum[1] * p / 100)}`;
export const NOTE = 'This is an estimate. The final price is fixed in writing before any work starts.';
