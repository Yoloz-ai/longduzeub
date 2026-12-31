# Les cartes animées du village (voir vivant.py) : villageois, petite fille, ancien, idiot, corbeau, renard, détective, trappeur.
from vivant import *

# ---- La bouche peinte sur la tête dorée, qui suit sa rondeur
class Bouche:
    U, V = 41, 9
    def __init__(s, dents=True):
        s.l = [s.nappe(c, e, a) for c, e, a in (('#2a0a0e', .006, (0, 1)), ('#c8404c', .012, (.0, .36)), ('#f6f0e2', .013, (.62, 1)))][:3 if dents else 2]
    def nappe(s, c, e, a):
        me = bpy.data.meshes.new('b'); me.from_pydata([(0, 0, 0)] * (s.U * s.V), [], [(j * s.U + i, j * s.U + i + 1, (j + 1) * s.U + i + 1, (j + 1) * s.U + i) for j in range(s.V - 1) for i in range(s.U - 1)]); me.materials.append(mate(c, .5)); [setattr(p, 'use_smooth', True) for p in me.polygons]
        o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o); O.append(o); return o, e, a
    def poser(s, large, haut, courbe, z0=1.44, tour_=0):   # large en degrés, haut : l'ouverture, courbe > 0 : il sourit
        for k, (o, e, (a, b)) in enumerate(s.l):
            l = []; m = 1 - .1 * (k > 0)
            for j in range(s.V):
                v = a + (b - a) * j / (s.V - 1)
                for i in range(s.U):
                    u = (i / (s.U - 1) * 2 - 1) * m; w = u * u; g = haut * (1 - min(1, w)) ** .55; z = z0 + courbe * w + (v - .5 * (1 + (courbe > 0))) * g; f = (z - 1.54) / .432; r = math.sqrt(max(.02, 1 - f * f)); x = R(large * u + tour_); l += [(.376 + e) * r * sin(x), -(.388 + e) * r * cos(x), z]
            o.data.vertices.foreach_set('co', l); o.data.update(); o.hide_render = haut < .012 and k > 0

# ---- Le villageois : il sort sa fourche, la tient à l'envers, ne sait pas quoi en faire
def fourche():
    n = len(O); b, f = mat('#8a5a2c', .5), FER(); cyl(.032, 1.4, (0, 0, .7), b, bev=.01); cyl(.045, .12, (0, 0, 1.4), f, bev=.01)
    tube([(-.15, 0, 1.86), (-.15, .0, 1.58), (-.1, 0, 1.47), (0, 0, 1.45), (.1, 0, 1.47), (.15, .0, 1.58), (.15, 0, 1.86)], .02, f); cyl(.02, .4, (0, 0, 1.65), f, bev=0)
    for x in (-.15, 0, .15): cyl(.02, .1, (x, 0, 1.9), f, bev=0, r2=0)
    m = main_(T.peau(), 'tient', .95); m.location = (0, -.03, .66); return pivot((0, 0, .75), O[n:])
def monte_villageois():
    P.corps('#4f7a4b'); P.col('#e8d9b8'); X['c'] = Corps(O[:]); n = len(O); P.tete(); P.cheveux('#6b3f22'); k = len(O); P.bord('#d9ae5c', 1.8); cyl(.385, .09, (0, 0, 1.87), mat('#a33b32', .6), bev=.02); X['chapeau'] = pivot((0, 0, 1.84), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:]); X['fourche'] = fourche()
def pose_villageois(t):
    s = cle(t, [(1.0, 0), (1.75, 1), (6.25, 1), (7.0, 0)]); env = cle(t, [(3.25, 0), (3.85, 1), (4.75, 1), (5.3, 0)]); pose = elan(t, 1.95, 16, 5) + elan(t, 5.4, 16, 5)
    regard = cle(t, [(.2, 0), (.6, 1), (.95, 1), (1.5, -.6), (2.1, -.6), (2.45, 1), (2.8, 1), (3.15, -1), (3.4, -1), (3.7, -.5), (4.6, -.6), (5.0, .9), (5.5, .9), (5.85, -.7), (6.2, -.7), (6.8, 0)])
    perdu = cle(t, [(3.9, 0), (4.2, 1), (4.5, 1), (4.8, 0)]); hausse = coup(t, 5.45, .5) + coup(t, 2.3, .4) * .6; saut = coup(t, 1.7, .35) * .06
    respirer(t); X['tout'].location = (0, 0, saut * .6); X['c'].plier(5 * regard - 4 * s * (1 - s) * 4, -5 * perdu + 3 * hausse, 1 + .05 * hausse - .04 * pose)
    rot(X['tete'], 8 * perdu - 5 * hausse, 9 * regard + 7 * perdu, 30 * regard); X['chapeau'].location = (0, 0, 1.84 + .07 * hausse + .05 * max(0, pose)); rot(X['chapeau'], -4 * hausse, 5 * elan(t, 2.0, 12, 4) - 8 * perdu, 0)
    # debout derrière lui, puis elle fait le tour par le côté et se plante ; à un moment il la retourne
    k = min(1, s * 2.2); u = R(90 - 132 * s); q = (.98 * cos(u) * (.9 + .1 * abs(2 * s - 1)), .95 * sin(u), .66 + .12 * k + .1 * sin(pi * s)); montrer(X['fourche'], s > .01); q = (q[0] - .1 * env, q[1] - .2 * env, q[2] + .1 * sin(pi * env) + .5 * env + .03 * hausse + .2 * coup(t, 1.6, .38))
    X['fourche'].location = q; X['fourche'].rotation_euler = (0, R(6 * s + 180 * env + 3 * s * sin(tour(t, 3)) + 9 * pose * s), 0)
