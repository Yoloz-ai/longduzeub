# Les trois dernières cartes animées (voir vivant.py) : l'ours du montreur, l'enfant sauvage, le mercenaire.
# Ce sont les pions de personnages.py, mêmes formes et mêmes couleurs, tête en or sans yeux : on les anime, on ne les redessine pas (demandé).
from vivant import *
from cartes_village import Bouche
import bmesh
from mathutils.bvhtree import BVHTree
from mains import ROULE

RAYON = [(0, .63), (.14, .63), (.2, .585), (.25, .54), (.36, .445), (.56, .35), (.8, .28), (1.0, .23), (1.1, .24), (1.2, .21)]   # le profil du pion (styles.corps)
def rayon(z): return next((a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]) for a, b in zip(RAYON, RAYON[1:]) if a[0] <= z <= b[0]), .21)
def demi(r, l, m, s, z, haut, fond):   # une boule coupée à plat à la hauteur z : on garde le haut ou le bas, la coupe est de la couleur « fond »
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=96, v_segments=48, radius=r)
    for v in b.verts: v.co = Vector((v.co.x * s[0] + l[0], v.co.y * s[1] + l[1], v.co.z * s[2] + l[2]))
    g = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_outer=not haut, clear_inner=haut); bmesh.ops.contextual_create(b, geom=[e for e in g['geom_cut'] if isinstance(e, bmesh.types.BMEdge)])
    me = bpy.data.meshes.new('demi'); b.to_mesh(me); b.free(); me.materials.append(m); me.materials.append(fond)
    for p in me.polygons: p.use_smooth = len(p.vertices) < 5; p.material_index = int(len(p.vertices) > 5)
    o = bpy.data.objects.new('demi', me); bpy.context.collection.objects.link(o); O.append(o); return o

# ---- L'ours du montreur : calme, il flaire à gauche, à droite ; il se fige, montre les crocs et gronde, puis se calme
GUEULE = 1.425
def monte_ours():
    P.corps('#6b4428'); X['c'] = Corps(O[:]); n = len(O); P.col(mat('#8a5630', .6)); X['collier'] = X['c'].suit(1.16, O[n:]); f = T.base_mat('#8c8f98', .3, .9, .3); X['maillons'] = []
    for k in range(6):   # la chaîne part du milieu du collier et pend sur le ventre, un anneau au bout
        n = len(O); z = 1.05 - .088 * k; b = k == 5; tor(.085 if b else .05, .02 if b else .0145, (0, 0, z), f, FX if k % 2 == 0 or b else (R(90), 0, R(62))); O[-1].scale = (1, 1, 1) if b else (.72, 1.12, 1); X['maillons'].append((X['c'].suit(z, [pivot((0, 0, z), O[n:])]), z))
    n = len(O); h, c = mat('#6b4428', .6), mat('#c79a6c', .6); sph(.46, (0, 0, 1.56), h); X['or_'] = []; X['yeux'] = []; fond = mate('#1c070a', .8); iv = IVO()
    for s in (1, -1):
        k = len(O); sph(.16, (s * .36, .02, 1.92), h); sph(.09, (s * .36, -.11, 1.93), mat('#c79a6c', .7)); X['or_'].append(pivot((s * .28, .02, 1.82), O[k:])); k = len(O); sph(.05, (s * .17, -.42, 1.66), NOIR()); X['yeux'].append(pivot((s * .17, -.42, 1.66), O[k:]))
    l, s = (0, -.36, 1.44), (1.1, .9, .8); k = len(O); demi(.21, l, c, s, GUEULE, True, fond); w = len(O)
    for x, y, h_, r in ((.105, -.475, .085, .024), (-.105, -.475, .085, .024), (.045, -.515, .038, .016), (-.045, -.515, .038, .016)): cyl(r, h_, (x, y, GUEULE - h_ / 2), iv, (pi, 0, 0), 0, r2=.002)   # les crocs : gueule fermée, ils sont cachés dans le museau
    X['dents'] = [pivot((0, -.47, GUEULE), O[w:])]; j = len(O); sph(.075, (0, -.54, 1.51), NOIR(), (1.2, .8, .8)); X['truffe'] = pivot((0, -.5, 1.51), O[j:]); X['haut'] = pivot((0, -.2, 1.5), [o for o in O[k:] if o.parent is None])
    k = len(O); demi(.21, l, c, s, GUEULE, False, fond); sph(.1, (0, -.37, GUEULE - .012), mate('#a8485a', .8), (.95, 1.15, .22)); w = len(O); [cyl(.02, .065, (x, -.49, GUEULE + .0325), iv, (0, 0, 0), 0, r2=.002) for x in (.075, -.075)]; X['dents'].append(pivot((0, -.47, GUEULE), O[w:])); X['jaw'] = pivot((0, -.17, GUEULE), [o for o in O[k:] if o.parent is None])
    X['tete'] = X['c'].suit(1.2, O[n:])
