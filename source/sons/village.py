# Les bruits des scènes du village (Loup-garou) : de vrais enregistrements CC0 de freesound.org.
# Le numéro est celui de la fiche (https://freesound.org/s/NUMERO/) : mettre l'extrait mp3 dans source/sons/freesound/NUMERO.mp3 avant de relancer (non gardés ici, 6 Mo).
# Coupe les sons choisis, les met au même niveau et les range dans commun/sons/bruits/v-*.mp3. Une ligne : nom | morceaux [(numéro, début, fin)] | force | vitesse
import os, io, json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding="utf-8")
D = os.path.dirname(os.path.abspath(__file__)); B = os.environ.get("BRUTS", D + "/freesound"); O = D + "/../../commun/sons/bruits"; FF = os.environ.get("FFMPEG", "ffmpeg"); F = 44100
L = {  # très bas exprès : de petits bruits d'ambiance, sous la musique
 "flaire": ([(118965, 1.08, 2.5)], -28, 1),
 "poule": ([(456803, 6.3, 8.05)], -27, 1),
 "piege": ([(278203, 0, 0.5)], -27, 1),
 "lame": ([(788532, 0.12, 0.95)], -27, 1),
 "tuile": ([(583310, 0, 0.6)], -27, 1),
 "eglise": ([(383192, 0.04, 6.1)], -30, 1),
 "miaou": ([(110011, 0.16, 1.25)], -27, 1),
 "feu": ([(434026, 2, 11)], -32, 1),
 "allumette": ([(237391, 0, 1.2)], -27, 1),
 "croa": ([(741366, 0.06, 1.5)], -27, 1),
 "flute": ([(558999, 0, 5.7)], -28, 1),
 "flute2": ([(255740, 0, 3.25)], -28, 1),
 "hibou": ([(465697, 2.72, 4.25)], -27, 1),
 "aboie": ([(277058, 0.01, 0.38)], -27, 1),
 "ours": ([(763026, 2.15, 4.55)], -25, 1),
 "fer": ([(844258, 0.14, 0.98)], -27, 1),
 "rouille": ([(656605, 0.62, 2.55)], -27, 1),
 "marteau": ([(618138, 0.0, 0.42)], -27, 1),
 "grelots": ([(691326, 0.01, 1.0)], -29, 1),
 "bouc": ([(581240, 0.33, 1.18)], -27, 1),
 "harpe": ([(610703, 0, 2.4)], -28, 1),
 "bourse": ([(565699, 0.64, 1.05)], -27, 1),
 "piece": ([(709261, 0.05, 0.9)], -27, 1),
 "volet": ([(444409, 0.03, 0.5)], -27, 1),
 "attaque": ([(483190, 0.4, 1.42)], -25, 1),
 "grogne": ([(829986, 0.04, 0.95)], -27, 1),
}
# D'anciens vrais bruits du jeu, repris plus bas pour ces scènes : nom -> (fichier, baisse en dB)
COPIES = {"loup": ("hurle", -13), "grillons": ("grillons", -11), "hurlement": ("hurlement", -8), "voix": ("voix-casse", -12)}
SERRE = {'feu': 0.42, 'allumette': 0.5, 'flute': 0.6}
def lis(i):
    p = subprocess.run([FF, "-v", "error", "-i", B + "/%s.mp3" % i, "-ac", "1", "-ar", str(F), "-f", "f32le", "-"], capture_output=True); return np.frombuffer(p.stdout, np.float32).astype(np.float64)
def fort(s, w=2205):
    c = np.cumsum(np.concatenate([[0], s * s])); w = min(w, len(s) - 1); return 10 * np.log10(max(1e-12, ((c[w:] - c[:-w]) / w).max()))
def fait(nom):
    M, db, v = L[nom]; B_ = []
    for i, a, b in M:
        s = lis(i)[int(a * F):int(b * F)].copy(); n = int(.004 * F); s[:n] *= np.linspace(0, 1, n); m = min(len(s) // 3, int((.5 if nom in ("feu", "eglise", "flute", "halete", "foule", "grille", "harpe", "seau") else .07) * F)); s[-m:] *= np.linspace(1, 0, m) ** 1.5; B_.append(s)
    s = np.concatenate(B_); s -= s.mean()
    f = np.fft.rfft(s); q = np.fft.rfftfreq(len(s), 1 / F); f *= 1 / (1 + (55 / np.maximum(q, 1)) ** 6); s = np.fft.irfft(f, len(s))   # les grondements du micro
    if nom == "feu": n = int(.4 * F); s[:n] *= np.linspace(0, 1, n)
    if nom in SERRE:   # sons trop inégaux : on remonte ce qui est faible, sans toucher aux pointes
        w = int(.012 * F); e = np.sqrt(np.convolve(s * s, np.ones(w) / w, 'same')) + 1e-9; g = np.minimum((e / e.max()) ** (SERRE[nom] - 1), 12); s = s * np.convolve(g, np.ones(w) / w, 'same')
    if v != 1: s = np.interp(np.arange(0, len(s) - 1, v), np.arange(len(s)), s)
    s *= 10 ** ((db - fort(s)) / 20); k = np.abs(s) > .7; s[k] = np.sign(s[k]) * (.7 + .25 * np.tanh((np.abs(s[k]) - .7) / .25))   # les pointes s'arrondissent, sans claquer
    p = subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(F), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "80k", O + "/v-%s.mp3" % nom], input=s.astype(np.float32).tobytes(), capture_output=True); assert not p.returncode, p.stderr
    return nom, s
if __name__ == "__main__":
    N = [n for n in L if len(sys.argv) < 2 or n in sys.argv[1:]]
    with ThreadPoolExecutor(6) as e: R = list(e.map(fait, N))
    for n, (f, db) in COPIES.items(): subprocess.run([FF, "-v", "error", "-y", "-i", O + "/%s.mp3" % f, "-af", "volume=%ddB" % db, "-ac", "1", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "80k", O + "/v-%s.mp3" % n], check=True)
    W, H, n = 230, 74, 8; im = Image.new("RGB", (W * n, H * ((len(R) + n - 1) // n)), "white"); d = ImageDraw.Draw(im); T = 0
    for q, (nom, s) in enumerate(R):
        x0, y0 = q % n * W, q // n * H; w = W - 10; o = os.path.getsize(O + "/v-%s.mp3" % nom); T += o
        for x in range(w): z = np.abs(s[len(s) * x // w:len(s) * (x + 1) // w + 1]).max() * 26; d.line([x0 + x, y0 + 44 - z, x0 + x, y0 + 44 + z], fill=(30, 60, 140))
        d.text((x0 + 2, y0 + 1), "%s %.2fs %.0fdB" % (nom, len(s) / F, fort(s)), fill="black")
    im.save(os.environ.get("PLANCHE", "planche-sons.png")); print(len(R), "sons", T // 1024, "Ko")
