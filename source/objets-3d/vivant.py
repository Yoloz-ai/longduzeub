# Les cartes animées des autres rôles, 7,5 secondes chacune, la fin rejoint le début. Ici : ce qui sert à toutes (corps souple, tête qui suit, mains, flammes) et le rendu.
# Les cartes elles-mêmes : cartes_seuls.py, cartes_village.py, cartes_village2.py.
#   STYLE=laque python vivant.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS NOM   -> out/NOM/0000.png, … sans fond. Ensuite : carte_film.py NOM
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import numpy as np
import studio as A, personnages as P, styles as T, betes as B
from studio import *
from mathutils import Quaternion, Matrix, Euler
from lanterne import lisse, cle, pivot
OR, FER, NOIR, IVO, mat = P.OR, P.FER, P.NOIR, P.IVO, T.mat
DUREE = 7.5; X = {}

def elan(t, d, v, m): return math.exp(-(t - d) * m) * sin((t - d) * v) if t > d else 0   # ce qui balance encore après un geste
def coup(t, d, duree): return sin(pi * lisse((t - d) / duree)) if d < t < d + duree else 0   # un aller-retour
def tour(t, n): return 2 * pi * n * t / DUREE   # n tours dans la boucle
def rot(e, x=0, y=0, z=0): e.rotation_euler = (R(x), R(y), R(z))
def mel(a, b, k): return tuple(u + (v - u) * k for u, v in zip(a, b))
def montrer(e, oui):
    for o in e.children_recursive: o.hide_render = not oui
def mate(c, r=.6): return T.base_mat(c, r, 0, .08)

class Corps:   # le corps du pion, qui plie et s'étire comme une tige : tout ce qui est accroché dessus suit
    def __init__(s, objets, z0=.3, z1=1.2):
        s.z0, s.z1, s.l, s.suite = z0, z1, [], []; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
        for o in objets:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); M = o.matrix_world.copy(); me.transform(M); n = bpy.data.objects.new('corps', me); bpy.context.collection.objects.link(n)
            for p in me.polygons: p.use_smooth = True
            v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); s.l.append((n, v.reshape(-1, 3))); O[O.index(o)] = n; bpy.data.objects.remove(o, do_unlink=True)
    def suit(s, z, items, dedans=True):   # items suivent le corps à la hauteur z ; rend le groupe à tourner autour de ce point
        p = (0, 0, z); a = A.group((0, 0, 0), (0, 0, -z), 1, items); i = A.group((0, 0, 0), (0, 0, 0), 1, [a]); e = A.group((0, 0, 0), p, 1, [i]); e.rotation_mode = 'QUATERNION'; s.suite.append((e, z)); return i
    def plier(s, x=0, y=0, e=1, torsion=0):   # penche de x degrés vers la droite, y vers l'arrière (négatif : vers nous) ; e : étirement
        th = R(math.hypot(x, y)); d = np.array((R(x), R(y))) / th if th > 1e-5 else np.array((0., 1.)); th = max(th, 1e-5); L_ = (s.z1 - s.z0) * e
        def axe(z): u = np.clip((z - s.z0) / (s.z1 - s.z0), 0, 1); a = th * u; r = L_ / th; plus = np.maximum(z - s.z1, 0); return a, r * (1 - np.cos(a)) + plus * np.sin(a), np.minimum(z, s.z0) + r * np.sin(a) + plus * np.cos(a)
        for o, v in s.l:
            a, h, z = axe(v[:, 2]); k = v[:, :2] @ d; q = v[:, :2] - k[:, None] * d; g = 1 - .35 * (e - 1) * np.clip((v[:, 2] - s.z0) / .3, 0, 1); w = np.empty_like(v); w[:, :2] = q * g[:, None] + ((k * g) * np.cos(a) + h)[:, None] * d; w[:, 2] = z - k * g * np.sin(a)
            o.data.vertices.foreach_set('co', w.ravel()); o.data.update()
        for o, z in s.suite: a, h, z_ = axe(np.float64(z)); o.location = (float(d[0] * h), float(d[1] * h), float(z_)); o.rotation_quaternion = Quaternion((-d[1], d[0], 0), float(a))

def main_(m, genre='ouverte', k=1.0):   # une main sans bras : les doigts montent (+z), la paume regarde vers nous
    n = len(O); sph(.1, (0, 0, .09), m, (1, .55, 1.12)); D = [(-.07, .13), (-.024, .16), (.024, .155), (.07, .12)]
    if genre == 'pointe': D[0] = (-.064, .15)
    for i, (x, l) in enumerate(D):
        plie = genre == 'poing' or (genre == 'pointe' and i > 0)
        if plie: sph(.034, (x, -.02, .165), m, (.95, 1.1, 1)); sph(.031, (x, -.066, .125), m)
        else: e = 1.5 if genre == 'ouverte' else 1.0; q = (x * e, -.01, .155 + l); tube([(x, 0, .13), (x * (1 + e) / 2, .0, .155 + l * .5), q], .028, m); sph(.028, q, m)
    if genre in ('poing', 'pointe'): tube([(-.085, -.01, .06), (-.09, -.06, .1), (-.02, -.1, .13)], .03, m); sph(.03, (-.02, -.1, .13), m)
    else: q = (-.19, -.03, .15) if genre == 'ouverte' else (-.1, -.05, .18); tube([(-.06, 0, .05), (-.12, -.01, .09), q], .03, m); sph(.03, q, m)
    tor(.062, .02, (0, 0, -.005), OR()); return A.group((0, 0, 0), (0, 0, 0), k, O[n:])

