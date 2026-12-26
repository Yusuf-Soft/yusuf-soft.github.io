"""The film's voice and its clock.
    voice.py                     a stand-in voice (Kokoro, runs on this computer) reads the lines
    voice.py my-recording.m4a    the founder's own recording is used instead
Both go through the same steps: find every line, keep the last good take, clean it, note when each word is said, then lay the scenes on the beat.
Run with G:/ai-tools/kokoro/env/Scripts/python"""
import difflib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('FILM_WORK') or os.path.join(HERE, '..', '..', 'brand', 'film', 'work'); os.makedirs(WORK, exist_ok=True); SR = 48000
LINES = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8')); SRC = sys.argv[1] if len(sys.argv) > 1 else ''
PART = dict(work=2)                                                                 # if a recording lacks the end of this line, its first words are spoken and the rest is only written on the screen
if not SRC:
    from kokoro_onnx import Kokoro
    k = Kokoro('G:/ai-tools/kokoro/kokoro-v1.0.onnx', 'G:/ai-tools/kokoro/voices-v1.0.bin'); parts = [np.zeros(24000)]
    for l in LINES: y, r = k.create(l['say'], voice='am_michael', speed=.96, lang='en-us'); parts += [y, np.zeros(int(1.3 * r))]
    SRC = os.path.join(WORK, 'stand-in.wav'); sf.write(SRC, np.concatenate(parts), 24000)
def read(path, sr, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-af', af, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
full = read(SRC, SR, 'highpass=f=70,afftdn=nr=10:nf=-50')
from faster_whisper import WhisperModel
seg, _ = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=6).transcribe(read(SRC, 16000).astype(np.float32), word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Yusuf Soft. A software company. Odoo.')
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()).replace('31', 'thirtyone'); heard = []; OURS = {norm(w) for l in LINES for w in l['say'].split()} - {'yusuf', 'of', 'you', 'soft'}
for s in seg:
    for w in s.words:
        n = norm(w.word)
        if n == 'one' and heard and heard[-1][0] == 'thirty': heard[-1] = ('thirtyone', heard[-1][1], w.end)
        elif n == 'soft' and heard:                                               # the name is often heard as "use of" or "you suf"
            back = []
            while heard and len(back) < 3 and heard[-1][0] not in OURS and w.start - heard[-1][1] < 1.0 and (back[-1][1] if back else w.start) - heard[-1][2] < .3: back.append(heard.pop())
            if back: heard.append(('yusuf', back[-1][1], back[0][2]))
            heard.append((n, w.start, w.end))
        elif n: heard.append((n, w.start, w.end))
