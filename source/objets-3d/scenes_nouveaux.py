# Les scènes d'accueil des cinq jeux les plus récents (objets de petits.py). Même usage que scenes.py :
# python scenes_nouveaux.py JEU LARGEUR QUALITE [images]   -> out/scene-JEU/000.png…   (ESSAI=1 : out/essai-JEU, pour regarder quelques images)
import bpy, math, random
from math import pi, sin, cos, exp, radians as R
from mathutils import Vector, Matrix, Euler
from mathutils.geometry import interpolate_bezier
import studio, styles, petits
from studio import cyl, sph, tor, box, ext, rnd, txt, tube, BR, IV
from tank_tire import mat, doux, rebond, vide, famille, montrer
from scenes import scene, P, noeud, lueur, neufs, sous, pivot, halo, lampe, rayons, camera, monde, melange, principal

styles.JEUX["photos"].update(petits.PHOTOS); styles.JEUX["photos"]["la-bombe"] = petits.PHOTOS["bombe"]
def photo(nom): petits.PHOTOS[nom][0](); return list(studio.O)     # l'objet, exactement comme sur la photo du menu
def bosse(x, a, b): return sin(pi * max(0, min(1, (x - a) / (b - a))))
def trait(pts, m, r, parent=None):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; q = c.splines.new("POLY"); q.points.add(len(pts) - 1)
    for a, p in zip(q.points, pts): a.co = (*p, 1)
    c.materials.append(m); o = bpy.data.objects.new("t", c); bpy.context.collection.objects.link(o); o.parent = parent; return o

# ---------- Le menteur : le nez rentre, il fait oui de la tête, bien sérieux… et son nez grandit d'un seul coup ----------
@scene("menteur", 2.9, 1.72, .12)
class Menteur:
    T = 1.60
    def monte(c):
        O = photo("menteur"); E = O[12]; P.update(E=E, rot=E.rotation_euler.copy(), sourcils=[O[3], O[7]], yeux=[O[1], O[5]])
        e = vide("nez", (0, -1.45 + sin(R(86)), -.02 - cos(R(86))), E); e.rotation_euler = (R(86), 0, 0); sous([O[9]], e); P["nez"] = e
    def pose(s, t):
        T = Menteur.T; f = max(0, s - T); court = doux(s, .08, .38); tremble = doux(s, 1.42, 1.56) * (s < T)
        n = 1 - .80 * court + .05 * sin(s * 75) * tremble + (1.30 * (1 - exp(-f / .040) * cos(f * 24)) if f else 0); P["nez"].scale = (1 + .10 * tremble, 1 + .10 * tremble, n)
        oui = .5 - .5 * cos(2 * pi * (s - .46) / .32) if .46 < s < 1.42 else 0; peur = doux(f, 0, .06)      # trois oui
        for o in P["sourcils"]: o.location.z = .05 * court + .13 * peur
        for o in P["yeux"]: o.scale = (1.25, .5, .65 * (1 - .9 * bosse(s, .98, 1.10) + .35 * peur))
        r = P["rot"]; recul = exp(-f * 5) * (f > 0); P["E"].rotation_euler = (r.x + R(20) * oui - R(5) * court * (1 - peur) - R(9) * recul, r.y, r.z + R(1.2) * sin(s * 70) * tremble); P["E"].location = (0, 0, -.07 * oui)

