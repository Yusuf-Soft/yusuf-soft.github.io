"""The studio's own tune: a Cairo street with a little of Paris in it. Oud, darbuka, riq, double bass, accordion and clarinet. No piano.
Written for this site. 96 beats a minute, 16 bars, Hijaz on D with a brighter middle part. Three parts share one clock and the website brings them in along the way.
Recordings (CC BY 3.0, credited on the privacy page): tonejs-instruments by Nicholaus Brosowsky. The oud is the nylon guitar in double strings with a harder pick; the drums and the presses are made here from nothing.
Run: npm i --no-save --ignore-scripts tonejs-instrument-guitar-nylon-mp3@1.1.1 tonejs-instrument-contrabass-mp3@1.1.2 tonejs-instrument-harmonium-mp3@1.1.1 tonejs-instrument-clarinet-mp3@1.1.2
     python src/music.py [folder that holds node_modules] [where to write, src/sound if left out]"""
import glob, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt
ROOT = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '.', 'node_modules'); OUT = sys.argv[2] if len(sys.argv) > 2 else 'src/sound'; SR = 44100; BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT; BARS = 16; N = round(BARS * BAR * SR); rng = np.random.default_rng(11)
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def nn(s): m = re.match(r'([A-G])(#|s|b)?(\d)', s); return STEP[m[1]] + {'#': 1, 's': 1, 'b': -1, None: 0}[m[2]] + 12 * (int(m[3]) + 1)
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def load(folder, skip=()):
    out = {}
    for f in glob.glob(os.path.join(ROOT, folder, '*.mp3')):
        name = os.path.basename(f)[:-4].replace('v8', '')
        if name in skip or not 36 <= nn(name) + 12 <= 100: continue
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
        a = np.argmax(np.abs(x) > .02 * np.abs(x).max()); x = x[max(0, a - 60):a + 9 * SR]; body = x[:int(.35 * SR)] if 'guitar' in folder else x[int(.3 * SR):int(1.5 * SR)]; out[nn(name)] = x / (np.sqrt((body ** 2).mean()) + 1e-9) * .1
    return out
GTR, BSS, ACC, CLA = load('tonejs-instrument-guitar-nylon-mp3', ('D5',)), load('tonejs-instrument-contrabass-mp3'), load('tonejs-instrument-harmonium-mp3'), load('tonejs-instrument-clarinet-mp3')
def note(bank, m, dur, vel, rel, soft):
    k = min(bank, key=lambda q: abs(q - m) + (.1 if q < m else 0)); r = 2 ** ((m - k) / 12); x = bank[k]; n = min(int((dur + rel) * SR), int(len(x) / r) - 2); t = np.arange(n) * r; y = np.interp(t, np.arange(len(x)), x)
    q = int(rel * SR); h = min(max(0, n - q), n); y[h:] *= np.cos(np.linspace(0, np.pi / 2, n - h)) ** 2; y[:50] *= np.linspace(0, 1, 50)
    return filt(y, 'lowpass', soft * (.55 + .45 * vel), 1) * vel
def tune_by(x, cents): t = np.arange(int(len(x) / 2 ** (cents / 1200)) - 1) * 2 ** (cents / 1200); return np.interp(t, np.arange(len(x)), x)
def oud(m, dur, vel):   # a pair of strings a hair apart, a short belly and the click of the pick
    a = note(GTR, m, dur, vel, .22, 4300); b = tune_by(a, 7); y = a.copy(); d = int(.004 * SR); q = min(len(b), len(y) - d); y[d:d + q] += .8 * b[:q]; t = np.arange(len(y)) / SR; y *= .35 + .65 * np.exp(-t * 3.1)
    p = rng.normal(size=int(.012 * SR)) * np.exp(-np.arange(int(.012 * SR)) / (.0025 * SR)); p = filt(p, 'bandpass', [1400, 4800]); y[:len(p)] += .05 * vel * p[:len(y)]; return filt(y, 'highpass', 95, 1)
def bow(bank, m, dur, vel, soft, att, wob):   # held notes: they swell in, and shake a little once they have settled
    y = note(bank, m, dur, vel, .16, soft); n = len(y); t = np.arange(n) / SR; w = wob * .0011 * np.clip((t - .28) / .3, 0, 1) * np.sin(2 * np.pi * 5.3 * t) / (2 * np.pi * 5.3) * 12 * SR; y = np.interp(np.arange(n) + w, np.arange(n), y); a = min(n, int(att * SR)); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)); return y
