# Les scènes d'accueil : au clic sur un jeu, son objet joue une petite action de jouet, puis se fige.
# python scenes.py JEU LARGEUR QUALITE [images]   -> out/scene-JEU/000.png…   puis scene.py pour en faire un film.
# La première image est la photo du jeu ; la dernière reste affichée. Voir aussi tank_tire.py.
import bpy, math, os, random, sys
from math import pi, sin, cos, exp, radians as R
from mathutils import Vector, Matrix, Euler
import studio, styles
from studio import cyl, sph, tor, box, ext, rnd, BR, ST, BK, IV
from tank_tire import mat, doux, rebond, vide, famille, montrer

FPS, BAS = 60, .63
P = {}
SCENES = {}
def scene(nom, duree, cle=None, lent=.13):   # cle : moment fort, suivi du ralenti ; None : temps normal
    def deco(k): SCENES[nom] = (k, duree, cle, lent); return k
    return deco
def temps(t, duree, cle, lent):
    s, pas, u = 0, 1 / 600, 0
    while u < t - 1e-9:
        v = 1 if cle is None or u < cle + .07 else lent + (1 - lent) * max(0, 1 - (u - cle - .07) / .32) ** 2
        if u > duree - .12: v *= max(0, (duree - .04 - u) / .08)
        s += v * pas; u += pas
    return s

# ---------- Outils ----------
def noeud(m): return m.node_tree.nodes["Principled BSDF"].inputs
def lueur(m, h, f): i = noeud(m); i["Emission Color"].default_value = studio.lin(h); i["Emission Strength"].default_value = f
def neufs(n): return studio.O[n:]
def sous(objets, e):    # attache sans bouger
    bpy.context.view_layer.update()
    for o in objets: w = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = w
def pivot(nom, loc, parent, objets):   # un axe, donné dans le repère du parent
    e = vide(nom, loc, parent); sous(objets, e); return e
def boules(k, h, f=.12):
    m = mat(h, .95); lueur(m, h, f); l = []
    for _ in range(k):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=4); o = bpy.context.object; o.data.materials.append(m)
        for p in o.data.polygons: p.use_smooth = True
        l.append(o); montrer(o, False)
    return l
def halo(h, taille, devant=3.2):    # disque de lumière tourné vers la caméra
    m = bpy.data.materials.new("halo"); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    co = n.new("ShaderNodeTexCoord"); lg = n.new("ShaderNodeVectorMath"); lg.operation = "LENGTH"; ra = n.new("ShaderNodeMapRange"); ra.inputs[1].default_value = 0; ra.inputs[2].default_value = 1; ra.inputs[3].default_value = 1; ra.inputs[4].default_value = 0
    pu = n.new("ShaderNodeMath"); pu.operation = "POWER"; pu.inputs[1].default_value = 2.6; fo = n.new("ShaderNodeMath"); fo.operation = "MULTIPLY"; fo.inputs[1].default_value = 0
    em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = studio.lin(h); tr = n.new("ShaderNodeBsdfTransparent"); ad = n.new("ShaderNodeAddShader"); so = n.new("ShaderNodeOutputMaterial")
    l.new(co.outputs["Object"], lg.inputs[0]); l.new(lg.outputs["Value"], ra.inputs[0]); l.new(ra.outputs[0], pu.inputs[0]); l.new(pu.outputs[0], fo.inputs[0]); l.new(fo.outputs[0], em.inputs[1]); l.new(em.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], so.inputs[0])
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1, fill_type="NGON"); o = bpy.context.object; o.data.materials.append(m); o.scale = (taille,) * 3; o.visible_shadow = False
    def regle(force, lieu, t=None):
        fo.inputs[1].default_value = force; montrer(o, force > .001); c = bpy.context.scene.camera.location; lieu = Vector(lieu); av = min(devant, (c - lieu).length * .8); q = 1 - av / (c - lieu).length
        o.location = lieu + (c - lieu).normalized() * av; o.scale = ((t or taille) * q,) * 3; o.rotation_euler = (c - lieu).to_track_quat("Z", "Y").to_euler()
    return regle
def lampe(h, taille=.2):
    li = bpy.data.lights.new("l", "POINT"); li.color = studio.lin(h)[:3]; li.shadow_soft_size = taille; li.energy = 0; o = bpy.data.objects.new("l", li); bpy.context.collection.objects.link(o)
    def regle(e, lieu): li.energy = e; o.location = lieu
    return regle
def rayons(k, h, f, long, fin, graine=1):   # étoile de lumière
    al = random.Random(graine); m = mat(h, .5); lueur(m, h, f); e = vide("rayons", (0, 0, 0))
    for i in range(k):
        L = long * al.uniform(.55, 1); a = 2 * pi * i / k + al.uniform(-.12, .12); d = Vector((cos(a), 0, sin(a)))
        cyl(fin, L, d * L / 2, m, d.to_track_quat("Z", "Y").to_euler(), 0, .001, 12); o = studio.O.pop(); o.parent = e; o.visible_shadow = False
    return e
def camera(p=(0, -9.4, 2.9), v=(0, 0, 1.35)):
    c = bpy.context.scene.camera; p, v = Vector(p), Vector(v); c.location = p; c.rotation_euler = (v - p).to_track_quat("-Z", "Y").to_euler()
def monde(e, v): bpy.context.view_layer.update(); return e.matrix_world @ Vector(v)
def melange(a, b, u): return Vector(a).lerp(Vector(b), u)