# ---------- Dessin téléphoné : de profil, ça sonne ; son câble s'étend, attrape le crayon et le porte à l'oreille. Ça sonne toujours… il se tourne d'un quart de tour et nous regarde ----------
@scene("dessin-telephone", 3.7, 2.78, .15)
class Telephone:
    A0, B0, C0, D0 = (Vector(v) for v in ((-.92, 0, -.42), (-1.25, -.2, -1.5), (.3, -.3, -1.75), (.2, -.45, -1.1)))
    def monte(c):
        O = photo("dessin-telephone"); E, C = O[21], O[27]; bpy.context.view_layer.update(); P.update(E=E, C=C, fil=O[28], e0=E.matrix_basis.copy(), c0=C.matrix_basis.copy(), le=E.location.copy(), lc=C.location.copy()); E.rotation_mode = "QUATERNION"; n = styles.base_mat("#0c0c0f", .62); noeud(n)["Specular IOR Level"].default_value = .12; O[3].data.materials[0] = O[13].data.materials[0] = n     # le visage reste noir, sans reflet
        m = mat("#fff0c8", .4); lueur(m, "#ffd98a", 1.4); P["ondes"] = []
        for cote in (1, -1):
            for i, r in enumerate((.60, .78, .96)): P["ondes"].append((trait([(cote * (.98 + r * cos(a)), 0, r * sin(a) - .05) for a in [R(-30 + 60 * k / 20) for k in range(21)]], m, .026, E), i))
    def pose(s, t):
        E, C = P["E"], P["C"]; sonne = max(doux(s, a, a + .05) * (1 - doux(s, b, b + .06)) for a, b in ((.12, .56), (.78, 1.16), (1.86, 2.22)))
        # le combiné : de profil, se redresse comme une tête, fait « allô ? », sursaute, puis de face
        lev = doux(s, .60, 1.30); allo = R(5) * sin((s - 1.44) * 15) * doux(s, 1.42, 1.52) * (1 - doux(s, 1.80, 1.90)); pose_ = doux(s, 1.30, 1.44); b = R(-38) - R(50) * lev + allo; face = rebond(s, 2.44, .34, 5, .9)
        tour = Euler((0, 0, R(-45) * lev - R(45) * face)).to_quaternion(); q = tour @ Euler((R(-14) * (1 - lev), b, 0)).to_quaternion(); q = tour @ Euler((R(10) * pose_ * (1 - doux(s, 2.24, 2.44)), 0, 0)).to_quaternion() @ tour.inverted() @ q; q = Euler((R(-10) * min(1, face), 0, 0)).to_quaternion() @ q      # debout, de trois-quarts pendant l'appel (on voit l'oreillette), puis de face
        vib = Euler((0, R(2.6) * sonne * sin(s * 118), 0)).to_quaternion(); E.rotation_quaternion = vib @ q
        g = max(0, min(1, face)); l = melange(P["le"], (.05, 0, .22), lev); l = melange(l, (.22, -.25, .26), g) + Vector((0, 0, .10 * bosse(s, 2.26, 2.44))); E.location = l + Vector((.022 * sin(s * 131), 0, .030 * abs(sin(s * 104)))) * sonne
        # le crayon, au bout du câble : tiré au loin, puis plaqué en biais contre l'oreille
        u, v = doux(s, .62, 1.00), doux(s, .98, 1.36); joue = l + q @ Vector((.72, -.60, -.16)); p = melange(P["lc"], (.55, -1.15, -.95), u); p = melange(p, joue, v) + Vector((0, -.45, 0)) * bosse(s, .98, 1.36) + Vector((0, 0, .16 * bosse(s, .20, .42)))
        an = R(38) + R(6) * u - R(56) * v + allo * v + R(7) * sin(s * 40) * bosse(s, .20, .42); w = doux(s, 2.44, 2.80); p = melange(p, (-.82, -.50, -.30), w); an += R(4) * w; C.location = p; C.rotation_euler = (0, an, 0)
        for o, i in P["ondes"]: k = sonne * (.5 + .5 * sin(s * 34 - i * 1.5)); montrer(o, k > .12); o.data.bevel_depth = .030 * k
        # le fil suit les deux bouts ; de face, il part du bord pour ne pas cacher « l'œil »
        A = Matrix.LocRotScale(E.location, E.rotation_quaternion, E.scale) @ (P["e0"].inverted() @ Telephone.A0).lerp(Vector((-1.36, 0, -.10)), doux(s, 2.40, 2.56)); D = Matrix.LocRotScale(C.location, C.rotation_euler, C.scale) @ (P["c0"].inverted() @ Telephone.D0); B = Telephone.B0 + (A - Telephone.A0); K = Telephone.C0 + (D - Telephone.D0); q = P["fil"].data.splines[0].bezier_points; N = len(q)
        for k in range(N):
            x = k / (N - 1); y = 1 - x; c = y ** 3 * A + 3 * y * y * x * B + 3 * y * x * x * K + x ** 3 * D; w = 3 * y * y * (B - A) + 6 * y * x * (K - B) + 3 * x * x * (D - K); h = math.hypot(w.x, w.z) or 1; nx, nz = -w.z / h, w.x / h; g = 2 * pi * 13 * x; r = .13 * min(1, x * 12, y * 12); q[k].co = (c.x + nx * r * cos(g), c.y + r * sin(g), c.z + nz * r * cos(g))
        for k in q: k.handle_left_type = k.handle_right_type = "AUTO"
