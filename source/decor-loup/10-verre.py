# Une vitre qui se brise : le choc, puis les morceaux qui tintent en tombant : python 10-verre.py SORTIE.wav
import sys, wave, numpy as np
F = 44100; N = int(F * 1.5); a = np.zeros(N); r = np.random.default_rng(11)
def bande(n, bas, haut):
    f = np.fft.rfftfreq(n, 1 / F); g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4); x = np.fft.irfft(np.fft.rfft(r.normal(0, 1, n)) * g, n); return x / np.abs(x).max()
n = int(F * .5); x = np.arange(n) / F; a[:n] += .8 * bande(n, 1800, 8500) * np.exp(-x * 26) + .5 * bande(n, 250, 1500) * np.exp(-x * 60)
def tinte(t, v, f0):                              # un éclat : partiels désaccordés, comme du vrai verre
    m = int(F * .3); y = np.arange(m) / F; c = sum(p * np.sin(2 * np.pi * f0 * k * y + r.uniform(0, 6)) * np.exp(-y * q) for k, p, q in ((1, 1, 26), (1.52, .6, 34), (2.31, .45, 46), (3.17, .25, 60))); i = int(t * F); m = min(m, N - i); a[i:i + m] += v * c[:m]
for k in range(22): tinte(r.uniform(.0, .16), r.uniform(.05, .15), r.uniform(2100, 5200))
for k in range(20): tinte(.62 + r.exponential(.13), r.uniform(.03, .1), r.uniform(2600, 5600))   # l'arrivée au sol
a = np.tanh(a / np.abs(a).max() * 1.2); a *= .7 / np.abs(a).max(); a[-3000:] *= np.linspace(1, 0, 3000)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(F); w.writeframes((a * 32767).astype("<i2").tobytes()); w.close()