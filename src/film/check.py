"""Measures the mix: how loud each scene is, and whether low, middle and high are in balance for a phone speaker."""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'brand', 'film', 'work', ''); T = json.load(open(W + 'timeline.json')); y, sr = sf.read(W + 'mix.wav'); m = y.mean(1); B = T['beat']
b = [sosfiltfilt(butter(3, q, 'bandpass', fs=sr, output='sos'), m) for q in ([35, 120], [120, 500], [500, 2500], [2500, 10000])]; db = lambda x: float(round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1))
for k, s in T['scenes'].items(): a, z = int(s['a'] * sr), int(s['b'] * sr); print(f"{k:7}{s['a']:6.2f} beat {s['a'] / B:5.1f} all {db(m[a:z]):6} low, mid, voice, air", [db(q[a:z]) for q in b], 'jump', float(round(np.abs(np.diff(m[a:z])).max(), 2)))
print('length', T['length'], 'stereo', round(float(np.corrcoef(y.T)[0, 1]), 2))
