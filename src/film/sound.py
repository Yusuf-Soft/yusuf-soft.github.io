"""The film's music and every sound in it, laid on the same clock as the pictures.
Written for this film: 112 beats a minute, B minor, on the maqsum, the rhythm of Cairo (dum tek . tek dum . tek .).
Guitar and piano are recordings (CC BY 3.0: tonejs-instruments by Nicholaus Brosowsky, Salamander Grand Piano by Alexander Holm). Drums, bass and effects are made here from nothing.
A stand-in voice never reaches the finished film: until the founder's recording is in, the mix is music and effects only."""
import glob, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('FILM_WORK') or os.path.join(HERE, '..', '..', 'brand', 'film', 'work'); SR = 48000; rng = np.random.default_rng(7)
T = json.load(open(os.path.join(WORK, 'timeline.json'))); B = T['beat']; N = int((T['length'] + 1) * SR); A = lambda k: T['scenes'][k]['a']; Z = lambda k: T['scenes'][k]['b']; W = lambda k, i: T['lines'][k]['words'][i]['t']
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def nn(s): m = re.match(r'([A-G])(#|s|b)?(\d)', s); return STEP[m[1]] + {'#': 1, 's': 1, 'b': -1, None: 0}[m[2]] + 12 * (int(m[3]) + 1)
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def bank(folder):
    o = {}
    for f in glob.glob(os.path.join(WORK, 'samples', folder, '**', '*.mp3'), recursive=True):
        m = re.match(r'([A-G](?:#|s|b)?\d)(v8)?$', os.path.basename(f)[:-4])
        if not m or not 36 <= nn(m[1]) <= 100: continue
        x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-t', '5', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(float); a = np.argmax(np.abs(x) > .02 * np.abs(x).max()); x = x[max(0, a - 60):]; o[nn(m[1])] = x / (np.sqrt((x[:SR // 3] ** 2).mean()) + 1e-9) * .1
    return o
GT, PN = bank('tonejs-instrument-guitar-nylon-mp3'), bank('piano-mp3-velocity8')
def note(bk, m, d, v, rel=.12):
    k = min(bk, key=lambda q: abs(q - m)); r = 2 ** ((m - k) / 12); n = min(int((d + rel) * SR), int(len(bk[k]) / r) - 2); y = np.interp(np.arange(n) * r, np.arange(len(bk[k])), bk[k]); q = min(n, int(rel * SR)); y[-q:] *= np.linspace(1, 0, q) ** 2; return y * v
tm = lambda d: np.arange(int(d * SR)) / SR; noise = lambda d: rng.normal(size=int(d * SR))
def sweep(f0, f1, d, k): t = tm(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)
# ---------- the drums ----------
kick = np.tanh(sweep(165, 47, .34, 34) * np.exp(-tm(.34) * 11) * 1.7) * .40 + filt(noise(.34), 'bandpass', [1500, 5000]) * np.exp(-tm(.34) * 160) * .22
dum = sweep(150, 88, .42, 26) * np.exp(-tm(.42) * 13) * .42 + filt(noise(.42), 'lowpass', 900) * np.exp(-tm(.42) * 60) * .25
def tek_(p): t = tm(.16); return (filt(noise(.16), 'bandpass', [1500, 6500]) * np.exp(-t * 48) * .5 + sum(np.sin(2 * np.pi * f * p * t) * np.exp(-t * q) * a for f, q, a in ((410, 40, .16), (830, 55, .12), (1370, 70, .08)))) * .8
def clap_(): t = tm(.24); e = sum((t >= o) * np.exp(-np.maximum(0, t - o) * k) for o, k in ((0, 160), (.011, 160), (.023, 26))); return filt(noise(.24), 'bandpass', [900, 5200]) * e * .24
def snap_(): t = tm(.13); return (filt(noise(.13), 'bandpass', [1900, 4200]) * np.exp(-t * 75) + np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 90) * .25) * .5
def riq_(d=.07): t = tm(d); return filt(noise(d), 'highpass', 6800) * np.exp(-t * 55) * np.minimum(1, t * 900) * .16
def bass(m, d, v): t = tm(d); f = 440 * 2 ** ((m - 69) / 12); y = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2.4 + h * 2.2)) / h ** .8 for h in range(1, 9)); y *= np.minimum(1, t * 350); q = min(len(y), 1400); y[-q:] *= np.linspace(1, 0, q); return np.tanh(y * 1.1) * .17 * v
DRY, WET, FX, FXW = (np.zeros((N, 2)) for _ in range(4))
def put(bus, y, t, v=1., pan=0.):
    s = int(t * SR); y = y[-s:] if s < 0 else y; s = max(0, s); y = y[:max(0, N - s)]; bus[s:s + len(y)] += y[:, None] * v * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.41