# ---------- Sur la même longueur d'onde : le volet cache les zones, l'aiguille part à l'opposé, le volet s'ouvre : 0 point, l'appareil s'affaisse ----------
@scene("longueur-onde", 3.6)
class Onde:
    def volet(a, r=1.235): a = max(.5, a); return [(r * cos(R(a * k / 60)), r * sin(R(a * k / 60))) for k in range(61)] + [(0, 0)]
    def monte(c):
        O = photo("longueur-onde"); G = O[18]; H = O[19]; P.update(G=G, rot=G.rotation_euler.copy(), aig=O[15])
        v = ext(Onde.volet(180), .024, (0, -.362, -.55), petits.L("#c23a9c"), .004); v.parent = G; P["volet"] = v
        l = box((1.22, .030, .035), (.61, -.366, 0), BR(), .008); e = vide("bord", (0, 0, -.55), G); l.parent = e; P["bord"] = e; P["bo"] = l
        e = vide("sol", (0, 0, 1.5 - .97 * .9)); sous([H], e); P["sol"] = e
        z = vide("zero", (0, -.2, 2.86)); m = petits.L("#f3ece0"); lueur(m, "#fff0d0", .15); o = txt("0", .80, .16, (0, 0, 0), m, .04); o.parent = z; P["zero"], P["zo"] = z, o
    def pose(s, t):
        ferme = doux(s, .14, .62); ouvre = doux(s, 1.62, 1.98); a = 180 * ferme * (1 - ouvre); v = P["volet"]; vu = a > .6
        for q, (x, y) in zip(v.data.splines[0].points, Onde.volet(a)): q.co = (x, y, 0, 1)
        montrer(v, vu); montrer(P["bo"], vu and a < 179.5); P["bord"].rotation_euler.y = -R(a)
        triste = doux(s, 2.28, 2.80); choc = bosse(s, 2.06, 2.28); f = max(0, s - 2.80)
        ang = 12 + 14 * doux(s, .70, .86) - 40 * doux(s, .90, 1.10) - 58 * doux(s, 1.14, 1.42) + 2.6 * sin(s * 45) * bosse(s, 1.36, 1.62) - 11 * triste; P["aig"].rotation_euler.y = R(ang)
        k = triste * (1 - .05 * sin(f * 9) * exp(-f * 4)); e = P["sol"]; g = 1 + .035 * bosse(s, .55, .72) - .24 * k + .07 * choc; e.scale = (1 + .10 * k - .03 * choc, 1 + .10 * k - .03 * choc, g); e.rotation_euler = (R(11) * k, R(-6) * k, 0)
        r = P["rot"]; P["G"].rotation_euler = (r.x, r.y, r.z + R(8) * doux(s, .1, .6) - R(4) * k)
        z = rebond(s, 2.02, .30, 5, 1.1); montrer(P["zo"], s > 2.02); P["zero"].scale = (max(.001, z),) * 3; P["zero"].location.z = 2.86 - .30 * k; P["zero"].rotation_euler.y = R(-14) * k

