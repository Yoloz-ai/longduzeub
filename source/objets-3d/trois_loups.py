# Les cartes animées des trois derniers loups, 7,5 secondes chacune, la fin rejoint le début :
#   devin-boule : il ferme les yeux, son troisième oeil s'ouvre d'un coup et regarde partout, la boule brille et sa brume tourne ; il rouvre les yeux.
#   hurleur-cri : son costume remonte du cou et recouvre son visage doré ; une fois loup entier, il se ramasse, une gueule énorme s'ouvre d'un coup et il hurle ; elle se referme, le costume redescend.
#   blanc-traitre : déguisé en loup de la meute, une touffe blanche perce sur son ventre ; il l'essuie du bout de la queue. Alors, pouf : tout son pelage blanc ressort d'un coup ; il s'essuie en vitesse de haut en bas, et nous fixe.
#   STYLE=laque python trois_loups.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS NOM   -> out/NOM/0000.png, … sans fond. Ensuite : chaudron_carte.py … NOM
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, betes as B
from studio import *
from lanterne import lisse, cle
w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); NOM = sys.argv[7]; X = {}; SORTIE = os.environ.get('SORTIE', A.W + 'out/'); DUREE = 7.5

def loup(corps, c, clair, yeux, queue=1, **k):   # la tête, la queue, les yeux, les oreilles et le museau bougent à part
    X.update(yeux=[], oreilles=[], museau=[]); g0, o0 = B.group, B.oeil; plus = k.pop('plus', None); bout = k.pop('bout', clair); col = k.pop('col', None)
    def group(rot=(0, 0, 0), loc=(0, 0, 0), s=1, items=None):
        e = g0(rot, loc, s, items)
        if abs(loc[2] - .42) < 1e-6: X['oreilles'].append(e)
        if tuple(loc) == (0, .0, .05): X['museau'].append(e)
        return e
    def oeil(*a): n = len(O); o0(*a); X['yeux'].append(O[n:])
    def ajouts():
        noir = A.mat('#0d0d10', .3); X['clos'] = []
        for q in (1, -1): tube([(q * .075, -.425, .452), (q * .11, -.424, .424), (q * .165, -.41, .41), (q * .225, -.373, .42), (q * .268, -.333, .45)], .017, noir); X['clos'].append(O[-1])
        if plus: plus()
    n = len(O); X['mcorps'] = P.corps(corps); X['corps0'] = O[n]
    if col: P.col(*col)
    B.group, B.oeil = group, oeil; m = len(O); B.tete(c, clair, yeux, pos=(0, 0, .36), rot=(0, 0, 0), leve=.001, plus=ajouts, **k); B.group, B.oeil = g0, o0
    X['or'] = O[m:next(i for i in range(m, len(O)) if O[i].type == 'EMPTY')]; X['tete'] = A.group((0, 0, 0), (0, 0, 1.2), 1, O[m:])
    if queue:
        m = len(O); B.queue(c, bout, queue); X['tubes'] = O[m:m + 2]; p = Vector((.3 * queue, .14, .08)); X['queue'] = A.group((0, 0, 0), tuple(p), 1, O[m:])
        for o in O[m:-1]:
            if o.parent == X['queue']: o.location = o.location - p
    X['tout'] = A.group(items=[o for o in O[n:] if o.parent is None]); X['tailles'] = [[tuple(o.scale) for o in l] for l in X['yeux']]

def paupieres(*ouverts):   # 1 grand ouvert, 0 fermé, dans l'ordre droite, gauche
    for k, v in enumerate(ouverts):
        X['clos'][k].hide_render = v > .16
        for o, q in zip(X['yeux'][k], X['tailles'][k]): o.scale = (q[0], q[1] * max(.05, v), q[2]); o.hide_render = v <= .16
def oreilles(ecart, avant=(0, 0)):
    for k, o in enumerate(X['oreilles']): c = 1 if k == 0 else -1; o.rotation_euler = (R(4 + avant[k]), c * R(20 + ecart), 0)

