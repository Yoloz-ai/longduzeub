# Les cartes animées du village, suite (voir vivant.py) : prêtre, juge, dictateur, bouc, sœurs, frères, chien-loup.
from vivant import *
from cartes_village import Bouche

def cachee(s, b, v, z=.75, x=.85):   # une main qui sort de derrière le corps en passant par le côté (v : 0 cachée, 1 en place)
    a, m = (s * .1, .8, z), (s * x, .1, z + .1); return Vector(mel(mel(a, m, v), mel(m, b, v), v))

# ---- Le prêtre : il prend sa croix, fait le signe de croix, puis joint les mains et s'incline
def monte_pretre():
    P.corps('#1d1d24'); cyl(.24, .1, (0, 0, 1.15), IVO(), bev=.02); X['c'] = Corps(O[:]); n = len(O); P.tete(); X['tete'] = X['c'].suit(1.2, O[n:]); n = len(O); X['or'] = T.base_mat('#ffcf6a', .2, .85, .4, 0)
    A.box((.07, .05, .42), (0, 0, 0), X['or'], .015); A.box((.26, .05, .07), (0, .0, .08), X['or'], .015); sph(.035, (0, -.03, .08), T.mat('#b3262d', .2)); X['croix'] = A.group((0, 0, 0), (0, 0, 0), 1, O[n:]); X['m'] = [main_(T.peau(), 'plate', 1.05) for _ in range(2)]; X['m'][0].scale = (-1.05, 1.05, 1.05)
    n = len(O); P.fiole(.62, '#8fd0f0'); X['fiole'] = O[n:]
    z = bpy.data.lights.new('grace', 'POINT'); z.color = lin('#ffd48a')[:3]; z.shadow_soft_size = .25; o = bpy.data.objects.new('grace', z); bpy.context.collection.objects.link(o); O.append(o); X['grace'] = o; q = T.base_mat('#ffd98a', .5, 0, 0, 2.4); X['p'] = []
    for k in range(14): sph(.014 + .007 * (k % 3), (0, 0, 0), q); X['p'].append(O[-1])
def pose_pretre(t):
    v = cle(t, [(.25, 0), (.95, 1), (6.55, 1), (7.2, 0)]); g = cle(t, [(3.1, 0), (3.75, 1), (6.3, 1), (7.0, 0)]); prie = cle(t, [(3.2, 0), (3.9, 1), (5.9, 1), (6.45, 0)]); tient = cle(t, [(.95, 0), (1.15, 1), (6.4, 1), (6.55, 0)])
    # le signe : le front, la poitrine, une épaule, l'autre
    E = [(.95, (0, -.55, .75)), (1.45, (0, -.62, 1.72)), (1.62, (0, -.62, 1.7)), (2.05, (0, -.6, .92)), (2.2, (0, -.6, .94)), (2.55, (.33, -.52, 1.2)), (2.68, (.33, -.52, 1.2)), (3.05, (-.33, -.52, 1.2)), (3.2, (-.33, -.52, 1.2)), (3.85, (0, -.68, 1.12)), (5.9, (0, -.68, 1.12)), (6.45, (0, -.55, .75))]
    p = Vector([cle(t, [(a, q[i]) for a, q in E]) for i in range(3)]); inc = prie * (1 + .08 * sin(tour(t, 3)))
    p += Vector((0, -.1, -.03)) * inc; respirer(t); X['c'].plier(5 * (p.x) * tient, -11 * inc + 3 * coup(t, 1.2, .7), 1 + .015 * inc); rot(X['tete'], 17 * inc - 5 * coup(t, 1.15, .7), 0, 14 * p.x * tient)
    c0 = Vector((0, -.53, .7)); X['croix'].location = c0.lerp(p + Vector((0, 0, .06 + .2 * prie)), tient); X['croix'].scale = (1 + .12 * prie,) * 3; rot(X['croix'], 6 * prie, 6 * sin(t * 5) * tient * (1 - prie), 0)
    a = 82 * prie; d = p + Vector((-.055 * prie, .085 * (1 - prie), -.17)); X['m'][0].location = cachee(-1, d, v); rot(X['m'][0], 0, 40 * (1 - v), -a); X['m'][1].location = cachee(1, p + Vector((.055, 0, -.17)), g); rot(X['m'][1], 0, -40 * (1 - g), 82 * g)
    X['or'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .55 * prie * (.85 + .15 * sin(tour(t, 6))); X['grace'].location = p + Vector((0, -.35, .35)); X['grace'].data.energy = 7 * prie
    for k, o in enumerate(X['p']): u = (t - 3.8 - .1 * k) / 1.7; o.hide_render = not 0 < u < 1; o.location = (.42 * sin(k * 2.4) * (.5 + u), -.62 + .1 * cos(k * 3), 1.15 + 1.0 * u); o.scale = (max(.01, sin(pi * max(0, min(1, u)))),) * 3
CARTES['pretre-priere'] = ('pretre', monte_pretre, pose_pretre)

# ---- Le juge : il lève son maillet et tape sur le socle
def monte_juge():
    P.corps('#1f1f27'); X['c'] = Corps(O[:]); n = len(O); A.box((.2, .06, .3), (0, -.3, 1.02), IVO(), .03); X['rabat'] = X['c'].suit(1.12, O[n:]); n = len(O); P.tete(); k = len(O); P.perruque(); bpy.data.objects.remove(O.pop(), do_unlink=True); P.cheveux('#f2eee6', 1); X['perruque'] = pivot((0, .05, 1.7), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:])
    n = len(O); w = mat('#8a5226', .45, 0, .3); cyl(.13, .42, (0, 0, .5), w, (0, pi / 2, 0), .03); cyl(.038, .66, (0, 0, .17), w, bev=.01); [cyl(.137, .04, (s * .13, 0, .5), OR(), (0, pi / 2, 0), .01) for s in (1, -1)]; m = main_(T.peau(), 'tient', 1.0); m.location = (0, -.02, -.12); X['maillet'] = A.group((0, 0, 0), (0, 0, 0), 1, O[n:])
    n = len(O); cyl(.25, .06, (0, 0, .03), mat('#5a2f18', .4), bev=.02); cyl(.2, .06, (0, 0, .085), mat('#8a5226', .4), bev=.02); tor(.215, .012, (0, 0, .065), OR()); X['socle'] = A.group((0, 0, 0), (.16, -.86, 0), 1, O[n:]); X['eclat'] = []; q = T.base_mat('#ffd98a', .4, .3, 0, 1.4)
    for k in range(12): sph(.02, (0, 0, 0), q, (1, 1, 2.6)); X['eclat'].append(O[-1])