# ---------- Tournoi : un reflet court sur la coupe, l'étoile devient or et brille, les confettis jaillissent ----------
@scene("tournoi", 3.2, 1.62, .14)
class Tournoi:
    T = 1.32; COUL = ("#d08a00", "#c9c0ae", "#a80018", "#d08a00", "#007a38", "#c24000", "#b8005e")
    def monte(c):
        O = photo("tournoi"); E = O[-1]; P.update(E=E, rot=E.rotation_euler.copy(), loc=E.location.copy(), etoile=pivot("etoile", (0, -.72, .55), E, [O[7]])); m = O[7].data.materials[0].copy(); O[7].data.materials[0] = m; P["m"] = m; P["c0"] = tuple(noeud(m)["Base Color"].default_value); P["r0"] = noeud(m)["Roughness"].default_value
        P["ray"] = rayons(12, "#ffe08a", 10, .85, .020, 5); P["halo"] = halo("#ffc84a", 1.3); P["lampe"] = lampe("#fff0cc", .25); P["fond"] = lampe("#ffcf6a", .3); al = random.Random(12); ms = [styles.base_mat(h, .5) for h in Tournoi.COUL]; P["conf"] = []
        for i in range(120):
            if i % 5 == 4: o = trait([(.035 * cos(k * .8), .035 * sin(k * .8), .016 * k) for k in range(16)], ms[i % 7], .010)
            else: o = box((al.uniform(.09, .15), .010, al.uniform(.06, .11)), (0, 0, 0), ms[i % 7], .002)
            a = al.uniform(0, 2 * pi); d = al.uniform(.3, 4.6); P["conf"].append((o, Vector((d * cos(a), d * sin(a) * .8 - .3, al.uniform(1.6, 6.8))), al.uniform(-13, 13), al.uniform(-13, 13), al.uniform(0, .10), Vector((.4 * cos(a), .4 * sin(a), 0)))); montrer(o, False)
    def pose(s, t):
        T = Tournoi.T; f = max(0, s - T); E = P["E"]; or_ = doux(s, .58, .84); x = -2.6 + 5.2 * doux(s, .10, .72); P["lampe"](420 * bosse(s, .10, .72), (x, -2.4, 2.5))
        i = noeud(P["m"]); g = studio.lin("#ffb01c"); i["Base Color"].default_value = [a + (b - a) * or_ for a, b in zip(P["c0"], g)]; i["Metallic"].default_value = or_; i["Roughness"].default_value = P["r0"] + (.16 - P["r0"]) * or_; i["Emission Color"].default_value = studio.lin("#ffae1a"); eclat = max(bosse(s, .62, 1.05), .55 * doux(s, 1.0, 1.3)); i["Emission Strength"].default_value = .22 * eclat
        e = P["etoile"]; k = 1 + .38 * bosse(s, .56, .86) + .20 * or_; e.scale = (k, k, k); e.rotation_euler.y = 2 * pi * doux(s, .50, .92); e.location.y = -.72 - .10 * bosse(s, .50, .92)
        # elle se tasse, tremble, puis tout sort
        tas = doux(s, .98, 1.26) * (1 - doux(s, T - .02, T + .05)); z = 1 - .09 * tas + .13 * exp(-f * 7) * cos(f * 24) * (f > 0); E.scale = (1.22 / math.sqrt(z), 1.22 / math.sqrt(z), 1.22 * z); E.location = P["loc"] + Vector((0, 0, -1.62 * (1 - z) + .22 * bosse(f, 0, .34))); E.rotation_euler = (0, R(1.3) * sin(s * 85) * tas, P["rot"].z + R(6) * doux(s, .1, .9))
        l = monde(e, (.10, -.07, .15)); q = P["ray"]; q.location = l; r = doux(s, .70, .90) * (.28 + .07 * sin(s * 9) + .30 * bosse(s, .72, 1.05)); q.scale = (max(.001, r),) * 3; q.rotation_euler.y = .5 * s; [montrer(o, r > .02) for o in famille(q)]; P["halo"](.40 * eclat, l, 1.0)
        h = monde(E, (0, 0, .75)); P["fond"](260 * exp(-f / .25) * (f > 0), h + Vector((0, -.1, .3)))
        for o, v, w1, w2, d, dep in P["conf"]:
            u = f - d; montrer(o, u > 0)
            if u > 0: y = (1 - exp(-2.6 * u)) / 2.6; o.location = h + dep + v * y - Vector((0, 0, 1.5 * u * u)); o.rotation_euler = (w1 * u, w2 * u, w1 * .6 * u)

