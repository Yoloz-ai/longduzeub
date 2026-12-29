# La boule de la voyante : elle tombe, rebondit, roule, plonge dans le puits, puis le flash. Calé sur colline(), dans decor.js : python 11-boule.py SORTIE.wav
import sys, wave, numpy as np
F = 44100; N = int(F * 4.6); a = np.zeros(N); r = np.random.default_rng(5)
def bande(n, bas, haut):
    f = np.fft.rfftfreq(n, 1 / F); g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4); x = np.fft.irfft(np.fft.rfft(r.normal(0, 1, n)) * g, n); return x / np.abs(x).max()
def pose(t, s, v): i = int(t * F); m = min(len(s), N - i); a[i:i + m] += v * s[:m]
def choc(v, t):                                # verre plein sur la terre
    x = np.arange(int(F * .3)) / F; pose(t, np.sin(2 * np.pi * 170 * x) * np.exp(-x * 45) + .5 * np.sin(2 * np.pi * 1240 * x) * np.exp(-x * 40) + .3 * np.sin(2 * np.pi * 2710 * x) * np.exp(-x * 60) + .4 * bande(len(x), 300, 2500) * np.exp(-x * 70), v)
choc(.8, .37)
for k in range(1, 6): choc(.62 - .08 * k, .37 + 1.65 * k / 6)
n = int(F * 1.65); x = np.arange(n) / n; b = bande(n, 90, 620); pose(.37, b * (.5 + .5 * np.abs(np.sin(np.pi * x * (8 + 14 * x)))) * np.minimum(1, x * 6) * np.minimum(1, (1 - x) * 12), .34)
choc(.6, 2.02)
def puits(s):                                  # l'écho des pierres
    e = np.concatenate([s, np.zeros(int(F * .7))])
    for k in range(1, 7): d = int(F * .083 * k); e[d:d + len(s)] += s * .5 ** k
    return e
n = int(F * .45); x = np.arange(n) / F; pose(2.74, puits(.8 * bande(n, 300, 2600) * np.exp(-x * 13) * np.minimum(1, x / .004) + .8 * np.sin(2 * np.pi * (230 * x + 520 * x ** 2)) * np.exp(-x * 14)), .7)
n = int(F * 1.4); x = np.arange(n) / F; m = np.minimum(x / .003, 1)   # le flash violet : souffle, coup sourd, accord qui brille
pose(3.1, m * (.9 * bande(n, 500, 5200) * np.exp(-x * 14) + .9 * np.sin(2 * np.pi * (58 * x + 2.4 * (1 - np.exp(-x * 30)))) * np.exp(-x * 9) + sum(.16 * np.sin(2 * np.pi * f * x) for f in (587, 880, 1319, 1760)) * np.exp(-x * 3.4)), .95)
a = np.tanh(a / np.abs(a).max() * 1.3); a *= .72 / np.abs(a).max(); a[-4000:] *= np.linspace(1, 0, 4000)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(F); w.writeframes((a * 32767).astype("<i2").tobytes()); w.close()