def monte_devin():
    def front():
        # Un vrai oeil au front : bord d'or, paupière, blanc, iris turquoise, pupille en fente. Fermé, on n'en voit que la paupière et ses cils ; ouvert, des rayons d'or l'entourent.
        Z_ = (0, 0, 0); n = len(O); ext(B.amande(.235, .1, .085, 0), .05, (0, 0, -.012), A.BR(), .012, Z_); ext(B.amande(.205, .08, .066, 0), .05, (0, 0, .004), A.mat('#140a2c', .3), .008, Z_)
        ext(B.amande(.19, .072, .058, 0), .05, (0, 0, .012), A.mat('#6b55a5', .4, 0, .3), .01, Z_); X['paupiere'] = O[-1]; noir = A.mat('#0d0d10', .3)
        m = len(O); tube([(-.17, .0, .045), (-.09, -.038, .05), (0, -.05, .052), (.09, -.038, .05), (.17, .0, .045)], .011, noir)
        for x in (-.1, -.035, .035, .1): tube([(x, -.045 + abs(x) * .1, .05), (x * 1.25, -.09 + abs(x) * .15, .045)], .009, noir)
        X['cils'] = O[m:]; m = len(O); blanc = B.lueur('#ffffff', 1.35); iris = B.lueur('#00c4b0', .9); X['front'] = iris
        ext(B.amande(.18, .066, .054, 0), .05, (0, 0, .022), blanc, .006, Z_); X['blanc3'] = O[-1]; q = len(O)
        cyl(.062, .02, (0, .002, .046), A.mat('#0a5560', .4), bev=.004); cyl(.051, .02, (0, .002, .052), iris, bev=.004); ext(B.amande(.05, .019, .019, pi / 2), .02, (0, .002, .062), noir, .003, Z_); sph(.011, (.02, .025, .068), B.lueur('#ffffff', 2))
        X['iris3'] = A.group(Z_, Z_, 1, O[q:]); X['ouvert3'] = A.group(Z_, Z_, 1, O[m:]); m = len(O); or_ = B.lueur('#ffa414', 1.0)
        for k in range(9):
            u = R(-84 + 21 * k); r = .24 if k % 2 else .25; ext([(-.02, 0), (.02, 0), (0, .1 if k % 2 else .19)], .016, (r * .98 * sin(u), r * .62 * cos(u) + .03, -.03), or_, .003, (0, 0, -u))
        X['rayons'] = A.group(Z_, Z_, 1, O[m:]); X['oeil3'] = A.group((R(50), 0, 0), (0, -.285, .6), 1, O[n:])
        z = bpy.data.lights.new('eclat', 'POINT'); z.color = lin('#5ff5e2')[:3]; z.shadow_soft_size = .15; o = bpy.data.objects.new('eclat', z); bpy.context.collection.objects.link(o); o.location = (0, -.62, .92); O.append(o); X['eclat'] = z
    loup('#4a3a8a', '#6b55a5', '#cfc2f0', '#18e0c8', 0, dedans='#a03f9c', crocs=0, mechant=.8, plus=front)
    cyl(.2, .12, (0, -.87, .08), A.BR(), bev=.03); sph(.29, (0, -.87, .4), A.mat('#5fe6d8', .05, 0, 1, .7)); X['boule'] = O[-1]
    m = T.base_mat('#0f8f96', .06, 0, 1, 1.); t, b = T.noeuds(m); X['b'] = b   # la même brume que la boule de la voyante, en turquoise
    co = t.nodes.new('ShaderNodeTexCoord'); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 3; no.inputs['Distortion'].default_value = 2.2; t.links.new(co.outputs['Object'], no.inputs['Vector'])
    r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .34; e[0].color = lin('#064a66'); e[1].position = .7; e[1].color = lin('#d8fff6')
    for p, c in ((.46, '#0f9aa0'), (.57, '#3fe6d0')): q = e.new(p); q.color = lin(c)
    t.links.new(no.outputs[0], r.inputs[0])
    for n in ('Base Color', 'Emission Color'): t.links.new(r.outputs[0], b.inputs[n])
    X['boule'].data.materials.clear(); X['boule'].data.materials.append(m)
    q = bpy.data.lights.new('lueur', 'POINT'); q.color = lin('#3fe6d0')[:3]; q.shadow_soft_size = .3; o = bpy.data.objects.new('lueur', q); bpy.context.collection.objects.link(o); X['lueur'] = o