# ---------- Undercover : les lunettes glissent, deux yeux malicieux, un clin d'œil ----------
@scene("undercover", 2.5)
class Undercover:
    def monte(c):
        studio.undercover(c); O = list(studio.O); E = O[-1]; P["E"] = E; P["repos"] = E.rotation_euler.copy()
        P["lun"] = pivot("lunettes", (0, -.62, 1.12), E, O[2:7]); P["cha"] = pivot("chapeau", (0, .1, 1.7), E, O[:2])
        n = len(studio.O); om = mat("#0b0508", .85); P["om"] = om; noeud(om)["Alpha"].default_value = 0
        sph(1, (0, .06, 1.02), om, (.60, .60, .80)); sph(1, (0, .20, .02), om, (1.22, .62, .46)); cyl(.34, .5, (0, .1, .38), om, bev=.05)
        for s in (1, -1): ext(rnd([(0, 0), (s * .62, .30), (s * .78, -.02), (s * .16, -.52)][::s], .06), .12, (0, -.42, .34), om, .03, (pi / 2 - .25, 0, 0))
        for o in neufs(n): o.parent = E; montrer(o, False)
        P["corps"] = neufs(n); P["yeux"] = []
        bl = mat("#fff4d8", .5); lueur(bl, "#fff0cc", 1.5)
        for s in (1, -1):
            e = vide("oeil", (s * .235, -.585, 1.13), E); n = len(studio.O)
            forme = [(-.17, -.02), (-.13, .055), (.0, .075), (.12, .10), (.175, .09), (.13, -.05), (.0, -.105), (-.11, -.085)]
            ext(rnd([(s * x, y) for x, y in forme][::-s], .04), .03, (0, 0, 0), bl, .008); q = neufs(n)
            n = len(studio.O); cyl(.052, .03, (0, -.02, -.005), BK(), (pi / 2, 0, 0), .005); sph(.016, (.02, -.04, .02), bl); pu = neufs(n)
            for o in q + pu: o.parent = e; montrer(o, False)
            P["yeux"].append((e, q + pu, pu))
        cu = bpy.data.curves.new("clin", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .020; sp = cu.splines.new("POLY"); sp.points.add(14)
        for i, q in enumerate(sp.points): x = i / 7 - 1; q.co = (.17 * x, 0, .055 * (1 - x * x) - .02, 1); q.radius = 1.15 - .75 * x * x
        o = bpy.data.objects.new("clin", cu); bpy.context.collection.objects.link(o); cu.materials.append(bl); o.parent = P["yeux"][0][0]; P["trait"] = o; montrer(o, False)
    def pose(s, t):
        E = P["E"]; b = doux(s, .35, .95); E.rotation_euler = Euler(melange(P["repos"], (R(-2), R(3), R(-9)), doux(s, .15, 1.0)))
        P["lun"].location = Vector((0, -.62 - .07 * b, 1.12 - .37 * b - .03 * sin(pi * min(1, max(0, (s - .95) / .2))) )); P["lun"].rotation_euler.x = R(-10) * b
        P["cha"].location.z = 1.7 + .035 * doux(s, .3, .7); P["cha"].rotation_euler.x = R(5) * doux(s, .3, .8)
        a = doux(s, .20, .75)
        for o in P["corps"]: montrer(o, a > .01)
        noeud(P["om"])["Alpha"].default_value = a * .93
        oeil = doux(s, .55, .85); clin = doux(s, 1.62, 1.80); regard = .035 * doux(s, .95, 1.08) - .07 * doux(s, 1.22, 1.36) + .035 * doux(s, 1.5, 1.6)
        for i, (e, tous, pu) in enumerate(P["yeux"]):
            for o in tous: montrer(o, oeil > .02)
            ferme = clin if i == 0 else -.12 * clin; e.scale = (1 + .10 * max(0, ferme), 1, max(.02, oeil) * (1 - .89 * max(0, ferme) + max(0, -ferme))); e.rotation_euler.y = R(-13) * max(0, ferme)
            for o in pu: o.delta_location.x = regard; montrer(o, oeil > .02 and ferme < .55)
        ferme = clin > .72; P["trait"].scale.z = 1 / P["yeux"][0][0].scale.z; montrer(P["trait"], ferme)
        if ferme: [montrer(o, False) for o in P["yeux"][0][1]]
        camera(melange((0, -9.4, 2.9), (0, -8.6, 2.65), doux(t, .3, 2.4)), melange((0, 0, 1.35), (0, 0, 1.36), doux(t, .3, 2.4)))

# ---------- Chasse photo : clic, flash ----------
@scene("chasse-photo", 1.9, .75, .10)
class Photo:
    def monte(c):
        studio.photo(c); O = list(studio.O); E = O[-1]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy())
        P["bouton"] = pivot("bouton", (0, 0, 0), E, [O[8]]); P["obj"] = pivot("objectif", (0, 0, 0), E, O[5:8]); P["vitre"] = O[3].data.materials[0]
        P["halo"] = halo("#fff6e2", 3.4); P["halo2"] = halo("#ffffff", 1.1, 2.6); P["lampe"] = lampe("#fff2dc", .3); P["ray"] = rayons(14, "#fff8e8", 9, 1.7, .035, 3)
    def pose(s, t):
        f = s - .75; k = exp(-f / .22) if f >= 0 else 0; E = P["E"]; pr = doux(s, .55, .74); ap = max(0, f)
        E.rotation_euler = Euler((P["rot"].x - R(5) * pr + R(9) * exp(-ap / .12) * sin(ap * 26) * (f > 0), P["rot"].y, melange((P["rot"].z, 0, 0), (R(-14), 0, 0), doux(s, .1, .6)).x)); E.location = P["loc"] + Vector((0, 0, -.03 * pr + .06 * sin(min(1, ap / .25) * pi)))
        P["bouton"].location.z = -.075 * doux(s, .62, .74) * (1 - doux(s, .95, 1.1)); P["obj"].location.y = -.14 * doux(s, .15, .5)
        noeud(P["vitre"])["Emission Strength"].default_value = 1.2 + 60 * k; l = monde(E, (0, -.42, .76))
        P["halo"](.6 * k, l, 2.2 + 2.6 * (1 - exp(-ap / .05))); P["halo2"](5 * k, l, .75 + .5 * k); P["lampe"](900 * k, l + Vector((0, -.35, 0)))
        r = P["ray"]; r.location = l + Vector((0, -.06, 0)); r.scale = (max(.001, (.35 + .9 * (1 - exp(-ap / .04))) * k ** .5),) * 3; r.rotation_euler.y = .25 * ap
        for o in famille(r): montrer(o, f >= 0)

