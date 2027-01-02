# Sépare un tank de la galerie (../tanks/NOM/modele.blend) en couches pour le combat. Le modèle n'est jamais enregistré.
#   blender -b ../tanks/NOM/modele.blend -P rendre.py -- NOM SORTIE [largeur] [essai]
# Couches : corps (sans canon), bas-0..7 (chenilles ou pattes), anim-00.. (étendard ou sac vocal seul), tete-0..3 (Bourrin), canon couché, et cadre.json.
import bpy, json, math, os, sys
from math import pi
from mathutils import Matrix, Vector
NOM, SORTIE, *r_ = sys.argv[sys.argv.index('--')+1:]; LARG = int(r_[0]) if r_ else 1500; ESSAI = 'essai' in r_
os.makedirs(SORTIE, exist_ok=True); S = bpy.context.scene; cam = S.camera; dg = bpy.context.evaluated_depsgraph_get()
PIVOT = dict(bourrin=(.5, 2.9), crapule=(.5, 3.1), givral=(.45, 2.85), neant=(.28, 2.85), fournaise=(.8, 3.))[NOM]
DX = 1.45; PP = 4*DX/21; RR = 11*PP/(2*pi); ZR = RR+.15   # les chenilles de l'ancien générateur : 32 maillons, roues à 11 dents
PLIE = [.298, .202, .101, 0, -.101, -.202, -.298, -.399]    # Crapule : de combien le corps monte sur chaque image des pattes

class Piece:
    def __init__(s, o):
        e = o.evaluated_get(dg); b = [e.matrix_world @ Vector(v) for v in e.bound_box]; s.o = o; s.n = o.name; s.M = o.matrix_world.copy()
        s.a = [min(p[i] for p in b) for i in range(3)]; s.b = [max(p[i] for p in b) for i in range(3)]; s.c = [(p+q)/2 for p, q in zip(s.a, s.b)]
P = [Piece(o) for o in S.objects if o.type in ('MESH', 'CURVE') and not o.hide_render]
# Le visage de démonstration, et les clous des chenilles de Bourrin (un maillon sur deux : ils sauteraient à chaque tour de boucle).
def temoin(p):
    if p.n.startswith(('Photo de profil', 'Yeux')): return True
    if NOM == 'bourrin' and p.n.startswith('tour') and p.a[1] > -1.17 and p.b[1] < -1.03 and p.b[2] < 1.3 and max(q-a for a, q in zip(p.a, p.b)) < .25: return True
    return p.n.startswith(('tour', 'bloc')) and p.a[0] > -.54 and p.b[0] < .54 and p.b[1] < -1.11 and p.a[1] > -1.24 and p.a[2] > 1.3 and p.b[2] < 2.22 and NOM != 'neant'
demo = [p for p in P if temoin(p)]
visiere = next((p for p in P if p.n.startswith('Photo de profil')), None); P = [p for p in P if p not in demo]
for p in demo: p.o.hide_render = True

def est_canon(p):
    u = p.M.col[0].xyz.normalized()
    if abs(u.y) < .02 and (.86 < u.x < .91 and u.z > 0 or .43 < u.x < .49 and u.z < 0): return True
    if NOM == 'crapule' and p.c[0] > .25 and p.c[2] > 3.1: return True
    c, s = math.cos(.475), math.sin(.475); x, z = p.c[0]-PIVOT[0], p.c[2]-PIVOT[1]; l = x*c+z*s; d = abs(z*c-x*s)
    return p.c[0] > .25 and p.c[2] > 2.75 and l > .2 and d < 1.1 or p.n == 'poils.001'
canon = [p for p in P if est_canon(p)]; P = [p for p in P if p not in canon]

