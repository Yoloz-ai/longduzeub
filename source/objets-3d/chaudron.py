# La sorcière remue son chaudron, dans sa carte : deux tours de cuillère qui bouclent. Le tourbillon mêle ses deux potions : le vert domine, puis le rouge.
#   SANS_FOND=1 STYLE=laque python chaudron.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/chaudron/0000.png, … sans fond
#   Plusieurs calculs peuvent se partager les images : DEBUT 0 PAS 3, DEBUT 1 PAS 3, DEBUT 2 PAS 3. Ensuite : chaudron_carte.py.
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, coiffes; coiffes.installer()
from studio import *
from mathutils import Matrix
w, h, sp, N, DEB, PAS = map(int, sys.argv[1:7]); X = {}
C = Vector((0, -.91, .1)); K = .9; PENCHE = R(23)          # le chaudron, un peu penché vers nous pour voir la potion
SURF = .61                                       # hauteur de la potion


def monte():
    # la sorcière, sans ses fioles, dans un groupe qui se balance
    f0 = P.fiole; P.fiole = lambda *a, **k: None; P.sorciere(); P.fiole = f0; X['corps'] = A.group()
    n = len(O); P.fiole(-.79, '#35c46b'); P.fiole(.79, '#d1304a')
    # le chaudron
    n = len(O); fonte = T.base_mat('#2b2f3d', .3, .55, .8); dore = T.mat('#d9a55a', .2, 1)
    A.lathe([(.001, .05), (.2, .06), (.36, .13), (.46, .27), (.485, .4), (.45, .54), (.41, .6), (.42, .635), (.475, .66), (.49, .68), (.47, .7), (.42, .69), (.385, .64), (.38, .5), (.3, .3), (.001, .25)], (0, 0, 0), fonte, sub=2)
    A.tor(.482, .018, (0, 0, .69), dore); A.tor(.487, .014, (0, 0, .4), dore)
    for s in (1, -1): A.tor(.085, .02, (s * .53, 0, .47), dore, (R(90), 0, 0))
    for a in (90, 215, 325): A.cyl(.05, .16, (.27 * cos(R(a)), .27 * sin(R(a)), .06), fonte, bev=.02, r2=.035)
    # la potion : une surface en spirale qui tourne avec la cuillère
    V = [(0, 0, -.1)]; F = []; nr, na = 40, 160; bras = [0.]
    for j in range(1, nr + 1):
        r = .4 * j / nr
        for k in range(na): t = 2 * pi * k / na; s = sin(2 * t + 9 * (r + .02) ** .5 * 2.6); bras.append(s * min(1, r / .05)); V.append((r * cos(t), r * sin(t), .016 * s * min(1, r / .1) - .1 * math.exp(-(r / .13) ** 2) * 1.5 + .22 * r * r))
    F += [(0, 1 + k, 1 + (k + 1) % na) for k in range(na)]
    for j in range(nr - 1):
        for k in range(na): F.append((1 + j * na + k, 1 + (j + 1) * na + k, 1 + (j + 1) * na + (k + 1) % na, 1 + j * na + (k + 1) % na))
    me = bpy.data.meshes.new('potion'); me.from_pydata(V, [], F); o = bpy.data.objects.new('potion', me); bpy.context.collection.objects.link(o); o.location = (0, 0, SURF); me.materials.append(tourbillon()); q = me.attributes.new('bras', 'FLOAT', 'POINT'); [setattr(x, 'value', b) for x, b in zip(q.data, bras)]
    for p in me.polygons: p.use_smooth = True
    O.append(o); X['potion'] = o
    # bulles à la surface, et petites bulles qui s'envolent
    bulle = [T.base_mat(c, .05, 0, 1, .5) for c in ('#12b049', '#d8122f')]; X['bulles'] = []; X['volent'] = []
    for k in range(8): a = k * 2.399; r = .27 + .09 * ((k * 5 % 8) / 8); X['bulles'].append((A.sph(.035 + .03 * (k * 4 % 7) / 6, (r * cos(a), r * sin(a), SURF), bulle[k % 2]), k * .381 % 1, 1 + k % 2))
    X['chaudron'] = A.group((PENCHE, 0, 0), C, K, O[n:])
    leger = [T.base_mat(c, .05, 0, 1, .7) for c in ('#2fe86a', '#ff2443')]
    for k in range(11): X['volent'].append((A.sph(.022 + .018 * (k * 3 % 5) / 4, (0, 0, 0), leger[k % 2]), k * .618 % 1, k))
    # la cuillère en bois : manche long, cuilleron au bout. Son origine est le haut du manche.
    n = len(O); bois = T.bois('#a8662f')
    A.lathe([(.001, .02), (.03, .015), (.042, -.02), (.036, -.09), (.029, -.2), (.027, -.75), (.034, -.98), (.001, -1.0)], (0, 0, 0), bois, n=48, sub=2)
    A.sph(.1, (0, 0, -1.05), bois, (.95, .45, 1.35)); A.tor(.034, .011, (0, 0, -.11), dore); X['cuillere'] = A.group(items=O[n:])
    q = bpy.data.lights.new('lueur', 'POINT'); q.energy = 8; q.color = lin('#4dff86')[:3]; q.shadow_soft_size = .3; o = bpy.data.objects.new('lueur', q); bpy.context.collection.objects.link(o); o.location = C + Vector((0, -.02, .86)); X['lueur'] = q
    poser(0)


