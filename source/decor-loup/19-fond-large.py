# Le fond large (TV et PC) : le milieu est redessiné en formes plates. Une prairie qui monte, un chemin jusqu'à une trouée sombre dans la forêt de gauche (les loups y partent, le loup noir en sort), le moulin à droite sur sa colline.
# Maisons, arbre, puits et place ne changent pas : ils sont remis par-dessus. Les couleurs sont prises dans chaque image, les trois gardent donc le même dessin.
#   python 19-fond-large.py AVANT/   (nuit-tv.jpg, rouge-tv.jpg, jour-tv.jpg d'avant, 1600 x 900)   -> loup-garou/decor/{nuit,rouge,jour}-large.jpg
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Z = 3; W, H = 1600, 900; AVANT = Path(sys.argv[1]); VERS = Path(__file__).resolve().parents[2] / "loup-garou" / "decor"

def lisse(P, n=14):   # une courbe qui passe par tous les points
    P = [P[0]] + list(P) + [P[-1]]; S = []
    for i in range(1, len(P) - 2):
        a, b, c, d = (np.array(p, float) for p in P[i - 1:i + 3])
        for k in range(n): t = k / n; S.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return S + [tuple(P[-1])]
def ruban(P, dx=0, k=1):   # le chemin : (x, y, largeur) ; il est couché, sa largeur est horizontale
    S = lisse(P); return [(x - w * k / 2 + dx * w, y) for x, y, w in S] + [(x + w * k / 2 + dx * w, y) for x, y, w in S[::-1]]
def sapin(x, y, h, l, g=0):   # pointe, étages en dents, bords creusés comme les autres
    rng = np.random.default_rng(int(x * 7 + y)); n = 5; D = []; Gd = []
    for c, B in ((-1, Gd), (1, D)):
        B.append((x + g, y - h))
        for i in range(1, n + 1):
            t = i / n; e = l / 2 * (t ** 1.25) * (1 + .1 * rng.random()); yy = y - h * (1 - t) + h * .02 * rng.random(); B.append((x + g * (1 - t) + c * e, yy))
            if i < n: B.append((x + g * (1 - t) + c * e * .7, yy - h * .012))
    return Gd + D[::-1], [(x + g, y - h)] + D[1:] + [(x + l * .06, y)]

CHEMIN = [(842, 712, 190), (822, 690, 150), (772, 664, 104), (716, 642, 78), (702, 622, 60), (738, 603, 47), (762, 588, 37), (742, 573, 28), (706, 561, 21), (690, 550, 16), (692, 540, 12)]
SENTIER = [(1010, 585, 26), (978, 560, 20), (962, 538, 16), (985, 517, 12), (1012, 500, 10), (1010, 480, 8), (1030, 462, 7), (1040, 448, 6)]