def both(y, t, v=1., pan=0., wet=.2, fx=False): put(FX if fx else DRY, y, t, v, pan); put(FXW if fx else WET, y, t, v * wet, pan)
# ---------- the band ----------
CH = [('B1', 'F#3 B3 D4 F#4'), ('G1', 'G3 B3 D4 G4'), ('E2', 'G3 B3 E4 G4'), ('F#1', 'F#3 A#3 C#4 F#4')]
RIFF = [[(0, 'B4', .5), (.5, 'C#5', .5), (1, 'D5', 1), (2, 'C#5', .5), (2.5, 'B4', .5), (3, 'F#4', 1)], [(0, 'G4', .5), (.5, 'A4', .5), (1, 'B4', 1), (2, 'D5', 1), (3, 'B4', 1)], [(0, 'E5', 1), (1, 'D5', .5), (1.5, 'C#5', .5), (2, 'B4', 1), (3, 'G4', 1)], [(0, 'A#4', .5), (.5, 'B4', .5), (1, 'C#5', 1), (2, 'F#5', 1.5)]]
MAQ = [(0, 'd'), (.5, 't'), (1.5, 't'), (2, 'd'), (3, 't')]; FILL = [(.25, 'q'), (1.25, 'q'), (2.5, 'q'), (2.75, 'q'), (3.5, 'q'), (3.75, 'q')]
def play(a, z, parts, lvl=1., shift=0):
    beats = int(round((z - a) / B)); hum = lambda: rng.normal(0, .0035)
    for b in range(0, beats, 4):
        root, ch = CH[(b // 4 + shift) % 4]; s = [nn(x) for x in ch.split()]; r = nn(root); r += 12 if r < 34 else 0; ok = lambda p: b + p < beats - .01; when = lambda p: a + (b + p) * B
        for p, w in MAQ + (FILL if 'fill' in parts else []):
            if ok(p) and 'drum' in parts: both(dum if w == 'd' else tek_(rng.uniform(.95, 1.05)), when(p) + hum(), lvl * {'d': .95, 't': .62, 'q': .24}[w], .12 if w != 'd' else 0, .14)
        for p in range(4):
            if not ok(p): continue
            if 'kick' in parts: both(kick, when(p), lvl * (.95 if p % 2 == 0 else .7), 0, .02)
            if 'clap' in parts and p % 2: both(clap_(), when(p) + hum(), lvl * 1.1, -.08, .3)
            if 'snap' in parts and p % 2: both(snap_(), when(p) + hum(), lvl * 1.1, .15, .35)
            for k in (0, .5): 
                if 'riq' in parts: both(riq_(), when(p + k) + hum(), lvl * (1.25 if k else .7), .35, .12)
        if 'bass' in parts:
            for p, d, o in ((0, 1.3, 0), (1.5, .45, 0), (2, .9, 0), (3, .45, 7), (3.5, .45, 12)):
                if ok(p): both(bass(r + o, d * B, 1), when(p), lvl * .95, 0, .03)
        if 'walk' in parts:
            for p, o in ((0, 0), (1, 3 if root != 'F#1' else 4), (2, 7), (3, 10)):
                if ok(p): both(bass(r + o, .8 * B, 1), when(p) + hum(), lvl * 1.1, 0, .06)
        if 'gtr' in parts:
            for i in range(8):
                p = i * .5; m = s[[0, 2, 1, 3, 0, 2, 3, 1][i]] + (12 if 'high' in parts else 0)
                if ok(p): both(note(GT, m, .42 * B, 1.35 if i % 4 == 0 else .95), when(p) + hum(), lvl, -.4, .16)
        if 'strum' in parts:
            for p in (0, 1.5, 3):
                if ok(p):
                    for j, m in enumerate(s): both(note(GT, m, .55 * B, .85), when(p) + j * .011 + hum(), lvl, -.45 + j * .1, .16)
        if 'stab' in parts:
            for p, d in ((0, .6), (1.5, .35), (2.5, .35)):
                if ok(p):
                    for m in s[1:]: both(note(PN, m, d * B, .72), when(p) + hum(), lvl, .3, .22)
        if 'pad' in parts and ok(0):
            for m in [r + 12] + s[:3]: both(note(PN, m, min(4, beats - b) * B, .42, .6), when(0) + hum(), lvl, .2, .5)
        if 'mel' in parts:
            for p, q, d in RIFF[(b // 4 + shift) % 4]:
                if ok(p):
                    both(note(PN, nn(q), d * B, 1.15, .3), when(p) + hum(), lvl, .15, .32)
                    if 'oct' in parts: both(note(PN, nn(q) + 12, d * B, .6, .3), when(p) + hum(), lvl, .3, .4); both(note(GT, nn(q), d * B, .95, .3), when(p) + hum(), lvl, -.3, .25)
def on_beat(a, t): return a + np.ceil((t - a) / B - .02) * B
play(A('runs'), Z('runs'), 'gtr riq'.split(), .8); play(A('runs') + 2 * B, Z('runs'), ['drum'], .55)
play(A('rent'), Z('rent'), ['pad'], .9, 1); play(A('rent'), Z('rent'), ['walk'], .55, 1)
fit = W('fit', 4) - .05; play(fit, Z('fit') - .001, 'kick drum riq bass strum clap'.split(), .95)
play(A('name'), Z('name'), 'kick drum fill riq bass strum clap mel'.split(), .95)
play(A('store'), Z('store'), 'gtr high riq pad'.split(), .8, 1)
play(A('seat'), Z('seat'), 'drum riq bass gtr snap'.split(), .82)
play(A('odoo'), Z('odoo'), 'drum fill riq bass gtr kick'.split(), .86); play(A('odoo') + 4 * B, Z('odoo'), 'clap stab'.split(), .8, 1)
play(A('robot'), Z('robot'), 'kick drum bass stab riq'.split(), .9)
play(A('work'), Z('work'), 'kick drum fill riq bass strum clap mel'.split(), .98)
play(A('price'), Z('price'), 'snap walk gtr'.split(), .85, 0)
play(A('yours'), Z('yours'), 'kick drum riq bass strum clap'.split(), .9, 1); play(A('yours') + 2 * B, Z('yours'), ['mel'], .8, 1)
hit = W('any', 4) - .05; play(A('any'), hit - .3, ['pad'], .9); play(hit, Z('any') - .001, 'kick drum fill riq bass strum stab clap mel oct'.split(), 1.05)
play(A('follow'), Z('follow'), 'walk snap'.split(), 1.7); play(A('follow') + 2 * B, Z('follow'), 'gtr riq'.split(), .7)
play(A('tell'), Z('tell') - 4 * B, 'kick drum fill riq bass strum stab clap mel oct'.split(), 1.)
end = Z('tell') - 4 * B
for i, m in enumerate(['B1', 'B2', 'F#3', 'B3', 'D4', 'F#4', 'B4']): both(note(PN, nn(m), 1.7, .75, 1.), end + i * .008, 1, (i - 3) * .12, .5); both(note(GT, nn(m) + (12 if i < 2 else 0), 1.6, .5, .8), end + i * .014, 1, -.3, .4)
both(kick, end, 1.1); both(dum, end, 1.1, 0, .4); both(clap_(), end, 1.)
# ---------- every movement has a sound ----------
fx = lambda y, t, v=1., pan=0., wet=.2: both(y, t, v, pan, wet, True)
def whoosh(d=.42, lo=350, hi=3800):
    t = tm(d); x = noise(d); o = np.zeros(len(t)); k = 14; e = np.sin(np.pi * t / d) ** 2
    for i in range(k): f = lo * (hi / lo) ** (i / (k - 1)); c = np.exp(-((t / d - i / (k - 1)) * 5) ** 2); o += filt(x, 'bandpass', [f * .75, min(f * 1.35, 20000)]) * c
    return o * e * .32
def slam(v=1.): d = .7; t = tm(d); y = np.tanh(sweep(120, 36, d, 16) * np.exp(-t * 6.5) * 2) * .7 + filt(noise(d), 'lowpass', 2600) * np.exp(-t * 34) * .5; return y * v
def pop(f=420): d = .11; t = tm(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.3 * t / d)) / SR) * np.exp(-t * 30) * .34
def click(): t = tm(.05); return (filt(noise(.05), 'bandpass', [1800, 7000]) * np.exp(-t * 190) + np.sin(2 * np.pi * 1150 * t) * np.exp(-t * 130) * .4) * .6
def paper(d=.16): t = tm(d); g = (rng.random(len(t)) < .012) * rng.normal(size=len(t)) * 5; return filt(noise(d) * .5 + g, 'bandpass', [1200, 8500]) * np.exp(-t * 22) * np.minimum(1, t * 220) * .3
def scratch(d): t = tm(d); return filt(noise(d), 'bandpass', [2300, 6800]) * (.25 + .75 * np.abs(np.sin(2 * np.pi * 5.2 * t + np.sin(t * 9)))) * .09
def creak(d): t = tm(d); p = np.cumsum(95 + 130 * t / d + 14 * np.sin(2 * np.pi * 9 * t)) / SR; return filt(np.sign(np.sin(2 * np.pi * p)) * np.maximum(0, np.sin(2 * np.pi * p)) ** 8, 'bandpass', [350, 2600]) * np.sin(np.pi * t / d) * .5
def crash(d=1.5): t = tm(d); return filt(noise(d), 'highpass', 3600) * np.exp(-t * 4.2) * .22
def riser(d): t = tm(d); return filt(noise(d), 'bandpass', [900, 7500]) * (t / d) ** 3 * .22 + np.sin(2 * np.pi * np.cumsum(180 * 2 ** (2 * t / d)) / SR) * (t / d) ** 3 * .1
def chime(*ns): 
    o = np.zeros(int(1.1 * SR))
    for i, q in enumerate(ns): y = note(PN, nn(q), .5, .62, .4); s = int(i * .075 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return o
def hitx(t, v=1.): fx(slam(), t, v, 0, .25); fx(crash(), t, v * .8, .1, .3)
for i, k in enumerate(T['scenes']):
    if k not in ('runs', 'fit', 'any', 'name'): fx(whoosh(), A(k) - .06, .95, (-1) ** i * .3, .15)
for i in range(6, 9): fx(pop(300 + i * 45), i * .13 - .66, .7, -.6 + i * .15)
for i in range(6): fx(pop(900 + i * 90), W('runs', 0) + .05 + i * .1, .28, -.5 + i * .2)
d = 2.6; t = tm(d); fx(filt(np.sin(2 * np.pi * 47 * t + 2 * np.sin(2 * np.pi * 23.5 * t)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 23.5 * t))) + .3 * noise(d), 'bandpass', [90, 900]) * np.sin(np.pi * t / d) * .14, .3, .7)
fx(slam(), A('rent') + .43, .75)
for j, o in ((9, 0), (8, .3)):
    for i in range(j): fx(paper(), W('rent', 3) + o + i * .11 + .38, .7, -.5 if not o else .6)
fx(creak(.6), W('rent', 6), .8); fx(riser(max(.4, fit - A('fit'))), A('fit'), .8); hitx(fit, 1.05); fx(chime('B4', 'D5', 'F#5', 'B5'), fit + .1, .5)
for s, z0 in (('name', 0), ('tell', B / 2)):
    for i in range(3): fx(slam(), A(s) + z0 + i * B * .5, (.7, .75, 1.)[i], (-.2, .2, 0)[i])
    fx(crash(), A(s) + z0 + B, .9)
for i in range(6):
    if W('store', 5) + i * .3 < Z('store') + .1: fx(chime('F#5', 'B5'), W('store', 5) + i * .3, .42 - i * .03, .3 + i * .08, .4); fx(pop(360), W('store', 5) + i * .3, .4, .3)
t = tm(Z('store') - A('store')); fx(np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .2) * (np.sin(2 * np.pi * 1.7 * t) > .55) * .016, A('store'), 1, -.6)
for i in range(7): fx(pop(380 + 40 * i), A('seat') + .02 + i * .045, .3, .5)
fx(click(), W('seat', 3), 1.); fx(chime('D5', 'F#5'), W('seat', 3) + .04, .5); fx(click(), W('seat', 8), 1.); t = tm(.26); fx(filt(np.sign(np.sin(2 * np.pi * 92 * t)), 'lowpass', 900) * np.exp(-t * 7) * .22, W('seat', 8) + .02, .9); fx(slam(), W('seat', 8) + .05, .7)
for i, k in enumerate((5, 7, 10)): fx(pop(340 + 70 * i), W('odoo', k) - .06, 1., -.4 + .4 * i); fx(click(), W('odoo', k) + (.24, .5, .84)[i], .6); fx(paper(), W('odoo', k) + .3, .6, -.4 + .4 * i)
HB = B / 2; n = 0
while A('robot') + n * HB + .08 < Z('robot') - .1: fx(slam(.55), A('robot') + n * HB + .08, .62 if n % 2 else .8, 0, .08); fx(click(), A('robot') + n * HB + .08, .6); fx(pop(700), A('robot') + n * HB + .17, .22, .3); n += 1
fx(slam(), W('work', 0) + .12, .9)
go, up = W('work', 2) - .3, W('work', 4) - .05; fx(whoosh(.85, 250, 5200), go - .05, 1.1)
for i in range(3): fx(click(), up - .33 + i * .11, .9, .3); fx(pop(230), up - .33 + i * .11, .5, .3)
hitx(up, .95); fx(chime('B4', 'D5', 'F#5'), up + .1, .5, .3, .4); fx(pop(420), up + .32, .6, -.2); fx(pop(500), up + .36, .6, .5)
st = W('price', 6) + .12
for i in range(3): fx(click(), W('price', 3) + i * .16, .7, .3)
fx(scratch(max(.3, st - W('price', 4) - .1)), W('price', 4), 1., .3); fx(slam(), st + .02, .95); fx(paper(.2), st, .8)
op = W('yours', 4) - .05; fx(crash(), op, .5); fx(chime('D5', 'F#5', 'A5', 'D6'), op, .55, .2, .4)
for i in range(4): fx(pop(360 + 80 * i), op + i * .13, .9, (-.4, .4)[i % 2])
fx(riser(hit - A('any')), A('any'), .9); hitx(hit, 1.15)
for i in range(10): fx(pop(320 + 50 * i), hit + i * .035 + .03, .5, -.8 + i * .18)
q = A('follow') + .0
while q < Z('follow') - .05: t = tm(.09); fx(filt(noise(.09), 'bandpass', [180, 1500]) * np.exp(-t * 60) * .5, q, .8, 0, .15); q += B
fx(whoosh(.8, 250, 2200), W('follow', 3) - .05, .6)
# ---------- one room, one level ----------
def room(sec, dark, pre): n = int(sec * SR); t = np.arange(n) / SR; w = rng.normal(size=(n, 2)) * np.exp(-6.9 * t / sec)[:, None]; w = filt(filt(w, 'lowpass', dark, 1), 'highpass', 220, 1); return np.concatenate([np.zeros((int(pre * SR), 2)), w]) / np.sqrt((w ** 2).sum(0)).mean()
def verb(x, ir): return np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
hall = room(1.5, 5200, .016); band = DRY + verb(WET, hall); fxs = FX + verb(FXW, hall); band /= np.percentile(np.abs(band), 99.5) / .5; fxs /= np.percentile(np.abs(fxs[np.abs(fxs) > 1e-4]), 99.5) / .5
real = not T['stand_in']; voice = np.zeros((N, 2)); duck = np.ones(N)
if real:
    v, _ = sf.read(os.path.join(WORK, 'voice.wav')); v = v[:N]; voice[:len(v)] = v[:, None]; e = np.convolve((np.abs(voice[:, 0]) > .02).astype(float), np.ones(int(.22 * SR)) / int(.22 * SR), 'same'); duck = 1 - .58 * np.clip(e * 2.2, 0, 1)
mix = band * duck[:, None] * (.62 if real else .8) + fxs * (.42 if real else .5) * (.5 + .5 * duck)[:, None] + voice * 2.1 + .1 * verb(voice, room(.35, 5000, .01)); mix = filt(mix, 'highpass', 38); mix = mix - .28 * filt(mix, 'lowpass', 130, 1) + .55 * filt(mix, 'bandpass', [900, 5200], 1) + .5 * filt(mix, 'highpass', 6500, 1); k = np.abs(mix).max(); mix = np.tanh(mix / k * 2.1) / np.tanh(2.1)
n = int(T['length'] * SR); mix = mix[:n]; f = int(.4 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; raw = os.path.join(WORK, 'raw.wav'); sf.write(raw, mix * .8, SR)
r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', raw, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true", '-ar', str(SR), os.path.join(WORK, 'mix.wav')], check=True)
print('voice:', 'the recording' if real else 'none yet, music and effects only', '| before', m['input_i'], 'LUFS')
