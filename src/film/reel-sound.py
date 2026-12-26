"""Music and effects for one reel: python reel-sound.py store|booking|system|tour|email
Four reels, four kinds of music: a bright shop groove, a slow bossa for people on their way, a machine that wakes up, and a whistled walk.
The instruments, effects and final mix come from sound.py; the notes here are written for these reels."""
import os, sys
ID = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.join(HERE, '..', '..', 'brand', 'film', 'work'); os.environ['FILM_WORK'] = os.path.join(FILM, 'reels', ID); src = open(os.path.join(HERE, 'sound.py'), encoding='utf-8').read(); __file__ = os.path.join(HERE, 'sound.py')
part = lambda a, b: exec(compile(src[src.index(a):src.index(b)].replace("os.path.join(WORK, 'samples'", "os.path.join(FILM, 'samples'"), 'sound.py', 'exec'), globals())
part('import glob', 'GT, PN =')
import pickle; keep = os.path.join(FILM, 'samples', 'read.pkl')                 # my own cache of the decoded samples
if not os.path.exists(keep): pickle.dump((bank('tonejs-instrument-guitar-nylon-mp3'), bank('piano-mp3-velocity8')), open(keep + ID, 'wb')); os.replace(keep + ID, keep)
GT, PN = pickle.load(open(keep, 'rb')); part('def note(', '# ---------- the band'); part('# ---------- every movement', 'def hitx'); END = T['length']; hz = lambda m: 440 * 2 ** ((m - 69) / 12); hum = lambda: rng.normal(0, .003); bar = lambda t: round(t / (4 * B)) * 4 * B; beat = lambda t: round(t / B) * B
def tone(m, d, kind, v=1.):                                                     # small voices made from nothing
    t = tm(d); f = hz(m)
    if kind == 'marimba': y = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26)
    elif kind == 'keys': y = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 5) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 2.2) + .12 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 14)
    elif kind == 'saw': y = sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * (3 + h * 3)) for h in range(1, 12))
    elif kind == 'pad': y = sum(np.sin(2 * np.pi * f * (1 + e) * h * t + e * 900) / h ** 1.6 for h in range(1, 6) for e in (-.0025, .003)) * .5 * np.minimum(1, t / .3)
    elif kind == 'whistle': p = np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 5.4 * t) * np.minimum(1, t * 5) - .05 * np.exp(-t * 45))) / SR; y = (np.sin(2 * np.pi * p) + .05 * np.sin(4 * np.pi * p)) * np.minimum(1, t * 30) + filt(noise(d), 'bandpass', [f * .85, f * 1.2]) * .12
    elif kind == 'pizz': y = sum(np.sin(2 * np.pi * f * h * t) / h ** 1.2 * np.exp(-t * (8 + 5 * h)) for h in range(1, 8))
    q = min(len(y), int(.05 * SR)); y = y * np.minimum(1, t * 700); y[-q:] *= np.linspace(1, 0, q); return y * .16 * v