COUPS = [(1.15, 1.72, 1.86, 1), (2.45, 2.72, 2.84, .7), (3.0, 3.22, 3.33, .7), (4.55, 5.2, 5.33, 1.15)]
def pose_juge(t):
    v = cle(t, [(.35, 0), (.95, 1), (5.9, 1), (6.9, 0)]); l = sum(cle(t, [(a, 0), (b, f), (b + .06, f), (c, 0)]) for a, b, c, f in COUPS); ch = [(elan(t, c, 40, 11), f) for a, b, c, f in COUPS]; choc = sum(e * f for e, f in ch); non = cle(t, [(3.7, 0), (3.95, 1), (4.35, -1), (4.6, 0)]); fier = cle(t, [(5.5, 0), (5.8, 1), (6.3, 1), (6.8, 0)])
    respirer(t); X['tout'].location = (0, 0, .012 * abs(choc)); X['c'].plier(-4 * l + 3 * v * (1 - min(1, l)), 7 * l - 9 * v * (1 - min(1, l)) + 4 * fier, 1 + .035 * l - .03 * abs(choc)); rot(X['tete'], -8 * l + 6 * v * (1 - min(1, l)) + 5 * choc - 8 * fier, 0, 20 * non - 6 * v); X['perruque'].location = (0, .05, 1.7 + .035 * abs(choc)); rot(X['perruque'], 5 * choc, 3 * sum(elan(t, c, 22, 6) * f for a, b, c, f in COUPS), 0); rot(X['rabat'], -10 * abs(choc), 0, 0)
    # au repos il est penché à côté ; levé, la tête du maillet monte ; au coup, elle tombe à plat sur le socle
    p = mel((.66, -.55, .34), (.66, -.86, .335), v); X['maillet'].location = (p[0] + .02 * l, p[1] + .1 * l, p[2] + .6 * l + .012 * abs(choc)); rot(X['maillet'], 6 * l, 28 * (1 - v) - 90 * v + 82 * min(1.1, l) + 4 * abs(choc), -15 * (1 - v)); X['socle'].location.z = 0
    for k, o in enumerate(X['eclat']):
        o.hide_render = True
        for a, b, c, f in COUPS:
            u = (t - c) / .38
            if 0 < u < 1: g = 2 * pi * k / 12; r = .24 + .34 * f * u ** .6; o.hide_render = False; o.location = (.16 + r * cos(g), -.86 + r * sin(g) * .8, .09 + .3 * f * sin(pi * u) * (.5 + .5 * (k % 2))); o.scale = ((1 - u),) * 3; o.rotation_euler = (0, R(70) * cos(g), 0)
CARTES['juge-maillet'] = ('juge', monte_juge, pose_juge)