# ---------- Braquage : le coffre s'entrouvre sur l'or ----------
@scene("braquage", 2.6, 1.45, .10)
class Braquage:
    def monte(c):
        studio.braquage(c); O = list(studio.O); E = O[-1]; P["E"] = E; al = random.Random(5)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -.30, 1.16)); vide_ = bpy.context.object; vide_.scale = (1.46, 1.30, 1.46); vide_.parent = E; vide_.hide_render = True; vide_.display_type = "WIRE"; vide_.data.materials.append(mat('#0a1830', .6))
        for o in (O[0], O[2]): m = o.modifiers.new("trou", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = vide_; m.solver = "EXACT"; m.material_mode = "TRANSFER"
        P["porte"] = pivot("porte", (-.84, -.78, 0), E, [O[1]] + O[5:12]); P["roue"] = pivot("roue", (.94, -.32, 1.16), P["porte"], O[7:12])
        n = len(studio.O); go = mat("#f2b632", .22, 1); lueur(go, "#e89a18", .06); go2 = mat("#ffcf5a", .18, 1); P["pieces"] = []
        def piece(l, r, m=go): cyl(.135, .034, l, m, r, .010, v=40); return studio.O[-1]
        for i in range(210):
            x, y = al.uniform(-.62, .62), al.uniform(-.72, .22); h = .44 + .62 * exp(-((x + .02) / .52) ** 2) * (.45 + .55 * (y + .72) / .94); z = h - al.uniform(0, .10); piece((x, y, z), (al.gauss(0, .38), al.gauss(0, .38), al.uniform(0, 3)), al.choice((go, go, go2)))
        sph(1, (0, -.1, .30), go, (.68, .60, .48))
        for x, k in ((-.52, 9), (-.23, 6), (.50, 11), (.24, 7)):
            for j in range(k): piece((x + al.uniform(-.012, .012), -.68, .47 + j * .036), (0, 0, 0), go2)
        for o in neufs(n): o.parent = E
        n = len(studio.O)
        for i in range(9): o = piece((0, 0, 0), (0, 0, 0), go2 if i % 2 else go); o.parent = E; P["pieces"].append((o, .86 + i * .055, al.uniform(-.05, .60), al.uniform(.5, 1.25), al.uniform(.1, .9), al.uniform(-9, 9), al.uniform(-9, 9))); montrer(o, False)
        P["lampe"] = lampe("#ffb545", .35); P["halo"] = halo("#ffb53a", 1.4)
    def pose(s, t):
        camera(melange((0, -9.4, 2.9), (.10, -8.9, 2.95), doux(t, .4, 2.3)))
        E = P["E"]; tour = doux(s, .10, .62); P["roue"].rotation_euler.y = -R(300) * tour
        ouvre = doux(s, .66, 1.5); a = R(50) * ouvre; P["porte"].rotation_euler.z = -a
        l = monde(E, (.05, -.35, 1.45)); P["lampe"](95 * ouvre, l); P["halo"](.55 * ouvre, monde(E, (.15, -.95, 1.1)), 1.5)
        for o, dep, x, vy, vz, r1, r2 in P["pieces"]:
            u = s - dep - .22; montrer(o, u > 0)
            if u > 0: z = max(.05, .78 + vz * u * 1.3 - 4.6 * u * u); o.location = Vector((x, -.76 - vy * u * 1.15, z)); o.rotation_euler = Euler((r1 * u, r2 * u, u * 3)) if z > .051 else Euler((.15, .1, 1))

# ---------- Loup-garou : la gueule s'ouvre ----------
@scene("loup-garou", 2.2, 1.0, .12)
class Loup:   # la tête sculptée (loup.json) : la mâchoire est découpée dedans et tourne autour de sa charnière
    AXE, BOUT, PENTE = Vector((0, -.50, -.30)), -.17, -.074      # charnière ; hauteur des lèvres au bout du museau, puis leur pente
    def levre(y): return Loup.BOUT + Loup.PENTE * (y + 1.45)
    def morceau(o, coupe, op, nom, parent):     # garde (INTERSECT) ou enlève (DIFFERENCE) la mâchoire
        q = o.copy(); q.data = o.data.copy(); q.modifiers.clear(); bpy.context.collection.objects.link(q); m = q.modifiers.new("coupe", "BOOLEAN"); m.operation = op; m.object = coupe; m.solver = "EXACT"; m.material_mode = "TRANSFER"
        bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(q); me.name = nom      # un nom en « w » : styles.py y pose les filets d'or
        r = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(r); r.parent = parent; return r
    def monte(c):
        from mathutils.bvhtree import BVHTree
        studio.loup(c); O = list(studio.O); E, w = O[-2], O[0]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy()); rouge = mat("#8f1a30", .6); lueur(rouge, "#8f1a30", .25); T = BVHTree.FromPolygons([v.co for v in w.data.vertices], [p.vertices for p in w.data.polygons])
        A = Loup.AXE; av = -2.2; v = [(x, y, z) for x in (-1.5, 1.5) for y, z in ((av, Loup.levre(av)), (A.y, Loup.levre(A.y)), (A.y, -1.0), (av, -1.0))]
        me = bpy.data.meshes.new("coupe"); me.from_pydata(v, [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]); me.materials.append(rouge); coupe = bpy.data.objects.new("coupe", me); bpy.context.collection.objects.link(coupe); coupe.parent = E
        import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
        P["vieux"], P["neuf"] = vide("vieux", (0, 0, 0), E), vide("neuf", (0, 0, 0), E); J = P["J"] = vide("machoire", A, P["neuf"]); d = -A     # J : tout ce qui est dedans se donne par rapport à la charnière
        Loup.morceau(w, coupe, "DIFFERENCE", "w-tete", P["neuf"]); q = Loup.morceau(w, coupe, "INTERSECT", "w-machoire", J); q.location = d
        bpy.data.objects.remove(coupe); w.parent = P["vieux"]
        sph(1, (0, A.y + .03, -.31), rouge, (.33, .10, .12)); studio.O[-1].parent = P["neuf"]; P["gorge"] = studio.O[-1]
        # les dents suivent le bord des lèvres
        ivoire = mat("#fbf3df", .28, 0, .5); P["dents"] = []
        def bord(y, z):
            h = T.ray_cast(Vector((2, y, z)), Vector((-1, 0, 0)))[0]; return h.x if h else 0
        for bas, l in ((0, ((-1.36, .30, .050), (-1.20, .13, .032), (-1.07, .17, .036), (-.94, .14, .033), (-.81, .12, .030), (-.69, .10, .028))), (1, ((-1.27, .25, .046), (-1.13, .12, .030), (-1.00, .15, .033), (-.87, .12, .030), (-.74, .10, .028)))):
            for y, h, r in l:
                z = Loup.levre(y); x = bord(y, z + (-.015 if bas else .015)) - r - .012
                for s in (1, -1): cyl(r, h, (0, 0, 0), ivoire, (0, 0, 0), 0, .003, 20); q = studio.O[-1]; q.parent = J if bas else P["neuf"]; P["dents"].append((q, Vector((s * max(x, .03), y, z)) + (d if bas else Vector()), Vector((-s * .06, -.05, 1 if bas else -1)).normalized(), h))
        sph(1, (0, 0, 0), mat("#d6455e", .35, 0, .5), (.13, .36, .045)); q = P["langue"] = studio.O[-1]; q.parent = J; q.location = Vector((0, -.88, Loup.levre(-.88) + .012)) + d
        # les yeux : la même fente posée sous l'arcade, avec une pupille de fauve
        P["em"] = O[1].data.materials[0]; P["yeux"] = []
        for o in O[1:3]:
            pts = [v.co.copy() for v in o.data.vertices]; c0 = sum(pts, Vector()) / len(pts); n = o.data.polygons[0].normal.copy(); n = n if n.y < 0 else -n
            e = vide("oeil", c0, E); o.parent = e; o.location = -c0; lat = (max(pts, key=lambda p: p.x) - min(pts, key=lambda p: p.x)).normalized(); ht = n.cross(lat).normalized()
            k = vide("pupille", n * .022, e); k.rotation_euler = Matrix((lat, -n, ht)).transposed().to_euler(); sph(1, (0, 0, 0), BK(), (.017, .012, .062)); studio.O[-1].parent = k; P["yeux"].append((e, k, n))
        P["halo"] = [halo("#ff8a1e", .5), halo("#ff8a1e", .5)]; P["lampe"] = lampe("#ff9a3a", .3)
    def pose(s, t):
        E = P["E"]; f = s - 1.0; pre = doux(s, .2, .78); mord = doux(s, .80, 1.04); a = R(5) * doux(s, .45, .7) + R(33) * mord; neuf = s > .42
        camera(melange((0, -9.4, 2.9), (0, -9.0, 1.9), mord), melange((0, 0, 1.35), (0, 0, 1.24), mord))
        for o in famille(P["vieux"]): montrer(o, not neuf)
        for o in famille(P["neuf"]): montrer(o, neuf)
        P["J"].rotation_euler.x = a
        E.rotation_euler = Euler((P["rot"].x - R(9) * pre * (1 - mord) - R(7) * mord + R(1.6) * sin(s * 70) * mord * exp(-max(0, f) * 4), 0, P["rot"].z - R(12) * doux(s, .2, 1.0))); E.location = P["loc"] + Vector((.12 * mord, .22 * pre * (1 - mord) - .55 * mord, .10 * mord + .02 * pre))
        g = doux(s, .60, .98)
        for q, p, n, h in P["dents"]: montrer(q, g > .02); q.scale = (max(.01, g),) * 3; q.location = p + n * (h * g / 2 - .015); q.rotation_euler = n.to_track_quat("Z", "Y").to_euler()
        montrer(P["langue"], mord > .1); P["langue"].rotation_euler.x = R(-7) * mord; fente = doux(s, .30, .60)
        for (e, k, n), h in zip(P["yeux"], P["halo"]):
            for o in famille(k): montrer(o, fente > .02)
            k.scale = (max(.02, fente) * (1.5 - .5 * mord), 1, 1); e.scale = (1 + .22 * mord,) * 3; h(.75 * doux(s, .7, 1.0), monde(e, n * .08), .36)
        noeud(P["em"])["Emission Strength"].default_value = P.setdefault("em0", noeud(P["em"])["Emission Strength"].default_value) * (1 + .8 * mord); P["lampe"](6 * mord, monde(E, (0, -1.9, .2)))
# ---------- Mission secrète : la lettre s'ouvre sur une lumière ----------
@scene("mission-secrete", 2.5, 1.45, .12)
class Mission:
    def monte(c):
        studio.mission(c); O = list(studio.O); E = O[-1]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy())
        P["rabat"] = pivot("rabat", (0, -.075, .72), E, O[1:4]); n = len(studio.O)
        lu = mat("#fff3cf", .5); lueur(lu, "#ffe9b0", 0); P["lu"] = lu; ext(rnd([(-1.02, .70), (1.02, .70), (0, -.08)], .10), .02, (0, -.079, 0), lu, .004); P["fond"] = studio.O[-1]; P["fond"].parent = E
        pa = mat("#fffaf0", .6); lueur(pa, "#fff2d0", 0); P["pa"] = pa; box((1.82, .03, 1.16), (0, -.0, 0), pa, .012); P["feuille"] = studio.O[-1]; P["feuille"].parent = E
        P["halo"] = halo("#ffdf9a", 2.2); P["halo2"] = halo("#fff6de", 1.0); P["lampe"] = lampe("#ffd98a", .4); al = random.Random(7); g = mat("#ffe6a8", .5); lueur(g, "#ffdc8a", 9); P["grains"] = []
        for i in range(26): sph(al.uniform(.010, .024), (0, 0, 0), g); o = studio.O[-1]; montrer(o, False); P["grains"].append((o, .85 + i * .03, al.uniform(-.95, .95), al.uniform(.5, 1.25), al.uniform(0, 6)))
    def pose(s, t):
        E = P["E"]; o = rebond(s, .62, .75, 4.2, .75) if s > .62 else 0; ouv = doux(s, .55, .62); frem = R(2.0) * sin(s * 46) * doux(s, .2, .4) * (1 - doux(s, .58, .7))
        E.rotation_euler = Euler((P["rot"].x, P["rot"].y + frem + R(6) * doux(s, .5, 1.3), P["rot"].z + R(9) * doux(s, .5, 1.3))); E.location = P["loc"] + Vector((0, 0, -.16 * doux(s, .5, 1.2)))
        P["rabat"].rotation_euler.x = -R(158) * o - R(3) * ouv * (1 - min(1, o)); L = doux(s, .66, 1.25)
        noeud(P["lu"])["Emission Strength"].default_value = 7 * L; montrer(P["fond"], s > .62); mo = doux(s, .85, 1.55); f = P["feuille"]; montrer(f, s > .6); f.location = Vector((0, .0, .10 + .52 * mo)); noeud(P["pa"])["Emission Strength"].default_value = 5.5 * L
        # la feuille sort par le haut de l'enveloppe, noyée de lumière
        c = monde(E, (0, -.18, .85)); P["halo"](1.15 * L, c, 2.1 + .15 * sin(s * 9)); P["halo2"](1.6 * L, monde(E, (0, -.2, .75)), 1.25); P["lampe"](150 * L, monde(E, (0, -.8, 1.0)))
        for g, dep, x, v, ph in P["grains"]:
            u = s - dep; montrer(g, u > 0)
            if u > 0: g.location = monde(E, (x * (1 + .3 * u) + .05 * sin(ph + 5 * u), -.28, .55 + v * (1 - exp(-u / .5))))

