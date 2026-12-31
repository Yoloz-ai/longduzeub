# Capuches, cheveux et masques qui épousent la tête des pions : une seule peau, partout à la même distance du crâne, qui rentre dans le cou sans bosse derrière.
# Les cartes animées remplacent P.capuche et P.cheveux par ceux-ci (installer()). Les cartes fixes déjà en ligne gardent les anciens.
import numpy as np
import bpy
import studio as A, personnages as P, styles as T
from math import pi
CENTRE = np.array((0, 0, 1.54)); TETE = np.array((.376, .388, .432))   # l'ellipsoïde de styles.tete()

def doux(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def profil(pts, n):   # une courbe douce qui passe par les points (rayon, hauteur), en pas égaux
    p = np.array(pts, float); q = np.vstack((2 * p[0] - p[1], p, 2 * p[-1] - p[-2])); l = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, 40, endpoint=i == len(q) - 3)[:, None]; a, b, c, d = q[i - 1:i + 3]; l.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    l = np.vstack(l); s = np.concatenate(((0,), np.cumsum(np.linalg.norm(np.diff(l, axis=0), axis=1)))); u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, l[:, k]) for k in (0, 1)], 1)
def crane(e, bas, n=9):   # le profil du crâne grossi de e, du sommet jusqu'à la hauteur « bas » (un angle, en degrés)
    return [((.382 + e) * np.sin(a), 1.54 + (.432 + e) * np.cos(a)) for a in np.radians(np.linspace(0, bas, n))]
def coiffe(m, pts, montre, pointe=0, k=1, x=0, y=0, relief=None, tombe=None, N=240, L=190):
    """pts : le profil. montre(az, x, y, z) : 1 où la matière se voit, 0 où le crâne est nu (elle passe alors dessous) ; az = 0 devant."""
    pr = profil(pts, L); az = np.linspace(0, 2 * pi, N, endpoint=False); r = np.maximum(pr[:, 0], 0)[:, None]; X = np.sin(az)[None] * r * .985; Y = -np.cos(az)[None] * r * 1.015; Z = np.repeat(pr[:, 1][:, None], N, 1)
    if pointe: Z = Z + pointe * np.exp(-(r / .13) ** 2) * (Z > 1.7)
    p = np.stack((X, Y, Z), -1); d = p - CENTRE; rayon = np.sqrt(((d / TETE) ** 2).sum(-1, keepdims=True)); dessous = CENTRE + d / np.maximum(rayon, 1e-6) * .9
    if relief is not None: n = d / np.linalg.norm(d, axis=-1, keepdims=True); p = p + n * relief(az[None], X, Y, Z)[..., None]
    if tombe is not None: p = p + tombe(X, Y, Z)
    s = np.clip(montre(np.where(az > pi, az - 2 * pi, az)[None], X, Y, Z), 0, 1)[..., None]; p = dessous + (p - dessous) * s; v = p.reshape(-1, 3) * k + np.array((x, y, 0))
    F = [(j * N + i, (j + 1) * N + i, (j + 1) * N + (i + 1) % N, j * N + (i + 1) % N) for j in range(L - 1) for i in range(N)]; me = bpy.data.meshes.new('coiffe'); me.from_pydata(v.tolist(), [], F); me.materials.append(m)
    for q in me.polygons: q.use_smooth = True
    me.validate(); o = bpy.data.objects.new('coiffe', me); bpy.context.collection.objects.link(o); A.O.append(o); return o

COU = [(.375, 1.27), (.32, 1.19), (.265, 1.14), (.2, 1.125)]   # la capuche rentre dans le cou, au-dessus du collier d'or
def tissu(x, y, z):   # derrière, le tissu garde du volume et retombe tout rond sur la nuque
    d = doux(-.12, .34, y); v = np.zeros(x.shape + (3,)); v[..., 1] = d * (.075 + .085 * np.exp(-((z - 1.33) / .2) ** 2)) * doux(1.11, 1.3, z); v[..., 2] = -d * .05 * np.exp(-((z - 1.24) / .13) ** 2); return v
def capuche(c, large=.285, haut=.335, z0=1.52, e=.062, pointe=.075):   # une ouverture ronde sur le visage, avec un ourlet
    m = P.mat(c, .6) if isinstance(c, str) else c
    def ecart(x, z): return (np.sqrt((x / large) ** 2 + ((z - z0) / haut) ** 2) - 1) * large
    def montre(az, x, y, z): return np.where(y < .05, doux(-.03, .004, ecart(x, z)), 1)
    def ourlet(az, x, y, z): return np.where(y < .05, .022 * np.exp(-((ecart(x, z) - .03) / .026) ** 2), 0)
    return coiffe(m, crane(e, 118) + COU, montre, pointe, relief=ourlet, tombe=tissu)
def cheveux(c, long=0, x=0, y=0, k=1):   # au ras du crâne, une raie de cheveux nette ; longs : un carré qui descend dans la nuque
    m = P.mat(c, .55) if isinstance(c, str) else c
    def devant(z): return .0 - 1.15 * np.maximum(0, z - 1.6)   # où commencent les cheveux : les tempes, puis le haut du front
    if long:
        pts = crane(.036, 96) + [(.408, 1.4), (.385, 1.28), (.345, 1.17), (.29, 1.1), (.2, 1.09)]; montre = lambda az, x, y, z: doux(-.02, .02, y - np.where(z > 1.5, devant(z), .0 + .16 * np.clip((1.5 - z) / .35, 0, 1)))
        return coiffe(m, pts, montre, k=k, x=x, y=y)
    return coiffe(m, crane(.03, 128) + [(.27, 1.2)], lambda az, x, y, z: doux(-.02, .02, y - devant(z)) * doux(1.25, 1.3, z - .06 * np.cos(az)), k=k, x=x, y=y)
def masque(c, z1=1.5, z0=1.22, e=.03):   # un foulard posé sur le bas du visage, il suit la rondeur et passe sous la capuche
    def plis(az, x, y, z): return .007 * np.sin((z + .05 * np.abs(az)) * 62) * doux(z0, z0 + .06, z) * doux(z1, z1 - .05, z)
    return coiffe(mate(c), crane(e, 128) + [(.27, 1.2)], lambda az, x, y, z: doux(z1 + .014, z1 - .014, z - .03 * np.cos(2 * az)) * doux(.12, .06, y), relief=plis)
def mate(c, r=.7): return T.base_mat(c, r, 0, .08)
def bonnet(m, e=.052):   # le bonnet du fou : le front est couvert, il descend derrière jusqu'à la nuque
    return coiffe(m, crane(e, 124) + [(.3, 1.2), (.22, 1.17)], lambda az, x, y, z: doux(-.018, .018, z - (1.66 - .62 * doux(-.3, .16, y))), relief=lambda az, x, y, z: .016 * np.exp(-((z - (1.69 - .62 * doux(-.3, .16, y))) / .024) ** 2))
def installer(): P.capuche = capuche; P.cheveux = cheveux