def song(a, z, ch, f):                                                          # one bar at a time; ok() keeps notes inside the section
    n = int(round((z - a) / B))
    for b in range(0, n, 4): s = [nn(x) + T['key'] for x in ch[(b // 4) % len(ch)].split()]; f(b // 4, s, lambda p, y, v=1., pan=0., wet=.15: b + p < n - .01 and both(y, a + (b + p) * B + hum(), v, pan, wet), n - b)
shaker = lambda: filt(noise(.06), 'highpass', 5200) * np.exp(-tm(.06) * 60) * np.minimum(1, tm(.06) * 200) * .14
rim = lambda: (np.sin(2 * np.pi * 1720 * tm(.05)) + .6 * np.sin(2 * np.pi * 2480 * tm(.05))) * np.exp(-tm(.05) * 120) * .2
tick_ = lambda f=1500: (np.sin(2 * np.pi * f * tm(.025)) * .3 + noise(.025) * .25) * np.exp(-tm(.025) * 260)
def words():
    for k, l in T['lines'].items():
        for w in l['words']: yield k, w['w'], w['t']
def line(notes, a, z, voice, v, pan=0., wet=.3, k=1.):                          # a tune: (beat, note, beats long), repeated every 8 bars or its own length
    L = max(p + d for p, _, d in notes); L = np.ceil(L / 4) * 4; o = 0
    while a + o * B < z - .1:
        for p, q, d in notes:
            t = a + (o + p) * B
            if t < z - .1: both(tone(nn(q) + T['key'], d * B * k, voice), t + hum(), v, pan, wet)
        o += L
def store():                                                                    # D major, claps, a bass that will not sit still
    CH = ['D2 A3 D4 F#4', 'B1 F#3 B3 D4', 'G1 G3 B3 D4', 'A1 A3 C#4 E4']; go, site, last = bar(W('let', 0) - .1), bar(A('press')), bar(A('end'))
    def band(lvl, parts):
        def f(i, s, at, left):
            for p in range(4):
                at(p, kick, .95 * lvl); at(p + .5, riq_(), 1.3 * lvl, .3)
                if p % 2 and 'c' in parts: at(p, clap_(), 1.2 * lvl, -.1, .3)
                if 'g' in parts: [at(p + .5, note(GT, m + 12, .16 * B, 1.), .9 * lvl, -.4 + j * .1) for j, m in enumerate(s[1:])]
                if 'k' in parts and p in (0, 2): [at(p + (.75 if p else 0), note(PN, m + 12, .3 * B, .75), lvl, .35, .2) for m in s[1:]]
            if 'b' in parts: [at(p, bass(s[0] + 12 * (s[0] < 31) + o, d * B, 1), lvl, 0, .02) for p, o, d in ((0, 0, .5), (.75, 0, .3), (1.5, 12, .3), (2, 7, .4), (2.75, 10 if i % 2 else 9, .25), (3.25, 12, .25), (3.5, 7, .4))]
        return f
    def thin(i, s, at, left): [at(p, snap_(), .8, .1, .3) for p in (1, 3)]; [at(p, bass(s[0] + 12 * (s[0] < 31), .4 * B, 1), .9, 0, .02) for p in (0, 1.5)]; at(2.5, note(GT, s[2] + 12, .2 * B, 1.), .8, -.3)
    song(0, go, CH, thin); song(go, site, CH, band(1., 'cgkb')); song(site, last, CH, band(.85, 'cgb')); song(last, bar(END), CH, band(1., 'cgkb'))
    TUNE = [(0, 'F#5', .5), (.5, 'A5', .5), (1.5, 'A5', .5), (2, 'F#5', 1), (4, 'D5', .5), (4.5, 'F#5', .5), (5.5, 'B5', .5), (6, 'A5', 1), (8, 'B5', .5), (8.5, 'A5', .5), (9.5, 'G5', .5), (10, 'D5', 1), (12, 'E5', .5), (12.5, 'F#5', .5), (13, 'G5', .5), (13.5, 'A5', 1.5)]; line(TUNE, go, site, 'marimba', 1.5, .2); line(TUNE, last, END, 'marimba', 1.6, .2)
    for k, w, t in words():
        if k in ('press', 'pick', 'est', 'send'): continue
        for i in range(4 + len(w)): fx(tick_(900 + 500 * (i % 3)), t - .1 + i * .021, .8, .1, .05)          # the till prints every word
    fx(paper(.4), W('let', 0) - .16, 3.); fx(whoosh(), W('let', 0) - .2); fx(slam(), W('let', 0) - .05, .7); [fx(chime('A5', 'D6', 'A6'), t, 1.2, .2) for t in (W('let', 3), W('order', 3) + .3, b_('end') + .3)]; fx(pop(260), W('order', 9)); fx(slam(), W('own', 7) + .25, .7)
    [fx(click(), t, 1.3) for t in (A('pick'), W('pick', 1) + .3, W('pick', 7), W('pick', 8) + .5, W('send', 4))]; [fx(whoosh(), t, .8) for t in (A('press') - .1, A('end') - .1)]
b_ = lambda k: T['lines'][k]['b']
def booking():                                                                  # a bossa, F major with soft sevenths
    CH = ['F2 A3 C4 E4', 'D2 F3 A3 C4', 'G2 F3 Bb3 D4', 'C2 E3 Bb3 D4']; go, last = bar(A('build')), bar(A('end'))
    def f(full):
        def g(i, s, at, left):
            for p in np.arange(0, 4, .5): at(p, shaker(), 1.2 if p % 1 else .7, .35)
            [at(p, rim(), .75, -.3, .3) for p in ((0, 1.5, 3) if i % 2 == 0 else (1, 2.5))]; [at(p, bass(s[0] + o, d * B, 1), .8, 0, .04) for p, o, d in ((0, 0, 1.3), (1.5, 7, .4), (2, 7, 1.3), (3.5, 0, .4))]
            [at(p, note(GT, m, .5 * B, .95), 1., -.35 + j * .1, .2) for p in (0, 1, 2.5, 3.5) for j, m in enumerate(s[1:])]
            if full: [at(0, tone(m + 12, 3.6 * B, 'keys'), .5, .3, .4) for m in s[1:]]; [at(p, kick, .45) for p in (0, 2)]
        return g
    song(0, go, CH, f(0)); song(go, bar(END), CH, f(1))
    line([(0, 'C5', 1.5), (1.5, 'A4', .5), (2, 'E5', 2), (4.5, 'D5', .5), (5, 'C5', 1), (6, 'A4', 1.5), (8.5, 'Bb4', .5), (9, 'D5', 1), (10, 'F5', 1.5), (12, 'E5', 1), (13, 'D5', .5), (13.5, 'C5', 2)], go, END, 'keys', .85, .15, .4)
    [fx(tone(nn(q) + T['key'], 1.2, 'keys'), .02 + i * .16, 1.5, 0, .6) for i, q in enumerate(('F5', 'A5', 'C6'))]                 # the station's announcement
    for k, w, t in words():
        for i in range(min(9, len(w)) + 2): fx(tick_(620 + 160 * (i % 4)), t - .22 + i * .02 + abs(hum()), .9, -.2 + .04 * i, .08)     # the board turns over
    fx(slam(), W('two', 3), .8); [fx(paper(), t, 1.6) for t in [W('build', i) - .1 for i in (5, 6, 7, 9)] + [W('pick', 9) + .25] + [W('parts', 5) + .05 + i * .2 for i in range(4)]]; [fx(click(), t, 1.3) for t in (W('pick', 4), W('pick', 5) + .15, W('see', 10), W('see', 12), W('see', 14), W('hour', 2) + .2, W('hour', 6))]
    fx(chime('F5', 'C6'), W('pick', 9), 1.2); fx(pop(300), W('taken', 3)); fx(slam(), W('taken', 8), .6); [fx(paper(.1), A('own') + .25 + i * .14, 1.2) for i in range(int((W('own', 10) - A('own') - .3) / .14))]; fx(slam(), W('own', 10), .9); fx(chime('F5', 'A5', 'C6'), W('own', 10) + .05, 1.2); fx(whoosh(), A('see') - .1, .8); fx(paper(.3), b_('end') + .05, 1.6)
def system():                                                                   # E minor; by hand it limps, by itself it runs
    CH = ['E2 G3 B3 E4', 'C2 G3 C4 E4', 'G2 G3 B3 D4', 'D2 F#3 A3 D4']; go = beat(W('run', 4) - .15); last = go + 4 * B * round((A('end') - go) / (4 * B)); hat = lambda: filt(noise(.05), 'highpass', 8000) * np.exp(-tm(.05) * 90) * .2
    def limp(i, s, at, left): [at(p, tone(40 + T['key'] - 0, .3, 'saw'), .75, 0, .05) for p in (0, 2)]; [at(p, tick_(1000 if p % 2 else 760), 1.6, .2, .1) for p in range(4)]; at(3.5, rim(), .6, -.3, .3)
    def runs(lvl, arp):
        def f(i, s, at, left):
            for p in range(4): at(p, kick, 1.1 * lvl); at(p + .5, hat(), 1.3 * lvl, .2, .05); at(p + .25, hat(), .5 * lvl, -.2, .05); at(p + .75, hat(), .6 * lvl, .1, .05)
            [at(p, clap_(), 1.1 * lvl, 0, .35) for p in (1, 3)]
            for q in range(16): at(q / 4, tone(s[0] + (12 if q % 4 == 2 else 0), .2 * B, 'saw'), (.0 if q % 4 == 0 else 1.05) * lvl, 0, .02)
            if arp: [at(q / 4, tone(s[1 + [0, 1, 2, 1, 2, 1, 0, 2][q % 8]] + 12 * (1 + (q % 16 > 10)), .22 * B, 'saw'), .75 * lvl, .45 * np.sin(q), .4) for q in range(16)]
            [at(0, tone(m, 4 * B, 'pad'), .55 * lvl, j * .3 - .3, .4) for j, m in enumerate(s[1:])]
        return f
    song(go - 4 * B * np.ceil(go / (4 * B)), go, CH[:1], limp); site = go + 4 * B * round((A('cost') - go) / (4 * B)); song(go, site, CH, runs(1., 1)); song(site, last, CH, runs(.8, 0)); song(last, END, CH, runs(1., 1)); fx(riser(1.1), go - 1.1, 1.6); fx(slam(), go, 1.1); fx(crash(), go, .8)
    for k, w, t in words(): [fx(tick_(2100 + 300 * (i % 3)), t - .06 + i * .024, .55, .15, .04) for i in range(len(w))] if k != 'end' else fx(click(), t, .8)
    for i in range(int(W('copy', 8) / .24)): fx(click(), .12 + i * .24, .55, -.3)
    [fx(whoosh(.35), W('sheet', i) - .25, .9) for i in (5, 7)]; [fx(pop(300 + 60 * j), W('one', i) - .1, 1.1) for j, i in enumerate((0, 1, 2, 5))]; fx(slam(), W('one', 8), .9); [fx(slam(), t, .6) for t in (W('odoo', 4) - .1, W('odoo', 7) - .1)]; [fx(pop(240 + 70 * i), t, 1.2) for i, t in enumerate((W('start', 5) - .15, W('start', 6), W('start', 6) + .25, W('start', 6) + .5))]
    [fx(click(), t, 1.2) for t in (W('cost', 5), W('brief', 3), W('brief', 7))]; fx(chime('E5', 'B5', 'E6'), W('three', 4) + .15, 1.2)
def tour():                                                                     # a walk in C, swung and whistled; slower and warmer once it is night
    CH = ['C2 G3 C4 E4', 'A1 G3 C4 E4', 'F2 A3 C4 F4', 'G1 G3 B3 F4']; night, last = bar(A('talk')), bar(A('end')); sw = 1 / 3 * 2
    def f(dark):
        def g(i, s, at, left):
            r = s[0] + 12 * (s[0] < 31); [at(p, bass(r + o, .75 * B, 1), .95, 0, .05) for p, o in ((0, 0), (1, 4 if i % 4 != 1 else 3), (2, 7), (3, 9))]; [at(p, snap_(), .6 if dark else 1.1, .15, .35) for p in (1, 3)]
            for p in range(4): at(p, riq_(), .6, .3); at(p + sw, riq_(), 1., .3)
            if dark: [at(j * .06, note(PN, m, 3.4 * B, .5, .5), 1., .2, .5) for j, m in enumerate(s[1:])]
            else: [at(p, note(GT, m + 12, .14 * B, .95), 1., -.4 + .1 * j) for p in (1, 1 + sw, 3) for j, m in enumerate(s[1:])]; [at(p, tone(m + 12, .3, 'pizz'), 1.1, .35, .2) for p, m in ((0, s[2]), (sw, s[3]), (2, s[1]), (2 + sw, s[2]))]; [at(p, kick, .6) for p in (0, 2)]
        return g
    song(0, night, CH, f(0)); song(night, last, CH, f(1)); song(last, bar(END), CH, f(0))
    TUNE = [(0, 'G5', .66), (.66, 'E5', .33), (1, 'G5', .9), (2, 'C6', 1.5), (4, 'B5', .66), (4.66, 'A5', .33), (5, 'G5', .9), (6, 'E5', 1.5), (8, 'A5', .66), (8.66, 'G5', .33), (9, 'F5', .9), (10, 'A5', 1.5), (12, 'G5', .66), (12.66, 'F5', .33), (13, 'D5', .9), (14, 'G5', 1.7)]; line(TUNE, 0, END, 'whistle', .62, .1, .45, .95)
    S = [(W('street', 5), W('press', 1)), (W('press', 11) + .75, W('yours', 0)), (W('yours', 3) + .7, W('type', 1)), (W('type', 9) + .5, W('change', 0)), (W('change', 10) + .35, W('price', 1)), (W('save', 8) + .45, W('talk', 1)), (W('talk', 16) + .5, W('who', 0)), (W('who', 9) + .4, W('in', 2)), (A('end') - .55, A('end') - .1)]
    step = lambda: filt(noise(.09), 'bandpass', [180, 1500]) * np.exp(-tm(.09) * 55) * .5
    for a, z in S: [fx(step(), t, 1.5, -.3 if i % 2 else -.15, .1) for i, t in enumerate(np.arange(a + .1, z, .2))]
    for k, l in T['lines'].items(): fx(pop(380), l['words'][0]['t'] - .1, .9, -.3)
    fx(slam(), W('yours', 3) - .05, 1.1); fx(chime('G5', 'C6', 'E6'), W('yours', 3), 1.1); [fx(tick_(1900), W('type', 1) + i * .09, 1.2) for i in range(10)]; fx(chime('C6', 'G6'), W('type', 7), 1.1); [fx(pop(300 + i * 40), W('change', i), .7) for i in (2, 3, 5)]; [fx(click(), t, 1.3) for t in (W('press', 9), W('price', 5) - .2, W('price', 6) - .1, W('price', 7), W('save', 3) + .1, W('save', 7) + .2, W('talk', 2) + .1, W('talk', 5), W('talk', 12))]
    fx(whoosh(), W('talk', 16) - .3, .9); fx(creak(.35), A('end') - .3, .8, .2); fx(chime('E5', 'G5', 'C6'), W('end', 3), 1.1)
def email():                                                                    # one guitar, close up; it turns sneaky inside the office and opens when the letter lands
    CH = ['F2 A3 C4 E4', 'E2 G3 B3 D4', 'D2 F3 A3 C4', 'C2 G3 B3 E4']; off, me, end_ = beat(A('who')), beat(W('me', 4)), beat(A('end')); PK = (0, 2, 1, 3, 2, 1, 3, 2); brush = lambda: filt(noise(.2), 'bandpass', [2200, 7800]) * np.exp(-tm(.2) * 16) * np.minimum(1, tm(.2) * 60) * .1
    def pick(full):
        def f(i, s, at, left):
            for q in range(8): at(q / 2, note(GT, s[PK[q]] + (12 if PK[q] == 0 else 0), .95 * B, .9 + .15 * (q % 4 == 0)), 1.15, -.25 + .06 * PK[q], .28)
            at(0, note(GT, s[0], 2.6 * B, .95), 1., 0, .2)
            if full:
                [at(p, brush(), 1.5 if p % 2 else .8, .2, .2) for p in range(4)]; [at(p + .5, shaker(), .6, .35) for p in range(4)]; [at(p, kick, .55) for p in (0, 2.5)]; [at(p, snap_(), .45, -.15, .35) for p in (1, 3)]
                [at(p, bass(s[0] + o, d * B, 1), .75, 0, .04) for p, o, d in ((0, 0, 1.4), (1.5, 7, .45), (2, 12, 1.2), (3.5, 7, .4))]; [at(0, tone(m + 12, 3.7 * B, 'keys'), .4, .3, .45) for m in s[1:]]
        return f
    def sneak(i, s, at, left):                                                  # tiptoe through the building, a clock on the wall
        for p, o in ((0, 0), (1, 3), (1.5, 6), (2, 7), (3, 6), (3.5, 3)): at(p, tone(50 + T['key'] + o, .34, 'pizz'), 1.7, -.2, .22)
        for p in range(4): at(p, tick_(1250 if p % 2 else 900), 1.1, .4, .3)
        at(2.5, tone(74 + T['key'] + (1 if i % 2 else 0), .3, 'pizz'), .9, .4, .4)
    song(0, off, CH, pick(0)); song(off, me, ['D2'], sneak); song(me, END, CH, pick(1))
    line([(0, 'E5', 1), (1, 'G5', .5), (1.5, 'A5', 2), (4, 'G5', 1), (5, 'E5', .5), (5.5, 'D5', 2), (8, 'C5', 1), (9, 'E5', .5), (9.5, 'F5', 2), (12, 'E5', 1), (13, 'D5', .5), (13.5, 'C5', 2.2)], me, END, 'keys', .85, .2, .45)
    sc = lambda k: T['scenes'][k]['a']; spin = lambda t, v=1.: [fx(tick_(1300 + 90 * i), t + i * .045, .5 * v, 0, .1) for i in range(9)]      # an @ turning round
    fx(scratch(.75), 0, .7); fx(whoosh(.6), W('yes', 5) - .4, 1.); fx(pop(420), W('yes', 5) + .3, .7); [(fx(whoosh(.25), W('not', i) - .2, .7), fx(slam(), W('not', i) + .02, .45)) for i in (1, 4)]; [fx(scratch(.2), W('not', i) + .05, 1.4) for i in (2, 5)]; spin(W('not', 6) - .1); fx(chime('A5', 'E6'), W('not', 6) + .1, .7)
    fx(whoosh(.8), W('who', 5) - .8, .7); fx(slam(), W('who', 5) - .02, .45); spin(W('who', 7) - .2); fx(whoosh(.5), W('who', 7) - .3, .8); fx(slam(), W('who', 7) + .25, .4)
    for a, z in ((None, W('some', 0)), (W('pass', 1), W('pass', 4)), (W('pass', 6), W('pass', 7) + .12)):                             # thrown, caught, looked at, shrugged off
        if a: fx(whoosh(z - a), a, 1.)
        fx(paper(.22), z - .06, 2.6); fx(slam(), z, .5); spin(z + .12, 1.2)
        if z < W('pass', 6): fx(tone(57 + T['key'], .3, 'pizz'), z + .85, 1.6); fx(tone(54 + T['key'], .4, 'pizz'), z + 1.02, 1.6)
    t = W('pass', 8) + .25; k = 0
    while t < W('me', 4) - .05: fx(paper(.1), t, 1.5, .7 * np.sin(k)); fx(tone(62 + T['key'] + k % 7, .2, 'pizz'), t + .1, 1.3, .7 * np.sin(k)); t += .21; k += 1
    fx(whoosh(.5), W('me', 4) - .1, 1.4); fx(scratch(.5), W('me', 4) + .1, .6); fx(slam(), W('me', 6), .7); fx(paper(.2), W('me', 6), 2.); fx(chime('A5', 'C6', 'E6'), W('me', 6) + .04, 1.2); fx(pop(420), W('me', 9), 1.1)
    for i in (0, 3, 6): fx(whoosh(.35), W('read', i) - .15, .8); fx(pop(240 + 30 * i), W('read', i) + .1, .9)
    fx(paper(.2), W('read', 0) + .05, 2.); fx(whoosh(.5), W('read', 3) + .3, 1.1); [fx(pop(260 + 70 * i), W('read', 6) + .15 + i * .16, 1.1) for i in range(3)]; fx(chime('E5', 'A5'), W('read', 6) + .75, .7)
    fx(whoosh(), sc('once') - .05, .8); [fx(tick_(700 + 40 * i), sc('once') + .1 + i * .06, .5, .4 * np.sin(i * .8), .1) for i in range(20)]; fx(whoosh(.25), W('once', 5) - .15, 1.3); fx(tone(69 + T['key'], .9, 'pizz'), W('once', 5) + .02, 2.4); fx(whoosh(.4), W('once', 7) - .1, .8); fx(chime('A5', 'E6'), W('once', 7) + .45, 1.)
    fx(whoosh(), sc('site'), .8); fx(scratch(.3), W('site', 5) - .2, .9); fx(click(), W('site', 5), 1.2); fx(paper(.3), W('site', 6) - .25, 2.); [fx(scratch(.18), W('site', 9) + i * .15, 1.4) for i in range(3)]; spin(W('site', 10) - .12); [fx(tick_(1500 + 260 * (i % 4)), W('site', 10) - .1 + i * .055, .85, .1, .05) for i in range(19)]
    fx(whoosh(), sc('end') - .1, .9); fx(slam(), W('end', 0), .4); fx(scratch(.6), sc('end') + .2, .5); fx(slam(), W('end', 5), .55); fx(chime('A5', 'C6', 'E6'), W('end', 5) + .04, 1.); fx(pop(420), b_('end') + .1, 1.)
globals()[ID](); exec(compile(src[src.index('# ---------- one room'):], 'sound.py', 'exec'), globals())
