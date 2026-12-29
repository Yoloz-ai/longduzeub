# Le garde, sa lanterne, Cupidon (15 images, 3 rangs) et ses acrobaties (culbute : 20 images, 4 rangs), en 5 colonnes, à la lumière de la nuit. python 16-nuit.py DOSSIER_PLAT DOSSIER_VIE   (images de source/objets-3d/nuit.py)
# Affiche la table ACTEURS à recopier dans loup-garou/decor.js. r : largeur / hauteur d'une case ; x, y : la place du pied ; t : le haut de la tête ; mains : où pend la lanterne, en % de la case.
import sys
from math import cos, sin, radians
import numpy as np
from PIL import Image
E, S = sys.argv[1] + "/", sys.argv[2] + "/"
lire = lambda n: Image.open(E + n + ".png").convert("RGBA")
def nuit(i, ton, garde):
    a = np.asarray(i).astype(np.float32) / 255; c, al = a[..., :3], a[..., 3:]; l = c.mean(2, keepdims=True); c = (c * garde + l * (1 - garde)) * np.array(ton) + np.array([.03, .035, .07])
    return Image.fromarray((np.clip(np.concatenate([c, al], 2), 0, 1) * 255).astype(np.uint8))
serre = lambda i: i.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
def projeter(x, y, z, W, H):    # la caméra de vie.py
    dy, dz = 9.4, -1.9; n = (dy * dy + dz * dz) ** .5; f = (dy / n, dz / n); q = (y + 9.4, z - 3.1); p = q[0] * f[0] + q[1] * f[1]; v = -q[0] * f[1] + q[1] * f[0]; k = 9.5 / 2.66 * W / p; return W / 2 + x * k, H / 2 - v * k
for nom, ton, garde, debout, nb in (("garde", (.86, .84, .86), .95, 6, 15), ("cupidon", (.86, .84, .86), .95, 2, 15), ("culbute", (.86, .84, .86), .95, 8, 20)):
    G = [lire(x) for x in ([nom + str(i) for i in range(10 if nom == "culbute" else 15)] + (["cochon0", "cochon1", "cochon2", "cochon3", "grimpe0", "grimpe1", "tir0", "tir1", "tir2", "tir3"] if nom == "culbute" else []))]; W, H = G[0].size; q = [i.getbbox() for i in G]; q = (min(i[0] for i in q) - 2, max(0, min(i[1] for i in q) - 2), max(i[2] for i in q) + 2, max(i[3] for i in q) + 2); l, h = q[2] - q[0], q[3] - q[1]; m = Image.new("RGBA", (l * 5, h * (nb // 5)))
    for i, x in enumerate(G): m.paste(nuit(x.crop(q), ton, garde), (i % 5 * l, i // 5 * h))
    m = m.resize((round(m.width * .8), round(m.height * .8)), Image.LANCZOS); serre(m).save(S + nom + ".png", optimize=True); b = G[debout].getbbox(); s = "%s: { r: %.3f, x: %.3f, y: %.3f, t: %.3f" % (nom, l / h, (W / 2 - q[0]) / l, (b[3] - H * .012 - q[1]) / h, (b[1] - q[1]) / h)
    if nom == "cupidon": taille = b[3] - b[1] - H * .012
    if nom == "culbute": s = "culbute: { r: %.3f, x: %.3f, y: %.3f, t: %.3f, rangs: 4" % (l / h, (W / 2 - q[0]) / l, (b[3] - H * .012 - q[1]) / h, (b[3] - H * .012 - q[1] - taille) / h)    # t : pour garder la taille de Cupidon debout
    if nom == "garde":
        M = []
        for i in range(15):
            x, y, z = (-.6, -.3, 1.72) if i == 13 else (-.5, -.12, .62) if i == 14 else (-.62, -.42, 1.12); a = radians(-90 + 15 * i if i < 13 else 0); X, Y = projeter(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z, W, H); M.append("[%.1f, %.1f]" % (100 * (X - q[0]) / l, 100 * (Y - q[1]) / h))
        s += ", mains: [" + ", ".join(M) + "]"
    print(s + " },")
x = lire("lanterne"); x = x.crop(x.getbbox()); x.save(S + "lanterne.png", optimize=True); a = np.asarray(x).astype(np.float32); v = (a[..., :1] > 235) & (a[..., 2:3] < 200); a[..., :3] = np.where(v, [52, 44, 62], a[..., :3] * [.55, .55, .7]); Image.fromarray(a.astype(np.uint8)).save(S + "lanterne-eteinte.png", optimize=True)
x = lire("fleche"); x = x.crop(x.getbbox()); x.save(S + "fleche.png", optimize=True); print("lanterne", round(x.width / x.height, 2))
open(S + "coeur.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 36"><path d="M20 35C6 25 1 17 1 10 1 4 6 1 10 1c5 0 8 3 10 7 2-4 5-7 10-7 4 0 9 3 9 9 0 7-5 15-19 25z" fill="#ff5c93"/><path d="M9 6c-3 1-4 4-3 7" stroke="#ffc2d8" stroke-width="3" stroke-linecap="round" fill="none"/></svg>')
open(S + "etoile.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 1l6 12 13 2-9 9 2 14-12-6-12 6 2-14-9-9 13-2z" fill="#ffd34a"/></svg>')
open(S + "plume.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 20"><path d="M2 12C14 0 36 0 48 8 38 18 16 20 2 12z" fill="#fff2ea"/><path d="M1 12c14-2 28-3 40-3" stroke="#e6b9c2" stroke-width="1.6" fill="none"/></svg>')