# ---------- Tueur : la dague tombe du ciel ----------
@scene("tueur", 2.3, 1.02, .10)
class Tueur:
    def monte(c):
        studio.tueur(c); E = studio.O[-1]; al = random.Random(9); P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy())
        P["fumee"] = [(o, 2 * pi * i / 34 + al.uniform(-.1, .1), al.uniform(.45, 1), al.uniform(.7, 1.3), al.uniform(0, 1)) for i, o in enumerate(boules(34, "#6f6f7c", .0))]
        n = len(studio.O); m = mat("#3a3a42", .7); P["eclats"] = []
        for i in range(22): r = al.uniform(.035, .10); box((r, r * al.uniform(.5, .9), r * al.uniform(.4, .8)), (0, 0, 0), m, .008); o = studio.O[-1]; montrer(o, False); P["eclats"].append((o, al.uniform(0, 2 * pi), al.uniform(.8, 2.2), al.uniform(1.6, 3.6), al.uniform(-12, 12), al.uniform(-12, 12)))
        fi = mat("#060607", .9); P["fissures"] = []
        for i in range(9):
            a = 2 * pi * i / 9 + al.uniform(-.2, .2); L = al.uniform(.45, 1.0); pts = [Vector((0, 0, .004))]
            for k in range(1, 5): pts.append(Vector((cos(a) * L * k / 4 - sin(a) * al.uniform(-.09, .09), sin(a) * L * k / 4 + cos(a) * al.uniform(-.09, .09), .004)))
            cu = bpy.data.curves.new("f", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .017; sp = cu.splines.new("POLY"); sp.points.add(4)
            for q, v, r in zip(sp.points, pts, (1.6, 1.2, .9, .55, .05)): q.co = (*v, 1); q.radius = r
            o = bpy.data.objects.new("f", cu); bpy.context.collection.objects.link(o); cu.materials.append(fi); P["fissures"].append(o); montrer(o, False)
        P["lampe"] = lampe("#dfe6ff", .3)
    def pose(s, t):
        E = P["E"]; f = s - 1.02; sol = Vector((0, 0, -.30)); fin = Euler((R(3), R(7), R(-14)))
        if s < .62: u = doux(s, .10, .60); E.location = P["loc"] + Vector((.05 * u, 0, -.10 * doux(s, .05, .2) * (1 - u) + 5.2 * u ** 2.2)); E.rotation_euler = Euler(melange(P["rot"], fin, u))
        else:
            u = min(1, max(0, (s - .70) / .32)); vib = R(8.5) * exp(-max(0, f) * 4.5) * sin(max(0, f) * 62) if f > 0 else 0
            E.rotation_euler = Euler((fin.x + vib * .3, fin.y + vib, fin.z)); axe = E.rotation_euler.to_matrix() @ Vector((0, 0, 1.5 * 1.08)); E.location = sol + axe + Vector((0, 0, 7.2 * (1 - u ** 1.6)))
            # la pointe reste au point d'impact, la lame vibre
        imp = f > 0; c0 = Vector((0, -.02, 0))
        for o, a, r, z, h in P["fumee"]:
            montrer(o, imp)
            if imp: e = 1 - exp(-f / .11); q = (.03 + .10 * e) * z * (1.15 - .4 * r); o.scale = (q,) * 3; o.location = c0 + Vector((cos(a), sin(a) * .9, 0)) * (.12 + .86 * r * e) + Vector((0, 0, q * .5 + .22 * h * e))
        for o, a, v, vz, r1, r2 in P["eclats"]:
            montrer(o, imp)
            if imp: o.location = c0 + Vector((cos(a) * v * f, sin(a) * v * f, max(.03, .05 + vz * f - 4.5 * f * f))); o.rotation_euler = Euler((r1 * f, r2 * f, 0))
        for o in P["fissures"]: montrer(o, imp); o.location = c0; o.scale = (min(1, max(.01, f / .05)),) * 2 + (1,)
        P["lampe"](140 * exp(-f / .06) if imp else 0, Vector((0, -.7, .6)))
        x = .035 * exp(-max(0, f) * 9) * sin(max(0, f) * 90) if imp else 0; camera((x, -9.4, 2.9 + x * .6), (x * .8, 0, 1.35 + x * .8))

# ---------- Rafale : l'éclair frétille, mini-éclairs bleus ----------
@scene("rafale", 2.2, 1.55, .10)
class Rafale:
    def monte(c):
        studio.rafale(c); E = studio.O[-1]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy(), or_=studio.O[0].data.materials[0]); b = mat("#0066ff", .5); lueur(b, "#0a78ff", 2.2); P["arcs"] = []
        for i in range(11):
            cu = bpy.data.curves.new("arc", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .024; cu.bevel_resolution = 3; sp = cu.splines.new("POLY"); sp.points.add(9); br = cu.splines.new("POLY"); br.points.add(4)
            o = bpy.data.objects.new("arc", cu); bpy.context.collection.objects.link(o); cu.materials.append(b); o.parent = E; o.visible_shadow = False; P["arcs"].append((o, sp, br)); montrer(o, False)
        P["lampe"] = lampe("#3a9bff", .4); P["halo"] = halo("#2f8dff", 2.0, 0)
    BORD = [(.35, 1.35), (-.21, .61), (-.78, -.12), (-.08, -.12), (-.23, -.73), (-.38, -1.35), (.21, -.52), (.8, .3), (.1, .3), (.22, .82)]
    def pose(s, t):
        E = P["E"]; k = doux(s, .15, .75); b = random.Random(int(s * 60)); am = k * (.6 + .4 * sin(s * 31))
        E.location = P["loc"] + Vector((.030 * sin(s * 118) * am, .012 * sin(s * 97) * am, .028 * sin(s * 133 + 1) * am)); E.rotation_euler = Euler((P["rot"].x + R(1.6) * sin(s * 109) * am, P["rot"].y + R(3.4) * sin(s * 88) * am, P["rot"].z + R(13) * doux(s, .2, 1.4) + R(2) * sin(s * 101) * am)); E.scale = (1.05 * (1 + .035 * k * abs(sin(s * 12))),) * 3
        lueur(P["or_"], "#ffd84a", .45 * k * (.6 + .4 * abs(sin(s * 40)))); n = 0
        for i, (o, sp, br) in enumerate(P["arcs"]):
            g = random.Random(i * 977 + int((s + i * .013) * 17)); vu = s > .32 + i * .055 and g.random() < .84; montrer(o, vu)
            if not vu: continue
            n += 1; j = g.randrange(10); x0, z0 = Rafale.BORD[j]; d = Vector((x0, 0, z0 * .75)).normalized(); a = g.uniform(-.55, .55); d = Vector((d.x * cos(a) - d.z * sin(a), g.uniform(-.45, -.05), d.x * sin(a) + d.z * cos(a))); L = g.uniform(.42, .82) * (.6 + .4 * k); lat = Vector((-d.z, 0, d.x)).normalized(); p0 = Vector((x0 * .92, -.18, z0 * .92)); pts = []
            for q in range(10): v = p0 + d * L * q / 9 + (lat * g.uniform(-.10, .10) + Vector((0, g.uniform(-.05, .05), 0))) * (q not in (0,)); pts.append(v); sp.points[q].co = (*v, 1); sp.points[q].radius = 1.25 - .105 * q
            d2 = (d + lat * g.choice((-1, 1)) * .9).normalized(); q0 = pts[g.randrange(3, 6)]
            for q in range(5): v = q0 + d2 * L * .42 * q / 4 + lat * (g.uniform(-.05, .05) if q else 0); br.points[q].co = (*v, 1); br.points[q].radius = .75 - .15 * q
        e = n / 11; P["lampe"](170 * e, E.location + Vector((.5, -1.5, .3))); P["halo"](.10 * e, E.location + Vector((0, .5, 0)), 2.3)

# ---------- Le plus proche gagne : trois fléchettes, la dernière sur l'or ----------
@scene("plus-proche", 2.75)
class Proche:
    TIRS = [(1.02, (-.60, .46), (-1.7, 1.0)), (1.44, (.30, -.26), (1.9, .7)), (1.92, (0, 0), (-.5, 1.5))]     # arrivée, point touché, départ
    def monte(c):
        studio.proche(c); O = list(studio.O); E = O[-1]; F = O[10]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy(), F=F, f0=F.location.copy(), fr=F.rotation_euler.copy()); P["darts"] = []
        for i, h in enumerate(("#3f7fd0", "#2c9a6c", c)):
            n = len(studio.O); cyl(.035, 1.3, (0, 0, .65), ST(), bev=0); cyl(.075, .5, (0, 0, .75), BK(), bev=.02); m = mat(h, .32, 0, .4)
            for k in range(3): ext(rnd([(0, 1.0), (.27, 1.15), (.27, 1.5), (0, 1.35)], .04), .03, (0, 0, 0), m, .008, (pi / 2, 0, 2 * pi * k / 3))
            q = neufs(n); e = vide("dart", (0, 0, 0), E); [setattr(o, "parent", e) for o in q]; [montrer(o, False) for o in q]; P["darts"].append((e, q))
        P["halo"] = halo("#ffd36a", .9); P["ray"] = rayons(10, "#fff0b8", 12, 1.0, .022, 4); P["lampe"] = lampe("#ffcf6a", .2)
    def pose(s, t):
        E = P["E"]; r = doux(s, .22, .88); choc = sum(exp(-(s - a) * 9) * sin((s - a) * 55) for a, *_ in Proche.TIRS if s > a)
        E.location = melange(P["loc"], (.02, 1.5, 1.62), r); E.rotation_euler = Euler((P["rot"].x + R(3) * r + R(2.4) * choc, 0, P["rot"].z + R(17) * r))
        u = doux(s, .02, .36); P["F"].location = P["f0"] + Vector((-1.6 * u, -3.6 * u, 1.5 * u)); [montrer(o, u < .98) for o in famille(P["F"])]
        for (e, q), (a, (x, z), (dx, dz)) in zip(P["darts"], Proche.TIRS):
            v = (s - (a - .30)) / .30; [montrer(o, v > 0) for o in q]
            if v <= 0: continue
            v = min(1, v); but = Vector((x, -.20 if (x, z) != (0, 0) else -.28, z)); dep = Vector((x + dx, -7.5, z + dz)); m = dep.lerp(but, v) + Vector((0, 0, .45 * sin(pi * v))); vit = (but - dep) / .30 + Vector((0, 0, .45 * pi * cos(pi * v) / .30))
            fr = R(5) * exp(-(s - a) * 7) * sin((s - a) * 60) if s > a else 0; e.location = m; e.rotation_euler = (-vit).to_track_quat("Z", "X").to_euler(); e.rotation_euler.x += fr; e.scale = (1.0,) * 3
        f = s - 1.92; k = exp(-f / .55) if f > 0 else 0; l = monde(E, (0, -.42, 0)); P["halo"](.8 * k, l, .55 + .5 * (1 - exp(-max(0, f) / .05))); P["lampe"](60 * k, l + Vector((0, -.4, 0))); q = P["ray"]; q.location = l; q.scale = (max(.001, (1 - exp(-max(0, f) / .06)) * (.45 + .55 * k)),) * 3; q.rotation_euler.y = .5 * max(0, f); [montrer(o, f > 0) for o in famille(q)]

