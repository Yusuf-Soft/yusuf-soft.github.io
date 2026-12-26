"""Cuts one reel's lines out of the long recording and lays them on the beat.  reel-voice.py store|booking|system|tour|email"""
import difflib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, '..', '..', 'brand', 'film', 'work', 'reels'); ID = sys.argv[1]; SR = 48000
C = json.load(open(os.path.join(HERE, 'reels.json'), encoding='utf-8'))[ID]; OUT = os.path.join(R, ID); os.makedirs(OUT, exist_ok=True)
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); H = []
for w, a, b in json.load(open(os.path.join(R, f"heard-{C['take']}.json"))):
    n = norm(w); H += [(n, a, b)] if n else []
full = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', os.path.join(R, C.get('file', 'recording.m4a')), '-af', 'highpass=f=70,afftdn=nr=8:nf=-55', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
env = np.sqrt(np.convolve(full ** 2, np.ones(720) / 720, 'same')); want = [(k, w) for k, s in C['lines'] for w in s.split()]; t0 = [None] * len(want); t1 = [None] * len(want)
for a, b, m in difflib.SequenceMatcher(None, [norm(w) for _, w in want], [h[0] for h in H], autojunk=False).get_matching_blocks():
    for q in range(m): t0[a + q], t1[a + q] = H[b + q][1], H[b + q][2]
miss = [w for (k, w), t in zip(want, t0) if t is None]; print(ID, 'not matched by name:', miss)
kn = [i for i, t in enumerate(t0) if t is not None]; t0 = np.interp(range(len(t0)), kn, [t0[i] for i in kn]); e = [i for i, t in enumerate(t1) if t is not None]; t1 = np.interp(range(len(t1)), e, [t1[i] for i in e])
first = {}; last = {}
for i, (k, _) in enumerate(want): first.setdefault(k, i); last[k] = i
keys = [k for k, _ in C['lines']]; cuts = [max(0, H[0][1] - .25)]
for k, n in zip(keys, keys[1:]):                                                   # cut where it is quietest between two lines
    a, b = int((t1[last[k]] - .12) * SR), int((t0[first[n]] + .12) * SR); b = max(b, a + int(.1 * SR)); cuts.append((a + int(np.argmin(env[a:b]))) / SR)
cuts.append(H[-1][2] + .45); fl = env.max() * .018
def chain(y):
    y = y + .18 * sosfilt(butter(2, [110, 240], 'bandpass', fs=SR, output='sos'), y) + .25 * sosfilt(butter(1, [2600, 6500], 'bandpass', fs=SR, output='sos'), y)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, 'same')) + 1e-6; ref = np.sqrt((y[e > e.max() * .15] ** 2).mean()); y = y * np.clip(ref / e, .4, 1.5) ** .4; e = np.sqrt((y[np.abs(y) > .02 * np.abs(y).max()] ** 2).mean()); return np.tanh(y / e * .16 * 1.15) / 1.15
# One uncut take: only the silence before the first word and after the last is taken off. A pause is touched only if it is longer than PAUSE, and then inside the silence, with a fade across.
B = 60 / C['bpm']; LEAD, TAIL, PAUSE = .3, 1.9, .62; a0, b0 = cuts[0], cuts[-1]; loud = np.nonzero(env[int(a0 * SR):int(b0 * SR)] > fl)[0]; b0 = min(b0, a0 + loud[-1] / SR + .14); a0 = max(a0, a0 + loud[0] / SR - .05)
quiet = env[int(a0 * SR):int(b0 * SR)] < fl; gone = []; run = 0
for i, q in enumerate(np.append(quiet, False)):
    if q: run += 1; continue
    if run > PAUSE * SR: m = a0 + (i - run / 2) / SR; h = (run / SR - PAUSE) / 2; gone.append((m - h, m + h))
    run = 0
y = np.zeros(0); at = a0; f = int(.03 * SR); R0 = np.sin(np.linspace(0, np.pi / 2, f))
for x0, x1 in gone + [(b0, None)]:
    z = full[int(at * SR):int(x0 * SR)].copy()
    if len(y): z[:f] = z[:f] * R0 + y[-f:] * R0[::-1]; y = y[:-f]
    y = np.concatenate([y, z]); at = x1
y[:480] *= np.linspace(0, 1, 480); g = int(.09 * SR); y[-g:] *= np.linspace(1, 0, g)
new = lambda t: LEAD + (t - a0) - sum(max(0, min(t, x1) - x0) + (.03 if t > x1 else 0) for x0, x1 in gone); n = len(y) / SR; length = np.ceil((LEAD + n + TAIL) / B) * B
hold = []                                                                          # reels.json may ask for a breath after a word: [line, word number, seconds]. The silence already there is made longer; no word is touched
for k, i, h in C.get('breathe', []):
    j = first[k] + i; p, q = int((new(t1[j]) - LEAD - .04) * SR), int((new(t0[j + 1]) - LEAD + .04) * SR); ev = np.convolve(y ** 2, np.ones(960) / 960, 'same'); m = p + int(np.argmin(ev[p:q])); hold.append((LEAD + m / SR, h, m))
for _, h, m in sorted(hold, reverse=True): f = int(.02 * SR); l, z = y[:m].copy(), y[m:].copy(); l[-f:] *= np.linspace(1, 0, f); z[:f] *= np.linspace(0, 1, f); y = np.concatenate([l, np.zeros(int(h * SR)), z])
if hold: old = new; new = lambda t: old(t) + sum(h for p, h, _ in hold if old(t) > p); n = len(y) / SR; length = np.ceil((LEAD + n + TAIL) / B) * B
L = {k: dict(a=new(t0[first[k]]), b=min(LEAD + n, new(t1[last[k]])), words=[dict(w=want[j][1], t=round(max(LEAD, new(t0[j])), 3)) for j in range(first[k], last[k] + 1)]) for k in keys}
S = {k: dict(a=0 if not i else L[k]['a'] - .13, b=length if i == len(keys) - 1 else L[keys[i + 1]]['a'] - .13) for i, k in enumerate(keys)}
mix = np.zeros(int((length + 1) * SR)); s = int(LEAD * SR); mix[s:s + len(y)] = chain(y)
sf.write(os.path.join(OUT, 'voice.wav'), mix, SR); json.dump(dict(id=ID, key=C['key'], stand_in=False, bpm=C['bpm'], beat=B, length=length, voice=[LEAD, LEAD + n], scenes=S, lines=L), open(os.path.join(OUT, 'timeline.json'), 'w'), indent=1)
print(ID, 'length', round(length, 1), 'voice', round(n, 1), 'long pauses shortened:', [round(q - p, 2) for p, q in gone])
