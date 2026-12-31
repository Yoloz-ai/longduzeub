// Les scènes du village pour les rôles qui ne sont ni des loups, ni la sorcière, la voyante, le chasseur, le garde ou Cupidon (ceux-là sont dans decor.js). Chargé juste avant decor.js, qui lui prête ses outils (V).
// Comme decor.js : écrit pour de vieux navigateurs de TV, seuls transform et opacity bougent, les places sont en % de l'image du village.
// Règles : chacun a sa propre entrée (voir LIEUX) ; personne n'apparaît au milieu du décor ; la scène est la même quoi qu'il choisisse ; une fois sur deux, la version drôle.
(function () {
  "use strict";
  var R = window.VillageRoles = { planches: {}, scenes: {}, derniere: null };
  // Les planches (source/objets-3d/rodeurs.py puis source/decor-loup/23-rodeurs.py, qui affiche ces lignes). Le sens de chaque case est noté dans rodeurs.py. 0 à 4 : il tourne, de profil gauche à face.
  R.planches = {
    renard: { r: 1.065, x: .535, y: .976, t: .037, rangs: 5 },
    "poule-calme": { r: .903, x: .468, y: .963, t: .074, rangs: 2 },
    detective: { r: .913, x: .630, y: .975, t: .057, rangs: 4 },
    trappeur: { r: 1.045, x: .549, y: .973, t: .038, rangs: 4 },
    assassin: { r: .700, x: .544, y: .976, t: .033, rangs: 4 }
  };
  // Sur le téléphone, la barre « Ma carte » cache tout ce qui est sous 91,4 % : personne ne pose le pied plus bas.
  // Par où chacun arrive, et où il joue. h : sa taille tout devant, en % de la hauteur. nuit : le rond de lumière. Un 3e chiffre dans un point impose la taille (toits, gros plan).
  var FORET = { tv: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [44.8, 71.4], [44.6, 76]], tel: [[40, 56.6], [46.5, 58], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 71.6], [38, 73.4], [30.6, 78.5]] };
  var LIEUX = {
    // le renard : le sentier de la forêt. "portes" : [où il s'arrête, tourné vers la droite ?]
    renard: {
      tv: { h: 15, poule: 6, nuit: [55, 80, .62, .6], foret: FORET.tv, portes: [[[33.8, 79], 0], [[75.6, 82], 1], [[85.4, 89], 1]], fin: [68, 92.5], pond: [[106, 94], [84, 92], [66, 90.5]], guet: [48, 88], prise: [61.6, 91], gros: [1.8, 63, 86] },
      tel: { h: 10, poule: 4.2, nuit: [48, 84, 1.1, .34], foret: FORET.tel, portes: [[[27, 84.8], 0], [[17, 89.8], 0], [[77, 89.8], 1]], fin: [78, 90.2], pond: [[116, 91], [96, 90.8], [87, 90.4]], guet: [73.4, 80], prise: [74, 89.6], gros: [1.35, 84, 91], retour: [[54, 71.6], [54.4, 68], [48, 64.4], [54.2, 60.8], [48.8, 57.9], [46.5, 58], [40, 56.6]] }
    },
    // le détective : le bord droit
    detective: {
      tv: { h: 17, nuit: [70, 84, .5, .55], entre: [[106, 95.5], [80.5, 93.5]], traces: [[75.6, 93.6], [68.4, 92.2]], ici: [73.4, 92.4], pres: [70, 94.4], gros: [2.3, 78, 96] },
      tel: { h: 11.4, nuit: [74, 86, .9, .3], entre: [[118, 90.6], [99, 90.6]], traces: [[81.6, 90.6], [73.8, 88.8]], ici: [84, 90.2], pres: [79, 91], gros: [2.2, 100, 93] }
    },
    // le trappeur : le bord gauche
    trappeur: {
      tv: { h: 17, nuit: [36, 84, .5, .55], entre: [[-7, 96], [14, 95], [31, 91]], piege: [39.4, 92], ecart: [30, 90.4], drole: { fin: [38, 91], piege: [46.4, 92], ecart: [30.4, 90.4], panneau: [38.6, 90.8] }, gros: [1.6, 38, 86] },
      tel: { h: 11.4, nuit: [46, 73, .9, .28], entre: [[-18, 90.8], [2, 90.4], [20, 88], [27, 80], [32, 74], [42, 72]], piege: [52.6, 71.6], ecart: [40.4, 72.2], vue: [1.9, 45, 64], drole: { fin: [45, 71.8], piege: [57, 71.4], ecart: [35.6, 72.4], panneau: [46.6, 72] }, gros: [2.1, 43, 64] }
    },
    // l'assassin : les toits, de la droite vers la gauche, en passant devant la lune. "faite" : le bord des toits où il court ; "loin" : le toit d'en face ; "lune" : le haut du saut
    assassin: {
      tv: { h: 17, k: .62, nuit: [52, 42, .9, .9], faite: [[104, 23.6], [96, 21], [89.4, 18.6]], guet: [80.6, 36.8], bord: [77.2, 35.9], lune: 24.6, loin: [30.6, 42.6], fuite: [[27, 44], [23.4, 52]], gros: [1.7, 80, 34], chute: [73.4, 88.4], sort: [[50, 91], [20, 95], [-9, 97]] },
      tel: { h: 11.4, k: .72, nuit: [52, 40, 1.6, .7], faite: [[112, 25], [100, 28.8], [91.6, 33.4]], guet: [85.6, 33], bord: [80.9, 32.7], lune: 17.4, loin: [24.6, 34.4], fuite: [[15, 36], [8, 42]], gros: [1.5, 80, 34], chute: [77, 90.4], sort: [[96, 90.8], [120, 91]] }
    }
  };

  // ---- La troupe : des gestes qui se suivent. Un geste est une fonction à qui l'on passe la suite.
  function theatre(V, A) {
    var S = V.plateau(A.nuit), T = { S: S, drap: null, bouger: V.bouger }, a = S.a, L = V.L, H = V.H;
    // les acteurs sont pleins tout de suite, seule la pénombre monte doucement
    S.g.style.transition = "none"; S.g.style.opacity = 1; if (S.g.animate) V.anime(S.g.firstChild, [{ opacity: 0 }, { opacity: 1 }], 1200); S.fuir = function () { S.g.style.transition = S.g.style.opacity = ""; return 0; };
    // "drap" : tout ce qui y est passe derrière les maisons, l'arbre et le puits
    T.fond = function () { if (!T.drap) { T.drap = V.fond(S.g); S.g.insertBefore(T.drap, S.scene); } return T.drap; };
    T.acteur = function (nom, h, ou, cache) {
      var p = V.acteur(nom, h, cache ? T.fond() : S.scene), o = p.F.x * 100 + "% " + p.F.y * 100 + "%"; p.h = h; p.bat = 0; p.pos = ou; p.droite = false; p.P.d.style.webkitTransformOrigin = p.P.d.style.transformOrigin = o;
      V.poser(p, ou[0], ou[1], ou[2]); p.d.style.zIndex = Math.round(ou[1]); T.mets(p, 0); p.d.offsetWidth; return p;   // la lecture force sa première place, sinon le premier trajet serait sauté
    };
    T.mets = function (p, k) { V.voir(p, k); if (p.porte) p.porte(k); };
    T.cote = function (p, d) { p.droite = d; V.bouger(p.s, d ? "scaleX(-1)" : "none"); };
    T.sortir = function (p) { S.scene.appendChild(p.d); };
    // le corps s'écrase et se détend à chaque nouvelle pose, autour de son socle
    T.souple = function (p, f) { f = f || 1; V.anime(p.P.d, [{ transform: "scale(" + (1 + .035 * f) + "," + (1 - .05 * f) + ")" }, { transform: "scale(" + (1 - .015 * f) + "," + (1 + .025 * f) + ")", offset: .55 }, { transform: "none" }], 260, { fill: "none", easing: "ease-out" }); };
    // il se retourne en passant par la face
    function vire(p, d, fin) {
      if (p.droite === d) return fin(); var l = [1, 2, 3, 4, 4, 3, 2, 1], n = ++p.bat;
      l.forEach(function (k, i) { a(i * 32, function () { if (p.bat !== n) return; if (i === 4) T.cote(p, d); T.mets(p, k); }); }); a(l.length * 32, fin);
    }
    T.vire = function (p, d) { return function (fin) { vire(p, d, fin); }; };
    function tourner(p, l, ms) { var n = ++p.bat, i = 0; (function pas() { if (p.bat !== n) return; T.mets(p, l[i++ % l.length]); a(ms, pas); })(); }
    // Au téléphone, le puits touche presque la barre « Ma carte » : pas de place devant lui, on en fait donc le tour par derrière.
    function autour(x, y, r) {
      if (V.plan === "tv") return V.contourner(x, y, r); var w = r * 1.25 * H / L, g = 37.5 - w, d = 65.5 + w, G = [g - .1, 73], D = [d + .1, 73], l = [[y], [G, y], [D, y], [G, D, y], [D, G, y]], i, j, u, v, q, s, ok;
      for (i = 0; i < l.length; i++) { ok = true; q = x; for (j = 0; ok && j < l[i].length; j++) { s = l[i][j]; for (u = 0; u <= 40; u++) { v = q[0] + (s[0] - q[0]) * u / 40; if (v > g && v < d && q[1] + (s[1] - q[1]) * u / 40 > 75.6) { ok = false; break; } } q = s; } if (ok) return l[i]; } return [y];
    }
    // il avance. o.pas : les cases de sa marche ; o.lent : millisecondes pour parcourir sa propre taille ; o.cadence : le temps d'une case ; o.presse : petits bonds rapides ; o.glisse : sans bond ; o.libre : le puits ne compte pas
    T.va = function (p, l, o) {
      o = o || {}; return function (fin) {
        var i = 0; p.i.className = "geste";
        (function pas() {
          if (i >= l.length) { p.bat++; p.i.className = "geste"; return fin(); }
          var b = l[i], q = b, c, dx, dy, t, k0 = p.pos[2] || V.taille(p.pos[1]), k1;
          if (!o.libre && !b[2] && p.d.parentNode === S.scene) { c = autour(p.pos, b, p.h * .2); if (c.length > 1) q = c[0]; else i++; } else i++;
          dx = (q[0] - p.pos[0]) * L / 100; dy = (q[1] - p.pos[1]) * H / 100; k1 = q[2] || V.taille(q[1]); t = 60 + Math.sqrt(dx * dx + dy * dy * 3) / (p.px * (k0 + k1) / 2) * (o.lent || 300);
          vire(p, Math.abs(dx) < p.px * .06 || o.face ? p.droite : dx > 0, function () {
            tourner(p, o.pas || [5, 6], o.cadence || 300); p.i.className = o.glisse ? "geste" : "geste saute" + (o.presse ? " presse" : ""); V.duree(p.d, t); V.duree(p.o, t); p.d.style.zIndex = Math.round(Math.max(q[1], p.pos[1])); V.poser(p, q[0], q[1], q[2]); p.pos = q; a(t, pas);
          });
        })();
      };
    };
    // une suite de cases, l'une après l'autre ; un nombre seul tient "ms", [case, durée] la sienne
    T.poses = function (p, l, ms) { return function (fin) { var i = 0, n = ++p.bat; p.i.className = "geste repos"; (function pas() { if (p.bat !== n) return; if (i >= l.length) return fin(); var c = l[i++], k = c.length ? c[0] : c; T.mets(p, k); if (!(c.length && c[2])) T.souple(p); a(c.length ? c[1] : ms, pas); })(); }; };
    // il passe d'un profil à la face, ou l'inverse
    T.face = function (p, retour) { return T.poses(p, (retour ? [3, 2, 1, 0] : [1, 2, 3]).map(function (k) { return [k, 42, 1]; }), 42); };
    T.dit = function (fn, ms) { return function (fin) { fn(); a(ms || 1, fin); }; };
    T.attend = function (ms) { return function (fin) { a(ms, fin); }; };
    T.suite = function (l, fin) { var i = 0; (function pas() { if (i >= l.length) return fin && fin(); l[i++](pas); })(); };
    T.ensemble = function () { var l = arguments; return function (fin) { var n = l.length, i; function un() { if (!--n) fin(); } for (i = 0; i < l.length; i++) T.suite(l[i], un); }; };
    // il reste là, vivant, jusqu'à la fin de l'appel
    T.reste = function (p, l, ms) { return function (fin) { p.i.className = "geste repos"; tourner(p, l, ms || 1500); fin(); }; };
    T.son = function (n) { return T.dit(function () { V.son(n); }, 1); };
    // Un objet : sa hauteur en % du village, sa largeur en proportion. la() donne l'image d'une animation : x, y en % du village (le milieu de l'objet), angle, taille, opacité.
    T.objet = function (contenu, h, r, parent) {
      var d = V.boite("objet", parent || S.scene), hp = h * H / 100, i; d.style.width = hp * r + "px"; d.style.height = hp + "px"; if (contenu.charAt(0) === "<") d.innerHTML = contenu; else { i = V.image(contenu + ".png", d); i.style.width = "100%"; i.style.height = "100%"; } d.l = hp * r; d.h = hp; return d;
    };
    T.la = function (o, x, y, r, k, op, plus) { var f = { transform: "translate(" + (x * L / 100 - o.l / 2) + "px," + (y * H / 100 - o.h / 2) + "px) rotate(" + (r || 0) + "deg) scale(" + (k === undefined ? 1 : k) + ")", opacity: op === undefined ? 1 : op }, i; for (i in plus || {}) f[i] = plus[i]; return f; };
    // un objet tenu : sa place dépend de la case montrée, en % de la case [x, y, angle, taille]
    T.tient = function (p, o, places) { p.i.appendChild(o); p.porte = function (k) { var m = places[k] || places.sinon; V.bouger(o, "translate(" + (m[0] * p.l / 100 - o.l / 2) + "px," + (m[1] * p.c / 100 - o.h / 2) + "px) rotate(" + (m[2] || 0) + "deg) scale(" + (m[3] || 1) + ")"); }; p.porte(p.k); };
    // où se trouve, en % du village, un point de la case (x, y en %)
    T.point = function (p, x, y) { var k = p.pos[2] || V.taille(p.pos[1]), dx = (x / 100 - p.F.x) * p.l * k * (p.droite ? -1 : 1), dy = (y / 100 - p.F.y) * p.c * k; return [p.pos[0] + dx / L * 100, p.pos[1] + dy / H * 100]; };
    T.poussiere = function (x, y, h, n) { V.gerbe(S, "poussiere", n || 6, x * L / 100, y * H / 100, h * 1.1, h * .3, h * .2, 480); };
    T.gros = function (g, ms) { return T.dit(function () { V.camera(S, g[0], g[1], g[2], ms || 900); }, 1); };
    T.large = function (ms) { return T.dit(function () { V.camera(S, 1, 50, 50, ms || 900); }, 1); };
    return T;
  }
  // Déclare une scène : "pret" [normale, drôle] : quand le choix peut apparaître ; "pose" : ce qu'on voit si l'écran arrive après ; "joue" : la scène.
  function scene(nom, pret, pose, joue) {
    R.scenes[nom] = { pret: pret, jouer: function (V, vite, drole) {
      var A = LIEUX[nom][V.plan], T = theatre(V, A), t = Date.now(); if (V.calme || vite || !T.S.g.animate) return pose(T, A, V.calme || !T.S.g.animate);
      T.S.a(450, function () { T.suite(joue(T, A, !!drole, V), function () { R.derniere = { nom: nom, drole: !!drole, ms: Date.now() - t }; }); });
    } };
  }

  // ---- Le renard. Il flaire trois portes ; ou une seule, puis il sent la poule et oublie sa mission.
  var GUEULE = { 18: [24, 54], 19: [35, 43], 20: [34, 46], 21: [44, 48], 22: [47, 47], sinon: [34, 46] };
  scene("renard", [12200, 17000], function (T, A, fixe) { var p = T.acteur("renard", A.h, A.fin); T.mets(p, 11); if (!fixe) T.reste(p, [11, 4, 12, 4], 1100)(function () {}); }, function (T, A, drole) {
    var p = T.acteur("renard", A.h, A.foret[0]), q, trotte = { pas: [5, 6], lent: 170, cadence: 190, presse: 1 };
    function flaire(n, trouve) { var d = A.portes[n]; return [T.va(p, [d[0]], trotte), T.vire(p, !!d[1]), T.poses(p, [[7, 260], [8, 150], [7, 150], [8, 150], [7, 150], [8, 240]]), T.poses(p, trouve ? [[10, 620]] : [[9, 420]])]; }
    if (!drole) return [T.va(p, A.foret.slice(1), trotte)].concat(flaire(0), flaire(1), flaire(2, true), [T.va(p, [A.fin], { pas: [23, 24], lent: 210, cadence: 240 }), T.face(p), T.reste(p, [11, 4, 12, 4], 1100)]);
    q = T.acteur("poule-calme", A.poule, A.pond[0]);
    function mord() { T.mets(p, 18); T.poussiere(q.pos[0], q.pos[1], p.px * .3, 5); q.bat++; q.o.style.display = "none"; q.i.className = "geste"; p.i.appendChild(q.d); q.d.style.webkitTransition = q.d.style.transition = "none"; T.mets(q, 5); p.porte = function (k) { var m = GUEULE[k] || GUEULE.sinon; T.bouger(q.d, "translate(" + m[0] * p.l / 100 + "px," + (m[1] * p.c / 100 + q.px * .84) + "px)"); }; p.porte(18); }
    return [T.ensemble([T.va(p, A.foret.slice(1), trotte)].concat(flaire(0, true)), [T.va(q, A.pond.slice(1), { pas: [0, 7], lent: 165, cadence: 230 }), T.poses(q, [[1, 300], [8, 500]])]),
      T.vire(p, true), T.poses(p, [[13, 420], [14, 260], [13, 300]]), T.va(p, [A.guet], { pas: [23, 24], lent: 260, cadence: 260 }), T.poses(p, [[17, 420]]), T.va(p, [A.prise], { pas: [17], lent: 420, glisse: 1, libre: 1 }), T.poses(p, [[17, 460]]), T.gros(A.gros, 420), T.dit(mord, 420),
      T.poses(p, [[19, 260], [20, 220]]), T.dit(function () { T.mets(q, 2); }, 1), T.poses(p, [[21, 700]]), T.dit(function () { T.mets(q, 3); }, 170), T.dit(function () { T.mets(q, 2); }, 1), T.poses(p, [[22, 760]]), T.large(700),
      T.va(p, A.retour || A.foret.slice().reverse(), { pas: [19, 20], lent: 165, cadence: 210, presse: 1 }), T.dit(function () { p.d.style.opacity = 0; }, 350)];
  });

  // ---- Le détective. Il compare deux traces à la loupe ; ou il nous remarque et vient nous examiner.
  var LOUPE = { 0: [16, 62, -14], 1: [16, 62, -14], 2: [18, 62, -12], 3: [20, 62, -10], 4: [20, 62, -10], 5: [22, 90, 28], 6: [27, 92, 24], 7: [24, 62, -10], 8: [22, 62, -8], 9: [18, 64, -14], 10: [17, 63, -8], 11: [15, 52, -20], 12: [49.5, 53, 0, 1], 13: [58, 52, 6, 1], 14: [17, 62, -12], 15: [10, 66, -14], 16: [12, 68, -8], 17: [16, 64, -16], 18: [22, 62, -6], 19: [20, 66, -10], sinon: [18, 62, -12] };
  function semelles(patte) {
    var s = "<svg viewBox='0 0 120 40' width='100%' height='100%'><g fill='#1c1730' opacity='.62'>", i, x, y;
    for (i = 0; i < 3; i++) { x = 20 + i * 38; y = i % 2 ? 27 : 13; s += patte ? "<ellipse cx='" + x + "' cy='" + y + "' rx='8' ry='4.6'/><circle cx='" + (x - 9) + "' cy='" + (y - 4.5) + "' r='2.7'/><circle cx='" + (x - 3.4) + "' cy='" + (y - 7) + "' r='2.9'/><circle cx='" + (x + 3.4) + "' cy='" + (y - 7) + "' r='2.9'/><circle cx='" + (x + 9) + "' cy='" + (y - 4.5) + "' r='2.7'/>" : "<ellipse cx='" + (x - 3) + "' cy='" + y + "' rx='9' ry='4.4'/><ellipse cx='" + (x + 10.5) + "' cy='" + y + "' rx='3.8' ry='3.4'/>"; }
    return s + "</g></svg>";
  }
  scene("detective", [9000, 12500], function (T, A, fixe) { var p = T.acteur("detective", A.h, A.ici); T.tient(p, T.objet("loupe", A.h * .46, .625, p.i), LOUPE); T.mets(p, 9); if (!fixe) T.reste(p, [9, 4, 10, 4], 1300)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("detective", A.h, A.entre[0]), g = T.objet("loupe", A.h * .46, .625, p.i), t, i, oeil, iris, paupiere; T.tient(p, g, LOUPE);
    for (i = 0; i < 2; i++) { t = T.objet(semelles(i), A.h * (V.plan === "tv" ? .24 : .12), 3, T.S.scene); t.style.zIndex = 1; V.bouger(t, T.la(t, A.traces[i][0] - (V.plan === "tv" ? 2.2 : 0), A.traces[i][1]).transform); }
    function devant(n) { return [A.traces[n][0] + (V.plan === "tv" ? 2.6 : 11), A.traces[n][1]]; }
    var debut = [T.va(p, [A.entre[1]], { pas: [15, 16], lent: 330, cadence: 320 }), T.va(p, [devant(0)], { pas: [16], lent: 420 }), T.poses(p, [[5, 620], [6, 520], [5, 420]])];
    if (!drole) return debut.concat([T.va(p, [devant(1)], { pas: [16], lent: 330 }), T.poses(p, [[6, 480], [5, 520]]), T.poses(p, [[2, 60, 1], [9, 620], [10, 560], [7, 520], [8, 520], [7, 380], [8, 380]]), T.son("revele"), T.poses(p, [[11, 760], [14, 700]]), T.reste(p, [9, 4, 10, 4], 1300)]);
    // l'oeil énorme, derrière le verre : il suit ce qu'il regarde, et cligne
    g.style.overflow = "visible"; oeil = V.boite("objet", g); oeil.innerHTML = "<svg viewBox='0 0 100 100' width='100%' height='100%'><defs><clipPath id='verre'><circle cx='50' cy='50' r='50'/></clipPath></defs><g clip-path='url(#verre)'><circle cx='50' cy='50' r='50' fill='#efe3e6'/><g class='iris'><circle cx='50' cy='52' r='27' fill='#5d3a2c'/><circle cx='50' cy='52' r='20' fill='#7b5038'/><circle cx='50' cy='52' r='13' fill='#1b1420'/><circle cx='42' cy='43' r='5.5' fill='#fff'/></g><g class='paupiere'><path d='M-6 -90H106V14Q50 -6 -6 14Z' fill='#c98a74'/><path d='M-6 14Q50 -6 106 14' fill='none' stroke='#33222b' stroke-width='6'/></g></g></svg>";
    oeil.style.width = g.l * .74 + "px"; oeil.style.height = g.l * .74 + "px"; oeil.style.left = g.l * .13 + "px"; oeil.style.top = g.l * .13 + "px"; oeil.style.opacity = 0; oeil.style.zIndex = -1; iris = oeil.querySelector(".iris"); paupiere = oeil.querySelector(".paupiere");
    function voit(x, y, ms) { return T.dit(function () { iris.style.transition = "transform " + (ms || 160) + "ms ease-out"; iris.style.transform = "translate(" + x + "px," + y + "px)"; }, 1); }
    function cligne() { V.anime(paupiere, [{ transform: "none" }, { transform: "translateY(92px)", offset: .4 }, { transform: "translateY(92px)", offset: .55 }, { transform: "none" }], 260, { fill: "none" }); }
    return debut.concat([T.poses(p, [[2, 70, 1], [17, 760], [18, 620]]), T.son("effleure"),
      T.ensemble([T.va(p, [A.pres], { pas: [4, 18], lent: 520, cadence: 330, face: 1 }), T.poses(p, [[18, 420], [4, 300]])], [T.gros(A.gros, 1500), T.attend(1450)]), T.poses(p, [[19, 300]]), T.dit(function () { oeil.style.opacity = 1; }, 1), T.poses(p, [[12, 620]]), voit(-16, 4), T.attend(420), voit(17, 6), T.attend(420), voit(0, 0), T.dit(cligne, 420), T.dit(cligne, 380), T.poses(p, [[13, 420]]), voit(8, 16), T.attend(520), voit(0, -4), T.dit(cligne, 460),
      T.dit(function () { oeil.style.opacity = 0; }, 1), T.poses(p, [[14, 700]]), T.large(1500), T.poses(p, [[4, 420], [10, 620], [9, 420]]), T.reste(p, [9, 4, 10, 4], 1300)]);
  });

  // ---- Le trappeur. Il cache son piège sous des feuilles ; ou il plante à côté une pancarte qui dit le contraire.
  var PORTE = { 5: [6, 74, -8], 6: [6, 76, 6], sinon: [8, 76, 0] }, MAILLET = { 14: [2, -14, -30], 15: [-16, 19, -92], sinon: [6, 10, -40] };
  function feuille(c) { return "<svg viewBox='0 0 40 24' width='100%' height='100%'><path d='M2 13Q12 -2 26 4Q36 8 38 13Q28 24 14 21Q6 19 2 13Z' fill='" + c + "'/><path d='M3 13Q20 11 37 13' stroke='#2b2036' stroke-opacity='.45' stroke-width='1.8' fill='none'/></svg>"; }
  function planche(texte) { return "<svg viewBox='0 0 200 190' width='100%' height='100%'><rect x='91' y='70' width='18' height='120' rx='3' fill='#5a3a34'/><path d='M8 14L192 6L194 92L6 98Z' fill='#8a5a44'/><path d='M8 14L192 6L192 15L8 24Z' fill='#a06d52'/><path d='M7 60L193 53' stroke='#6d4538' stroke-width='3'/><circle cx='100' cy='20' r='4' fill='#3a2a34'/><circle cx='100' cy='86' r='4' fill='#3a2a34'/>" + (texte ? "<g fill='#2a1c28' font-family='Georgia,serif' font-weight='700' font-size='29' text-anchor='middle' transform='rotate(-2.2 100 50)'><text x='100' y='47'>Ceci n’est</text><text x='100' y='78'>pas un piège</text></g>" : "") + "</svg>"; }
  scene("trappeur", [9100, 10500], function (T, A, fixe) { var p = T.acteur("trappeur", A.h, A.ecart); T.cote(p, true); T.mets(p, 16); if (!fixe) T.reste(p, [16, 4, 17, 4], 1400)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("trappeur", A.h, A.entre[0]), ph = A.h * .2, pg = T.objet("piege0", ph, 2.342, p.i), D = drole ? A.drole : A, pi = D.piege, ec = D.ecart, k = V.taille(pi[1]), Q = V.plan === "tv" ? 1 : k, sol, dos, bois, m, n = 0; T.cote(p, true); T.tient(p, pg, PORTE);
    // le piège passe de ses mains au sol, sans saut
    function poser() { var ici = T.point(p, PORTE[5][0], PORTE[5][1]); p.porte = null; pg.style.display = "none"; sol = T.objet("piege0", ph * k, 2.342); sol.style.zIndex = Math.round(pi[1]) - 1; V.anime(sol, [T.la(sol, ici[0], ici[1], 8), T.la(sol, pi[0], pi[1] - ph * k * .4, 0)], 520, { easing: "ease-in" }); }
    var debut = [T.va(p, drole ? A.entre.slice(1, -1).concat([D.fin]) : A.entre.slice(1), { pas: [5, 6], lent: 330, cadence: 340 }), T.dit(poser, 1), T.poses(p, [[7, 520]]), T.dit(function () { T.poussiere(pi[0], pi[1], p.px * .3 * Q, 5); }, 1), T.poses(p, [[8, 360], [7, 300], [9, 560]]), T.son("clic"), T.poses(p, [[8, 260], [7, 260]])];
    function pluie() { var C = ["#7d4a3c", "#96604a", "#5c5a3e", "#6d6c48", "#84503f"], i, f, d, x, y; for (i = 0; i < 18; i++) { f = T.objet(feuille(C[i % 5]), A.h * Q * (.06 + i % 3 * .011), 1.67); f.style.zIndex = Math.round(A.piege[1]); d = T.point(p, 12, 78); x = A.piege[0] + (((i * 7) % 18) / 17 * 2 - 1) * A.h * Q * .2 * V.H / V.L; y = A.piege[1] - (.03 + (i * 11 % 18) / 17 * .1 * (1 - Math.abs((i * 7) % 18 / 17 * 2 - 1) * .7)) * A.h * Q; V.anime(f, [T.la(f, d[0], d[1], i * 50, .4, 0), T.la(f, (d[0] + x) / 2, y - A.h * Q * (.34 + i % 3 * .08), i * 50 + 120, 1, 1, { offset: .4 }), T.la(f, x, y, i * 47 % 130 - 65, 1, 1)], 560 + i % 4 * 60, { delay: i * 52, easing: "ease-in-out" }); } }
    if (!drole) return debut.concat(A.vue ? [T.gros(A.vue, 900)] : [], [T.dit(pluie, 1), T.poses(p, [[8, 330], [7, 330], [8, 330], [7, 420]]), T.son("effleure"), T.va(p, [A.ecart], { pas: [19], lent: 420, face: 1 }), T.poses(p, [[10, 560], [11, 560], [10, 320], [12, 900]]), T.large(1000), T.reste(p, [16, 4, 17, 4], 1400)]);
    // la pancarte : il la portait sur l'épaule, le côté écrit se découvre quand il la plante
    var ch = A.h * .74 * Q, P = D.panneau; dos = T.objet(planche(false), ch / Q * .8, 1.05, p.i); p.i.insertBefore(dos, p.i.firstChild); V.bouger(dos, "translate(" + (p.l * .62 - dos.l / 2) + "px," + (p.c * .3 - dos.h / 2) + "px) rotate(38deg)");
    function planter() { var ici = T.point(p, 62, 30); dos.style.display = "none"; bois = T.objet(planche(true), ch, 1.05); bois.style.zIndex = Math.round(P[1]) - 1; V.anime(bois, [T.la(bois, ici[0], ici[1], -38, .8 * V.taille(p.pos[1]) / Q), T.la(bois, P[0], P[1] - ch * .62, 10, 1, 1, { offset: .7 }), T.la(bois, P[0], P[1] - ch * .56, 5, 1)], 620, { easing: "ease-in-out" }); }
    function sortir() { m = T.objet("maillet", A.h * .5, .475, p.i); T.tient(p, m, MAILLET); }
    function coup() { n++; V.son("impact"); var y = P[1] - ch * (.56 - n * .045), r = [5, -4, 2, 0][n]; V.anime(bois, [T.la(bois, P[0], y - ch * .045, [5, 5, -4, 2][n], 1), T.la(bois, P[0], y + ch * .012, r, 1, 1, { offset: .4 }), T.la(bois, P[0], y, r, 1)], 200); T.poussiere(P[0], P[1], p.px * .3 * Q, 6); }
    function tape(ms) { return [T.poses(p, [[14, ms]]), T.dit(coup, 1), T.poses(p, [[15, 210]])]; }
    return debut.concat([T.va(p, [ec], { pas: [19], lent: 330, face: 1 }), T.dit(planter, 1), T.poses(p, [[7, 420], [8, 300]]), T.gros(A.gros), T.dit(sortir, 1)], tape(430), tape(330), tape(330), [T.dit(function () { p.porte = null; m.style.display = "none"; }, 1), T.face(p), T.poses(p, [[13, 620], [12, 860], [16, 700]]), T.large(1000), T.reste(p, [16, 4, 17, 4], 1400)]);
  });

  // ---- L'assassin. Une ombre de toit en toit, une lame, un saut devant la lune ; ou une tuile glisse, il tombe, se relève et file.
  scene("assassin", [7200, 6700], function () {}, function (T, A, drole, V) {
    var haut = function (q) { return [q[0], q[1], A.k]; }, p = T.acteur("assassin", A.h, haut(A.faite[0])), g, court = { pas: [5, 6], lent: 105, cadence: 110, glisse: 1, libre: 1 }, L = V.L, H = V.H; p.o.style.display = "none";
    // un bond en cloche, d'un point à l'autre ; "sommet" : la hauteur du plus haut point, en % du village
    function bond(b, sommet, ms, poses, tour) { return function (fin) { var de = p.pos, P = [], n, u, x, y, k, f = (Math.sqrt(Math.max(1, de[1] - sommet)) / (Math.sqrt(Math.max(1, de[1] - sommet)) + Math.sqrt(Math.max(1, b[1] - sommet)))); T.cote(p, b[0] > de[0]); p.bat++; p.i.className = "geste"; T.mets(p, poses[0]);
      for (n = 0; n <= 20; n++) { u = n / 20; x = de[0] + (b[0] - de[0]) * u; y = sommet + (u < f ? (de[1] - sommet) * Math.pow(1 - u / f, 2) : (b[1] - sommet) * Math.pow((u - f) / (1 - f), 2)); k = (de[2] || V.taille(de[1])) * (1 - u) + (b[2] || V.taille(b[1])) * u; P.push({ transform: "translate3d(" + x * L / 100 + "px," + y * H / 100 + "px,0) scale(" + k + ") rotate(" + (tour || 0) * u + "deg)" }); }
      V.duree(p.d, 1); p.d.style.zIndex = 97; var vol = V.anime(p.d, P, ms, { easing: "linear" }); if (poses[1] !== undefined) T.S.a(ms * .72, function () { T.mets(p, poses[1]); });
      T.S.a(ms, function () { V.poser(p, b[0], b[1], b[2]); p.pos = b; setTimeout(function () { vol.cancel(); }, 30); T.souple(p, 3); fin(); }); }; }
    var G = haut(A.guet), B = haut(A.bord), N = A.faite.length, entree = [T.va(p, A.faite.slice(1).map(haut), court)];
    if (!drole) {
      // la lame sort à côté de lui, un éclat court dessus
      function lame() { g = T.objet("epee", A.h * .52, .315, p.i); T.tient(p, g, { sinon: [92, 62, 200] }); V.son("lame"); V.anime(g.firstChild, [{ opacity: 0, transform: "translateY(46%) scale(.9,.3)" }, { opacity: 1, transform: "translateY(-6%) scale(1,1.05)", offset: .7 }, { opacity: 1, transform: "none" }], 300); var e = V.boite("objet eclat-lame", g); e.style.left = "-60%"; e.style.width = "220%"; e.style.height = g.h * .7 + "px"; e.style.top = "35%"; V.anime(e, [{ opacity: 0, transform: "scale(.1) rotate(0deg)" }, { opacity: 1, transform: "scale(1) rotate(50deg)", offset: .45 }, { opacity: 0, transform: "scale(.1) rotate(100deg)" }], 620, { delay: 260 }); }
      return entree.concat([bond(G, A.faite[N - 1][1] - 6, 520, [7, 8]), T.gros(A.gros, 700), T.poses(p, [[8, 380], [9, 520], [10, 520], [11, 260]]), T.dit(lame, 1), T.poses(p, [[11, 720], [12, 620]]), T.large(520), T.poses(p, [[8, 430]]), T.va(p, [B], { pas: [5, 6], lent: 100, cadence: 90, glisse: 1, libre: 1 }), T.son("elan"), bond(haut(A.loin), A.lune, 1150, [7, 8]), T.poses(p, [[8, 260]]), T.dit(function () { T.fond().appendChild(p.d); }, 1), T.va(p, A.fuite.map(haut), court), T.dit(function () { p.d.style.opacity = 0; }, 350)]);
    }
    function tuile() { var t = T.objet("<svg viewBox='0 0 40 30' width='100%' height='100%'><path d='M4 3H36V18Q20 34 4 18Z' fill='#a8385a'/><path d='M4 3H36V9H4Z' fill='#c04c68'/></svg>", A.h * .09, 1.33), x = A.guet[0], y = A.guet[1], c = A.chute; t.style.zIndex = 98; V.son("brique"); V.anime(t, [T.la(t, x, y, 0), T.la(t, x - (x - c[0]) * .3, y + 11, -30, 1, 1, { offset: .4, easing: "ease-in" }), T.la(t, c[0] + (V.plan === "tv" ? 3 : 8), c[1], -400, 1, 1, { offset: .86 }), T.la(t, c[0] + (V.plan === "tv" ? 4 : 11), c[1], -450, 1, 1)], 900, { easing: "ease-in" }); }
    function sol() { p.o.style.display = ""; V.son("choc"); T.poussiere(A.chute[0], A.chute[1], p.px * V.taille(A.chute[1]) * .8, 10); V.secousse(T.S, .5, 260); }
    return entree.concat([bond(G, A.faite[N - 1][1] - 5, 480, [7, 8]), T.dit(tuile, 1), T.poses(p, [[13, 210], [14, 200], [13, 170], [14, 170], [15, 230]]), bond(A.chute, A.guet[1] - 5, 620, [15, 16], -12), T.dit(sol, 1), T.poses(p, [[16, 420], [17, 380], [18, 420], [19, 420], [12, 300]]), T.poses(p, [[8, 200]]), T.son("elan"), T.va(p, A.sort, { pas: [5, 6], lent: 100, cadence: 100, presse: 1 }), T.dit(function () { p.d.style.opacity = 0; }, 300)]);
  });
})();
