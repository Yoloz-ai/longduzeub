# La voix du loup hurleur qui déraille : python 20-deraille.py FFMPEG DOSSIER_BRUITS
# Le vrai hurlement (17-hurlement.py), relu à une vitesse qui change d'un coup : la voix monte, casse, grince, lâche, puis il s'étrangle deux fois. Aucun bruit fabriqué.
import os, subprocess, sys
import numpy as np
FF, S = sys.argv[1:3]; F = 44100
x = np.frombuffer(subprocess.run([FF, "-v", "error", "-i", os.path.join(S, "hurlement.mp3"), "-ac", "1", "-ar", str(F), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
# [secondes, vitesse, volume] : d'un point à l'autre, en ligne droite ; deux points à la même seconde : la voix casse net
P = [(0, .9, 1), (.55, 1, 1), (.9, 1.08, 1), (.9, 1.95, .8), (1.03, 2.05, .8), (1.03, .95, 1), (1.17, 1, 1), (1.17, 2.2, .75), (1.3, 1.8, .8), (1.3, 1.05, 1), (1.4, 1.1, 1), (1.4, 2.5, .7), (1.62, 2.2, .75), (1.62, 1.25, .9), (1.72, 1.3, .9), (1.72, 2.3, .7), (1.85, 2.0, .7), (2.3, .5, .55), (2.34, .48, 0), (2.46, .7, 0), (2.48, .75, .8), (2.6, .5, .5), (2.64, .5, 0), (2.84, .7, 0), (2.86, .8, .65), (2.97, .5, .35), (3.02, .5, 0), (3.1, .5, 0)]
t = np.arange(int(P[-1][0] * F)) / F; T = np.array([p[0] + i * 1e-6 for i, p in enumerate(P)]); v = np.interp(t, T, [p[1] for p in P]); g = np.interp(t, T, [p[2] for p in P])
v *= 1 + .05 * np.sin(2 * np.pi * 23 * t) * (t > .9)   # elle chevrote dès qu'elle a cassé
n = 260; g = np.convolve(np.pad(g, n, "edge"), np.ones(n) / n, "same")[n:-n]; r = np.where((t > 1.85) & (t < 3), .62 + .38 * np.sign(np.sin(2 * np.pi * 31 * t)), 1); r = np.convolve(np.pad(r, 90, "edge"), np.ones(90) / 90, "same")[90:-90]   # puis elle racle
i = .12 * F + np.cumsum(v); y = np.interp(i, np.arange(len(x)), x) * g * r; y *= .5 / np.abs(y).max()
subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(F), "-ac", "1", "-i", "-", "-b:a", "80k", "-map_metadata", "-1", os.path.join(S, "deraille.mp3")], input=y.astype(np.float32).tobytes(), check=True)
print("deraille.mp3 %.2f s" % (len(y) / F))