def accordion(m, dur, vel): a = bow(ACC, m, dur, vel, 3300, .05, .6); b = tune_by(a, 9); a[:len(b)] += .6 * b; return a * 1.05
def clarinet(m, dur, vel): return bow(CLA, m, dur, vel, 3600, .04, 1)
def bass(m, dur, vel): y = note(BSS, m, dur, vel, .12, 750); t = np.arange(len(y)) / SR; return y * np.minimum(1, t / .012) * np.exp(-t * 2.4) * 1.5
def dum(v): t = np.arange(int(.42 * SR)) / SR; f = 78 + 62 * np.exp(-t * 38); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11); c = filt(rng.normal(size=len(t)), 'lowpass', 1500) * np.exp(-t * 160); return (y + .25 * c) * v
def tek(v, ring=1.): t = np.arange(int(.16 * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t * d) for f, a, d, p in ((455, .5, 46, 0), (1010, .35, 60, 1), (1730, .2, 85, 2))) * ring; c = filt(rng.normal(size=len(t)), 'bandpass', [1500, 5200]) * np.exp(-t * 70); return (y + .75 * c) * v * .55
def riq(v): t = np.arange(int(.13 * SR)) / SR; y = filt(rng.normal(size=len(t)), 'bandpass', [6200, 11000]) * np.exp(-t * 42) + .12 * sum(np.sin(2 * np.pi * f * t) for f in (6870, 7930, 9340)) * np.exp(-t * 36); return y * v * .3
class Part:
    def __init__(s, bars=BARS): s.n = round(bars * BAR * SR); s.x = np.zeros((s.n, 2))
    def put(s, y, beat, pan=0., late=.0):
        i = np.arange(len(y)) + int((beat * BEAT + late) * SR); i %= s.n; g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]); np.add.at(s.x, i, y[:, None] * g)
def room(sec, dark, pre): n = int(sec * SR); t = np.arange(n) / SR; w = rng.normal(size=(n, 2)) * np.exp(-6.9 * t / sec)[:, None]; w = filt(filt(w, 'lowpass', dark, 1), 'highpass', 180, 1); w = np.concatenate([np.zeros((int(pre * SR), 2)), w]); return w / np.sqrt((w ** 2).sum(0)).mean()
def wet(x, ir, amt): k = np.concatenate([x[-len(ir):], x]); return x + amt * np.stack([fftconvolve(k[:, c], ir[:, c])[len(ir):len(ir) + len(x)] for c in (0, 1)], 1)
# ---------- the harmony: root, then the strings the oud walks on. Bars 1 to 8 are Cairo, 9 to 13 open the window to Paris, 14 to 16 come home ----------
C = dict(D=('D2', 'D3 F#3 A3 D4'), Gm=('G2', 'D3 G3 Bb3 D4'), Cm=('C2', 'C3 Eb3 G3 C4'), F=('F2', 'C3 F3 A3 C4'), Bb=('Bb1', 'D3 F3 Bb3 D4'), Eb=('Eb2', 'Eb3 G3 Bb3 Eb4'))
CH = 'D D Gm D Cm D Cm D Gm Cm F Bb Eb Cm D D'.split(); hall = room(1.5, 3600, .016); PARIS = range(8, 13)
g = Part(); r2 = Part(); hum = lambda s=.004: rng.normal(0, s) + .01
# ---------- 1: the oud ----------
WALK = [[(0, 0, .8), (.5, 2, .42), (1, 1, .5), (1.5, 2, .55), (2, 0, .62), (2.5, 3, .46), (3, 2, .5), (3.5, 1, .4)], [(0, 0, .8), (.75, 2, .45), (1.5, 3, .55), (2, 0, .6), (2.5, 2, .42), (3, 3, .5), (3.25, 2, .34), (3.5, 1, .42)]]
for b, c in enumerate(CH):
    s = [nn(q) for q in C[c][1].split()]
    if b in PARIS:
        g.put(oud(s[0], 1.3 * BEAT, .7), b * 4, -.2, hum()); g.put(oud(s[1], 1.2 * BEAT, .55), b * 4 + 2, -.2, hum())
        for t in (1, 3): [g.put(oud(q, .42 * BEAT, .4), b * 4 + t, -.14, hum() + .009 * i) for i, q in enumerate(s[1:])]
    elif b in (3, 7, 15):   # the end of a line: a quick run back to the root
        for t, q, v in ((0, 'D3', .8), (.5, 'A3', .45), (1, 'D4', .55), (2, 'G3', .5), (2.25, 'F#3', .42), (2.5, 'Eb3', .5), (3, 'D3', .62), (3.5, 'A2', .45)): g.put(oud(nn(q), 1.1 * BEAT, v), b * 4 + t, -.2, hum())
    else: [g.put(oud(s[i], 1.5 * BEAT, v * rng.uniform(.93, 1.05)), b * 4 + t, -.2 + .04 * i, hum()) for t, i, v in WALK[b % 2]]
