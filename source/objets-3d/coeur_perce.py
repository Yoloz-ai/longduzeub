# Cupidon de sa carte, la même figurine : la flèche traverse le coeur, qui bat et lâche des petits coeurs ; une autre arrive et se plante ; content, il bat des ailes et décolle un peu. La fin rejoint le début.
#   STYLE=laque python coeur_perce.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/cupidon-coeur/0000.png, … sans fond. Ensuite : chaudron_carte.py … cupidon-coeur
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T
from studio import *
w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); X = {}; SORTIE = os.environ.get('SORTIE', A.W + 'out/')

def lisse(x): x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)
def cle(t, l):                                    # valeur au temps t d'une liste (temps, valeur), en douceur
    for (a, u), (b, v) in zip(l, l[1:]):
        if t <= b: return u + (v - u) * lisse((t - a) / (b - a)) if t >= a else u
    return l[-1][1]
def pivot(p, items):                              # un groupe qui tourne autour de p
    A.group((0, 0, 0), tuple(-v for v in p), 1, items); return A.group((0, 0, 0), p, 1, O[-1:])

def monte():
    n = len(O); P.aile(); X['ailes'] = [(s, pivot((s * .12, .3, .95), [o])) for s, o in zip((1, -1), O[n:n + 2])]
    P.corps('#e58aa0'); n = len(O); P.tete('#f7cdb0', bouche='#a3303f'); m = P.mat('#e2b048', .5); [sph(.17, (.4 * cos(R(a)), -.05 + .1 * sin(R(a * 3)), 1.68 + .36 * sin(R(a))), m) for a in range(-10, 191, 25)]; sph(.42, (0, .1, 1.66), m); X['tete'] = pivot((0, 0, 1.2), O[n:])
    n = len(O); P.coeur(.36, (0, -.7, .62)); X['coeur'] = pivot((0, -.7, .62), O[n:])
    n = len(O); tube([(-.75, -.72, .42), (0, -.78, .62), (.75, -.72, .84)], .028, P.OR())
    # la pointe : un coeur, le bout pointu vers l'avant ; derrière, deux plumes
    P.coeur(.17, (.86, -.72, .87), '#ff2f5c', .1, (pi / 2, R(-105.6), 0)); q = P.mat('#f7f3ea', .6); [(ext(rnd([(0, 0), (.24, 0), (.14, s * .13), (-.08, s * .13)], .015), .02, (-.76, -.72, .415), q, .005, (pi / 2, R(-15.6), 0))) for s in (1, -1)]
    X['fleche'] = A.group(items=O[n:]); X['petits'] = []
    for i in range(9): n = len(O); P.coeur(.09 + .03 * (i % 3), (0, 0, 0), '#ff3f6e', .07); X['petits'].append(A.group(items=O[n:]))
    X['tout'] = A.group(items=[o for o in O if o.parent is None]); poser(0)


def poser(T_):
    t = T_ * 6; a = 2 * pi * T_
    d = -.22 * cle(t, [(.5, 0), (1.0, 1), (1.05, 1)]) if t < 1.05 else -.22 + 16 * (t - 1.05) if t < 1.6 else min(0, -16 * (2.95 - t))
    X['fleche'].location = (d * .963, 0, d * .27); X['fleche'].scale = ((1 if t < 1.55 or t > 2.4 else .001),) * 3; u = max(0, t - 2.95); choc = math.exp(-u * 5) * sin(u * 30) * (t > 2.95) * lisse((5.9 - t) / .6)
    if t > 2.95: X['fleche'].rotation_euler = (0, R(3 * choc), 0)
    else: X['fleche'].rotation_euler = (0, 0, 0)
    bat = sum(math.exp(-((t - c) / .1) ** 2) * f for c, f in ((1.12, .3), (1.55, .2), (1.75, .12), (2.15, .2), (2.35, .12), (3.02, .28), (4.0, .1), (4.2, .07), (5.0, .1), (5.2, .07)))
    X['coeur'].scale = (1 + bat,) * 3; X['coeur'].rotation_euler = (0, R(5 * choc), 0)
    vol = cle(t, [(3.3, 0), (3.7, 1), (4.7, 1), (5.4, 0)]); saut = cle(t, [(3.3, 0), (3.9, 1), (4.6, .85), (5.3, 0)])
    for s, g in X['ailes']: f = 9 * sin(3 * a) * (1 - vol) + vol * 24 * sin(t * 2 * pi * 4); g.rotation_euler = (0, R(-s * f * .6), R(s * (f * .9 + 4)))
    X['tete'].rotation_euler = (R(3 * sin(a) + 7 * choc - 6 * vol), R(4 * sin(2 * a) * (1 - vol) + 6 * sin(t * 2 * pi) * vol), R(5 * sin(a) + 12 * cle(t, [(1.0, 0), (1.4, 1), (2.3, 1), (2.8, -1), (3.0, -1), (3.4, 0)])))
    pr = cle(t, [(3.05, 0), (3.3, 1), (3.5, 0)]) + cle(t, [(5.2, 0), (5.4, 1), (5.7, 0)]) * .7; k = 1 - .05 * pr + .01 * sin(2 * a); X['tout'].scale = (2 - k, 2 - k, k); X['tout'].location = (0, 0, .13 * saut); X['tout'].rotation_euler = (0, R(1.5 * sin(a) + 3 * choc), R(5 * sin(a)))
    for i, o in enumerate(X['petits']):          # ils sortent du coeur quand la flèche le traverse
        q = (t - 1.1 - .06 * i) / 1.6; o.scale = (max(.001, 1.2 * sin(pi * q) ** .6) if 0 < q < 1 else .001,) * 3; q = max(0, min(1, q)); g = 2.4 * i
        o.location = (.75 * sin(g) * q ** .6, -.95, .7 + .3 * cos(g) * q ** .6 + 1.0 * q); o.rotation_euler = (0, R(25) * sin(g + 4 * q), R(30) * sin(5 * q + i))

if __name__ == '__main__':
    os.makedirs(SORTIE + 'cupidon-coeur', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['perce'] = (monte, P.V)
    T.rendre('loup-garou', 'perce', w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in range(DEB, NB, PAS):
        f = SORTIE + 'cupidon-coeur/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB); S.render.filepath = f; r0(write_still=True)
