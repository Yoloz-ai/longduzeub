# Les mains des cartes animées : lisses, d'un seul tenant, comme un gant. Des boules le long des doigts, fondues ensemble puis adoucies : on ne voit plus que des doigts ronds et leurs plis.
# Une main sans bras : les doigts montent (+z), la paume regarde vers nous (-y), le pouce à gauche (-x). Même place et même taille qu'avant pour toutes les cartes.
#   'poing' fermé, ou autour d'une poignée couchée ; 'tient' autour d'un manche debout ; 'pointe' l'index levé ; 'ouverte' ; 'plate' pour prier
import bpy
import numpy as np
from studio import O, group
FORMES = {}; ROULE = (-.096, -.032, .032, .096)

def fil(P, r, pas=.22):   # une courbe douce par les points P, remplie de boules ; r : l'épaisseur, au début et à la fin
    P = [np.array(p, float) for p in P]; r0, r1 = r if isinstance(r, tuple) else (r, r); Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; l = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]; n = max(2, int(np.linalg.norm(c - b) / (min(r0, r1) * pas)))
        for k in range(n + (i == len(Q) - 3)): t = k / n; l.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [(p, r0 + (r1 - r0) * k / max(1, len(l) - 1)) for k, p in enumerate(l)]

def paume(x=.05, y=.0, z0=.04, z1=.135, r=.05):   # une paume pleine et ronde, qui se resserre vers le poignet
    l = []
    for i in range(9):
        u = i / 4 - 1; l += fil([(x * u * .62, y + .004, z0 - .03 + .012 * abs(u)), (x * u * .92, y, z0 + .02), (x * u, y, z1 - .008 * u * u)], (r * .94, r), .16)
    return l

def forme(g):
    X = (-.069, -.0235, .0235, .068); B = []
    if g in ('poing', 'pointe'):
        B = paume(.047, -.004, .045, .135, .053)
        for i, x in enumerate(X):
            h, r = (.0, .008, .004, -.01)[i], (.0305, .0315, .0305, .028)[i]
            if g == 'pointe' and i == 0: B += fil([(x, .0, .12), (x - .003, -.004, .2), (x - .006, -.006, .27)], (.032, .028))
            else: B += fil([(x, .004, .145 + h), (x, -.036, .172 + h), (x * .98, -.074, .142 + h), (x * .95, -.068, .098 + h)], (r, r * .96))
        B += fil([(-.06, .0, .04), (-.09, -.042, .062), (-.056, -.086, .078), (.0, -.096, .086)], (.038, .03))
    elif g == 'tient':
        B = [q for z in (.03, .06, .09, .12, .15) for q in fil([(.066, .022, z), (.046, .05, z), (.0, .06, z), (-.03, .046, z)], .044)]
        for i, z in enumerate((.018, .062, .108, .153)):
            c, r, e = (.006, .0, .0, .004)[i], (.027, .0305, .0315, .0305)[i], (.012, .003, .0, .004)[i]
            B += fil([(.078, .016, z), (.074, -.034 + c, z), (.034, -.066 + c, z - .002), (-.022 + e, -.066 + c, z - .004), (-.05 + e, -.036, z - .004)], (r, r * .95))
        B += fil([(-.03, .046, .09), (-.074, .006, .118), (-.07, -.056, .142), (-.03, -.092, .152), (.012, -.096, .15)], (.038, .029))
    elif g == 'plate':
        B = paume(.043, 0, .04, .125, .04)
        for i, (x, h) in enumerate(zip(X, (.238, .275, .268, .228))): B += fil([(x * .82, 0, .1), (x * .8, -.002, .18), (x * .74, -.004, h)], (.029, .025))
        B += fil([(-.045, -.004, .04), (-.082, -.024, .085), (-.08, -.032, .148)], (.034, .027))
    elif g == 'roule':   # à plat, le dos vers le haut, les doigts vers nous puis repliés dessous : une pièce passe dessus (cartes_derniers.py, Jongle)
        for i in range(9): u = i / 4 - 1; B += fil([(.032 * u, .125 - .03 * u * u, -.04), (.07 * u, .085 - .01 * u * u, -.026 - .008 * u * u), (.095 * u, .012, -.01 - .01 * u * u)], (.038, .034), .16)
        for x, l in zip(ROULE, (-.006, .004, .0, -.014)): B += fil([(x * .97, .02, -.006), (x, -.045, .0), (x, -.1 - l, -.004), (x, -.13 - l, -.042), (x, -.112 - l, -.084), (x * .98, -.07, -.096)], (.031, .0262))
        B += fil([(-.07, .1, -.045), (-.128, .045, -.06), (-.118, -.03, -.085), (-.07, -.066, -.1)], (.037, .029))
    else:   # ouverte
        B = paume(.05, 0, .045, .13, .049)
        for x, h, e in zip(X, (.238, .272, .266, .224), (-.034, -.012, .014, .042)): B += fil([(x * .9, 0, .11), (x + e * .45, -.004, .18), (x + e, -.016, h)], (.032, .029))
        B += fil([(-.045, 0, .035), (-.1, -.01, .07), (-.142, -.024, .112)], (.04, .03))
    return B

def maille(g):   # la peau autour des boules : un seul volume, lissé
    if g in FORMES: return FORMES[g]
    B = forme(g); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); o = bpy.context.object; me = o.data; v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = np.array([p.vertices[:] for p in me.polygons])
    V = np.concatenate([v * r + p for p, r in B]); F = np.concatenate([f + k * len(v) for k in range(len(B))]); me = bpy.data.meshes.new('main'); me.from_pydata(V.tolist(), [], F.tolist()); vieux = o.data; o.data = me; bpy.data.meshes.remove(vieux)
    r = o.modifiers.new('fondu', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .0042; s = o.modifiers.new('doux', 'SMOOTH'); s.factor = .5; s.iterations = 14
    bpy.context.view_layer.update(); n = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n.use_fake_user = True
    for p in n.polygons: p.use_smooth = True
    bpy.data.objects.remove(o, do_unlink=True); FORMES[g] = n; return n

def main_(m, genre='ouverte', k=1.0):
    me = maille(genre).copy(); me.materials.clear(); me.materials.append(m); o = bpy.data.objects.new('main', me); bpy.context.collection.objects.link(o); O.append(o); return group((0, 0, 0), (0, 0, 0), k, [o])
