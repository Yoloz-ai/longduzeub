# Le grand méchant loup de sa carte, mal déguisé en mère-grand (un petit bonnet de travers entre les oreilles, des lunettes tordues, une bavette à carreaux) : il ferme les yeux et joue la mère-grand endormie ; un œil s'ouvre, puis l'autre ; il se penche vers nous, ses crocs sortent, il se lèche les babines et reprend sa pose. La fin rejoint le début (7,5 secondes).
#   STYLE=laque python mere_grand.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/grand-babines/0000.png, … sans fond. Ensuite : chaudron_carte.py … grand-babines
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, betes as B
from studio import *
from lanterne import lisse, cle
w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); X = {}; SORTIE = os.environ.get('SORTIE', A.W + 'out/'); DUREE = 7.5
RA, RB = 26, 24   # la langue : anneaux le long, points autour

PROFIL = [(.2, .56), (.25, .535), (.36, .445), (.56, .35), (.8, .28), (1.0, .23), (1.12, .21)]
def rayon(z): return next((u + (v - u) * (z - p) / (q - p) for (p, u), (q, v) in zip(PROFIL, PROFIL[1:]) if z <= q), .21)
def vichy():   # de vrais carreaux : blanc, rose, rouge là où les bandes se croisent
    m = A.mat('#c8242e', .6); t, b = T.noeuds(m); b.inputs['Coat Weight'].default_value = .25; N_, L_ = t.nodes.new, t.links.new; co = N_('ShaderNodeTexCoord'); x = N_('ShaderNodeSeparateXYZ'); L_(co.outputs['Object'], x.inputs[0]); l = []
    for k in (0, 2): a = N_('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L_(x.outputs[k], a.inputs[0]); a.inputs[1].default_value = 8.5; a.inputs[2].default_value = 20.25; q = N_('ShaderNodeMath'); q.operation = 'FRACT'; L_(a.outputs[0], q.inputs[0]); g = N_('ShaderNodeMath'); g.operation = 'GREATER_THAN'; L_(q.outputs[0], g.inputs[0]); g.inputs[1].default_value = .5; l.append(g)
    p = N_('ShaderNodeMath'); p.operation = 'MULTIPLY_ADD'; L_(l[0].outputs[0], p.inputs[0]); p.inputs[1].default_value = .5; e = N_('ShaderNodeMath'); e.operation = 'MULTIPLY'; L_(l[1].outputs[0], e.inputs[0]); e.inputs[1].default_value = .5; L_(e.outputs[0], p.inputs[2])
    T.rampe(m, p, [(0, '#f6efe4'), (.5, '#e0646a'), (1, '#b3141f')]); return m
def tablier():   # une bavette arrondie, nouée au cou, bordée d'un volant blanc
    n, h = 48, 48; V = []; F = []; large = lambda v: (.2 + .1 * v) * (1 - max(0, (v - .72) / .28) ** 2.6 * .55) * (1 - max(0, (.08 - v) / .08) ** 2 * .15)
    def point(u, v, plus): z = 1.04 - .5 * v - .035 * max(0, (v - .7) / .3) * (1 - u * u) * 2; q = rayon(z) + plus; a = u * large(v) / q; return (q * sin(a), -q * cos(a), z)
    for j in range(h + 1): V += [point(i / n * 2 - 1, j / h, .035) for i in range(n + 1)]
    F = [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(h) for i in range(n)]
    me = bpy.data.meshes.new('t'); me.from_pydata(V, [], F); me.materials.append(vichy()); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); q = o.modifiers.new('so', 'SOLIDIFY'); q.thickness = .02; O.append(o)
    bord = [(-1, k / 26) for k in range(27)] + [(-1 + k / 9, 1) for k in range(1, 18)] + [(1, 1 - k / 26) for k in range(27)]; blanc = A.IV()
    tube([point(u * (1.04 + .05 * (k % 2)), v, .045 + .022 * (k % 2)) for k, (u, v) in enumerate(bord)], .026, blanc)
