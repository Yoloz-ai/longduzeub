# Un à-coup vers le bas casse le fusil et éjecte les douilles, le chasseur glisse deux cartouches, remonte le fusil d'un coup sec, vise, et un reflet file sur le canon, dans sa carte. La fin rejoint le début.
#   STYLE=laque python fusil.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/fusil/0000.png, … sans fond. Ensuite : chaudron_carte.py … chasseur-fusil
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T
from studio import *
w, h, sp, N, DEB, PAS = map(int, sys.argv[1:7]); X = {}


def monte():
    P.corps('#6b4326'); P.col('#c23b32'); P.tete('#e0a67c'); P.cheveux('#7d4420'); A.sph(.36, (0, -.09, 1.36), P.mat('#7d4420', .8), (1, .95, .8))
    n = len(O); P.bord('#3f5a34', 1.82, .62); A.tube([(.3, -.1, 1.95), (.45, -.05, 2.25), (.62, .05, 2.42)], .045, P.mat('#c23b32', .6)); X['chapeau'] = A.group(items=O[n:])
    X['corps'] = A.group(items=O[:])
    acier = T.base_mat('#8d97ab', .12, 1, 1); bois = T.bois('#8a4a22'); dore = T.mat('#d9a55a', .2, 1)
    # la crosse : son origine est la charnière ; le canon pivote dessus
    n = len(O); A.ext(rnd([(-.04, .07), (.2, .07), (.34, .03), (.86, -.1), (.88, -.36), (.78, -.38), (.36, -.13), (.2, -.09), (-.04, -.08)], .03), .13, (0, 0, 0), bois, .035)
    A.box((.26, .15, .17), (.06, 0, 0), acier, .03); A.tor(.07, .013, (.17, 0, -.14), dore, (R(90), 0, 0)); A.box((.05, .035, .1), (.2, 0, .1), dore, .012, (0, R(-28), 0)); A.cyl(.035, .17, (.03, 0, 0), dore, (R(90), 0, 0), .008); X['crosse'] = A.group(items=O[n:])
    n = len(O)
    for y in (-.052, .052): A.cyl(.05, 1.18, (-.62, y, .025), acier, (0, R(90), 0), .008)
    for x in (-1.17, -.72): A.box((.045, .23, .13), (x, 0, .025), dore, .018)
    A.box((.5, .16, .09), (-.33, 0, -.05), bois, .035); A.sph(.02, (-1.18, 0, .1), dore); X['canon'] = A.group(items=O[n:]); X['canon'].parent = X['crosse']
    laiton = T.mat('#e6b04a', .18, 1); rouge = T.base_mat('#d1304a', .25, 0, 1); X['cartouches'] = []; X['douilles'] = []; vide = T.base_mat('#7a1c2c', .5, 0, .3)
    for k in range(2): n = len(O); A.cyl(.045, .2, (0, 0, 0), rouge, (0, R(90), 0), .012); A.cyl(.05, .05, (.1, 0, 0), laiton, (0, R(90), 0), .01); X['cartouches'].append(A.group(items=O[n:]))
    for k in range(2): n = len(O); A.cyl(.045, .2, (0, 0, 0), vide, (0, R(90), 0), .012); A.cyl(.05, .05, (.1, 0, 0), laiton, (0, R(90), 0), .01); X['douilles'].append(A.group(items=O[n:]))
    # l'éclat au bout du canon : une étoile à quatre branches
    P4 = [((.2 if k % 2 == 0 else .028) * sin(pi * k / 4), (.2 if k % 2 == 0 else .028) * cos(pi * k / 4)) for k in range(8)]
    A.ext(P4, .012, (0, 0, 0), T.base_mat('#fff2c4', .3, 0, 0, 9), .002); X['etoile'] = O[-1]
    q = bpy.data.lights.new('eclat', 'POINT'); q.color = lin('#ffd890')[:3]; q.shadow_soft_size = .15; o = bpy.data.objects.new('eclat', q); bpy.context.collection.objects.link(o); X['lampe'] = o
    poser(0)


