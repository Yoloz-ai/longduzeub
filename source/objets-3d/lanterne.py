# Le garde de sa carte, une lanterne accrochée à sa lance : il regarde à gauche et à droite, lève son bouclier, tape sa lance par terre, et la lanterne se balance. La fin rejoint le début.
#   STYLE=laque python lanterne.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/garde-lanterne/0000.png, … sans fond. Ensuite : chaudron_carte.py … garde-lanterne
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
    P.corps('#5c6f91'); n = len(O); P.tete('#c98d63'); k = len(O); sph(.47, (0, .06, 1.66), P.FER(), (1, 1, .95)); tor(.45, .045, (0, -.01, 1.72), P.OR(), (R(-8), 0, 0)); tube([(0, -.15, 2.1), (0, .15, 2.38), (0, .5, 2.2)], .1, P.mat('#c22f35', .7)); X['casque'] = A.group(items=O[k:]); X['tete'] = pivot((0, 0, 1.2), O[n:])
    n = len(O); Q = rnd([(-.4, .42), (.4, .42), (.38, -.1), (0, -.52), (-.38, -.1)], .12); ext(Q, .12, (-.42, -.72, .62), P.mat('#2a55a5', .3, 0, .5), .04); ext([((.2 if k % 2 == 0 else .085) * sin(pi * k / 5), (.2 if k % 2 == 0 else .085) * cos(pi * k / 5)) for k in range(10)], .08, (-.42, -.81, .64), P.OR(), .02); X['bouclier'] = pivot((-.42, -.3, .62), O[n:])
    # la lance et, au bout d'un crochet, la lanterne
    n = len(O); P.baton('#7a4a2a', .72, 2.0); cyl(.09, .3, (.72, -.1, 2.12), P.FER(), r2=0, bev=0); tube([(.72, -.1, 1.78), (.72, -.32, 1.86), (.72, -.52, 1.78), (.72, -.54, 1.68)], .028, P.OR())
    k = len(O); z = 1.66; tor(.07, .018, (.72, -.54, z - .05), P.OR(), (pi / 2, 0, 0)); lathe([(.001, .13), (.07, .11), (.2, .02), (.21, 0), (.001, 0)], (.72, -.54, z - .25), P.FER()); cyl(.135, .3, (.72, -.54, z - .4), P.mat('#ff9a2e', .2, 0, 0, 2.2), bev=.03); cyl(.2, .05, (.72, -.54, z - .58), P.FER(), bev=.015)
    [cyl(.014, .33, (.72 + .165 * cos(a), -.54 + .165 * sin(a), z - .41), P.OR(), bev=0) for a in (.8, 2.35, 3.95, 5.5)]; X['lampe'] = pivot((.72, -.54, z), O[k:]); X['lance'] = pivot((.72, -.1, 0), O[n:])
    X['tout'] = A.group(items=[o for o in O if o.parent is None]); poser(0)


def poser(T_):
    t = T_ * 6; a = 2 * pi * T_
    cote = cle(t, [(.2, 0), (.8, 1), (1.5, 1), (2.2, -1), (2.8, -1), (3.3, 0)]); garde = cle(t, [(3.0, 0), (3.4, 1), (4.7, 1), (5.2, 0)])
    leve = cle(t, [(3.45, 0), (3.75, 1), (3.85, 1), (3.95, 0)]) + cle(t, [(4.05, 0), (4.3, 1), (4.38, 1), (4.48, 0)]); choc = sum(math.exp(-(t - c) * 9) * sin((t - c) * 26) for c in (3.95, 4.48) if t > c) * lisse((5.9 - t) / .6)
    X['lance'].location = (.72, -.1, .2 * leve); X['lance'].rotation_euler = (0, R(1.5 * sin(a)), 0); X['lampe'].rotation_euler = (R(16 * choc), R(9 * sin(3 * a) - 8 * cote * (1 - abs(cote)) * 4), R(6 * sin(2 * a)))
    X['tete'].rotation_euler = (R(-5 * leve), R(5 * cote), R(34 * cote + 3 * sin(a))); X['casque'].location = (0, 0, .07 * max(0, choc)); X['bouclier'].location = (-.42 + .16 * garde, -.3, .62 + .16 * garde); X['bouclier'].rotation_euler = (R(-8 * garde), R(5 * garde + 2 * sin(2 * a)), R(10 * garde))
    X['tout'].rotation_euler = (0, R(1.2 * sin(a)), R(8 * cote)); s = 1 + .012 * sin(2 * a) - .035 * choc; X['tout'].scale = (2 - s, 2 - s, s)

if __name__ == '__main__':
    os.makedirs(SORTIE + 'garde-lanterne', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['lanterne'] = (monte, P.L)
    T.rendre('loup-garou', 'lanterne', w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in range(DEB, NB, PAS):
        f = SORTIE + 'garde-lanterne/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB); S.render.filepath = f; r0(write_still=True)