# ---------- La bombe : la mèche brûle, « TIC » « TAC » trois fois derrière elle, et tout ralentit quand la flamme arrive ----------
@scene("la-bombe", 3.9, 2.42, .12)
class Bombe:
    COUPS = (.40, .72, 1.04, 1.36, 1.68, 2.00)     # tic, tac, tic, tac, tic, tac
    def monte(c):
        O = photo("bombe"); G = O[22]; P.update(G=G, corps=O[0], meche=O[4], haut=O[23]); bpy.context.view_layer.update(); q = O[4].data.splines[0].bezier_points; l = []
        for a, b in zip(q, list(q)[1:]): l += interpolate_bezier(a.co, a.handle_right, b.handle_left, b.co, 40)[0 if not l else 1:]
        d = [0]
        for a, b in zip(l, l[1:]): d.append(d[-1] + (b - a).length)
        P["ligne"], P["long"] = l, d; O[4].data.bevel_factor_mapping_end = "SPLINE"; P["feu"] = pivot("feu", l[-1], G, [O[5]] + O[7:22:2]); P["lampe"] = lampe("#ffb03a", .08); P["halo"] = halo("#ffb84a", .8); m = O[0].data.materials[0]; P["m"] = m; noeud(m)["Emission Color"].default_value = studio.lin("#ff3a10")
        e = vide("sol", (0, 0, .5)); sous([O[23]], e); P["sol"] = e; jaune = styles.base_mat("#d08a00", .55); noir = mat("#1c0803", .5); P["mots"] = []
        for mot, x, z, a in (("TIC", -.98, 2.80, -13), ("TAC", .98, 3.08, 11)):
            v = vide(mot, (x, 1.3, z)); n = len(studio.O); txt(mot, .76, .16, (0, 0, 0), jaune, .035); txt(mot, .76, .10, (.05, .12, -.06), noir, .085)
            for o in neufs(n): o.parent = v
            P["mots"].append((v, neufs(n), R(a)))
        al = random.Random(4); m = mat("#fff0b0", .5); lueur(m, "#ffb52e", 9); P["etinc"] = []
        for i in range(22): o = sph(.016, (0, 0, 0), m); studio.O.pop(); P["etinc"].append((o, al.uniform(0, .3), Vector((al.uniform(-1.3, 1.3), al.uniform(-1.4, .2), al.uniform(.2, 1.9)))))
    def pose(s, t):
        v = doux(t, .05, .75); camera(melange((0, -9.4, 2.9), (0, -10.9, 3.25), v), melange((0, 0, 1.35), (0, 0, 1.50), v))      # la vue recule : les mots restent sous les boutons du haut
        reste = 1 - .80 * max(0, min(1, (s - .12) / 2.55)); L = P["long"]; x = reste * L[-1]; k = next(i for i in range(1, len(L)) if L[i] >= x - 1e-9); p = P["ligne"][k - 1].lerp(P["ligne"][k], (x - L[k - 1]) / (L[k] - L[k - 1])); P["meche"].data.bevel_factor_end = reste
        fin = doux(s, 2.05, 2.75); e = P["feu"]; e.location = p; v = 1 + .16 * sin(s * 47) + .10 * sin(s * 83) + .45 * fin if s > .02 else 1; e.scale = (v,) * 3; e.rotation_euler.y = s * 5; w = monde(e, (0, 0, 0)); P["lampe"](32 * v * doux(s, 0, .2), w + Vector((0, -.25, .1))); P["halo"](.45 * v * doux(s, 0, .2), w, .55 + .35 * fin)
        choc = 0
        for i, c in enumerate(Bombe.COUPS): f = s - c; choc += (exp(-f * 9) * sin(f * 26) * (f > 0)) * (.8 + .12 * i)
        g = 1 - .085 * choc + .05 * fin; e = P["sol"]; e.scale = (1 + .055 * choc + .05 * fin, 1 + .055 * choc + .05 * fin, g); e.rotation_euler.y = R(2.6) * choc * (1 if s < 1.04 or 1.36 < s < 1.68 else -1); noeud(P["m"])["Emission Strength"].default_value = .13 * fin + .02 * max(0, choc)
        for j, (v, l, a) in enumerate(P["mots"]):
            deb = [c for c in Bombe.COUPS[j::2] if c <= s]; montrer_ = bool(deb); q = 0
            if deb:
                f = s - deb[-1]; n = len(deb); q = rebond(s, deb[-1], .24, 5, 1.2); garde = n == 3; q *= 1 if garde else 1 - doux(f, .30, .44); q *= .84 + .10 * n
            [montrer(o, montrer_ and q > .02) for o in l]; v.scale = (max(.001, q),) * 3; v.rotation_euler.y = a * (1 if len(deb) % 2 else .45) + R(2) * sin(s * 30) * fin
        for o, d, vit in P["etinc"]: u = (s + d) % .3; montrer(o, s > .1); o.location = w + vit * u - Vector((0, 0, 3.2 * u * u)); o.scale = (max(.001, 1 - u / .3),) * 3

if __name__ == "__main__": principal()