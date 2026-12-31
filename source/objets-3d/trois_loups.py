# Les cartes animées des trois derniers loups, 7,5 secondes chacune, la fin rejoint le début :
#   devin-boule : il ferme les yeux, son troisième oeil s'ouvre d'un coup et regarde partout, la boule brille et sa brume tourne ; il rouvre les yeux.
#   hurleur-cri : il prend son souffle, lève le museau et hurle, la queue raide, puis redescend.
#   blanc-traitre : le regard froid, il balaie d'un côté puis de l'autre, baisse la tête et montre ses longs crocs.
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
    n = len(O); P.corps(corps)
    if col: P.col(*col)
    B.group, B.oeil = group, oeil; m = len(O); B.tete(c, clair, yeux, pos=(0, 0, .36), rot=(0, 0, 0), leve=.001, plus=ajouts, **k); B.group, B.oeil = g0, o0
    X['tete'] = A.group((0, 0, 0), (0, 0, 1.2), 1, O[m:])
    if queue:
        m = len(O); B.queue(c, bout, queue); p = Vector((.3 * queue, .14, .08)); X['queue'] = A.group((0, 0, 0), tuple(p), 1, O[m:])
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
    cyl(.2, .12, (0, -.8, .08), A.BR(), bev=.03); sph(.29, (0, -.8, .4), A.mat('#5fe6d8', .05, 0, 1, .7)); X['boule'] = O[-1]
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
    X['boule'].location = (0, -.8, .4 + .1 * voit + .025 * voit * sin((t - 1.6) * 3)); X['boule'].rotation_euler = (R(12), 0, a + 1 * pi * 2 * lisse((t - 1.3) / 4.4)); X['b'].inputs['Emission Strength'].default_value = .25 + voit * (.75 + .35 * bat); X['lueur'].location = (0, -1.2, .75); X['lueur'].data.energy = 5 + voit * (30 + 12 * bat)

def monte_hurleur(): loup('#35508a', '#4a68a0', '#b9c8ea', '#ffe08a', -1, gueule=True, crocs=0, mechant=.3)
def pose_hurleur(T_):
    t = T_ * DUREE; a = 2 * pi * T_
    souffle = cle(t, [(1.0, 0), (1.75, 1), (1.9, 1), (2.35, 0)]); cri = cle(t, [(1.85, 0), (2.5, 1), (5.0, 1), (5.75, 0)]); ferme = cle(t, [(1.1, 0), (1.5, 1), (5.4, 1), (5.8, 0)]); clin = cle(t, [(6.6, 0), (6.67, 1), (6.74, 0)]); tr = cri * sin(t * 38) * .5
    s = 1 + .008 * sin(4 * a) * (1 - cri); X['tout'].scale = (s + .05 * souffle - .025 * cri, s + .05 * souffle - .025 * cri, 2 - s - .06 * souffle + .045 * cri); X['tout'].rotation_euler = (R(2) * souffle - R(1) * cri, 0, R(2) * sin(a))
    X['tete'].rotation_euler = (R(15) * souffle - R(16) * cri + R(.6) * tr, R(3) * cri * sin((t - 2.4) * 2.4), R(-20) - R(12) * cri + R(3) * sin(a) * (1 - cri))
    for o in X['museau']: o.rotation_euler = (R(-4 - 24 * cri - 1.5 * tr), 0, 0)
    v = (1 - .96 * ferme) * (1 - .95 * clin); paupieres(v, v); oreilles(3 * souffle + 9 * cri, (14 * cri,) * 2); X['queue'].rotation_euler = (0, R(7) * sin(5 * a) * (1 - cri) + R(9) * cri, 0)

def monte_blanc(): loup('#dfe6f2', '#eef2fa', '#ffffff', '#1590ff', 1, dedans='#8fb8e0', bout='#9fd0f5', gueule=True, col=('#8fc4ee', 1.14, .27, .07))
def pose_blanc(T_):
    t = T_ * DUREE; a = 2 * pi * T_
    sage = 1 - cle(t, [(.8, 0), (1.15, 1), (6.3, 1), (6.8, 0)]); cote = cle(t, [(1.0, 0), (1.45, 1), (2.0, 1), (2.6, -1), (3.15, -1), (3.6, 0)]); croc = cle(t, [(3.65, 0), (4.1, 1), (5.4, 1), (6.1, 0)]); clin = cle(t, [(2.22, 0), (2.29, 1), (2.36, 0)]); tr = croc * sin(t * 34) * .3
    s = 1 + .008 * sin(4 * a); X['tout'].scale = (s + .02 * croc, s + .02 * croc, 2 - s - .02 * croc); X['tout'].rotation_euler = (R(2) * croc, 0, R(2) * sin(a) + R(6) * cote); X['tout'].location = (0, -.1 * croc, 0)
    X['tete'].rotation_euler = (R(5) + R(9) * croc, R(1.5) * sage * sin(2 * a) + R(.8) * tr, R(-20) * (1 - croc) + R(26) * cote + R(-4) * croc)
    v = (.62 - .1 * sage + .3 * croc) * (1 - .95 * clin); paupieres(v, v); oreilles(6 * croc + 3 * sage, (8 * max(0, cote), 8 * max(0, -cote))); X['queue'].rotation_euler = (0, R(9) * sin(5 * a) * (1 - croc) - R(6) * croc, 0)
    for o in X['museau']: o.rotation_euler = (R(-3) * sage - R(7 + 2 * tr) * croc, 0, 0)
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
