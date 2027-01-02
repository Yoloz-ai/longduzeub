# La carte animée du chevalier (voir vivant.py) : une armure laquée, mangée par la rouille. Il lève son épée cran par cran, il coince, sa visière lui tombe dessus ; il la remonte et repose l'épée.
from vivant import *

def rouille(m, combien=.5, repos=False, echelle=2.3):   # la même laque, avec des plaques de rouille : mates, rugueuses, plus nombreuses vers le bas ; combien : 0 rien, 1 presque tout
    t, b = T.noeuds(m); N_, L_ = t.nodes.new, t.links.new; e = b.inputs
    if repos: co = N_('ShaderNodeAttribute'); co.attribute_name = 'repos'; c = co.outputs['Vector']   # le corps plie : la rouille reste collée à sa place
    else: co = N_('ShaderNodeTexCoord'); c = co.outputs['Object']
    def bruit(s, d, w=0): n = N_('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d; n.inputs['Distortion'].default_value = w; L_(c, n.inputs['Vector']); return n.outputs[0]
    def calc(op, *v):
        q = N_('ShaderNodeMath'); q.operation = op
        for k, x in enumerate(v):
            if isinstance(x, (int, float)): q.inputs[k].default_value = x
            else: L_(x, q.inputs[k])
        return q.outputs[0]
    def rampe(x, a, z): r = N_('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; L_(x, r.inputs[0]); r.inputs[1].default_value = a; r.inputs[2].default_value = z; return r.outputs[0]
    def melange(k, a, z, couleur=False):
        x = N_('ShaderNodeMix'); x.data_type = 'RGBA' if couleur else 'FLOAT'; i = (6, 7) if couleur else (2, 3); L_(k, x.inputs[0])
        for j, v in zip(i, (a, z)):
            if hasattr(v, 'is_output'): L_(v, x.inputs[j])
            else: x.inputs[j].default_value = v
        return x.outputs[2 if couleur else 0]
    fin, gros = bruit(echelle * 7, 6), bruit(echelle, 7, .5); xyz = N_('ShaderNodeSeparateXYZ'); L_(c, xyz.inputs[0]); s = calc('ADD', calc('MULTIPLY_ADD', fin, .22, -.11), gros)
    if repos: s = calc('ADD', s, calc('MULTIPLY', rampe(calc('SUBTRACT', .75, xyz.outputs[2]), -.1, .7), .09))
    bord = .68 - .3 * combien; k = rampe(s, bord, bord + .025); vieux = rampe(s, bord + .02, bord + .12)
    teinte = melange(vieux, lin('#8f4218'), lin('#4c2110'), True); teinte = melange(rampe(fin, .45, .7), teinte, lin('#a85a22'), True)
    L_(melange(k, tuple(e['Base Color'].default_value), teinte, True), e['Base Color']); L_(melange(k, e['Roughness'].default_value, .82), e['Roughness']); L_(melange(k, e['Metallic'].default_value, 0.0), e['Metallic']); L_(melange(k, e['Coat Weight'].default_value, .06), e['Coat Weight'])
    u = N_('ShaderNodeBump'); u.inputs['Strength'].default_value = .5; u.inputs['Distance'].default_value = .02; L_(calc('MULTIPLY', k, calc('MULTIPLY_ADD', fin, .8, .35)), u.inputs['Height']); L_(u.outputs[0], e['Normal']); return m

def garder_repos(corps):   # où est chaque point de la peau quand le pion est droit
    for o, v in corps.l: a = o.data.attributes.new('repos', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', v.ravel())
def monte_chevalier():
    P.corps('#8b95a6'); X['c'] = Corps(O[:]); garder_repos(X['c']); rouille(X['c'].l[0][0].data.materials[0], .36, True); acier = lambda q=.36, e=2.3: rouille(T.base_mat('#a9b0bd', .24, .9, 1), q, echelle=e)
    n = len(O); tor(.262, .05, (0, 0, 1.13), acier(.42, 4)); X['gorge'] = X['c'].suit(1.12, O[n:]); n = len(O); P.tete()
    # le heaume : une coque autour de la tête, une fente large sur les yeux, une arête et des rivets
    def fente(x, z): return np.maximum(np.abs(x) - .29, np.abs(z - 1.6) - .135)
    C.coiffe(acier(.36), C.crane(.07, 116) + [(.36, 1.27), (.3, 1.19), (.25, 1.15), (.2, 1.14)], lambda az, x, y, z: np.where(y < 0, C.doux(-.03, .0, fente(x, z)), 1), relief=lambda az, x, y, z: np.where(y < 0, .02 * np.exp(-((fente(x, z) - .03) / .024) ** 2), 0) + .03 * np.exp(-(x / .035) ** 2) * (z > 1.76))
    tor(.452, .026, (0, 0, 1.4), P.OR()); O[-1].scale = (.975, 1.005, 1); [sph(.024, (.468 * sin(a) * .985, -.468 * cos(a) * 1.01, 1.4), P.OR()) for a in (k * pi / 6 + .26 for k in range(12))]
    k = len(O); m = mat('#a33b32', .6); X['plumet'] = [(tube([(0, .02 + .05 * j, 2.02), (.0, .1 + .1 * j, 2.3 - .04 * j), (.02 * (j - 1), .34 + .1 * j, 2.34 - .1 * j), (.03 * (j - 1), .56 + .06 * j, 2.12 - .1 * j)], 1, m), j) for j in range(3)]
    for o, j in X['plumet']:
        for q, r in zip(o.data.splines[0].bezier_points, (.05, .1, .085, .02)): q.radius = r
    cyl(.055, .1, (0, .03, 2.05), P.OR(), bev=.02); X['cimier'] = pivot((0, .03, 2.03), O[k:])
    # la visière : une plaque courbe percée de fentes, qui tourne sur deux gros rivets
    k = len(O); f = acier(.46, 3); V_, F_ = [], []; U, W_ = 60, 24
    for j in range(W_ + 1):
        for i in range(U + 1): a = R(-84 + 168 * i / U); z = -.2 + .4 * j / W_; r = .475 * math.sqrt(max(.1, 1 - (z / .62) ** 2)) + .05 * math.exp(-(a / .5) ** 2) * (1 - (z / .3) ** 2); V_.append((r * sin(a), -r * cos(a), z + .035 * cos(a)))
    trou = lambda i, j: any(abs(j / W_ - h) < .035 for h in (.3, .5, .7)) and 9 < i < U - 10 and abs(i - U / 2) > 3
    F_ = [(j * (U + 1) + i, j * (U + 1) + i + 1, (j + 1) * (U + 1) + i + 1, (j + 1) * (U + 1) + i) for j in range(W_) for i in range(U) if not trou(i, j)]; me = bpy.data.meshes.new('visiere'); me.from_pydata(V_, [], F_); me.materials.append(f); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('visiere', me); bpy.context.collection.objects.link(o)
    q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .035; q = o.modifiers.new('b', 'BEVEL'); q.width = .008; q.segments = 3; O.append(o); [cyl(.06, .06, (s * .475, 0, .0), P.OR(), (0, pi / 2, 0), .015) for s in (1, -1)]; X['visiere'] = A.group((0, 0, 0), (0, 0, 1.6), 1, O[k:]); X['tete'] = X['c'].suit(1.2, O[n:])
    # l'épée, ébréchée et rouillée, tenue par un gantelet
    n = len(O); lame = rouille(T.base_mat('#b3bac6', .2, 1, .6), .47, echelle=3.2); ext([(-.075, 1.0), (.075, 1.0), (.075, .72), (.055, .69), (.075, .65), (.075, .36), (.05, .345), (.072, .3), (.066, .14), (0, 0), (-.066, .14), (-.075, .5), (-.052, .53), (-.075, .57)], .045, (0, 0, 0), lame, .012); A.box((.44, .09, .07), (0, 0, 1.03), rouille(P.OR(), .4, echelle=4), .03); cyl(.042, .26, (0, 0, 1.18), mat('#5a2f1a', .6), bev=.01); sph(.075, (0, 0, 1.34), P.OR()); m = main_(acier(.4, 5), 'tient', 1.05); m.location = (0, -.03, 1.07); X['epee'] = A.group((0, 0, 0), (0, 0, 0), 1, O[n:])
    X['bouts'] = []; q = [T.base_mat(c, .9) for c in ('#8f4218', '#5e2a12', '#a85a22')]
    for k in range(34): a = .012 + .009 * (k % 4); ext([(0, a), (a * .9, -a * .3), (-a * .6, -a * .8)], .008, (0, 0, 0), q[k % 3], .002); X['bouts'].append(O[-1])
    X['tout'] = A.group(items=[o for o in O if o.parent is None and o not in X['bouts']])
def crans(t, l):   # ça grince : on monte par à-coups, avec un petit tremblement à chaque arrêt ; l : (quand, valeur)
    v = cle(t, [x for k, (d, w) in enumerate(l) for x in ((d, l[k - 1][1] if k else w), (d + .16, w))]); return v + sum(.035 * elan(t, d + .15, 46, 9) * (1 if k == 0 or w > l[k - 1][1] else -1) for k, (d, w) in enumerate(l) if k)
CLAC = 3.3; POSE = 6.15
def pose_chevalier(t):
    e = crans(t, [(0, 0), (.6, .22), (1.0, .4), (1.45, .62), (1.95, .82), (4.9, .7), (5.3, .5), (5.65, .3)]) * (1 if t < 5.85 else max(0, 1 - lisse((t - 5.85) / .3))); force = cle(t, [(2.1, 0), (2.4, 1), (CLAC, 1), (CLAC + .1, 0)]); tr = force * sin(t * 62)
    vis = crans(t, [(0, 0), (4.0, -.34), (4.3, -.67), (4.6, -1.0)]) + 1 if t >= CLAC + .13 else (min(1, ((t - CLAC) / .13)) ** 2 if t > CLAC else 0); vis = max(-.04, vis) + (.1 * abs(elan(t, CLAC + .13, 22, 7)) * -1 if t > CLAC + .13 and t < 4 else 0); choc = elan(t, CLAC + .13, 30, 7); perdu = cle(t, [(CLAC + .15, 0), (CLAC + .4, 1), (3.95, 1), (4.2, 0)]); clonk = elan(t, POSE, 34, 9)
    respirer(t, k=.004); X['tout'].location = (.004 * tr, 0, .008 * abs(clonk)); X['c'].plier(-6 * e - 1.2 * tr - 3 * choc + 3 * perdu * sin(t * 7), 5 * e * (1 - vis) - 7 * vis * (1 - perdu * .3), 1 + .02 * e - .03 * abs(choc) - .015 * abs(clonk))
    rot(X['tete'], 3 - 8 * e + 11 * vis + 6 * choc + .8 * tr, 4 * e + 1.2 * tr + 5 * clonk, 20 * e * (1 - vis) + 24 * perdu * sin((t - 3.4) * 8.5) - 8 * cle(t, [(6.4, 0), (6.7, 1), (7.0, 1), (7.4, 0)])); X['visiere'].rotation_euler = (R(-82 * (1 - vis)), 0, 0); rot(X['gorge'], 0, 0, 6 * e)
    # l'épée est plantée devant lui, à droite ; il la lève, la lame passe au-dessus de sa tête
    l = max(0, min(1.1, e / .82)); p = mel((.66, -.42, .0), (.6, -.5, .36), l); a = R(-6 - 164 * lisse(l * .9 + .05 * (l > 0)) * (l > 0)) if l > .001 else R(-6); g = Vector((0, 0, 1.12)); pt = Vector(p) + g * .85 + Vector((.02 * tr, 0, .02 * abs(tr))); q = Euler((R(8 * l - 52 * sin(pi * min(1, l))), a, R(4 * tr))); X['epee'].rotation_euler = q; X['epee'].location = pt - q.to_matrix() @ g + Vector((0, 0, .17 * (1 - l) - .02))
    for k, o in enumerate(X['bouts']):   # des éclats de rouille tombent quand il force, quand la visière claque, quand l'épée retombe
        d, ou, v = ((.7 + .16 * k, (.52 + .1 * sin(k * 2.1), -.55, 1.25 + .2 * sin(k)), .25) if k < 10 else (CLAC + .13, (.42 * sin(k * 2.4), -.5, 1.62), .9) if k < 24 else (POSE, (.66 + .08 * sin(k * 3), -.5, .3), .8)); u = t - d; oui = 0 < u < 1.0; o.hide_render = not oui
        if oui: z = ou[2] + v * (.5 + .4 * sin(k * 1.7)) * u * 1.6 - 2.6 * u * u; o.location = (ou[0] + v * .55 * sin(k * 2.4) * u, ou[1] - .1 - .2 * u, max(.03, z)); w = min(u, .7); o.rotation_euler = (k + 9 * w, k * 2 + 7 * w, k); o.scale = (min(1, (1.0 - u) * 5) * 1.25,) * 3
CARTES['chevalier-rouille'] = ('chevalier', monte_chevalier, pose_chevalier)
