# Quinze villageois vus de dos, tous différents : la robe des cinq modèles prend deux autres couleurs.
# python 14-villageois.py DOSSIER_VIE   (après 12-chasseur.py, qui fait les cinq modèles)
import sys
import numpy as np
from PIL import Image
V = sys.argv[1] + "/dos-"
# modèle : (teintes de la robe entre, saturation mini, haut de la robe), puis deux couleurs (teinte, saturation x, lumière x)
M = {"fermier": ((85, 175), .15, .4, (4, 1.5, 1.35), (268, 1.25, 1.2)), "boulangere": ((290, 350), .3, .4, (172, 1.1, .95), (44, 1.2, 1.15)), "porteuse": ((205, 232), .5, .38, (350, .85, 1.0), (100, .7, .85)),
     "forgeron": ((225, 260), .08, .34, (18, 2.9, 1.5), (190, 2.6, 1.5)), "enfant": ((15, 40), .7, .42, (205, .7, 1.0), (312, .65, .95))}
for n, (t, smin, haut, *coul) in M.items():
    i = Image.open(V + n + ".png").convert("RGBA"); a = np.asarray(i); h, s, v = np.moveaxis(np.asarray(i.convert("RGB").convert("HSV")).astype(float), 2, 0); h *= 360 / 255; s /= 255
    m = (h >= t[0]) & (h <= t[1]) & (s >= smin) & (np.arange(i.height)[:, None] > haut * i.height)
    if n == "enfant": m &= v > 120
    for k, (teinte, sat, lum) in enumerate(coul, 1):
        x = np.stack([np.full_like(h, teinte * 255 / 360), np.clip(s * sat, 0, 1) * 255, np.clip(v * lum, 0, 255)], 2).astype(np.uint8); r = np.asarray(Image.fromarray(x, "HSV").convert("RGB")); b = a.copy(); b[m, :3] = r[m]
        Image.fromarray(b).quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(V + "%s-%d.png" % (n, k), optimize=True)