def tourbillon():                                # deux bras en spirale, un vert et un rouge ; X['part'] fait gagner l'un puis l'autre
    m = T.base_mat('#1fae4f', .16, 0, .7, .3); t, b = T.noeuds(m); at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'bras'; p = t.nodes.new('ShaderNodeMath'); p.inputs[1].default_value = 0; X['part'] = p.inputs[1]
    g = t.nodes.new('ShaderNodeMapRange'); g.interpolation_type = 'SMOOTHSTEP'; g.inputs['From Min'].default_value = -.28; g.inputs['From Max'].default_value = .28
    r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = lin('#04962f'); e[1].color = lin('#c4001c'); t.links.new(at.outputs['Fac'], p.inputs[0]); t.links.new(p.outputs[0], g.inputs[0]); t.links.new(g.outputs[0], r.inputs[0])
    for n in ('Base Color', 'Emission Color'): t.links.new(r.outputs[0], b.inputs[n])
    return m


def poser(T_):                                   # T_ de 0 à 1 : deux tours complets, la fin rejoint le début
    t = 2 * T_; a = 2 * pi * t; rouge = -cos(2 * pi * T_); X['part'].default_value = .85 * rouge; k = .5 + .5 * rouge; v_, r_ = lin('#4dff86'), lin('#ff3d5c'); X['lueur'].color = [v_[i] * (1 - k) + r_[i] * k for i in range(3)]; t %= 1; ca, sa = cos(a), sin(a)
    X['corps'].rotation_euler = (R(2.2) * -sa + R(2.5), R(3.2) * ca, R(5) * sin(a + .5)); X['corps'].location = (.02 * ca, 0, 0)
    haut = Vector((.33 + .07 * ca, -.6 + .05 * sa, 1.52)); bas = C + Matrix.Rotation(PENCHE, 3, 'X') @ Vector((.21 * ca, .21 * sa, SURF - .1)) * K; d = (haut - bas).normalized()
    e = X['cuillere']; e.location = bas + d * 1.12; e.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    X['potion'].rotation_euler = (0, 0, a)
    for o, p, v in X['bulles']: u = (t * v + p) % 1; k = min(1, u / .7) ** .6 if u < .86 else max(.001, 1 - (u - .86) / .05); o.scale = (k, k, k * .9)
    for o, p, k in X['volent']:
        u = (t + p) % 1; r = .1 + .16 * (k * 5 % 11) / 11; b = k * 2.1 + .5 * sin(2 * pi * u); z = min(1, u / .12) * (1 - max(0, (u - .75) / .25)); o.scale = (max(.001, z),) * 3
        o.location = C + Vector((r * cos(b) * (1 + u * .7), r * sin(b) * .8 - .1, SURF * K + .1 + u * .85))
    X['lueur'].energy = 8 + 1.8 * sin(2 * a) + 1.2 * sin(3 * a + 1)


if __name__ == '__main__':
    SORTIE = os.environ.get('SORTIE', A.W + 'out/'); os.makedirs(SORTIE + 'chaudron', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['chaudron'] = (monte, P.V)
    T.rendre('loup-garou', 'chaudron', w // 8 * 2, h // 8 * 2, 1, monte)         # monte la scène, les lumières et la caméra
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in (map(int, os.environ['SEULES'].split(',')) if os.environ.get('SEULES') else range(DEB, N, PAS)):
        f = SORTIE + 'chaudron/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / N); S.render.filepath = f; r0(write_still=True)