for nom in ("nuit", "rouge", "jour"):
    I = Image.open(AVANT / (nom + "-tv.jpg")).convert("RGB"); A = np.asarray(I).astype(float)
    def pris(x, y, r=3): return tuple(np.median(A[y - r:y + r + 1, x - r:x + r + 1].reshape(-1, 3), 0))
    def mele(a, b, t): return tuple(u + (v - u) * t for u, v in zip(a, b))
    def c(v): return tuple(int(round(min(255, max(0, u)))) for u in v)
    herbe, herbe2, loin = pris(905, 685), pris(640, 652), pris(890, 622); sapin1, sapin2, sapin3 = pris(560, 480), pris(655, 510), pris(870, 575); terre = pris(655, 676); tour, toit = pris(912, 462), pris(903, 411); tronc = pris(480, 672)
    sombre = mele(sapin3, (4, 6, 16), .72 if nom != "jour" else .5)
    # le ciel : la couleur de chaque ligne, prise là où il n'y a ni arbre ni nuage
    ciel = np.zeros((H, 3)); ligne = [np.median(A[y, 770:800], 0) for y in range(300, 468)]; ciel[300:468] = ligne; ciel[468:] = ligne[-1]; ciel = np.asarray(Image.fromarray(ciel[:, None].astype("uint8")).filter(ImageFilter.GaussianBlur(2))).astype(float)
    F = Image.fromarray(np.repeat(ciel, W, 1).clip(0, 255).astype("uint8")).resize((W * Z, H * Z)); C = I.resize((W * Z, H * Z), Image.LANCZOS)
    m = Image.new("L", (W * Z, H * Z)); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in [(775, 372), (930, 340), (1092, 322), (1112, 345), (1104, 420), (1100, 700), (775, 700)]], fill=255); C.paste(F, (0, 0), m.filter(ImageFilter.GaussianBlur(4 * Z)))
    d = ImageDraw.Draw(C)
    def forme(P, k): d.polygon([(x * Z, y * Z) for x, y in P], fill=c(k))
    def arbre(x, y, h, l, k, g=0, clair=.1): a, b = sapin(x, y, h, l, g); forme(a, k); forme(b, mele(k, (0, 0, 0), clair))
    def pente(P, k, bas): forme(lisse(P) + [(P[-1][0], bas), (P[0][0], bas)], k)
    # au loin : une ligne de sapins pâles
    for x, h in ((775, 60), (800, 84), (826, 66), (852, 92), (880, 70), (905, 88), (930, 66), (952, 80)): arbre(x, 560, h + 45, 46, mele(sapin2, ciel[460, 0], .22), clair=.05)
    # la colline du moulin
    CR = [(800, 590), (850, 562), (900, 528), (950, 484), (1000, 452), (1045, 442), (1095, 449), (1140, 470), (1200, 505)]; pente(CR, loin, 720); forme(lisse([(1000, 452), (1045, 442), (1095, 449), (1140, 470), (1200, 505)]) + [(1200, 600), (1120, 600), (1080, 540), (1052, 480)], mele(loin, herbe, .45))
    S = ruban(SENTIER); forme(S, mele(terre, loin, .3))
    # le moulin : celui d'avant, relevé point par point (repère : 9 fois l'ancienne image, pied en 350, 845) et agrandi ; les ailes tournent à part (decor.js, PLANS.tv.moulin)
    M = lambda P: [(1046 + (x - 350) * .15, 446 + (y - 845) * .15) for x, y in P]
    clair_, milieu, ombre, nuit_ = pris(890, 455), pris(901, 455), pris(919, 455), pris(931, 472)
    forme(M([(165, 330), (232, 300), (224, 858), (98, 880)]), clair_); forme(M([(232, 290), (420, 290), (496, 845), (222, 858)]), milieu); forme(M([(372, 290), (440, 300), (600, 838), (494, 846)]), ombre); forme(M([(436, 290), (521, 385), (602, 835), (585, 838)]), nuit_)
    forme(M([(182, 760), (222, 756), (221, 850), (181, 858)]), mele(clair_, nuit_, .5)); forme(M([(336, 540), (346, 540), (346, 612), (336, 608)]), mele(nuit_, (0, 0, 0), .3)); forme(M([(344, 540), (385, 540), (391, 612), (347, 616)]), pris(910, 453, 1))
    forme(M([(105, 217), (222, 104), (292, 134), (384, 131), (388, 160), (578, 350), (545, 380), (522, 386)] + lisse([(500, 345), (440, 298), (350, 273), (270, 277), (205, 303), (170, 335)]) + [(166, 292), (122, 262)]), toit)
    # des sapins au pied de la colline, et contre la maison de droite
    for x, y, h, l, q in ((1108, 474, 118, 62, sapin3), (1136, 492, 150, 74, sapin1), (902, 545, 62, 34, sapin2), (872, 566, 84, 44, sapin3), (934, 520, 40, 24, sapin2)): arbre(x, y, h, l, q)
    # la forêt de gauche : le fond, la trouée noire, puis les grands sapins qui l'encadrent
    for x, y, h, l, q in ((598, 590, 205, 96, sapin1), (640, 575, 178, 84, sapin2), (672, 565, 172, 70, sapin3), (702, 560, 158, 70, sapin3), (734, 560, 170, 74, sapin3), (768, 566, 150, 74, sapin2), (806, 576, 138, 70, sapin3), (842, 588, 112, 60, sapin2)): arbre(x, y, h, l, q, clair=.12)
    forme([(585, 640), (585, 540), (650, 500), (690, 470), (740, 480), (800, 520), (850, 560), (850, 640)], sapin3)
    v = Image.new("L", C.size); ImageDraw.Draw(v).polygon([(x * Z, y * Z) for x, y in lisse([(640, 580), (662, 534), (682, 502), (694, 488), (708, 504), (730, 536), (756, 580)])], fill=255); C.paste(Image.new("RGB", C.size, c(sombre)), (0, 0), v.filter(ImageFilter.GaussianBlur(8 * Z))); d = ImageDraw.Draw(C)
    for x, l, h in ((672, 5, 40), (683, 4, 52), (707, 4, 50), (719, 5, 42)): forme([(x - l * .4, 572 - h), (x + l * .4, 572 - h), (x + l * .7, 572), (x - l * .7, 572)], mele(sombre, tronc, .16))
    for x, y, h, l, q in ((604, 596, 190, 112, sapin1), (780, 588, 176, 104, sapin1), (642, 580, 150, 84, sapin2), (745, 576, 138, 78, sapin2), (832, 598, 118, 74, sapin2)):
        forme([(x - 5, y - 20), (x + 5, y - 20), (x + 6, y + 6), (x - 6, y + 6)], mele(tronc, sombre, .35)); arbre(x, y - 9, h, l, q, clair=.14)
    # la prairie monte jusqu'à la trouée
    G = [(546, 612), (590, 588), (635, 566), (690, 549), (745, 556), (800, 580), (860, 592), (930, 584), (1010, 576), (1100, 582), (1200, 580)]; pente(G, mele(herbe2, loin, .38), 704)
    pente([(546, 616), (600, 612), (650, 622), (700, 645), (760, 668), (830, 664), (900, 640), (990, 616), (1090, 606), (1200, 604)], herbe, 704)
    forme(lisse([(800, 580), (860, 592), (930, 584), (1010, 576), (1010, 596), (930, 610), (860, 612), (820, 600), (800, 580)]), mele(herbe2, loin, .62))
    forme(ruban(CHEMIN), terre); forme([(x, y) for x, y in ruban([(x + w * .36, y, w * .28) for x, y, w in CHEMIN])], mele(terre, loin, .32))
    for x, y, r in ((628, 600, 13), (806, 640, 15), (880, 652, 12), (668, 600, 8), (838, 604, 9), (930, 664, 17)):   # des buissons
        for u, s in ((-.9, .7), (0, 1), (.9, .65)): q = r * s; d.ellipse([(x + u * r - q) * Z, (y - q * 1.25) * Z, (x + u * r + q) * Z, (y + q * .5) * Z], fill=c(mele(herbe, sapin1, .62)))
        forme([(x - r * 1.7, y), (x + r * 1.6, y), (x + r * 1.3, y + r * .5), (x - r * 1.4, y + r * .5)], mele(herbe, sapin1, .62))
    # tout ce qui est devant est remis tel quel
    N = C.resize((W, H), Image.LANCZOS); g = Image.new("L", (W * Z, H * Z)); e = ImageDraw.Draw(g)
    def garde(P): e.polygon([(x * Z, y * Z) for x, y in P], fill=255)
    garde([(0, 0), (W, 0), (W, 330), (1110, 330), (1000, 322), (900, 330), (775, 352), (560, 352), (560, 480), (0, 480)])   # le ciel
    garde([(0, 300), (585, 300), (578, 420), (566, 520), (560, 590), (552, 614), (566, 634), (582, 646), (596, 656), (645, 663), (682, 675), (696, 688), (700, 699), (W, 699), (W, H), (0, H)])
    garde([(1221, 330), (1195, 401), (1152, 536), (1179, 539), (1184, 582), (1191, 700), (W, 700), (W, 330)]); garde([(1160, 655), (1166, 646), (1172, 640), (1176, 630), (1192, 627), (1192, 700), (1160, 700)])
    garde([(965, 568), (1008, 492.5), (1128, 507.5), (1174, 569.5), (1165, 574), (1140, 576), (1066, 576), (1040, 578), (1001, 576), (987, 573), (967, 574)])
    for P in ([(987, 560), (1001, 560), (1001, 668), (985, 666)], [(1041, 572), (1052, 572), (1052, 665), (1041, 662)], [(1050, 560), (1065, 560), (1067, 672), (1052, 672)], [(1127, 570), (1140, 570), (1142, 668), (1129, 668)]): garde(P)
    e.ellipse([962 * Z, 653.5 * Z, 1162 * Z, 685 * Z], fill=255); garde([(962, 668), (1162, 668), (1163, 702), (962, 702)])
    N.paste(I, (0, 0), g.resize((W, H), Image.LANCZOS)); N.save(VERS / (nom + "-large.jpg"), quality=91, optimize=True, progressive=True); print(nom, (VERS / (nom + "-large.jpg")).stat().st_size)
