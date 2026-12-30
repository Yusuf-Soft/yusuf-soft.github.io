// Razanne, who founded RazWays, in her own voice (sent 30 Dec 2026, published with her permission). She speaks Arabic; the lines are our translation, each with the second it starts at.
const LINES = [
  [0, "My name is Razanne. I founded RazWays, a company for retreat trips."],
  [6.2, "When I decided to build my website,"],
  [11, "I needed someone I could trust from the very first step,"],
  [14.9, "and that person was Yusuf."],
  [17.4, "Yusuf built the RazWays website with me from the ground up."],
  [21.3, "From the start I found commitment, quick replies and a lot of experience."],
  [27.2, "But what really makes him different is that he listens."],
  [30.8, "He understands what you need,"],
  [32.8, "then he brings you advice and ideas"],
  [35.8, "that may never have crossed your mind."],
  [38.3, "As for his creativity, that is another story."],
  [42.9, "Today, when I open my website, I truly feel proud."],
  [47.1, "The result went beyond everything I expected."],
  [52.9, "Yusuf, really, thank you from the heart."],
  [55.8, "This is only the beginning,"],
  [57.8, "and God willing we go on together for many years."],
  [60.8, "Thank you."],
];
const BARS = [86, 30, 61, 79, 47, 73, 35, 16, 86, 73, 67, 60, 37, 84, 64, 72, 32, 58, 62, 11, 74, 83, 85, 35, 87, 86, 81, 49, 69, 68, 48, 34, 100, 93, 46, 54, 78, 78, 76, 82, 77, 76, 75, 15, 70, 92, 92, 81, 48, 76, 91, 81, 61, 28, 34, 99, 72, 75, 96, 56, 8, 80, 71, 71, 76, 53, 86, 69, 79, 76, 48, 35];
export const her = h => `<section class="her" id="her" data-her><div class="wrap"><div class="her-h"><h2>Razanne runs RazWays. Hear it from her.</h2>
<div class="her-p"><button type="button" class="her-b" hidden aria-label="Play Razanne’s message"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path class="pl" d="M7 4l13 8-13 8z"/><path class="pa" d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg></button><div class="her-w" aria-hidden="true">${BARS.map(b => `<i style="--b:${b}%"></i>`).join('')}</div><span class="her-t" aria-hidden="true" hidden>1:03</span></div>
<audio controls preload="none" src="${h.asset('voice/razanne.mp3')}"></audio><p class="her-n">She recorded this in Arabic. The words are our English translation.</p></div>
<blockquote class="her-q">${LINES.map(([s, w]) => `<span data-s="${s}">${w}</span>`).join(' ')}<footer>Razanne, founder of RazWays</footer></blockquote></div></section>`;
