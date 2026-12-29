# Ceux qui sortent la nuit quand la narratrice les appelle : même traitement que 6-vie.py, un peu plus de couleur pour les reconnaître dans la pénombre.
# python 7-appels.py DOSSIER_PLAT DOSSIER_VIE nom…   (images de source/objets-3d/vie.py). Affiche la table TAILLE à recopier dans loup-garou/decor.js.
import json, sys
import numpy as np
from PIL import Image
E, S = sys.argv[1] + "/", sys.argv[2] + "/"; T = {}; VOILE = (38, 54, 92); GARDE = {"sorciere": .72}      # part de la vraie couleur
def ecrire(a, f, h, n):
    i = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    i.quantize(n, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(S + f + ".png", optimize=True)
for n in sys.argv[3:]:
    r = np.asarray(Image.open(E + n + ".png").convert("RGBA")).astype(np.float32) / 255; ys, xs = np.where(r[..., 3] > .05); r = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    c, a = r[..., :3], r[..., 3:]; H, L = a.shape[:2]; bas = np.where(a[int(H * .95), :, 0] > .5)[0]; T[n] = [round(L / H, 3), round(float(bas.min() + bas.max()) / 2 / L, 3)]
    l = c.mean(2, keepdims=True); k = GARDE.get(n, .5)
    ecrire(np.concatenate([(c * k + l * (1 - k)) * np.array([.50, .52, .68]) + np.array([.03, .04, .09]), a], 2), n, 360, 255)
    v = Image.new("RGBA", (L, H), VOILE + (255,)); v.putalpha(Image.fromarray((a[..., 0] * 255).astype(np.uint8))); v = v.resize((round(L * 110 / H), 110), Image.LANCZOS); v.save(S + "voile-" + n + ".png", optimize=True)
# Les deux fioles, dessinées à plat : verre, liquide en deux tons, bouchon
def fiole(f, clair, fonce):
    open(S + f + ".svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80"><path d="M23 14h14v18c12 4 19 13 19 24 0 13-11 22-26 22S4 69 4 56c0-11 7-20 19-24z" fill="#cfe0ff" fill-opacity=".55"/><path d="M8 50h44c2 16-8 25-22 25S6 66 8 50z" fill="%s"/><path d="M34 50h18c2 16-8 25-22 25 8-5 6-15 4-25z" fill="%s"/><circle cx="20" cy="60" r="3.500" fill="#fff" fill-opacity=".7"/><circle cx="29" cy="66" r="2.200" fill="#fff" fill-opacity=".6"/><path d="M20 12h20v6H20z" fill="#cfe0ff"/><path d="M23 2h14v11H23z" fill="#a8703f"/><path d="M31 2h6v11h-6z" fill="#7d4e2a"/></svg>' % (clair, fonce))
fiole("fiole-vie", "#5dea8c", "#2fb565"); fiole("fiole-mort", "#ff5470", "#c4223f"); print(json.dumps(T))