# ---------- 2: darbuka in maqsum, riq, and the double bass ----------
for b, c in enumerate(CH):
    P = b in PARIS; m = nn(C[c][0]); m += 12 if m < 35 else 0; q = m + 7 if m + 7 < 48 else m - 5
    for t, v, k in ((0, .85, m), (2, .7, q)) if P else ((0, .9, m), (1.5, .5, m), (2, .75, m), (3, .5, q)): r2.put(bass(k, 1.2 * BEAT, v) * 1.5, b * 4 + t, 0, .008)
    for t, v in ((0, .62), (2, .5)) if P else ((0, .8), (2, .72)): r2.put(dum(v) * .34, b * 4 + t, .05, hum(.002))
    for t, v in ((1, .3), (3, .34)) if P else ((.5, .5), (1.5, .52), (3, .56), (2.75, .2), (3.5, .24), (3.75, .18)): r2.put(tek(v) * .3, b * 4 + t, .12, hum(.003))
    if b in (7, 15): [r2.put(tek(.2 + .05 * i) * .3, b * 4 + 3 + i / 4, .12) for i in range(4)]
    for i in range(8): r2.put(riq((.3 if i % 2 else .17) * (.6 if P else 1)) * .8, b * 4 + i / 2, .35, hum(.003))
# ---------- 3: the melody. Accordion and clarinet talk to each other; the second time round they leave more room ----------
M = {0: '0 A4 1.5 1.5 Bb4 .5 2 A4 1 3 G4 1', 1: '0 F#4 1 1 G4 .5 1.5 A4 1 2.5 F#4 1.5', 2: '0 G4 1 1 A4 .5 1.5 Bb4 1 2.5 D5 1.5', 3: '0 A4 3', 4: '0 C5 1.5 1.5 Bb4 .5 2 A4 1 3 G4 1', 5: '0 F#4 1 1 A4 .5 1.5 G4 1 2.5 F#4 1.5', 6: '0 Eb4 1 1 D4 .5 1.5 Eb4 1 2.5 G4 1.5', 7: '0 F#4 1 1 Eb4 1 2 D4 1.8',
     8: '0 D5 1.5 1.5 Bb4 .5 2 D5 2', 9: '0 Eb5 1.5 1.5 D5 .5 2 C5 2', 10: '0 C5 1.5 1.5 A4 .5 2 C5 2', 11: '0 D5 1 1 C5 1 2 Bb4 1.8', 12: '0 Bb4 1 1 G4 .5 1.5 Bb4 .5 2 Eb5 2', 13: '0 D5 1 1 C5 .5 1.5 Bb4 .5 2 C5 2', 14: '0 A4 .5 .5 Bb4 .5 1 A4 1 2 G4 .5 2.5 F#4 1.5', 15: '0 D4 2.6'}
A, K = accordion, clarinet; ONE = {b: A if b < 4 or b in PARIS else K for b in M}; TWO = {0: K, 1: K, 2: K, 3: K, 6: A, 7: A, 8: K, 9: K, 10: A, 11: A, 14: K, 15: K}; tn = Part(32)
for off, who in ((0, ONE), (16, TWO)):
    for b, f in who.items():
        w = M[b].split()
        for i in range(0, len(w), 3):
            t, q, l = float(w[i]), nn(w[i + 1]), float(w[i + 2]); v = .62 + rng.uniform(-.04, .04); pan = .16 if f is A else -.1; late = hum(.005)
            if i == 0 and l >= 1 and b not in PARIS and b != 15: tn.put(f(q + 1, .07, .34), (off + b) * 4 + t - .11, pan, late)   # the little turn from above that says where the tune is from
            tn.put(f(q, l * BEAT * .96, v), (off + b) * 4 + t, pan, late)
