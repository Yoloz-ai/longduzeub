# Cherche les objets qui rentrent dans le corps ou la tête d'un pion, sans rien rendre : python contacts.py nom [nom ...]   (noms de vivant.CARTES)
# Pour chaque objet : de combien il s'enfonce au pire (en unités Blender, le socle fait 0,6 de rayon), et à quels moments.
import os, sys
os.environ.setdefault('STYLE', 'laque'); NOMS = sys.argv[1:]; sys.argv = [sys.argv[0], '600', '780', '1', '1', '0', '1']   # lanterne.py lit ces nombres
import vivant as V
from vivant import *
from mathutils.bvhtree import BVHTree
for f in ('cartes_seuls', 'cartes_village', 'cartes_village2', 'cartes_fer', 'cartes_derniers'): __import__(f)

def mesure(nom, pas=.1, seuil=.03):
    A.vider() if hasattr(A, 'vider') else [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects)]
    O.clear(); X.clear(); _, monter, poser = V.CARTES[nom]; monter(); 'tout' in X or tout_grouper(); poser(0)
    corps = {n for c in X.values() if isinstance(c, Corps) for n, _ in c.l}; tete = {k for c in X.values() if isinstance(c, Corps) for e, _ in c.suite for k in e.children_recursive}
    nommes = {}
    def note(v, n):
        if isinstance(v, bpy.types.Object): [nommes.setdefault(k, n) for k in [v] + list(v.children_recursive)]
        elif isinstance(v, (list, tuple)): [note(w, n) for w in v]
    [note(v, k) for k, v in X.items() if k != 'tout']
    pire = {}; t = 0
    while t < DUREE:
        poser(t); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); arbres = {}
        for quoi, ens in (('corps', corps), ('tete', tete)):
            for o in ens:
                if o.type not in ('MESH', 'CURVE') or o.hide_render: continue
                e = o.evaluated_get(dg); m = e.to_mesh(); M = o.matrix_world
                if len(m.polygons) > 20: arbres.setdefault(quoi, []).append(BVHTree.FromPolygons([M @ v.co for v in m.vertices], [tuple(p.vertices) for p in m.polygons]))
                e.to_mesh_clear()
        for o in list(bpy.data.objects):
            if o in corps or o in tete or o.type not in ('MESH', 'CURVE') or o.hide_render: continue
            e = o.evaluated_get(dg); m = e.to_mesh(); M = o.matrix_world; P_ = [M @ v.co for v in m.vertices]; e.to_mesh_clear(); P_ = P_[::max(1, len(P_) // 250)]
            for quoi, l in arbres.items():
                for b in l:
                    prof = 0
                    for p in P_:
                        q, nn, _, dist = b.find_nearest(p, .5)
                        if q is not None and dist > prof and (p - q).dot(nn) < 0:
                            n, a, u = 0, p.copy(), Vector((.13, .31, .94)).normalized()   # vraiment dedans : un rayon ressort un nombre impair de fois
                            while n < 12:
                                r = b.ray_cast(a, u)
                                if r[0] is None: break
                                n += 1; a = r[0] + u * 1e-4
                            if n % 2: prof = dist
                    if prof > seuil: pire.setdefault((nommes.get(o, o.name), quoi), []).append((prof, round(t, 1)))
        t += pas
    print('==', nom, flush=True)
    for (n, q), l in sorted(pire.items(), key=lambda a: -max(a[1])[0]): ts = sorted({x[1] for x in l}); print('   %-14s dans %-5s %.2f au pire a %.1f s ; de %.1f a %.1f (%d instants)' % (n, q, max(l)[0], max(l)[1], ts[0], ts[-1], len(ts)), flush=True)

if __name__ == '__main__': [mesure(n) for n in (NOMS or V.CARTES)]