CARTES['villageois-fourche'] = ('villageois', monte_villageois, pose_villageois)

# ---- La petite fille : elle trottine, son panier (du beurre, une galette) se balance
def monte_fille():
    P.corps('#b3262d'); sph(.055, (0, -.27, 1.12), OR()); X['c'] = Corps(O[:]); n = len(O); P.tete(); P.cheveux('#8a4a24'); P.capuche('#b3262d'); X['tete'] = X['c'].suit(1.2, O[n:])
    n = len(O); o = mat('#a5713a', .7); tor(.235, .026, (0, 0, .33), o, FX); lathe([(.001, 0), (.2, 0), (.26, .14), (.28, .28)], (0, 0, 0), o, solid=.03); tor(.28, .024, (0, 0, .28), o); [tor(.225 + .02 * k, .012, (0, 0, .06 + .075 * k), mat('#8a5a2a', .6)) for k in range(3)]
    lathe([(.24, .3), (.3, .285), (.325, .22), (.335, .17)], (0, 0, 0), mate('#f4eee2'), 96, lambda x, y, z: (x * (1 + .03 * cos(9 * math.atan2(y, x))), y * (1 + .03 * cos(9 * math.atan2(y, x))), z - .02 * cos(9 * math.atan2(y, x))), solid=.015)
    b = T.base_mat('#ffd24f', .38, 0, .25); A.box((.24, .15, .13), (.03, -.05, .34), b, .025, (0, 0, R(12))); A.box((.27, .17, .035), (.03, -.05, .275), mate('#f7f3ea'), .01, (0, 0, R(12))); lathe([(.001, .05), (.09, .045), (.13, .02), (.125, 0), (.001, 0)], (-.12, .06, .31), mat('#c98a3c', .6))   # le beurre sur son papier, la galette
    k = len(O); m = main_(T.peau(), 'poing', .85); m.location = (0, -.02, .5); X['panier'] = pivot((0, 0, .57), O[n:])
def pose_fille(t):
    p = tour(t, 9); h = abs(sin(p)); sens = cle(t, [(0, 0), (.6, 1), (3.0, 1), (3.75, 0), (4.4, -1), (6.8, -1), (7.5, 0)]); x = .15 * sin(tour(t, 1)); ecr = max(0, 1 - h * 3.2)
    X['tout'].location = (x, 0, .1 * h); X['tout'].rotation_euler = (R(-3), R(5.5 * sin(p)), R(26 * sens)); s = 1 + .035 * h - .05 * ecr; X['tout'].scale = (2 - s, 2 - s, s)
    X['c'].plier(-6 * sin(p - .5), -5 + 3 * sin(2 * p), 1 + .02 * h); rot(X['tete'], -3 + 4 * sin(2 * p - .6), 6 * sin(p - .9), 8 * sin(tour(t, 2)))
    X['panier'].location = (.5, -.8, .72 + .05 * sin(2 * p - .7)); rot(X['panier'], 13 * sin(p - 1.0), 11 * sin(p - 1.4), 15)
CARTES['fille-panier'] = ('fille', monte_fille, pose_fille)

# ---- L'ancien : il râle, donne des coups de canne devant lui, dans le vide, et tape par terre
def monte_ancien():
    P.corps('#6a5a48'); X['c'] = Corps(O[:]); n = len(O); P.tete(); m = mat('#efece4', .8); k = len(O); lathe([(.001, -.62), (.1, -.5), (.27, -.12), (.36, .12), (.3, .2), (.001, .22)], (0, -.14, 1.33), m, sub=2); X['barbe'] = pivot((0, -.2, 1.5), O[k:]); k = len(O); P.moustache('#ffffff'); X['moustache'] = pivot((0, -.42, 1.45), O[k:]); X['moustache'].location = (0, -.53, 1.5); [sph(.14, (s * .4, .05, 1.58), m) for s in (1, -1)]; X['sourcils'] = []
    for s in (1, -1): k = len(O); sph(.055, (s * .15, -.375, 1.7), m, (1.7, .7, .7)); X['sourcils'].append(pivot((s * .15, -.375, 1.7), O[k:]))
    X['tete'] = X['c'].suit(1.2, O[n:]); n = len(O); tube([(.7, -.3, 0), (.7, -.3, 1.25), (.62, -.3, 1.42), (.46, -.3, 1.4), (.44, -.3, 1.28)], .045, mat('#7a4a2a', .5)); cyl(.055, .07, (.7, -.3, .035), OR(), bev=.01); k = len(O); g = main_(T.peau(), 'tient', 1.0); g.location = (.7, -.33, 1.0); X['canne'] = pivot((.7, -.3, 1.1), O[n:])