def lisse(x): x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)
def cle(t, l):                                    # valeur au temps t d'une liste (temps, valeur), en douceur
    for (a, u), (b, v) in zip(l, l[1:]):
        if t <= b: return u + (v - u) * lisse((t - a) / (b - a)) if t >= a else u
    return l[-1][1]


def poser(T_):
    t = T_ * 6; a = 2 * pi * T_; vis = cle(t, [(2.15, 0), (2.75, 1), (5.1, 1), (5.85, 0)])           # 0 : devant lui, 1 : il vise
    ouvert = cle(t, [(.22, 0), (.42, 1), (2.15, 1), (2.38, 0)]); choc = sum(f * math.exp(-max(0, t - q) * 8) * (t > q) * sin((t - q) * 30) for q, f in ((.4, -1.5), (2.38, 1))); chute = cle(t, [(.12, 0), (.42, 1), (.95, .45), (2.1, .45), (2.5, 0)])
    c = X['crosse']; c.location = (.21 + .02 * sin(a) + .03 * vis, -.82 - .1 * vis, .9 + .4 * vis - .17 * chute + .035 * choc + .012 * sin(2 * a))
    c.rotation_euler = (R(-8) * (1 - vis), R(16) - R(13) * vis + R(14) * ouvert + R(3) * choc, R(6) + vis * (R(27) + R(11) * sin((t - 2.75) * 2.4)))
    X['canon'].rotation_euler = (0, R(-40) * ouvert, 0)
    for k, o in enumerate(X['cartouches']):         # elles arrivent d'en haut et entrent dans les canons ouverts
        u = lisse((t - .85 - .36 * k) / .42); v = lisse((t - 1.29 - .36 * k) / .22); vu = 0 < u and t < 2.3; m = c.matrix_basis @ X['canon'].matrix_basis; b = m @ Vector((.16 - .2 * v, -.052 if k == 0 else .052, .025))
        o.location = b + Vector((.12, -.1, .55)) * (1 - u); o.rotation_euler = (c.rotation_euler.x, (m.to_euler().y) + R(150) * (1 - u), c.rotation_euler.z); o.scale = (max(.001, min(1, u * 5)) if vu else .001,) * 3
    for k, o in enumerate(X['douilles']):          # les vides sautent en l'air en tournant et retombent
        q = (t - .4 - .05 * k) / 1.; m = c.matrix_basis @ X['canon'].matrix_basis if q <= 0 else X['depart']; X['depart'] = m; b = m @ Vector((.0, -.052 if k == 0 else .052, .025)); o.scale = (1 if 0 < q < 1 and q > .02 else .001,) * 3
        q = max(0, q); o.location = b + Vector((.55 * q + .5 * k * q, -.55 * q, 2.5 * q - 3.6 * q * q)); o.rotation_euler = (3 * q + k, R(-30) + 11 * q, 4 * q * (1 - 2 * k))
    X['corps'].rotation_euler = (R(2) * sin(a) + R(7) * chute + R(-4) * vis, R(-3) * vis + R(2) * choc, R(4) * sin(a) + R(13) * vis); X['chapeau'].location = (0, 0, .05 * abs(choc) + .0)
    X['chapeau'].rotation_euler = (R(4) * vis, R(1.5) * sin(2 * a), 0)
    g = max(0, 1 - abs(t - 3.5) / .34); bpy.context.view_layer.update(); p = X['canon'].matrix_world @ Vector((-1.2, 0, .06)); X['etoile'].location = p + Vector((0, -.12, 0)); X['etoile'].rotation_euler = (R(90), R(50) * (t - 3.5), 0); X['etoile'].scale = (max(.001, lisse(g) * 1.25),) * 3
    X['lampe'].location = p + Vector((0, -.25, .1)); X['lampe'].data.energy = 26 * lisse(g)


if __name__ == '__main__':
    os.makedirs(A.W + 'out/fusil', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['fusil'] = (monte, P.V)
    T.rendre('loup-garou', 'fusil', w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in range(DEB, N, PAS):
        f = A.W + 'out/fusil/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / N); S.render.filepath = f; r0(write_still=True)