# ---------- Qui de nous : tout accuse le pion en or, mais l'or passe sur un de ceux qui cherchaient avec les autres ----------
@scene("qui-de-nous", 2.8, 1.50, .11)
class Qui:
    T = 1.50        # la surprise
    def teinte(pion, dore, z):   # une matière mi-couleur mi-or : l'or occupe tout ce qui est sous la limite (ou au-dessus)
        m = bpy.data.materials.new("or"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]; b.name = "a"
        def regle(b, src):      # les mêmes réglages que sur la photo, quel que soit le style
            for k in ("Base Color", "Roughness", "Metallic", "Coat Weight", "Coat Roughness"): b.inputs[k].default_value = noeud(src)[k].default_value
        g = n.new("ShaderNodeBsdfPrincipled"); regle(b, pion); regle(g, dore)
        a = n.new("ShaderNodeAttribute"); a.attribute_name = "haut"; ra = n.new("ShaderNodeMapRange"); mi = n.new("ShaderNodeMixShader"); l.new(a.outputs["Fac"], ra.inputs[0])
        l.new(ra.outputs[0], mi.inputs[0]); l.new(b.outputs[0], mi.inputs[1]); l.new(g.outputs[0], mi.inputs[2])
        d = n.new("ShaderNodeMath"); d.operation = "MULTIPLY_ADD"; d.inputs[1].default_value = -2; d.inputs[2].default_value = 1; q = n.new("ShaderNodeMath"); q.operation = "POWER"; q.inputs[1].default_value = 2; k = n.new("ShaderNodeMath"); k.operation = "SUBTRACT"; k.inputs[0].default_value = 1; f = n.new("ShaderNodeMath"); f.operation = "MULTIPLY"
        l.new(ra.outputs[0], d.inputs[0]); l.new(d.outputs[0], q.inputs[0]); l.new(q.outputs[0], k.inputs[1]); l.new(k.outputs[0], f.inputs[0])
        em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = studio.lin("#ffb13d"); l.new(f.outputs[0], em.inputs[1]); ad = n.new("ShaderNodeAddShader"); l.new(mi.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], n["Material Output"].inputs[0])
        def limite(z, feu=0): ra.inputs[1].default_value = z + .10; ra.inputs[2].default_value = z - .10; f.inputs[1].default_value = feu
        limite(z); return m, limite
    def plie(o, r, ax, ay):   # le pion se courbe comme du caoutchouc, le pied reste posé
        A = math.hypot(ax, ay); d = (ax / A, ay / A) if A > 1e-6 else (1, 0); sp = []; x = z = 0
        for k in range(131): sp.append((x, z)); w = A * doux(k / 100, .12, .85); x += sin(w) * .01; z += cos(w) * .01
        co = []
        for vx, vy, vz in r:
            w = A * doux(vz, .12, .85); k = min(129, int(vz * 100)); u = vz * 100 - k; sx = sp[k][0] + (sp[k + 1][0] - sp[k][0]) * u; sz = sp[k][1] + (sp[k + 1][1] - sp[k][1]) * u
            h = vx * d[0] + vy * d[1]; t = -vx * d[1] + vy * d[0]; H = sx + h * cos(w); co += (H * d[0] - t * d[1], H * d[1] + t * d[0], sz - h * sin(w))
        o.data.vertices.foreach_set("co", co); o.data.update(); return Vector((sp[100][0] * d[0], sp[100][0] * d[1], sp[100][1])), A * d[0]   # le centre de la tête et son inclinaison
    def monte(c):
        studio.qui(c); O = list(studio.O); P["E"] = O[-1]; P["pions"] = []; bleu, dore = O[0].data.materials[0], O[2].data.materials[0]
        for i, o in enumerate(O[:3]):
            r = [tuple(v.co) for v in o.data.vertices]; at = o.data.attributes.new("haut", "FLOAT", "POINT"); at.data.foreach_set("value", [v[2] for v in r])
            m, lim = Qui.teinte(bleu, dore, 2 if i == 2 else -1); o.data.materials.clear(); o.data.materials.append(m); P["pions"].append((o, r, o.location.copy(), lim))
        P["q"] = O[3]; P["q0"] = O[3].location.copy(); studio.txt("!", 1.25, .17, (0, 0, 0), IV(), .04); P["x"] = O2 = studio.O.pop(); O2.parent = P["E"]
        m = mat("#fff3da", .4); lueur(m, "#fff3da", 1.2); P["traits"] = []
        for i in (0, 2):
            for a in ((-38, 0, 38) if i == 0 else (-8, 28, 64)):
                cyl(.033, .24, (0, 0, 0), m, bev=.03); o = studio.O.pop(); o.parent = P["E"]; o.rotation_euler = (0, R(a), 0); P["traits"].append((i, a, o))
        P["halo"] = halo("#ffcf6a", 1.3, .2); P["lampe"] = lampe("#ffcf6a", .3)
    def pose(s, t):
        T = Qui.T; f = max(0, s - T); g, d, o = P["pions"]; saut = sin(pi * min(1, f / .56)); peur = 1 - exp(-f / .05)
        # gauche : curieux, regarde d'un côté puis de l'autre
        ax = .62 * doux(s, .14, .46) - .98 * doux(s, .62, .92) + .72 * doux(s, 1.04, 1.30); ay = -.30 * doux(s, .14, .46)
        # droite : fait pareil, puis se redresse l'air de rien
        bx = -.60 * doux(s, .22, .54) + .92 * doux(s, .70, 1.0) - .32 * doux(s, 1.12, 1.36); by = -.28 * doux(s, .22, .54) + .28 * doux(s, 1.12, 1.36)
        non = .13 * sin((s - .4) * 15) * doux(s, .36, .5) * (1 - doux(s, .95, 1.15))      # l'accusé : « pas moi »
        for (p, r, l, lim), x, y, h, ec, dep in ((g, ax * (1 - peur) - .26 * peur, ay * (1 - peur) + .10 * peur, .40 * saut, peur, (-.04, .02)), (o, non * (1 - peur) - .44 * peur, .0, .46 * saut, peur, (-.16, -.06)), (d, bx, by, 0, 0, (0, 0))):
            P["tete", p.name] = Qui.plie(p, r, x, y); q = 1 + .10 * ec * saut; p.location = l + Vector((dep[0] * min(1, f / .3), dep[1] * min(1, f / .3), h)); p.scale = (1.12 / math.sqrt(q), 1.12 / math.sqrt(q), 1.12 * q)
        u = doux(s, 1.12, 1.42); o[3](1.45 - 1.65 * u, 1.0 * sin(pi * u)); v = doux(s, 1.26, 1.52); d[3](-.2 + 1.65 * v, 1.2 * sin(pi * v))
        k = 1 + .13 * rebond(s, T - .06, .34, 4, 1.2); d[0].scale = (1.12 * k,) * 3; d[0].rotation_euler.z = 0
        # le « ? » saute au-dessus du vrai coupable et devient « ! »
        a, w = P["q"], P["x"]; m = doux(s, 1.22, 1.54); l = melange(P["q0"], (.95, .30, 2.36), m) + Vector((0, 0, .32 * sin(pi * m))); a.location = l; w.location = l; to = pi * m; montrer(a, m < .5); montrer(w, m >= .5)
        a.rotation_euler = (pi / 2, .16 * sin(s * 7) * doux(s, .1, .3) * (1 - m), to); w.rotation_euler = (pi / 2, 0, to - pi); w.scale = (1 + .22 * peur * exp(-f * 6),) * 3
        for i, an, q in P["traits"]:
            p = P["pions"][i][0]; e = doux(f, .02, .12); montrer(q, f > .02); c, b = P["tete", p.name]; b += R(an); q.location = p.location + Vector(a * b for a, b in zip(c, p.scale)) + Vector((sin(b), 0, cos(b))) * (.42 + .16 * e); q.rotation_euler = (0, b, 0); q.scale = (1, 1, max(.01, e))
        c = monde(P["E"], (.95, .30, 1.2)); h = v * (.35 + .65 * exp(-f / .2)); P["halo"](.30 * h, c + Vector((0, .9, 0)), 1.5); P["lampe"](45 * h, c + Vector((-.3, -1.3, .5)))

