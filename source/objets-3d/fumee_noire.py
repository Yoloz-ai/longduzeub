# Le loup noir de sa carte : c'est d'abord le loup-garou normal. Une fumée noire monte du sol et l'avale ; ses yeux orange clignent et se rouvrent rouges ; la fumée s'ouvre sur le loup noir, crocs dehors. Il souffle sa fumée, elle le cache, et le loup normal revient : la fin rejoint le début (8,4 secondes).
#   STYLE=laque python fumee_noire.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/loup-fumee/0000.png, … sans fond. Ensuite : chaudron_carte.py … loup-fumee
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, betes as B
from studio import *
from lanterne import lisse, cle
from mathutils import Matrix
w, h, sp, NB, DEB, PAS = map(int, sys.argv[1:7]); X = {}; SORTIE = os.environ.get('SORTIE', A.W + 'out/')
N_VOILES = 64; DUREE = 8.4
def fumee(c, c2):   # un voile rond et flou, face à nous : plein au milieu, mangé par un bruit au bord, plus clair en haut ; l'objet donne sa force (couleur, alpha)
    m = bpy.data.materials.new('fumee'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); n = N.new
    def calc(op, x, y): q = n('ShaderNodeMath'); q.operation = op; [L.new(v, q.inputs[k]) if hasattr(v, 'links') else setattr(q.inputs[k], 'default_value', v) for k, v in enumerate((x, y))]; return q.outputs[0]
    def plage(x, a, b, e=0, f=1): q = n('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; L.new(x, q.inputs[0]); [setattr(q.inputs[k + 1], 'default_value', v) for k, v in enumerate((a, b, e, f))]; return q.outputs[0]
    co = n('ShaderNodeTexCoord').outputs['Object']; info = n('ShaderNodeObjectInfo'); ad = n('ShaderNodeVectorMath'); L.new(co, ad.inputs[0]); L.new(info.outputs['Random'], ad.inputs[1]); br = n('ShaderNodeTexNoise'); br.inputs['Scale'].default_value = 1.7; br.inputs['Detail'].default_value = 4; L.new(ad.outputs[0], br.inputs['Vector'])
    lg = n('ShaderNodeVectorMath'); lg.operation = 'LENGTH'; L.new(co, lg.inputs[0]); dist = calc('ADD', lg.outputs['Value'], calc('MULTIPLY', calc('SUBTRACT', br.outputs[0], .5), .9)); force = calc('MULTIPLY', calc('MULTIPLY', plage(dist, .95, .2), plage(lg.outputs['Value'], 1, .8)), info.outputs['Alpha'])
    sp_ = n('ShaderNodeSeparateXYZ'); L.new(co, sp_.inputs[0]); haut = calc('ADD', sp_.outputs[2], calc('MULTIPLY', calc('SUBTRACT', br.outputs[0], .5), 2.2)); mx = n('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(plage(haut, -.6, .9), mx.inputs[0]); mx.inputs[6].default_value = lin(c); mx.inputs[7].default_value = lin(c2)
    e = n('ShaderNodeEmission'); L.new(mx.outputs[2], e.inputs[0]); x = n('ShaderNodeMixShader'); L.new(force, x.inputs[0]); L.new(n('ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], n('ShaderNodeOutputMaterial').inputs[0]); return m

def loup(corps, c, clair, yeux, **k):   # un pion loup : la tête et la queue tournent à part
    d = len(O); P.corps(corps); 
    if k.pop('collier', 0): P.col('#a3202a', 1.14, .27, .09)
    n = len(O); B.tete(c, clair, yeux, pos=(0, 0, .36), **k); tete = A.group((0, 0, 0), (0, 0, 1.2), 1, O[n:])
    n = len(O); B.queue(c, clair); queue = A.group((0, 0, 0), (.3, .14, .08), 1, O[n:])
    for o in O[n:-1]:
        if o.parent == queue: o.location = o.location - Vector((.3, .14, .08))
    n = O[d:]; tout = A.group(items=[o for o in n if o.parent is None]); return dict(tete=tete, queue=queue, tout=tout, objets=n)

def monte():
    lueurs = []; lueur0 = B.lueur
    def lueur(c, f=.9): m = lueur0(c, f); lueurs.append((m, f)); return m
    def balafre():
        for q in ([(.11, -.27, .63), (.15, -.325, .55)], [(.225, -.42, .385), (.25, -.435, .31)]): tube(q, .014, lueur('#ff2a1a', .8))
    X['normal'] = loup('#4a5a92', '#5b6da6', '#cfd6ea', '#ff8a00')
    B.lueur = lueur; X['noir'] = loup('#1a1b24', '#20222e', '#4a4d5e', '#ff1a10', dedans='#5a1a20', mechant=1.4, gueule=True, plus=balafre, collier=1); B.lueur = lueur0; X['lueurs'] = lueurs
    for nom, c in (('orange', '#ff8a00'), ('rouge', '#ff1208')):   # les yeux seuls, devant la fumée
        n = len(O); f = B.lueur(c, .95)
        for s in (1, -1): ext(B.amande(.155, .042, .068, s * R(24)), .05, (s * .22, 0, 0), f, .01, (R(90), 0, 0))
        X[nom] = A.group((0, 0, 0), (0, -1.75, 1.78), 1, O[n:])
    X['voiles'] = []
    for k in range(N_VOILES): sph(.3, (0, 0, 0), A.mat('#1d1628')); X['voiles'].append(O[-1])
    poser(0)

def enfumer():   # après T.rendre, qui adoucit les arêtes de toutes les matières
    tons = [fumee(*c) for c in (('#09090a', '#4a494f'), ('#0d0d0f', '#5c5b62'), ('#060607', '#35343a'))]
    for k, b in enumerate(X['voiles']):
        me = bpy.data.meshes.new('voile'); me.from_pydata([(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [], [(0, 1, 2, 3)]); me.materials.append(tons[k % 3]); b.modifiers.clear(); b.data = me; b.visible_shadow = b.visible_glossy = b.visible_diffuse = False


def poser(T_):
    t = T_ * DUREE; a = 2 * pi * T_; noir = 2.9 < t < 7.55
    peur = cle(t, [(.9, 0), (1.25, 1), (2.6, 1), (2.9, 0)]); croc = cle(t, [(4.15, 0), (4.5, 1), (5.15, 1), (5.55, 0)])
    gonfle = cle(t, [(5.6, 0), (6.15, 1), (6.3, 1), (6.5, 0)]); crache = cle(t, [(6.3, 0), (6.5, 1), (7.1, 1), (7.5, 0)])
    tr = croc * sin(t * 44) * .5 + peur * sin(t * 38) * .45; s = 1 + .012 * sin(4 * a)
    for nom in ('normal', 'noir'):
        l = X[nom]
        for o in l['objets']: o.hide_render = (nom == 'noir') != noir
        l['tout'].scale = (s + .07 * gonfle + .03 * peur, s + .07 * gonfle + .03 * peur, 2 - s + .05 * gonfle - .05 * crache - .05 * peur); l['tout'].rotation_euler = (R(-5) * gonfle + R(6) * crache + R(7) * croc, R(1.2) * tr, R(3) * sin(a)); l['tout'].location = (0, -.12 * croc, 0)
        l['tete'].rotation_euler = (R(-17) * gonfle + R(9) * crache + R(8) * croc + R(12) * peur, R(3) * sin(a), R(13) * crache + R(18) * croc + R(5) * sin(a) + R(26) * peur * sin((t - .9) * 4.2)); q = 1 + .06 * croc; l['tete'].scale = (q, q, q); l['queue'].rotation_euler = (0, R(9) * sin(5 * a), 0)
    for m, f in X['lueurs']: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = f * (1 + 1.4 * croc + .2 * sin(2 * a))
    # les yeux seuls : orange, ils clignent, se ferment, et se rouvrent rouges
    x = cle(t, [(2.6, -.05), (2.9, .05), (3.3, .05), (3.6, 0)])
    for nom, o in (('orange', cle(t, [(2.42, 0), (2.55, 1), (2.68, 1), (2.75, .06), (2.82, 1), (2.98, 1), (3.08, 0)])), ('rouge', cle(t, [(3.2, 0), (3.36, 1.25), (3.5, 1), (3.95, 1), (4.1, 0)]))):
        X[nom].location = (x, -1.75, 1.78); X[nom].scale = (max(.001, min(1, o * 3)), 1, max(.001, o))
    # deux fumées : la première monte du sol, la seconde sort de son museau
    l = X['noir']; museau = l['tout'].matrix_basis @ l['tete'].matrix_basis @ Matrix.Translation((0, 0, .36)) @ Matrix.Rotation(R(-20), 4, 'Z') @ Vector((0, -.86, .16))
    sol = t < 5; deb, etale, fin = (.85, 1.2, 3.85) if sol else (6.32, .75, 7.6)
    for k, b in enumerate(X['voiles']):
        r1 = (k * .618) % 1; r2 = (k * .377) % 1; g = 2 * pi * r1 + .4 * (t - deb); z = .3 + 1.85 * ((k + .5) / N_VOILES)
        d = deb + etale * ((k / N_VOILES) if sol else (k * 7 % 64) / 64); u = lisse((t - d) / .7); v = lisse((t - fin - .25 * r2) / .75); R_ = (.26 + .32 * sin(pi * min(1, z / 2.4))) * (1 + .6 * v)
        x, y = R_ * cos(g), -1.12 - .4 * r2 - .002 * k; c = (1.0 * cos(g), -1.1, .02) if sol else museau
        b.location = (c[0] + (x - c[0]) * u, c[1] + (y - c[1]) * u, c[2] + (z + .35 * v - c[2]) * u); q = max(.001, (.14 + .38 * u + .1 * r2 * u) * (1 + .35 * v) * (1 + .04 * sin(t * 5 + k)) * lisse((t - d) / .16))
        b.scale = (q, q, q); b.rotation_euler = (0, .5 * (t - deb) * (1 if k % 2 else -1) + k, 0); b.color = (1, 1, 1, (1 - v) * min(1, .45 + u) * (1 if t > d else 0))

if __name__ == '__main__':
    os.makedirs(SORTIE + 'loup-fumee', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['loup-fumee'] = (monte, P.L)
    T.rendre('loup-garou', 'loup-fumee', w // 8 * 2, h // 8 * 2, 1, monte)
    enfumer(); S = bpy.context.scene; S.cycles.transparent_max_bounces = 48; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in range(DEB, NB, PAS):
        f = SORTIE + 'loup-fumee/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / NB); S.render.filepath = f; r0(write_still=True)