def pose_devin(T_):
    t = T_ * DUREE; a = 2 * pi * T_
    dort = cle(t, [(.9, 0), (1.5, 1), (5.2, 1), (5.7, 0)]); voit = cle(t, [(1.6, 0), (2.3, 1), (4.8, 1), (5.5, 0)]); penche = cle(t, [(.7, 0), (1.6, 1), (4.9, 1), (6.0, 0)]); clin = cle(t, [(6.6, 0), (6.67, 1), (6.74, 0)]); bat = .5 + .5 * sin((t - 1.6) * 5)
    s = 1 + .008 * sin(4 * a); X['tout'].scale = (s, s, 2 - s); X['tout'].rotation_euler = (R(1.5) * penche, 0, R(2) * sin(a))
    X['tete'].rotation_euler = (R(12) * penche - R(7) * voit, R(3) * sin(a) * (1 - voit) + R(2) * voit * sin(3 * a), R(-20) + R(17) * penche + R(3) * sin(a) * (1 - penche))
    v = (1 - .96 * dort) * (1 - .95 * clin); paupieres(v, v); oreilles(4 * dort - 5 * voit, (6 * voit * sin(6 * a), 6 * voit * sin(6 * a + 2)))
    # il s'ouvre d'un coup, trop grand, regarde à droite, à gauche, puis droit devant, et se referme
    ouv = cle(t, [(1.75, 0), (1.9, 1.18), (2.1, 1), (5.0, 1), (5.2, 0)]); vu = cle(t, [(2.35, 0), (2.5, 1), (2.95, 1), (3.1, -1), (3.55, -1), (3.7, 0)]); ray = cle(t, [(1.85, 0), (2.15, 1.12), (2.35, 1), (4.7, 1), (5.05, 0)]); ferme = ouv < .1
    X['ouvert3'].scale = (1, max(.04, ouv), 1); X['iris3'].location = (.075 * vu, 0, 0); g = 1.12 + .5 * min(1, ouv) + .05 * bat * min(1, ouv); X['oeil3'].scale = (g, g, 1.1); X['rayons'].scale = (max(.02, ray * (1 + .06 * bat)),) * 2 + (1,)
    for o in X['cils']: o.hide_render = not ferme
    def cacher(e, v):
        for o in e.children: o.hide_render = v; cacher(o, v)
    cacher(X['ouvert3'], ferme); cacher(X['rayons'], ray < .05); X['front'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .85 + .4 * bat * voit; X['eclat'].energy = 7 * min(1, ouv) * (.8 + .4 * bat)
    X['boule'].location = (0, -.87, .4 + .1 * voit + .025 * voit * sin((t - 1.6) * 3)); X['boule'].rotation_euler = (R(12), 0, a + 1 * pi * 2 * lisse((t - 1.3) / 4.4)); X['b'].inputs['Emission Strength'].default_value = .25 + voit * (.75 + .35 * bat); X['lueur'].location = (0, -1.2, .75); X['lueur'].data.energy = 5 + voit * (30 + 12 * bat)

# Le hurleur : sa tête est une seule peau souple (peau_vive.py), refaite à chaque image. Seuls les yeux, les oreilles, les touffes, la truffe et les dents sont des objets à part.
def monte_hurleur():
    import peau_vive as V, numpy as np; X['V'] = V; V.BLEU, V.CORPS, V.BLANC, V.CHAIR, V.LANGUE = (np.array(A.mat(c, r).node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3], 'f4') for c, r in (('#4a68a0', .5), ('#35508a', .42), ('#b9c8ea', .55), ('#5a1622', .4), ('#d8707c', .3))); X['crocs'] = []; c0 = B.cagoule; B.cagoule = lambda *a: None   # la capuche rigide n'est pas faite
    def plus():
        me = bpy.data.meshes.new('peau'); m = A.mat('#4a68a0', .5, 0, .2); t, b = T.noeuds(m); q = t.nodes.new('ShaderNodeVertexColor'); q.layer_name = 'teinte'; t.links.new(q.outputs[0], b.inputs['Base Color']); me.materials.append(m)
        for nom, u, v in (('Roughness', .32, .8), ('Coat Weight', 1, 0), ('Specular IOR Level', .5, .12)):   # l'alpha de la teinte dit où la peau est mate
            r = t.nodes.new('ShaderNodeMapRange'); t.links.new(q.outputs[1], r.inputs[0]); r.inputs[3].default_value = u; r.inputs[4].default_value = v; t.links.new(r.outputs[0], b.inputs[nom])
        o = bpy.data.objects.new('peau', me); bpy.context.collection.objects.link(o); l = o.modifiers.new('l', 'SMOOTH'); l.factor = .5; l.iterations = 4; O.append(o); X['peau'] = o; iv = T.base_mat('#ddd3bf', .55, 0, .1)
        for haut, L_ in ((1, ((.86, .17, .034), (.72, .07, .024), (.62, .08, .026), (.52, .08, .026))), (0, ((.9, .15, .032), (.74, .06, .022), (.62, .065, .024)))):   # [où sur le museau, longueur, épaisseur]
            for c in (1, -1):
                for u, l, r in L_:
                    n = len(O); lathe([(.001, -.03), (r * .9, -.02), (r, .01), (r * .8, l * .4), (r * .42, l * .78), (.001, l)], (0, 0, 0), iv, 32, lambda x, y, z: (x, y + z * z * 1.2, z), sub=1); X['crocs'].append((O[n], haut, c, u, l))
    X['touffes'] = []; k0 = B.cone
    def cone(*a):   # les touffes des joues, à part : elles se couchent en arrière quand il tourne la tête
        e = k0(*a)
        if len(a) > 5 and a[5] == .75: X['touffes'].append((e, 1 if a[2][0] > 0 else -1, tuple(a[2]), a[4][1]))
        return e
    B.cone = cone
    loup('#35508a', '#4a68a0', '#b9c8ea', '#ffe08a', -1, gueule=True, crocs=0, mechant=.3, plus=plus); B.cagoule = c0; B.cone = k0
    for c, o in zip((1, -1), X['clos']): o.data.materials.clear(); o.data.materials.append(T.base_mat('#0b0b12', .9)); o.data.bevel_depth = .019   # les paupières touchent la peau
    g = X['museau'][0]; X['truffe'] = g.children[2]; bpy.context.view_layer.update(); me = X['corps0'].evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); r = np.hypot(v[:, 0], v[:, 1]); q = sorted({round(float(z), 4): float(r[np.abs(v[:, 2] - z) < 1e-4].max()) for z in np.unique(np.round(v[:, 2], 4)) if .25 < z < 1.17}.items()); V.PROFIL = np.float32(q + [(1.4, q[-1][1])])   # la vraie courbe du corps
    for o in g.children:
        if o != X['truffe']: o.hide_render = True