# ---------- Dessin : le crayon se soulève et dessine en l'air deux gros ronds, fermés, avec un point décentré vers le bas dans chacun : deux yeux qui regardent en bas ----------
@scene("dessin", 2.6, 1.72, .12)
class Dessin:
    Y = -.25; YEUX = ((-.92, 1.42), (.34, 1.47)); RAYON = .56; POINT = (0, -.27)
    def rond(c, k, tours=1.06): x, z = c; return [(x + Dessin.RAYON * (1 + .035 * sin(3 * a + k)) * cos(a), z + Dessin.RAYON * (1 + .03 * sin(2 * a + k)) * sin(a)) for a in (pi / 2 + 2 * pi * tours * i / 90 for i in range(91))]
    def trait(pts, m, r=.052):
        c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; c.bevel_factor_mapping_end = "SPLINE"; q = c.splines.new("POLY"); q.points.add(len(pts) - 1)
        for a, (x, z) in zip(q.points, pts): a.co = (x, Dessin.Y, z, 1)
        c.materials.append(m); o = bpy.data.objects.new("t", c); bpy.context.collection.objects.link(o); montrer(o, False); return o
    def monte(c):
        studio.dessin(c); O = list(studio.O); P["E"], P["vieux"] = O[-2], O[-1]; P["loc"] = P["E"].location.copy(); P["rot"] = P["E"].rotation_euler.to_quaternion(); O[-1].data.bevel_factor_mapping_start = "SPLINE"
        m = styles.base_mat("#c98a5e", .4, 0, .5); lueur(m, "#c98a5e", .10)
        P["etapes"] = [(.46, .88, Dessin.rond(Dessin.YEUX[0], 0)), (1.20, 1.60, Dessin.rond(Dessin.YEUX[1], 2))]; P["traits"] = [Dessin.trait(p, m) for *_, p in P["etapes"]]
        P["points"] = []
        for x, z in Dessin.YEUX: o = sph(.15, (x + Dessin.POINT[0], Dessin.Y - .02, z + Dessin.POINT[1]), styles.base_mat("#b0125c", .28, 0, 1), (1, .55, 1)); P["points"].append(o)
    def pose(s, t):
        cles = [(0, P["loc"]), (.10, P["loc"])]     # le chemin de la pointe
        def v(x, z, y=Dessin.Y - .05): return Vector((x, y, z))
        for i, (a, b, pts) in enumerate(P["etapes"]):
            cles.append((a, v(*pts[0])))
            if a < s < b: break
            cles.append((b, v(*pts[-1])))
            x, z = Dessin.YEUX[i]; x += Dessin.POINT[0]; z += Dessin.POINT[1]; cles += [(b + .12, v(x, z)), (b + .16, v(x, z))]
        a, b, pts = next((e for e in P["etapes"] if e[0] < s < e[1]), (0, 0, None))
        if pts: w = doux(s, a, b) * (len(pts) - 1); k = min(len(pts) - 2, int(w)); p = v(*pts[k]).lerp(v(*pts[k + 1]), w - k)
        else:
            j = max(i for i, c in enumerate(cles) if c[0] <= s); p = cles[j][1].copy()
            if j + 1 < len(cles): w = doux(s, cles[j][0], cles[j + 1][0]); p = p.lerp(cles[j + 1][1], w) + Vector((0, -.22 * sin(pi * w) * (cles[j + 1][1] - cles[j][1]).length, 0))
        r = doux(s, .10, .46); fin = max(0, s - 1.76); p += Vector((.66, -.30, .30)) * (1 - exp(-fin / .10)) if fin else Vector((0, 0, 0))
        vib = R(3) * sin(s * 31) * (1 if pts else 0); E = P["E"]; E.location = p; E.rotation_mode = "QUATERNION"; E.rotation_quaternion = P["rot"].slerp(Euler((R(24) + vib, R(36) + vib + R(9) * (1 - exp(-fin / .1)), R(-10))).to_quaternion(), r)
        P["vieux"].data.bevel_factor_start = min(.999, doux(s, .06, .42)); montrer(P["vieux"], s < .42)
        for (a, b, _), o in zip(P["etapes"], P["traits"]): o.data.bevel_factor_end = max(.001, doux(s, a, b)); montrer(o, s > a)
        for i, o in enumerate(P["points"]):      # les points, posés d'un petit coup de crayon
            q = P["etapes"][i][1] + .12; g = max(.001, rebond(s, q, .22, 4, 1.2) if s > q else 0); montrer(o, s > q); o.scale = (g, .55 * g, g)

