# Fournaise, le tank de Casse-boulons, complet de tous les côtés : l'objet du menu (petits.py, tour.py).
# Même forme que dans le jeu, en roche laquée, or et lave. x vers l'avant, z vers le haut, -y vers l'observateur.
import bpy, bmesh, math
import numpy as np
from math import pi, sin, cos
from mathutils import Matrix, Vector
import studio as A

# ---------- Les matières ----------
def noeuds(m): return m.node_tree, m.node_tree.nodes['Principled BSDF']
def lueur(coul, f): return A.mat(coul, .4, 0, 0, f)
def roche(laves=None):   # la roche noire du volcan, laquée, avec ses fissures de lave
    import styles
    if styles.ST_ == 'verre': return A.mat('#7a2a1c')
    m = styles.base_mat('#33211f', .34, 0, 1); t, b = noeuds(m); b.inputs['Coat Roughness'].default_value = .04
    n = t.nodes.new('ShaderNodeTexNoise'); g = t.nodes.new('ShaderNodeTexCoord'); n.inputs['Scale'].default_value = 5; n.inputs['Detail'].default_value = 6; t.links.new(g.outputs['Object'], n.inputs['Vector'])
    c = t.nodes.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .35; c.color_ramp.elements[1].position = .7; c.color_ramp.elements[0].color = A.lin('#1d1214'); c.color_ramp.elements[1].color = A.lin('#4a2c26'); t.links.new(n.outputs[0], c.inputs[0]); t.links.new(c.outputs[0], b.inputs['Base Color'])
    u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .22; u.inputs['Distance'].default_value = .05; t.links.new(n.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    if laves:
        uv = t.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'plat'; p = t.nodes.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = laves[1]; p.inputs['Location'].default_value = laves[2]; i = t.nodes.new('ShaderNodeTexImage'); i.image = laves[0]; i.extension = 'EXTEND'; t.links.new(uv.outputs[0], p.inputs[0]); t.links.new(p.outputs[0], i.inputs[0])
        r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        while len(e) < 5: e.new(.5)
        for k, (x, h) in zip(e, ((0, '#000000'), (.2, '#5a0d02'), (.5, '#ff6206'), (.72, '#ff9410'), (.95, '#ffcf50'))): k.position = x; k.color = A.lin(h)
        t.links.new(i.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); q = t.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = 2.4; t.links.new(i.outputs[0], q.inputs[0]); t.links.new(q.outputs[0], b.inputs['Emission Strength'])
    return m
def matieres():
    global fer, sombre, acier, cuivre, enclume, cuir, braise, vide, maillon, vitre
    fer = roche(fissures('fissures', fissC, -2.2, 2.2, 0, 3.1, .02)); enclume = roche(); sombre = A.mat('#1b191d', .4); acier = A.mat('#d5d8de', .2, 1); cuivre = A.mat('#d9a55a', .2, 1); cuir = A.mat('#8a2c18', .4); braise = lueur('#ff7608', 1.7); vide = A.mat('#0b090c', .3); maillon = cuivre; vitre = A.mat('#8e2414', .1, 0, 1)

# ---------- Les formes ----------
def objet(nom, V, F, mat, biseau=0, lisse=False, seg=2):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(f) for f in F]); b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); me.materials.append(mat)
    if lisse: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    if biseau: q = o.modifiers.new('b', 'BEVEL'); q.width = biseau; q.segments = seg; q.limit_method = 'ANGLE'; q.angle_limit = .5; q.harden_normals = False
    return o