# Le bas : chaque pièce reçoit la fonction qui la déplace, av allant de 0 à 1.
bas = []
def autour(x, z, a): return Matrix.Translation((x, 0, z)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((-x, 0, -z))
def lieu(s):   # un point de la chenille : x, z, angle
    L = 2*DX; s %= 32*PP
    if s < L: return -DX+s, ZR-RR, 0.
    s -= L
    if s < pi*RR: q = s/RR; return DX+RR*math.sin(q), ZR-RR*math.cos(q), q
    s -= pi*RR
    if s < L: return DX-s, ZR+RR, pi
    q = (s-L)/RR; return -DX-RR*math.sin(q), ZR+RR*math.cos(q), pi+q
def rail(x, z):   # l'inverse de lieu
    if x > DX: return 2*DX + RR*(math.atan2(x-DX, -(z-ZR)))
    if x < -DX: return 4*DX + pi*RR + RR*(math.atan2(-(x+DX), z-ZR))
    return x+DX if z < ZR else 2*DX+pi*RR+DX-x
def maillon(p):
    s0 = rail(p.c[0], p.c[2]); x0, z0, q0 = lieu(s0); A = (Matrix.Translation((x0, 0, z0)) @ Matrix.Rotation(-q0, 4, 'Y')).inverted()
    def f(av): x, z, q = lieu(s0+av*PP); return Matrix.Translation((x, 0, z)) @ Matrix.Rotation(-q, 4, 'Y') @ A
    return f
if NOM in ('bourrin', 'givral', 'fournaise'):
    r2 = 5*PP/(2*pi); R0 = [(-DX, ZR, .75, 2*pi/11), (DX, ZR, .75, 2*pi/11)] + [(x, ZR-RR+r2, r2+.03, 2*pi/5) for x in (-.62, 0, .62)]
    for p in P:
        dx, dy, dz = [q-a for a, q in zip(p.a, p.b)]; x, y, z = p.c; f = None
        if p.b[2] > 1.3 or p.a[0] < -2.2 or p.b[0] > 2.2: continue
        if p.n.startswith('bloc') and dx < .42 and dz < .42 and .6 < abs(y) < 1.35 and (dy > .4 or y < -1.2):
            t = rail(x, z); a, b, _ = lieu(t)
            if math.hypot(x-a, z-b) < .2: f = maillon(p)
        if not f and y < -.9 and not p.n.startswith('bloc'):
            for a, b, r, an in R0:
                if math.hypot(x-a, z-b)+max(dx, dz)/2*(.5 if math.hypot(x-a, z-b) > .05 else 0) < r and p.b[2] < 1.16 and max(dx, dz) < 2.1*r: f = lambda av, a=a, b=b, an=an: autour(a, b, an*av); break
        if not f and p.b[2] < 1.26 and p.a[2] < .5 and dx > 2: f = lambda av: Matrix()
        if f: bas.append((p, f))
elif NOM == 'neant':
    for p in P:
        if p.n.split('.')[0] == 'tube' and p.a[2] < .45 and p.b[2] > 1.45:
            k = (int(p.n.split('.')[1]) if '.' in p.n else 0)//4; x = (-1.1, 1.1, -.65, .65)[k]; bas.append((p, lambda av, k=k, x=x: autour(x, 1.6, .085*math.sin(2*pi*av+k*1.7))))
else:
    for p in P:
        if p.b[2] < 1.47 and p.n.split('.')[0] in ('tour', 'tube') and abs(p.c[0]) > .9: bas.append((p, None))
lb = [p for p, _ in bas]; P = [p for p in P if p not in lb]
tete = []
if NOM == 'bourrin': tete = [p for p in P if p.c[0] > 1.6 and p.a[2] > .9 and p.c[2] < 2.9 and p.c[1] > -1.1 and not (p.n.startswith('bloc') and p.b[0]-p.a[0] > 1)]; P = [p for p in P if p not in tete]
anim = [p for p in P if p.n == 'Sac vocal']
if NOM == 'bourrin': anim = [p for p in P if p.b[0] < -1.3 and p.b[2] > 2.9]
P = [p for p in P if p not in anim]
print('TRI', NOM, 'canon', len(canon), 'bas', len(bas), 'tete', [p.n for p in tete], 'anim', [p.n for p in anim], 'corps', len(P), flush=True)

q = bpy.context.preferences.addons['cycles'].preferences; q.compute_device_type = 'HIP'; q.get_devices()
for d in q.devices: d.use = d.type == 'HIP' and '(TM) Graphics' not in d.name
S.cycles.device = 'GPU'; S.cycles.samples = 24 if ESSAI else 64; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.use_persistent_data = False
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.use_border = False
# La caméra de la galerie, un peu plus large. Une image penchée puis redressée garde la vitre bien rectangulaire (voir assembler.py).
cam.data.ortho_scale = 9.; S.render.resolution_x = LARG; S.render.resolution_y = round(LARG*.8); S.render.resolution_percentage = 100
C = cam.matrix_world; U = C.col[0].xyz.normalized(); V = C.col[1].xyz.normalized(); px = LARG/9.
def point(p): d = Vector(p)-C.translation; return [LARG/2+d.dot(U)*px, S.render.resolution_y/2-d.dot(V)*px]
def rendre(f): S.render.filepath = os.path.join(SORTIE, f+'.png'); bpy.ops.render.render(write_still=True)
def montrer(vus, trous=(), caches=()):   # trous : découpent sans se voir ; caches : gardent leurs ombres ; le reste disparaît
    for p in P+lb+tete+anim+canon: o = p.o; o.hide_render = not (p in vus or p in trous or p in caches); o.is_holdout = p in trous; o.visible_camera = p not in caches
def bouger(p, M): p.o.matrix_world = M @ p.M
def plier(e):   # les pattes de Crapule : le pied reste au sol, la hanche suit le corps
    for p, _ in bas:
        if p.o.type != 'MESH': continue
        m = p.o.data; inv = p.M.inverted()
        if 'repos' not in p.__dict__: p.repos = [p.M @ v.co for v in m.vertices]
        for v, w in zip(m.vertices, p.repos): t = min(1, max(0, (w.z-.12)/1.05)); v.co = inv @ Vector((w.x+math.copysign(-.35*e*math.sin(pi*t), w.x), w.y, w.z+e*t*t*(3-2*t)))
        m.update()
json.dump(dict(px=px, origine=point((0, 0, 0)), x=point((1, 0, 0)), z=point((0, 0, 1)), y=point((0, 1, 0)), pivot=point((PIVOT[0], 0, PIVOT[1])),
    vitre=[visiere.a[0], visiere.b[0], visiere.a[2], visiere.b[2], visiere.a[1] if NOM != 'neant' else -1.45] if visiere else [-.55, .55, 1.32, 2.2, -1.18]), open(os.path.join(SORTIE, 'cadre.json'), 'w'))
if NOM == 'crapule':
    k = next(o for o in S.objects if o.name == 'Sac vocal').data.shape_keys
    if k.animation_data: k.animation_data_clear()
    cle = k.key_blocks['Coassement']; cle.value = 0
S.frame_set(1)
montrer(P, (), lb+tete+anim); rendre('corps')
T = range(8) if not ESSAI else (0, 3)
for i, a in enumerate((0, 5, -9, 15)) if tete else ():   # au repos, il souffle, il se cabre, il charge corne en avant
    for p in tete: bouger(p, autour(1.55, 1.5, math.radians(a)))
    montrer(tete, lb, P); rendre('tete-%d' % i)
for p in tete: bouger(p, Matrix())
for i in T:
    for p, f in bas: f and bouger(p, f(i/8))
    if NOM == 'crapule':
        plier(PLIE[i])
        for p in P: bouger(p, Matrix.Translation((0, 0, PLIE[i])))
    montrer(lb, P+tete, anim); rendre('bas-%d' % i)
for p in P+lb: bouger(p, Matrix())
if NOM == 'crapule': plier(0)
for i in range(16 if NOM == 'bourrin' else 8) if anim and not ESSAI else (0, 7) if anim else ():
    if NOM == 'bourrin': S.frame_set(1+6*i); montrer(anim, P)
    else: cle.value = i/7; montrer(anim, (), P)
    rendre('anim-%02d' % i)
M = autour(PIVOT[0], PIVOT[1], math.radians(28. if NOM == 'fournaise' else 27.))
for p in canon: bouger(p, M)
montrer(canon); rendre('canon'); print('FINI', NOM, flush=True)