# ---------- Petit bac : la vue recule, C s'en va en roulant, d'autres cubes arrivent face par face et écrivent LONG / DU / ZEUB ----------
@scene("petit-bac", 2.8, 1.70, .12)
class Bac:
    PAS, RANG, TOUR = 1.08, 2.5, .11     # écart entre deux cubes, entre deux lignes, durée d'un quart de tour
    # lettre, colonne, ligne (0 devant), sens du roulement, moment où il s'arrête, couleurs
    VIENNENT = [("U", .5, 0, 1, .96, 2), ("E", -.5, 0, 1, 1.10, 0), ("Z", -1.5, 0, 1, 1.24, 1), ("D", -.5, 1, 1, 1.20, 2), ("L", -1.5, 2, -1, 1.31, 1), ("O", -.5, 2, -1, 1.44, 0), ("N", .5, 2, -1, 1.57, 2), ("G", 1.5, 2, -1, 1.70, 1)]
    def loin(q): return q + .22 * max(0, q - 5) ** 2     # hors du téléphone, ça va plus vite : sur grand écran, tout entre et sort par les bords
    def roule(p, sens=1):   # p quarts de tour sur l'arête du bas : avancée, hauteur du centre, angle
        k = math.floor(p); u = p - k; a = (u * u * (1.6 - .6 * u)) * pi / 2; return sens * (k + .5 - .5 * cos(a) + .5 * sin(a)), .5 * cos(a) + .5 * sin(a), sens * (k * pi / 2 + a)
    def monte(c):
        studio.bac(c); O = list(studio.O); P["E"] = O[-1]; P["e0"] = O[-1].location.copy(); m, iv, j = O[0].data.materials[0], O[1].data.materials[0], O[6].data.materials[0]; tons = [(m, iv), (iv, m), (j, iv)]; P["neufs"] = []
        for l, *_, t in Bac.VIENNENT:
            b = box((1, 1, 1), (0, 0, 0), tons[t][0], .11); x = studio.txt(l, .8, .07, (0, -.52, 0), tons[t][1], .012); e = vide("cube", (0, 0, 0), P["E"]); b.parent = x.parent = e; [montrer(o, False) for o in (b, x)]; P["neufs"].append((e, (b, x)))
        P["abc"] = [(O[k], O[k].location.copy(), O[k].rotation_euler.z) for k in (2, 5, 8)]
        x = studio.txt("U", .8, .07, (0, 0, 0), O[1].data.materials[0], .012); q = Matrix.Rotation(pi / 2, 4, "X").inverted() @ Matrix.Translation((0, -.52, 0)) @ Matrix.Rotation(pi / 2, 4, "X"); x.parent = O[2]; x.matrix_local = q; P["autre"] = x      # la face que A montre après trois quarts de tour
    def pose(s, t):
        w = doux(s, .16, 1.45); P["E"].location = P["e0"] + Vector((0, -1.7 * w, 0)); camera(melange((0, -9.4, 2.9), (0, -12.7, 9.2), w), melange((0, 0, 1.35), (0, -.35, .75), w))
        for (l, col, li, sens, a, _), (e, q) in zip(Bac.VIENNENT, P["neufs"]):
            n = 40; p = n - Bac.loin(max(0, (a - s) / Bac.TOUR)); [montrer(o, True) for o in q]
            dx, z, an = Bac.roule(p, sens) if p < n else (sens * n, .5, sens * n * pi / 2); f = max(0, s - a); b = (R(15) * exp(-f * 3) * abs(sin(f * 9)) if l == "G" else R(9) * exp(-f * 9) * abs(sin(f * 16))) if f else 0      # il penche encore un peu en s'arrêtant
            e.location = (col * Bac.PAS + dx - sens * n + .5 * sens * (1 - cos(b)), li * Bac.RANG, z + .5 * sin(b)); e.rotation_euler = (0, an - sens * n * pi / 2 + sens * b, 0)
        (A, a0, ra), (B, b0, rb), (C, c0, rc) = P["abc"]
        # C part à droite, sans revenir
        d = doux(s, .06, .20); p = Bac.loin(max(0, (s - .16) / .10)); dx, z, an = Bac.roule(p); C.location = (c0.x + dx, c0.y, z); C.rotation_euler = (0, an, rc * (1 - d))
        # B fait un tour complet et prend la dernière place
        p = max(0, min(4, (s - .30) / .13)); dx, z, an = Bac.roule(p) if p < 4 else (4, .5, 0); v = doux(s, .30, .82); B.location = (b0.x + dx + (1.5 * Bac.PAS - b0.x - 4) * v, b0.y * (1 - v), z); B.rotation_euler = (0, an, rb * (1 - doux(s, .14, .30)))
        # A bascule derrière, face par face : il montre alors un U
        p = max(0, min(3, (s - .22) / .17)); montrer(P["autre"], p >= 1); v = doux(s, .22, .73); g = p * pi / 2
        if p <= 2: y, z = .5 + .5 * sin(g) - .5 * cos(g), 1.02 + .5 * cos(g) + .5 * sin(g)
        else: y, z, _ = Bac.roule(p - 2); y += 1; z += 0
        A.location = (a0.x + (.5 * Bac.PAS - a0.x) * v, a0.y + y + (Bac.RANG - 2 - a0.y) * v, z); A.rotation_euler = (-g, 0, ra * (1 - doux(s, .10, .22)))

# ---------- Course : coup de volant à gauche, coup de volant à droite, puis le choc : le volant part en arrière, vers le conducteur ----------
@scene("course", 2.5, 1.20, .10)
class Course:
    T = 1.20     # le choc
    def monte(c): studio.course(c); E = studio.O[-1]; P.update(E=E, loc=E.location.copy(), rot=E.rotation_euler.to_quaternion())
    def pose(s, t):
        f = max(0, s - Course.T); k = 1 - exp(-f / .075); tr = exp(-f * 6) * (f > 0); glisse = max(0, sin(pi * doux(s, .16, .56))) + doux(s, .60, .80) * (f == 0)
        tour = R(-82) * rebond(s, .12, .34, 5, .7) * (1 - doux(s, .52, .60)) + (R(-82) * doux(s, .52, .60) + R(180) * rebond(s, .54, .36, 5, .7) if s > .52 else 0)
        vib = R(1.6) * glisse * sin(s * 118); x = .10 * doux(s, .14, .40) - .24 * doux(s, .56, .90)
        E = P["E"]; E.rotation_mode = "QUATERNION"; pench = Euler((R(-33) * k + R(6) * tr * sin(f * 70), R(3) * tr * sin(f * 88), R(16) * k - R(7) * doux(s, .14, .40) * (1 - k) + R(13) * doux(s, .56, .90) * (1 - k))).to_quaternion()
        E.rotation_quaternion = pench @ P["rot"] @ Euler((0, tour + vib + R(24) * k, 0)).to_quaternion()
        E.location = P["loc"] + Vector((x * (1 - k) + .03 * tr * sin(f * 95), -2.65 * k, .36 * k + .015 * glisse * sin(s * 131) + .05 * tr * sin(f * 80)))
        e = R(.5) * tr; camera((.10 * tr * sin(f * 75), -9.4, 2.9 + .08 * tr * sin(f * 92 + 1)), (.10 * tr * sin(f * 60), 0, 1.35 + .10 * tr * cos(f * 83)))

# ---------- Fugitif : une lumière de police cherche, l'épingle se cache dans le sol, ressort pour regarder… et la lumière revient sur elle ----------
@scene("fugitif", 3.0, 2.12, .11)
class Fugitif:
    T = 2.06     # prise !
    def monte(c):
        studio.fugitif(c); O = list(studio.O); E = O[-1]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy(), petit=O[3], grand=O[4], feux=None)
        P["pin"] = pivot("épingle", (0, 0, 0), E, O[:3])
        bpy.ops.mesh.primitive_circle_add(vertices=96, radius=1.06, fill_type="NGON", location=(0, 0, .02)); t = bpy.context.object; t.data.materials.append(mat("#1a0a05", .9)); t.parent = E; P["trou"] = t
        li = bpy.data.lights.new("projecteur", "SPOT"); li.color = studio.lin("#fff1cf")[:3]; li.spot_size = R(23); li.spot_blend = .22; li.shadow_soft_size = .06; li.energy = 0; q = bpy.data.objects.new("projecteur", li); bpy.context.collection.objects.link(q); P["spot"] = q
        P["police"] = []     # deux gyrophares en haut : rouge à gauche, bleu à droite
        for h, x in (("#ff1a1a", -1), ("#1f4dff", 1)):
            li = bpy.data.lights.new("gyrophare", "SPOT"); li.color = studio.lin(h)[:3]; li.spot_size = R(95); li.spot_blend = 1; li.shadow_soft_size = .25; li.energy = 0; q = bpy.data.objects.new("gyrophare", li); bpy.context.collection.objects.link(q)
            q.location = (3.1 * x, -1.6, 4.6); q.rotation_euler = (Vector((.5 * x, .5, .6)) - q.location).to_track_quat("-Z", "Y").to_euler(); P["police"].append((li, halo(h if x < 0 else "#4f70ff", .9), halo("#ffd9d9" if x < 0 else "#d5e2ff", .3), x))
    def pose(s, t):
        if P["feux"] is None: P["feux"] = [(l, l.energy) for l in bpy.data.lights if l.type == "AREA"]; P["fond"] = bpy.context.scene.world.node_tree.nodes["Background"].inputs[1]; P["fond0"] = P["fond"].default_value
        T = Fugitif.T; f = max(0, s - T); nuit = doux(s, .06, .46)
        for l, e in P["feux"]: l.energy = e * (1 - .72 * nuit)
        P["fond"].default_value = P["fond0"] * (1 - .55 * nuit)
        # la lumière : passe de gauche à droite, puis revient d'un coup
        x = -5.2 + 10.0 * doux(s, .10, 1.50) if s < 1.86 else 4.8 * (1 - rebond(s, 1.86, .22, 5, .75)); y = -.25 + .55 * sin(s * 5) * (s < 1.86); q = P["spot"]; q.location = (.35 * x - .8, -4.6, 7.2); q.rotation_euler = (Vector((x, y, .55 * doux(s, 1.90, T))) - q.location).to_track_quat("-Z", "Y").to_euler(); q.data.energy = 3300 * doux(s, .08, .30)
        # la police : rouge, bleu, rouge, bleu (deux éclats par seconde et par couleur, pas plus : au-delà de trois, c'est dangereux pour les yeux) ; les deux restent allumés à la fin
        for li, h1, h2, x in P["police"]:
            e = max(0, sin(2 * pi * (2 * t + (.5 if x > 0 else 0)))) ** .6; e = e + (1 - e) * doux(t, 2.70, 2.95); e *= doux(s, .10, .30); li.energy = (1500 if x < 0 else 5200) * e; l = Vector((1.0 * x, .9, 3.2)); h1(1.5 * e, l, (.95 + .25 * e) * (1 if x < 0 else .8)); h2(2.2 * e, l + Vector((0, -.05, 0)), .30)
        # l'épingle : sursaut, plongeon, coup d'œil, prise
        cache = doux(s, .56, .86); oeil = doux(s, 1.42, 1.80); pris = 1 - exp(-f / .05) if f else 0; elan = .16 * sin(pi * doux(s, .40, .58)); z = elan - 2.12 * cache + .86 * oeil + .74 * pris
        regard = R(-34) * doux(s, .28, .42) * (1 - cache) + R(38) * doux(s, 1.46, 1.64) * (1 - doux(s, 1.72, 1.92)) - R(30) * doux(s, 1.72, 1.92) * (1 - pris); peur = R(3.5) * sin(s * 62) * (doux(s, .34, .42) * (1 - cache) + exp(-f * 3) * (f > 0))
        pin = P["pin"]; pin.location = (0, 0, z); pin.rotation_euler = (R(-5) * pris, peur, regard); k = 1 + .10 * elan / .16 - .10 * cache * (1 - cache) * 4 + .12 * exp(-f * 9) * (f > 0); pin.scale = (1 / math.sqrt(k), 1 / math.sqrt(k), k)
        # le sol s'ouvre : les deux cercles s'écartent
        o = doux(s, .46, .62); P["E"].rotation_euler.y = P["rot"].y * (1 - o); P["E"].location.z = P["loc"].z * (1 - o); P["trou"].scale = (max(.001, o),) * 3; montrer(P["trou"], o > .01); a = 1 + 1.02 * o; b = 1 + .44 * o; P["petit"].scale = (a, a, 1); P["grand"].scale = (b, b, 1)