# ---- Le dictateur : il hurle ses ordres, le poing qui martèle, le doigt pointé sur nous
def monte_dictateur():
    P.corps('#4d5638'); X['c'] = Corps(O[:]); n = len(O); e = [sph(.13, (s * .3, 0, 1.05), OR(), (1.3, 1, .5)) for s in (1, -1)]; X['ep'] = X['c'].suit(1.05, O[n:]); X['med'] = []
    for x, c in ((-.16, OR()), (0, FER()), (.16, mat('#b3262d', .4))): n = len(O); cyl(.055, .04, (x, -.5, .72), c, FX, .01); A.box((.05, .02, .08), (x, -.475, .8), mat('#b3262d', .5), .005); X['med'].append(pivot((x, -.47, .84), O[n:]))
    X['medailles'] = X['c'].suit(.75, [q for q in X['med']]); n = len(O); P.tete(); P.cheveux('#1d1512'); X['bouche'] = Bouche(); k = len(O); P.moustache('#1d1512'); X['moustache'] = pivot((0, -.42, 1.45), O[k:]); k = len(O); m = mat('#3a4228', .55); lathe([(.001, .3), (.45, .3), (.56, .24), (.5, .12), (.42, .05), (.42, -.03)], (0, .02, 1.86), m, sub=2); lathe([(.38, 0), (.5, -.02), (.62, -.07)], (0, -.12, 1.85), NOIR(), mod=lambda x, y, z: (x, min(y, .05), z), solid=.03); sph(.08, (0, -.5, 2.02), OR(), (1, .5, 1)); X['casquette'] = pivot((0, 0, 1.85), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:])
    X['poing'] = main_(T.peau(), 'poing', 1.25); X['doigt'] = main_(T.peau(), 'pointe', 1.25)
CRIS = [(.75, .5), (1.4, .38), (1.85, .38), (2.3, .75), (3.45, .3), (3.8, .3), (4.15, .95), (5.45, .42), (5.95, .5)]
def pose_dictateur(t):
    o = sum(coup(t, a, d) * (.75 + .5 * (d > .6)) for a, d in CRIS); r = o * sin(t * 62); long = coup(t, 2.3, .75) + coup(t, 4.15, .95); v = cle(t, [(.2, 0), (.7, 1), (6.4, 1), (7.1, 0)]); p = cle(t, [(3.05, 0), (3.5, 1), (5.2, 1), (5.7, 0)]); poing = cle(t, [(.25, 0), (.85, 1), (6.3, 1), (7.1, 0)]); regard = cle(t, [(.9, 0), (1.3, -1), (2.0, -1), (2.4, 1), (3.0, 1), (3.4, 0), (5.1, 0), (5.5, -1), (6.1, -.8), (6.7, 0)])
    respirer(t); X['tout'].location = (.006 * r, 0, .03 * o * v); X['c'].plier(5 * regard * v, 5 * v * (1 - o) - 13 * o - 6 * p, 1 + .05 * v + .03 * o); rot(X['tete'], -6 * v + 9 * o * (1 - p) + 6 * o * p + .9 * r, 3 * regard, 27 * regard + 1.2 * r); X['bouche'].poser(17 + 7 * o, .015 + .185 * o + .012 * r, -.015, 1.335 - .03 * o)
    X['moustache'].location = (0, -.42 - .012 * o, 1.45 + .05 * o); rot(X['moustache'], 0, 2.5 * r, 0); X['casquette'].location = (0, 0, 1.85 + .035 * o + .006 * r); rot(X['casquette'], -4 * o, 1.4 * r, 0); [rot(m, -10 * o + 6 * sin(t * 21 + k), 14 * sin(t * 17 + k * 1.3) * (.25 + o) * v, 0) for k, m in enumerate(X['med'])]
    # le poing frappe l'air à chaque mot ; le doigt vient droit vers nous
    f = o * (1 - p); a = Vector((-.74, -.62, 1.35 + .16 * v)); X['poing'].location = cachee(-1, a + Vector((.06 * f, -.16 * f, -.34 * f)), poing); rot(X['poing'], 8 - 38 * f, 10 - 12 * f, 12); d = Vector((.52 - .1 * p, -.75 - .16 * o * p, 1.02 + .05 * o * p)); X['doigt'].location = cachee(1, mel((.74, -.45, .82), d, p), v); rot(X['doigt'], 84 * p + 6 * o * p + 14 * (1 - p), -14 * (1 - p) + 0 * p, -12 * p); X['doigt'].location.z += .02 * r * p
CARTES['dictateur-cri'] = ('dictateur', monte_dictateur, pose_dictateur)