def pose_ancien(t):
    rale = cle(t, [(.2, 0), (.5, 1), (6.4, 1), (7.1, 0)]); r = rale * sin(tour(t, 26)); gr = rale * sin(tour(t, 13)); leve = cle(t, [(.7, 0), (1.25, 1), (4.4, 1), (4.9, 0)])
    pique = sum(coup(t, d, .5) for d in (1.35, 1.95, 2.55)); balaie = cle(t, [(3.1, 0), (3.4, -1), (3.75, 1), (4.05, -.7), (4.4, 0)]); tape = sum(cle(t, [(d, 0), (d + .22, 1), (d + .3, 1), (d + .38, 0)]) for d in (4.95, 5.4, 5.85)); choc = sum(elan(t, d, 26, 9) for d in (5.33, 5.78, 6.23))
    respirer(t); X['tout'].location = (0, -.08 * pique, .02 * abs(r) * (1 - leve)); X['c'].plier(4 * balaie, -9 * rale - 9 * pique + 5 * tape, 1 - .02 * rale - .03 * choc)
    rot(X['tete'], 5 * rale + 4 * gr - 7 * tape + 5 * pique, 3 * r, 13 * r * (1 - .6 * min(1, abs(balaie))) + 16 * balaie - 8 * pique); rot(X['barbe'], -6 * rale + 7 * rale * sin(tour(t, 13) - 1) - 8 * pique + 12 * choc, 0, 8 * rale * sin(tour(t, 26) - 1.2)); rot(X['moustache'], 0, 6 * rale * sin(tour(t, 26) - .6), 0); X['moustache'].scale = (1 + .06 * gr, 1, 1 + .22 * abs(gr))
    for s, e in zip((1, -1), X['sourcils']): e.location = (s * .15 - s * .025 * rale, -.375, 1.7 - .03 * rale); rot(e, 0, -s * 24 * rale, 0)
    X['canne'].location = mel(mel((.7, -.3, 1.1), (.66, -.62, 1.32), leve), (.45, -.95, 1.38), pique); X['canne'].location.z += .16 * tape - .012 * max(0, choc); X['canne'].rotation_euler = (R(-136 * leve + 66 * pique + 5 * choc), R(7 * leve * sin(tour(t, 13)) * (1 - pique)), R(-32 * leve + 26 * pique + 46 * balaie))
CARTES['ancien-canne'] = ('ancien', monte_ancien, pose_ancien)

# ---- L'idiot : il saute d'un côté à l'autre, ses mains tâtent un mur invisible, tous ses grelots remuent
def grelot(p, r=.095):
    n = len(O); sph(r, p, OR()); tor(r * 1.0, r * .13, p, OR()); cyl(r * .16, r * .9, (p[0], p[1] - r * .75, p[2] - r * .42), NOIR(), (0, pi / 2, 0), bev=0); sph(r * .2, (p[0], p[1], p[2] + r * 1.05), OR()); return pivot(p, O[n:])
def monte_idiot():
    P.corps('#2f8f7c'); X['c'] = Corps(O[:]); a, b = mat('#c93a56', .5), mat('#e0a22c', .5); X['col'] = []; n = len(O); tor(.24, .05, (0, 0, 1.14), a)
    for k in range(10): q = len(O); ang = 2 * pi * k / 10; sph(.1, (.35 * cos(ang), .35 * sin(ang), 1.1), a if k % 2 else b); X['col'].append(pivot((.35 * cos(ang), .35 * sin(ang), 1.1), O[q:]))
    X['fraise'] = X['c'].suit(1.12, O[n:]); n = len(O); P.tete(); X['bouche'] = Bouche(); C.bonnet(a); X['cornes'] = []
    for pts, m, bas in (([(-.2, .05, 1.88), (-.46, .0, 2.14), (-.68, -.03, 1.9)], a, 1), ([(.2, .05, 1.88), (.46, .0, 2.14), (.68, -.03, 1.9)], b, 1), ([(0, .05, 1.98), (.03, .0, 2.22), (.06, -.04, 2.42)], b, 0)):
        o = tube(pts, 1, m); X['cornes'].append((o, pts, grelot((0, 0, 0)), bas))
        for q, r in zip(o.data.splines[0].bezier_points, (.17, .125, .06)): q.radius = r
    X['tete'] = X['c'].suit(1.2, O[n:]); X['mains'] = [main_(T.base_mat('#f6f1e6', .3, 0, .6), 'ouverte', 1.15) for _ in range(2)]; X['mains'][1].scale = (-1.15, 1.15, 1.15)
SAUTS = [(.35, .8, 0, .2), (1.3, 1.75, .2, -.2), (2.3, 2.75, -.2, .2), (3.25, 3.65, .2, -.2), (3.85, 4.25, -.2, .2), (4.45, 4.85, .2, -.2), (5.6, 6.1, -.2, 0)]
def ou_idiot(t):   # sa place, sa hauteur, et l'écrasement avant et après chaque saut
    x = z = e = 0
    for a, b, u, v in SAUTS:
        if t >= a: k = min(1, (t - a) / (b - a)); x = u + (v - u) * lisse(k); z = max(z, .22 * 4 * k * (1 - k) if k < 1 else 0)
        e += .11 * coup(t, a - .16, .2) + .13 * max(0, elan(t, b, 15, 8))
    return x, z, e
