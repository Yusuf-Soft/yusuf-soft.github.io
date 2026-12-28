// Systems a client pays for once and keeps. The instalment sample follows the rules of the real RazWays booking system (dates, split and reminders), with a made-up guest.
import { KINDS, EXTRAS, CARE } from './prices.mjs'; import { usd, money } from './quote.mjs';
const hi = KINDS.find(k => k.id === 'booking').price[1] + EXTRAS.find(e => e.id === 'pay').price[1];

export const BEHIND = [
  ['Payments in two to six parts', 'The team sets the number for each retreat. The dates and amounts work themselves out from the day of travel.'],
  ['Reminders that send themselves', 'A payment link a week before, an email five days before, another on the day, and one more if it is late.'],
  ['Forms signed online', 'Each traveller gets a private page for registration, health and food. The answers stay with the booking.'],
  ['Bookings nobody finished', 'If someone stops at the payment step, the system writes to them. If they book later, it stops by itself.'],
  ['A code for every guest', 'Friends pay less and the guest earns credit, counted when the friend’s first payment arrives.'],
  ['Every language, all the way', 'The page, the payment, the forms and every email are in the language the guest booked in.'],
];
const SYSTEMS = [
  ['Trips and bookings', 'Dates, rooms, places, travellers and payments in parts.'],
  ['Clinics and appointments', 'Doctors, hours, reminders and a history for each patient visit.'],
  ['Courses and members', 'Enrolment, lessons, renewals and who has paid.'],
  ['Customers and follow-up', 'Every request, who is on it, and what was promised.'],
  ['Stock and orders', 'One count for the shop, the branch and the store room.'],
  ['Quotes and invoices', 'A price sent in a minute, approved online, turned into an invoice.'],
  ['Referrals and rewards', 'Codes, credit and points that count themselves.'],
  ['Reports', 'The numbers you copy every week, ready before you ask.'],
];

