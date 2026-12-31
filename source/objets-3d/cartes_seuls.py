# Les cartes animées des solitaires (voir vivant.py) : l'ange lévite, le joueur de flûte joue, l'assassin guette puis nous fonce dessus, le pyromane fait tourner son bâton de feu.
from vivant import *

# ---- L'ange : il s'élève, ses ailes battent, son anneau tourne
def monte_ange():
    P.corps('#f1ede2'); P.col(OR()); X['c'] = Corps(O[:]); X['ailes'] = []; m = mat('#f7f3ea', .6); Q = rnd([(.12, .0), (.45, .55), (1.0, .8), (.98, .45), (.86, .36), (.86, .12), (.7, .07), (.66, -.16), (.45, -.16), (.3, -.3)], .09)
    for s in (1, -1): n = len(O); ext([(s * x, y) for x, y in Q][::s], .09, (0, .3, .95), m, .035); X['ailes'].append(pivot((s * .16, .3, .95), O[n:]))
    n = len(O); P.tete(); P.cheveux('#d9b45c', 1); X['tete'] = X['c'].suit(1.2, O[n:])
    n = len(O); X['or'] = T.base_mat('#ffcf6a', .2, .7, .4, .5); tor(.33, .036, (0, 0, 0), X['or'])   # l'anneau porte des perles et des étoiles : on le voit tourner
    for k in range(10):
        a = 2 * pi * k / 10
        if k % 2: sph(.036, (.33 * cos(a), .33 * sin(a), 0), T.base_mat('#fff6dc', .1, 0, 1, .5))
        else: ext([((.1 if i % 2 == 0 else .042) * sin(pi * i / 5), (.1 if i % 2 == 0 else .042) * cos(pi * i / 5)) for i in range(10)], .035, (.35 * cos(a), .35 * sin(a), 0), OR(), .008, (pi / 2, 0, a + pi / 2))
    X['anneau'] = A.group((0, 0, 0), (0, 0, 0), 1, O[n:]); X['halo'] = A.group((R(12), 0, 0), (0, .05, 2.28), 1, [X['anneau']])
    q = T.base_mat('#ffd98a', .5, 0, 0, 2.2); X['poussiere'] = []
    for k in range(16): sph(.017 + .009 * (k % 3), (0, 0, 0), q); X['poussiere'].append(O[-1])
    z = bpy.data.lights.new('halo', 'POINT'); z.color = lin('#ffd48a')[:3]; z.shadow_soft_size = .3; o = bpy.data.objects.new('halo', z); bpy.context.collection.objects.link(o); o.location = (0, -.35, 2.45); O.append(o); X['lum'] = z
    X['corps'] = A.group(items=[o for o in O if o.parent is None and o not in X['poussiere']]); X['tout'] = X['corps']