def pose_hurleur(T_):
    import numpy as np; V = X['V']; t = T_ * DUREE; a = 2 * pi * T_; elan = lambda d, v, m: math.exp(-(t - d) * m) * sin((t - d) * v) if t > d else 0   # ce qui balance encore après un geste
    h = cle(t, [(.3, 0), (1.4, 1), (5.8, 1), (6.95, 0)]); souffle = cle(t, [(1.25, 0), (1.95, 1), (2.08, 1), (2.26, 0)]); cri = cle(t, [(2.08, 0), (2.32, 1), (5.0, 1), (5.6, 0)]); cri += .13 * elan(2.26, 13, 5) * cri
    gueule = cle(t, [(2.08, 0), (2.32, 1.04), (2.9, 1), (3.45, .76), (4.05, .98), (4.65, .7), (4.95, .72), (5.5, 0)]) + .1 * elan(2.26, 13, 5) * cri; leve = cle(t, [(2.3, 0), (3.5, 1), (4.3, .55), (4.9, .9), (5.4, 0)])   # la gueule module le cri, la tête monte vers la lune
    profil = cle(t, [(1.2, 0), (2.1, 1), (5.2, 1), (6.2, 0)]); ferme = cle(t, [(1.15, 0), (1.45, 1), (5.95, 1), (6.3, 0)]); clin = cle(t, [(7.05, 0), (7.12, 1), (7.19, 0)]); vib = cri * sin(t * 31) * .5; onde = cri * sin((t - 2.26) * 3.6)
    s = 1 + .008 * sin(4 * a) * (1 - cri); X['tout'].scale = (s + .07 * souffle - .025 * cri, s + .07 * souffle - .025 * cri, 2 - s - .09 * souffle + .015 * cri + .03 * leve + .008 * onde); X['tout'].rotation_euler = (0, R(3.5) * souffle - R(4) * cri - R(1.2) * onde, R(2) * sin(a) - R(7) * profil)
    k = 1 + .03 * sin(pi * h) + .05 * souffle + .07 * cri; X['tete'].scale = (k, k, k); X['tete'].rotation_euler = (R(4) * sin(pi * min(1, h * 1.02)) * (1 - profil) + R(19) * souffle - R(21) * cri - R(12) * leve + R(2) * onde + R(.6) * vib, R(2) * elan(6.0, 9, 3) + R(3) * onde, R(-20) - R(48) * profil + R(3) * sin(a) * (1 - profil))
    o = max(0, gueule) * h; ph = R(13) * o + R(1) * vib; pb = R(46) * o + R(3) * onde + R(1.6) * vib
    champ = V.tete(h, profil * h, o, ph, pb, np.array(X['tete'].rotation_euler.to_matrix()), k, onde + .6 * vib); som, faces, cou = V.maillage(*champ)
    for c, o_ in zip((1, -1), X['clos']):   # les yeux fermés : un trait courbe posé sur la peau, pas devant
        for j, q in enumerate(o_.data.splines[0].bezier_points): u = j / 4; q.co = V.poser_dessus(champ[0], c * R(24 + 30 * u), .435 - .05 * sin(pi * u) + .015 * u, .004); q.radius = .55 + .6 * sin(pi * u)
        o_.data.update_tag(); me = X['peau'].data; me.clear_geometry(); me.vertices.add(len(som)); me.vertices.foreach_set('co', som.ravel()); me.loops.add(faces.size); me.loops.foreach_set('vertex_index', faces.ravel().astype('i4')); me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start', range(0, faces.size, 4)); me.update(calc_edges=True)
    q = me.color_attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', cou.ravel()); me.polygons.foreach_set('use_smooth', [True] * len(faces)); me.update()
    p = V.replacer((0, -.75 - .2 * o, .36 + .005 * o), V.HAUT, ph); X['museau'][0].rotation_euler = (0, 0, 0); X['truffe'].location = Vector(p) - X['museau'][0].location; l = .3 + .43 * o; cy, cz, rx, ry, rz = (u + (v - u) * o for u, v in ((-.5, -.6), (.31, .3), (.216, .185), (.243, .39), (.09, .115)))
    for o_ in X['or']: o_.hide_render = h > .985
    for e, haut, c, u, long in X['crocs']:
        d = max(0, min(1, (o - .12) / .5)); e.hide_render = d < .03; e.scale = (max(.01, d),) * 3; y = cy + ry - 2 * ry * u if haut else -.28 - l * u; q = math.sqrt(max(.05, 1 - ((y - cy) / ry) ** 2)); r = .15 - .06 * u
        if haut: e.location = V.replacer((c * .62 * rx * q, y, cz - .72 * rz * q), V.HAUT, ph); e.rotation_euler = (pi - ph, 0, 0)
        else: e.location = V.replacer((c * .98 * r, y, .05 + .075 * u + .62 * r), V.BAS, -pb); e.rotation_euler = (pb, 0, 0)
    v = (1 - .96 * ferme) * (1 - .95 * clin); paupieres(v, v); oreilles(4 * souffle + 8 * cri + 7 * elan(2.26, 15, 4), (4 * souffle + 20 * cri + 5 * leve + 6 * elan(2.26, 14, 4),) * 2)
    for i, (e, c, p, r) in enumerate(X['touffes']): g = profil * h; e.location = (p[0] * (1 - .12 * g), p[1] + .1 * g, p[2] + .02 * g); e.rotation_euler = (0, r - c * R(8) * g, c * (R(52 + 6 * (i % 3)) * g + R(5) * cri * sin(t * 9 + i * 1.3))); X['queue'].rotation_euler = (0, R(7) * sin(5 * a) * (1 - cri) + R(13) * cri + R(3) * onde, 0)

