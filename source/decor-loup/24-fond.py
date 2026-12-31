# Ce qui cache les gens du fond (maisons, arbre, puits) et les villageois en couleurs de nuit : python 24-fond.py [apercu.png]
# masque-tv.png et masque-tel.png : transparents là où une maison, l'arbre ou le puits est devant. decor.js les pose sur ce qui marche dans le fond.
# Les formes sont en % de l'image du décor, comme dans decor.js. Si le décor change, les redessiner ici.
import os, sys
from PIL import Image, ImageDraw
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "loup-garou", "decor"); V = os.path.join(R, "vie")
FORMES = {
    "tv": (1600, 900, "nuit-large.jpg", [
        [[-1, 27], [11, 34], [24, 34.5], [26.6, 43], [30.6, 41.8], [34.8, 63.6], [32.5, 62.8], [32.1, 77.2], [22, 80.5], [26, 85.5], [8, 91], [-1, 86]],                                              # maisons de gauche et arbre
        [[63.1, 54.6], [70.5, 56.4], [73.4, 63.9], [72.6, 64.8], [61, 64.8], [60, 63.8]], [[61.6, 62], [62.7, 62], [62.7, 75], [61.6, 75]], [[65, 60], [66.7, 62], [66.7, 75.5], [65, 75.5]], [[70.4, 63], [71.5, 63], [71.5, 75], [70.4, 75]],
        [[60.1, 74.2], [62, 72.9], [71, 72.7], [72.8, 74], [72.7, 83], [69.5, 84.6], [64, 84.8], [60.4, 82.8]],                                                                                  # le puits : toit, poteaux, margelle
        [[77, 35.4], [85.4, 37.6], [89, 18], [101, 23], [101, 92], [85.6, 86], [84, 80.6], [74.8, 78.4], [72.6, 78], [72.6, 73], [73.6, 70], [74.6, 69.6], [74, 60], [72, 59.6]]]),              # maisons de droite
    "tel": (832, 1766, "nuit.jpg", [
        [[-1, 25], [5.5, 29], [14.5, 35.4], [25, 34], [32.7, 62.8], [31, 64.7], [26.4, 64], [23.2, 70.5], [21.7, 82.2], [-1, 90]],
        [[50.9, 76], [63.4, 79.3], [62.9, 80.1], [38, 80.1], [37.8, 79.4]], [[40.8, 79.8], [42.6, 79.8], [42.5, 84.2], [40.9, 84.2]], [[58.6, 79.8], [60.6, 79.8], [61, 83.8], [59.3, 83.8]],
        [[37.6, 84.2], [40, 83.2], [45, 82.3], [56, 82.2], [62, 83.2], [64.6, 84.4], [65, 88.4], [60, 90], [50, 90.6], [42, 90.4], [37.6, 88.4]],
        [[80.6, 32.4], [91.4, 33.4], [101, 28], [101, 90], [84.8, 84.6], [79.8, 84], [79.8, 82.6], [83, 82], [80.2, 71], [79.6, 66.4], [75.4, 66.4], [74.6, 64.6], [72.6, 63.4], [74, 62.4]]]),
}
vues = []
for nom, (l, h, fond, formes) in FORMES.items():
    m = Image.new("L", (l * 2, h * 2), 255); d = ImageDraw.Draw(m)
    for f in formes: d.polygon([(x * l / 50, y * h / 50) for x, y in f], fill=0)
    m = m.resize((l, h), Image.LANCZOS); i = Image.new("LA", (l, h), 0); i.putalpha(m); i.save(os.path.join(V, "masque-%s.png" % nom), optimize=True)
    b = Image.open(os.path.join(R, fond)).convert("RGB").resize((l, h)); vues.append(Image.composite(b, Image.blend(b, Image.new("RGB", (l, h), (0, 255, 140)), .55), m))
# Le puits seul (et le hibou sur son toit), pour qui en fait le tour de tout près au téléphone.
l, h, fond, formes = FORMES["tel"]; m = Image.new("L", (l * 2, h * 2), 255); d = ImageDraw.Draw(m)
for f in formes[1:5]: d.polygon([(x * l / 50, y * h / 50) for x, y in f], fill=0)
d.ellipse([49.2 * l / 50, 74.2 * h / 50, 52.8 * l / 50, 76.9 * h / 50], fill=0); m = m.resize((l, h), Image.LANCZOS); i = Image.new("LA", (l, h), 0); i.putalpha(m); i.save(os.path.join(V, "masque-puits-tel.png"), optimize=True)
# La nuit teinte les villageois : bleu violet, moins de lumière (mais pas trop : trop sombres, ils avaient l'air de loups noirs), un bord de lune à droite ne se voit pas à cette taille.
for n in ("fermier", "boulangere", "porteuse"):
    a = np.asarray(Image.open(os.path.join(V, n + ".png")).convert("RGBA")).astype(float); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = (a[..., :3] * .62 + g * .38) * (.68, .61, .76) + (10, 8, 24)
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(V, "nuit-%s.png" % n), optimize=True)
if len(sys.argv) > 1:
    H = 1000; vues = [x.resize((int(x.width * H / x.height), H)) for x in vues]; P = Image.new("RGB", (sum(x.width for x in vues), H)); x0 = 0
    for x in vues: P.paste(x, (x0, 0)); x0 += x.width
    P.save(sys.argv[1])