def feu(centre='#ffe27a', milieu='#ff9a1e', bord='#d8300c', f=1.0):   # une flamme : claire au milieu, rouge sur les bords, sans reflet
    m = T.base_mat('#000000', .9); t, b = T.noeuds(m); b.inputs['Specular IOR Level'].default_value = 0; w_ = t.nodes.new('ShaderNodeLayerWeight'); w_.inputs[0].default_value = .5; r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .1; e[0].color = lin(centre); e[1].position = .85; e[1].color = lin(bord); q = e.new(.45); q.color = lin(milieu)
    t.links.new(w_.outputs[1], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = f; return m
class Flamme:   # une langue de feu souple : grosse en bas, une pointe fine qui ondule
    N = 7
    def __init__(s, m, l, r, tours, phase): s.o = tube([(0, 0, .01 * k) for k in range(s.N)], 1, m); s.l, s.r, s.n, s.f = l, r, tours, phase
    def poser(s, t, p, d=(0, 0, 1), vent=(0, 0, 0), k=1):
        p, d, v = Vector(p), Vector(d).normalized(), Vector(vent); c = d.cross(Vector((0, 1, .01))).normalized(); w = tour(t, s.n) + s.f; l = s.l * k * (1 + .13 * sin(w * 2 + 1))
        for j, q in enumerate(s.o.data.splines[0].bezier_points):
            u = j / (s.N - 1); q.co = p + d * l * u + c * l * (.2 * u ** 1.3 * sin(w - 4.2 * u)) + Vector((0, 1, 0)) * l * .1 * u * sin(w * 1.0 + 2 - 3 * u) + v * u * u * l; q.radius = max(.003, s.r * k ** .5 * (1 - u) ** .75 * (.72 + .75 * sin(pi * min(1, u * 1.25 + .12))))
        s.o.data.update_tag(); s.o.hide_render = k < .03

def respirer(t, e=None, k=.008): s = 1 + k * sin(tour(t, 2)); (e or X['tout']).scale = (2 - s, 2 - s, s)
def tout_grouper(): X['tout'] = A.group(items=[o for o in O if o.parent is None])
CARTES = {}   # nom -> (rôle, monter, poser)

if __name__ == '__main__':
    sys.modules['vivant'] = sys.modules['__main__']; w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); NOM = sys.argv[7]; SORTIE = os.environ.get('SORTIE', A.W + 'out/')
    for f in ('cartes_seuls', 'cartes_village', 'cartes_village2'):
        if os.path.exists(A.W + f + '.py'): __import__(f)
    role, monter, poser = CARTES[NOM]
    def monte(): monter(); 'tout' in X or tout_grouper(); poser(0)
    os.makedirs(SORTIE + NOM, exist_ok=True); r0 = bpy.ops.render.render; camp = P.JEUX['loup-garou'][role][1]; T.JEUX['loup-garou'][NOM] = (monte, camp)
    T.rendre('loup-garou', NOM, w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True; S.cycles.transparent_max_bounces = 48
    if os.environ.get('OMBRES'):   # sans rien calculer d'autre : où est l'ombre de chaque pion, image par image (et ce que le décor doit savoir)
        import json; from bpy_extras.object_utils import world_to_camera_view as vue; l = []; px = lambda *p: (lambda q: (q.x * w, (1 - q.y) * h))(vue(S, S.camera, Vector(p))); x0, y0 = px(0, 0, 0)
        for i in range(NB):
            poser(i / NB * DUREE); e = X['tout'].location if X.get('tout') else None; o = X.get('ombres') or [(e.x, e.y, e.z, 1)]; r = []
            for x, y, z, k in o: a = px(x, min(y, .8), 0); b = px(x + .1, min(y, .8), 0); c = px(.1, 0, 0); r.append((round(a[0], 1), round(a[1] - y0 + 706, 1), round(k * (b[0] - a[0]) / (c[0] - x0), 3), round(z, 3)))
            l.append(dict(ombres=r, **X.get('extra', {})))
        json.dump(l, open(SORTIE + NOM + '.json', 'w')); sys.exit()
    for i in (map(int, os.environ['SEULES'].split(',')) if os.environ.get('SEULES') else range(DEB, NB, PAS)):
        f = SORTIE + NOM + '/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB * DUREE); S.render.filepath = f; r0(write_still=True)
