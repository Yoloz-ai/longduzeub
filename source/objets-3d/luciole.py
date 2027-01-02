# Le louveteau de sa carte : une luciole vole autour de lui, il la suit du regard, essaie de la happer, elle se pose sur son museau, il n'ose plus bouger, elle repart. La fin rejoint le début (7 secondes).
#   STYLE=laque python luciole.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/louveteau-luciole/0000.png, … sans fond. Ensuite : chaudron_carte.py … louveteau-luciole
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, betes as B
from studio import *
from lanterne import lisse, cle
w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); X = {}; SORTIE = os.environ.get('SORTIE', A.W + 'out/'); DUREE = 7
# son vol : temps, x, y, z ; entre 3.75 et 5.35 elle est sur le museau
VOL = [(0, .62, -.85, 1.72), (.6, .5, -1.0, 1.35), (1.2, .0, -1.15, 1.2), (1.75, -.5, -1.05, 1.38), (2.15, -.52, -1.0, 1.5), (2.45, -.5, -.95, 1.98), (2.9, -.1, -.85, 2.16), (3.35, .02, -1.0, 1.95), (3.75, -.25, -.95, 1.6), (5.35, -.25, -.95, 1.6), (5.7, -.55, -1.0, 1.85), (6.2, -.35, -.9, 2.14), (6.65, .3, -.8, 2.05)]
def vol(t):   # une courbe fermée qui passe par tous les points
    t %= DUREE; n = len(VOL); i = max(k for k in range(n) if VOL[k][0] <= t); K = [VOL[(i + d) % n] for d in (-1, 0, 1, 2)]
    tt = [K[0][0] - (DUREE if i == 0 else 0), K[1][0], K[2][0] + (DUREE if i + 1 >= n else 0), K[3][0] + (DUREE if i + 2 >= n else 0)]; p = [Vector(k[1:]) for k in K]
    d = tt[2] - tt[1]; u = (t - tt[1]) / d; m1 = (p[2] - p[0]) / (tt[2] - tt[0]) * d; m2 = (p[3] - p[1]) / (tt[3] - tt[1]) * d
    return p[1] * (2 * u ** 3 - 3 * u * u + 1) + m1 * (u ** 3 - 2 * u * u + u) + p[2] * (3 * u * u - 2 * u ** 3) + m2 * (u ** 3 - u * u)