export const planDemo = h => `<div class="pp" data-pp><div class="pp-f"><h3>Book a pretend trip</h3>
<label>Room<select data-k="price"><option value="2800">Shared, $2,800 a person</option><option value="3250">Single, $3,250 a person</option><option value="3600">Villa, $3,600 a person</option></select></label>
<label>Travellers<select data-k="qty"><option>1</option><option>2</option></select></label>
<label>Payments<select data-k="n">${[2, 3, 4, 5, 6].map(n => `<option${n === 3 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
<label>Travel date<input type="date" data-k="date"></label>
<label class="pp-c"><input type="checkbox" data-k="late"><span>The guest forgets one payment</span></label></div>
<div class="pp-r"><div class="pp-d"><p><b data-day></b><span data-left></span></p><div><button type="button" class="btn" data-next>Next thing that happens</button><button type="button" class="link" data-again>Start again</button></div></div>
<div class="pp-2"><section class="pp-in" aria-label="The guest’s inbox"><h3>The guest’s inbox</h3><ol data-in></ol></section><section class="pp-of" aria-label="Your screen"><h3>Your screen</h3><table><thead><tr><th scope="col">Payment</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead><tbody data-rows></tbody></table><p data-note role="status"></p></section></div></div></div>`;

export const behind = h => `<section class="own-b" id="behind"><div class="wrap"><div class="ow-h"><h2>Behind the page: a whole booking system.</h2><p class="big">Companies pay every month for software that does this. RazWays runs it on its own website, and we built it around the way they sell.</p></div>
${planDemo(h)}
<ul class="ow-l">${BEHIND.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
<p class="ow-go"><a class="btn" data-ask href="${h.to('quote/')}?k=booking">Price a system like this</a> <a class="link" href="${h.to('own/')}">Renting or owning: do the sum</a></p>
<p class="ow-s">The guest and the bookings in this sample are made up. The rules are the ones the real system follows.</p></div></section>`;

export const ownBand = h => `<section class="own-t"><div class="wrap"><div><h2>Pay for your system once.</h2><p class="big">Booking, instalments, customers, stock: most companies rent this software every month. We can build it for you, the way you work, and it stays yours.</p><p class="acts"><a class="btn" href="${h.to('own/')}">Renting or owning: do the sum</a><a class="link" href="${h.to('work/razways/')}#behind">Use the one we built for RazWays</a></p></div>${h.cast('systems', 'ow-w')}</div></section>`;

export const ownPage = h => { const { to } = h, CUR = '<span data-cur>USD</span>', f = (k, l, v, hint = '', step = 100, usd = 0) => `<label for="ow-${k}"><span>${l}</span>${hint ? `<small>${hint}</small>` : ''}<input id="ow-${k}" type="number" inputmode="decimal" min="0" step="${step}" value="${v}"${usd ? ` data-dol="${v}"` : ''} data-k="${k}"></label>`;
  return `<section class="head with"><div class="wrap">${h.cast('systems', 'who', '', true)}<h1>Stop renting the system you work on.</h1><p>Most business software is paid for every month, for as long as you use it. We build yours once, around the way you work, and you keep it.</p></div></section>
<section class="own-c" id="sum"><div class="wrap"><div class="ow-h"><h2>Do the sum with your own numbers.</h2><p class="big">These are examples. Type what you really pay.</p>${money()}</div>
<div class="oc" data-oc data-care="${CARE.price[0]}"><div class="oc-f">${f('month', `Subscription, ${CUR} a month`, 100, '', 'any', 1)}${f('cut', 'Its share of each sale, %', 1, 'Leave 0 if it takes nothing.', 0.1)}${f('sales', `Your sales through it, ${CUR} a year`, 40000, '', 'any', 1)}${f('build', `Building your own, ${CUR} once`, hi, 'The top of our estimate for booking with card payments. Bigger systems cost more.', 'any', 1)}${f('run', `Hosting and domain, ${CUR} a year`, 120, 'You pay the hosting company, not us.', 'any', 1)}
<label class="oc-c"><input type="checkbox" data-k="care"><span>Add our monthly care, from ${usd(CARE.price[0])} a month</span></label></div>
<div class="oc-r"><label for="ow-years">Over <b data-y>5 years</b><input id="ow-years" type="range" min="1" max="10" value="5" data-k="years"></label>
<dl><div class="r"><dt>Renting</dt><dd><span data-rent></span><i data-br></i></dd></div><div class="o"><dt>Owning</dt><dd><span data-own></span><i data-bo></i></dd></div></dl><p class="oc-s" data-say role="status"></p><a class="btn" data-ask href="${to('quote/')}?k=booking">Get my real price</a></div></div></div></section>
<section class="own-b" id="behind"><div class="wrap"><div class="ow-h"><h2>We have built one. Use it.</h2><p class="big">RazWays sells retreats abroad, and guests pay in parts. Book a pretend trip and watch what the system does until the last payment, without anyone in the office touching it.</p></div>
${planDemo(h)}
<ul class="ow-l">${BEHIND.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
<p class="ow-go"><a class="btn ink" href="${to('work/razways/')}">Go inside the RazWays website</a></p>
<p class="ow-s">The guest and the bookings in this sample are made up. The rules are the ones the real system follows.</p></div></section>
<section class="own-x"><div class="wrap"><div class="ow-h"><h2>Yours can be about anything.</h2><p class="big">Written for one company, so it has your steps, your words and nothing you do not use.</p></div><ul class="pt-o">${SYSTEMS.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></div></section>
<section class="own-m"><div class="wrap"><h2>What you pay once, and what goes on.</h2><div class="om"><div><h3>Once</h3><ul class="ticks"><li>Design, building and testing</li><li>Your old data moved in</li><li>Teaching your team, with written guides</li><li>The code and every account, in your name after the last payment</li><li>Repairs to our work for 30 days</li></ul></div><div><h3>Every year, to others</h3><ul class="ticks"><li>Hosting and the domain</li><li>The bank or card company’s fee on each payment</li><li>Any paid add-on, named in your written price before we start</li></ul></div><div><h3>Only if you want it</h3><ul class="ticks"><li>Monthly care from ${usd(CARE.price[0])}: updates, copies, repairs and small changes</li><li>New parts, priced before they are made</li></ul><p>Stop the care and the system keeps working. Another developer can take it from there.</p></div></div></div></section>`; };
