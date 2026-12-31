# Range les personnages de rodeurs.py en planches de 5 colonnes, à la lumière de la nuit : python 23-rodeurs.py DOSSIER_PLAT DOSSIER_VIE nom combien debout [noir]   (debout : la case où il se tient droit, de face ; noir : pelage presque noir, comme le chat et le hibou du décor).
# Affiche la ligne à recopier dans ACTEURS (loup-garou/decor.js). r : largeur / hauteur d'une case ; x, y : la place du pied ; t : le haut de la tête. Objets seuls : python 23-rodeurs.py DOSSIER_PLAT DOSSIER_VIE objet nom hauteur
import sys
import numpy as np
from PIL import Image
E, S = sys.argv[1] + "/", sys.argv[2] + "/"
lire = lambda n: Image.open(E + n + ".png").convert("RGBA")
serre = lambda i: i.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
def nuit(i, ton=(.9, .87, .9), garde=.96):
    a = np.asarray(i).astype(np.float32) / 255; c, al = a[..., :3], a[..., 3:]; l = c.mean(2, keepdims=True); c = (c * garde + l * (1 - garde)) * np.array(ton) + np.array([.03, .035, .07])
    return Image.fromarray((np.clip(np.concatenate([c, al], 2), 0, 1) * 255).astype(np.uint8))
if sys.argv[3] == "objet":
    x = lire(sys.argv[4]); x = nuit(x.crop(x.getbbox())); h = int(sys.argv[5]); x = x.resize((round(x.width * h / x.height), h), Image.LANCZOS); serre(x).save(S + sys.argv[4] + ".png", optimize=True); print(sys.argv[4], "largeur / hauteur %.3f" % (x.width / x.height)); sys.exit()
nom, nb, debout = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); G = [lire(nom + '_' + str(i)) for i in range(nb)]; W, H = G[0].size; q = [i.getbbox() for i in G]
q = (max(0, min(i[0] for i in q) - 2), max(0, min(i[1] for i in q) - 2), min(W, max(i[2] for i in q) + 2), min(H, max(i[3] for i in q) + 2)); l, h = q[2] - q[0], q[3] - q[1]; r = -(-nb // 5); m = Image.new("RGBA", (l * 5, h * r))
for i, x in enumerate(G): m.paste(nuit(x.crop(q)), (i % 5 * l, i // 5 * h))
if len(sys.argv) > 6:
    a = np.asarray(m).astype(np.float32); v = a[..., :3].max(2, keepdims=True) / 255; a[..., :3] *= .34 + .66 * np.clip((v - .56) / .16, 0, 1); m = Image.fromarray(a.astype(np.uint8))
z = min(.8, 3800 / m.width, 3800 / m.height); m = m.resize((round(l * z) * 5, round(h * z) * r), Image.LANCZOS); serre(m).save(S + nom + ".png", optimize=True); b = G[debout].getbbox()
print("%s: { r: %.3f, x: %.3f, y: %.3f, t: %.3f, rangs: %d }," % (nom, l / h, (W / 2 - q[0]) / l, (b[3] - H * .012 - q[1]) / h, (b[1] - q[1]) / h, r), m.size)
