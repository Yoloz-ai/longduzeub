# Le grand méchant loup de sa carte : bonnet sur la tête, il ferme les yeux et joue la mère-grand endormie ; un œil s'ouvre, puis l'autre ; il se penche vers nous, se lèche les babines et reprend sa pose. La fin rejoint le début (7,5 secondes).
#   STYLE=laque python mere_grand.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/grand-babines/0000.png, … sans fond. Ensuite : chaudron_carte.py … grand-babines
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, betes as B
from studio import *
from lanterne import lisse, cle
w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); X = {}; SORTIE = os.environ.get('SORTIE', A.W + 'out/'); DUREE = 7.5
RA, RB = 26, 24   # la langue : anneaux le long, points autour

def monte():
    X['yeux'] = []; X['oreilles'] = []; g0, o0 = B.group, B.oeil
    def group(rot=(0, 0, 0), loc=(0, 0, 0), s=1, items=None):
        e = g0(rot, loc, s, items)
        if abs(loc[2] - .42) < 1e-6: X['oreilles'].append(e)
        return e
    def oeil(*a): n = len(O); o0(*a); X['yeux'].append(O[n:])
    def plus():
        b = A.IV(); ro = A.mat('#e58aa0', .4); n = len(O); sph(.085, (0, .03, .1), ro); pompon = g0((0, 0, 0), (0, .12, .76), 1, O[n:])
        sph(.36, (0, .12, .62), b, (1.0, .85, .6)); tor(.34, .05, (0, .07, .6), ro, (R(-14), 0, 0)); X['pompon'] = pompon
        sph(.14, (0, -.49, .19), A.mat('#4a0f1a', .45), (.98, 1.2, .5)); X['fond'] = O[-1]; sph(.15, (0, -.5, .15), A.mat('#d9b48c', .55), (.95, 1.2, .32)); X['machoire'] = O[-1]
        me = bpy.data.meshes.new('langue'); me.from_pydata([(0, 0, 0)] * (RA * RB), [], [(i * RB + j, i * RB + (j + 1) % RB, (i + 1) * RB + (j + 1) % RB, (i + 1) * RB + j) for i in range(RA - 1) for j in range(RB)]); me.materials.append(A.mat('#e0506a', .3, 0, .4))
        for p in me.polygons: p.use_smooth = True
        X['clos'] = []; noir = A.mat('#0d0d10', .3)   # les yeux fermés : un trait courbe d'endormi
        for q in (1, -1): tube([(q * .075, -.425, .452), (q * .11, -.424, .424), (q * .165, -.41, .41), (q * .225, -.373, .42), (q * .268, -.333, .45)], .017, noir); X['clos'].append(O[-1])
        X['langue'] = bpy.data.objects.new('langue', me); bpy.context.collection.objects.link(X['langue']); O.append(X['langue'])
    B.group, B.oeil = group, oeil
    P.corps('#6a3324'); ext(rnd([(-.3, .18), (.3, .18), (.0, -.42)], .05), .07, (0, -.4, .95), A.IV(), .03, (R(74), 0, 0)); P.col(A.IV(), 1.14, .27, .07); corps = O[:]
    c = B.tete('#7a3b2a', '#d9b48c', '#ff8a00', gueule=False, k=.97, pos=(0, 0, .36), plus=plus); X['tete'] = A.group((0, 0, 0), (0, 0, 1.2), 1, [c]); X['tout'] = A.group(items=corps + [X['tete']])
    B.group, B.oeil = g0, o0; X['tailles'] = [[tuple(o.scale) for o in l] for l in X['yeux']]; poser(0)

def tirer(sort, x):   # la langue : elle sort de la gueule, remonte devant le museau et passe d'un côté à l'autre
    p0 = Vector((.3 * x, -.5, .165)); p2 = Vector((x, -.6 - .27 * cos(3.2 * x), .15 + .17 * sort)); p2 = p0.lerp(p2, sort); p1 = Vector((.8 * x, -.62 - .4 * sort, .1 + .05 * (1 - sort))); V = X['langue'].data.vertices
    for i in range(RA):
        u = i / (RA - 1); p = p0 * (1 - u) ** 2 + p1 * 2 * u * (1 - u) + p2 * u * u; d = ((p1 - p0) * (1 - u) + (p2 - p1) * u).normalized(); dehors = (p - Vector((0, -.4, .3))).normalized(); cote = d.cross(dehors).normalized(); ep = cote.cross(d)
        r = math.sqrt(max(0, 1 - max(0, (u - .62) / .38) ** 2)); l = .085 * r * (1 - .12 * u) + .0005; e = .026 * r + .0005
        for j in range(RB):
            g = 2 * pi * j / RB; V[i * RB + j].co = p + cote * l * cos(g) + ep * (e * sin(g) - .012 * r * math.exp(-(cos(g) / .25) ** 2) * (1 if sin(g) > 0 else 0))
    X['langue'].data.update()

