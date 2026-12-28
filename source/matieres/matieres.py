# Les textures de l'interface (commun/matieres/) : marbre, noyer, laiton, or, poudre d'or et reflets de verre. Elles se répètent sans raccord.
#   python matieres.py ../../commun/matieres     (demande numpy, scipy et Pillow)
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
D, N = sys.argv[1], 640
def bruit(g, pente=1.8, sx=1, sy=1, bas=0):   # bruit périodique ; sx et sy grands : motif étiré
    r = np.random.default_rng(g); f = np.fft.fftfreq(N) * N; X, Y = np.meshgrid(f * sx, f * sy); k = np.hypot(X, Y); k[0, 0] = 1
    a = k ** -pente; a[k < bas] = 0; a[0, 0] = 0; n = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * a).real; return n / n.std()
I, J = np.mgrid[0:N, 0:N].astype(float)
def tordre(n, dx, dy): return map_coordinates(n, [I + dy, J + dx], order=1, mode="grid-wrap")
def melange(t, *pts):   # dégradé de couleurs
    p = [a for a, _ in pts]; c = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for _, h in pts], float); return np.stack([np.interp(t, p, c[:, i]) for i in range(3)], -1)
def jpg(a, nom, q=82): Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(f"{D}/{nom}.jpg", quality=q, progressive=True)
def png(c, a, nom, n=64): Image.fromarray(np.dstack([np.broadcast_to(c, (N, N, 3)), a * 255]).clip(0, 255).astype("uint8"), "RGBA").quantize(n, method=Image.Quantize.FASTOCTREE).save(f"{D}/{nom}.png")
# Marbre blanc : nuages gris, grandes veines fines, quelques fils d'or
base = bruit(1, 2.0); v = tordre(bruit(2, 2.3), bruit(3, 2.2) * 26, bruit(4, 2.2) * 26); fin = tordre(bruit(5, 1.9), bruit(3, 2.2) * 14, base * 14)
veine = np.exp(-np.abs(v) * 26) * (.45 + .55 * (bruit(6, 2.2) > -.2)) + .45 * np.exp(-np.abs(fin - .5) * 22) * np.clip(base + .6, 0, 1)
m = melange(np.clip(base * .16 + .5, 0, 1), (0, "#d5d1cb"), (.5, "#ebe7e0"), (1, "#f8f5ef")); m -= gaussian_filter(veine, .7, mode="wrap")[..., None] * np.array([112, 112, 108])
o = np.exp(-np.abs(tordre(bruit(9, 2.4), bruit(3, 2.2) * 30, base * 30) - .9) * 60)[..., None] * np.clip(bruit(8, 2.2), 0, 1)[..., None]; jpg(m * (1 - .75 * o) + .75 * o * np.array([176, 128, 58]), "marbre")
# Noyer : cernes étirés, fibres, pores
t = J / N * 11 + bruit(11, 2.6, 1, 5) * 1.1 + bruit(12, 2.4, 1, 4) * .3; c = .5 + .5 * np.sin(2 * np.pi * (t - np.round(J / N * 0)))
fib = gaussian_filter(bruit(13, .5, 1, 30), (6, .5), mode="wrap"); fib /= fib.std(); pore = (gaussian_filter(np.random.default_rng(14).standard_normal((N, N)), (7, .55), mode="wrap")); pore = np.clip(pore / pore.std() - 1.7, 0, 1)
w = melange(np.clip(.24 + .3 * c ** 1.6 * (.6 + .4 * np.sin(2 * np.pi * J / N * 2 + 1)) + fib * .1 + bruit(15, 2.2) * .07, 0, 1), (0, "#26140b"), (.35, "#472817"), (.7, "#6d4227"), (1, "#8f5d38")); jpg(w * (1 - .45 * pore[..., None]), "noyer", 80)
# Laiton et or brossés
for nom, g, l in (("laiton", 21, ((0, "#6b4a1c"), (.4, "#a67a38"), (.7, "#cda258"), (1, "#edd08f"))), ("or", 22, ((0, "#8a5a18"), (.4, "#cf9a3f"), (.7, "#eec671"), (1, "#fff0bf")))):
    b = gaussian_filter(np.random.default_rng(g).standard_normal((N, N)), (.5, 38), mode="wrap"); b /= b.std(); jpg(melange(np.clip(.55 + .1 * b + .1 * bruit(g + 5, 2.2), 0, 1), *l), nom, 78)
# Poudre d'or semée en nuages (maki-e), fond transparent
r = np.random.default_rng(31); nuage = 1 / (1 + np.exp(-(tordre(bruit(32, 2.3), bruit(33, 2.2) * 30, bruit(34, 2.2) * 30) - .75) * 4)); g = r.random((N, N)); s = (g < nuage * .16).astype(float) * r.uniform(.35, 1, (N, N))
gros = np.zeros((N, N)); q = (r.random((N, N)) < nuage * .006); gros[q] = 1; gros = np.clip(gaussian_filter(gros, .9, mode="wrap") * 5, 0, 1); png(melange(r.random((N, N)), (0, "#a8712a"), (.6, "#e2b45c"), (1, "#fff0bd")), np.clip(gaussian_filter(s, .45, mode="wrap") * 1.5 + gros, 0, 1) * .9, "poudre", 48)
# Reflets de lumière à travers le verre, fond transparent
def lisse(g): return bruit(g, 4.2, bas=4)
a = tordre(lisse(41), lisse(42) * 16, lisse(43) * 16); b = tordre(lisse(44), lisse(43) * 16, lisse(42) * 16)
k = np.exp(-(a * 5) ** 2 * (.6 + .4 * lisse(45) ** 2)) * .6 + np.exp(-(b * 6) ** 2) * .5; png(np.array([255, 255, 255]), np.clip(gaussian_filter(k, 2, mode="wrap"), 0, 1) ** 1.5 * .75, "reflets", 40)
