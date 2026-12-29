# Trois coups sur une porte en bois : python 8-toc.py SORTIE.wav
import sys, wave, numpy as np
F = 44100; a = np.zeros(int(F * 1.1)); r = np.random.default_rng(4)
for k, (t, v) in enumerate(((.02, .8), (.305, .9), (.59, 1))):
    n = int(F * .3); x = np.arange(n) / F; c = sum(p * np.sin(2 * np.pi * f * x) * np.exp(-x * q) for f, p, q in ((148, 1, 26), (236, .7, 34), (410, .4, 52), (905, .18, 90))) + r.normal(0, .5, n) * np.exp(-x * 420)
    i = int(t * F); a[i:i + n] += v * c
a = np.tanh(a / np.abs(a).max() * 1.3) * .8
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(F); w.writeframes((a * 32767).astype("<i2").tobytes()); w.close()