# ---- Le bouc : il rumine, lève la tête et bêle
def monte_bouc():
    P.corps('#8b7a66'); P.col('#a33b32'); X['c'] = Corps(O[:]); n = len(O); w = mat('#efe8da', .65); sph(.4, (0, 0, 1.56), w, (.95, 1, 1.1)); h = mat('#6b5138', .5); X['or_'] = []; X['yeux'] = []
    for s in (1, -1):
        tube([(s * .16, 0, 1.92), (s * .32, .12, 2.25), (s * .6, .15, 2.2), (s * .68, .05, 1.92)], .075, h); k = len(O); sph(.05, (s * .18, -.36, 1.66), NOIR()); X['yeux'].append(pivot((s * .18, -.35, 1.66), O[k:])); k = len(O); sph(.13, (s * .46, .02, 1.62), w, (1.4, .6, .6)); X['or_'].append(pivot((s * .34, .02, 1.63), O[k:]))
    sph(.2, (0, -.33, 1.43), w, (1, .92, .66)); k = len(O); r = mat('#c98a80', .5); [sph(.03, (s * .045, -.505, 1.475), r, (1.1, .6, .8)) for s in (1, -1)]; sph(.04, (0, -.51, 1.455), r, (1.1, .6, .7)); X['truffe'] = pivot((0, -.45, 1.46), O[k:]); sph(.155, (0, -.31, 1.36), mate('#4a1018'), (.92, .95, .55))
    k = len(O); sph(.17, (0, -.31, 1.32), w, (.95, .95, .5)); sph(.125, (0, -.33, 1.37), mate('#5a1620'), (.95, .95, .3)); tube([(0, -.2, 1.38), (0, -.34, 1.395), (0, -.45, 1.385)], .05, mate('#e07a86')); O[-1].scale = (1.3, 1, 1); d = IVO(); [A.box((.034, .02, .035), (x, -.448 + abs(x) * .35, 1.392), d, .006) for x in (-.06, -.02, .02, .06)]; j = len(O); cyl(.1, .34, (0, -.36, 1.12), w, (pi, 0, 0), .02, r2=.0); X['barbe'] = pivot((0, -.35, 1.27), O[j:]); X['jaw'] = pivot((0, -.12, 1.4), O[k:]); X['tete'] = X['c'].suit(1.2, O[n:])
def pose_bouc(t):
    b = sum(cle(t, [(a, 0), (a + .16, 1), (c - .3, .85), (c, 0)]) for a, c in ((1.35, 2.95), (3.35, 4.05), (4.35, 6.0))); prend = coup(t, .8, .6) + coup(t, 3.0, .4) * .5; m = cle(t, [(0, 1), (.7, 1), (.95, 0), (6.3, 0), (6.7, 1), (7.5, 1)]); mach = tour(t, 14); q = b * sin(t * 2 * pi * 9); lev = cle(t, [(1.1, 0), (1.55, 1), (2.8, 1), (3.15, .35), (3.4, .8), (4.0, .7), (4.2, .35), (4.6, 1.1), (5.7, 1.1), (6.4, 0)])
    regard = cle(t, [(.2, 0), (.6, .6), (1.1, .6), (1.6, .35), (3.0, .3), (3.4, -.6), (4.1, -.6), (4.6, 0), (6.0, 0), (6.6, 0)]); respirer(t); X['c'].plier(3 * regard, -7 * lev + 6 * prend, 1 + .06 * lev - .04 * prend + .006 * q); rot(X['tete'], -15 * lev + 8 * prend + 1.2 * q + 2 * m * sin(mach), 3 * regard + 1.0 * q, 34 * regard)
    rot(X['jaw'], 25 * b + 5 * q + m * (3 + 3 * sin(mach)), 0, 0); X['jaw'].location = (.022 * m * cos(mach) + .008 * q, -.12, 1.4 - .012 * b); rot(X['barbe'], -14 * b + 9 * b * sin(t * 57 - 1) + 4 * m * sin(mach - 1), 7 * m * sin(mach - .6), 0); rot(X['truffe'], -3 * b, 2 * m * sin(mach), 0); X['truffe'].location.z = 1.46 + .008 * b
    for s, e in zip((1, -1), X['or_']): c = coup(t, .35, .22) + coup(t, 6.85, .22) if s > 0 else coup(t, .5, .22) + coup(t, 7.05, .22); rot(e, 0, s * (12 * lev + 5 * q - 24 * c), s * 10 * b)
    cl = max(coup(t, .15, .2), coup(t, 3.1, .2), coup(t, 6.5, .22), .78 * b)
    for e in X['yeux']: e.scale = (1 + .15 * cl, 1, max(.12, 1 - cl))
CARTES['bouc-cri'] = ('bouc', monte_bouc, pose_bouc)