def pose_ours(t):
    leve = cle(t, [(.25, 0), (.8, 1), (2.75, .9), (3.05, 0)]); cote = cle(t, [(.5, 0), (1.05, -1), (1.65, -1), (2.15, 1), (2.75, 1), (3.0, 0)]); sniffe = (cle(t, [(.9, 0), (1.05, 1), (1.6, 1), (1.75, 0)]) + cle(t, [(2.1, 0), (2.25, 1), (2.7, 1), (2.82, 0)])) * sin(t * 2 * pi * 4.2)
    fige = cle(t, [(2.95, 0), (3.1, 1), (5.9, 1), (6.7, 0)]); g = cle(t, [(3.5, 0), (3.85, .35), (4.15, 1), (5.3, 1), (5.75, .2), (6.1, 0)]); tr = g * sin(t * 2 * pi * 12); souffle = coup(t, 6.15, .9)
    respirer(t, k=.006); X['tout'].location = (.003 * tr, 0, 0); X['c'].plier(5 * cote * leve, 4 * leve - 8 * fige - 7 * g + 3 * souffle, 1 + .035 * leve - .035 * fige + .03 * g + .02 * souffle); rot(X['tete'], -13 * leve + 6 * fige - 7 * g + 1.6 * sniffe + .5 * tr - 4 * souffle, 4 * cote + .7 * tr, 30 * cote)
    rot(X['haut'], -11 * g, 0, 0); rot(X['jaw'], 17 * g + 1.5 * tr + 2 * souffle, 0, 0); X['truffe'].scale = (1 + .1 * sniffe + .08 * g, 1, 1 + .07 * sniffe); cl = max(coup(t, .1, .25), coup(t, 1.75, .2), coup(t, 6.75, .3))
    for e in X['dents']: e.scale = (.8 + .2 * g, .8 + .2 * g, max(.05, min(1, g * 1.4))); montrer(e, g > .02)   # gueule fermée, les crocs sont rentrés
    for e, s in zip(X['yeux'], (1, -1)): e.scale = (1 + .25 * fige, 1, max(.12, (1 - .5 * fige) * (1 - .9 * cl))); rot(e, 0, -s * 24 * fige, 0)   # il fronce : ses yeux ronds s'écrasent et penchent
    for e, s in zip(X['or_'], (1, -1)): c = coup(t, .35, .25) if s > 0 else coup(t, 1.4, .25); rot(e, -14 * g - 4 * fige + 5 * leve, s * (-12 * c + 14 * g), 0)
    for k, (e, z) in enumerate(X['maillons']): u = k / 5; a = .05 * sin(tour(t, 3) - .5 * k) * u + .22 * u * (elan(t, 3.05, 9, 2.2) + .6 * elan(t, 4.3, 10, 2.4)) + .012 * tr * u; r = rayon(z) + .045 + .012 * (k == 5) + .02 * (k == 0); e.location = (r * sin(a), -r * cos(a), 0); rot(e, -math.degrees(math.atan2(rayon(z - .05) - rayon(z + .05), .1)), 0, math.degrees(a))
CARTES['ours-grogne'] = ('ours', monte_ours, pose_ours)

