# Le chevalier du village : la même armure laquée que sur sa carte (cartes_fer.py), en aplats, un peu mangée par la rouille : python fer.py 640 760 32 [noms]  -> out/plat/<nom>.png
# Un reflet franc pour la laque, des plaques de rouille sans reflet. La rouille est fixée sur l'armure au repos : elle ne glisse pas quand il se penche.
import rodeurs2 as Z2, coiffes as C
from rodeurs2 import *
POSES.clear(); OBJETS.clear(); Z2.Z.DUR = 1
def fer(c, combien=.4, e=2.6, reflet=.55):
    n = V.plat(c); t = n.node_tree; t.nodes.clear(); N_, L_ = t.nodes.new, t.links.new; a = N_('ShaderNodeAttribute'); a.attribute_name = 'repos'
    def bruit(s, d): q = N_('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = s; q.inputs['Detail'].default_value = d; q.inputs['Distortion'].default_value = .5; L_(a.outputs['Vector'], q.inputs['Vector']); return q.outputs[0]
    def seuil(x, s): q = N_('ShaderNodeMath'); q.operation = 'GREATER_THAN'; L_(x, q.inputs[0]); q.inputs[1].default_value = s; return q.outputs[0]
    def mel_(k, u, v):
        q = N_('ShaderNodeMix'); q.data_type = 'RGBA'; L_(k, q.inputs[0])
        for i, w in ((6, u), (7, v)): L_(w, q.inputs[i]) if hasattr(w, 'is_output') else setattr(q.inputs[i], 'default_value', w)
        return q.outputs[2]
    b = bruit(e, 5); s = .7 - .32 * combien; rouille = seuil(b, s); coul = mel_(rouille, lin(c), mel_(seuil(b, s + .055), lin('#b0602c'), lin('#7c3d1c')))
    o = N_('ShaderNodeOutputMaterial'); em = N_('ShaderNodeEmission'); f = N_('ShaderNodeMix'); f.data_type = 'RGBA'; f.blend_type = 'MULTIPLY'; f.inputs[0].default_value = 1; L_(coul, f.inputs[6]); f.inputs[7].default_value = (.72, .68, .8, 1); L_(f.outputs[2], em.inputs[0])
    d = N_('ShaderNodeBsdfToon'); d.component = 'DIFFUSE'; L_(coul, d.inputs['Color']); d.inputs['Size'].default_value = .78; d.inputs['Smooth'].default_value = .06
    g = N_('ShaderNodeBsdfToon'); g.component = 'GLOSSY'; g.inputs['Size'].default_value = .2; g.inputs['Smooth'].default_value = .02; L_(mel_(rouille, (reflet,) * 3 + (1,), (0, 0, 0, 1)), g.inputs['Color'])
    p, q = N_('ShaderNodeAddShader'), N_('ShaderNodeAddShader'); L_(em.outputs[0], p.inputs[0]); L_(d.outputs[0], p.inputs[1]); L_(p.outputs[0], q.inputs[0]); L_(g.outputs[0], q.inputs[1]); L_(q.outputs[0], o.inputs[0]); return n
def repos(l):   # où est chaque point quand il est droit
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    for i, o in enumerate(l):
        if o.type == 'CURVE' and o.data.bevel_depth and o.data.splines[0].use_cyclic_u:   # une forme découpée (la lame) : en vraie surface, pour porter la rouille
            x = bpy.data.objects.new('r', bpy.data.meshes.new_from_object(o.evaluated_get(dg))); x.matrix_world = o.matrix_world.copy(); bpy.context.collection.objects.link(x); O[O.index(o)] = x; bpy.data.objects.remove(o, do_unlink=True); o = x
        if o.type != 'MESH' or 'repos' in o.data.attributes: continue
        v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); M = np.array(o.matrix_world); a = o.data.attributes.new('repos', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', (v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]).ravel())
def visiere(ouverte, c):
    V_, F_ = [], []; U, W_ = 40, 18
    for j in range(W_ + 1):
        for i in range(U + 1): a = R(-84 + 168 * i / U); z = -.2 + .4 * j / W_; r = .5 * math.sqrt(max(.1, 1 - (z / .62) ** 2)) + .05 * math.exp(-(a / .5) ** 2) * (1 - (z / .3) ** 2); V_.append((r * sin(a), -r * cos(a), z + .035 * cos(a)))
    trou = lambda i, j: any(abs(j / W_ - h) < .05 for h in (.32, .62)) and 6 < i < U - 7 and abs(i - U / 2) > 2
    F_ = [(j * (U + 1) + i, j * (U + 1) + i + 1, (j + 1) * (U + 1) + i + 1, (j + 1) * (U + 1) + i) for j in range(W_) for i in range(U) if not trou(i, j)]; me = bpy.data.meshes.new('v'); me.from_pydata(V_, [], F_); me.materials.append(c); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('v', me); bpy.context.collection.objects.link(o)
    q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .03; O.append(o); repos([o]); group((R(-80 * ouverte), 0, 0), (0, 0, 1.6), 1, O[-1:])
def chevalier(yeux='froid', vis=1., vent=0):
    n = len(O); K = '#9aa5b8'; P.corps(K); [setattr(s, 'material', fer(K, .3)) for o in O[n:] if o.type == 'MESH' for s in o.material_slots if s.material and o is O[n]]; tor(.27, .06, (0, 0, 1.13), fer('#8691a6', .32, 5)); PE = '#a87a5c'
    sph(.42, (0, 0, 1.55), m(PE), (.9, .9, 1))
    def fente(x, z): return np.maximum(np.abs(x) - .3, np.abs(z - 1.6) - .145)
    C.coiffe(fer(K, .28), C.crane(.085, 116) + [(.37, 1.27), (.3, 1.19), (.24, 1.15)], lambda az, x, y, z: np.where(y < 0, C.doux(-.03, .0, fente(x, z)), 1)); tor(.47, .026, (0, 0, 1.4), m('#c79a5c')); O[-1].scale = (.975, 1.005, 1)
    repos(O[n:]); visiere(vis, fer('#aab4c6', .34, 3)); [A.cyl(.065, .07, (s * .49, 0, 1.6), m('#c79a5c'), (0, pi / 2, 0), .015) for s in (1, -1)]; A.cyl(.055, .1, (0, .03, 2.06), m('#c79a5c'), bev=.02)
    for j in range(3): fil([(0, .03 + .05 * j, 2.04), (.05 * vent, .14 + .1 * j, 2.36 - .04 * j), (.12 * vent + .03 * (j - 1), .4 + .1 * j, 2.36 - .1 * j), (.2 * vent + .04 * (j - 1), .62 + .06 * j, 2.1 - .1 * j)], (.05, .11, .09, .02), None, m('#a33b32'))
    for s in (1, -1):
        a = s * 20; G = '#4a4a55'
        if yeux == 'froid': oeil(a, 6, .1, .1, (-.1, 0), .05, iris='#2f4a66'); sourcil(a, 21, .1, -10 * s, 0, .034, G)
        elif yeux == 'force': clos(a, 6, .09, -.02, .028, -14 * s); sourcil(a, 16, .1, -22 * s, 0, .036, G)   # il force, les dents serrées
        elif yeux == 'cote': oeil(a, 6, .1, .09, (-.7, 0), .05, iris='#2f4a66'); sourcil(a, 20, .1, -14 * s, 0, .034, G)
        elif yeux == 'bas': oeil(a, 4, .1, .1, (-.2, -.6), .05, iris='#2f4a66'); sourcil(a, 20, .1, -4 * s, .01, .034, G)
        else: clos(a, 6, .085, .02, .026); sourcil(a, 22, .1, -4 * s, .0, .034, G)
tour = [dict(yaw=y) for y in (-90, -67, -45, -22, 0)]
POSES['chevalier'] = [pose(chevalier, **k) for k in (*tour,
    dict(yaw=-85, av=7, cou=(-3, 0, 0), vent=.4), dict(yaw=-85, av=-3, cou=(4, 0, 0), vent=-.3),   # 5, 6 : il marche, raide
    dict(yaw=-24, av=-14, cou=(-4, 0, 0), e=1.05, yeux='force'),   # 7 : il lève son épée, ça coince
    dict(yaw=-24, av=26, cou=(4, 0, 0), e=.93, yeux='bas', vent=.8),   # 8 : il la plante
    dict(yaw=-16, av=6, cou=(16, 0, 0), vis=0),   # 9 : la visière lui tombe dessus
    dict(yaw=-16, cote=-8, cou=(4, -10, -26), vis=0, vent=-.8), dict(yaw=-16, cote=8, cou=(4, 10, 26), vis=0, vent=.8),   # 10, 11 : il secoue la tête
    dict(yaw=-16, av=-6, cou=(-10, 0, 0), vis=.45, yeux='force'),   # 12 : il la remonte, elle grince
    dict(yaw=-60, av=6, cou=(0, 0, 0), yeux='cote'),   # 13 : il surveille
    dict(yaw=-10, av=4, cou=(12, 0, 0), yeux='clos'))]   # 14 : il hoche la tête
def epee_rouille():
    n = len(O); ext([(-.09, 1.0), (.09, 1.0), (.09, .72), (.066, .69), (.09, .65), (.09, .36), (.06, .345), (.086, .3), (.08, .14), (0, 0), (-.08, .14), (-.09, .5), (-.062, .53), (-.09, .57)], .04, (0, 0, .35), fer('#b9c2d4', .62, 4), .01); A.box((.44, .09, .075), (0, 0, 1.38), m('#c79a5c'), .03); A.cyl(.045, .26, (0, 0, 1.53), m('#5a2f1a'), bev=.01); sph(.075, (0, 0, 1.69), m('#c79a5c')); repos(O[n:])
OBJETS['epee-rouille'] = epee_rouille
J = {'%s_%d' % (n, i): f for n, l in POSES.items() for i, f in enumerate(l)}; J.update(OBJETS)
T.JEUX['vie'].update({k: (f, None) for k, f in J.items()})
if __name__ == '__main__':
    import sys; w, h, sp = map(int, sys.argv[1:4])
    for s in sys.argv[4:] or J: V.rendre(s, w, h, sp)