def pose_idiot(t):
    x, z, e = ou_idiot(t); x1, z1, _ = ou_idiot(max(0, t - .1)); vx, vz = x - x1, z - z1; fou = coup(t, 5.0, .55)
    X['tout'].location = (x, 0, z); X['tout'].rotation_euler = (0, R(26 * vx), R(-12 * x / .2)); s = (1 + .008 * sin(tour(t, 2))) * (1 - e + .16 * abs(vz)); X['tout'].scale = (2 - s, 2 - s, s)
    X['c'].plier(34 * vx + 7 * sin(tour(t, 4)) * (1 - fou), -4 - 10 * e, 1 + .15 * abs(vz)); rot(X['tete'], 7 * e * 8 * .3, 11 * sin(tour(t, 4) + .5) + 16 * vx + 20 * fou * sin(t * 30), 16 * (x / .2) + 14 * fou * sin(t * 25))
    X['bouche'].poser(46, .13 + .05 * min(1, z * 5) + .03 * fou, .17, 1.4)
    for k, (o, pts, g, bas) in enumerate(X['cornes']):
        w = .035 * sin(tour(t, 8) + k * 2) + .05 * fou * sin(t * 28 + k); d = (-1.0 * vx + w, .0, -1.1 * vz * (1 if bas else .5) - .25 * e * bas)
        for j, (q, p) in enumerate(zip(o.data.splines[0].bezier_points, pts)): f = (0, .45, 1.25)[j]; q.co = Vector(p) + Vector(d) * f
        o.data.update_tag(); p = Vector(pts[2]) + Vector(d) * 1.25; g.location = p + Vector((0, -.02, -.085 if bas else .075)); rot(g, 0, (0 if bas else 180) - 260 * vx + 28 * sin(tour(t, 16) + k * 2.2) * min(1, .25 + 9 * abs(vx) + 2 * e + fou), 0)
    for k, g in enumerate(X['col']): g.location.z = 1.1 + .16 * (-vz) * (1 + .3 * sin(k * 2)) + .012 * sin(tour(t, 8) + k)
    # les mains : à plat sur un mur invisible, elles avancent chacune leur tour
    for k, m in enumerate(X['mains']):
        c = 1 if k == 0 else -1; tate = max(0, sin(tour(t, 6) + pi * k)) * (1 - min(1, 8 * abs(vx))); q = lisse(t / .35) * lisse((7.35 - t) / .5) if t < .4 or t > 6.8 else 1; m.location = (c * (.6 + .06 * sin(tour(t, 6) + pi * k)) - .7 * vx, -.62 - .26 * q + .13 * tate, .72 + .26 * q + .1 * tate + .7 * z * .3 + .14 * sin(tour(t, 3) + pi * k) * q); rot(m, -9 - 20 * tate, c * (9 + 10 * sin(tour(t, 3) + k)), 0)
CARTES['idiot-grelots'] = ('idiot', monte_idiot, pose_idiot)