# ---- L'enfant sauvage : à l'affût, il tourne la tête d'un coup sec ; la bête monte en lui, ses cheveux se hérissent, un sourire tout en dents s'étire, puis il se reprend
class Sourire:   # un large sourire tout en dents pointues, celles du haut entre celles du bas, posé sur la rondeur de la tête
    HAUT, BAS = 8, 7
    def __init__(s): s.fond = s.nappe(mate('#1c070a', .8), 41, 7); iv = T.base_mat('#efe5cf', .28, 0, .5); s.d = [(s.nappe(iv, 13, 9), i, s.HAUT, 1) for i in range(s.HAUT)] + [(s.nappe(iv, 13, 9), i, s.HAUT, -1) for i in range(s.BAS)]
    def nappe(s, m, U, V_):
        me = bpy.data.meshes.new('s'); me.from_pydata([(0, 0, 0)] * (U * V_), [], [(j * U + i, j * U + i + 1, (j + 1) * U + i + 1, (j + 1) * U + i) for j in range(V_ - 1) for i in range(U - 1)]); me.materials.append(m); [setattr(p, 'use_smooth', True) for p in me.polygons]
        o = bpy.data.objects.new('s', me); bpy.context.collection.objects.link(o); O.append(o); return o, U, V_
    def poser(s, large, haut, courbe, z0):   # large : en degrés, de chaque côté ; haut : l'ouverture ; courbe : les coins remontent
        def point(u, v, e): z = z0 + courbe * u * u + (v - .5) * haut * max(0, 1 - u * u) ** .5; f = (z - 1.54) / .432; q = math.sqrt(max(.02, 1 - f * f)); a = R(large * u); return ((.376 + e) * q * sin(a), -(.388 + e) * q * cos(a), z)
        def mettre(n, g): o, U, V_ = n; o.data.vertices.foreach_set('co', [c for j in range(V_) for i in range(U) for c in g(i / (U - 1), j / (V_ - 1))]); o.data.update(); o.hide_render = large < 2
        mettre(s.fond, lambda x, y: point(2 * x - 1, y, .006))
        for n, i, nb, sens in s.d:
            pas = 1.9 / nb; u0 = -.95 + pas * (i + (.5 if sens < 0 else 0))
            def dent(x, y, u0=u0, sens=sens):   # la pointe va presque jusqu'à l'autre lèvre, les bords sont un peu bombés
                b = abs(2 * x - 1); l = .9 * (1 - b ** 1.35); v = l * y; return point(u0 + pas * (.03 + .94 * x), 1 - v if sens > 0 else v, .009 + .014 * (1 - b * b) * (1 - .5 * y))
            mettre(n, dent)
def monte_sauvage():
    P.corps('#7a5a30'); X['c'] = Corps(O[:]); n = len(O); P.tete('#c08a5c', gros=1.2); h = mat('#3a2416', .8); sph(.44, (0, .08, 1.63), h); g = mat('#4f8a3c', .5); X['meches'] = []
    for a in range(-20, 201, 24): k = len(O); cyl(.13, .34, (0, 0, .0), h, (0, 0, 0), .02, r2=.0); X['meches'].append((A.group((0, 0, 0), (.46 * cos(R(a)), .1, 1.66 + .44 * sin(R(a))), 1, O[k:]), 90 - a))
    for x in (-.3, -.15, 0, .15, .3): sph(.1, (x, .055 - math.sqrt(.387 ** 2 - x * x), 1.84), g, (.8, .4, 1.2)); O[-1].rotation_euler = (R(-18), 0, math.asin(x / .387))
    X['sourire'] = Sourire()
    X['tete'] = X['c'].suit(1.2, O[n:]); n = len(O); P.baton('#7a4a2a', 0, 2.0, y=0); cyl(.1, .32, (0, 0, 2.1), mat('#8d9096', .6), bev=0, r2=0); m = main_(T.peau(), 'tient', 1.12); m.location = (0, -.01, .78); X['lance'] = A.group((0, 0, 0), (.83, -.42, 0), 1, O[n:])
def pose_sauvage(t):
    bas = cle(t, [(.15, .35), (.7, 1), (3.1, 1), (3.5, .6), (5.1, .8), (5.9, .15), (6.6, .15), (7.4, .35)]); sec = cle(t, [(.75, 0), (.87, -1), (1.55, -1), (1.67, 1), (2.45, 1), (2.57, 0)]); penche = cle(t, [(2.6, 0), (2.8, 1), (3.15, 1), (3.4, 0)])
    m = cle(t, [(3.35, 0), (4.0, 1), (4.95, 1), (5.45, 0)]); lutte = cle(t, [(3.2, 0), (3.5, 1), (4.0, .5), (4.8, .5), (5.2, 1), (5.55, 0)]); tr = lutte * sin(t * 2 * pi * 11); rale = cle(t, [(3.85, 0), (4.1, 1), (4.85, 1), (5.15, 0)]); secoue = coup(t, 5.15, .75) * sin((t - 5.15) * 2 * pi * 4.2); cal = cle(t, [(5.9, 0), (6.3, 1), (6.9, 1), (7.3, 0)])
    vif = sum(elan(t, a, 30, 9) * s for a, s in ((.87, -1), (1.67, 1), (2.57, -1)))
    respirer(t, k=.008 + .006 * m); X['tout'].location = (.004 * tr, 0, 0); X['c'].plier(5 * sec + 3 * vif + 1.2 * tr, -13 * bas - 8 * rale + 3 * cal, 1 - .15 * bas + .09 * rale); rot(X['tete'], 9 * bas - 9 * rale + 4 * cal + 1.2 * tr, 13 * penche + 4 * vif + 2 * tr + 3 * secoue, 36 * sec + 5 * vif + 20 * secoue)
    for k, (e, a) in enumerate(X['meches']): w = 1.5 * sin(tour(t, 3) + k) + 4 * vif + 5 * secoue * sin(k); rot(e, 0, a + w); e.scale = (1, 1, 1 + .22 * m + .04 * tr)
    k = cle(t, [(3.7, 0), (4.15, 1), (4.95, 1), (5.3, 0)]); X['sourire'].poser(31 * k ** .5, .012 * min(1, 8 * k) + .118 * k ** 1.6 + .005 * tr * k, .075 * k ** .5, 1.365)   # le sourire s'étire d'un coin à l'autre, puis se referme
    rot(X['lance'], -2 * bas, 1.5 - 2 * rale + .8 * tr, 0)
