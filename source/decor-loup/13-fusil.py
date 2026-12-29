# Les bruits du chasseur : python 13-fusil.py fusil|recharge|enraye|tape SORTIE.wav
# fusil : la détonation, son écho entre les maisons et dans la forêt, les oiseaux qui s'envolent. recharge : le fusil se casse, deux cartouches entrent, il se referme.
import sys, wave, numpy as np
F = 44100; r = np.random.default_rng(3); quoi = sys.argv[1]; N = int(F * ({"fusil": 3.1, "recharge": 1.05, "enraye": .3, "tape": .3}[quoi])); a = np.zeros(N)
def bande(n, bas, haut):
    f = np.fft.rfftfreq(n, 1 / F); g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4); x = np.fft.irfft(np.fft.rfft(r.normal(0, 1, n)) * g, n); return x / np.abs(x).max()
def pose(t, s, v): i = int(t * F); m = min(len(s), N - i); a[i:i + m] += v * s[:m]
if quoi == "fusil":
    n = int(F * 1.2); x = np.arange(n) / F
    c = 1.5 * bande(n, 60, 9000) * np.exp(-x * 55) + 1.1 * bande(n, 50, 1700) * np.exp(-x * 15) + 1.2 * np.sin(2 * np.pi * (48 * x + 3.2 * (1 - np.exp(-x * 26)))) * np.exp(-x * 11); pose(0, np.tanh(c * 1.8), 1)
    for t, v, h in ((.13, .3, 2200), (.27, .24, 1600), (.46, .2, 1100), (.74, .13, 800)): m = int(F * .9); y = np.arange(m) / F; pose(t, bande(m, 70, h) * np.exp(-y * 7) * np.minimum(1, y / .02), v)
    m = int(F * 2.2); y = np.arange(m) / F; pose(.1, bande(m, 60, 700) * np.exp(-y * 2.1), .12)
    for k in range(7):                          # battements d'ailes
        m = int(F * 1.5); y = np.arange(m) / F; b = np.maximum(0, np.sin(2 * np.pi * (9.5 + k * .7) * y + k)) ** 5; pose(.35 + k * .06, bande(m, 500, 3200) * b * np.minimum(1, y * 6) * np.exp(-y * 2.2), .06)
else:
    def clac(t, v, f0):
        n = int(F * .16); x = np.arange(n) / F; pose(t, bande(n, 900, 7500) * np.exp(-x * 120) + sum(p * np.sin(2 * np.pi * f0 * q * x) * np.exp(-x * z) for q, p, z in ((1, .55, 48), (1.73, .35, 70), (2.62, .25, 95))) + .6 * np.sin(2 * np.pi * 150 * x) * np.exp(-x * 60), v)
    # enraye : le chien claque à vide. tape : un coup sourd de la main sur le fusil.
    for c in {"recharge": ((.03, .8, 1150), (.1, .35, 1900), (.34, .3, 720), (.46, .32, 760), (.64, 1, 980), (.67, .5, 1700)), "enraye": ((.01, 1, 2100), (.055, .35, 2900)), "tape": ((.01, 1, 330), (.018, .3, 1250))}[quoi]: clac(*c)
a = np.tanh(a / np.abs(a).max() * 1.35); a *= .8 / np.abs(a).max(); a[-2500:] *= np.linspace(1, 0, 2500)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(F); w.writeframes((a * 32767).astype("<i2").tobytes()); w.close()