# ---- Plusieurs pions sur la même carte : chacun a son corps souple, sa tête et sa main
class Pion:
    def __init__(s, c, cheveux, long, k, noeud=None, main=None):
        n = len(O); P.corps(c); s.c = Corps(O[n:]); m = len(O); P.tete(); P.cheveux(cheveux, long); s.noeud = None; s.k = k
        if noeud: q = len(O); [sph(.12, (e * .13, -.1, 2.08), mat(noeud, .4), (1.2, .6, .8)) for e in (1, -1)]; sph(.05, (0, -.12, 2.07), OR()); s.noeud = pivot((0, -.08, 2.0), O[q:])
        s.tete = s.c.suit(1.2, O[m:]); s.tout = A.group((0, 0, 0), (0, 0, 0), k, [o for o in O[n:] if o.parent is None]); s.main = main_(T.peau(), main, .85 if main == 'pointe' else .85) if main else None
    def place(s, x, y, z=0, yaw=0, e=0, pen=0):   # e : écrasement (+) ou étirement (-)
        u = 1 - e; s.tout.location = (x, y, z); s.tout.rotation_euler = (0, R(pen), R(yaw)); s.tout.scale = (s.k * (2 - u), s.k * (2 - u), s.k * u)
def saut(t, a, d, h):   # hauteur et écrasement d'un saut qui part à a et dure d
    k = (t - a) / d; return (h * 4 * k * (1 - k) if 0 < k < 1 else 0), .13 * coup(t, a - .17, .2) + .12 * max(0, elan(t, a + d, 15, 8)) - (.07 * abs(1 - 2 * k) if 0 < k < 1 else 0)

# ---- Les deux sœurs : elles se reconnaissent, sautent de joie, se tapent dans les mains et se serrent joue contre joue
def monte_soeur():
    X['s'] = [Pion('#c2557a', '#7d4420', 1, .84, '#f0e2e6', 'plate') for _ in (0, 1)]; X['s'][0].main.scale = (-1, 1, 1); X['coeurs'] = []
    for k in range(9): n = len(O); P.coeur(.15 + .04 * (k % 3), (0, 0, 0), ['#e0294d', '#ff7a9a', '#d1203f'][k % 3], .12, FX); X['coeurs'].append(A.group((0, 0, 0), (0, 0, 0), 1, O[n:]))
    X['tout'] = 0
def pose_soeur(t):
    vu = cle(t, [(.75, 0), (1.05, .55), (1.3, .45), (1.5, 1), (6.4, 1), (7.0, 0)]); ail = cle(t, [(0, 0), (.3, 1), (.7, 1), (.95, 0)]); recul = cle(t, [(1.75, 0), (2.1, 1), (2.3, 1), (2.65, 0)]); tape = cle(t, [(2.1, 0), (2.62, 1), (2.78, 1), (3.1, .0)]); leve = cle(t, [(1.9, 0), (2.4, 1), (4.35, 1), (4.75, 0)]); cal = cle(t, [(4.55, 0), (5.1, 1), (6.2, 1), (6.8, 0)]); bal = cal * sin(tour(t, 4)); claque = elan(t, 2.66, 30, 9); tenu = cle(t, [(2.9, 0), (3.15, 1), (4.3, 1), (4.6, 0)]); X['ombres'] = []
    for i, s in enumerate(X['s']):
        c = -1 if i == 0 else 1; z = e = 0   # c : son côté
        for a, d, h in ((1.45, .32, .13), (3.12 + .0 * i, .36, .22), (3.6, .36, .24), (4.08, .36, .2)): q, w = saut(t, a + (.05 * i if a < 2 else 0), d, h); z += q; e += w
        x = c * (.54 + .07 * recul); s.place(x, .03 * c * -1, z, -c * (34 * vu * (1 - .75 * cal)) + c * 16 * ail, e + .008 * sin(tour(t, 2) + i))
        dedans = -c; s.c.plier(dedans * (9 * vu * (1 - recul) * (1 - cal) + 17 * cal - 10 * recul - 6 * ail) + 3.5 * bal, -3 * leve + 2 * cal, 1 + .03 * leve - .02 * cal); rot(s.tete, -5 * leve + 3 * cal + 4 * sin(t * 30) * coup(t, 1.4, .4), dedans * (9 * cal + 4 * vu) + 3 * bal, dedans * (30 * vu * (1 - .6 * cal)) - dedans * 34 * ail); rot(s.noeud, 16 * elan(t, 1.8, 16, 5) + 60 * e, 12 * sin(tour(t, 4) + i) * cal, 0)
        # les mains : elles montent, claquent l'une contre l'autre, puis restent serrées pendant les sauts
        m = Vector((c * (.44 * (1 - max(tape, tenu)) + .062 + .02 * max(0, claque)), -.56, .98 + .16 * leve + z * .9)); b = Vector((c * .56, .85, .45)); g = Vector((c * .08, .35, .85)); s.main.location = mel(mel(b, g, leve), mel(g, m, leve), leve); s.main.rotation_euler = (R(-6 * leve), R(-c * 8 * (1 - tenu)), R(-c * -78 * leve)); X['ombres'].append((x, 0, z, s.k))
    for k, h in enumerate(X['coeurs']):
        u = (t - (2.72 if k < 3 else 4.7 + .2 * (k - 3)) - .04 * k) / (1.1 if k < 3 else 1.5); v = 0 < u < 1; montrer(h, v)
        if v: h.location = ((.26 * (k - 1) * (1 + u) if k < 3 else .34 * sin(k * 2.6) + .07 * sin(7 * u + k)), -.62, 1.35 + .95 * u ** .8); q = min(1, u * 5) * min(1, (1 - u) * 3); h.scale = (q,) * 3; rot(h, 0, 12 * sin(6 * u + k), 25 * sin(5 * u + k))