CARTES['sauvage-bete'] = ('sauvage', monte_sauvage, pose_sauvage)

# ---- Le mercenaire : sans la regarder, il fait rouler une pièce d'un doigt à l'autre ; il se tourne vers nous, un petit sourire froid, et ses doigts ne s'arrêtent pas
class Jongle:   # une main dont chaque doigt se lève tout seul, et la pièce qui bascule de l'un à l'autre. Repère de la main : doigts vers -y, dos vers +z
    R_, E, Y_ = .057, .009, -.052   # le rayon de la pièce, la moitié de son épaisseur, l'endroit des doigts où elle passe
    def __init__(s, peau, metal, k):
        m = main_(peau, 'roule'); s.o = m.children_recursive[0]; me = s.o.data; v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); s.v = v = v.reshape(-1, 3).astype(float)
        u = np.clip((.012 - v[:, 1]) / .045, 0, 1); d = np.stack([-np.abs(v[:, 0] - x) / .0035 for x in ROULE], 1); d = np.exp(d - d.max(1, keepdims=True)); pouce = np.clip((-.048 - v[:, 2]) / .012, 0, 1) * (v[:, 0] < -.055) * (v[:, 1] > -.05); s.w = d / d.sum(1, keepdims=True) * (u * u * (3 - 2 * u) * (1 - pouce))[:, None]
        s.f = [tuple(p.vertices) for p in me.polygons]; n = len(O); cyl(s.R_, 2 * s.E, (0, 0, 0), metal, bev=.003); [tor(s.R_ - .009, .0035, (0, 0, z), metal) for z in (-s.E, s.E)]; [A.box(q, (0, 0, z), metal, .0015) for z in (-s.E, s.E) for q in ((.058, .011, .006), (.011, .058, .006))]; s.piece = A.group((0, 0, 0), (0, 0, 0), 1, O[n:]); s.e = A.group((0, 0, 0), (0, 0, 0), k, [m, s.piece]); s.e.rotation_mode = 'XYZ'
        a = np.linspace(0, 2 * pi, 40, endpoint=False); s.q = np.array([(q * np.cos(b) * s.R_, q * np.sin(b) * s.R_, z) for q, e in ((.3, .013), (.6, .013), (.9, .013), (1, .01)) for b in a for z in (-e, e)])
    def poser(s, p):   # p : où en est la pièce, de 0 (index) à 3 (petit doigt)
        i = min(2, int(p)); f = p - i; leve = [0.] * 4; b = sin(pi * f)
        for j in range(4): leve[j] = 24 * b * (1 - f) ** .5 * (j == i) - 15 * b * (j == i + 1) * (1 - f) + 17 * b * f * (j == i + 1) - 5 * b * (j == i + 2) + 7 * b * (j == i - 1)
        co = s.v.copy(); y, z = s.v[:, 1], s.v[:, 2]; h = .012
        for j, g in enumerate(leve): a = -R(g); w = s.w[:, j]; co[:, 1] += w * (h + (y - h) * np.cos(a) - z * np.sin(a) - y); co[:, 2] += w * ((y - h) * np.sin(a) + z * np.cos(a) - z)
        s.o.data.vertices.foreach_set('co', co.ravel().astype('f4')); s.o.data.update()
        x = ROULE[i] + (ROULE[i + 1] - ROULE[i]) * f; th = pi * (i + f); pente = -R(sum(leve[j] * max(0, 1 - abs(x - ROULE[j]) / .064) for j in range(4))) * abs(math.cos(th)); M = np.array(Matrix.Rotation(pente, 3, 'X') @ Matrix.Rotation(th, 3, 'Y')); q = s.q @ M.T + np.array((x, s.Y_, 0)); bas = -1.
        peau = BVHTree.FromPolygons(co.tolist(), s.f)   # elle se pose sur la peau, ou descend entre deux doigts : juste assez haut pour ne toucher personne
        for a in q: c = peau.ray_cast(Vector((a[0], a[1], .5)), Vector((0, 0, -1)))[0]; bas = bas if c is None else max(bas, c.z - a[2] + .001)
        s.piece.location = (x, s.Y_, bas); s.piece.rotation_mode = 'QUATERNION'; s.piece.rotation_quaternion = Matrix(M.tolist()).to_quaternion()
