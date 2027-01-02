# La voix du loup hurleur qui déraille : python 22-voix-casse.py FFMPEG DOSSIER_BRUITS   -> voix-casse.mp3
# Un vrai loup de Yellowstone dont la voix casse pour de bon (source/sons/nps/loup-voix-casse.mp3 : il monte d'un coup, tient, et retombe). On garde ses vraies cassures, reprises trois fois de plus en plus courtes, et la voix s'éteint en descendant.
import os, subprocess, sys
import numpy as np
FF, S = sys.argv[1:3]; F = 44100; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sons", "nps", "loup-voix-casse.mp3")
x = np.frombuffer(subprocess.run([FF, "-v", "error", "-ss", "3", "-t", "4", "-i", D, "-af", "highpass=f=300,lowpass=f=2600,afftdn=nr=20:nf=-32", "-ac", "1", "-ar", str(F), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def bout(a, b, v0=1, v1=1):   # de a à b secondes, à une vitesse qui glisse de v0 à v1
    n = int((b - a) * F * 2 / (v0 + v1)); i = a * F + np.cumsum(np.linspace(v0, v1, n)); return np.interp(i, np.arange(len(x)), x)
def coller(l, f=.018):
    n = int(f * F); o = l[0]
    for y in l[1:]: r = np.linspace(0, 1, n); o = np.concatenate([o[:-n], o[-n:] * np.sqrt(1 - r) + y[:n] * np.sqrt(r), y[n:]])
    return o
y = coller([bout(.46, 1.72), bout(.48, .74, 1.03, 1.03), bout(1.36, 1.68, 1.03, .98), bout(.48, .66, .98, .98), bout(1.42, 1.62, .98, .96), bout(1.62, 2.5, .96, .62)])
n = int(.05 * F); e = np.sqrt(np.convolve(y ** 2, np.ones(n) / n, "same")); y = y / np.maximum(e, e.max() * .12)   # le bas de la voix s'entend autant que le haut
t = np.arange(len(y)) / F; T = t[-1]; y *= np.interp(t, (0, .08, T - 1.0, T - .3, T), (0, 1, .85, .35, 0)); y *= .5 / np.abs(y).max()
subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(F), "-ac", "1", "-i", "-", "-b:a", "80k", "-map_metadata", "-1", os.path.join(S, "voix-casse.mp3")], input=y.astype(np.float32).tobytes(), check=True); print("voix-casse.mp3 %.2f s" % T)