def halo(c):   # une lueur ronde et douce
    m = bpy.data.materials.new('halo'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); n = N.new
    lg = n('ShaderNodeVectorMath'); lg.operation = 'LENGTH'; L.new(n('ShaderNodeTexCoord').outputs['Object'], lg.inputs[0]); r = n('ShaderNodeMapRange'); L.new(lg.outputs['Value'], r.inputs[0])
    for k, v in enumerate((1, .05, 0, 1)): r.inputs[k + 1].default_value = v
    q = n('ShaderNodeMath'); q.operation = 'POWER'; L.new(r.outputs[0], q.inputs[0]); q.inputs[1].default_value = 2; f = n('ShaderNodeMath'); f.operation = 'MULTIPLY'; L.new(q.outputs[0], f.inputs[0]); f.inputs[1].default_value = .95
    e = n('ShaderNodeEmission'); e.inputs[0].default_value = lin(c); e.inputs[1].default_value = 1; x = n('ShaderNodeMixShader'); L.new(f.outputs[0], x.inputs[0]); L.new(n('ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], n('ShaderNodeOutputMaterial').inputs[0]); return m

def monte():
    X['yeux'] = []; X['oreilles'] = []; g0, o0 = B.group, B.oeil
    def group(rot=(0, 0, 0), loc=(0, 0, 0), s=1, items=None):
        e = g0(rot, loc, s, items)
        if abs(loc[2] - .42) < 1e-6: X['oreilles'].append(e)
        return e
    def oeil(*a): n = len(O); o0(*a); X['yeux'] += O[n:]
    def gueule(): sph(.14, (0, -.49, .19), A.mat('#3a0d16', .5), (.9, 1.2, .5)); X['fond'] = O[-1]; sph(.15, (0, -.52, .16), A.mat('#f0f2fa', .55), (.8, 1.15, .3)); X['machoire'] = O[-1]
    B.group, B.oeil = group, oeil
    P.corps('#8a96be', 0, 0, .78); corps = O[:]
    X['capuche'] = B.tete('#97a3c8', '#f0f2fa', '#3fb4ff', dedans='#f08aa4', crocs=0, k=.92, pos=(0, 0, .3), gros=1.7, mechant=-.3, plus=gueule); X['tete'] = A.group((0, 0, 0), (0, 0, .94), 1, [X['capuche']]); X['tout'] = A.group(items=corps + [X['tete']])
    B.group, B.oeil = g0, o0
    n = len(O); sph(.034, (0, 0, 0), B.lueur('#ffc21a', 1.25)); sph(.026, (0, .01, .045), A.mat('#3a2a1c', .4)); X['ailes'] = []
    for s in (1, -1): sph(.034, (s * .036, .012, .045), A.mat('#f3dca0', .3, 0, .4), (1.2, .25, .5)); X['ailes'].append(O[-1])
    X['luciole'] = A.group(items=O[n:]); sph(.3, (0, 0, 0), A.mat('#ffe27a')); X['halo'] = O[-1]; X['tailles'] = [tuple(o.scale) for o in X['yeux']]; poser(0)

def eclairer():   # après T.rendre, qui adoucit les arêtes de toutes les matières
    me = bpy.data.meshes.new('halo'); me.from_pydata([(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [], [(0, 1, 2, 3)]); me.materials.append(halo('#ffb52e')); b = X['halo']; b.modifiers.clear(); b.data = me; b.visible_shadow = b.visible_glossy = b.visible_diffuse = False
    d = bpy.data.lights.new('luciole', 'POINT'); d.color = (1, .8, .35); d.shadow_soft_size = .06; X['lampe'] = bpy.data.objects.new('luciole', d); bpy.context.collection.objects.link(X['lampe'])

def poser(T_):
    t = T_ * DUREE; a = 2 * pi * T_; pose = cle(t, [(3.45, 0), (3.85, 1), (5.2, 1), (5.45, 0)])
    # il la suit des yeux, avec un petit retard
    q = (vol(t - .1) + vol(t - .2)) / 2; calme = 1 - .8 * pose; lacet = max(-32, min(38, .75 * (math.degrees(math.atan2(q.x, -q.y)) + 20))) * calme; tangage = max(-26, min(10, -.7 * math.degrees(math.atan2(q.z - 1.45, 1.0)))) * calme
    tapi = cle(t, [(1.65, 0), (2.02, 1), (2.1, 1), (2.22, 0)]); happe = cle(t, [(2.1, 0), (2.26, 1), (2.32, 1), (2.6, 0)]); gueule = cle(t, [(2.05, 0), (2.2, 1), (2.27, 1), (2.34, 0)])
    fige = cle(t, [(3.8, 0), (4.0, 1), (5.15, 1), (5.4, 0)]); content = cle(t, [(5.4, 0), (5.7, 1), (6.3, 1), (6.8, 0)]); s = 1 + .01 * sin(4 * a) * (1 - fige) - .02 * fige
    X['tout'].scale = (s + .05 * tapi - .03 * happe, s + .05 * tapi - .03 * happe, 2 - s - .07 * tapi + .06 * happe); X['tout'].location = (0, -.05 * happe, .05 * happe + .03 * abs(sin((t - 5.4) * 7)) * content); X['tout'].rotation_euler = (R(4) * tapi + R(3) * happe, R(2.5) * content * sin((t - 5.4) * 7), .25 * R(lacet))
    X['tete'].rotation_euler = (R(tangage) + R(9) * tapi - R(8) * happe + R(5) * fige, R(-.12 * lacet) + R(4) * sin(a) * (1 - fige), .8 * R(lacet))
    X['fond'].scale = (.9, 1.2, .3 + .45 * gueule); X['machoire'].location = (0, -.5, .175 - .07 * gueule); X['machoire'].rotation_euler = (R(12) * gueule, 0, 0)
    cligne = 1 - .95 * max(cle(t, [(.8, 0), (.87, 1), (.94, 0)]), cle(t, [(4.35, 0), (4.42, 1), (4.49, 0)]), cle(t, [(4.6, 0), (4.67, 1), (4.74, 0)]), cle(t, [(6.4, 0), (6.47, 1), (6.54, 0)]))
    v = cligne * (1 - .35 * tapi - .4 * happe + .28 * fige - .3 * content)
    for o, k in zip(X['yeux'], X['tailles']): o.scale = (k[0], k[1] * max(.05, v), k[2])
    for k, o in enumerate(X['oreilles']):
        c = 1 if k == 0 else -1; o.rotation_euler = (R(4) - R(12) * tapi, c * R(20 - 7 * fige + 14 * tapi) + (R(9) * cle(t, [(2.85, 0), (2.95, 1), (3.08, 0)]) if k else R(-8) * cle(t, [(4.9, 0), (4.98, 1), (5.1, 0)])), 0)
    # elle : son vol tremble un peu, ses ailes battent, sa lumière respire ; posée, elle suit le museau
    M = X['tout'].matrix_basis @ X['tete'].matrix_basis @ X['capuche'].matrix_basis; nez = M @ Vector((0, -.76, .44)); libre = vol(t) + Vector((.02 * sin(18 * a), 0, .025 * sin(23 * a))); p = libre.lerp(nez, pose)
    X['luciole'].location = p; f = .82 + .18 * sin(7 * a) + .15 * fige * sin(14 * a)
    for k, o in enumerate(X['ailes']): o.rotation_euler = (0, (1 if k else -1) * R(25 + 30 * sin(97 * a) * (1 - .85 * fige)), 0)
    X['halo'].location = p + Vector((0, -.06, 0)); X['halo'].scale = (.34 * f * (1 - .4 * pose),) * 3
    if 'lampe' in X: X['lampe'].location = p + Vector((0, -.1, .03)); X['lampe'].data.energy = 7 * f

if __name__ == '__main__':
    os.makedirs(SORTIE + 'louveteau-luciole', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['louveteau-luciole'] = (monte, P.L)
    T.rendre('loup-garou', 'louveteau-luciole', w // 8 * 2, h // 8 * 2, 1, monte)
    eclairer(); S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in range(DEB, NB, PAS):
        f = SORTIE + 'louveteau-luciole/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB); S.render.filepath = f; r0(write_still=True)