def poser(T_):
    t = T_ * DUREE; a = 2 * pi * T_
    dort = cle(t, [(.7, 0), (1.35, 1), (3.0, 1), (3.35, .75), (4.0, 0)])   # il joue la mère-grand
    oeil1 = 1 - .96 * cle(t, [(.75, 0), (1.15, 1), (2.95, 1), (3.15, 0)]); oeil2 = 1 - .96 * cle(t, [(.7, 0), (1.1, 1), (3.65, 1), (3.82, 0)])
    guette = cle(t, [(2.95, 0), (3.2, 1), (3.65, 1), (4.0, 0)]); penche = cle(t, [(3.85, 0), (4.45, 1), (5.95, 1), (6.8, 0)])
    gueule = cle(t, [(4.15, 0), (4.55, 1), (5.7, 1), (6.05, 0)]); sort = cle(t, [(4.5, 0), (4.8, 1), (5.45, 1), (5.75, 0)]); x = cle(t, [(4.6, -.17), (4.8, -.17), (5.5, .17), (9, .17)])
    ravi = cle(t, [(4.75, 0), (5.1, 1), (5.7, 1), (6.1, 0)]); clin = cle(t, [(6.45, 0), (6.52, 1), (6.59, 0)])
    s = 1 + .008 * sin(4 * a) * (1 - dort) + .02 * dort * sin((t - 1.35) * 3.6)
    X['tout'].scale = (s, s, 2 - s); X['tout'].location = (0, -.06 * penche, 0); X['tout'].rotation_euler = (R(1.5) * penche, R(-1.2) * dort, R(2) * sin(a) + R(4) * penche)
    X['tete'].rotation_euler = (R(9) * dort + R(2) * dort * sin((t - 1.35) * 3.6) + R(8) * penche - R(6) * ravi + R(1.5) * sin(2 * a) * (1 - dort), R(-11) * dort + R(3) * ravi * sin((t - 4.75) * 6), R(-6) * dort + R(9) * guette + R(9) * penche + R(3) * sin(a))
    for k, v in ((0, oeil1), (1, oeil2)):
        v *= (1 - .95 * clin) * (1 + .3 * guette * (k == 0) + .12 * penche - .42 * ravi)
        X['clos'][k].hide_render = v > .16
        for o, q in zip(X['yeux'][k], X['tailles'][k]): o.scale = (q[0], q[1] * max(.05, v), q[2]); o.hide_render = v <= .16
    for k, o in enumerate(X['oreilles']):
        c = 1 if k == 0 else -1; o.rotation_euler = (R(4) + R(10) * dort, c * R(20 + 13 * dort - 5 * penche) + c * R(-8) * guette * (k == 0), 0)
    X['pompon'].rotation_euler = (R(-10) * dort + R(8) * penche * cos((t - 3.85) * 5) * (1 - .5 * ravi), R(12) * dort + R(6) * penche * sin((t - 3.85) * 7), 0)
    X['fond'].scale = (.98, 1.2, .35 + .4 * gueule); X['machoire'].location = (0, -.5 + .02 * gueule, .165 - .1 * gueule); X['machoire'].rotation_euler = (R(13) * gueule, 0, 0)
    X['langue'].hide_render = sort < .01; tirer(sort, x)

if __name__ == '__main__':
    os.makedirs(SORTIE + 'grand-babines', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['grand-babines'] = (monte, P.L)
    T.rendre('loup-garou', 'grand-babines', w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in (map(int, os.environ['SEULES'].split(',')) if os.environ.get('SEULES') else range(DEB, NB, PAS)):
        f = SORTIE + 'grand-babines/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB); S.render.filepath = f; r0(write_still=True)