def bloc(c, t, mat, biseau=.02, rot=None):
    V = [(sx * t[0] / 2, sy * t[1] / 2, sz * t[2] / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = objet('bloc', V, F, mat, biseau); o.matrix_world = Matrix.Translation(c) @ (rot or Matrix()); return o
def profil(pts, tranches, mat, biseau=.02, lisse=False):   # tranches : [(y, retrait vers le centre)] ; pts dans le plan x, z
    V = []; F = []; n = len(pts)
    for y, r in tranches:
        q = retrait(pts, r) if r else pts; V += [(a, y, b) for a, b in q]
    for j in range(len(tranches) - 1): F += [(j*n + k, (j+1)*n + k, (j+1)*n + (k+1) % n, j*n + (k+1) % n) for k in range(n)]
    F += [tuple(range(n)), tuple(range((len(tranches)-1)*n, len(tranches)*n))]; return objet('profil', V, F, mat, biseau, lisse)
def retrait(pts, d):   # le polygone rétréci de d
    p = [Vector(q) for q in pts]; n = len(p); aire = sum(p[i].x * p[(i+1) % n].y - p[(i+1) % n].x * p[i].y for i in range(n)); s = 1 if aire > 0 else -1; r = []
    for i in range(n):
        a = (p[i] - p[i-1]).normalized(); b = (p[(i+1) % n] - p[i]).normalized(); na = Vector((-a.y, a.x)) * s; nb = Vector((-b.y, b.x)) * s; m = (na + nb).normalized(); r.append(tuple(p[i] + m * d / max(.4, m.dot(na))))
    return r
def tour(prof, mat, n=48, axe='z', c=(0, 0, 0), biseau=0, lisse=True, ouvert=False):   # prof : [(rayon, hauteur)]
    V = []; F = []; m = len(prof)
    for r, h in prof:
        for k in range(n): V.append((r * cos(2*pi*k/n), r * sin(2*pi*k/n), h))
    for j in range(m - 1): F += [(j*n+k, j*n+(k+1) % n, (j+1)*n+(k+1) % n, (j+1)*n+k) for k in range(n)]
    if not ouvert: F += [tuple(range(n)), tuple(range((m-1)*n, m*n))]
    o = objet('tour', V, F, mat, biseau, False)
    R = {'z': Matrix(), 'x': Matrix.Rotation(pi/2, 4, 'Y'), 'y': Matrix.Rotation(pi/2, 4, 'X')}[axe]; o.matrix_world = Matrix.Translation(c) @ R   # 'y' : la hauteur va vers l'observateur (-y)
    if lisse:
        for f in o.data.polygons: f.use_smooth = len(f.vertices) == 4
        o.data.set_sharp_from_angle(angle=.6)
    return o
def rivet(c, r, mat, axe='y'): return tour([(r, 0), (r, r*.35), (r*.8, r*.75), (r*.45, r*1.0), (.001, r*1.08)], mat, 16, axe, c)

def fissures(nom, lignes, x0, x1, z0, z1, larg, px=1400):   # image de distance : 1 au coeur de la fissure, 0 loin
    h = int(px * (z1 - z0) / (x1 - x0)); X, Z = np.meshgrid(np.linspace(x0, x1, px), np.linspace(z0, z1, h)); G = np.zeros((h, px), np.float32); al = np.random.default_rng(4)
    for li in lignes:   # li : [(x, z, épaisseur), …], cassée en petits segments irréguliers
        q = []
        for (a, b, e), (c, d, f) in zip(li, li[1:]):
            k = max(2, int(math.hypot(c - a, d - b) / .09))
            for i in range(k): t = i / k; j = 0 if i == 0 else .022; q.append((a + (c-a)*t + al.normal()*j, b + (d-b)*t + al.normal()*j, (e + (f-e)*t) * al.uniform(.75, 1.25)))
        q.append(li[-1])
        for (a, b, e), (c, d, f) in zip(q, q[1:]):
            m = larg * 5; i0, i1 = [int(np.clip((v - x0) / (x1 - x0) * px, 0, px)) for v in (min(a, c) - m, max(a, c) + m)]; j0, j1 = [int(np.clip((v - z0) / (z1 - z0) * h, 0, h)) for v in (min(b, d) - m, max(b, d) + m)]
            if i1 <= i0 or j1 <= j0: continue
            x = X[j0:j1, i0:i1]; z = Z[j0:j1, i0:i1]; L = (c-a)**2 + (d-b)**2 + 1e-9; t = np.clip(((x-a)*(c-a) + (z-b)*(d-b)) / L, 0, 1); D = np.hypot(x - a - t*(c-a), z - b - t*(d-b)); w = larg * (e + (f-e)*t)
            v = np.where(D < w, 1 - .3 * D / (w+1e-9), .7 * np.exp(-(D - w) / (larg * 1.1))) * np.minimum(1, (e + (f-e)*t) * 2.5); G[j0:j1, i0:i1] = np.maximum(G[j0:j1, i0:i1], v)
    I = bpy.data.images.new(nom, px, h, float_buffer=True, is_data=True); A = np.ones((h, px, 4), np.float32); A[..., :3] = G[..., None]; I.pixels.foreach_set(A.ravel()); I.pack()
    return I, (1/(x1-x0), 1/(z1-z0), 1), (-x0/(x1-x0), -z0/(z1-z0), 0)


# ---------- Le tank ----------
fissC = [[(-1.02, 2.14, 1), (-1.08, 1.86, 1.1), (-1.28, 1.72, .9), (-1.42, 1.5, .3)], [(-1.08, 1.86, .8), (-.86, 1.8, .2)], [(-1.28, 1.72, .7), (-1.52, 1.78, .2)],
    [(-.78, 1.42, .8), (-.7, 1.12, 1.2), (-.42, .98, 1), (-.22, .78, .9), (-.12, .6, .3)], [(-.7, 1.12, .9), (-.9, .98, .2)], [(-.42, .98, .7), (-.18, 1.02, .2)], [(-.22, .78, .7), (-.42, .66, .2)],
    [(1.36, 2.06, .9), (1.3, 1.82, 1.2), (1.1, 1.56, 1.1), (.94, 1.3, 1), (.78, 1.04, 1.1), (.5, .84, .9), (.4, .62, .3)], [(1.3, 1.82, .8), (1.62, 1.72, .6), (1.74, 1.5, .2)], [(.94, 1.3, .8), (1.2, 1.2, .2)], [(.78, 1.04, .8), (.98, .84, .2)], [(1.1, 1.56, .6), (.9, 1.66, .2)], [(.08, 2.98, .5), (.02, 2.78, .8), (.12, 2.6, .7), (.06, 2.44, .2)]]
VITRE = (-.52, .52, 1.33, 2.2)   # x0, x1, z0, z1 de l'ouverture
def caisse():
    O = []; bas = [(-1.62, .62), (1.62, .62), (1.62, 1.2), (-1.62, 1.2)]; O.append(profil(bas, [(-.6, 0), (.8, 0)], sombre, .03))
    haut = [(-1.98, 1.16), (-2.0, 1.3), (-1.66, 2.02), (-1.06, 2.32), (1.0, 2.32), (1.62, 2.06), (2.0, 1.32), (1.98, 1.16)]
    O.append(profil(haut, [(-.92, .15), (-.74, 0), (.8, 0), (.98, .15)], fer, .025))
    # la grande plaque du milieu, qui descend entre les chenilles
    pl = [(-.98, 2.28), (.98, 2.28), (1.02, 1.62), (.66, .74), (-.66, .74), (-1.02, 1.62)][::-1]; O.append(profil(pl, [(-1.1, .07), (-1.04, 0), (-.7, 0)], fer, .015))
    for s in (-1, 1): O.append(profil([(s*1.10, 1.62), (s*1.06, 2.14), (s*1.58, 1.92), (s*1.86, 1.36), (s*1.24, 1.36)], [(-1.0, .05), (-.95, 0), (-.8, 0)], fer, .012))   # joues
    for z, l in ((1.22, 2.03),): O.append(bloc((0, -.86, z), (l*2, .16, .11), cuivre, .025))   # baguette de cuivre au-dessus des chenilles
    # cadre de la vitre : quatre barres
    x0, x1, z0, z1 = VITRE; e = .15
    ext = [(x0-e, z0-e+.05), (x0-e+.05, z0-e), (x1+e-.05, z0-e), (x1+e, z0-e+.05), (x1+e, z1+e-.05), (x1+e-.05, z1+e), (x0-e+.05, z1+e), (x0-e, z1+e-.05)]; t = .04; inn = [(x0, z0+t), (x0+t, z0), (x1-t, z0), (x1, z0+t), (x1, z1-t), (x1-t, z1), (x0+t, z1), (x0, z1-t)]
    V = []; F = []; n = 8
    for y, ex, ii in ((-1.08, 0, 0), (-1.2, .015, 0), (-1.24, .045, .03)):
        V += [(p[0]*(1-ex*.9), y, 1.765 + (p[1]-1.765)*(1-ex)) for p in ext]; V += [(p[0]*(1+ii*2), y, 1.765 + (p[1]-1.765)*(1+ii*2)) for p in inn]
    for j in range(2):
        for k in range(n): q = (k+1) % n; F += [(j*16+k, j*16+q, j*16+16+q, j*16+16+k), (j*16+8+k, j*16+8+q, j*16+24+q, j*16+24+k)]
    for k in range(n): q = (k+1) % n; F.append((32+k, 32+q, 40+q, 40+k))
    O.append(objet('cadre', V, F, acier, .012)); O.append(bloc((0, -1.09, 1.765), (x1-x0+.1, .03, z1-z0+.1), vide, 0))
    for sx in (-1, 1):
        for z in (z0-.07, 1.765, z1+.07): O.append(rivet((sx*(x1+.078), -1.235, z), .038, cuivre))
    for x in (-.26, .26):
        for z in (z0-.075, z1+.075): O.append(rivet((x, -1.235, z), .032, cuivre))
    for x, z in ((-.9, 2.18), (.9, 2.18), (-.9, 1.62), (.9, 1.62), (-.72, 1.22), (.72, 1.22), (-.54, .84), (.54, .84), (0, .84)): O.append(rivet((x, -1.1, z), .05, cuivre))
    for s in (-1, 1):
        for x, z in ((1.18, 2.0), (1.5, 1.86), (1.74, 1.46), (1.32, 1.46)): O.append(rivet((s*x, -1.0, z), .048, cuivre))
    # phare de forge à l'avant
    O.append(tour([(.15, 0), (.17, .04), (.17, .16), (.13, .18), (.12, .1), (.001, .1)], cuivre, 32, 'x', (1.78, -.5, 1.76))); O.append(tour([(.115, 0), (.001, .05)], braise, 24, 'x', (1.9, -.5, 1.76)))
    return O

def enclume_():
    O = []
    # l'enclume sur le toit : socle, taille, table et corne vers l'avant
    pr = [(-.42, 2.3), (-.42, 2.42), (-.22, 2.5), (-.17, 2.62), (-.24, 2.72), (-.52, 2.78), (-.56, 3.0), (.36, 3.0), (.62, 2.98), (.94, 2.93), (.92, 2.88), (.62, 2.76), (.3, 2.7), (.2, 2.62), (.24, 2.5), (.42, 2.42), (.42, 2.3)]
    O.append(profil(pr, [(-.34, .035), (-.28, 0), (.28, 0), (.34, .035)], enclume, .02)); O.append(bloc((0, 0, 2.33), (1.12, .86, .09), cuivre, .025))
    for s in (-1, 1): O.append(rivet((s*.47, -.40, 2.34), .035, acier))
    return O
def cheminee():
    O = []
    # la cheminée, à l'arrière
    O.append(tour([(.22, 0), (.22, .1), (.155, .12), (.15, .42), (.19, .44), (.19, .52), (.13, .54), (.125, .72), (.18, .74), (.2, .86), (.14, .86), (.12, .76), (.001, .76)], sombre, 40, 'z', (-1.28, 0, 2.1)));
    for z in (2.24, 2.53): O.append(tour([(.17, 0), (.2, .02), (.2, .07), (.17, .09)], cuivre, 40, 'z', (-1.28, 0, z)))
    O.append(tour([(.115, 0), (.001, .01)], braise, 24, 'z', (-1.28, 0, 2.88)))
    return O
def soufflet():
    O = []; h = .34; g = .5; x, y, z = 1.22, -.62, 2.2
    O.append(tour([(.3, 0), (.32, .03), (.32, .09), (.28, .12)], cuivre, 40, 'z', (x, y, z)))
    pr = []; k = 4
    for j in range(k): pr += [(.2, .1 + h*j/k), (.29 - .02*g, .1 + h*(j+.5)/k)]
    pr.append((.2, .1 + h)); O.append(tour(pr, cuir, 40, 'z', (x, y, z), .006)); O.append(tour([(.27, 0), (.3, .03), (.3, .08), (.26, .11), (.07, .12), (.07, .18), (.001, .19)], cuivre, 40, 'z', (x, y, z + .08 + h)))
    return O

T = 11; NB = 32; R = .53; DX = 1.45
P = 2 * 2 * DX / (NB - T); R = T * P / (2 * pi)   # le pas d'un maillon, et le rayon qui tombe juste
ZR = R + .15
def chenille(av, cote):   # av : 0 à 1, un maillon d'avance ; cote : -1 devant, 1 derrière
    O = []; yc = cote * 1.0; L = 2*DX; tot = P*NB; ex = -1.29 if cote < 0 else .74
    def lieu(s):
        s %= tot
        if s < L: return -DX + s, ZR - R, 0.
        s -= L
        if s < pi*R: q = s/R; return DX + R*sin(q), ZR - R*cos(q), q
        s -= pi*R
        if s < L: return DX - s, ZR + R, pi
        q = (s-L)/R; return -DX - R*sin(q), ZR + R*cos(q), pi + q
    for k in range(NB):
        x, z, q = lieu((k - av) * P); M = Matrix.Translation((x, yc, z)) @ Matrix.Rotation(-q, 4, 'Y')
        def m(c, t, mat, b): o = bloc((0, 0, 0), t, mat, b); o.matrix_world = M @ Matrix.Translation(c); O.append(o)
        m((0, 0, -.03), (P*.93, .52, .13), sombre, .018); m((0, 0, -.115), (P*.42, .52, .07), maillon, .016); m((P*.5, 0, -.012), (.085, .5, .085), cuivre, .02)
        if cote < 0: m((0, -.262, -.03), (P*.72, .05, .15), maillon, .018)
    if cote > 0: return O
    for s in (-1, 1):   # les deux grandes roues dentées ; elles roulent vers l'avant
        rot = Matrix.Translation((s*DX, 0, ZR)) @ Matrix.Rotation(2*pi*av/T, 4, 'Y'); V = []; pts = []
        for k in range(T):
            b = 2*pi*k/T - pi/2 
            for d, r in ((-.23, .40), (-.13, .505), (.13, .505), (.23, .40)): an = b + d*2*pi/T*1.0; pts.append((r*cos(an), r*sin(an)))
        q = profil(pts, [(-1.2, .015), (-1.18, 0), (-.9, 0)], cuivre, .012); q.matrix_world = rot; O.append(q)
        for prof, mat, y in (([(.31, 0), (.33, .02), (.33, .05), (.29, .07), (.27, .03), (.001, .03)], sombre, -1.19), ([(.2, 0), (.2, .06), (.17, .09), (.09, .1), (.09, .15), (.06, .17), (.001, .17)], acier, -1.2)): q = tour(prof, mat, 44, 'y', (0, y, 0)); q.matrix_world = rot @ q.matrix_world; O.append(q)
        for k in range(T): b = 2*pi*k/T; q = rivet((.245*cos(b), -1.215, .245*sin(b)), .028, acier); q.matrix_world = rot @ q.matrix_world; O.append(q)
    r2 = 5*P/(2*pi)*1.0
    for x in (-.62, 0, .62):
        z = ZR - R + r2; rot = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(P*av/r2, 4, 'Y')
        for prof, mat, y in (([(r2-.03, 0), (r2-.005, .02), (r2-.005, .09), (r2-.03, .11), (r2-.07, .11), (r2-.08, .07), (.001, .07)], cuivre, -1.12), ([(.1, 0), (.1, .05), (.07, .08), (.001, .08)], acier, -1.18)): q = tour(prof, mat, 36, 'y', (0, y, 0)); q.matrix_world = rot @ q.matrix_world; O.append(q)
        for k in range(5): b = 2*pi*k/5; q = rivet((.135*cos(b), -1.19, .135*sin(b)), .024, acier); q.matrix_world = rot @ q.matrix_world; O.append(q)
    O.append(bloc((0, -.8, ZR), (2.9, .3, .34), sombre, .03)); st = [(s*DX + s*(R-.03)*cos(b), ZR + s*(R-.03)*sin(b)) for s in (1, -1) for b in [(-pi/2 + pi*k/14) for k in range(15)]]; O.append(profil(st, [(-.8, 0), (-.76, 0)], vide, 0)); return O

def canon():   # l'axe de rotation est en (0, 0), la bouche à droite
    x0, x1 = 0., 4.3; nx, na = 520, 560; f = lambda x: .56 + .2 * (x / x1); G = lambda v, s: np.exp(-(v / s)**2)
    X = np.linspace(x0, x1, nx); A = np.linspace(-pi, pi, na, endpoint=False); xx, aa = np.meshgrid(X, A, indexing='ij'); v = aa * .66   # aa = 0 : face à l'observateur
    def trace(li, w):
        D = np.full(xx.shape, 9.)
        for p, q in li: L = (q[0]-p[0])**2 + (q[1]-p[1])**2; t = np.clip(((xx-p[0])*(q[0]-p[0]) + (v-p[1])*(q[1]-p[1]))/L, 0, 1); D = np.minimum(D, np.hypot(xx-p[0]-t*(q[0]-p[0]), v-p[1]-t*(q[1]-p[1])))
        return np.clip((w - D) / .018 + .5, 0, 1)
    def ch(*p): return list(zip(p, p[1:]))
    cx = 3.0; mot = []
    for s in (-1, 1): mot += ch((cx-.42, s*.1), (cx-.42, s*.32), (cx-.2, s*.54), (cx+.02, s*.32), (cx+.24, s*.54), (cx+.46, s*.32), (cx+.46, s*.1)); mot += ch((cx-.2, s*.3), (cx-.2, s*.31)) + ch((cx+.24, s*.3), (cx+.24, s*.31))
    mot += ch((cx-.2, 0), (cx+.02, .2), (cx+.24, 0), (cx+.02, -.2), (cx-.2, 0)) + ch((cx+.02, -.03), (cx+.02, .03)); g = trace(mot, .036)
    r = f(xx) - .045 * g + .012 * np.clip(trace(mot, .075) - g, 0, 1); V = np.stack([xx, -r*np.cos(aa), r*np.sin(aa)], -1).reshape(-1, 3); I = np.arange(nx*na).reshape(nx, na); J = np.roll(I, -1, 1); F = np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new('fut'); me.from_pydata(V, [], F.tolist()); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); uv = me.uv_layers.new(name='plat'); li = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', np.stack([xx, v], -1).reshape(-1, 2)[li].astype(np.float32).ravel())
    fi = [[(.62, .5, .3), (.85, .3, 1.1), (1.2, .12, 1.3), (1.5, -.02, 1), (1.75, -.3, .8), (1.86, -.55, .3)], [(1.2, .12, 1), (1.12, -.2, .9), (.9, -.42, .2)], [(1.5, -.02, .8), (1.86, .16, .9), (2.1, .42, .2)], [(.85, .3, .8), (.66, .1, .2)], [(3.72, .5, .2), (3.62, .2, 1), (3.76, -.1, 1), (3.62, -.42, .9), (3.7, -.62, .2)], [(3.76, -.1, .7), (3.92, -.02, .2)], [(2.3, -.2, .8), (2.36, -.5, .9), (2.6, -.68, .2)]]
    m = roche(fissures('fissures3', fi + [[(x + .1, v + (2.07 if v < 0 else -2.07), e) for x, v, e in li] for li in (fi[1], fi[2], fi[6])] + [[(x - .1, v * .8 + 1.75, e) for x, v, e in li if v <= .3] for li in fi[4:5]], 0, 4.4, -2.08, 2.08, .026)); me.materials.append(m); o = bpy.data.objects.new('fut', me); bpy.context.collection.objects.link(o); o['uv_garde'] = 1; O = [o]
    for x, l in ((.42, .2), (2.16, .22), (3.98, .16)):   # les cercles et leurs rivets
        q = f(x+l/2); O.append(tour([(q-.03, 0), (q+.07, .0), (q+.09, .02), (q+.09, l-.02), (q+.07, l), (q-.03, l)], acier if x < 3.9 else sombre, 90, 'x', (x, 0, 0), .008))
        if x < 3.9:
            for k in range(14): b = 2*pi*(k+.5)/14; t = rivet((0, 0, 0), .052, cuivre, 'z'); t.matrix_world = Matrix.Translation((x+l/2, -(q+.085)*cos(b), (q+.085)*sin(b))) @ Vector((0, -cos(b), sin(b))).to_track_quat('Z', 'Y').to_matrix().to_4x4(); O.append(t)
    q = f(4.3); O.append(tour([(q-.02, 0), (q+.1, .02), (q+.17, .1), (q+.17, .3), (q+.12, .37), (q-.1, .37), (q-.15, .3), (q-.15, .29)], cuivre, 100, 'x', (4.14, 0, 0), .01, True, True)); O.append(tour([(q-.15, .29), (q-.17, -.5)], sombre, 100, "x", (4.14, 0, 0), 0, True, True)); O.append(tour([(q-.17, 0), (.001, .01)], braise, 60, "x", (3.72, 0, 0)))
    # la culasse : trois cercles de cuivre, puis un bloc à pans autour de l'axe
    for k in range(3): O.append(tour([(.44, 0), (.56+.02*k, .02), (.58+.02*k, .05), (.58+.02*k, .1), (.44, .13)], cuivre, 80, 'x', (.02+.13*k, 0, 0), .008))
    pr = [(-.72, -.36), (-.5, -.62), (-.05, -.62), (.08, -.48), (.08, .48), (-.05, .62), (-.5, .62), (-.72, .36)]; O.append(profil(pr, [(-.5, .08), (-.42, 0), (.42, 0), (.5, .08)], fer, .02)); O.append(tour([(.3, 0), (.34, .03), (.34, .1), (.28, .13), (.2, .1), (.001, .1)], cuivre, 48, 'y', (-.32, -.48, 0)))
    for k in range(6): b = 2*pi*k/6; O.append(rivet((-.32 + .12*cos(b), -.575, .12*sin(b)), .03, acier))
    for z in (-.46, .46): O.append(rivet((-.5, -.49, z), .05, acier)); O.append(rivet((-.08, -.49, z), .05, acier))
    return O


def reunir(O, M=Matrix(), miroir=False):   # applique tout et rend un seul objet ; « plat » garde les coordonnées des fissures
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); R = []
    for o in O:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world)
        if not o.get('uv_garde'):
            uv = me.uv_layers.new(name='plat'); co = np.zeros(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', co); li = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', co.reshape(-1, 3)[li][:, [0, 2]].ravel())
        for s in (1, -1) if miroir else (1,):
            q = me if s == 1 else me.copy()
            if s < 0: q.transform(Matrix.Diagonal((1, -1, 1, 1))); q.flip_normals()
            q.transform(M); p = bpy.data.objects.new('f', q); bpy.context.collection.objects.link(p); R.append(p)
    for o in O: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in R: o.select_set(True)
    bpy.context.view_layer.objects.active = R[0]; bpy.ops.object.join(); A.O.append(R[0]); return R[0]