print('heard at the end:', ' '.join(h[0] for h in heard[-14:]))
env = np.sqrt(np.convolve(full ** 2, np.ones(480) / 480, 'same')); floor = max(np.percentile(env, 20) * 3, env.max() * .012); out = {}
for l in LINES:
    want = l['say'].split(); cut = PART.get(l['id'], 0); full_line = norm(l['say']); cut = cut if cut and full_line not in ''.join(h[0] for h in heard) else 0; rest = want[cut:] if cut else []; want = want[:cut] if cut else want; wn = [norm(w) for w in want]; best = (0, 0, 0)
    for i in range(len(heard)):                                                   # later takes win a draw
        for n in range(max(1, len(wn) - 2), len(wn) + 3):
            got = [h[0] for h in heard[i:i + n]]
            if len(got) == n:
                r = difflib.SequenceMatcher(None, ' '.join(wn), ' '.join(got)).ratio()
                if got[0] == wn[0]: r += .03
                if got[-1] == wn[-1]: r += .03
                if r >= best[0] - .005: best = (r, i, n)
    r, i, n = best; print(f"{l['id']:7} {r:.2f}  {' '.join(h[0] for h in heard[i:i + n])}")
    if r < .7: sys.exit(f"Could not find this line in the recording: {l['say']}")
    H = heard[i:i + n]; t = [None] * len(wn)
    for a, b, m in difflib.SequenceMatcher(None, wn, [h[0] for h in H], autojunk=False).get_matching_blocks():
        for q in range(m): t[a + q] = H[b + q][1]
    a0 = int(H[0][1] * SR); a0 = max(0, a0 - int(.1 * SR)) + int(np.argmax(env[max(0, a0 - int(.1 * SR)):a0 + SR // 2] > floor)) - int(.03 * SR); a0 = max(0, a0)
    e0 = int(H[-1][2] * SR); lim = int(min(len(full), (heard[i + n][1] if i + n < len(heard) else 1e9) * SR - .05 * SR, e0 + .6 * SR)); loud = np.nonzero(env[e0:lim] > floor)[0]; e0 = min(len(full), e0 + (int(loud[-1]) if len(loud) else 0) + int(.08 * SR))
    if t[0] is None: t[0] = a0 / SR
    known = [q for q in range(len(t)) if t[q] is not None]; t = np.interp(range(len(t)), known + [len(t)], [t[q] for q in known] + [e0 / SR])
    y = full[a0:e0].copy(); f = int(.02 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    words = [dict(w=w, t=float(max(0, q - a0 / SR))) for w, q in zip(want, t)]
    if rest: words += [dict(w=w, t=len(y) / SR + .42 + .24 * q) for q, w in enumerate(rest)]; y = np.concatenate([y, np.zeros(int((.42 + .24 * len(rest) + .1) * SR))]); print('        only on the screen:', ' '.join(rest))
    out[l['id']] = dict(y=y, words=words, len=len(y) / SR)
def chain(y):                                                                      # level, warmth, presence, then a steady loudness
    y = y + .22 * sosfilt(butter(2, [110, 240], 'bandpass', fs=SR, output='sos'), y) + .30 * sosfilt(butter(1, [2600, 6500], 'bandpass', fs=SR, output='sos'), y)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, 'same')) + 1e-6; ref = np.sqrt((y[e > e.max() * .15] ** 2).mean()); y = y * np.clip(ref / e, .35, 1.6) ** .45; e = np.sqrt((y[np.abs(y) > .02 * np.abs(y).max()] ** 2).mean()); y = y / e * .16; return np.tanh(y * 1.15) / 1.15
# ---------- the clock: every scene starts on a beat ----------
BPM = 112; B = 60 / BPM; at = 0; S = {}; L = {}; voice = []
PLAN = dict(runs=(.42, .30), rent=(.16, .45), fit=(.12, .55), name=(.30, 1.3), store=(.20, .50), seat=(.16, .65), odoo=(.16, .55), robot=(.16, .60), work=(.16, 1.35), price=(.16, .60), yours=(.16, .70), any=(.40, 1.0), follow=(.40, .9), tell=(.62, 2.1))
for l in LINES:
    o = out[l['id']]; lead, tail = PLAN[l['id']]
    if l['id'] in ('fit', 'any'): lead += -(lead + o['words'][4]['t'] - .05) % B                # the big word lands on a beat
    beats = int(np.ceil((lead + o['len'] + tail) / B)); beats += beats % 2 if l['id'] in ('rent', 'robot', 'yours', 'follow', 'tell') else 0
    S[l['id']] = dict(a=at, b=at + beats * B, beats=beats); L[l['id']] = dict(a=at + lead, b=at + lead + o['len'], words=[dict(w=w['w'], t=round(at + lead + w['t'], 3)) for w in o['words']]); voice.append((at + lead, chain(o['y']))); at += beats * B
mix = np.zeros(int(at * SR) + SR)
for a, y in voice: s = int(a * SR); mix[s:s + len(y)] += y
sf.write(os.path.join(WORK, 'voice.wav'), mix, SR)
json.dump(dict(stand_in=len(sys.argv) < 2, bpm=BPM, beat=B, length=at, scenes=S, lines=L), open(os.path.join(WORK, 'timeline.json'), 'w'), indent=1); print('film length', round(at, 2), {k: round(v['a'], 2) for k, v in S.items()})