QUEUE = [(.3, .14, .08), (.55, .14, .15), (.72, .14, .38), (.74, .14, .66), (.68, .14, .9), (.58, .14, 1.08)]
TACHE = ((.13, -.4, .6), .3); CENTRE = (0, -.45, .75)
def monte_blanc():
    n0 = len(O); loup('#4a5a92', '#5b6da6', '#cfd6ea', '#4fb4ff', 1, dedans='#8fb8e0', bout='#eef4fc', gueule=True, col=('#8fc4ee', 1.14, .27, .07))
    # le blanc perce sous la peinture. Trois réglages par image : le rayon de la touffe, celui du pouf, et la hauteur au-dessus de laquelle il a déjà essuyé
    X['regle'] = []; ref = [tuple(A.mat(c, .5).node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3] for c in ('#4a5a92', '#5b6da6')]; vus = set()
    def peindre(m):
        t, b = T.noeuds(m); N_, L_ = t.nodes.new, t.links.new
        def calc(op, *v):
            e = N_('ShaderNodeMath'); e.operation = op
            for k, q in enumerate(v):
                if isinstance(q, (int, float)): e.inputs[k].default_value = q
                else: L_(q, e.inputs[k])
            return e
        co = N_('ShaderNodeTexCoord'); co.object = X['tout']; mp = N_('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (15, 15, 3.2); no = N_('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1; no.inputs['Detail'].default_value = 2; L_(co.outputs['Object'], mp.inputs[0]); L_(mp.outputs[0], no.inputs['Vector'])
        bord = calc('MULTIPLY_ADD', no.outputs[0], .34, -.17).outputs[0]; l = []
        for c in (TACHE[0], CENTRE): d = N_('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; L_(co.outputs['Object'], d.inputs[0]); d.inputs[1].default_value = c; l.append(calc('SUBTRACT', d.outputs['Value'], 0.0))
        xyz = N_('ShaderNodeSeparateXYZ'); L_(co.outputs['Object'], xyz.inputs[0]); h = calc('SUBTRACT', xyz.outputs[2], 9.0); pouf = calc('MAXIMUM', l[1].outputs[0], h.outputs[0]); so = calc('ADD', calc('MINIMUM', l[0].outputs[0], pouf.outputs[0]).outputs[0], bord)
        ra = N_('ShaderNodeMapRange'); L_(so.outputs[0], ra.inputs[0]); ra.inputs[1].default_value = -.008; ra.inputs[2].default_value = .008; ra.inputs[3].default_value = 1; ra.inputs[4].default_value = 0
        mx = N_('ShaderNodeMix'); mx.data_type = 'RGBA'; L_(ra.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = b.inputs['Base Color'].default_value; mx.inputs[7].default_value = lin('#f4f8ff'); L_(mx.outputs[2], b.inputs['Base Color']); X['regle'].append((l[0].inputs[1], l[1].inputs[1], h.inputs[1]))
    for o in O[n0:]:
        for m in (o.data.materials if o.type != 'EMPTY' else ()):
            if m and m.name not in vus:
                vus.add(m.name); q = m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
                if min(sum(abs(u - v) for u, v in zip(q, r)) for r in ref) < .02: peindre(m)
    X['meches'] = []; blanc = A.mat('#f4f8ff', .5, 0, .2)   # et de vraies touffes par-dessus
    prof = [(0, .61), (.1, .62), (.2, .6), (.45, .5), (.75, .38), (1.0, .27), (1.2, .2)]
    def rayon(z): return next((u + (v - u) * (z - p) / (q - p) for (p, u), (q, v) in zip(prof, prof[1:]) if z <= q), .2)
    def touffe(p, d, parent, genre, q, haut, l=.2): e = B.cone(.055 * l / .2, l, (0, 0, 0), blanc, (0, 0, 0), .5); e.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); e.location = p; e.parent = parent; X['meches'].append((e, genre, q, haut))
    c, r = TACHE
    for k in range(17): g = k * 2.4; q = r * .8 * math.sqrt((k + .4) / 17); z = c[2] + q * sin(g) * 1.1; f = math.atan2(c[0], -c[1]) + q * cos(g) / rayon(z); rr = rayon(z) - .012; touffe((sin(f) * rr, -cos(f) * rr, z + .06), (sin(f) * .55, -cos(f) * .55, -.75), X['tout'], 0, q, z)
    for k in range(150):   # le pouf : tout le corps, en rangs décalés, plus ébouriffé
        z = .15 + .88 * (k * .7549 % 1); f = R(-115 + 230 * (k * .5698 % 1)); rr = rayon(z) - .012; touffe((sin(f) * rr, -cos(f) * rr, z + .05), (sin(f), -cos(f), -1.15 + .45 * sin(k * 7.3)), X['tout'], 1, 0, z, .25 + .07 * abs(sin(k * 3.1)))
    for k in range(70):   # et la capuche, sauf le visage, les yeux et le museau
        z = -.3 + .9 * (k * .7549 % 1); f = R(-150 + 300 * (k * .5698 % 1)); w_ = .5 * math.sqrt(max(0, 1 - (z / (.675 if z > 0 else .5)) ** 2)); p = (sin(f) * w_, -cos(f) * w_, z)
        if abs(f) < R(66): continue
        touffe((p[0], p[1], p[2] + .36), (p[0], p[1], -.55 + .15 * sin(k * 5)), X['tete'], 1, 0, z + 1.56, .24 + .06 * abs(sin(k * 2.3)))
def pose_blanc(T_):
    t = T_ * DUREE; a = 2 * pi * T_; elan = lambda d, v, m: math.exp(-(t - d) * m) * sin((t - d) * v) if t > d else 0
    r1 = cle(t, [(.55, 0), (1.25, 1.05), (1.75, 1), (2.0, .72), (2.3, .4), (2.6, 0)])
    pouf = cle(t, [(3.3, 0), (3.48, 1)]) if t < 5.4 else 0; z = cle(t, [(4.15, 2.75), (4.35, 2.2), (4.7, 1.6), (5.05, 1.0), (5.35, .1), (5.4, -.3)]); saut = .22 * elan(3.32, 17, 4.5)
    vu = cle(t, [(1.0, 0), (1.25, 1), (2.45, 1), (2.75, 0)]); cote = cle(t, [(2.65, 0), (2.85, 1), (3.1, 1), (3.3, 0)]); peur = cle(t, [(3.28, 0), (3.4, 1), (5.2, 1), (5.5, 0)]); affole = cle(t, [(3.55, 0), (3.7, 1), (3.85, -1), (4.05, -1), (4.2, 0)])
    vient = cle(t, [(1.25, 0), (1.7, 1), (2.6, 1), (3.1, 0)]); essuie = cle(t, [(3.85, 0), (4.2, 1), (5.35, 1), (5.85, 0)]); frotte = cle(t, [(1.6, 0), (1.8, 1), (2.5, 1), (2.7, 0)]); f = frotte * sin(t * 17); g = essuie * sin((t - 4.15) * 19)
    croc = cle(t, [(5.75, 0), (6.1, 1), (6.55, 1), (7.0, 0)]); clin = cle(t, [(7.15, 0), (7.22, 1), (7.29, 0)]); sage = 1 - cle(t, [(.9, 0), (1.1, 1), (6.8, 1), (7.3, 0)]); tr = croc * sin(t * 34) * .3
    for q1, q2, q3 in X['regle']: q1.default_value = TACHE[1] * r1 - (.2 if r1 < .02 else 0); q2.default_value = -.3 + 2.3 * pouf; q3.default_value = z
    for e, genre, q, haut in X['meches']:
        d = max(0, min(1, (r1 * TACHE[1] - q) / .07)) if genre == 0 else max(0, min(1, (z - haut) / .12)) * pouf * (1 + 1.6 * max(0, saut) + .07 * sin(t * 9 + haut * 9)); e.scale = (max(.001, d),) * 3; e.hide_render = d < .02
    # la queue : elle passe devant lui ; pour le grand essuyage elle descend de la tête aux pieds, en balayant de droite à gauche
    D = [(.3, .14, .08), (.68, .06, .14), (.84, -.22, .34), (.74 + .04 * f, -.6, .5), (.5 + .1 * f, -.74, .57), (.13 + .17 * f, -.62, .6 + .07 * frotte * sin(t * 34))]
    zz = max(.28, min(1.75, z - .1)); l = max(0, (zz - .6) / 1.15); E = [(.3, .14, .08), (.72, .02, .2 + .12 * l), (.95, -.25, .45 + .5 * l), (.82 + .06 * g, -.62, zz * .92), (.48 + .2 * g, -.86, zz + .02), (.06 + .36 * g, -.8, zz)]
    Q = [Vector(p).lerp(Vector(q), vient).lerp(Vector(r), essuie) + Vector((0, -.3 * (sin(pi * vient) + sin(pi * essuie)) * i / 5, 0)) for i, (p, q, r) in enumerate(zip(QUEUE, D, E))]
    for o, l in zip(X['tubes'], (Q[:4], Q[3:])):
        for p, c in zip(o.data.splines[0].bezier_points, l): p.co = Vector(c)
        o.data.update_tag()
    X['queue'].rotation_euler = (0, R(8) * sin(5 * a) * (1 - max(vient, essuie)) * (1 - croc), 0)
    s = 1 + .008 * sin(4 * a); X['tout'].scale = (s + .02 * croc + saut, s + .02 * croc + saut, 2 - s - .02 * croc - .7 * saut); X['tout'].rotation_euler = (R(2) * croc, R(1.1) * f + R(1.6) * g, R(2) * sin(a) - R(2) * f - R(3) * g); X['tout'].location = (0, -.08 * croc, 0)
    X['tete'].rotation_euler = (R(5) + R(12) * vu + R(9) * croc - R(4) * cote - R(8) * peur * (1 - essuie) + R(6) * essuie, R(1.5) * sage * sin(2 * a) - R(5) * vu + R(.8) * tr + R(2) * g, R(-20) * (1 - max(vu, croc, cote, peur)) + R(13) * vu - R(30) * cote + R(24) * affole - R(4) * croc)
    v = (.58 + .5 * max(vu, 1.5 * peur * (1 - .5 * essuie)) + .1 * croc) * (1 - .95 * clin); paupieres(v, v); oreilles(6 * croc + 5 * vu - 12 * peur, (0, 0))
    for o in X['museau']: o.rotation_euler = (R(-3) * sage - R(7 + 2 * tr) * croc - R(5) * peur, 0, 0)
    for o in X['dents']: o.scale = (1, 1, .8 + .75 * croc)

if __name__ == '__main__':
    monte0, poser = dict(devin=(monte_devin, pose_devin), hurleur=(monte_hurleur, pose_hurleur), blanc=(monte_blanc, pose_blanc))[NOM.split('-')[0]]
    def monte():
        if NOM.startswith('blanc'):   # ses crocs : ceux de B.tete, retenus au passage pour les faire sortir
            X['dents'] = []; c0 = B.cyl
            def cyl(*a, **k): n = len(O); c0(*a, **k); X['dents'].extend(O[n:])
            B.cyl = cyl; monte0(); B.cyl = c0
        else: monte0()
        poser(0)
    os.makedirs(SORTIE + NOM, exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou'][NOM] = (monte, P.S if NOM.startswith('blanc') else P.L)
    T.rendre('loup-garou', NOM, w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in (map(int, os.environ['SEULES'].split(',')) if os.environ.get('SEULES') else range(DEB, NB, PAS)):
        f = SORTIE + NOM + '/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB); S.render.filepath = f; r0(write_still=True)