def fournaise():
    matieres(); bpy.context.view_layer.update()
    C = caisse(); bpy.context.view_layer.update(); devant = [o for o in C if max((o.matrix_world @ v.co).y for v in o.data.vertices) < -.2]
    reunir([o for o in C if o not in devant])
    # la vitre devant ; derrière, la porte de la forge et ses barreaux
    x0, x1, z0, z1 = VITRE; d = bloc((0, -1.13, (z0+z1)/2), (x1-x0+.04, .05, z1-z0+.04), vitre, .02)
    volets = []
    for s in (-1, 1):
        cx = s * 1.5; volets.append(bloc((cx, -.99, 1.62), (.28, .03, .24), braise, 0))
        for j in range(3): volets.append(bloc((cx, -1.02, 1.545 + j*.078), (.32, .022, .084), cuivre, .006, Matrix.Rotation(-.7, 4, 'X')))
        for q in (-1, 1): volets.append(bloc((cx + q*.17, -1.01, 1.62), (.05, .08, .3), sombre, .012)); volets.append(bloc((cx, -1.01, 1.62 + q*.14), (.38, .08, .045), sombre, .012))
    reunir(devant + volets + chenille(0, -1), miroir=True); 
    hexa = [(.33*cos(pi*k/3 + pi/6), (z0+z1)/2 + .33*sin(pi*k/3 + pi/6)) for k in range(6)]; zc = (z0+z1)/2   # le boulon en or dans la vitre
    reunir([d, profil(hexa, [(-1.25, .03), (-1.22, 0), (-1.14, 0)], cuivre, .015), tour([(.17, 0), (.17, .02), (.001, .02)], vide, 48, 'y', (0, -1.24, zc)), tour([(.17, 0), (.21, .02), (.17, .045)], cuivre, 48, 'y', (0, -1.24, zc), 0, True, True)])
    porte = [bloc((0, 1.12, (z0+z1)/2), (x1-x0+.04, .03, z1-z0+.04), braise, 0)] + [bloc((x, 1.18, (z0+z1)/2), (.09, .08, z1-z0+.06), sombre, .02) for x in (-.36, -.12, .12, .36)]; reunir(porte)
    # l'avant et l'arrière : une plaque, des rivets et un crochet
    bouts = []
    for s in (-1, 1):
        bouts += [bloc((s*1.99, 0, 1.23), (.12, 1.5, .13), cuivre, .025), bloc((s*1.64, 0, .9), (.1, 1.0, .42), fer, .03), tour([(.13, 0), (.13, .05), (.07, .07), (.07, .2), (.12, .22), (.12, .28), (.001, .28)], cuivre, 32, 'x', (1.68 if s > 0 else -1.96, 0, .9))]
        bouts += [rivet((s*1.9, y, 1.42), .045, cuivre, 'z') for y in (-.6, -.3, 0, .3, .6)]
    reunir(bouts)
    reunir(enclume_(), Matrix.Translation((-1.02, 0, .58)) @ Matrix.Scale(.75, 4)); reunir(cheminee(), Matrix.Translation((.1, -.72, .02)) @ Matrix.Scale(1, 4), True); reunir(soufflet(), miroir=True)
    # la tourelle et le canon
    reunir([tour([(.95, 0), (.95, .1), (.88, .16), (.7, .2), (.001, .2)], cuivre, 80, 'z', (.12, 0, 2.3), .01)] + [bloc((.12, s*.52, 2.62), (.62, .16, .5), fer, .05) for s in (-1, 1)] + [tour([(.2, 0), (.2, .06), (.12, .1), (.001, .1)], cuivre, 40, 'y', (.12, -.6, 2.7))])
    reunir(canon(), Matrix.Translation((.2, 0, 2.78)) @ Matrix.Rotation(math.radians(-24), 4, 'Y') @ Matrix.Scale(.7, 4))
