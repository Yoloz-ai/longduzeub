# Le loup que l'épée du chevalier a rouillé : python 25-rouille.py DOSSIER_VIE
# Repeint la meute en fer brun, avec des taches orangées et un reste de bleu : meute*.png -> meute-rouille*.png (mêmes cases ; le corps et la queue à la même taille que la tête).
import os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; rng = np.random.default_rng(9)
def bruit(h, w, k): return np.asarray(Image.fromarray((rng.random((h // k + 3, w // k + 3)) * 255).astype("uint8")).resize((w, h), Image.BICUBIC)) / 255
# le nom, la taille gardée, la finesse des taches
for n, e, z in (("meute", 1, 1), ("meute-queue", .5, .66), ("meute-tete", .5, .86)):
    i = Image.open(os.path.join(D, n + ".png")).convert("RGBA"); i = i.resize((round(i.width * e), round(i.height * e)), Image.LANCZOS)
    a = np.asarray(i).astype(float); g = a[..., :3].mean(2, keepdims=True) / 255; k = lambda x: max(2, round(x * z))
    b = (bruit(i.height, i.width, k(46)) * .5 + bruit(i.height, i.width, k(18)) * .3 + bruit(i.height, i.width, k(6)) * .2)[..., None]
    t = np.clip((b - .40) / .22, 0, 1); r = (np.array([134, 74, 50.]) * (1 - t) + np.array([184, 104, 60.]) * t) * (.5 + g * .85); m = np.where(b < .34, .72, .96)
    a[..., :3] = np.clip(a[..., :3] * (1 - m) + r * m, 0, 255); Image.fromarray(a.astype("uint8")).save(os.path.join(D, n.replace("meute", "meute-rouille") + ".png"), optimize=True)
