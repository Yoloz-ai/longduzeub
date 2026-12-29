# Un villageois lève les yeux vers la lune, se tord, son chapeau saute, les oreilles, le museau et la queue poussent : c'est le loup-garou. Il hurle, montre les crocs, puis tout rentre et son chapeau retombe, dans sa carte. La fin rejoint le début.
#   STYLE=laque python transformation.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/transformation/0000.png, … sans fond. Ensuite : chaudron_carte.py … loup-transforme
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, betes as B
from studio import *
w, h, sp, N, DEB, PAS = map(int, sys.argv[1:7]); X = {}
teinte = lambda m: tuple(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)


def monte():
    X['corps'] = P.corps('#4f7a4b'); X['vert'] = teinte(X['corps']); X['bleu'] = teinte(P.mat('#4a5a92', .42, 0, .3))
    n = len(O); P.col('#e8d9b8'); X['col'] = A.group(items=O[n:])
    n = len(O); P.tete(); P.cheveux('#6b3f22'); X['tete'] = A.group((0, 0, 0), (0, 0, 1.2), 1, O[n:]); [setattr(o, 'location', o.location - Vector((0, 0, 1.2))) for o in O[n:-1] if o.parent == X['tete']]
    n = len(O); P.bord('#d9ae5c', 1.8); A.cyl(.385, .09, (0, 0, 1.87), P.mat('#a33b32', .6), bev=.02); X['chapeau'] = A.group(items=O[n:])
    n = len(O); B.tete('#5b6da6', '#cfd6ea', '#ff8a00', rot=(0, 0, R(-14)), pos=(0, 0, .36)); X['loup'] = A.group((0, 0, 0), (0, 0, 1.2), 1, O[n:])
    n = len(O); B.queue('#5b6da6', '#cfd6ea'); X['queue'] = A.group((0, 0, 0), (.3, .14, .08), 1, O[n:])
    for o in O[n:-1]:
        if o.parent == X['queue']: o.location = o.location - Vector((.3, .14, .08))
    X['touffes'] = []
    for k in range(16): n = len(O); B.cone(.05, .2, (0, 0, -.1), A.mat(('#5b6da6', '#36426f', '#cfd6ea')[k % 3], .5), (0, 0, 0), .6); X['touffes'].append(A.group(items=O[n:]))
    X['tout'] = A.group(items=[o for o in O if o.parent is None]); poser(0)


def lisse(x): x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)
def cle(t, l):                                    # valeur au temps t d'une liste (temps, valeur), en douceur
    for (a, u), (b, v) in zip(l, l[1:]):
        if t <= b: return u + (v - u) * lisse((t - a) / (b - a)) if t >= a else u
    return l[-1][1]


def poser(T_):
    t = T_ * 6; a = 2 * pi * T_
    leve = cle(t, [(0, 0), (.6, 1), (1.0, 1), (1.35, 0)]); courbe = cle(t, [(.95, 0), (1.35, 1), (1.65, 1), (2.0, 0)])            # il regarde la lune, puis se plie en deux
    spasme = cle(t, [(.9, 0), (1.3, 1), (1.9, 1), (2.3, 0), (4.95, 0), (5.15, .7), (5.35, .7), (5.6, 0)]); tr = spasme * sin(t * 62)
    loup = cle(t, [(1.35, 0), (1.62, .84), (1.72, .8), (2.02, 1.12), (2.25, 1), (5.1, 1), (5.4, 0)])
    hurle = cle(t, [(2.3, 0), (2.62, -.25), (2.95, 1), (3.95, 1), (4.2, 0)]); croc = cle(t, [(4.15, 0), (4.4, 1), (4.85, 1), (5.1, 0)])
    m = lisse((t - 1.4) / .6) * (1 - lisse((t - 5.1) / .35)); X['corps'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = tuple(u + (v - u) * m for u, v in zip(X['vert'], X['bleu']))
    X['tout'].rotation_euler = (R(9) * courbe + R(-5) * hurle + R(7) * croc, R(2.2) * tr, R(3) * sin(a) + R(3) * tr); X['tout'].location = (.012 * tr, -.12 * croc, 0); q = 1 + .02 * sin(t * 40) * spasme; X['tout'].scale = (q + .03 * courbe, q + .03 * courbe, 1 / q - .05 * courbe + .03 * hurle)
    pli = (R(-13) * leve + R(16) * courbe + R(-19) * hurle + R(9) * croc, R(3) * tr + R(3) * sin(t * 9) * hurle, R(-16) * leve * (1 - m) + R(5) * tr + R(6) * sin(a))
    X['tete'].rotation_euler = pli; X['loup'].rotation_euler = pli; s = max(.001, loup) * (1 + .05 * croc); X['loup'].scale = (s, s, s); X['tete'].scale = (1 if loup < .97 else .9,) * 3; X['col'].scale = (max(.001, 1 - m),) * 3 if m > .02 else (1,) * 3
    s = cle(t, [(1.75, 0), (2.05, 1.18), (2.3, 1), (5.05, 1), (5.35, 0)]); X['queue'].scale = (max(.001, s),) * 3; X['queue'].rotation_euler = (0, R(9) * sin(t * 2 * pi / 1.2) * min(1, s), 0)
    # le chapeau saute quand les oreilles percent, et retombe à la fin
    v = max(0, t - 1.45); z = 5.2 * v - 1.2 * v * v if t < 3 else 0; c = X['chapeau']; r = lisse((t - 5.3) / .42)
    if t < 1.45: c.location = Vector((0, -math.sin(pli[0]) * .6, .02 * abs(tr))); c.rotation_euler = pli; c.scale = (1,) * 3
    elif t < 2.6: c.location = (.75 * v, 0, z); c.rotation_euler = (R(-160) * v, R(210) * v, 0); c.scale = (1,) * 3
    elif t < 5.3: c.scale = (.001,) * 3
    else: c.scale = (1,) * 3; c.location = (0, 0, 2.4 * (1 - r) ** 2 + .07 * abs(sin((t - 5.72) * 14)) * math.exp(-(t - 5.72) * 11) * (t > 5.72)); c.rotation_euler = (0, R(24) * (1 - r), 0)
    for k, o in enumerate(X['touffes']):          # la fourrure gicle
        q = (t - 1.55 - .03 * (k % 5)) / .95; g = 2 * pi * k * .382; o.scale = (max(.001, 1.1 * (1 - q * q)) if 0 < q < 1 else .001,) * 3; q = max(0, min(1, q))
        o.location = (cos(g) * (.35 + 1.0 * q), -.35 - .5 * q, 1.45 + .35 * sin(g) + 1.1 * q - 2.1 * q * q); o.rotation_euler = (5 * q + g, 4 * q + k, g)


if __name__ == '__main__':
    os.makedirs(A.W + 'out/transformation', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['transformation'] = (monte, P.L)
    T.rendre('loup-garou', 'transformation', w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in range(DEB, N, PAS):
        f = A.W + 'out/transformation/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / N); S.render.filepath = f; r0(write_still=True)
