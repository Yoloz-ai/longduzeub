# La meute : le corps, une planche de queues (5) et une de têtes (25), toutes dans le même cadre, plus le voile du corps.
# python 15-meute.py DOSSIER_PLAT DOSSIER_VIE [noir|colere]   (images de source/objets-3d/meute.py ; « noir » : celles calculées avec COULEUR=noir, 30 têtes, sans transformation). Le hurleur garde le cadre qu'il avait avec son col : ses têtes et sa queue restent à leur place. Affiche les lignes TAILLE et LOUP à recopier dans loup-garou/decor.js.
import sys, os
import numpy as np
from PIL import Image
E, S = sys.argv[1] + "/meute-", sys.argv[2] + "/"; NOM = {"noir": "loup-noir", "colere": "loup-colere", "grand": "loup-grand", "devin": "loup-devin", "hurleur": "loup-hurleur", "blanc": "loup-blanc"}[sys.argv[3]] if len(sys.argv) > 3 else "meute"
lire = lambda n: Image.open(E + n + ".png").convert("RGBA")
serre = lambda i: i.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
c = lire("corps"); T = [lire("tete%d" % i) for i in range({"noir": 30, "colere": 41, "grand": 45, "devin": 34, "hurleur": 41, "blanc": 38}[sys.argv[3]] if len(sys.argv) > 3 else 25)]; Q = [lire("queue%d" % i) for i in range(5)]; b = {"loup-hurleur": (172, 356, 468, 699)}.get(NOM) or c.getbbox(); L, H = b[2] - b[0], b[3] - b[1]; R = 1.0; F = []
serre(c.crop(b)).save(S + NOM + ".png", optimize=True); v = Image.new("RGBA", (L, H), (58, 8, 22, 255)); v.putalpha(c.crop(b).getchannel("A")); v.resize((L // 3, H // 3), Image.LANCZOS).save(S + "voile-" + NOM + ".png", optimize=True)
for nom, G in (("tete", T), ("queue", Q)):
    q = [i.getbbox() for i in G]; q = (min(i[0] for i in q) - 2, max(0, min(i[1] for i in q) - 2), max(i[2] for i in q) + 2, max(i[3] for i in q) + 2); l, h = q[2] - q[0], q[3] - q[1]; z = .6 if NOM not in ("meute", "loup-noir") else 1; a, e = round(l * z), round(h * z); m = Image.new("RGBA", (a * 5, e * -(-len(G) // 5)))   # la colère a 41 têtes : réduites, pour rester sous 4096 pixels (vieilles TV)
    for i, x in enumerate(G): m.paste(x.crop(q) if z == 1 else x.crop(q).resize((a, e), Image.LANCZOS), (i % 5 * a, i // 5 * e))
    serre(m).save(S + NOM + "-" + nom + ".png", optimize=True); F.append("%s: [%.1f, %.1f, %.1f, %.1f]" % (nom, 100 * (q[0] - b[0]) / L, 100 * (q[1] - b[1]) / H, 100 * l / L, 100 * h / H))
if NOM == "loup-colere": x = lire("capuche"); x = x.crop(x.getbbox()); x.thumbnail((240, 240), Image.LANCZOS); serre(x).save(S + "capuche.png", optimize=True); print("capuche", x.size)
if NOM == "loup-grand": x = lire("bonnet"); q = x.getbbox(); x = x.crop(q); print("bonnet: %.1f %% du corps" % (100 * x.width / L), x.size); x.thumbnail((200, 200), Image.LANCZOS); serre(x).save(S + "bonnet.png", optimize=True)
if NOM != "meute": print("%s: [%.3f, .5]" % (NOM, L / H), ", ".join(F)); sys.exit()
# la transformation : une ombre noire, seuls les yeux s'allument
G = []
for i in range(15):
    a = np.asarray(lire("mue%d" % i)).astype(np.float32) / 255; r = a[..., :3]; l = r.mean(2, keepdims=True); vif = (r[..., :1] > .9) & (r[..., 2:] < .35)
    G.append(Image.fromarray((np.clip(np.concatenate([np.where(vif, r, np.array([.045, .025, .08]) + l * np.array([.13, .09, .2])), a[..., 3:]], 2), 0, 1) * 255).astype(np.uint8)))
q = [i.getbbox() for i in G]; q = (min(i[0] for i in q) - 2, max(0, min(i[1] for i in q) - 2), max(i[2] for i in q) + 2, max(i[3] for i in q) + 2); l, h = q[2] - q[0], q[3] - q[1]; m = Image.new("RGBA", (l * 5, h * 3))
for i, x in enumerate(G): m.paste(x.crop(q), (i % 5 * l, i // 5 * h))
serre(m).save(S + "meute-mue.png", optimize=True); F.append("mue: [%.1f, %.1f, %.1f, %.1f]" % (100 * (q[0] - b[0]) / L, 100 * (q[1] - b[1]) / H, 100 * l / L, 100 * h / H))
print("meute: [%.3f, .5]" % (L / H), "var LOUP = { " + ", ".join(F) + " };")
