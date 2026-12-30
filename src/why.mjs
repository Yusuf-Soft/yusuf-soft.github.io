// The questions behind the small "?" under a price. Shown in a window by money.js; the first two are also on the answers page (seo.mjs).
import { VALID_DAYS } from './prices.mjs';
// one sentence from a client under the first answer; her whole message is on work/razways
export const SAID = { q: 'He listens. He understands what you need, then he brings you advice and ideas that may never have crossed your mind.', by: 'Razanne, founder of RazWays', go: 'Hear her say it', to: 'work/razways/#her' };
export const WHY = [
  ['Why do you cost more than others?', 'Because of what is inside the price. Put our list beside the cheaper one and compare them line by line.', [
    'As many changes as you like, from the first day until handover',
    'We take the whole time we agreed on and spend it on your project',
    'It is made for your business, and the person you talk to is the person who builds it',
    'Every page is tested on phone and computer, in every language you asked for, and we try to break it',
    'One written price. It does not grow on the way',
    'Free repairs for 30 days, and everything in your name: the code, the accounts and the guides']],
  ['How many changes can I ask for?', 'As many as you like, for as long as we are building. Your project has an end date in writing and that date does not move, so send every change before it. A whole new part that was not in the plan gets its own price and its own dates.'],
  ['What if I want something after the date?', 'We hand over on the day we agreed. After that, faults in our work are repaired free for 30 days, and new wishes are priced as a small job or go into monthly care.'],
  ['Is this the final price?', `It is an estimate, good for ${VALID_DAYS} days. After we read what you need you get one fixed price in writing, before any work starts.`],
  ['When do I pay?', '40% to start, 30% when you approve the preview and 30% at handover.'],
  ['Which currency do I pay in?', 'Our prices are set in US dollars and shown here in yours, so you see one price for the whole world. The written offer names one currency, and that number stays as it is.'],
  ['What is not in the price?', 'The domain, hosting, platform fees and the card company’s share of each payment. You pay those straight to them, in your own name. We tell you what they cost before you start.'],
  ['Can I start smaller?', 'Yes. Choose the smallest size, open it, and add the rest when it has earned its place. Nothing is thrown away.'],
];
