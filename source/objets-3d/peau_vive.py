# La tête du loup hurleur, d'une seule peau souple recalculée à chaque image : des volumes ronds qui se fondent les uns dans les autres (capuche, joues, museau, mâchoire, langue).
# Repère : celui de betes.tete(), le devant est vers -y. Utilisé par trois_loups.py (hurleur-cri).
import numpy as np
import math
from math import pi
BAS_PEAU = .44   # jusqu'où la peau descend sur le corps (hauteur)
PAS = .0165
def grille(a, b):   # la boîte où l'on cherche la peau : elle s'agrandit quand la tête, penchée, s'éloigne du corps
    global X0, G; X0 = tuple(math.floor(u / PAS) * PAS for u in a); G = np.stack(np.meshgrid(*[np.arange(u, v, PAS, dtype=np.float32) for u, v in zip(X0, b)], indexing='ij'), -1)
CORPS = np.float32((.035, .08, .25)); PROFIL = np.float32(((.5, .375), (.56, .345), (.68, .306), (.8, .275), (.9, .249), (1.0, .226), (1.1, .209), (1.2, .204), (1.4, .204)))   # le corps du pion (styles.corps) : hauteur, rayon
NOIR = np.float32((.012, .009, .014)); BLEU, BLANC, CHAIR, LANGUE = (np.array(c, np.float32) for c in ((.0685, .138, .352), (.485, .578, .823), (.115, .008, .014), (.62, .075, .13)))

def ellipse(p, c, r):
    q = (p - np.float32(c)); r = np.float32(r); a = np.sqrt((q / r) ** 2 @ np.ones(3, np.float32)); b = np.sqrt((q / r ** 2) ** 2 @ np.ones(3, np.float32)); return a * (a - 1) / np.maximum(b, 1e-5)
def boudin(p, a, b, ra, rb):   # un boudin de a à b, dont l'épaisseur change
    a = np.float32(a); d = np.float32(b) - a; t = np.clip(((p - a) @ d) / max(1e-6, float(d @ d)), 0, 1); return np.sqrt((((p - a) - t[..., None] * d) ** 2).sum(-1)) - (ra + (rb - ra) * t)
