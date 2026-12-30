# La fumée noire du loup noir : quatre volutes diffuses côte à côte, sans contour ni couleur, un peu plus grises au bord pour se voir dans la nuit.
#   python 18-fumee.py   -> loup-garou/decor/vie/fumee-noire.png
from pathlib import Path
import numpy as np
from PIL import Image
N = 224; VERS = Path(__file__).resolve().parents[2] / "loup-garou" / "decor" / "vie" / "fumee-noire.png"
def bruit(pas, graine):
    g = np.random.default_rng(graine).random((pas + 1, pas + 1)).astype("float32")
    return np.asarray(Image.fromarray(g).resize((N, N), Image.BICUBIC))
def nuage(k): return sum(bruit(p, 100 * k + p) * f for p, f in ((3, .5), (6, .27), (12, .15), (24, .08)))
y, x = np.mgrid[-1:1:N * 1j, -1:1:N * 1j]; T = Image.new("RGBA", (N * 4, N))
for k in range(4):
    a, b = nuage(k + 1) - .5, nuage(k + 11) - .5
    d = np.sqrt((x + a * .9) ** 2 + (y + b * .9) ** 2); f = np.clip(1 - d / .82, 0, 1)
    f = f * f * (3 - 2 * f) * np.clip(.8 + a * 1.1, .3, 1) * np.clip((1 - np.sqrt(x * x + y * y)) / .25, 0, 1)
    g = np.clip(.24 - f * .2 + b * .12 - y * .05, .03, .3)
    i = np.dstack([g * 255, g * 250, g * 262, np.clip(f * .85, 0, .8) * 255]).clip(0, 255).astype("uint8")
    T.paste(Image.fromarray(i, "RGBA"), (N * k, 0))
T.save(VERS, optimize=True)