def monte_mercenaire():
    P.corps('#4b4038'); X['c'] = Corps(O[:]); n = len(O); tor(.35, .027, (0, 0, .6), mat('#5a361c', .5)); O[-1].scale = (1, 1, 1.5); A.box((.12, .03, .1), (0, -.383, .6), OR(), .02, (R(-16), 0, 0)); A.box((.065, .035, .045), (0, -.389, .6), mate('#2a1a10'), .01, (R(-16), 0, 0)); X['ceinture'] = X['c'].suit(.6, O[n:])
    n = len(O); ext([(-.055, 0), (.055, 0), (.045, -.28), (0, -.4), (-.045, -.28)], .045, (0, 0, 0), mate('#33200f', .5), .015); A.box((.13, .06, .035), (0, 0, 0), OR(), .012); A.box((.2, .05, .04), (0, 0, .05), FER(), .015); cyl(.026, .15, (0, 0, .14), mat('#6b1d1d', .5), bev=.008); sph(.04, (0, 0, .235), OR())   # la dague dans son fourreau, à la hanche
    a = R(48); X['dague'] = A.group((0, 0, 0), (.415 * sin(a), -.415 * cos(a), .6), 1, O[n:]); X['dague'].rotation_euler = (Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(R(-30), 3, 'X')).to_euler(); bpy.context.view_layer.update(); X['hanche'] = X['c'].suit(.6, [X['dague']])
    n = len(O); P.tete('#c98e68'); T.cheveux('#1d1310'); b = mat('#b3262d', .6); tor(.365, .075, (0, .005, 1.765), b, (R(-8), 0, 0)); sph(.12, (.39, .1, 1.75), b); sph(.1, (-.15, -.37, 1.57), NOIR(), (1, .5, 1)); tube([(.385 * k_ * sin(R(a_)), -.397 * k_ * cos(R(a_)), z_) for a_, z_ in ((-72, 1.71), (-45, 1.675), (-20, 1.62), (5, 1.56), (30, 1.49), (55, 1.42), (78, 1.36)) for k_ in (math.sqrt(1 - ((z_ - 1.54) / .432) ** 2),)], .016, NOIR()); X['bouche'] = Bouche(False); X['tete'] = X['c'].suit(1.2, O[n:])
    X['jongle'] = Jongle(T.peau(), FER(), 1.36); X['main'] = X['jongle'].e
def pose_mercenaire(t):
    fixe = cle(t, [(3.35, 0), (3.75, 1), (6.1, 1), (6.75, 0)]); rit = cle(t, [(3.95, 0), (4.4, 1), (5.8, 1), (6.2, 0)]); sec = elan(t, 3.72, 13, 5); hoche = coup(t, 4.95, .5)
    respirer(t); X['c'].plier(4 - 6 * fixe + 1.5 * sin(tour(t, 1)) * (1 - fixe), 4 * (1 - fixe) - 9 * fixe - 2 * sec, 1 + .012 * fixe); rot(X['tete'], -4 * (1 - fixe) + 8 * fixe + 3 * hoche, 6 * (1 - fixe) - 7 * rit, 31 * (1 - fixe) + 2 * sec)
    X['bouche'].poser(max(.5, 11 * rit), .011, .03 * rit, 1.335, 3)
    for k, (q, _, _) in enumerate(X['bouche'].l): q.hide_render = rit < .04 or k > 0
    X['extra'] = dict(raye=(lisse((t - 4.55) / .13), lisse((t - 4.8) / .13), 1 - lisse((t - 6.5) / .8)))   # derrière lui, l'avis est barré (carte_film.py)
    # la pièce : deux allers-retours, un doigt après l'autre, avec un petit arrêt au bout ; la main penche du côté où elle va
    n, u = divmod(t % DUREE / (DUREE / 4), 1); u = min(3, u * DUREE / 4 / .56); i = min(2, int(u)); f = u - i; p = i + lisse(f); p = 3 - p if n % 2 else p
    X['jongle'].poser(p); X['main'].location = (-.8, -.5, 1.06 + .012 * sin(tour(t, 2)) + .014 * sin(pi * f)); rot(X['main'], 38 + 3 * sin(pi * f), 9 * (p - 1.5) / 1.5, 12)
CARTES['mercenaire-piece'] = ('mercenaire', monte_mercenaire, pose_mercenaire)