def monte():
    X['yeux'] = []; X['oreilles'] = []; g0, o0 = B.group, B.oeil
    def group(rot=(0, 0, 0), loc=(0, 0, 0), s=1, items=None):
        e = g0(rot, loc, s, items)
        if abs(loc[2] - .42) < 1e-6: X['oreilles'].append(e)
        return e
    def oeil(*a): n = len(O); o0(*a); X['yeux'].append(O[n:])
    def plus():
        b = A.IV(); ro = A.mat('#e58aa0', .4); n = len(O); onde = lambda k, f: lambda x, y, z: (x * (1 + f * cos(k * math.atan2(y, x))), y * (1 + f * cos(k * math.atan2(y, x))), z)
        # la charlotte : bien gonflée, froncée, un grand volant autour du visage
        lathe([(.5, .02), (.59, .09), (.62, .22), (.57, .37), (.42, .5), (.2, .57), (.001, .585)], (0, 0, 0), b, 192, onde(20, .018), sub=1)
        lathe([(.49, .03), (.55, -.005), (.63, -.03), (.68, -.02)], (0, 0, 0), b, 192, lambda x, y, z: (x, y, z + .035 * max(0, math.hypot(x, y) - .5) / .18 * cos(22 * math.atan2(y, x))), solid=.025); tor(.515, .032, (0, 0, .035), ro)
        k = len(O)   # le noeud
        for q in (1, -1): sph(.085, (q * .085, 0, 0), ro, (1.15, .5, .8)); tube([(q * .02, 0, -.02), (q * .06, -.02, -.1), (q * .1, -.01, -.16)], .024, ro)
        sph(.04, (0, -.03, 0), ro); X['pompon'] = g0((0, 0, 0), (.24, -.5, .06), 1, O[k:]); X['pompon'].rotation_mode = 'XYZ'; X['charlotte'] = g0((R(-10), R(9), 0), (.02, .03, .575), .5, O[n:])
        n = len(O); ors = A.BR()   # les lunettes, et un peu de rose aux joues
        for q in (1, -1): tor(.118, .0145, (q * .215, -.455, .515), ors, (R(66), 0, q * R(22))); tube([(q * .325, -.405, .53), (q * .45, -.24, .5), (q * .5, -.05, .45)], .012, ors)
        tube([(-.105, -.5, .5), (-.055, -.53, .455), (0, -.54, .438), (.055, -.53, .455), (.105, -.5, .5)], .0145, ors); X['lunettes'] = g0((0, R(4), 0), (0, 0, 0), 1, O[n:])   # le pont est posé sur le museau, les verres passent de chaque côté
        sph(.14, (0, -.49, .19), A.mat('#4a0f1a', .45), (.98, 1.2, .5)); X['fond'] = O[-1]; sph(.15, (0, -.5, .15), A.mat('#d9b48c', .55), (.95, 1.2, .32)); X['machoire'] = O[-1]
        me = bpy.data.meshes.new('langue'); me.from_pydata([(0, 0, 0)] * (RA * RB), [], [(i * RB + j, i * RB + (j + 1) % RB, (i + 1) * RB + (j + 1) % RB, (i + 1) * RB + j) for i in range(RA - 1) for j in range(RB)]); me.materials.append(A.mat('#e0506a', .3, 0, .4))
        for p in me.polygons: p.use_smooth = True
        X['clos'] = []; noir = A.mat('#0d0d10', .3)   # les yeux fermés : un trait courbe d'endormi
        for q in (1, -1): tube([(q * .075, -.425, .452), (q * .11, -.424, .424), (q * .165, -.41, .41), (q * .225, -.373, .42), (q * .268, -.333, .45)], .017, noir); X['clos'].append(O[-1])
        X['langue'] = bpy.data.objects.new('langue', me); bpy.context.collection.objects.link(X['langue']); O.append(X['langue'])
    B.group, B.oeil = group, oeil
    P.corps('#6a3324'); n = len(O); tablier(); A.group((0, R(4), R(-3)), (-.02, 0, .0), 1, O[n:]); lathe([(.2, 1.14), (.26, 1.13), (.34, 1.08), (.37, 1.04)], (0, 0, 0), A.IV(), 160, lambda x, y, z: (x, y, z + .05 * (math.hypot(x, y) - .2) * cos(16 * math.atan2(y, x)) * 2), solid=.03); corps = O[:]   # bavette et collerette
    X['dents'] = []; c0 = B.cyl
    def cyl_(*a, **k): n = len(O); c0(*a, **k); X['dents'].extend(O[n:])
    B.cyl = cyl_
    c = B.tete('#7a3b2a', '#d9b48c', '#ff8a00', gueule=False, k=.97, pos=(0, 0, .36), mechant=.7, plus=plus); B.cyl = c0; X['tete'] = A.group((0, 0, 0), (0, 0, 1.2), 1, [c]); X['tout'] = A.group(items=corps + [X['tete']])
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
        c = 1 if k == 0 else -1; o.rotation_euler = (R(4) + R(10) * dort, c * R(22 + 13 * dort - 5 * penche) + c * R(-8) * guette * (k == 0), 0)
    X['pompon'].rotation_euler = (R(6) * penche * cos((t - 3.85) * 5), R(5) * dort + R(7) * penche * sin((t - 3.85) * 7), R(18)); q = 1 + .03 * dort * sin((t - 1.35) * 3.6); q *= .54; X['charlotte'].scale = (q, q, .85 * q + .05 * cle(t, [(4.3, 0), (4.5, 1), (4.8, 0)]))
    for o in X['dents']: o.scale = (1, 1, .7 + .55 * gueule)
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