CARTES['soeurs-retrouvailles'] = ('soeur', monte_soeur, pose_soeur)

# ---- Les trois frères : ils bondissent chacun dans un angle et se montrent du doigt, l'un après l'autre
def monte_frere(): X['s'] = [Pion('#2f6db5', '#4a2e1c', 0, k, None, 'pointe') for k in (.8, .8, .86)]; X['tout'] = 0
DEPART = [(-.58, .15), (.58, .15), (0, -.3)]; COIN = [(-.65, -.3), (.65, -.3), (0, .6)]
VISE = [[(1.75, 1), (3.35, 2), (4.75, 1)], [(2.1, 2), (3.7, 0), (4.75, 2)], [(2.45, 0), (4.05, 1), (4.75, 0)]]   # (quand, qui il montre)
def pose_frere(t):
    pos = []; X['ombres'] = []
    for i in range(3):
        a, b = .45 + (.0, .16, .32)[i], 5.75 + (.0, .14, .28)[i]; k = lisse((t - a) / .55) - lisse((t - b) / .55); z1, e1 = saut(t, a, .55, .42); z2, e2 = saut(t, b, .55, .42); p = mel(DEPART[i], COIN[i], k); pos.append((p[0], p[1], z1 + z2, e1 + e2, k))
    for i, s in enumerate(X['s']):
        x, y, z, e, k = pos[i]; d = Vector((0, -1, 0)); choc = 0; pointe = cle(t, [(VISE[i][0][0] - .22, 0), (VISE[i][0][0] + .06, 1), (5.45, 1), (5.8, 0)]); surpris = 0
        for q, (quand, qui) in enumerate(VISE[i]):   # il se tourne d'un coup vers celui qu'il montre
            c = Vector((COIN[qui][0] - COIN[i][0], COIN[qui][1] - COIN[i][1], 0)).normalized(); d = d.lerp(c, lisse((t - quand + .2) / .26)); choc += elan(t, quand + .06, 22, 6)
            for j in range(3):
                for h, w in VISE[j]:
                    if w == i and q == 0: surpris += coup(t, h + .1, .3)
        d = d.lerp(Vector((0, -1, 0)), lisse((t - 5.35) / .4)); d.normalize(); yaw = math.degrees(math.atan2(d.x, -d.y)); f = math.radians(yaw); yaw = max(-58, min(58, yaw)); s.place(x, y, z, yaw * .5, e + .02 * abs(choc) + .008 * sin(tour(t, 2) + i), 0)
        s.c.plier(4 * surpris * (1 if i % 2 else -1), -7 * pointe - 6 * choc * .6 + 9 * surpris, 1 + .03 * pointe + .04 * surpris); rot(s.tete, 4 * pointe - 7 * surpris, 8 * choc * .5 + 9 * cle(t, [(4.95, 0), (5.15, 1), (5.3, 1), (5.5, 0)]) * (1 if i != 1 else -1), yaw * .5)
        # la main : le doigt vise vraiment l'autre
        d = Vector((d.x, d.y * .3, 0)).normalized(); m = Vector((x, y - (.5 if i < 2 else .42), 0)) + d * (.1 + .12 * pointe + .07 * choc) + Vector((0, 0, (.9 if i < 2 else 1.12) + z)); cache = Vector((x, y + .5 * s.k, .55 + z)); s.main.location = cache.lerp(m, pointe) + Vector((0, -.1, .25)) * sin(pi * pointe); s.main.rotation_mode = 'QUATERNION'; s.main.rotation_quaternion = Quaternion((1, 0, 0, 0)).slerp((d + Vector((0, 0, .04 + .12 * choc))).to_track_quat('Z', 'X'), pointe); montrer(s.main, pointe > .03); X['ombres'].append((x, y, z, s.k))
