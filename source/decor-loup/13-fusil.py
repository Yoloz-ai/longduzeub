# Les bruits du chasseur, montés à partir de vrais enregistrements : python 13-fusil.py FFMPEG DOSSIER_BRUITS
# Sources : source/sons/bigsoundbank/ (Joseph Sardin, bigsoundbank.com, CC0) : fusil de chasse dehors, chien d'une arme, culasse.
# fusil : le coup et son écho. recharge : la carte (ouvre, deux cartouches, referme). enraye : le chien claque à vide. secoue : la culasse qui bouge. tape : un coup sur la culasse.
import os, subprocess, sys
import numpy as np
F = 44100; FF, S = sys.argv[1:3]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sons", "bigsoundbank")
def lire(n): return np.frombuffer(subprocess.run([FF, "-v", "error", "-i", os.path.join(D, n + ".mp3"), "-ac", "1", "-ar", str(F), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
def bout(a, t, u): b = a[int(t * F):int(u * F)].copy(); n = min(len(b) // 4, 600); b[-n:] *= np.linspace(1, 0, n); b[:40] *= np.linspace(0, 1, 40); return b / np.abs(b).max()
def grave(a, k): return np.interp(np.arange(0, len(a) - 1, k), np.arange(len(a)), a)   # k < 1 : plus grave et plus long
def monter(duree, *l):
    a = np.zeros(int(duree * F))
    for t, b, v in l: i = int(t * F); m = min(len(b), len(a) - i); a[i:i + m] += v * b[:m]
    return a
def ecrire(nom, a, filtre="anull"):
    a = a / np.abs(a).max() * .9; subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(F), "-ac", "1", "-i", "-", "-af", filtre + ",alimiter=limit=0.89:level=false", "-b:a", "128k", os.path.join(S, nom + ".mp3")], input=a.astype("<f4").tobytes(), check=True)
tir, chien, culasse = lire("fusil-de-chasse-2853"), lire("chien-1992"), lire("culasse-1986")
coup = tir[int(.057 * F):]; coup = coup / np.abs(coup).max()
# le vrai coup, le même en plus grave pour le corps, et l'écho de la plaine remonté : l'enveloppe est resserrée (puissance .5) pour qu'un téléphone le fasse entendre
mix = monter(2.4, (0, coup, 1), (.002, grave(coup, .6), .9), (.31, grave(coup, .5), .13)); mix /= np.abs(mix).max()
env = np.sqrt(np.convolve(mix ** 2, np.ones(1323) / 1323, "same")) + 1e-3; mix = np.tanh(2.6 * mix * (env / env.max()) ** -.5) * np.minimum(1, (2.4 - np.arange(len(mix)) / F) / 1.5) ** 1.5
ecrire("fusil", mix, "bass=g=4:f=130")
ouvre, ferme, clic = bout(culasse, .055, .2), bout(culasse, .345, .42), bout(chien, .075, .16)
ecrire("recharge", monter(1.05, (.03, ouvre, .75), (.34, grave(clic, .7), .4), (.46, grave(clic, .75), .45), (.64, grave(ferme, .85), 1)))
ecrire("enraye", monter(.4, (0, clic, 1), (.075, grave(clic, .8), .35)), "bass=g=3:f=250")
ecrire("secoue", monter(.55, (0, bout(culasse, .055, .42), 1), (.25, ouvre, .6)))
ecrire("tape", monter(.3, (0, grave(ferme, .7), 1), (0, grave(clic, .45), .5)), "bass=g=4:f=200")