def tidy(x, lo): y = np.concatenate([x[-SR:], x, x[:SR]]); return filt(filt(y, 'highpass', lo), 'lowpass', 9000, 1)[SR:-SR]
keys, rhythm, tune = tidy(wet(g.x, hall, .16), 70), tidy(np.tanh(wet(r2.x, hall, .09) * 1.6) / 1.6, 38), tidy(wet(tn.x, hall, .26), 170)
rms = lambda x: np.sqrt((x ** 2).mean()); keys *= .075 / rms(keys); rhythm *= .042 / rms(rhythm); tune *= .05 / rms(tune); mix = np.tile(keys + rhythm, (2, 1)) + tune; k = .8 / np.abs(mix).max(); keys, rhythm, tune = keys * k, rhythm * k, tune * k
def enc(y, name, rate, ch): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, os.path.join(OUT, name + '.mp3')], input=y.astype('<f4').tobytes(), check=True)
def save(name, x, rate, mono=False): e = int(.25 * SR); y = np.concatenate([x[-e:], x, x[:e]]); y = y.mean(1, keepdims=True) if mono else y; enc(y, name, rate, y.shape[1])
save('keys', keys, '96k'); save('rhythm', rhythm, '64k', True); save('tune', tune, '80k'); np.save(os.path.join(os.environ['TEMP'], 'ys-mix.npy'), np.stack([np.tile(keys, (2, 1)), np.tile(rhythm, (2, 1)), tune]).astype('f4')) if len(sys.argv) > 2 else None
# ---------- what a press sounds like: a fingertip on wood, not a note. Three of them, so two presses never sound like a machine ----------
TOUCH = {}; reel = []; at = 0
def add(name, x, lvl):
    global at
    y = np.concatenate([x, np.zeros(int(.04 * SR))]); f = int(.02 * SR); y[-f:] *= np.linspace(1, 0, f); y *= lvl / np.abs(y).max(); gap = np.zeros(int(.12 * SR)); TOUCH[name] = [round(at / SR, 4), round(len(y) / SR, 4)]; reel.extend([y, gap]); at += len(y) + len(gap)
def tap(body, bright, sec=.07): t = np.arange(int(sec * SR)) / SR; return filt(rng.normal(size=len(t)), 'bandpass', [body, body * 2.3]) * np.exp(-t * 95) + .5 * np.sin(2 * np.pi * body * .5 * t) * np.exp(-t * 120) + bright * filt(rng.normal(size=len(t)), 'highpass', 3000) * np.exp(-t * 420)
def brush(sec, lo, hi): t = np.arange(int(sec * SR)) / SR; return filt(rng.normal(size=len(t)), 'bandpass', [lo, hi]) * np.sin(np.pi * t / sec) ** 2
def after(*p): n = max(int(a * SR) + len(x) for a, x, _ in p); y = np.zeros(n); [np.add.at(y, np.arange(len(x)) + int(a * SR), x * v) for a, x, v in p]; return y
add('tap1', tap(620, .3), .3); add('tap2', tap(690, .26), .3); add('tap3', tap(560, .34), .3); add('tick', tap(1150, .4, .04), .16)
add('door', after((0, tap(190, .1, .16), 1), (.15, tap(230, .1, .16), .8)), .5); add('page', brush(.24, 1500, 5200), .14); add('send', after((0, brush(.34, 1200, 6500), .5), (.32, tap(620, .3), 1)), .3)
beep = lambda: (lambda a, b: a[:min(len(a), len(b))] + b[:min(len(a), len(b))])(accordion(nn('A3'), .11, .6), accordion(nn('C#4'), .11, .6)); add('horn', after((0, beep(), 1), (.2, beep(), 1)), .22)
enc(np.concatenate(reel), 'touch', '64k', 1); json.dump({'loop': round(N / SR, 6), 'pre': .125, 'bar': round(BAR, 6), 'touch': TOUCH}, open(os.path.join(OUT, 'sound.json'), 'w'))
db = lambda x: round(20 * np.log10(rms(x)), 1); print('levels', db(keys), db(rhythm), db(tune), 'peak', round(float(np.abs(np.tile(keys + rhythm, (2, 1)) + tune).max()), 2), round(N / SR, 2))
