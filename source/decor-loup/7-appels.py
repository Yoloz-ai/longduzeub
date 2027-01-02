# Ceux qui sortent la nuit quand la narratrice les appelle : même traitement que 6-vie.py, un peu plus de couleur pour les reconnaître dans la pénombre.
# python 7-appels.py DOSSIER_PLAT DOSSIER_VIE nom…   (images de source/objets-3d/vie.py). Affiche la table TAILLE à recopier dans loup-garou/decor.js.
import json, sys
import numpy as np
from PIL import Image
E, S = sys.argv[1] + "/", sys.argv[2] + "/"; T = {}; VOILE = (38, 54, 92); GARDE = {"sorciere": .72, "voyante": .8}      # part de la vraie couleur
TON = {"voyante": [.74, .72, .92], "sorciere": [.64, .66, .8]}      # sa boule l'éclaire : plus claire que les autres
def ecrire(a, f, h, n):
    i = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    i.quantize(n, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(S + f + ".png", optimize=True)
for f in sys.argv[3:]:
    n = f.split("-")[0]      # « sorciere-visage » : la même, redessinée (source/objets-3d/visages.py)
    r = np.asarray(Image.open(E + f + ".png").convert("RGBA")).astype(np.float32) / 255; ys, xs = np.where(r[..., 3] > .05); r = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    c, a = r[..., :3], r[..., 3:]; H, L = a.shape[:2]; bas = np.where(a[int(H * .95), :, 0] > .5)[0]; T[f] = [round(L / H, 3), round(float(bas.min() + bas.max()) / 2 / L, 3)]
    l = c.mean(2, keepdims=True); k = GARDE.get(n, .5)
    ecrire(np.concatenate([(c * k + l * (1 - k)) * np.array(TON.get(n, [.50, .52, .68])) + np.array([.03, .04, .09]), a], 2), f, 360, 255)
    v = Image.new("RGBA", (L, H), VOILE + (255,)); v.putalpha(Image.fromarray((a[..., 0] * 255).astype(np.uint8))); v = v.resize((round(L * 110 / H), 110), Image.LANCZOS); v.save(S + "voile-" + f + ".png", optimize=True)
# Les deux fioles, dessinées à plat : verre, liquide en deux tons, bouchon
def fiole(f, clair, fonce):
    open(S + f + ".svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80"><path d="M23 14h14v18c12 4 19 13 19 24 0 13-11 22-26 22S4 69 4 56c0-11 7-20 19-24z" fill="#cfe0ff" fill-opacity=".55"/><path d="M8 50h44c2 16-8 25-22 25S6 66 8 50z" fill="%s"/><path d="M34 50h18c2 16-8 25-22 25 8-5 6-15 4-25z" fill="%s"/><circle cx="20" cy="60" r="3.500" fill="#fff" fill-opacity=".7"/><circle cx="29" cy="66" r="2.200" fill="#fff" fill-opacity=".6"/><path d="M20 12h20v6H20z" fill="#cfe0ff"/><path d="M23 2h14v11H23z" fill="#a8703f"/><path d="M31 2h6v11h-6z" fill="#7d4e2a"/></svg>' % (clair, fonce))
fiole("fiole-vie", "#5dea8c", "#2fb565"); fiole("fiole-mort", "#ff5470", "#c4223f"); 
# La boule de cristal : la brume (elle tourne), puis le verre par-dessus (il ne tourne pas)
def boule(f, x): open(S + f + ".svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 60 60">' + x + "</svg>")
boule("boule", '<defs><radialGradient id="a"><stop offset="0" stop-color="#ffd6ff"/><stop offset=".45" stop-color="#b35cff"/><stop offset="1" stop-color="#4a18c9"/></radialGradient><radialGradient id="b"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#ff9df6" stop-opacity="0"/></radialGradient><radialGradient id="c"><stop offset="0" stop-color="#7fd0ff" stop-opacity=".9"/><stop offset="1" stop-color="#4f7bff" stop-opacity="0"/></radialGradient></defs><circle cx="30" cy="30" r="28" fill="url(#a)"/><g transform="rotate(25 30 30)"><ellipse cx="22" cy="21" rx="15" ry="7" fill="url(#b)"/><ellipse cx="41" cy="36" rx="13" ry="8" fill="url(#c)"/><ellipse cx="24" cy="43" rx="14" ry="5" fill="url(#b)"/></g><path d="M9 32c8-12 17 3 26-6s13-9 19-3M14 45c8-8 14 0 21-6s11-5 17-2" fill="none" stroke="#ffe3ff" stroke-width="2.200" stroke-linecap="round" opacity=".75"/>')
boule("boule-reflet", '<defs><radialGradient id="d" cx=".5" cy=".42" r=".58"><stop offset=".7" stop-color="#1b0660" stop-opacity="0"/><stop offset="1" stop-color="#1b0660" stop-opacity=".75"/></radialGradient></defs><circle cx="30" cy="30" r="28" fill="url(#d)"/><path d="M11 25C13 16 19 10 28 8c-6 4-10 9-12 17-1 3-6 3-5 0z" fill="#fff" opacity=".95"/><circle cx="35" cy="10" r="2" fill="#fff" opacity=".9"/><path d="M46 47c-5 5-11 7-17 7 7-2 11-5 14-9 2-2 5 0 3 2z" fill="#e6c4ff" opacity=".8"/>')
print(json.dumps(T))