CARTES['freres-doigt'] = ('frere', monte_frere, pose_frere)

# ---- Le chien-loup : la couture glisse, tout devient chien, puis tout devient loup
def moitie(objets, cote):   # ne montre que ce qui est d'un côté de la couture, avec un fil d'or au bord
    faits = {}
    for o in objets:
        if o.type in ('EMPTY', 'LIGHT'): continue
        for sl in o.material_slots:
            m = sl.material
            if m is None: continue
            if m not in faits:
                c = faits[m] = m.copy(); t = c.node_tree; s = next(q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'); sh = s.inputs[0].links[0].from_socket; co = t.nodes.new('ShaderNodeTexCoord'); co.object = X['couture']; x = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(co.outputs['Object'], x.inputs[0]); on = t.nodes.new('ShaderNodeMath'); on.operation = 'SINE'; f = t.nodes.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = 17; t.links.new(x.outputs[2], f.inputs[0]); t.links.new(f.outputs[0], on.inputs[0]); a = t.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .012; t.links.new(on.outputs[0], a.inputs[0]); t.links.new(x.outputs[0], a.inputs[2])
                g = t.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN' if cote < 0 else 'LESS_THAN'; g.inputs[1].default_value = 0; t.links.new(a.outputs[0], g.inputs[0]); ab = t.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; t.links.new(a.outputs[0], ab.inputs[0]); fi = t.nodes.new('ShaderNodeMath'); fi.operation = 'LESS_THAN'; t.links.new(ab.outputs[0], fi.inputs[0]); fi.inputs[1].default_value = 0; X['fils'].append(fi.inputs[1]); em = t.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = lin('#ffd27a'); em.inputs[1].default_value = 2.2; m1, m2 = t.nodes.new('ShaderNodeMixShader'), t.nodes.new('ShaderNodeMixShader'); tr = t.nodes.new('ShaderNodeBsdfTransparent')
                for u, w in ((fi.outputs[0], m1.inputs[0]), (sh, m1.inputs[1]), (em.outputs[0], m1.inputs[2]), (g.outputs[0], m2.inputs[0]), (m1.outputs[0], m2.inputs[1]), (tr.outputs[0], m2.inputs[2]), (m2.outputs[0], s.inputs[0])): t.links.new(u, w)
            sl.material = faits[m]
def monte_chien():
    X['couture'] = bpy.data.objects.new('couture', None); bpy.context.collection.objects.link(X['couture']); X['fils'] = []; X['b'] = []
    for corps, c, clair, yeux, bout, k in (('#8a5a34', '#c08a50', '#f6e2c4', '#ffb020', '#f6e2c4', dict(crocs=0, mechant=-.35, gros=1.25)), ('#40356a', '#5a4a8a', '#c9c2e6', '#ffb020', '#5a4a8a', dict(crocs=2, mechant=1.2))):
        n = len(O); chien = clair == '#f6e2c4'; P.corps(corps); b = dict(c=Corps(O[n:]), or_=[], gueule=None); q = len(O); B.queue(c, bout, 1); p = Vector((.3, .14, .08)); l = O[q:]; b['queue'] = A.group((0, 0, 0), tuple(p), 1, l)
        for o in l: o.location = o.location - p
        g0 = B.group
        def group(rot=(0, 0, 0), loc=(0, 0, 0), s=1, items=None):
            if tuple(loc) == (0, .0, .05):   # la mâchoire et la langue vont avec le museau
                items = list(items); z = len(O); sph(.13, (0, -.5, .2), mate('#4a1018'), (1.0, 1.2, .4)); j = len(O); sph(.13, (0, -.49, .155), mat(clair, .55), (1.0, 1.25, .34)); b['mach'] = A.group((0, 0, 0), (0, -.2, .2), 1, O[j:]); [setattr(o, 'location', o.location - Vector((0, -.2, .2))) for o in O[j:] if o.parent is b['mach']]
                if chien: j = len(O); ext(rnd([(-.055, 0), (.055, 0), (.06, -.16), (0, -.24), (-.06, -.16)], .05), .03, (0, 0, 0), mate('#e56a7c', .45), .012); b['langue'] = A.group((R(-20), 0, 0), (0, -.64, .2), 1, O[j:]); items += [b['langue']]
                items += [o for o in O[z:] if o.parent is None and o not in items]
            e = g0(rot, loc, s, items)
            if chien and tuple(loc) == (.27, .04, .42): b['jamais'] = e; w = len(O); sph(.17, (0, 0, -.16), mat(c, .5, 0, .2), (.6, .45, 1.4)); e = g0((R(-4), R(-20), 0), (.4, -.06, .38), 1, O[w:]); b['or_'].append((e, 1)); return e
            if abs(loc[2] - .42) < 1e-6 or abs(loc[2] - .38) < 1e-6: b['or_'].append((e, 1 if loc[0] > 0 else -1))
            return e
        B.group = group; q = len(O); B.tete(c, clair, yeux, rot=(0, 0, 0), leve=.001, pliee=chien, **k); B.group = g0; b['tete'] = b['c'].suit(1.2, O[q:]); b['objets'] = O[n:]; b['tout'] = A.group((0, 0, 0), (0, 0, 0), 1 if chien else .994, [o for o in O[n:] if o.parent is None]); X['b'].append(b)   # le loup est un cheveu plus petit : deux surfaces au même endroit se cachent
    q = len(O); P.col('#b3262d', 1.14, .27, .07); X['collier'] = O[q:]; b = X['b'][0]; X['col'] = b['c'].suit(1.14, O[q:]); q = len(O); cyl(.1, .04, (0, -.38, 1.0), A.BR(), FX, .01); m = pivot((0, -.33, 1.1), O[q:]); X['med'] = b['c'].suit(1.13, [m]); X['medaille'] = m
    for b, s in zip(X['b'], (-1, 1)): moitie(b['objets'], -1 if s < 0 else 1)
    X['tout'] = A.group(items=[o for o in O if o.parent is None])
def pose_chien(t):
    s = cle(t, [(.45, 0), (1.3, 1.15), (3.45, 1.15), (4.5, -1.15), (6.35, -1.15), (7.2, 0)]); ch = cle(t, [(.9, 0), (1.35, 1), (3.35, 1), (3.75, 0)]); lo = cle(t, [(4.0, 0), (4.6, 1), (6.2, 1), (6.75, 0)]); sec = (coup(t, .5, .8) + coup(t, 3.5, 1.0) + .8 * coup(t, 6.4, .75)) * sin(t * 34); h1, e1 = saut(t, 1.75, .3, .12); h2, e2 = saut(t, 2.15, .3, .12); gr = lo * sin(t * 60)
    X['couture'].location = (s, 0, 0); X['extra'] = {'couture': s}; bord = .011 if abs(s) > .02 else .011 * abs(s) / .02
    for f in X['fils']: f.default_value = bord
    X['tout'].location = (0, -.12 * lo, h1 + h2); u = 1 - e1 - e2 + .008 * sin(tour(t, 2)); X['tout'].scale = (2 - u, 2 - u, u); ha = ch * sin(t * 2 * pi * 3.6); pen = ch * cle(t, [(2.5, 0), (2.75, 1), (3.1, 1), (3.4, 0)])
    for k, b in enumerate(X['b']):
        montrer(b['tout'], s > -1.14 if k == 0 else s < 1.14); 'jamais' in b and montrer(b['jamais'], False)
        b['c'].plier(3 * ch * sin(t * 13) * .6 + 2 * sec, 4 * ch - 20 * lo + .8 * ha, 1 + .02 * ch - .05 * lo); rot(b['tete'], -7 * ch + 1.5 * ha + 9 * lo + .8 * gr, 6 * sec + 20 * pen, 13 * sec + 6 * ch * sin(t * 3) + 13 * lo * sin((t - 4.3) * 2.6)); w = ch * sin(t * 26)
        rot(b['queue'], 5 * ch, 11 * w - 6 * lo + 5 * sin(tour(t, 3)) * (1 - ch) * (1 - lo), 24 * w); b['mach'].rotation_euler = (R(3 + ch * (13 + 5 * sin(t * 2 * pi * 3.6)) + lo * (15 + 3 * sin(t * 47))), 0, 0)
        for e, c in b['or_']:
            if k == 0: e.rotation_euler = (R(-4 + 6 * ha), c * R(-20 - 9 * (h1 + h2) * 8 - 6 * ch * sin(t * 13 + c) - 8 * sec * c), 0)
            else: e.rotation_euler = (R(4 + 26 * lo), c * R(20 + 16 * lo) + R(5 * sec), 0)
        if 'langue' in b: q = ch; b['langue'].scale = (1, 1, max(.02, q * (1 + .1 * ha))); rot(b['langue'], -22 + 7 * ha, 5 * sin(t * 11), 0); montrer(b['langue'], q > .03 and s > -1.14)
    rot(X['medaille'], 10 * sin(t * 13) * ch + 60 * (e1 + e2), 16 * sin(t * 13 + 1) * ch + 14 * sec, 0)
CARTES['chien-loup-mue'] = ('chien', monte_chien, pose_chien)
