# La boule de cristal de la voyante lévite et brille, dans sa carte. La fin rejoint le début.
#   STYLE=laque python boule.py LARGEUR HAUTEUR PASSES NB_IMAGES DEBUT PAS   -> out/boule/0000.png, … sans fond. Ensuite : chaudron_carte.py … voyante-boule
import os, sys
os.environ['SANS_FOND'] = '1'
import bpy
import studio as A, personnages as P, styles as T, coiffes; coiffes.installer()
from studio import *
from mathutils import Vector
w, h, sp, N, DEB, PAS = map(int, sys.argv[1:7]); X = {}; HAUT = .93


def monte():
    P.voyante(); X['boule'] = O[-1]; O[-2].location.y -= .14; X['corps'] = A.group(items=O[:-2])   # le pied de la boule est posé devant le socle, sans rentrer dedans
    # le cristal : une brume violette et bleue qui tourne à l'intérieur, sous un vernis de verre
    m = T.base_mat('#5a2bd0', .06, 0, 1, 1.); t, b = T.noeuds(m); X['b'] = b
    co = t.nodes.new('ShaderNodeTexCoord'); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.4; no.inputs['Detail'].default_value = 3; no.inputs['Distortion'].default_value = 2.2; t.links.new(co.outputs['Object'], no.inputs['Vector'])
    r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .34; e[0].color = lin('#2a0890'); e[1].position = .7; e[1].color = lin('#ff9cf6')
    for p, c in ((.46, '#5f14f0'), (.57, '#b02cff')): q = e.new(p); q.color = lin(c)
    t.links.new(no.outputs[0], r.inputs[0])
    for n in ('Base Color', 'Emission Color'): t.links.new(r.outputs[0], b.inputs[n])
    X['boule'].data.materials.clear(); X['boule'].data.materials.append(m)
    leger = [T.base_mat(c, .05, 0, 1, 2.2) for c in ('#9a4dff', '#4fa8ff', '#ff5fe0')]
    X['etoiles'] = [(A.sph(.016 + .012 * (k * 3 % 4) / 3, (0, 0, 0), leger[k % 3]), k) for k in range(12)]
    q = bpy.data.lights.new('lueur', 'POINT'); q.color = lin('#a65bff')[:3]; q.shadow_soft_size = .3; o = bpy.data.objects.new('lueur', q); bpy.context.collection.objects.link(o); X['lueur'] = o
    poser(0)


def poser(T_):
    a = 2 * pi * T_; z = HAUT + .055 * sin(2 * a); bat = .5 + .5 * sin(2 * a - .9)
    X['corps'].rotation_euler = (R(1.6) * sin(2 * a), R(1.8) * sin(a), R(4) * sin(a + .6))
    b = X['boule']; b.location = (.02 * sin(a), -.84, z); b.rotation_euler = (R(12), 0, a); X['b'].inputs['Emission Strength'].default_value = .3 + .75 * bat
    X['lueur'].location = (0, -1.0, z - .42); X['lueur'].data.energy = 14 + 22 * bat
    for o, k in X['etoiles']:
        v = 1 + k % 2; g = v * a + k * 2.399; r = .42 + .1 * (k * 5 % 7) / 7; o.location = (r * cos(g), -.84 + r * sin(g) * .8, z + .34 * sin(k * 1.7) + .05 * sin(2 * a + k)); o.scale = (.65 + .35 * sin(3 * a + k * 2),) * 3


if __name__ == '__main__':
    SORTIE = os.environ.get('SORTIE', A.W + 'out/'); os.makedirs(SORTIE + 'boule', exist_ok=True); r0 = bpy.ops.render.render; T.JEUX['loup-garou']['boule'] = (monte, P.V)
    T.rendre('loup-garou', 'boule', w // 8 * 2, h // 8 * 2, 1, monte)
    S = bpy.context.scene; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = sp; S.render.use_persistent_data = True
    for i in (map(int, os.environ['SEULES'].split(',')) if os.environ.get('SEULES') else range(DEB, N, PAS)):
        f = SORTIE + 'boule/%04d.png' % i
        if os.path.exists(f): continue
        poser(i / N); S.render.filepath = f; r0(write_still=True)