# ---------- Bon ordre : les anneaux sautent, retombent dans le désordre, puis ressautent et se rangent du plus grand au plus petit ----------
@scene("bon-ordre", 3.2, 2.40, .12)
class Ordre:
    FAUX = [3, 0, 4, 1, 2]                      # du bas vers le haut
    POSE1 = [.86, .94, 1.02, 1.10, 1.18]        # quand chaque étage se remplit
    POSE2 = [1.84, 1.94, 2.04, 2.14, 2.24]
    def monte(c):
        studio.ordre(c); O = list(studio.O); P.update(E=O[-1], rot=O[-1].rotation_euler.copy(), an=[(o, o.location.copy()) for o in O[2:7]], boule=O[7], b0=O[7].location.copy())
        P["ray"] = rayons(10, "#fff0b8", 12, .62, .018, 4); P["halo"] = halo("#ffd36a", .9)
    def pose(s, t):
        r = [.25 - .018 * i for i in range(5)]; z = .15; faux = {}
        for e, i in enumerate(Ordre.FAUX): faux[i] = (z + r[i], e); z += 1.82 * r[i]
        haut = z + .24; chocs = 0
        def vol(d, a, z0, z1, cote, i):      # monte le long du bâton, s'écarte une fois en l'air, redescend
            v = max(0, min(1, (s - d) / (a - d))); e = doux(v, .26, .48) * (1 - doux(v, .56, .78)); h = 1.95 + .10 * i
            return Vector((cote[0] * e, cote[1] * e, z0 + (z1 - z0) * v + 4 * h * v * (1 - v))), 2 * pi * doux(v, .28, .76)
        for i, (o, l) in enumerate(P["an"]):
            zf, e = faux[i]; d1 = .12 + .05 * (4 - i); a1 = Ordre.POSE1[e]; d2 = 1.34 + .045 * (4 - e); a2 = Ordre.POSE2[i]; w = 2 * pi * i / 5 + .5; cote = (.95 * cos(w), .75 * sin(w))
            if s < a1: p, g = vol(d1, a1, l.z, zf, cote, i); f = 9
            elif s < d2: p, g = Vector((0, 0, zf)), 0; f = s - a1
            elif s < a2: p, g = vol(d2, a2, zf, l.z, (-cote[0], cote[1]), i); f = 9
            else: p, g = Vector((0, 0, l.z)), 0; f = s - a2
            au = 1 - doux(s, d1, d1 + .1) if s < a1 else doux(s, a2 - .1, a2); o.location = Vector((l.x * au, 0, 0)) + p; o.rotation_euler = (g, 0, 0); k = 1 - .22 * exp(-f * 18) * cos(f * 45); o.scale = (1 / math.sqrt(k), 1 / math.sqrt(k), k); chocs += exp(-f * 14) * sin(f * 50) * (-1) ** i
        b = P["b0"]; T = 2.40
        if s < 1.28: p, _ = vol(.10, 1.28, b.z, haut, (0, -.5), 5)
        elif s < 1.32: p = Vector((0, 0, haut))
        else: p, _ = vol(1.32, T, haut, b.z, (.3, -.6), 7)
        f = max(0, s - T); P["boule"].location = p + Vector((0, 0, .10 * abs(sin(f * 15)) * exp(-f * 8))); k = 1 - .25 * exp(-f * 16) * cos(f * 40) if f else 1; P["boule"].scale = (1 / math.sqrt(k), 1 / math.sqrt(k), k)
        tangue = R(7) * sin((s - 1.10) * 17) * doux(s, 1.0, 1.14) * (1 - doux(s, 1.26, 1.40)); P["E"].rotation_euler = (P["rot"].x, P["rot"].y + tangue + R(1.6) * chocs, 0)
        l = monde(P["E"], (0, 0, b.z)); q = P["ray"]; c = bpy.context.scene.camera.location; q.location = l + (c - l).normalized() * -.1; k = exp(-f / .5) if f else 0; q.scale = (max(.001, (1 - exp(-f / .05)) * (.55 + .45 * k)),) * 3; [montrer(o, f > 0) for o in famille(q)]; P["halo"](.7 * k * (1 - exp(-f / .04)), l + Vector((0, .4, 0)), .9)

def principal():     # sert aussi à scenes_nouveaux.py
    large = "large" in sys.argv; nom, larg, qual = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); g = next((x for x in studio.G if x[0] == nom), (nom, None, None, None)); S, duree, cle, lent = SCENES[nom]
    styles.rendre("photos", nom, 40, 87, 1, lambda: S.monte("#241a1e" if nom == "undercover" else g[3]))
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y, s.cycles.samples = larg, round(larg * 1495 / 690), qual
    s.cycles.transparent_max_bounces = 24; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, 1 - BAS, 1
    if large: r.resolution_x, r.resolution_y, r.use_border = round(larg * 2.2), larg, False; ob = s.camera.data; q = 2.2 * 1495 / 690; ob.sensor_width *= q; ob.shift_x /= q; ob.shift_y /= q; next(o for o in bpy.data.objects if o.type == "MESH" and o.data.name.startswith("f") and o.name.startswith("f")).scale.x = 1.6
    n = round(FPS * duree) + 1; d = studio.W + f"out/{'essai' if os.environ.get('ESSAI') else 'fond' if os.environ.get('FOND') else 'large' if large else 'scene'}-{nom}/"; os.makedirs(d, exist_ok=True)
    for k in ([int(x) if int(x) >= 0 else n - 1 for x in sys.argv[4].split(",")] if len(sys.argv) > 4 and sys.argv[4] != "large" else range(n)):
        if os.path.exists(f"{d}{k:03d}.png"): continue   # reprise après une coupure
        t = k / FPS; S.pose(temps(t, duree, cle, lent), t); r.filepath = f"{d}{k:03d}.png"; bpy.ops.render.render(write_still=True); print("IMAGE", nom, k, "/", n, flush=True)

if __name__ == "__main__": principal()
