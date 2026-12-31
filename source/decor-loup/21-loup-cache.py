# Le loup blanc déguisé en loup de la meute : python 21-loup-cache.py DOSSIER_VIE
# Mêmes têtes que loup-blanc-tete.png, pelage blanc repeint en bleu et yeux bleus en orange -> loup-cache-tete.png (mêmes cases, même taille). Le corps et la queue sont ceux de la meute.
import os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]
for n in ("-tete",):
    m = np.array(Image.open(os.path.join(D, "loup-blanc%s.png" % n)).convert("RGBA")).astype(float); c = m[..., :3]; g = c.mean(-1); s = c.max(-1) - c.min(-1)
    bleu = np.stack([np.interp(g, (0, 60, 120, 190, 215, 235, 255), v) for v in ((10, 26, 36, 50, 74, 88, 112), (6, 30, 44, 62, 86, 99, 122), (16, 56, 80, 110, 142, 158, 190))], -1)
    k = np.clip((g - 95) / 45, 0, 1)[..., None]; o = c * (1 - k) + bleu * k
    oeil = np.clip((s - 78) / 30, 0, 1) * (c[..., 2] > c[..., 0]) * (g > 85); o = o * (1 - oeil[..., None]) + np.array([255, 176, 64]) * oeil[..., None]
    f = os.path.join(D, "loup-cache%s.png" % n); Image.fromarray(np.dstack([o, m[..., 3]]).round().astype("u1"), "RGBA").quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f, optimize=True); print(f, os.path.getsize(f))