def union(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def inter(a, b, k): return -union(-a, -b, k)
def pencher(p, c, g):   # le même point, vu depuis un morceau tourné de g autour de c (vers le haut si g > 0)
    q = p - np.float32(c); s, k = np.sin(g), np.cos(g); return np.stack([q[..., 0], q[..., 1] * k - q[..., 2] * s, q[..., 1] * s + q[..., 2] * k], -1) + np.float32(c)
def replacer(v, c, g): s, k = np.sin(g), np.cos(g); y, z = v[1] - c[1], v[2] - c[2]; return (v[0], c[1] + y * k + z * s, c[2] - y * s + z * k)
def mel(a, b, t): return tuple(u + (v - u) * t for u, v in zip(a, b))

HAUT, BAS = (0, -.2, .24), (0, -.28, .13)   # où tournent le museau et la mâchoire
def tete(h, g, o, pli_haut, pli_bas, M=np.eye(3), k=1, onde=0):   # M, k : comment la tête est tournée et grossie sur le corps, qui reste droit ; onde : la gorge et la langue vibrent ; g : la tête s'affine ; h : jusqu'où le pelage est remonté ; o : la gueule est grande ; pli : l'ouverture, en radians
    PV = np.float32((0, 0, -.36)); M = np.float32(M); ici = lambda *v: M @ (np.float32(v) - PV) + PV; a, b_ = np.float32((-.64, -1.16, -.62)), np.float32((.64, .58, .78))
    if g > .01: c = np.float32([(u * r / k, v * r / k, (e - 1.2) / k - .36) for u in (-1, 1) for v in (-1, 1) for e, r in ((BAS_PEAU, .43), (1.0, .28))]); c = (c - PV) @ M + PV; a = np.minimum(a, c.min(0)); b_ = np.maximum(b_, c.max(0))
    grille(a, b_); x, y, z = G[..., 0], G[..., 1], G[..., 2]
    capuche = np.where(z > 0, ellipse(G, (0, 0, 0), mel((.5, .5, .675), (.43, .44, .57), g)), ellipse(G, (0, 0, 0), mel((.5, .5, .5), (.43, .44, .47), g)))
    az = np.arctan2(x, -y); bord = -.66 + .92 * h + (.06 * np.abs(np.sin(az * 4.3 + .4)) + .02 * np.sin(az * 9.1 + 5 * h)) * min(1, 4 * h) * max(0, 1 - 1.25 * h)   # des mèches inégales
    trou = (np.sqrt((x / .4) ** 2 + ((np.maximum(z, -.15) + .15) / .27) ** 2) - 1) * .27; trou = inter(inter(trou, y, .05), bord - z, .06)
    d = inter(capuche, -trou, .03); d = inter(d, -.47 - z, .05); d = union(d, np.sqrt(trou ** 2 + capuche ** 2) - .036, .03) if h < .999 else d
    joue = inter(ellipse(G, (0, -.115, -.03), mel((.462, .478, .475), (.41, .45, .44), g)), z - bord, .07); bleu = union(d, joue, .07); bleu = union(bleu, inter(capuche + .015, z - bord, .05), .03)   # rien ne reste ouvert derrière l'ourlet qui monte
    for c in (1, -1): bleu = union(bleu, ellipse(G, (c * .142, -.262, .41), mel((.14, .115, .088), (.15, .125, .1), g)), .07 + .07 * g)   # les arcades : les yeux sont posés dessus
    cou = bleu
    if g > .01:   # le cou et le haut du corps ne font qu'une peau avec la tête : pas de jonction ; plus bas elle passe sous le vrai corps, qui a la même courbe
        q = (G - PV) @ M.T + PV; haut = 1.2 + k * (q[..., 2] + .36); fut = (np.sqrt(q[..., 0] ** 2 + q[..., 1] ** 2) - np.interp(haut, PROFIL[:, 0], PROFIL[:, 1]).astype(np.float32) / k) * .95
        fut = np.maximum(fut + .009 - .012 * np.clip((haut - BAS_PEAU) / .16, 0, 1) + .05 * max(0, 1 - g / .16), np.maximum(haut - 1.25, BAS_PEAU - haut)); cou = boudin(q, ici(0, -.05, -.08), (0, .0, -.46), .2 + .13 * g, .15 + .1 * g)
        cou = union(cou, boudin(q, ici(0, -.3, .0), (0, -.02, -.46), .05 + .11 * g + .012 * onde, .07 + .14 * g), .14); cou = union(cou, fut, .04 + .2 * g); bleu = union(bleu, cou, .1)
    # la gueule se fend jusque dans les joues ; sous la peau, la chair la remplit
    pleine = np.minimum(capuche, joue) + .05; e = max(0, pli_haut + pli_bas); u, v = -(y + .24), z - .19; ang = np.arctan2(v, u); mi = (pli_haut - pli_bas) / 2; ro = np.sqrt(u * u + v * v)
    if e > .08: fente = ro * np.sin(np.clip(np.abs(ang - mi) - e * .40, -1.5, 1.5)); bleu = inter(bleu, -fente, .05)
    # le museau : petit au repos, long quand il hurle
    m = pencher(G, HAUT, pli_haut); blanc = ellipse(m, mel((0, -.5, .31), (0, -.6, .3), o), mel((.216, .243, .09), (.185, .39, .115), o)); pont = ellipse(m, mel((0, -.46, .38), (0, -.52, .39), o), mel((.158, .248, .083), (.15, .39, .1), o))
    # la mâchoire pousse une fois le pelage arrivé en haut
    j = max(0, min(1, (h - .55) / .4)); j = j * j * (3 - 2 * j)
    corps = union(bleu, pont, .05 + .08 * g)
    if j > .01:
        b = pencher(G, BAS, -pli_bas); l = .3 + .43 * o; mach = boudin(b * np.float32((.62 + .2 * o, 1, 1)), (0, -.26, .05), (0, -.28 - l * j, .15 - .025 * o), .02 + .13 * j, .012 + .073 * j); gorge = boudin(b, (0, -.2, -.02), (0, -.28 - l * .6, .05), .04 + .19 * j + .012 * onde, .02 + .1 * j); corps = union(corps, gorge, .09)
        clair = union(blanc, mach, .025 + .05 * o)
    else: clair = blanc
    peau = union(corps, clair, .035 + .11 * j * max(0, 1 - 2 * o))   # gueule fermée, le menton se fond dans la gorge
    # la chair remplit la gueule jusqu'aux joues, la langue repose dessus et se courbe
    chair = np.full(x.shape, 9, np.float32); langue = chair
    if e > .06:
        creux = .44 + .1 * o - .13 * np.cos(np.clip((ang - mi) / e * pi, -1.57, 1.57)); toile = inter(inter(ro - creux, np.abs(x) - .115, .08), ro * np.sin(np.clip(np.abs(ang - mi) - e * .5, -1.5, 1.5)), .05); chair = union(pleine, toile, .06)
        t = b * np.float32((.92, 1, 1.6)); P = [(0, -.38, .3), (0, -.28 - .36 * l, .35 + .015 * onde), (0, -.28 - .64 * l, .325 - .01 * onde), (0, -.28 - .8 * l, .335 + .015 * onde), (0, -.28 - .9 * l, .36 + .035 * onde)]; r = [.1, .1, .092, .08, .062]
        for k in range(4): langue = union(langue, boudin(t, P[k], P[k + 1], r[k], r[k + 1]), .05) if k else boudin(t, P[k], P[k + 1], r[k], r[k + 1])
        langue = langue + .02 * np.exp(-(x / .022) ** 2)   # le sillon du milieu
    tout = np.minimum(union(peau, chair, .02), langue)
    menton = np.maximum(((x / .25) ** 2 + ((z + .16 + .03 * g) / (.34 + .03 * g)) ** 2 - 1) * .1, y + .1 - .06 * g) + (1 - j) * .05   # la gorge claire
    w = lambda a, b_: np.clip((b_ - a) / .012 + .5, 0, 1)[..., None]   # 1 si a est plus près que b
    fond_ = BLEU if g <= .01 else BLEU + (CORPS - BLEU) * (np.clip((1.24 - haut) / .5, 0, 1) * min(1, g * 5))[..., None]; col = fond_ + (BLANC - fond_) * np.maximum(w(clair, np.minimum(corps, 5)), np.clip(-menton / .012 + .5, 0, 1)[..., None] * w(np.minimum(joue, cou) if g > .01 else joue, d)); mat = .45 * w(clair, np.minimum(corps, 5))
    if e > .06:   # la gueule est mate, chaque partie bien séparée : palais et plancher sombres, lèvres noires, langue rose cernée
        ouv = max(0, min(1, (o - .08) / .15)); f = lambda v, d=.012: np.clip(v / d + .5, 0, 1); ry = mel((.243,), (.39,), o)[0]; cy = mel((-.5,), (-.6,), o)[0]
        lp = .115 * np.sqrt(np.clip(1 - ((m[..., 1] - cy) / ry) ** 2, 0, 1)); palais = np.minimum(lp - np.abs(x), .262 - m[..., 2]); u_ = np.clip((-.26 - b[..., 1]) / (.02 + l), 0, 1); rm = .15 + (.085 - .15) * u_; plancher = np.minimum(rm * .8 - np.abs(x), b[..., 2] - (.05 + .075 * u_) - .42 * rm)
        dans = np.where(np.minimum(blanc, pont) < mach, palais, plancher); bl = w(clair, np.minimum(corps, 5)); dedans = np.maximum(w(chair, peau), bl * f(dans)[..., None]) * ouv
        levre = np.maximum(bl * f(.013 - np.abs(dans + .008))[..., None], f(.012 - np.abs(peau - chair))[..., None]) * ouv
        reste = np.minimum(peau, chair); lan = w(langue, reste); cerne = f(.022 - np.abs(langue - reste), .02)[..., None] * (1 - lan) * ouv
        fond = CHAIR * (.35 + .65 * np.clip(-(y + .3) / .4, 0, 1))[..., None]; col = col + (fond - col) * dedans; col = col + (NOIR - col) * np.clip(levre + cerne, 0, 1); rose = LANGUE * (1 - .5 * np.exp(-(x / .02) ** 2) - .35 * np.clip((y + .62) / .25, 0, 1))[..., None]; col = col + (rose - col) * lan; mat = np.maximum(mat, np.maximum(np.maximum(dedans, levre), lan))
    return tout, np.concatenate([col, mat], -1).astype(np.float32)

def poser_dessus(F, az, z, plus=0):   # le point de la peau qu'on touche en venant de dehors, à l'angle az et à la hauteur z : ce qu'on y pose suit vraiment la peau
    r = np.arange(.95, .1, -.006); p = np.stack([np.sin(az) * r, -np.cos(az) * r, np.full(r.shape, z)], 1); i = np.clip(((p - np.float32(X0)) / PAS), 0, np.array(F.shape) - 2); a = i.astype(int); f = i - a; v = 0
    for k in range(8): b = np.array((k & 1, k >> 1 & 1, k >> 2)); v = v + F[tuple((a + b).T)] * np.prod(np.where(b, f, 1 - f), 1)
    n = int(np.argmax(v < 0)); q = r[n] + plus; return (float(np.sin(az) * q), float(-np.cos(az) * q), float(z))

def maillage(F, C):   # la surface où F = 0 (« surface nets ») : sommets, faces, couleurs
    S = F < 0; n = np.array(F.shape); K = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]; coin = lambda A, k: A[k[0]:n[0] - 1 + k[0], k[1]:n[1] - 1 + k[1], k[2]:n[2] - 1 + k[2]]
    s = sum(coin(S, k).astype(np.int8) for k in K); I = np.argwhere((s > 0) & (s < 8)); num = -np.ones(n - 1, np.int64); num[tuple(I.T)] = np.arange(len(I)); som = np.zeros((len(I), 3), np.float32); cou = np.zeros((len(I), C.shape[-1]), np.float32); nb = np.zeros(len(I), np.float32)
    for ax in range(3):
        for k in K:
            if k[ax]: continue
            a = I + k; b = a.copy(); b[:, ax] += 1; fa, fb = F[tuple(a.T)], F[tuple(b.T)]; ok = (fa < 0) != (fb < 0); t = np.where(ok, fa / np.where(ok, fa - fb, 1), 0)[:, None]; som += np.where(ok[:, None], a + (b - a) * t, 0); cou += np.where(ok[:, None], C[tuple(a.T)] * (1 - t) + C[tuple(b.T)] * t, 0); nb += ok
    som = som / nb[:, None] * PAS + np.float32(X0); cou /= nb[:, None]; faces = []
    for ax in range(3):
        u, v = (ax + 1) % 3, (ax + 2) % 3; a = S[tuple(slice(0, -1) if q == ax else slice(1, -1) for q in range(3))]; b = S[tuple(slice(1, None) if q == ax else slice(1, -1) for q in range(3))]
        for sens in (0, 1):
            E = np.argwhere(a & ~b if sens else ~a & b); E[:, u] += 1; E[:, v] += 1; c = []
            for du, dv in ((0, 0), (1, 0), (1, 1), (0, 1)): e = E.copy(); e[:, u] -= du; e[:, v] -= dv; c.append(num[tuple(e.T)])
            f = np.stack(c, 1); faces.append(f if sens else f[:, ::-1])
    return som, np.concatenate(faces), cou