# ---- Le corbeau : il croasse, s'envole hors de la carte et revient se poser
def monte_corbeau():
    m = P.corps('#1b1c26'); X['c'] = Corps(O[:]); n = len(O); P.tete(); b = mat('#e0a22c', .35, 0, .4); X['bec'] = []
    for s in (1, -1): k = len(O); cyl(.145 if s > 0 else .115, .56 if s > 0 else .46, (0, 0, .25 if s > 0 else .2), b, bev=.0, r2=.008); O[-1].scale = (1, .62, 1); X['bec'].append(A.group((0, 0, 0), (0, -.33, 1.5 if s > 0 else 1.45), 1, O[k:]))
    sph(.1, (0, -.37, 1.475), mate('#7a1c24'), (.95, .8, .7)); X['gorge'] = O[-1]; tube([(0, -.36, 1.46), (0, -.5, 1.455), (0, -.6, 1.47)], .03, mate('#d8606a')); X['langue'] = pivot((0, -.36, 1.46), O[-1:])
    k = len(O); [tube([(x, .05, 1.92), (x * 1.6, .12, 2.12), (x * 2.4, .25, 2.2)], .05, m) for x in (-.08, .01, .1)]; X['huppe'] = pivot((0, .05, 1.92), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:]); X['ailes'] = []; m, m2 = (T.base_mat(c, .75, 0, 0) for c in ('#15161f', '#232536')); [setattr(q.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'], 'default_value', .22) for q in (m, m2)]   # des plumes mates : vernies, une aile entière devenait blanche
    for s in (1, -1):   # trois rangs de plumes : l'aile s'ouvre en éventail
        n = len(O); l = []
        for k in range(6): q = len(O); L_ = .92 - .075 * k; ext(rnd([(-.085, -.02), (.085, -.02), (.1, -L_ * .72), (.0, -L_), (-.08, -L_ * .8)], .06), .035, (0, .012 * k, 0), m if k % 2 else m2, .012); l.append(A.group((0, 0, 0), (0, 0, 0), 1, O[q:]))
        sph(.13, (0, .02, -.04), m, (1, .6, 1.2)); X['ailes'].append((A.group((0, 0, 0), (s * .24, -.02, 1.08), 1, O[n:]), l))
    X['tout'] = A.group(items=[o for o in O if o.parent is None]); X['plumes'] = []
    for k in range(5): n = len(O); ext(rnd([(0, .17), (.045, .05), (.03, -.13), (0, -.2), (-.03, -.13), (-.045, .05)], .03), .012, (0, 0, 0), m2, .004); X['plumes'].append(A.group((0, 0, 0), (0, 0, 0), 1, O[n:]))
def pose_corbeau(t):
    croa = sum(coup(t, d, .42) for d in (.25, .8, 6.55)); bas = cle(t, [(1.25, 0), (1.6, 1), (1.72, 1), (1.85, 0)]) + .8 * max(0, elan(t, 5.25, 9, 5)); part = max(0, t - 1.75); vol = cle(t, [(1.35, 0), (1.75, 1), (5.25, 1), (5.85, 0)]); bat = 2 * pi * 2.9 * (t - 1.75)
    if t < 3.4: x, z = .12 * part * part, 1.25 * part * part * (1 + .0 * part); i = 14 * min(1, part)
    else: u = min(1, (t - 3.4) / 1.85); k = 1 - (1 - u) ** 2.2; x = -2.1 * (1 - k) ** 1.15; z = 2.3 * (1 - k) ** 1.5 + .16 * sin(pi * u) * (1 - u); i = 24 * (1 - u) * min(1, u * 6 + .3)
    X['tout'].location = (x, 0, z + .05 * vol * sin(bat) * min(1, z * 4)); X['tout'].rotation_euler = (R(-6 * croa + 6 * vol * min(1, z)), R(i), R(-18 * vol * (1 if t < 3.4 else 1 - lisse((t - 4.4) / .8)))); s = (1 + .008 * sin(tour(t, 2))) * (1 - .1 * bas + .05 * min(1, z)); X['tout'].scale = (2 - s, 2 - s, s)
    X['c'].plier(0, -15 * croa - 8 * bas, 1 + .07 * croa); rot(X['tete'], -9 * croa + 9 * coup(t, .08, .3), 4 * sin(tour(t, 2)) + 7 * croa, 34 * cle(t, [(.05, 0), (.4, 1), (1.05, 1), (1.4, 0)]) - 30 * cle(t, [(6.35, 0), (6.65, 1), (6.9, 1), (7.35, 0)]) + 12 * cle(t, [(5.7, 0), (5.95, 1), (6.1, 1), (6.3, -1), (6.5, 0)]) + 10 * sin(tour(t, 1))); rot(X['huppe'], -22 * croa - 14 * vol * min(1, z), 0, 0)
    o = croa; rot(X['bec'][0], 108 - 26 * o); rot(X['bec'][1], 115 + 24 * o); rot(X['langue'], 8 - 14 * o, 0, 0); X['langue'].scale = (1, .5 + .5 * o, 1)
    ouv = vol * (.78 + .22 * sin(bat)) if t > 1.75 else vol; coude = vol * sin(bat - .9)
    for s, (e, l) in zip((1, -1), X['ailes']):
        a = 12 + 74 * vol + 40 * vol * sin(bat) * (1 if t < 4.75 else max(.25, 1 - (t - 4.75) * 1.2)); e.rotation_euler = (R(-10 * vol * cos(bat)), R(-s * a), R(s * 8 * croa)); e.scale = (1, 1, 1 + .06 * vol)
        for k, p in enumerate(l): p.rotation_euler = (0, R(s * ((k - 1) * (4 + 11 * vol) + 7 * coude * k / 5)), 0)
    for k, e in enumerate(X['plumes']):
        u = (t - 1.95 - .22 * k) / 3.1; v = 0 < u < 1; montrer(e, v)
        if v: e.location = (-.5 + .28 * k + .2 * sin(5 * u + k * 2), -.82 - .1 * (k % 3), 2.6 - 2.45 * u + .06 * sin(10 * u + k)); rot(e, 30 * sin(6 * u + k), 60 * sin(5 * u + k * 1.4 + .8), 40 * u * (1 if k % 2 else -1)); e.scale = (min(1, (1 - u) * 8),) * 3
CARTES['corbeau-envol'] = ('corbeau', monte_corbeau, pose_corbeau)

# ---- Les têtes de bêtes et leur queue, morceaux gardés à part (renard, chien-loup)
def bete_(corps, c, clair, yeux, queue, bout, **k):
    X.update(museau=[], oreilles=[]); P.corps(corps); X['c'] = Corps(O[:]); n = len(O); B.queue(queue, bout, 1); p = Vector((.3, .14, .08)); l = O[n:]; X['queue'] = A.group((0, 0, 0), tuple(p), 1, l)
    for o in l: o.location = o.location - p
    g0 = B.group
    def group(rot=(0, 0, 0), loc=(0, 0, 0), s=1, items=None):
        e = g0(rot, loc, s, items)
        if abs(loc[2] - .42) < 1e-6 or abs(loc[2] - .38) < 1e-6: X['oreilles'].append(e)
        if tuple(loc) == (0, .0, .05): X['museau'].append(e)
        return e
    B.group = group; n = len(O); B.tete(c, clair, yeux, rot=(0, 0, 0), leve=.001, **k); B.group = g0; X['tete'] = X['c'].suit(1.2, O[n:])

# ---- Le renard : il se penche, la truffe au ras du sol, et renifle une piste
def monte_renard(): bete_('#b8531a', '#d2691e', '#fff4e4', '#ffb400', '#d2691e', '#fff4e4', dedans='#3a1a14', crocs=0, mechant=.7); X['or'] = 0
def pose_renard(t):
    b = cle(t, [(.35, 0), (1.35, 1), (3.35, 1), (3.75, .35), (4.25, .35), (4.7, 1), (5.85, 1), (6.9, 0)]); al = cle(t, [(3.4, 0), (3.75, 1), (4.2, 1), (4.5, 0)]); bal = b * (1 - al) * sin(tour(t, 3) + 1.0); f = b * (1 - al) * sin(tour(t, 38)) * (.55 + .45 * sin(tour(t, 6)))
    respirer(t); X['tout'].location = (.1 * bal, .42 * b, 0); X['tout'].rotation_euler = (R(9 * b), 0, R(12 * bal)); X['c'].plier(17 * bal, -108 * b, 1 + .3 * b); rot(X['tete'], 62 * -b + 6 * bal * 0 - 8 * al + 2.2 * f, -16 * bal * .6, -20 * (1 - b) + 16 * bal + 24 * al * sin((t - 3.4) * 5))
    for e in X['museau']: e.rotation_euler = (R(-3 * abs(f) - 2 * f), 0, R(1.6 * f)); e.location = (0, -.018 * f, .05)
    for k, e in enumerate(X['oreilles']): c = 1 if k == 0 else -1; e.rotation_euler = (R(4 + 14 * b * (1 - al) + 3 * f), c * R(20 + 10 * b * (1 - al) - 5 * al), 0)
    rot(X['queue'], 10 * b, -14 * b + 9 * sin(tour(t, 5)) * (.35 + .65 * b), 12 * b * sin(tour(t, 5) - .8))
CARTES['renard-flair'] = ('renard', monte_renard, pose_renard)

# ---- Le détective : il cherche à la loupe ; le lampadaire éclate, il sort sa lanterne
def monte_detective():
    P.corps('#c2a274'); P.col('#ab8b60', 1.13, .26, .09); ce = mat('#7d5a34', .45); tor(.308, .034, (0, 0, .74), ce); A.box((.13, .04, .1), (0, -.335, .74), OR(), .012); A.box((.075, .045, .05), (0, -.338, .74), ce, .008)   # un imperméable beige : ceinture, deux rangs de boutons, revers
    for s in (1, -1):
        ext(rnd([(0, 0), (s * .2, .03), (s * .17, -.2), (s * .035, -.3)][::s], .015), .025, (0, -.275, 1.1), mat('#ab8653', .45), .008, (R(74), 0, 0))
        for z, r in ((.9, .33), (.56, .475), (.4, .55)): sph(.03, (s * .1, -r + .005, z), mat('#6b4a2c', .35), (1, .55, 1))
    X['c'] = Corps(O[:]); n = len(O); P.tete(); P.cheveux('#3a2418'); k = len(O); P.moustache(); X['moustache'] = pivot((0, -.42, 1.45), O[k:]); k = len(O); P.bord('#bb9a6c', 1.8, .66); cyl(.385, .1, (0, 0, 1.88), mat('#5a4028', .5), bev=.02); X['chapeau'] = pivot((0, 0, 1.84), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:])
    n = len(O); tor(.25, .04, (0, 0, 0), OR(), FX); v = T.base_mat('#cfe6f2', .02, 0, 1); q = v.node_tree.nodes['Principled BSDF'].inputs; q['Alpha'].default_value = .16; cyl(.235, .02, (0, 0, 0), v, FX, 0); cyl(.045, .45, (.19, 0, -.42), mat('#5a2f18', .4), (0, R(-27), 0), .015); m = main_(T.peau(), 'tient', .95); m.location = (.17, -.02, -.52); m.rotation_euler = (0, R(-27), 0); X['loupe'] = A.group((0, 0, 0), (0, 0, 0), 1, O[n:])
    n = len(O); f = mat('#2b2420', .4, .6); cu = mat('#b0683a', .3, .9); cyl(.15, .3, (0, 0, 0), f, bev=.015); lathe([(.001, .2), (.035, .19), (.05, .14), (.17, .02), (.175, 0), (.001, 0)], (0, 0, .15), cu); lathe([(.001, -.03), (.17, -.03), (.175, 0), (.15, .02)], (0, 0, -.15), cu); tor(.1, .02, (0, -.15, 0), cu, FX); X['verre'] = T.base_mat('#ffd98a', .3, 0, 0, 6); cyl(.09, .03, (0, -.145, 0), X['verre'], FX, 0); tor(.085, .013, (0, 0, .42), OR(), FX); m = main_(T.peau(), 'poing', .95); m.location = (0, .0, .43)   # une lanterne à volet : la bougie éclaire droit devant
    f = bpy.data.materials.new('faisceau'); f.use_nodes = True; t = f.node_tree; t.nodes.clear(); s = t.nodes.new('ShaderNodeOutputMaterial'); mx = t.nodes.new('ShaderNodeMixShader'); tr = t.nodes.new('ShaderNodeBsdfTransparent'); em = t.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = lin('#ffe9a8'); em.inputs[1].default_value = 1.3; co = t.nodes.new('ShaderNodeTexCoord'); xyz = t.nodes.new('ShaderNodeSeparateXYZ'); ra = t.nodes.new('ShaderNodeMapRange'); ra.inputs[1].default_value = 0; ra.inputs[2].default_value = 2.6; ra.inputs[3].default_value = .62; ra.inputs[4].default_value = 0
    lw = t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; un = t.nodes.new('ShaderNodeMath'); un.operation = 'SUBTRACT'; un.inputs[0].default_value = 1; mu = t.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'   # le bord du faisceau s'efface
    for a, b in ((co.outputs['Object'], xyz.inputs[0]), (xyz.outputs[2], ra.inputs[0]), (ra.outputs[0], mu.inputs[0]), (lw.outputs[1], un.inputs[1]), (un.outputs[0], mu.inputs[1]), (mu.outputs[0], mx.inputs[0]), (tr.outputs[0], mx.inputs[1]), (em.outputs[0], mx.inputs[2]), (mx.outputs[0], s.inputs[0])): t.links.new(a, b)
    lathe([(.09, 0), (.75, 2.6)], (0, -.16, 0), f); O[-1].rotation_euler = (pi / 2, 0, 0); X['rayon'] = O[-1]; X['rayon'].visible_shadow = False; X['rayon'].visible_diffuse = X['rayon'].visible_glossy = False; X['torche'] = A.group((0, 0, 0), (0, 0, 0), 1, O[n:]); X['eclats'] = []; g = T.base_mat('#ffe2a0', .1, 0, 1, .6)
    for k in range(20): a = .035 + .03 * (k % 4) / 3; ext([(0, a), (a * .9, -a * .4), (-a * .5, -a * .8)], .01, (0, 0, 0), g, .003); X['eclats'].append(O[-1])
    z = bpy.data.lights.new('eclair', 'POINT'); z.color = lin('#ffd98a')[:3]; z.shadow_soft_size = .1; o = bpy.data.objects.new('eclair', z); bpy.context.collection.objects.link(o); o.location = (-.95, -.4, 2.0); O.append(o); X['eclair'] = z; X['tout'] = A.group(items=[o for o in O if o.parent is None and o not in X['eclats'] and o.type != 'LIGHT'])
CASSE = 2.85
def pose_detective(t):
    ch = cle(t, [(.2, 0), (.8, 1), (2.7, 1), (3.0, 0)]); x = ch * sin((t - .5) * 3.2) if t < 3.1 else 0; peur = cle(t, [(CASSE, 0), (CASSE + .12, 1), (3.35, 1), (3.8, 0)]); tremble = peur * sin(t * 45) * .6; lampe = cle(t, [(3.4, 0), (3.95, 1), (6.35, 1), (6.95, 0)]); allume = 1 if 4.0 < t < 6.4 and not 4.08 < t < 4.14 else 0
    vise = cle(t, [(4.0, -1), (4.5, -1), (5.1, .75), (5.4, .75), (6.0, -.35), (6.4, 0)]); saut = .13 * coup(t, CASSE + .03, .38)
    respirer(t); X['tout'].location = (.07 * peur, .0, saut); X['c'].plier(9 * x + 12 * peur + 5 * lampe * vise, -9 * ch - 5 * lampe + 9 * peur, 1 + .02 * ch - .05 * max(0, elan(t, CASSE + .4, 14, 7))); rot(X['tete'], 7 * ch - 4 * peur + 3 * lampe, 6 * x + tremble, 20 * x - 40 * peur + 30 * lampe * vise + tremble); X['chapeau'].location = (0, 0, 1.84 + 1.1 * saut + .03 * peur); rot(X['chapeau'], 0, 9 * elan(t, CASSE + .3, 14, 5), 0); rot(X['moustache'], 0, 4 * sin(tour(t, 9)) * ch + 3 * tremble, 0)
    r = cle(t, [(3.0, 0), (3.5, 1), (6.3, 1), (7.0, 0)]); p = mel((.55, -.6, 1.0), (.1 + .36 * x, -.95, 1.42 + .08 * sin(t * 4.1)), ch); X['loupe'].location = mel(p, (.62, -.35, .72), r); rot(X['loupe'], 0, 8 * x + 14 * r, -9 * x); X['loupe'].scale = (1 - .0 * r,) * 3
    q = mel((-.1, .9, .5), (-.56, -.5, 1.0), lampe); q = (q[0] - .5 * sin(pi * lampe) * .8, q[1], q[2]); X['torche'].location = q; X['torche'].rotation_euler = (R(-5 * lampe), R(5 * lampe * sin(t * 7)), R(vise * (58 if vise > 0 else 78) + 4 * lampe * sin(t * 5))); X['rayon'].hide_render = not allume; X['verre'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 6 if allume else .1; montrer(X['torche'], lampe > .02); X['rayon'].hide_render = not allume
    for k, o in enumerate(X['eclats']):
        u = t - CASSE; v = 0 < u < 1.5; o.hide_render = not v
        if v: a = k * 2.4; vx, vz = 1.1 * cos(a) * (.5 + .5 * (k % 3) / 2), .9 + 1.3 * sin(a) * .6; z = 2.0 + vz * u - 2.6 * u * u; o.location = (-.88 + vx * u, -.25 - .7 * min(1, u * 2.4) + .12 * sin(k * 1.7), max(.06, z)); w = u if z > .06 else 9; o.rotation_euler = (k + 6 * min(u, 1), k * 2 + 8 * min(u, 1), k); s = 1.5 * min(1, (1.5 - u) * 4); o.scale = (s,) * 3
    X['eclair'].energy = 90 * math.exp(-(t - CASSE) * 14) if t > CASSE else 0; n = nuit_detective(t); X['extra'] = {'nuit': n}
    for l in bpy.data.lights:
        if l.name.startswith('a') and l.type == 'AREA': X.setdefault('e0', {}).setdefault(l.name, l.energy); l.energy = X['e0'][l.name] * (1 - .42 * n)
def nuit_detective(t): return 0 if t < CASSE else 1 - lisse((t - 6.42) / .9)   # 1 : la lanterne du poteau est éteinte ; elle se rallume doucement, sans clignoter
CARTES['detective-lampe'] = ('detective', monte_detective, pose_detective)

# ---- Le trappeur : il arme son piège à ours, pose un bout de viande dedans, et le piège claque
def monte_trappeur():
    P.corps('#7a4a2a'); P.col('#d8c3a0', 1.12, .27, .1); X['c'] = Corps(O[:]); n = len(O); P.tete(); sph(.33, (0, -.12, 1.35), mat('#4a2a18', .85), (1.05, .9, .75)); f = mat('#6a4a34', .95); lathe([(.001, .34), (.3, .33), (.45, .22), (.48, 0), (.46, -.08)], (0, .02, 1.78), f, sub=2); k = len(O); tube([(.4, .2, 1.8), (.62, .1, 1.5), (.6, 0, 1.15)], .09, f); X['pan'] = pivot((.4, .2, 1.8), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:])
    n = len(O); a = FER(); cyl(.13, .035, (0, 0, .05), OR(), bev=.01); X['plaque'] = O[-1]; [A.box((.13, .17, .05), (s * .43, 0, .045), a, .02) for s in (1, -1)]; A.box((.9, .07, .025), (0, 0, .02), a, .01); X['mors'] = []
    for s in (1, -1):
        k = len(O); tube([(.36 * cos(pi * i / 12), s * .36 * sin(pi * i / 12), 0) for i in range(13)], .033, a)
        for i in range(1, 8): q = pi * i / 8; cyl(.045, .19, (.36 * cos(q), s * .36 * sin(q), .1), a, bev=0, r2=0)
        X['mors'].append(A.group((0, 0, 0), (0, 0, .07), 1, O[k:]))
    X['piege'] = A.group((0, 0, 0), (-.67, -.8, 0), .77, O[n:]); n = len(O); v = T.base_mat('#a8352c', .32, 0, .5); sph(.16, (0, 0, 0), v, (1.2, .85, .85)); sph(.13, (.1, .0, .02), T.base_mat('#8a2620', .35, 0, .5), (1.1, .9, .85)); X['chair'] = O[n:]; os_ = IVO(); cyl(.03, .56, (.02, 0, 0), os_, (0, pi / 2, 0), .005); [sph(.05, (.02 + s * .29, 0, z), os_) for s in (1, -1) for z in (-.032, .032)]; X['viande'] = A.group((0, 0, 0), (0, 0, 0), .84, O[n:]); X['mains'] = [main_(mat('#8a5a34', .5), 'poing', 1.05) for _ in range(2)]
CLAC, ICI, PG = 4.6, .34, (-.67, -.8)   # le moment où il claque, la place du trappeur, celle du piège : assez loin pour que rien ne touche son socle
def pose_trappeur(t):
    a1 = cle(t, [(.25, 0), (.8, 1), (1.15, 1), (1.6, .2), (2.0, .4), (2.4, 1), (2.65, 1), (3.1, 0)]); fier = cle(t, [(3.05, 0), (3.35, 1), (3.7, 1), (4.0, 0)]); voir = cle(t, [(3.8, 0), (4.4, 1), (CLAC, 1), (CLAC + .14, 0)]); peur = cle(t, [(CLAC, 0), (CLAC + .12, 1), (5.2, 1), (5.7, 0)]); re = cle(t, [(5.7, 0), (6.1, 1), (6.5, 1), (7.1, 0)]); p = max(a1, voir, re)
    respirer(t); X['tout'].location = (0, 0, 0); z = .17 * coup(t, CLAC + .03, .4); pi_ = X['piege'].location; X['c'].plier(-24 * p + 13 * peur, -26 * p + 9 * peur + 4 * fier, 1 + .05 * p + .04 * fier - .05 * max(0, elan(t, CLAC + .43, 14, 7)))
    for o, _ in X['c'].l: o.location = (ICI + .03 * peur, .05 * peur, z)
    for e, _ in X['c'].suite: e.location += Vector((ICI + .03 * peur, .05 * peur, z))
    rot(X['tete'], -9 * p - 8 * fier - 5 * peur, 6 * fier * sin(t * 9) + 2 * peur * sin(t * 45), -26 * p + 12 * fier * sin(t * 4.5)); rot(X['pan'], 14 * elan(t, CLAC + .2, 9, 3) - 6 * p, 14 * p + 12 * elan(t, CLAC + .1, 9, 3) + 3 * sin(tour(t, 2)), 0)
    f = 0 if t < CLAC else min(1, (t - CLAC) / .045) if t < 5.85 else 1 - lisse((t - 5.85) / .75); f += .06 * elan(t, CLAC + .045, 60, 14); arme = coup(t, .85, .3)
    for s, e in zip((1, -1), X['mors']): e.rotation_euler = (R(s * (84 * f + 9 * arme)), 0, 0)
    X['plaque'].location.z = .05 - .018 * arme; X['ombres'] = [(ICI + .03 * peur, 0, z, 1), (PG[0], PG[1], 0, .55)]; X['piege'].location = (*PG, .1 * coup(t, CLAC, .22)); rot(X['piege'], 0, 5 * elan(t, CLAC + .1, 30, 8), 0)
    # la viande : la main l'apporte, la pose ; quand le piège claque, l'os s'envole
    vient = cle(t, [(1.3, 0), (1.85, 1)]); pose = cle(t, [(1.8, 0), (2.4, 1)]); c = Vector((*PG, .2)); dessus = (PG[0], PG[1] - .03, .62); h = Vector(mel(mel((.85, .95, .55), (.88, -.55, 1.0), vient), dessus, min(1, pose * 1.6))); h = h.lerp(c, max(0, pose * 1.6 - .6)); u = max(0, t - CLAC)
    X['viande'].location = h if t < CLAC else c + Vector((.4 * u, -.05, 4.2 * u - .8 * u * u)); X['viande'].rotation_euler = (0, R(-20 * (1 - pose) + 620 * u), R(-16)); montrer(X['viande'], 1.32 < t < CLAC + 1.7)
    if t >= CLAC:
        for o in X['chair']: o.hide_render = True
    # la main droite : au repos, sur la plaque pour l'armer, elle contourne le pion, va chercher la viande, la pose, revient
    r0, g, cote = (1.0, -.42, .5), (PG[0] + .04, PG[1] - .03, .34), (1.0, -.64, .6); lache = cle(t, [(2.5, 0), (3.0, 1)])
    if t < 1.62: d = Vector([cle(t, [(.25, r0[i]), (.8, g[i]), (1.12, g[i]), (1.42, cote[i])]) for i in range(3)]); d.y -= .12 * sin(pi * lisse((t - 1.12) / .3)); d = d.lerp(h + Vector((.18, -.02, 0)), lisse((t - 1.42) / .2))
    elif t < 2.5: d = h + Vector((.18, -.02, 0))
    else: d = Vector(mel((PG[0] + .18, PG[1] - .02, .2), r0, lache)) - Vector((0, .16 * sin(pi * lache), 0))
    if t > 5.6: d = Vector(mel(r0, (PG[0] + .3, PG[1] - .05, .4), re)) - Vector((0, .16 * sin(pi * re), 0))
    X['mains'][0].location = d - Vector((0, 0, .1)); rot(X['mains'][0], 12, -30 * (1 - lache) if 1.3 < t < 3 else 0, 0); X['mains'][1].location = mel((-.5, -.35, .45), (PG[0] - .24, PG[1] - .02, .32), max(a1 if t < 1.2 else 0, re)); X['mains'][1].scale = (-1.05, 1.05, 1.05); X['mains'][1].location.z += .5 * peur; X['mains'][0].location.z += .5 * peur
CARTES['trappeur-piege'] = ('trappeur', monte_trappeur, pose_trappeur)
