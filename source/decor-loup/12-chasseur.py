# Le chasseur du village, de jour : corps et chapeau découpés dans le même cadre pour se superposer, fusil à part.
# python 12-chasseur.py DOSSIER_PLAT DOSSIER_VIE   (images de source/objets-3d/vie.py). Affiche la ligne TAILLE à recopier dans loup-garou/decor.js, et les proportions du fusil.
import sys
import numpy as np
from PIL import Image, ImageDraw
E, S = sys.argv[1] + "/", sys.argv[2] + "/"
lire = lambda n: Image.open(E + n + ".png").convert("RGBA")
def ecrire(i, n, h): i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS); i.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(S + n + ".png", optimize=True)
# Une vraie morsure : trois coups de dents enlevés sur le bord droit du pion, autour de la ligne y, avec la chair rouge et les coulures.
def mordre(i, y, r):
    A = np.asarray(i)[..., 3]; N = 4; g = i.resize((i.width * N, i.height * N), Image.LANCZOS); al = g.getchannel("A"); d = ImageDraw.Draw(g)
    c = [(int(np.where(A[y + j] > 128)[0].max()) + 1 - e, y + j) for j, e in ((-int(r * 1.25), 0), (0, r * .35), (int(r * 1.25), 0))]; rond = lambda q, x, z, t, col: q.ellipse([(x - t) * N, (z - t) * N, (x + t) * N, (z + t) * N], fill=col)
    for x, z in c: rond(d, x, z, r * 1.6, "#c9182f")
    for k, (x, z) in enumerate(c): l = r * (2.6, 3.6, 2.4)[k]; a = x - r * (1.05, 1.3, .9)[k]; w = r * .22; d.rectangle([(a - w) * N, z * N, (a + w) * N, (z + l) * N], fill="#c9182f"); rond(d, a, z + l, w * 1.35, "#c9182f")
    for x, z in c: rond(d, x, z, r * 1.22, "#7d0c1c")
    m = ImageDraw.Draw(al)
    for x, z in c: rond(m, x, z, r, 0)
    g.putalpha(al); return g.resize(i.size, Image.LANCZOS)
c, k, f = mordre(lire("chasseur"), 690, 24), lire("chapeau"), lire("fusil"); b = Image.alpha_composite(c, k).getbbox(); H, L = b[3] - b[1], b[2] - b[0]
a = np.asarray(c.crop(b))[..., 3]; bas = np.where(a[int(H * .95)] > 128)[0]
ecrire(c.crop(b), "chasseur", 440); ecrire(k.crop(b), "chasseur-chapeau", 440); g = f.crop(f.getbbox()); ecrire(g, "fusil", 110)
v = Image.new("RGBA", (L, H), (38, 54, 92, 255)); v.putalpha(Image.alpha_composite(c, k).crop(b).getchannel("A")); v.resize((round(L * 110 / H), 110), Image.LANCZOS).save(S + "voile-chasseur.png", optimize=True)
print("chasseur: [%.3f, %.3f]" % (L / H, (bas.min() + bas.max()) / 2 / L), "fusil", g.size, "chasseur", (L, H))
# Affalé contre le puits, face à nous : le corps, et trois planches de 5 colonnes (fusil, tête, chapeau) dans le même cadre. Affiche FACE, à recopier dans decor.js : places en % du corps, et le bout du canon.
R = .72; corps = mordre(lire("facecorps"), 705, 30); t = Image.alpha_composite(Image.alpha_composite(corps, lire("tete12")), lire("coiffe12")); b = t.getbbox(); W, HB = b[2] - b[0], b[3] - b[1]; ecrire(corps.crop(b), "chasseur-face", round(HB * R)); FACE = []
def planche(nom, n, sortie):
    G = [lire(nom + str(i)) for i in range(n)]; q = [i.getbbox() for i in G]; q = (min(i[0] for i in q) - 2, min(i[1] for i in q) - 2, max(i[2] for i in q) + 2, max(i[3] for i in q) + 2); l, h = round((q[2] - q[0]) * R), round((q[3] - q[1]) * R); m = Image.new("RGBA", (l * 5, h * -(-n // 5)))
    for i, x in enumerate(G): m.paste(x.crop(q).resize((l, h), Image.LANCZOS), (i % 5 * l, i // 5 * h))
    m.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(S + sortie + ".png", optimize=True); FACE.append("%s: [%.1f, %.1f, %.1f, %.1f]" % (nom, 100 * (q[0] - b[0]) / W, 100 * (q[1] - b[1]) / HB, 100 * (q[2] - q[0]) / W, 100 * (q[3] - q[1]) / HB)); return q
planche("tete", 30, "face-tete"); planche("coiffe", 25, "face-chapeau"); q = planche("fusil", 30, "face-fusil"); B = []
for i in range(25):
    a = np.radians(-60 + 5 * i); p = np.array([1.68 * np.sin(a), .4 - 1.68 * np.cos(a) + 9.4, 1.33 - 3.1]); f = np.array([0, 9.4, -1.9]); f /= np.linalg.norm(f); z = p @ f; e = 9.5 / 2.66 * corps.width
    B.append([round(100 * (corps.width / 2 + p[0] / z * e - q[0]) / (q[2] - q[0])), round(100 * (corps.height / 2 - p @ np.array([0, -f[2], f[1]]) / z * e - q[1]) / (q[3] - q[1]))])
v = Image.new("RGBA", (W, HB), (38, 54, 92, 255)); v.putalpha(corps.crop(b).getchannel("A")); v.resize((round(W * 110 / HB), 110), Image.LANCZOS).save(S + "voile-chasseur-face.png", optimize=True)
print('"chasseur-face": [%.3f, %.3f]' % (W / HB, (corps.width / 2 - b[0]) / W)); print("FACE = { " + ", ".join(FACE) + ", bout: " + str(B) + " };")# Les villageois vus de dos, en grand pour rester nets au premier plan.
for n in ("fermier", "boulangere", "forgeron", "porteuse", "enfant"):
    i = lire("dos-" + n); i = i.crop(i.getbbox()); a = np.asarray(i)[..., 3]; s = np.where(a[int(i.height * .95)] > 128)[0]; ecrire(i, "dos-" + n, 700); print('"dos-%s": [%.3f, %.3f],' % (n, i.width / i.height, (s.min() + s.max()) / 2 / i.width), end=" ")
    v = Image.new("RGBA", i.size, (38, 54, 92, 255)); v.putalpha(i.getchannel("A")); v.resize((round(i.width * 110 / i.height), 110), Image.LANCZOS).save(S + "voile-dos-" + n + ".png", optimize=True)