def pose_ange(t):
    v = cle(t, [(.5, 0), (2.3, 1), (5.2, 1), (7.1, 0)]); pre = coup(t, .15, .75); z = .15 * v + .025 * v * sin(tour(t, 3)); bat = tour(t, 8)
    X['tout'].location = (.02 * v * sin(tour(t, 2)), 0, z - .015 * pre); X['tout'].scale = (1 + .02 * pre, 1 + .02 * pre, 1 - .035 * pre + .02 * v); X['tout'].rotation_euler = (0, 0, R(4) * v * sin(tour(t, 1)))
    X['c'].plier(2 * v * sin(tour(t, 2) + .5), -4 * pre + 5 * v, 1 + .03 * v); rot(X['tete'], 8 * pre - 9 * v + 2 * sin(tour(t, 2)), 3 * v * sin(tour(t, 1)), 4 * v * sin(tour(t, 1) + 1))
    for s, e in zip((1, -1), X['ailes']): a = (5 + 21 * v) * sin(bat) - 6 * v; rot(e, 6 * v * sin(bat - .7), s * (-7 * v - (3 + 11 * v) * sin(bat - .5)), s * a)
    X['anneau'].rotation_euler = (0, 0, 2 * pi * 5 * lisse((t - .3) / 7.0)); th = 2 * pi * 2 * lisse((t - .3) / 7.0); X['halo'].location = (0, .05, 2.28 - .05 * v + .015 * v * sin(tour(t, 3) - 1)); X['halo'].rotation_euler = (R(12 + 9 * v * cos(th)), R(9 * v * sin(th)), 0)
    X['or'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .5 + .7 * v; X['lum'].energy = .5 + 9 * v
    for k, o in enumerate(X['poussiere']): u = (k * .618 + 3 * t / DUREE) % 1; a = k * 2.4 + 1.2 * u; r = .75 + .25 * sin(k * 5.1); o.location = (r * cos(a), .55 * r * sin(a) - .1, .15 + 2.3 * u); s = v * sin(pi * u) * (.7 + .3 * sin(tour(t, 9) + k)); o.scale = (max(.001, s),) * 3; o.hide_render = s < .04
CARTES['ange-levite'] = ('ange', monte_ange, pose_ange)

# ---- Le joueur de flûte : il porte la flûte à sa bouche, la mélodie s'envole
def note(m, genre):
    n = len(O); sph(.082, (0, 0, 0), m, (1.25, .55, .92)); O[-1].rotation_euler = (0, R(-22), 0); cyl(.017, .36, (.085, 0, .18), m, bev=0)
    if genre: sph(.082, (.27, 0, .03), m, (1.25, .55, .92)); O[-1].rotation_euler = (0, R(-22), 0); cyl(.017, .36, (.355, 0, .21), m, bev=0); ext([(.07, .32), (.37, .35), (.37, .42), (.07, .39)], .04, (0, 0, 0), m, .008)
    else: tube([(.085, 0, .35), (.15, 0, .28), (.2, 0, .2), (.17, 0, .13)], .02, m)
    return A.group((0, 0, 0), (0, 0, 0), 1, O[n:])
def monte_flute():
    P.corps('#3c7a4a'); P.col('#c23b32'); X['c'] = Corps(O[:]); n = len(O); P.tete(); P.cheveux('#b0602a'); P.bord('#3c7a4a', 1.82, .6, .36, pointe=.6); k = len(O); tube([(.28, -.1, 1.95), (.5, 0, 2.25), (.75, .1, 2.3)], .05, mat('#e0a22c', .6)); X['plume'] = pivot((.28, -.1, 1.95), O[k:])
    k = len(O); cyl(.05, .98, (.36, 0, 0), OR(), (0, pi / 2, 0), .012); [tor(.052, .013, (x, 0, 0), OR(), (0, pi / 2, 0)) for x in (-.11, .12, .83)]; [cyl(.02, .02, (x, -.045, .025), NOIR(), (R(60), 0, 0), bev=0) for x in (.24, .36, .48, .6, .72)]
    X['doigts'] = []   # deux mains dorées tiennent la flûte, les doigts jouent
    for x in (.33, .64):
        j = len(O); sph(.085, (x, -.02, -.12), T.peau(), (1.1, .75, .85)); tor(.055, .018, (x, .0, -.2), OR())
        for i in range(3): d = len(O); q = x - .06 + .06 * i; tube([(q, -.075, -.13), (q, -.105, -.04), (q, -.072, .04)], .026, T.peau()); sph(.026, (q, -.072, .04), T.peau()); X['doigts'].append(pivot((q, -.075, -.13), O[d:]))
    X['flute'] = A.group((0, 0, 0), (0, 0, 0), 1, O[k:]); X['tete'] = X['c'].suit(1.2, O[n:]); cs = [OR(), mat('#e0a22c', .4), mat('#c23b32', .4), OR()]; X['notes'] = [note(cs[k % 4], k % 3 == 1) for k in range(9)]
    X['tout'] = A.group(items=[o for o in O if o.parent is None and o not in X['notes']])
def pose_flute(t):
    j = cle(t, [(.4, 0), (1.35, 1), (6.0, 1), (6.95, 0)]); b = j * sin(tour(t, 5)); b2 = j * sin(tour(t, 10)); respirer(t)
    X['c'].plier(7 * b, -3 * j + 3 * b2, 1 + .02 * b2); rot(X['tete'], 3 * j + 3 * b2, 6 * b, -14 * j + 6 * j * sin(tour(t, 5) + .8)); rot(X['tout'], 0, 1.5 * b, 4 * b); X['tout'].location = (0, 0, .018 * j * abs(sin(tour(t, 5))))
    p = mel((.12, -.62, 1.2), (.0, -.475, 1.44), j); X['flute'].location = p; rot(X['flute'], 0, 24 * (1 - j) + 5 * j + 3 * b2, 10 * (1 - j) - 4 * j); rot(X['plume'], 5 * b2, 12 * j * sin(tour(t, 5) - 1), 8 * b)
    for k, e in enumerate(X['doigts']): rot(e, 0 - 16 * j * max(0, sin(tour(t, 13 + k % 3) + k * 2.1)))
    for k, e in enumerate(X['notes']):
        u = (t - 1.35 - .5 * k) / 1.75; v = 0 < u < 1; montrer(e, v)
        if v: g = -1 if k % 3 == 2 else 1; e.location = ((.45 + .32 * u + .13 * sin(6 * u + k)) if g > 0 else (.05 - .85 * u + .1 * sin(6 * u)), -.75, 1.5 + (.95 + .12 * (k % 2)) * u ** .85); q = min(1, u * 6) * min(1, (1 - u) * 4) * (.85 + .2 * (k % 2)); e.scale = (q,) * 3; rot(e, 0, 14 * sin(7 * u + k), 12 * sin(5 * u))
CARTES['flute-melodie'] = ('flute', monte_flute, pose_flute)

# ---- L'assassin : il penche la tête d'un côté, de l'autre, nous fixe, et court droit sur nous
def monte_assassin():
    P.corps('#17171d'); X['c'] = Corps(O[:]); n = len(O); P.tete(); P.capuche('#17171d'); A.box((.7, .12, .24), (0, -.38, 1.4), mate('#8c1f1f', .75), .05); X['tete'] = X['c'].suit(1.2, O[n:]); P.epee(0, 0, 0); X['epee'] = pivot((0, 0, 1.18), O[-1:])
def pose_assassin(t):
    g = cle(t, [(.35, 0), (.95, 1), (1.6, 1), (2.2, -1), (2.85, -1), (3.1, 0)]); f = cle(t, [(2.9, 0), (3.12, 1), (6.3, 1), (6.9, 0)]); bas = cle(t, [(3.15, 0), (3.5, 1), (3.62, 1), (3.8, 0)])
    u = max(0, min(1, (t - 3.55) / 1.25)); av = u * u * (1.6 - .6 * u); re = lisse((t - 5.55) / .95); y = -4.35 * av * (1 - re); court = min(1, max(0, (t - 3.55) / .15)) * min(1, max(0, (4.85 - t) / .15)); pas = (t - 3.55) * 2 * pi * 2.1; saut = sin(pi * re)
    frein = elan(t, 4.8, 11, 4.5); taille = cle(t, [(4.82, 0), (5.16, 1), (5.36, 1), (5.7, 0)])
    X['tout'].location = (.09 * court * sin(pas), y - .12 * frein, .13 * court * abs(sin(pas)) + .22 * saut - .05 * bas); X['tout'].rotation_euler = (R(9) * court - R(7) * saut * 1 + R(6) * bas, R(6) * court * sin(pas), R(-7) * g + R(5) * court * sin(pas + 1)); s = 1 - .05 * bas + .04 * saut; X['tout'].scale = (2 - s, 2 - s, s)
    X['c'].plier(15 * g + 8 * court * sin(pas + .6), -13 * bas - 17 * court + 12 * frein + 9 * saut - 6 * taille, 1 + .04 * abs(g)); rot(X['tete'], 5 * f + 8 * bas - 6 * court * 1 + 6 * taille, 17 * g + 7 * elan(t, 3.1, 14, 6), 33 * g - 5 * court * sin(pas))
    l = cle(t, [(3.1, 0), (3.6, 1), (5.7, 1), (6.6, 0)]); p = mel((-.9 + .06 * g, -.45, 1.5 + .04 * abs(g)), (-.6, -.62, 1.25 + .06 * court * sin(pas)), l); p = mel(p, (.12, -.8, 1.3), taille); X['epee'].location = p; X['epee'].rotation_euler = (R(-158 * l + 30 * taille), R(-14 * (1 - l) - 4 * g - 20 * l + 105 * taille), R(-10 * l + 4 * court * sin(pas)))
CARTES['assassin-ruee'] = ('assassin', monte_assassin, pose_assassin)

# ---- Le pyromane : ses cheveux sont de vraies flammes, il fait tournoyer son bâton de feu
def monte_pyro():
    P.corps('#4a2a22'); X['c'] = Corps(O[:]); n = len(O); P.tete(); sph(.43, (0, .1, 1.63), feu('#ff8a1a', '#ef5a10', '#c22a0a', .75), (.99, .95, 1.03)); X['tete'] = X['c'].suit(1.2, O[n:]); r, o, j = feu('#ff7a18', '#e8440e', '#b81f08', .85), feu('#ff9a1c', '#fa6410', '#c8260a', .95), feu('#ffc62a', '#ff9a14', '#f2540c', .95); X['meches'] = []
    for m, nb, l, e, y0, z0 in ((r, 9, .54, 88, .3, .0), (o, 9, .49, 80, .08, .02), (j, 7, .36, 62, -.1, .05)):
        for k in range(nb): a = R(-e + 2 * e * k / (nb - 1)); X['meches'].append((Flamme(m, l * (.72 + .45 * cos(a) + .12 * sin(k * 4.1)), .125 if m is not j else .09, 11 + (k * 5 + nb) % 6, k * 1.9 + nb), (.37 * sin(a), y0 + .02 * (k % 2), 1.6 + z0 + .34 * cos(a)), (sin(a) * .85, .06, .55 + .5 * cos(a))))
    n = len(O); cyl(.038, 1.0, (0, 0, .5), mat('#e2c79a', .6), bev=.01); sph(.095, (0, 0, 1.03), mat('#a3262d', .5), (1, 1, 1.15)); [tor(.042, .012, (0, 0, z), OR()) for z in (.06, .88)]; X['baton'] = pivot((0, 0, .5), O[n:])
    X['bout'] = [Flamme(o, .5, .13, 13, 0), Flamme(r, .42, .11, 16, 2), Flamme(j, .34, .09, 15, 4)]; q = T.base_mat('#ffb03a', .6, 0, 0, 3); X['brin'] = []
    for k in range(22): sph(.013 + .007 * (k % 3), (0, 0, 0), q); X['brin'].append(O[-1])
    z = bpy.data.lights.new('feu', 'POINT'); z.color = lin('#ff8a2a')[:3]; z.shadow_soft_size = .15; X['lueur'] = bpy.data.objects.new('feu', z); bpy.context.collection.objects.link(X['lueur']); O.append(X['lueur']); X['tout'] = A.group(items=X['c'].l and [o for o, _ in X['c'].l] + [e for e, _ in X['c'].suite])
def baton(t):   # où est le bâton : (milieu, angle)
    v = cle(t, [(.4, 0), (1.3, 1), (6.0, 1), (7.0, 0)]); a = 2 * pi * (lisse((t - 1.3) / 1.7) - lisse((t - 3.9) / 1.7)); c = cle(t, [(1.2, 0), (2.4, 1), (3.4, 1), (4.0, 0), (5.2, -1), (6.2, 0)]); return Vector(mel((.7, -.4, .56), (.42 - .3 * c, -.85, .98 + .08 * abs(c)), v)), a + R(14) * v * sin(tour(t, 2))
def bout(t): p, a = baton(t); return p + Vector((sin(a), 0, cos(a))) * .56
def pose_pyro(t):
    v = cle(t, [(.4, 0), (1.3, 1), (6.0, 1), (7.0, 0)]); p, a = baton(t); b = v * sin(tour(t, 4)); respirer(t); X['c'].plier(7 * b, 3 * v * sin(tour(t, 8)), 1 + .02 * v * sin(tour(t, 8))); rot(X['tete'], -4 * v + 3 * v * sin(tour(t, 8)), 5 * b, -30 * v * (p.x - .42) + 6 * b); rot(X['tout'], 0, 1.5 * b, 3 * b)
    bpy.context.view_layer.update(); M = X['tete'].matrix_world @ Matrix.Translation((0, 0, -1.2)); dt = 1 / 60; M3 = M.to_3x3()
    for f, q, d in X['meches']: f.poser(t, M @ Vector(q), M3 @ Vector(d) + Vector((0, 0, .5)), (-.3 * v * cos(tour(t, 4)), 0, 0))
    X['baton'].location = p; X['baton'].rotation_euler = (0, a, 0); e = bout(t); vit = (e - bout(t - dt)) / dt; vent = -vit * .16
    if vent.length > 1.1: vent = vent.normalized() * 1.1
    for k, f in enumerate(X['bout']): f.poser(t, e + Vector((.03 * (k - 1), .02 * k, -.02)), (0, 0, 1), vent * (1 + .1 * k), 1 + .25 * v)
    X['lueur'].location = e + Vector((0, -.25, .15)); X['lueur'].data.energy = 9 + 3 * sin(tour(t, 31)) + 2 * sin(tour(t, 47))
    for k, o in enumerate(X['brin']):
        n = .9 + .26 * k; u = (t - n) / .95; oui = 0 < u < 1; o.hide_render = not oui
        if oui: g = bout(n); o.location = g + Vector((.22 * sin(k * 2.7) * u + .04 * sin(9 * u + k), -.05, .75 * u + .12)); o.scale = (max(.01, 1 - u) * 1.1,) * 3
CARTES['pyromane-flammes'] = ('pyromane', monte_pyro, pose_pyro)
