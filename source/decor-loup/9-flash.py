# Flash d'appareil photo, trois éclats calés sur la lumière des fenêtres (eclairs, dans decor.js) : python 9-flash.py SORTIE.wav
import sys, wave, numpy as np
F = 44100; N = int(F * 1.75); a = np.zeros(N); r = np.random.default_rng(7)
def bande(n, bas, haut):                       # souffle limité à une bande, bords doux
    f = np.fft.rfftfreq(n, 1 / F); g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4); x = np.fft.irfft(np.fft.rfft(r.normal(0, 1, n)) * g, n); return x / np.abs(x).max()
for t, v in ((.095, 1), (.53, .6), (.98, .36)):
    n = int(F * .6); x = np.arange(n) / F; monte = np.minimum(x / .0015, 1)
    c = monte * (.9 * bande(n, 900, 5200) * np.exp(-x * 75) + .34 * bande(n, 350, 2600) * np.exp(-x * 15) + .75 * np.sin(2 * np.pi * (62 * x + 2.2 * (1 - np.exp(-x * 45)))) * np.exp(-x * 30))
    i = int(t * F); a[i:i + n] += v * c[:N - i]
n = int(F * .85); x = np.arange(n) / F; i = int(.16 * F)   # le petit sifflement de la recharge, à peine audible
a[i:i + n] += .012 * np.sin(2 * np.pi * (2300 * x + 1500 * x ** 2)) * np.sin(np.pi * x / .85) ** 2
a = np.tanh(a / np.abs(a).max() * 1.25); a *= .75 / np.abs(a).max(); a[-2000:] *= np.linspace(1, 0, 2000)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(F); w.writeframes((a * 32767).astype("<i2").tobytes()); w.close()