// La carte vivante de « Pied au plancher ». De petites histoires (vie-histoires.js) et des envies tirees au sort, jamais de boucle.
// Habitants(donnees, image, { fond: image du plateau }) : avancer(dt), dessiner(ctx), autos = [{ px, py, vx }] en 1920 x 1080, reagir(genre, x, y). Fabrique par passe-vie-iso.js.

function Habitants(D, image, o) {
  o = o || {};
  var H = o.hasard || Math.random, PI = Math.PI, T = 0, A = D.acteurs, P = D.parts, i, L = 1920, puffs = [], ronds = [], rafales = [], feuilles = [], bulles = [], vols = [], monde = {}, prochaineRafale = 3, pTrain = 0;
  function entre(a, b) { return a + (b - a) * H(); }
  function borner(x, a, b) { return x < a ? a : x > b ? b : x; }
  function bruit(g, t) { return Math.sin(t * .31 + g * 1.7) * .5 + Math.sin(t * .173 + g * 2.9) * .3 + Math.sin(t * .0713 + g * 5.3) * .2; }   // des periodes qui ne retombent jamais ensemble
  function vent(x) { var v = .35 + .25 * bruit(1, T - x / 420), k, d; for (k = 0; k < rafales.length; k++) { d = (x - rafales[k].x) / 260; v += rafales[k].f * Math.exp(-d * d); } return v; }
  function lisse(x) { x = borner(x, 0, 1); return x * x * (3 - 2 * x); }
  function vers(s, c, k, dt) { s.v += ((c - s.x) * k - s.v * 2 * Math.sqrt(k)) * dt; s.x += s.v * dt; return s.x; }
  function R(x) { return { x: x || 0, v: 0 }; }
  function dire(a, r) { var q = [], k; for (k = 0; k < a.parts.length; k++) if (a.parts[k].r === r) q.push(a.parts[k]); return q; }
  for (i = 0; i < A.length; i++) { var a = A[i]; a.g = entre(0, 1000); a.x = a.y = a.rot = 0; a.sx = a.sy = a.al = 1; a.parts = []; a.qui = entre(.3, 4); a.X = R(); a.Y = R(); a.F = R(1); a.face = 1; a.joie = 0; a.seuil = entre(60, 190); a.but = 0; a.geste = null; a.vif = entre(.75, 1.3); }
  for (i = 0; i < P.length; i++) { var p = P[i]; p.rot = 0; p.R = R(); p.sx = p.sy = 1; p.dx = p.dy = 0; p.g = entre(0, 1000); A[p.a].parts.push(p); }
  for (i = 0; i < A.length; i++) { a = A[i]; a.bras_ = dire(a, 'bras'); a.tete = dire(a, 'tete')[0]; a.jambes = dire(a, 'jambe'); a.roues = dire(a, 'roue'); a.queue = dire(a, 'queue')[0]; a.tenu = dire(a, 'tenu')[0]; }

  // ---------- les voitures
  var autos = [];

  function proche(x, y) { var m = 1e9, k, q, d; for (k = 0; k < autos.length; k++) { q = autos[k]; if (Math.abs(q.vx) < 12) continue; d = Math.sqrt((q.px - x) * (q.px - x) + (q.py - y) * (q.py - y)); if (d < m) { m = d; proche.v = q; } } return m; }

  // ---------- les gestes : angles des deux bras (0 = pendant, 90 = a l'horizontale), saut, penche
  var GESTES = {
    rien: function (t, a) { return [12 + 5 * bruit(a.g, T * 2), 12 + 5 * bruit(a.g + 1, T * 2), 0, 0]; },
    saluer: function (t) { return [14, 148 + 24 * Math.sin(t * 9), 0, .04]; },
    parler: function (t, a) { return [48 + 34 * Math.sin(t * 5 + a.g), 60 + 38 * Math.sin(t * 6.7), 0, .07 * Math.sin(t * 3.1)]; },
    ecouter: function (t, a) { return [30, 30, 0, .05 * Math.sin(t * 4 + a.g)]; },
    rire: function (t) { return [62, 62, Math.abs(Math.sin(t * 11)) * 2, .12 * Math.sin(t * 5)]; },
    joie: function (t, a) { return [155 + 14 * Math.sin(t * 9), 155 + 14 * Math.sin(t * 8 + 1), Math.abs(Math.sin(t * 6.5 + a.g)) * 6, 0]; },
    rage: function (t) { return [118 + 38 * Math.sin(t * 14), 118 + 38 * Math.sin(t * 14 + 2), Math.abs(Math.sin(t * 9)) * 2.5, .1 * Math.sin(t * 9)]; },
    danser: function (t) { return [100 + 30 * Math.sin(t * 5), 100 - 30 * Math.sin(t * 5), Math.abs(Math.sin(t * 5)) * 3, .1 * Math.sin(t * 5)]; }, jouer: function (t) { return [58 + 16 * Math.sin(t * 4), 58 + 16 * Math.sin(t * 4), 0, .06 * Math.sin(t * 4)]; },
    tendre: function () { return [16, 92, 0, .08]; }, porter: function () { return [20, 84, 0, 0]; }, hanches: function () { return [44, 44, 0, 0]; },
    marteau: function (t) { return [30, 88 + 52 * Math.sin(t * 10), 0, .14]; }, piocher: function (t) { return [40 + 20 * Math.sin(t * 4.4), 64 + 42 * Math.sin(t * 4.4), 0, .12 + .1 * Math.sin(t * 4.4)]; },
    plonger: function () { return [168, 168, 0, 0]; }, nager: function (t) { return [110 + 50 * Math.sin(t * 7), 110 - 50 * Math.sin(t * 7), 0, 0]; }, peur: function (t) { return [150, 150, Math.abs(Math.sin(t * 12)) * 3, 0]; }, courir: function () { return [55, 55, 0, .14]; } };
  function gester(a, n, dt) { if (a.gn !== n) { a.gn = n; a.gt = T; } var q = GESTES[n](T - a.gt, a), i, b; for (i = 0; i < a.bras_.length; i++) { b = a.bras_[i]; b.rot = -b.m * vers(b.R, q[b.m < 0 ? 0 : 1], 150, dt) * PI / 180; } a.saute = q[2]; a.rot = q[3]; if (a.tete) a.tete.rot = n === 'ecouter' ? .16 * Math.sin(T * 5 + a.g) : .08 * bruit(a.g + 5, T * 3); a.sx = vers(a.F, a.face, 220, dt); }
  function groupe(a) { var q = A.filter(function (b) { return b.t === a.t && b.par === undefined && !b.nom && Math.abs(b.o[0] - a.o[0]) < 75 && Math.abs(b.o[1] - a.o[1]) < 14; }); if (a.o[0] > 1640 && a.o[1] < 360) q = q.filter(function (b) { return Math.abs(b.o[0] - a.o[0]) < 32; }); return q; }
  var bavards = 0, bavardApres = 1;
  function habitant(a, dt) {
    if (!a.cercle) { a.cercle = groupe(a); var c = a.cercle.filter(function (b) { return b.conv; })[0]; a.conv = c ? c.conv : { fin: 0 }; }
    var n = 'rien', m = a.t === 'perso' ? 1e9 : proche(a.o[0], a.o[1]), tr = D_train, k = a.conv;
    if (a.cercle.length > 1) {   // on bavarde : un seul parle, les autres l'ecoutent, puis on rit
      if (T > k.fin && !k.reste) { if (k.actif) { k.actif = 0; bavards--; bavardApres = T + entre(.5, 2); k.fin = T + entre(5, 12); } else if (bavards < 2 && T > bavardApres) { bavards++; bavardApres = T + entre(1, 3); k.actif = 1; k.reste = 3 + Math.floor(H() * 3); } else k.fin = T + entre(.3, 2.5); }
      if (T > k.fin && k.reste) { k.reste--; var der = k.qui, l = a.cercle.filter(function (b) { return b !== der; }); k.rire = der && H() < .28; k.qui = l[Math.floor(H() * l.length)]; k.fin = T + (k.rire ? 1.3 : entre(1.4, 3.2)); if (H() < .35) bulle(k.qui, k.rire ? 'ha' : ['note', 'coeur', '?', '!', 'etoile'][Math.floor(H() * 5)], 1.3); }
      if (k.actif) { n = k.rire ? 'rire' : k.qui === a ? 'parler' : 'ecouter'; var v = k.qui === a ? a.cercle[(a.cercle.indexOf(a) + 1) % a.cercle.length] : k.qui; a.face = v.o[0] > a.o[0] ? 1 : -1; }
    } else if (T > a.qui) { a.seul = a.seul === 'rien' || !a.seul ? ['saluer', 'hanches', 'parler'][Math.floor(H() * 3)] : 'rien'; a.qui = T + (a.seul === 'rien' ? entre(3, 8) : entre(1.2, 2.4)); if (H() < .4 && a.t !== 'vendeur') a.face = -a.face; }
    if (a.cercle.length < 2) n = a.t === 'vendeur' ? (a.seul === 'hanches' ? 'rien' : a.seul || 'rien') : a.seul || 'rien';
    if (a.t === 'public' && tr && a.o[1] < 360 && Math.abs(tr - a.o[0]) < 190) { n = 'saluer'; a.face = tr > a.o[0] ? 1 : -1; }
    if (a.t === 'public' && a.ola && T > a.ola) { if (T < a.ola + 1.1) n = 'joie'; else a.ola = 0; }
    if (a.t === 'public' && m < a.seuil + 130) { n = 'joie'; a.face = proche.v.px > a.o[0] ? 1 : -1; }
    if (a.force && T < a.force.fin) { n = a.force.n; if (a.force.face) a.face = a.force.face; }
    gester(a, n, dt); a.y = -a.saute; if (a.tenu) a.tenu.rot = .3 * Math.sin(T * 5 + a.g) * (.5 + .5 * bruit(a.g, T)) + .25 * (vent(a.o[0]) - .4);
  }
  function marcher(a, vitesse, dt) { a.pas = (a.pas || 0) + Math.abs(vitesse) * dt * .34; var b = borner(Math.abs(vitesse) / 9, 0, 1); for (var j = 0; j < a.jambes.length; j++) a.jambes[j].rot = (j ? 1 : -1) * .5 * b * Math.sin(a.pas); a.y0 = -Math.abs(Math.sin(a.pas)) * 1.1 * b; return b; }
  var D_train = 0;
  function flaner(a, dt, x0, x1, vit, p0, p1) {   // un petit trajet, puis une vraie pause
    var d = a.but - a.X.x, v = Math.abs(d) < .6 ? 0 : borner(d * .7, -vit, vit); a.X.v += (v - a.X.v) * Math.min(1, dt * 2.2); a.X.x += a.X.v * dt; if (v) { a.qui = T + entre(p0, p1); a.face = d > 0 ? 1 : -1; } else if (T > a.qui) a.but = entre(x0, x1); a.x = a.X.x; return a.X.v; }
  function bouffee(x, y, r, vy, dur) { if (puffs.length < 90) puffs.push({ x: x, y: y, r: r * entre(.75, 1.25), vy: vy * entre(.8, 1.2), t: 0, d: dur * entre(.8, 1.25), g: entre(0, 99) }); }

  function bete(a, dt) { if (a.sol === undefined) a.sol = 0; var v = a.vc || 0, k, j = 0; a.vc = 0; a.pas = (a.pas || 0) + v * dt * .33; a.sx = vers(a.F, a.face, 220, dt); a.y = a.sol - Math.abs(Math.sin(a.pas)) * 2.2 * borner(v / 30, 0, 1) - (a.h || 0); a.tete.rot = a.flaire ? .55 + .12 * Math.sin(T * 9) : .1 * bruit(a.g + 2, T * 3); for (k = 0; k < a.parts.length; k++) if (a.parts[k].r === 'patte') a.parts[k].rot = .6 * borner(v / 18, 0, 1) * Math.sin(a.pas + (j++ % 2) * PI); }

  // ---------- chaque sorte d'acteur
  var rivY = function (y) { var q = D.riv, k; for (k = 0; k < q.length - 1; k++) if (y <= q[k][1] && y >= q[k + 1][1]) return q[k][0] + (q[k + 1][0] - q[k][0]) * (q[k][1] - y) / (q[k][1] - q[k + 1][1]); return y > q[0][1] ? q[0][0] : q[q.length - 1][0]; };
  var troupeau = { x: 0, y: 0, peur: 0 }; A.forEach(function (a) { a.dec0 = a.dec1 = a.y0_ = 0; });
  var M = {
    fixe: function () {}, modele: function () {},
    perso: habitant, public: habitant, vendeur: habitant,
    pecheur: function (a, dt) { gester(a, a.force && T < a.force.fin ? a.force.n : 'porter', dt); a.face = 1; a.y = -a.saute; a.tenu.rot = vers(a.tenu.R, a.ferre ? -.35 + .12 * Math.sin(T * 24) : .07 * bruit(a.g, T * 2), 60, dt); },
    libre: function (a, dt) { if (a.sol === undefined) { a.sol = 0; a.al = 0; } var v = a.vc || 0; a.vc = 0; marcher(a, v, dt); gester(a, v > 52 && (a.gl || 'rien') === 'rien' ? 'courir' : a.gl || 'rien', dt); if (a.tir && T - a.tir < .28) a.jambes[1].rot = -1.1 * Math.sin((T - a.tir) / .28 * PI); if (a.tenu) a.tenu.rot = a.gn === 'piocher' ? 2.2 + .5 * Math.sin((T - a.gt) * 4.4) : .05 * Math.sin(T * 6); a.y = a.sol + a.y0 - a.saute - (a.h || 0); if (a.vrille) a.rot = a.vrille; },
    bete: function (a, dt) { M.chien(a, dt); },
    chien: function (a, dt) { bete(a, dt); a.queue.rot = .55 * Math.sin(T * (a.content > T ? 16 : 7) + a.g) * (a.content > T ? 1 : .5); },
    renard: function (a, dt) { bete(a, dt); a.queue.rot = .2 * Math.sin(T * 3 + a.g); },
    balle: function (a) { a.y = (a.sol || 0) - (a.h || 0); },
    cabine: function (a, dt) { var c = D.pts.cable; if (a.u === undefined) { a.u = .2; a.sens = 1; } if (T > a.qui) { a.u += a.sens * dt * .045; if (a.u > 1 || a.u < 0) { a.u = borner(a.u, 0, 1); a.sens = -a.sens; a.qui = T + entre(3, 7); } } a.x = c[0][0] + (c[1][0] - c[0][0]) * a.u - a.o[0]; a.y = c[0][1] + (c[1][1] - c[0][1]) * a.u + 9 * Math.sin(PI * a.u) - a.o[1]; a.rot = .09 * Math.sin(T * 1.9) * (.5 + vent(1300)); },

    moulin: function (a, dt) { a.v = (a.v || .3) + (.12 + vent(a.o[0]) * .75 - (a.v || .3)) * dt * .25; a.rot -= a.v * dt; },

    vache: function (a, dt) {
      if (T > a.qui) { a.broute = !a.broute; a.qui = T + (a.broute ? entre(4, 8) : entre(2, 5)); }
      a.tete.rot = a.s * (vers(a.tete.R, a.broute ? .75 : -.02, 14, dt) + (a.broute ? .07 : .03) * Math.sin(T * 6)); a.queue.rot = .35 * bruit(a.g, T * 2.6) + .3 * Math.pow(Math.max(0, bruit(a.g + 4, T * .9)), 3) * Math.sin(T * 5); },
    mouton: function (a, dt) { var c = troupeau, d = c.x + a.dec0 - a.x, e = c.y + a.dec1 - a.y0_, l, v; if (T > (a.q3 || 0)) { a.dec0 = entre(-9, 9); a.dec1 = entre(-3, 3); a.q3 = T + entre(3, 8); } l = Math.sqrt(d * d + e * e); v = l < 1.5 ? 0 : Math.min(c.peur > T ? 44 : 11, l * 2); if (v) { a.x += d / l * v * dt; a.y0_ += e / l * v * dt; if (Math.abs(d) > 2) a.face = d > 0 ? 1 : -1; } a.sx = vers(a.F, a.face * a.s, 120, dt); a.y = a.y0_ - Math.abs(Math.sin(T * (7 + a.vif * 4))) * 2.6 * borner(v / 16, 0, 1); if (T > (a.q2 || 0)) { a.broute = !a.broute; a.q2 = T + entre(2, 6); } a.tete.rot = vers(a.tete.R, a.broute && v < 12 ? .75 + .1 * Math.sin(T * 8) : 0, 22, dt) * a.s; },
    cerf: function (a, dt) { if (T > a.qui) { a.broute = !a.broute; a.qui = T + (a.broute ? entre(3, 7) : entre(3, 8)); } if (proche(a.o[0], a.o[1]) < 260) { a.broute = false; a.qui = T + entre(4, 9); } a.tete.rot = vers(a.tete.R, a.broute ? 1.1 : 0, 14, dt) + .04 * bruit(a.g, T * 1.8); },
    ours: function (a, dt) { var m = proche(a.o[0], a.o[1]) < 330 || a.photo > T, v = a.parts.filter(function (p) { return p.r === 'appareil'; })[0]; if (m && !a.vise) { a.vise = 1; a.qui = T + entre(1.3, 2.4); } if (!m && T > a.qui) { a.vise = !a.vise; a.qui = T + (a.vise ? entre(3, 5) : entre(9, 22)); a.tir = a.vise ? T + 2 : 0; }
      if (m && a.vise && T > a.qui) { a.eclat = T; a.qui = T + entre(1.6, 3.4); } if (a.tir && T > a.tir) { a.eclat = T; a.tir = 0; } v.rot = vers(v.R, a.vise ? 0 : 1.15, 40, dt); a.tete.rot = .07 * bruit(a.g, T * 1.2) + (a.vise ? .05 : -.04); },
    chat: function (a, dt) { var m = proche(a.o[0], a.o[1]), c = m < 620 ? borner((proche.v.px - a.o[0]) / 330, -1, 1) * .45 : .2 * bruit(a.g, T * .8); a.tete.rot = vers(a.tete.R, c, 2.5, dt); a.queue.rot = .38 * bruit(a.g, T * 2.2); },
    corbeau: function (a, dt) {
      var q = a.parts.filter(function (p) { return p.r === 'aile'; })[0], t, k; q.sy = .12; if (!a.vol && a.chasse) { a.chasse = 0; a.vol = T; a.dv = entre(7, 9); a.am = entre(70, 150) * (H() < .5 ? -1 : 1); a.ht = entre(45, 75); }
      if (a.vol) { t = (T - a.vol) / a.dv; k = Math.sin(PI * borner(t, 0, 1)); a.x = a.am * Math.sin(2 * PI * lisse(t)); a.y = -a.ht * k * k * (1 + .2 * Math.sin(t * 9)); var dir = (a.x - (a.ax || 0)) > 0 ? 1 : -1; a.ax = a.x; a.sx = vers(a.F, dir, 20, dt); a.bat = (a.bat || 0) + dt * (bruit(a.g, T * 2) > .1 ? 4 : 9); q.sy = .35 + .75 * Math.sin(a.bat); if (t >= 1) { a.vol = 0; a.x = a.y = 0; a.qui = T + entre(14, 36); a.F.x = 1; a.sx = 1; } } else a.rot = .09 * bruit(a.g, T * 1.5); },
    velo: function (a, dt) {   // traverse, sort du cadre, revient plus tard, s'arrete parfois
      if (a.etat === undefined) { a.etat = 'pause'; a.vit = 0; a.qui = entre(1, 16); a.foret = a.o[1] < 700; a.arr = 0; }
      var bord = (a.foret ? L + 60 : 1560) - a.o[0], but; if (a.etat === 'pause' && T > a.qui) { if (a.x > bord - 5) { a.etat = 'va'; a.arr = entre(-25, 30); } else { a.etat = 'va'; a.arr = bord; } }
      var d = a.etat === 'va' ? a.arr - a.x : 0; but = Math.abs(d) < 1.5 ? 0 : borner(d * .8, -62 * a.vif, 62 * a.vif); if (a.etat === 'va' && !but) { a.etat = 'pause'; a.qui = T + (a.x > bord - 5 ? entre(7, 16) : entre(5, 12)); }
      a.vit += (but - a.vit) * Math.min(1, dt * 1.6); a.x += a.vit * dt; if (Math.abs(a.vit) > 2) a.face = a.vit > 0 ? 1 : -1; a.sx = vers(a.F, a.face, 13, dt); a.roues.forEach(function (r) { r.rot += Math.abs(a.vit) * dt / 9; }); a.rot = .012 * bruit(a.g, T * 3); a.ped = (a.ped || 0) + Math.abs(a.vit) * dt * .13; },
    cycliste: function (a, dt) { var v = A[a.par]; a.bras_.forEach(function (b) { b.rot = -b.m * 55 * PI / 180; }); a.jambes.forEach(function (j, k) { j.rot = -.35 + .42 * Math.sin(v.ped + k * PI); }); a.tete.rot = .1 * bruit(a.g, T); a.rot = .06; },
    tracteur: function (a, dt) { var v = flaner(a, dt, -30, 14, 16, 2, 7); a.face = 1; a.roues.forEach(function (r) { r.rot += v * dt / (r.p[0] > a.o[0] ? 8.4 : 14); }); a.y = .35 * Math.sin(T * 9 + bruit(a.g, T * 2) * 3); if (T > (a.qf || 0)) { bouffee(a.pot[0] + a.x, a.pot[1], 5, 12, 4.5); a.qf = T + entre(.7, 1.5) * (Math.abs(v) > 2 ? .7 : 1.6); } },

    feu: function (a) { a.parts.forEach(function (p, k) { if (p.r !== 'flamme') return; p.sy = 1 + .17 * bruit(a.g + k * 7, T * 5) ; p.sx = 1 - .1 * bruit(a.g + k * 3, T * 4); p.rot = .13 * bruit(a.g + k, T * 3.6) + .1 * vent(a.o[0]); }); },
    canard: function (a, dt) {
      if (a.rang) { var m = A[a.mere], n = m.trace, k = n && n.length > 2 ? Math.max(0, n.length - 1 - Math.round((12 + a.rang * 13) / .8)) : -1; if (k < 0) return; var q = n[k]; a.x += (q[0] - (a.o[0] + a.x)) * Math.min(1, dt * 1.6); a.y += (q[1] - (a.o[1] + a.y)) * Math.min(1, dt * 1.6) ; a.face = q[2]; }
      else {
        var lac = a.o[1] < 700; if (!a.trace) { a.trace = []; for (k = 60; k > 0; k--) a.trace.push([a.o[0] - k * .8, a.o[1] - 1, 1]); a.bx = a.by = 0; a.vx = a.vy = 0; }
        if (T > a.qui) { a.qui = T + entre(9, 22); var w = entre(0, 2 * PI), r = Math.sqrt(H()); if (lac) { a.bx = 815 + 66 * r * Math.cos(w) - a.o[0]; a.by = 566 + 17 * r * Math.sin(w) - a.o[1]; } else { var y = entre(766, 815); a.by = y - a.o[1]; a.bx = rivY(y) + entre(-12, 14) - a.o[0]; } }
        var dx = a.bx - a.x, dy = a.by - a.y, d = Math.sqrt(dx * dx + dy * dy), v = Math.min(8, d * .5); a.vx += ((d ? dx / d * v : 0) - a.vx) * dt; a.vy += ((d ? dy / d * v : 0) - a.vy) * dt; a.x += a.vx * dt; a.y += a.vy * dt; if (Math.abs(a.vx) > 1) a.face = a.vx > 0 ? 1 : -1;
        var z = a.trace[a.trace.length - 1], X = a.o[0] + a.x, Y = a.o[1] + a.y; if (Math.abs(z[0] - X) + Math.abs(z[1] - Y) > .8) { a.trace.push([X, Y, a.face]); if (a.trace.length > 120) a.trace.shift(); } }
      a.sx = vers(a.F, a.face, 7, dt); a.rot = .05 * bruit(a.g, T * 2.4); a.tete.rot = .2 * bruit(a.g + 3, T * 1.5); if (H() < dt * .10) ronds.push({ x: a.o[0] + a.x, y: a.o[1] + a.y, t: 0, r: a.rang ? 9 : 14 }); },
    kayak: function (a, dt) { var q = a.parts.filter(function (p) { return p.r === 'pagaie'; })[0]; if (T > a.qui) { a.but = entre(-18, 24); a.qui = T + entre(12, 26); } var d = a.but - a.Y.x, v = borner(d * .3, -7, 7); a.Y.v += (v - a.Y.v) * dt; a.Y.x += a.Y.v * dt; a.y = a.Y.x; a.x = rivY(a.o[1] + a.y) - rivY(a.o[1]); a.pg = (a.pg || 0) + dt * (.5 + Math.abs(a.Y.v) * .28); q.rot = .5 * Math.sin(a.pg) + .15; a.rot = .04 * Math.sin(a.pg + 1) + .03 * bruit(a.g, T); if (H() < dt * .25) ronds.push({ x: a.o[0] + a.x + entre(-26, 26), y: a.o[1] + a.y, t: 0, r: 13 }); },
    poisson: function (a) { if (a.manuel) return; if (!a.saut) { a.al = 0; if (T > a.qui + 4) { a.saut = T; a.px0 = entre(770, 850); a.py0 = entre(560, 580); a.sens = H() < .5 ? 1 : -1; ronds.push({ x: a.px0, y: a.py0, t: 0, r: 20 }); } return; }
      var t = (T - a.saut) / 1.5; if (t >= 1) { ronds.push({ x: a.px0 + 46 * a.sens, y: a.py0, t: 0, r: 26 }); a.saut = 0; a.qui = T + entre(10, 24); a.al = 0; return; } a.al = borner(Math.min(t, 1 - t) * 9, 0, 1); a.sx = a.sens; a.x = a.px0 + 46 * t * a.sens - a.o[0]; a.y = a.py0 - 40 * 4 * t * (1 - t) - a.o[1]; a.rot = a.sens * (-.5 + 1.75 * t); },
    voilier: function (a, dt) { var x = -8 + 34 * bruit(a.g, T * .45), v = x - (a.ax === undefined ? x : a.ax); a.ax = x; a.x = x; a.y = 2.5 * bruit(a.g + 2, T * .8); if (Math.abs(v) > .01) a.face = v > 0 ? 1 : -1; a.sx = vers(a.F, a.face, 1.6, dt); if (Math.abs(a.sx) < .12) a.sx = a.sx < 0 ? -.12 : .12; a.rot = .07 * bruit(a.g, T * 1.9) + .1 * (vent(a.o[0]) - .35) * a.face; },
    tireur: function (a, dt) { gester(a, 'saluer', dt); var c = A.filter(function (q) { return q.fil !== undefined; })[0]; a.bras_[1].rot = -(138 + 14 * Math.sin(T * 3)) * PI / 180; a.face = a.sx = 1; },
    cerfvolant: function (a) { var v = vent(a.o[0]); a.x = 20 * bruit(a.g, T * .9) + 16 * (v - .35); a.y = 9 * bruit(a.g + 4, T * 1.1) - 12 * (v - .35); a.rot = .28 * bruit(a.g + 8, T * 1.3) + .12; a.queue.rot = .45 * bruit(a.g + 1, T * 2.8); },
    train: function (a, dt) {   // passe, puis laisse la montagne tranquille
      if (a.etat === undefined) { a.etat = 1; a.x = o.train === undefined ? -40 : o.train; a.vit = 42; } if (a.etat) { a.vit = 62 + 8 * bruit(a.g, T * .5); a.x += a.vit * dt; a.y = .35 * bruit(a.g, T * 8); if (a.x > L - 60) { a.etat = 0; a.qui = T + entre(9, 22); } if (T > pTrain) { bouffee(a.pot[0] + a.x, a.pot[1] + 2, 6.5, 9, 6); pTrain = T + entre(.42, .7); } } else if (T > a.qui) { a.etat = 1; a.x = -430; } D_train = a.etat ? a.pot[0] + a.x : 0; },
    nuage: function (a, dt) { if (!a.vit) a.vit = entre(1.6, 4.2); a.x += a.vit * dt * (.5 + vent(a.o[0])); if (a.o[0] + a.x > L + 90) a.x = -a.o[0] - 90; a.y = 2 * bruit(a.g, T * .4); },
    ballon: function (a) { a.x = 46 * bruit(a.g, T * .16); a.y = 9 * bruit(a.g + 3, T * .33); a.rot = .05 * bruit(a.g + 5, T * .8); },
    para: function (a) { a.x = -40 + 75 * bruit(a.g, T * .22); a.y = 11 * bruit(a.g + 2, T * .4); a.rot = .17 * bruit(a.g + 6, T * .55); },
    oiseau: function (a, dt) { var grp = a.o[0] > 1200 ? 7 : 3; a.x = (a.x0 = (a.x0 || 0) + dt * (11 + 4 * bruit(grp, T * .3))) + 9 * bruit(a.g, T * .7); if (a.o[0] + a.x0 > L + 60) a.x0 = -a.o[0] - 60 - entre(0, 30); a.y = 9 * bruit(grp + 1, T * .5) + 4 * bruit(a.g, T * .9); a.bat = (a.bat || a.g) + dt * 7.5; var vol = lisse(bruit(a.g, T * 1.1) * 3 + .4); a.sy = 1 + vol * .75 * Math.sin(a.bat) - .1; },
    vide: function () {}
  };

  function bulle(a, ic, d) { for (var k = bulles.length - 1; k >= 0; k--) if (bulles[k].a === a) bulles.splice(k, 1); bulles.push({ a: a, ic: ic, t: T, d: d || 1.5 }); }
  var histoires = Histoires({ D: D, reagir: reagir, A: A, entre: entre, H: H, bulle: bulle, vols: vols, ronds: ronds, monde: monde, troupeau: troupeau, bouffee: bouffee, T: function () { return T; } });

  var RYTHME = .87;   // 1 = la version jugee un peu trop rapide
  function avancer(dt) {
    dt = Math.min(dt, .1) * RYTHME; T += dt; var k, q;
    if (T > prochaineRafale) { rafales.push({ x: -500, f: entre(.35, 1), v: entre(150, 260) }); prochaineRafale = T + entre(9, 20); for (k = 0; k < 16; k++) feuilles.push({ x: -40 - entre(0, 500), y: entre(190, 1050), g: entre(0, 99), v: entre(110, 190), h: ['#c8321f', '#e39a25', '#3f8580', '#dd7a2b'][k % 4] }); }
    for (k = feuilles.length - 1; k >= 0; k--) { q = feuilles[k]; q.x += q.v * dt; q.y += 26 * Math.sin(T * 1.7 + q.g) * dt; if (q.x > L + 40) feuilles.splice(k, 1); }
    for (k = rafales.length - 1; k >= 0; k--) { rafales[k].x += rafales[k].v * dt; if (rafales[k].x > 2500) rafales.splice(k, 1); }
    histoires.avancer(dt); for (k = 0; k < A.length; k++) M[A[k].t](A[k], dt);
    for (k = 0; k < D.fumees.length; k++) { q = D.fumees[k]; if (q[0] === 'panne' && monde.repare) continue; if (T > (q[2] || 0)) { var c = { maison: [3.4, 9, 6.5, .9, 1.9], panne: [6, 14, 5, .45, 1.2], feu: [2.2, 10, 3.6, .8, 2.4] }[q[0]]; if (q[0] !== 'maison' || bruit(k * 13, T * .25) > -.45) bouffee(q[1][0], q[1][1], c[0], c[1], c[2]); q[2] = T + entre(c[3], c[4]); } }
    for (k = puffs.length - 1; k >= 0; k--) { q = puffs[k]; q.t += dt; q.x += (vent(q.x) * 15 + 4 * bruit(q.g, q.t * 4)) * dt * lisse(q.t); q.y -= q.vy * dt * (1 - .5 * q.t / q.d); if (q.t > q.d) puffs.splice(k, 1); }
    for (k = ronds.length - 1; k >= 0; k--) { ronds[k].t += dt / 2.6; if (ronds[k].t > 1) ronds.splice(k, 1); }
  }

  // ---------- le dessin
  function mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  function autour(x, y, dx, dy, r, sx, sy) { var c = Math.cos(r), s = Math.sin(r), a = c * sx, b = s * sx, d = -s * sy, e = c * sy; return [a, b, d, e, x + dx - a * x - d * y, y + dy - b * x - e * y]; }
  function mat(a) { if (a.nt !== T) { a.nt = T; a.m = autour(a.o[0], a.o[1], a.x, a.y, a.rot, a.sx * a.kk, a.sy * a.kk); if (a.par !== undefined) a.m = mul(mat(A[a.par]), a.m); } return a.m; }
  var modele; P.forEach(function (p) { if (A[p.a].t === 'modele') modele = p; });
  var OMBRE = { mouton: [13, 3.5], renard: [20, 4], libre: [9, 3], chien: [14, 3.2], balle: [6, 2], velo: [20, 4], tracteur: [34, 6], voiture: [64, 9], agace: [7, 2.5] };
  function eau(ctx) {   // des reflets qui glissent, la riviere descend
    ctx.lineCap = 'round'; ctx.lineWidth = 2; for (var k = 0; k < 22; k++) { var g = k * 7.3, v, x, y, al, w; if (k < 13) { var zone = [[752, 88, 20], [992, 84, 20], [290, 60, 4]][k % 3], y0 = zone[0], h = zone[1]; v = (T * (5 + k % 3) + g * 19) % h; y = y0 + v; x = rivY(y) + zone[2] * Math.sin(g * 3); al = Math.sin(PI * v / h); w = 7 + k % 4 * 2; } else { x = 835 + 92 * Math.cos(g) + 7 * bruit(g, T * .6); y = 563 + 25 * Math.sin(g * 1.9); al = borner(bruit(g, T * .9) + .25, 0, 1); w = 8 + k % 3 * 3; }
      ctx.strokeStyle = 'rgba(240,252,244,' + (al * .55).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w / 2, y - 2.6, x, y); ctx.quadraticCurveTo(x + w / 2, y + 2.6, x + w, y); ctx.stroke(); }
    ctx.lineWidth = 1.6; for (k = 0; k < ronds.length; k++) { v = ronds[k]; ctx.strokeStyle = 'rgba(245,255,250,' + (.75 * (1 - v.t)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(v.x, v.y, 3 + v.r * v.t, 1.2 + v.r * .36 * v.t, 0, 0, 2 * PI); ctx.stroke(); } }
  function voile(ctx, x, y, r, n) { var g = ctx.createRadialGradient(0, 0, r * .25, 0, 0, r); g.addColorStop(0, 'rgba(38,32,58,' + n + ')'); g.addColorStop(1, 'rgba(38,32,58,0)'); ctx.save(); ctx.translate(x, y); ctx.scale(1, .42); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore(); }
  var LIBRES = { libre: 1, bete: 1, chien: 1, renard: 1, balle: 1, mouton: 1 }; P.forEach(function (p, k) { p.ord = k; });
  var HORS = { moulin: 1, chat: 1, corbeau: 1, nuage: 1, ballon: 1, oiseau: 1, para: 1, cabine: 1, cerfvolant: 1, modele: 1, feu: 1 }, CORPS = A.filter(function (a) { return !HORS[a.t] && a.par === undefined; });
  CORPS.forEach(function (a) { var g = 0, d = 0, h = 0; a.parts.forEach(function (p) { g = Math.min(g, p.c[0] - a.o[0]); d = Math.max(d, p.c[0] + p.s[2] - a.o[0]); h = Math.min(h, p.c[1] - a.o[1]); }); a.boite = [g * a.kk, d * a.kk, h * a.kk - 6]; });
  D.caches.forEach(function (c, k) { var X = c.p.map(function (q) { return q[0]; }), Y = c.p.map(function (q) { return q[1]; }); P.push({ cache: c.p, jet: c.jet, b: c.b, ord: 9999 + k, x0: Math.min.apply(0, X), x1: Math.max.apply(0, X), y0: Math.min.apply(0, Y), y1: Math.max.apply(0, Y) }); });
  function pied(a) { return LIBRES[a.t] ? a.o[1] + (a.sol === undefined ? a.y0_ : a.sol) : a.o[1]; }
  function cacher(ctx, p) {
    var k, a, x, y, vu = false, f = o.fond, r; for (k = 0; k < CORPS.length && !vu; k++) { a = CORPS[k]; if (a.al < .05) continue; x = a.o[0] + a.x; y = pied(a); vu = y < p.b && y > p.y0 && y + a.boite[2] < p.y1 && x + a.boite[1] > p.x0 && x + a.boite[0] < p.x1; }
    if (!vu || !f.naturalWidth) return; r = f.naturalWidth / L; ctx.save(); ctx.beginPath(); p.cache.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.clip(); x = Math.max(0, p.x0); y = Math.max(0, p.y0); var l = Math.min(L, p.x1) - x, h = Math.min(1080, p.y1) - y; if (l > 0 && h > 0) ctx.drawImage(f, x * r, y * r, l * r, h * r, x, y, l, h); ctx.restore();
  }
  function trier() { var k, j, p, a; for (k = 0; k < P.length; k++) { p = P[k]; if (p.cache) { p.cle = p.b; continue; } a = A[p.a]; p.cle = LIBRES[a.t] ? a.o[1] + (a.sol === undefined ? a.y0_ : a.sol) : p.b; } for (k = 1; k < P.length; k++) { p = P[k]; for (j = k - 1; j >= 0 && (P[j].cle > p.cle || (P[j].cle === p.cle && P[j].ord > p.ord)); j--) P[j + 1] = P[j]; P[j + 1] = p; } }
  function dessiner(ctx) { trier();
    var k, p, a, m, s, q, x, y; eau(ctx); ctx.save(); ctx.beginPath(); ctx.rect(0, 236, L, 844); ctx.clip();   // l'ombre des nuages passe sur les champs
    for (k = 0; k < 3; k++) { x = (T * (7 + k * 2) + k * 900 + 300) % 3000 - 500; voile(ctx, x, 360 + k * 250 + 40 * bruit(k, T * .1), 420, .15); } ctx.restore();
    var base = ctx.getTransform ? ctx.getTransform() : null, z = base ? base.a : 1, der = -1;
    for (k = 0; k < P.length; k++) {
      p = P[k]; if (k && P[k - 1].a !== undefined && P[k - 1].a !== p.a) Histoires.porter(ctx, A[P[k - 1].a]); if (p.cache) { cacher(ctx, p); if (p.jet) Histoires.jet(ctx, { T: T, D: D }); continue; } a = A[p.a]; if (a.t === 'modele' || a.al < .02) continue;
      if (p.a !== der && (a.omb || OMBRE[a.t]) && !a.nage) { q = a.omb || OMBRE[a.t]; if (!a.om || a.om !== T) { a.om = T; ctx.fillStyle = 'rgba(30,26,48,' + .26 * a.al + ')'; ctx.beginPath(); ctx.ellipse(a.o[0] + a.x + q[0] * .18, a.o[1] + (a.t === 'voiture' ? a.y : LIBRES[a.t] ? (a.sol === undefined ? a.y0_ : a.sol) : 0) + q[1] * .25 - (a.t === 'voiture' ? 3 : 0), q[0], q[1], 0, 0, 2 * PI); ctx.fill(); } } der = p.a;
      if (a.t === 'cabine' && p.r === 'corps') { var cb = D.pts.cable, ca = a.o[0] + a.x, cy = a.o[1] + a.y; ctx.strokeStyle = '#2b3442'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(cb[0][0], cb[0][1]); ctx.lineTo(ca, cy); ctx.lineTo(cb[1][0], cb[1][1]); ctx.stroke(); }
      if (a.fil !== undefined && p.r === 'corps') { var t = A[a.fil], b = t.bras_[1], an = b.rot, mb = mat(t), hx = b.p[0] - Math.sin(an) * 11, hy = b.p[1] + Math.cos(an) * 11; m = mat(a); var qx = m[0] * a.o[0] + m[2] * a.o[1] + m[4], qy = m[1] * a.o[0] + m[3] * a.o[1] + m[5], ux = mb[0] * hx + mb[2] * hy + mb[4], uy = mb[1] * hx + mb[3] * hy + mb[5]; ctx.strokeStyle = '#2b3442'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ux, uy); ctx.quadraticCurveTo((ux + qx) / 2 + 3, (uy + qy) / 2 + 9, qx, qy); ctx.stroke(); }
      var dx = p.dx, dy = p.dy; if (p.r === 'tenu') { if (a.vide) continue; b = a.bras_[1]; dx = b.p[0] - Math.sin(b.rot) * 10.5 * (b.k || 1) - p.p[0]; dy = b.p[1] + Math.cos(b.rot) * 10.5 * (b.k || 1) - p.p[1]; }
      m = mul(mat(a), autour(p.p[0], p.p[1], dx, dy, p.rot, p.sx, p.sy)); s = p.s; ctx.save(); if (a.nage) { ctx.beginPath(); ctx.rect(a.o[0] + a.x - 40, a.o[1] + a.sol - 70, 80, 70); ctx.clip(); } ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]); if (a.al < 1) ctx.globalAlpha = a.al; ctx.drawImage(image, s[0], s[1], s[2], s[3], p.c[0], p.c[1], s[2], s[3]); ctx.restore();
      if (a.t === 'ours' && p.r === 'appareil' && a.eclat && T - a.eclat < .5) { q = 1 - (T - a.eclat) / .5; ctx.fillStyle = 'rgba(255,250,225,' + q + ')'; ctx.beginPath(); for (var j = 0; j < 16; j++) { var w = j * PI / 8, r = (j % 2 ? 5 : 17) * (1.3 - .5 * q); ctx.lineTo(a.flash[0] + r * Math.cos(w), a.flash[1] + r * Math.sin(w)); } ctx.fill(); }
    }
    Histoires.dessiner(ctx, { T: T, D: D, bulles: bulles, vols: vols, feuilles: feuilles, A: A, lisse: lisse });
    s = modele.s; for (k = 0; k < puffs.length; k++) { q = puffs[k]; var f = q.t / q.d, ry = q.r * (.55 + 1.25 * Math.sqrt(f)); ctx.globalAlpha = Math.min(1, q.t * 3) * (1 - lisse((f - .45) / .55)) * .95; ctx.drawImage(image, s[0], s[1], s[2], s[3], q.x - ry, q.y - ry, 2 * ry, 2 * ry); } ctx.globalAlpha = 1;
  }
  // une carte vient d'etre jouee tout pres : ceux qui ne sont pas pris par une histoire reagissent
  function reagir(genre, x, y) {
    var n = 0; A.forEach(function (a) { if (!HAB[a.t] || genre !== 'arrivee' && Math.abs(a.o[0] - x) + 1.4 * Math.abs(a.o[1] - y) > 420) return; a.force = { n: genre === 'attaque' ? 'peur' : 'joie', fin: T + (genre === 'arrivee' ? entre(5, 7) : entre(1.2, 2)), face: x > a.o[0] ? 1 : -1 }; if (n++ < 3) bulle(a, genre === 'attaque' ? '!' : genre === 'arrivee' ? 'etoile' : 'coeur', 1.5); });
  }
  var HAB = { public: 1, perso: 1, vendeur: 1 };
  return { histoires: histoires, autos: autos, reagir: reagir, avancer: avancer, dessiner: dessiner, acteurs: A, temps: function () { return T; } };
}

// Les petites histoires de la carte : chacune est une suite d'etapes, tiree au sort a chaque fois. ES5.
function Histoires(m) {
  var A = m.A, pts = m.D.pts, entre = m.entre, N = {}, tout = [], T = m.T;
  A.forEach(function (a) { if (a.nom) N[a.nom] = a; }); function de(l) { return l[Math.floor(m.H() * l.length)]; } function sorte(t) { return A.filter(function (a) { return a.t === t; }); }
  function X(a) { return a.o[0] + a.x; } function Y(a) { return a.o[1] + (a.sol || 0); }
  function placer(a, x, y) { a.x = x - a.o[0]; a.sol = y - a.o[1]; }
  // nom, endroit, nombre de reprises d'affilee, dans l'ordre des histoires ci-dessous
  var LIEUX = [['marche', 1240, 840], ['marche2', 1340, 845], ['panne', 420, 1015], ['terrasse', 1400, 1015], ['match', 1698, 1005, 9], ['berger', 110, 820], ['fermier', 620, 820], ['peche', 735, 570], ['renard', 1600, 560], ['touristes', 1350, 590], ['plongeur', 900, 565], ['chien', 1290, 1058, 2], ['foule', 1200, 350], ['bassecour', 420, 825], ['boulangerie', 130, 640], ['facteur', 430, 354], ['mairie', 1340, 355], ['ane', 180, 1062], ['pain', 870, 825], ['ecole', 1740, 635], ['lapins', 1690, 582], ['bal', 1779, 930], ['epicerie', 1780, 742], ['jongleur', 1092, 857], ['matou', 1440, 850]];
  var MAX = 3, prochaine = .4;
  // le metteur en scene : trois histoires au plus, loin l'une de l'autre, en commencant par celles qu'on n'a pas vues depuis longtemps
  function choisir() { var enCours = tout.filter(function (h) { return h.q; }), libres; if (enCours.length >= MAX || T() < prochaine) return; libres = tout.filter(function (h) { return !h.q && enCours.every(function (o) { return Math.abs(o.x - h.x) + Math.abs(o.y - h.y) > 330; }); }).sort(function (a, b) { return a.fin - b.fin; }); if (!libres.length) return; var h = libres[Math.floor(m.H() * Math.min(3, libres.length))]; h.reste = h.fois; h.q = h.f(); prochaine = T() + entre(1.5, 3.5); (OISIFS[h.nom] || []).forEach(function (o) { var a = N[o[0]] || sorte(o[0])[0]; a.occ = null; if (a.t === 'libre') a.gl = 'rien'; a.flaire = 0; }); }
  // entre deux histoires, chacun vit sa vie pres de chez lui : [qui, recul, avance, ses gestes]
  var OISIFS = { panne: [['chauffeur', -14, 8, ['hanches', 'parler']], ['mecano', -16, 22, ['hanches', 'saluer', 'porter']]], terrasse: [['serveur', -26, 50, ['hanches', 'saluer']]], match: [['enfant0', -35, 50, ['saluer', 'joie']], ['enfant1', -45, 45, ['hanches', 'parler']], ['enfant2', -50, 35, ['saluer', 'hanches']]], berger: [['berger', -14, 14, ['hanches', 'saluer']], ['chien', -20, 30]], fermier: [['fermier', -26, 8, ['piocher', 'piocher', 'hanches']]], renard: [['campeur', -6, 22, ['hanches', 'tendre', 'saluer']], ['renard', -35, 30]], plongeur: [['plongeur', -45, 0, ['hanches', 'saluer']]], chien: [['chien2', -50, 70]], bassecour: [['poule0', -30, 26], ['poule1', -26, 30], ['poule2', -30, 24], ['poule3', -24, 20], ['coq', -30, 14], ['minet', -16, 20]], boulangerie: [['chien3', -24, 20]], facteur: [['chien4', -24, 16]], mairie: [['mistigri', -14, 20], ['filou', -24, 30], ['papi', -8, 10, ['saluer', 'hanches', 'parler']]], ane: [['ane', -18, 12], ['anier', -10, 20, ['hanches', 'saluer', 'parler']]], ecole: [['chiot', -14, 40]], lapins: [['lapin0', -14, 16], ['lapin1', -14, 16], ['lapin2', -14, 20]], bal: [['musicien', -6, 8, ['jouer', 'jouer', 'saluer']], ['pataud', -24, 14]], epicerie: [['roquet', -8, 20]], matou: [['matou', -10, 14]] };
  function flaneries(dt) { tout.forEach(function (h) { if (!h.q) (OISIFS[h.nom] || []).forEach(function (o) {
    var a = N[o[0]] || sorte(o[0])[0]; if (!a.chez) a.chez = [X(a), Y(a)];
    if (!a.occ) { var bete = a.t !== 'libre', va = m.H() < (bete ? .6 : .45) || Math.abs(Y(a) - a.chez[1]) > 3; a.occ = suite([va ? aller(a, a.chez[0] + entre(o[1], o[2]), a.chez[1], bete ? entre(28, 44) : entre(20, 30)) : bete ? suite([faire(function () { a.flaire = 1; }), pause(entre(.8, 2)), faire(function () { a.flaire = 0; })]) : geste(a, de(o[3]), entre(1.2, 2.6)), pause(entre(.5, 2.2))]); }
    if (a.occ(dt)) a.occ = null; }); }); }
  // les etapes : une fonction du temps ecoule, qui rend vrai quand elle est finie
  function suite(l) { var i = 0; return function (dt) { while (i < l.length && l[i](dt)) i++; return i >= l.length; }; }
  function tous(l) { var f = []; return function (dt) { var ok = true; l.forEach(function (e, i) { if (!f[i]) f[i] = e(dt); if (!f[i]) ok = false; }); return ok; }; }
  function pause(d) { var t = 0; return function (dt) { t += dt; return t >= d; }; }
  function faire(f) { return function () { f(); return true; }; }
  // on marche autour de ce qui est pose au sol, et derriere les bornes : leurs chiffres restent visibles
  var OBS = (m.D.caches || []).map(function (c) { var X0 = c.p.map(function (q) { return q[0]; }), Y0 = c.p.map(function (q) { return q[1]; }), x0 = Math.min.apply(0, X0), x1 = Math.max.apply(0, X0), y1 = Math.max.apply(0, Y0), w = x1 - x0, bo = c.b > 1e4; return { w: w, bo: bo, x0: x0 + (bo ? -8 : .1 * w), x1: x1 - (bo ? -8 : .1 * w), y0: bo ? y1 - 16 : y1 - Math.min(.42 * w, 24), y1: bo ? y1 + 36 : y1 - 1 }; }).filter(function (o) { return o.w > 20; });
  function dans(o, x, y) { return x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1; }
  function pris(x, y) { return y > 366 && y < 490 && x > 420 || y > 618 && y < 738 && x > 520 && x < 1400 || y > 863 && y < 974 && x < 1400 || OBS.some(function (o) { return dans(o, x, y); }); }
  function coupe(o, x0, y0, x1, y1) { var a = 0, b = 1, dx = x1 - x0, dy = y1 - y0; return [[-dx, x0 - o.x0], [dx, o.x1 - x0], [-dy, y0 - o.y0], [dy, o.y1 - y0]].every(function (q) { var r; if (Math.abs(q[0]) < 1e-9) return q[1] > 0; r = q[1] / q[0]; if (q[0] < 0) a = Math.max(a, r); else b = Math.min(b, r); return a < b; }) ? a : 2; }
  function heurte(x0, y0, x1, y1) { var r = null, d = 2; OBS.forEach(function (o) { if (dans(o, x0, y0) || dans(o, x1, y1)) return; var k = coupe(o, x0, y0, x1, y1); if (k < d) { d = k; r = o; } }); return r; }
  function route(x0, y0, x1, y1, n) { var o = n > 0 && heurte(x0, y0, x1, y1), g, d, h, b, mieux = null, cout = 1e9; if (!o) return [[x1, y1]]; g = o.x0 - 5; d = o.x1 + 5; h = o.y0 - 3; b = o.y1 + 3;
    [[[g, h], [d, h]], [[g, b], [d, b]], [[g, h], [g, b]], [[d, h], [d, b]]].forEach(function (c, i) { if (o.bo && i) return; [[c[0], c[1]], [c[1], c[0]], [c[0]], [c[1]]].forEach(function (l) { var s = 0, x = x0, y = y0; l.concat([[x1, y1]]).forEach(function (q) { s += Math.sqrt((q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y)); if (coupe(o, x, y, q[0], q[1]) < 2) s += 5000; x = q[0]; y = q[1]; }); l.forEach(function (q) { if (pris(q[0], q[1])) s += 2000; }); if (s < cout) { cout = s; mieux = l; } }); });
    var r = [], x = x0, y = y0; mieux.concat([[x1, y1]]).forEach(function (q) { r = r.concat(route(x, y, q[0], q[1], n - 1)); x = q[0]; y = q[1]; }); return r; }
  function chemin(a, x, y) { OBS.forEach(function (o) { if (o.bo && dans(o, x, y)) x = x < (o.x0 + o.x1) / 2 ? o.x0 - 4 : o.x1 + 4; }); return route(X(a), Y(a), x, y, 4); }
  function aller(a, x, y, v) { var l = null; return function (dt) { if (!l) l = chemin(a, x, y); var dx = l[0][0] - X(a), dy = l[0][1] - Y(a), d = Math.sqrt(dx * dx + dy * dy), s = l.length > 1 ? v : Math.min(v, d * 5 + 8); if (d < 1.2) { l.shift(); return !l.length; } s = Math.min(s, d / dt); placer(a, X(a) + dx / d * s * dt, Y(a) + dy / d * s * dt); a.vc = s; if (Math.abs(dx) > 1.5) a.face = dx > 0 ? 1 : -1; return false; }; }
  function geste(a, n, d) { var t = -1; return function (dt) { if (t < 0) { t = 0; if (a.t === 'libre') a.gl = n; else a.force = { n: n, fin: T() + d }; } t += dt; if (t >= d) { if (a.t === 'libre') a.gl = 'rien'; return true; } return false; }; }
  function dire(a, ic, d) { return faire(function () { m.bulle(a, ic, d); }); }
  function regarder(a, b) { return faire(function () { a.face = (b.o ? X(b) : b) > X(a) ? 1 : -1; }); }
  function paraitre(a, p, ok) { var t = 0; return function (dt) { if (ok && !t) placer(a, p[0], p[1]); t += dt / .25; a.al = ok ? Math.min(1, t) : Math.max(0, 1 - t); return t >= 1; }; }
  function lancer(ic, a, b, h, d) { var q = null; return function () { if (!q) { q = { ic: ic, a: a, b: b, h: h, t: T(), d: d }; m.vols.push(q); } if (T() - q.t >= d) { m.vols.splice(m.vols.indexOf(q), 1); return true; } return false; }; }
  function histoire(f) { var l = LIEUX[tout.length]; tout.push({ nom: l[0], x: l[1], y: l[2], fois: l[3] || 1, f: f, q: null, fin: -entre(0, 60), n: 0 }); }
  function dialogue(a, b, n) { var l = [regarder(a, b), regarder(b, a)], i; for (i = 0; i < n; i++) { var p = i % 2 ? b : a, e = i % 2 ? a : b, d = entre(1.1, 2); l.push(dire(p, de(['note', 'coeur', '?', '!', 'pomme', 'etoile']), d)); l.push(tous([geste(p, 'parler', d), geste(e, 'ecouter', d)])); } l.push(dire(de([a, b]), 'ha', 1.2)); l.push(tous([geste(a, 'rire', 1.3), geste(b, 'rire', 1.3)])); return suite(l); }

  // --- le marche : on sort, on achete, on se retrouve pour bavarder, on rentre avec ses courses
  var vendeurs = sorte('vendeur');
  var BIENS = ['pomme', 'pain', 'carotte', 'fleur', 'poisson'];
  function courses(a, p, i, dec) { var e = pts.etal[i].slice(), v = vendeurs.filter(function (q) { return q.etal === i; })[0]; e[0] += [12, 0, -12, 13, -13][i]; if (i > 2) e[1] = 853; return suite([faire(function () { a.sac = 0; }), paraitre(a, p, 1), geste(a, 'saluer', .7), aller(a, e[0] + dec, e[1] + 3, entre(34, 42)), regarder(a, e[0]), dire(a, BIENS[i], 1.3), tous([geste(a, 'parler', 1.1), geste(v, 'saluer', 1.1)]), tous([geste(v, 'tendre', .8), geste(a, 'tendre', .8), lancer(BIENS[i], [e[0], e[1] - 30], [e[0] + dec, e[1] - 20], 12, .7)]), faire(function () { a.sac = 1; }), dire(v, 'coeur', 1), geste(a, 'joie', .7)]); }
  function marche(a, b, pa, pb, ra, rb) { histoire(function () { var i = Math.floor(m.H() * 5), j = (i + 1 + Math.floor(m.H() * 4)) % 5; return suite([pause(entre(.3, 3)), tous([courses(a, pa, i, -11), suite([pause(entre(.3, 2.5)), courses(b, pb, j, 11)])]), tous([aller(a, ra[0], ra[1], 38), aller(b, rb[0], rb[1], 38)]), dialogue(a, b, 3 + Math.floor(m.H() * 3)), tous([geste(a, 'saluer', .9), geste(b, 'saluer', .9)]), tous([suite([aller(a, pa[0], pa[1], 36), paraitre(a, pa, 0)]), suite([aller(b, pb[0], pb[1], 36), paraitre(b, pb, 0)])])]); }); }
  marche(N.client0, N.client1, pts.porte[1], pts.porte[0], [pts.fontaine[0][0], pts.fontaine[0][1] + 9], [pts.fontaine[0][0] + 24, pts.fontaine[0][1] + 11]);
  marche(N.client2, N.client3, pts.porte[6], pts.porte[7], [1015, 850], [1039, 852]);

  // --- la panne : le conducteur s'enerve, le mecano accourt, repare... jusqu'a la prochaine fois
  var ch = N.chauffeur, me = N.mecano, pa = pts.panne, st = pts.station[0]; placer(ch, pa[1][0], pa[1][1]); ch.al = 1; placer(me, st[0], st[1]); me.al = 1;
  histoire(function () { return suite([faire(function () { m.monde.repare = false; for (var k = 0; k < 5; k++) m.bouffee(pa[0][0] - 20, pa[0][1] - 30, 9, 22, 2.5); }), dire(ch, '!', 1.2), geste(ch, 'peur', .9), aller(ch, pa[0][0] + 4, pa[0][1] + 4, 52), faire(function () { ch.face = -1; }), dire(ch, 'rage', 1.8), geste(ch, 'rage', 1.8), faire(function () { ch.tir = T(); }), pause(.5), dire(ch, '?', 1.4), geste(ch, 'hanches', 1),
    tous([suite([faire(function () { ch.face = -1; }), geste(ch, 'saluer', 2.2)]), suite([pause(.6), regarder(me, 999), dire(me, '!', 1), geste(me, 'saluer', .7)])]), tous([aller(me, pa[0][0] - 2, pa[0][1] + 7, 78), aller(ch, pa[0][0] + 26, pa[0][1] + 2, 30)]), faire(function () { me.face = -1; ch.face = -1; }), dialogue(ch, me, 2), faire(function () { me.face = -1; }), dire(me, 'cle', 2.6), tous([geste(me, 'marteau', entre(2.6, 4)), suite([geste(ch, 'hanches', 1.2), geste(ch, 'ecouter', 1.2)])]), faire(function () { m.monde.repare = true; }), dire(ch, 'coeur', 1.6), tous([geste(ch, 'joie', 1.6), suite([regarder(me, ch), geste(me, 'saluer', 1.4)])]), tous([aller(me, st[0], st[1], 46), aller(ch, pa[1][0], pa[1][1], 34)]), tous([geste(ch, 'hanches', entre(3, 6)), geste(me, 'rien', 2)])]); });

  // --- la terrasse : le serveur va d'une table a l'autre, les clients l'appellent
  var se = N.serveur, bar = pts.bar[0]; placer(se, bar[0], bar[1]); se.al = 1; se.vide = 1;
  histoire(function () { var i = de([0, 1]), t = pts.table[i], g = sorte('perso').filter(function (p) { return Math.abs(p.o[0] - t[0]) < 40 && Math.abs(p.o[1] - t[1]) < 30; }), q = de(g); return suite([pause(entre(.4, 1.6)), dire(q, 'tasse', 1.5), tous([geste(q, 'saluer', 1.3), suite([pause(.5), regarder(se, q), geste(se, 'saluer', .7)])]), faire(function () { se.vide = 0; se.gl = 'porter'; }), aller(se, t[0] - 2, t[1] + 9, 48), faire(function () { se.vide = 1; se.gl = 'rien'; }), dire(q, 'coeur', 1.2), tous([geste(se, 'tendre', .8)].concat(g.map(function (p) { return geste(p, 'joie', .8); }))), dialogue(se, q, 1), aller(se, bar[0], bar[1], 48), geste(se, 'hanches', .6)]); });

  // --- le match : passes, courses, buts
  var E = [N.enfant0, N.enfant1, N.enfant2], ba = sorte('balle')[0], tenant = 0; E.forEach(function (e, i) { placer(e, 1623 + 60 * i, 1001 + 7 * i); e.al = 1; }); placer(ba, 1631, 1002);
  function tir(e, x, y, h, d) { var t = 0, x0, y0; return function (dt) { if (!t) { x0 = X(ba); y0 = Y(ba); e.face = x > X(e) ? 1 : -1; e.tir = T(); } t += dt / d; var k = Math.min(1, t); placer(ba, x0 + (x - x0) * k, y0 + (y - y0) * k); ba.h = 4 * h * k * (1 - k); ba.parts[0].rot += (x > x0 ? 1 : -1) * dt * 9; return t >= 1; }; }
  histoire(function () {
    var e = E[tenant], j = (tenant + 1 + Math.floor(m.H() * 2)) % 3, r = E[j], u = E[3 - tenant - j], x = entre(1593, 1798), y = entre(989, 1021), d;
    if (m.H() < .24) { var c = m.H() < .5 ? -1 : 1, bx = c < 0 ? 1569 : 1823, g = de([r, u]); tenant = E.indexOf(g); return suite([aller(e, X(ba) - 8 * c, Y(ba), 70), tous([tir(e, bx, 1005, 12, Math.abs(bx - X(ba)) / 260 + .15)]), dire(e, 'balle', 1.6), tous([geste(e, 'joie', 1.7), suite([pause(.2), geste(r, 'joie', 1.3)]), suite([pause(.35), geste(u, 'rage', 1.1)])]), aller(g, bx - c * 2, 1006, 80), tous([tir(g, 1698, 1005, 20, .8), aller(e, entre(1603, 1783), entre(991, 1019), 60)]), aller(g, 1691, 1005, 85)]); }
    tenant = j; d = Math.sqrt(Math.pow(x - X(ba), 2) + Math.pow(y - Y(ba), 2)) / 170 + .3; var s = x > X(ba) ? 1 : -1;
    return suite([aller(e, X(ba) - 7 * s, Y(ba), 70), tous([tir(e, x, y, entre(6, 30), d), aller(r, x + 7 * s, y, 105), aller(u, entre(1593, 1798), entre(989, 1021), 58)]), m.H() < .3 ? geste(e, 'saluer', .5) : pause(.08)]); });

  // --- le berger, son chien et les moutons
  var be = N.berger, c1 = N.chien, tp = m.troupeau; placer(be, 60, 836); be.al = 1; placer(c1, 82, 838); c1.al = 1; var cote = 0;
  function tour(a, cx, cy, rx, ry, n, v) { var w = Math.PI, fin = w + n * 2 * Math.PI; return function (dt) { w += v / rx * dt; var x = cx() + rx * Math.cos(w), y = cy() + ry * Math.sin(w); a.face = x > X(a) ? 1 : -1; placer(a, x, y); a.vc = v; return w >= fin; }; }
  histoire(function () { cote = 1 - cote; var vx = cote ? 34 : -16, cx = function () { return 110 + tp.x; }; return suite([geste(be, 'hanches', entre(1.5, 4)), regarder(be, 130), dire(be, 'note', 1.2), geste(be, 'tendre', .9), faire(function () { tp.peur = T() + 5; tp.x = vx; }), aller(c1, 70, 826, 95), tour(c1, cx, function () { return 820; }, 58, 20, 1 + Math.floor(m.H() * 2), 120), aller(c1, X(be) + 22, 838, 100), faire(function () { c1.face = -1; c1.content = T() + 3; }), dire(c1, 'coeur', 1.5), regarder(be, c1), geste(be, 'tendre', 1.3)]); });

  // --- le fermier contre le corbeau
  var fe = N.fermier, co = sorte('corbeau')[0]; placer(fe, 605, 834); fe.al = 1;
  histoire(function () { return suite([faire(function () { fe.face = -1; }), geste(fe, 'piocher', entre(3, 5)), pause(.3), function () { return !co.vol; }, regarder(fe, 657), dire(fe, '!', 1), geste(fe, 'peur', .6), aller(fe, 631, 828, 70), dire(fe, 'rage', 1.5), faire(function () { co.chasse = 1; }), geste(fe, 'rage', 1.6), geste(fe, 'joie', 1), aller(fe, 605, 834, 34)]); });

  // --- la peche : ca mord, il le montre, il le relache
  var pe = sorte('pecheur')[0], po = sorte('poisson')[0];
  function saut(a, b, h, d, al) { var t = 0; return function (dt) { po.manuel = 1; t += dt / d; var k = Math.min(1, t); po.al = 1; po.sx = b[0] > a[0] ? 1 : -1; po.x = a[0] + (b[0] - a[0]) * k - po.o[0]; po.y = a[1] + (b[1] - a[1]) * k - 4 * h * k * (1 - k) - po.o[1]; po.rot = po.sx * (-.6 + 1.6 * k); return t >= 1; }; }
  function onde(x, y) { return faire(function () { m.ronds.push({ x: x, y: y, t: 0, r: 26 }); }); }
  histoire(function () { var l = [765, 568], h = [pe.o[0] + 17, pe.o[1] - 30]; return suite([pause(entre(.5, 1.5)), function () { return !po.saut; }, onde(l[0], l[1]), dire(pe, '!', 1), faire(function () { pe.ferre = 1; po.manuel = 1; }), geste(pe, 'rage', 1.5), faire(function () { pe.ferre = 0; }), onde(l[0], l[1]), saut(l, h, 30, .7), dire(pe, 'poisson', 1.9), tous([geste(pe, 'joie', 1.9), (function () { var t = 0; return function (dt) { t += dt; po.x = h[0] - po.o[0]; po.y = h[1] - 8 - po.o[1]; po.rot = .5 * Math.sin(t * 20); return t > 1.9; }; })()]), saut(h, l, 26, .7), onde(l[0], l[1]), faire(function () { po.al = 0; po.manuel = 0; }), geste(pe, 'saluer', .9)]); });

  // --- le renard voleur de saucisses
  var ca = N.campeur, re = sorte('renard')[0], cp = pts.camp[0], rx = re.o[0], ry = re.o[1]; placer(ca, cp[0], cp[1]); ca.al = 1; ca.face = -1;
  histoire(function () { return suite([tous([suite([faire(function () { ca.face = -1; }), dire(ca, 'saucisse', 2), geste(ca, 'tendre', entre(2.5, 4))]), suite([faire(function () { re.flaire = 1; }), pause(1.5), faire(function () { re.flaire = 0; })])]), geste(ca, 'hanches', .8), faire(function () { re.flaire = 1; }), aller(re, cp[0] + 74, cp[1] + 2, 62), pause(.6), aller(re, cp[0] + 24, cp[1] + 3, 24), faire(function () { re.flaire = 0; re.butin = 1; }), pause(.3), dire(ca, '!', 1), tous([aller(re, rx, ry, 120), suite([faire(function () { ca.face = 1; }), geste(ca, 'peur', .4), faire(function () { ca.gl = 'rage'; }), aller(ca, cp[0] + 92, cp[1] + 4, 66), dire(ca, 'rage', 1.4), geste(ca, 'rage', 1.3)])]), dire(re, 'saucisse', 1.6), pause(1), faire(function () { re.butin = 0; }), dire(re, 'coeur', 1.3), aller(ca, cp[0], cp[1], 34), faire(function () { ca.face = -1; }), geste(ca, 'hanches', entre(1, 3))]); });

  // --- les touristes et l'ours photographe
  var to = [N.touriste0, N.touriste1, N.touriste2], ou = sorte('ours')[0], tp5 = pts.porte[5];
  histoire(function () { var bx = ou.o[0] + 52, by = ou.o[1] + 50; return suite([pause(entre(.5, 3)), tous(to.map(function (a, i) { return suite([pause(i * .5), paraitre(a, tp5, 1), aller(a, bx + 19 * i, by + 2 * (i % 2), 40 - 3 * i + (i === 2 ? 14 : 0)), regarder(a, ou)]); })), dire(to[0], 'photo', 1.5), tous([geste(to[0], 'saluer', 1.2), geste(to[2], 'joie', 1.2)]), faire(function () { ou.photo = T() + 5; }), tous(to.map(function (a, i) { return geste(a, ['hanches', 'saluer', 'joie'][i], 4.2); })), dire(to[1], 'coeur', 1.5), dialogue(to[0], to[1], 2), tous(to.map(function (a, i) { return suite([geste(a, 'saluer', .8), pause(i * .3), aller(a, tp5[0], tp5[1], 40 + 5 * i), paraitre(a, tp5, 0)]); }))]); });

  // --- le plongeur
  var pl = N.plongeur, p0 = pts.ponton[0], p1 = pts.ponton[1]; placer(pl, p0[0], p0[1]); pl.al = 1;
  histoire(function () { var ax = entre(820, 852), ay = entre(566, 578), t = 0; return suite([faire(function () { pl.face = -1; }), geste(pl, 'hanches', entre(1, 3)), geste(pl, 'saluer', .9), aller(pl, p1[0], p1[1], 82), faire(function () { pl.gl = 'plonger'; }), function (dt) { t += dt / .75; var k = Math.min(1, t); placer(pl, p1[0] + (ax - p1[0]) * k, p1[1] + (ay - p1[1]) * k); pl.h = 4 * 30 * k * (1 - k); pl.vrille = -2.5 * k; return t >= 1; }, faire(function () { pl.al = 0; pl.h = 0; pl.vrille = 0; for (var k = 0; k < 9; k++) m.vols.push({ ic: 'goutte', a: [ax, ay], b: [ax + entre(-26, 26), ay + entre(-3, 6)], h: entre(10, 26), t: T(), d: entre(.45, .8), seul: 1 }); }), onde(ax, ay), pause(1.1), onde(ax - 8, ay), faire(function () { pl.al = 1; pl.nage = 1; pl.h = -23; }), dire(pl, 'ha', 1.1), geste(pl, 'joie', .9), faire(function () { pl.gl = 'nager'; }), aller(pl, p1[0] - 6, p1[1] + 6, 24), faire(function () { pl.nage = 0; pl.h = 0; pl.gl = 'rien'; placer(pl, p1[0] + 4, p1[1]); }), geste(pl, 'joie', .7), aller(pl, p0[0], p0[1], 44)]); });

  // --- le chien du bord de route court apres les velos, l'enfant le rappelle... et la foule fait la vague
  var c2 = N.chien2; placer(c2, 1215, 1058); c2.al = 1;
  histoire(function () { var b = sorte('velo').filter(function (q) { return q.o[1] > 900; })[0], x = de([1310, 1440, 1535]); return suite([faire(function () { c2.flaire = 1; }), pause(entre(1, 2.5)), faire(function () { c2.flaire = 0; }), b && Math.abs(X(b) - X(c2)) < 260 ? suite([dire(c2, '!', .8), aller(c2, Math.min(1575, X(b) + 40), 1062, 110)]) : aller(c2, x, 1062, entre(36, 80)), faire(function () { c2.content = T() + 2.5; }), m.H() < .4 ? dire(c2, 'coeur', 1.2) : pause(.1), pause(entre(.6, 1.8)), aller(c2, entre(1185, 1275), 1058, 52)]); });
  histoire(function () { return suite([pause(.3), faire(function () { var p = sorte('public'), s = m.H() < .5 ? 1 : -1; p.forEach(function (a) { a.ola = T() + .1 + (s > 0 ? a.o[0] - 400 : 1850 - a.o[0]) / 620 + entre(0, .12); }); }), pause(3)]); });

  (function () {
  // ========== le vieux village : betes et gens. Chaque histoire tire au sort sa version.
  var ou = pts.v; function pose1(n, p) { var a = N[n]; placer(a, p[0], p[1]); a.al = 1; a.maison = p; return a; }
  function absent(n, p) { var a = N[n]; placer(a, p[0], p[1]); a.al = 0; a.maison = p; return a; }
  function sautille(a, x, y, h, d) { var t = 0, x0, y0; return function (dt) { if (!t) { x0 = X(a); y0 = Y(a); a.face = x > x0 ? 1 : -1; } t += dt / d; var k = Math.min(1, t); placer(a, x0 + (x - x0) * k, y0 + (y - y0) * k); a.h = 4 * h * k * (1 - k); return t >= 1; }; }
  function picore(a, d) { return suite([faire(function () { a.flaire = 1; }), pause(d), faire(function () { a.flaire = 0; })]); }
  function rentre(a, v) { return function () { return suite([aller(a, a.maison[0], a.maison[1], v)]); }; }
  function puis(f) { var g = null; return function (dt) { if (!g) g = f(); return g(dt); }; }   // l'etape se decide au moment ou elle commence
  function tenir(a, ic) { return faire(function () { a.butin = ic || 0; }); }
  function calin(h, b) { return suite([regarder(h, b), regarder(b, h), tous([geste(h, 'tendre', 1.6), dire(b, 'coeur', 1.6), faire(function () { b.content = T() + 3; })]), pause(.4)]); }

  // --- la basse-cour : la fermiere et le grain, ou le chat qui guette et le coq qui defend
  var fm = absent('fermiere', ou.grange), P4 = ['poule0', 'poule1', 'poule2', 'poule3'].map(function (n, i) { return pose1(n, [398 + 24 * i, 818 + 9 * (i % 2)]); }), coq = pose1('coq', [466, 836]), mi = pose1('minet', [300, 842]);
  histoire(function () {
    if (m.H() < .5) { var l = [paraitre(fm, ou.grange, 1), aller(fm, 426, 812, 34), dire(fm, 'note', 1.2), geste(fm, 'saluer', .9)], k; for (k = 0; k < 3; k++) l.push(puis(function () { var gx = entre(405, 470), gy = entre(826, 842); return suite([regarder(fm, gx), tous([geste(fm, 'tendre', .7), lancer('grain', [X(fm) + 8, Y(fm) - 20], [gx, gy], 16, .6)]), tous(P4.concat([coq]).map(function (p, i) { return suite([pause(.12 * i), aller(p, gx + 11 * (i - 2), gy + (i % 2 ? 4 : -3), entre(50, 75)), picore(p, entre(1, 1.8))]); }))]); }));
      return suite(l.concat([m.H() < .5 ? suite([dire(P4[1], 'oeuf', 1.8), regarder(fm, P4[1]), geste(fm, 'joie', 1.4)]) : dire(coq, 'coeur', 1.3), aller(fm, ou.grange[0], ou.grange[1], 34), paraitre(fm, ou.grange, 0)])); }
    return suite([faire(function () { mi.flaire = 1; }), aller(mi, 360, 836, 15), pause(1), dire(mi, 'poule', 1.4), aller(mi, 382, 834, 11), faire(function () { mi.flaire = 0; }), dire(coq, '!', 1), tous([suite([pause(.2), aller(coq, 398, 836, 105)])].concat(P4.map(function (p, i) { return suite([pause(.1 * i), aller(p, 435 + 16 * i, 812 + 8 * (i % 3), 90)]); }))), dire(coq, 'rage', 1.3), tous([aller(mi, 300, 842, 135), suite([pause(.15), aller(coq, 348, 838, 110)])]), dire(mi, '?', 1.2), faire(function () { coq.face = 1; }), dire(coq, 'note', 1.5), pause(.6), aller(coq, 466, 836, 34), tous(P4.map(function (p) { return rentre(p, 30)(); }))]); });

  // --- la boulangerie : la baguette volee
  var bo = absent('boulangere', ou.boulanger), c3 = pose1('chien3', [136, 706]), bx = ou.boulanger[0], by = ou.boulanger[1];
  histoire(function () { var fin = m.H(); return suite([faire(function () { bo.butin = 'baguette'; }), paraitre(bo, ou.boulanger, 1), aller(bo, bx + 46, by + 8, 30), dire(bo, 'baguette', 1.5), faire(function () { c3.flaire = 1; }), pause(.8), faire(function () { c3.flaire = 0; }), dire(c3, 'baguette', 1.3), aller(c3, bx + 84, by + 27, 38), pause(.5), fin < .3 ? suite([regarder(bo, c3), geste(bo, 'hanches', .8), lancer('pain', [X(bo) + 46, by - 12], [bx + 84, by + 17], 18, .6), faire(function () { c3.content = T() + 4; }), dire(c3, 'coeur', 1.5), calin(bo, c3)])
    : suite([tenir(bo, 0), tenir(c3, 'baguette'), dire(bo, '!', .9), tous([suite([aller(c3, bx + 130, by + 42, 125), aller(c3, bx + 96, by + 66, 110), aller(c3, 132, 702, 115)]), suite([geste(bo, 'peur', .5), faire(function () { bo.gl = 'rage'; }), aller(bo, bx + 64, by + 38, 72), dire(bo, 'rage', 1.5), geste(bo, 'rage', 1.4)])]), fin < .65 ? suite([pause(.6), dire(c3, '?', 1.1), aller(c3, bx + 92, by + 44, 30), tenir(c3, 0), tenir(bo, 'baguette'), geste(bo, 'joie', 1), calin(bo, c3)]) : suite([faire(function () { c3.flaire = 1; }), pause(1.2), tenir(c3, 0), faire(function () { c3.flaire = 0; }), dire(c3, 'coeur', 1.5), geste(bo, 'hanches', 1.4), dire(bo, 'ha', 1.3), geste(bo, 'rire', 1.3)])]),
    aller(bo, bx, by, 34), paraitre(bo, ou.boulanger, 0), tenir(bo, 0), aller(c3, 136, 706, 40)]); });

  // --- le facteur et le chien du hameau
  var fa = absent('facteur', [300, 354]), c4 = pose1('chien4', [548, 354]), hb = absent('habitante', ou.porteH[0]), po1 = ou.porteH[0], po2 = ou.porteH[1];
  histoire(function () { var ami = m.H() < .55; return suite([tenir(fa, 'lettre'), paraitre(fa, [330, 354], 1), dire(fa, 'note', 1.2), aller(fa, po1[0] - 20, 353, 42), geste(fa, 'saluer', .9), paraitre(hb, po1, 1), regarder(hb, fa), tous([geste(fa, 'tendre', .8), lancer('lettre', [po1[0] - 12, 333], [po1[0], po1[1] - 18], 9, .6)]), dire(hb, 'coeur', 1.3), dialogue(hb, fa, 2), geste(hb, 'saluer', .8), paraitre(hb, po1, 0), aller(fa, po2[0] - 34, 354, 42), dire(c4, '!', .9), ami
    ? suite([tous([aller(c4, po2[0] + 4, 355, 95), geste(fa, 'peur', .8)]), dire(fa, 'os', 1.4), geste(fa, 'tendre', .7), lancer('os', [po2[0] - 24, 334], [po2[0] + 6, 350], 14, .6), faire(function () { c4.content = T() + 5; }), dire(c4, 'coeur', 1.5), calin(fa, c4), tenir(fa, 0), aller(fa, po2[0], 353, 30), geste(fa, 'tendre', .7), dire(fa, 'note', 1.2)])
    : suite([tous([aller(c4, po2[0] + 2, 355, 110), geste(fa, 'peur', .7)]), tenir(fa, 0), faire(function () { fa.gl = 'courir'; }), tous([aller(fa, 350, 354, 104), suite([pause(.25), aller(c4, 400, 355, 98), dire(c4, 'rage', 1.2)])]), faire(function () { fa.gl = 'rien'; }), geste(fa, 'rage', 1), dire(c4, 'lettre', 1.4), pause(.5)]),
    tous([suite([aller(fa, 330, 354, 46), paraitre(fa, [330, 354], 0)]), aller(c4, 548, 354, 40)])]); });

  // --- devant la mairie : le chat, le chien et le vieux monsieur
  var ch2 = pose1('mistigri', [1412, 355]), c5 = pose1('filou', [1262, 356]), pa2 = pose1('papi', [1338, 355]);
  histoire(function () { var v = m.H(); if (v < .4) return suite([dire(c5, '!', .9), tous([aller(c5, 1376, 356, 92), suite([pause(.5), dire(ch2, '?', .7)])]), faire(function () { ch2.face = -1; }), dire(ch2, 'rage', 1.3), sautille(ch2, 1400, 355, 12, .35), dire(c5, '!', .9), tous([aller(c5, 1240, 356, 120), suite([aller(ch2, 1330, 355, 100), dire(ch2, 'note', 1.3)]), dire(pa2, 'ha', 1.3), geste(pa2, 'rire', 1.5)]), regarder(pa2, ch2), calin(pa2, ch2), tous([aller(ch2, 1412, 355, 34), aller(c5, 1262, 356, 30)])]);
    if (v < .7) return suite([dire(pa2, 'os', 1.3), tous([geste(pa2, 'tendre', .7), lancer('os', [1346, 334], [1440, 352], 30, .9)]), aller(c5, 1436, 356, 110), tenir(c5, 'os'), aller(c5, 1356, 356, 80), tenir(c5, 0), calin(pa2, c5), regarder(ch2, pa2), dire(ch2, '?', 1.2), aller(ch2, 1318, 356, 40), calin(pa2, ch2), tous([aller(ch2, 1412, 355, 30), aller(c5, 1262, 356, 34)])]);
    return suite([aller(ch2, 1300, 356, 26), dire(ch2, '?', 1), aller(c5, 1282, 357, 20), tous([dire(ch2, 'coeur', 1.6), dire(c5, 'coeur', 1.6)]), pause(1.4), dire(c5, 'zzz', 3), pause(1.2), dire(ch2, 'zzz', 3), pause(3.4), dire(pa2, 'coeur', 1.4), geste(pa2, 'joie', .9), aller(ch2, 1412, 355, 28)]); });

  // --- l'ane tetu
  var an = pose1('ane', [70, 1064]), ar = pose1('anier', [122, 1062]);
  histoire(function () { var l = [regarder(ar, an), geste(ar, 'saluer', .8), faire(function () { ar.face = 1; an.face = 1; }), tous([aller(ar, 158, 1062, 18), aller(an, 104, 1064, 18)]), dire(an, 'non', 1.4), regarder(ar, an), geste(ar, 'tendre', 1.5), dire(ar, 'rage', 1.2), geste(ar, 'rage', 1.2)];
    if (m.H() < .6) l = l.concat([pause(.6), dire(ar, '?', 1.1), geste(ar, 'hanches', 1), faire(function () { ar.butin = 'carotte'; ar.face = 1; }), dire(an, 'carotte', 1.3), tous([aller(ar, 300, 1062, 44), suite([pause(.3), aller(an, 256, 1064, 46)])]), regarder(ar, an), geste(ar, 'tendre', .8), tenir(ar, 0), picore(an, 1.3), calin(ar, an)]);
    else l = l.concat([dire(an, 'ha', 1.2), faire(function () { an.flaire = 1; }), pause(.5), faire(function () { an.flaire = 0; }), dire(ar, '!', .8), faire(function () { ar.gl = 'courir'; }), tous([aller(ar, 300, 1062, 96), aller(an, 236, 1064, 84)]), faire(function () { ar.gl = 'rien'; }), dire(an, 'note', 1.3), geste(ar, 'rire', 1.3)]);
    return suite(l.concat([tous([aller(ar, 122, 1062, 30), aller(an, 70, 1064, 27)])])); });

  // --- le pain pour les canards
  var ma = absent('mamie', [912, 846]), dk = A.filter(function (a) { return a.t === 'canard' && !a.rang && a.o[1] > 700; })[0];
  histoire(function () { var l = [paraitre(ma, [912, 846], 1), aller(ma, 872, 838, 22), faire(function () { ma.face = -1; }), dire(ma, 'pain', 1.5)], k; for (k = 0; k < 3; k++) l.push(puis(function () { var gx = entre(806, 828), gy = entre(786, 808); return suite([tous([geste(ma, 'tendre', .7), lancer('pain', [864, 818], [gx, gy], 18, .8)]), onde(gx, gy), faire(function () { dk.bx = gx - dk.o[0]; dk.by = gy - dk.o[1]; dk.qui = T() + 7; }), pause(entre(2, 3.2))]); })); return suite(l.concat([dire(dk, 'coeur', 1.6), geste(ma, 'joie', 1), geste(ma, 'saluer', .8), aller(ma, 912, 846, 22), paraitre(ma, [912, 846], 0)])); });

  // --- la recreation : on joue au loup, et le chiot s'en mele
  var el = ['eleve0', 'eleve1', 'eleve2'].map(function (n) { return absent(n, ou.ecole); }), mt = absent('maitresse', ou.ecole), ct = pose1('chiot', [1688, 655]);
  histoire(function () { var loup = Math.floor(m.H() * 3), l = [tous(el.map(function (e, i) { return suite([pause(.35 * i), paraitre(e, ou.ecole, 1), aller(e, 1700 + 34 * i, 620 + 14 * (i % 2), 76)]); })), puis(function () { return dire(el[loup], 'ha', 1); })], k, chien = m.H() < .6;
    function manche() { return puis(function () { var p = (loup + 1 + Math.floor(m.H() * 2)) % 3, q = 3 - loup - p, x = entre(1690, 1778), y = entre(612, 662), e = el[loup], c = el[p]; loup = p; return suite([tous([suite([aller(c, x, y, 82)]), suite([pause(.2), aller(e, x + (X(e) < x ? -12 : 12), y, 86)]), aller(el[q], entre(1690, 1778), entre(612, 662), 50), chien ? suite([pause(.3), aller(ct, x + 20, y + 5, 90)]) : pause(.1)]), dire(c, '!', .7), tous([geste(e, 'joie', .7), geste(c, 'rage', .6)])]); }); }
    for (k = 0; k < 5; k++) l.push(manche()); if (chien) l = l.concat([puis(function () { return suite([aller(ct, X(el[0]) + 18, Y(el[0]), 60), calin(el[0], ct)]); })]);
    return suite(l.concat([paraitre(mt, ou.ecole, 1), dire(mt, 'cloche', 1.8), geste(mt, 'saluer', 1.6), tous(el.map(function (e, i) { return suite([pause(.3 * i), aller(e, ou.ecole[0], ou.ecole[1], 60), paraitre(e, ou.ecole, 0)]); })), paraitre(mt, ou.ecole, 0), dire(ct, '?', 1.2), aller(ct, 1688, 655, 34)])); });

  // --- les lapins de la lisiere : saute-mouton, puis la carotte
  var L3 = ['lapin0', 'lapin1', 'lapin2'].map(function (n, i) { return pose1(n, [1648 + 34 * i, 584 - 5 * (i % 2)]); });
  histoire(function () { if (m.H() < .55) { var l = [dire(L3[0], 'note', 1.1)], k; for (k = 0; k < 4; k++) (function (i) { l.push(puis(function () { var a = L3[i % 3], b = L3[(i + 1) % 3], s = k % 2 ? 1 : (X(b) > 1700 ? -1 : 1); return suite([aller(a, X(b) - 20 * s, Y(b), 60), sautille(a, X(b) + 20 * s, Y(b), 24, .55), pause(.25)]); })); })(k); return suite(l.concat([tous([dire(L3[1], 'ha', 1.2), dire(L3[2], 'coeur', 1.2)]), tous(L3.map(function (a) { return rentre(a, 34)(); }))])); }
    return suite([dire(L3[1], 'carotte', 1.5), tous([aller(L3[0], 1700, 580, 82), aller(L3[2], 1724, 582, 88)]), dire(L3[0], 'rage', 1), sautille(L3[0], 1704, 580, 10, .3), dire(L3[2], 'rage', 1), sautille(L3[2], 1720, 582, 10, .3), pause(.3), aller(L3[1], 1712, 586, 50), picore(L3[1], 1.5), dire(L3[1], 'coeur', 1.3), tous([dire(L3[0], '?', 1.2), dire(L3[2], '?', 1.2)]), pause(.8), tous(L3.map(function (a) { return rentre(a, 30)(); }))]); });

  // --- le petit bal
  var mu = pose1('musicien', [1764, 950]), da = absent('danseuse', [1825, 920]), de2 = absent('danseur', [1841, 930]), c6 = pose1('pataud', [1825, 942]);
  histoire(function () { var cx = 1803, cy = 932; function ronde(a, d, n, v) { var w = d; return function (dt) { w += v * dt; placer(a, cx + 19 * Math.cos(w), cy + 7 * Math.sin(w)); a.vc = 40; a.face = Math.cos(w) > 0 ? -1 : 1; a.gl = 'danser'; if (w > d + n * 2 * Math.PI) { a.gl = 'rien'; return true; } return false; }; }
    return suite([faire(function () { mu.gl = 'jouer'; }), dire(mu, 'note', 1.5), pause(1), tous([suite([paraitre(da, [1825, 920], 1), aller(da, cx + 19, cy, 44)]), suite([pause(.5), paraitre(de2, [1841, 930], 1), aller(de2, cx - 19, cy, 52)])]), tous([ronde(da, 0, 3, 2.1), ronde(de2, Math.PI, 3, 2.1), suite([pause(1.2), dire(mu, 'note', 1.5), pause(2.2), dire(c6, 'note', 1.5), m.H() < .6 ? tour(c6, function () { return cx; }, function () { return cy + 4; }, 40, 11, 1, 92) : sautille(c6, 1817, 942, 9, .5), dire(mu, 'note', 1.5)])]), faire(function () { mu.gl = 'rien'; }), tous([geste(da, 'joie', 1.3), geste(de2, 'joie', 1.3), dire(da, 'coeur', 1.4), geste(mu, 'saluer', 1.2)]), calin(de2, c6), tous([suite([aller(da, 1825, 920, 36), paraitre(da, [1825, 920], 0)]), suite([aller(de2, 1841, 930, 36), paraitre(de2, [1841, 930], 0)]), aller(c6, 1825, 942, 26)])]); });

  // --- l'epicerie : les pommes qui roulent
  var ep = absent('epicier', ou.epicerie), cl = absent('cliente', [1700, 735]), c7 = pose1('roquet', [1772, 752]), ex = ou.epicerie[0], ey = ou.epicerie[1];
  histoire(function () { var l = [tous([paraitre(ep, ou.epicerie, 1), suite([paraitre(cl, [1752, 742], 1), aller(cl, ex - 26, ey + 5, 34)])]), dialogue(ep, cl, 2), tous([geste(ep, 'tendre', .8), lancer('pomme', [ex, ey - 20], [ex - 20, ey - 14], 10, .6)]), faire(function () { cl.sac = 1; }), dire(cl, 'coeur', 1.1)];
    if (m.H() < .6) l = l.concat([aller(cl, ex - 44, ey + 14, 30), dire(cl, '!', .9), lancer('pomme', [ex - 44, ey - 2], [1766, 750], 14, .7), geste(cl, 'peur', .6), aller(c7, 1766, 753, 80), tenir(c7, 'pomme'), m.H() < .5 ? suite([aller(c7, ex - 62, ey + 18, 50), tenir(c7, 0), calin(cl, c7)]) : suite([tous([aller(c7, 1756, 768, 110), geste(cl, 'rage', 1)]), tenir(c7, 0), dire(c7, 'coeur', 1.3), dire(ep, 'ha', 1.2), geste(ep, 'rire', 1.3)])]);
    return suite(l.concat([geste(ep, 'saluer', .9), tous([suite([aller(cl, 1752, 742, 34), paraitre(cl, [1752, 742], 0), faire(function () { cl.sac = 0; })]), paraitre(ep, ou.epicerie, 0), aller(c7, 1772, 752, 30)])])); });
  // --- la place du marche : des promeneurs vont d'etal en etal, sans passer par le metteur en scene
  var FL = [0, 1, 2, 3, 4, 5].map(function (i) { return N['flaneur' + i]; }), ET = pts.etal, BIEN = ['pomme', 'pain', 'carotte', 'fleur', 'poisson'], FO = pts.fontaine[0];
  // la place est ronde : on s'arrete du cote de la fontaine, et on en fait le tour sans marcher dedans
  var CX = FO[0], CY = FO[1] - 13;
  function contourne(a, x, y, v) { return aller(a, x, y, v); }
  var HALTES = ET.map(function (e, i) { return { x: e[0] + [0, -11, 0, 0, 0][i], y: e[1] + [0, 3, 0, 0, 0][i], e: i }; }).concat(ET.map(function (e, i) { return { x: e[0] + [5, 11, -5, 7, -7][i], y: e[1] + [13, 4, 13, 9, 9][i], e: i }; }), [{ x: CX - 42, y: CY + 2, f: 1 }, { x: CX + 42, y: CY + 2, f: 1 }, { x: CX - 9, y: CY + 31, f: 1 }, { x: 1076, y: 853 }, { x: 1020, y: 838 }]);
  function halteLibre() { var l = HALTES.filter(function (q) { return !q.par; }); return l[Math.floor(m.H() * l.length)]; }
  function marchand(i) { return sorte('vendeur').filter(function (v) { return v.etal === i; })[0]; }
  function visite(a) {
    var q = halteLibre(), v = q.e === undefined ? null : marchand(q.e), vit = entre(27, 35), l, chance = m.H(), b; if (a.halte) a.halte.par = null; a.halte = q; q.par = a;
    b = FL.filter(function (o) { return o !== a && o.calme && Math.abs(X(o) - X(a)) < 90; })[0];
    var c = b && (X(a) < X(b) ? -1 : 1); if (b && pris(X(b) + 21 * c, Y(b) + 1)) c = -c; if (b && chance < .3 && !pris(X(b) + 21 * c, Y(b) + 1)) { q.par = null; a.halte = null; b.calme = 0; b.occ = suite([pause(.1), function () { return a.fini; }]); a.fini = 0; return suite([contourne(a, X(b) + 21 * c, Y(b) + 1, vit), dialogue(a, b, 2 + Math.floor(m.H() * 2)), geste(a, 'saluer', .8), faire(function () { a.fini = 1; })]); }
    l = [puis(function () { return contourne(a, q.x, q.y, vit); }), faire(function () { a.calme = 1; a.face = v ? (X(v) > X(a) ? 1 : -1) : a.face; }), pause(entre(.5, 1.6))];
    if (v && chance < .62) l = l.concat([faire(function () { a.calme = 0; }), dire(a, BIEN[q.e], 1.3), tous([geste(a, 'parler', 1.1), geste(v, 'saluer', 1.1)]), tous([geste(v, 'tendre', .8), geste(a, 'tendre', .8), puis(function () { return lancer(BIEN[q.e], [X(v), v.o[1] - 18], [X(a), Y(a) - 20], 12, .7); })]), faire(function () { a.sac = 1; }), m.H() < .5 ? dire(v, 'coeur', 1) : geste(a, 'joie', .6)]);
    else if (q.f) l.push(geste(a, de(['hanches', 'tendre', 'saluer']), entre(1.5, 3))); else l.push(geste(a, de(['hanches', 'parler', 'rien']), entre(1, 2.4)));
    l = l.concat([pause(entre(.4, 2.5)), faire(function () { a.calme = 0; })]);
    if (a.sac && m.H() < .35) { var p = de([0, 1, 5, 6].map(function (k) { return pts.porte[k]; }).filter(function (p) { return p && p[1] > 700; })), r = de([0, 1, 6].map(function (k) { return pts.porte[k]; })); l = l.concat([contourne(a, p[0], p[1], vit), paraitre(a, p, 0), faire(function () { a.sac = 0; }), pause(entre(2, 7)), puis(function () { return paraitre(a, r, 1); })]); }
    return suite(l); }
  FL.forEach(function (a, i) { var q = HALTES[(i * 3 + 1) % HALTES.length]; pose1('flaneur' + i, [q.x, q.y]); });
  m.promener = function (dt) { FL.forEach(function (a) { if (!a.occ || a.occ(dt)) a.occ = visite(a); }); };

  // --- le jongleur, et le matou qui vise le poisson
  var jo = absent('jongleur', [1092, 857]), mt2 = pose1('matou', [1466, 842]), pn = N.poissonnier;
  histoire(function () { var x = 1092, y = 857, rate = m.H() < .45; function balles(k) { var l = [], i; for (i = 0; i < 9; i++) l.push(lancer(BIEN[k], [x + (i % 2 ? 10 : -10), y - 20], [x + (i % 2 ? -10 : 10), y - 20], 30 + 5 * k, .78)); return suite([pause(.26 * k)].concat(l)); }
    return suite([paraitre(jo, [x, y], 1), geste(jo, 'saluer', 1), dire(jo, 'note', 1.2), faire(function () { jo.gl = 'porter'; }), tous([balles(0), balles(1), balles(2), suite([pause(3), faire(function () { m.reagir('km', x, y); })])]), rate ? suite([lancer('pomme', [x + 8, y - 34], [x + 26, y - 2], 20, .7), dire(jo, '!', .9), geste(jo, 'peur', .7), dire(jo, 'ha', 1.2), geste(jo, 'rire', 1.3)]) : suite([faire(function () { m.reagir('km', x, y); }), geste(jo, 'joie', 1.5), dire(jo, 'etoile', 1.4)]), geste(jo, 'saluer', 1.1), paraitre(jo, [x, y], 0)]); });
  histoire(function () { var ex2 = ET[4][0], ey2 = ET[4][1]; return suite([dire(mt2, 'poisson', 1.5), faire(function () { mt2.flaire = 1; }), aller(mt2, ex2 + 14, ey2 + 3, 14), pause(.8), faire(function () { mt2.flaire = 0; }), m.H() < .6 ? suite([sautille(mt2, ex2 + 6, ey2 + 6, 16, .4), tenir(mt2, 'poisson'), dire(pn, '!', .8), tous([aller(mt2, 1255, 860, 120), suite([geste(pn, 'peur', .5), dire(pn, 'rage', 1.4), geste(pn, 'rage', 1.5)])]), faire(function () { mt2.flaire = 1; }), pause(1.6), tenir(mt2, 0), faire(function () { mt2.flaire = 0; }), dire(mt2, 'coeur', 1.4)]) : suite([dire(mt2, 'coeur', 1.2), geste(pn, 'hanches', .8), tous([geste(pn, 'tendre', .8), lancer('poisson', [ex2, ey2 - 22], [ex2 + 16, ey2 + 2], 14, .7)]), dire(mt2, 'coeur', 1.6), faire(function () { mt2.content = T() + 4; }), dire(pn, 'note', 1.2)]), aller(mt2, 1466, 842, 34)]); });
  })();

  return { N: N, tout: tout, avancer: function (dt) { choisir(); flaneries(dt); m.promener(dt); tout.forEach(function (h) { if (h.q && h.q(dt)) { h.reste--; h.q = h.reste > 0 ? h.f() : null; if (!h.q) { h.fin = T(); h.n++; } } }); for (var k = m.vols.length - 1; k >= 0; k--) if (m.vols[k].seul && T() - m.vols[k].t > m.vols[k].d) m.vols.splice(k, 1); } };
}
// ---------- les bulles en papier, les objets lances, l'eau qui jaillit, les feuilles au vent
Histoires.icone = function (c, n) {
  function rond(x, y, r, h) { c.fillStyle = h; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } function trait(l, w, h) { c.strokeStyle = h; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); l.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }
  function mot(t, h, s) { c.fillStyle = h; c.font = '900 ' + s + 'px "Arial Rounded MT Bold",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 1); }
  if (n === '!') mot('!', '#c8321f', 19); else if (n === '?') mot('?', '#2b6d96', 18); else if (n === 'ha') mot('ha ha', '#dd7a2b', 11);
  else if (n === 'coeur') { c.fillStyle = '#d8402f'; c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-13, -2, -6, -11, 0, -4); c.bezierCurveTo(6, -11, 13, -2, 0, 7); c.fill(); }
  else if (n === 'note') { rond(-4, 5, 3, '#2b3442'); rond(5, 3, 3, '#2b3442'); trait([[-1.5, 5], [-1.5, -6], [7.5, -8], [7.5, 3]], 1.8, '#2b3442'); }
  else if (n === 'pomme') { rond(-2, 1, 5, '#c8321f'); rond(2, 1, 5, '#c8321f'); trait([[0, -4], [2, -8]], 1.8, '#5a3a30'); }
  else if (n === 'etoile') { c.fillStyle = '#e9a51e'; c.beginPath(); for (var i = 0; i < 10; i++) { var w = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3.6 : 8.5; c.lineTo(r * Math.cos(w), r * Math.sin(w)); } c.fill(); }
  else if (n === 'cle') { trait([[-5, 6], [4, -3]], 3.6, '#7d8894'); rond(5, -4, 4.6, '#7d8894'); rond(7.2, -6.2, 2.4, '#fff6e2'); }
  else if (n === 'rage') trait([[3, -8], [-4, 1], [3, 0], [-3, 8]], 3, '#c8321f');
  else if (n === 'tasse') { c.fillStyle = '#c8321f'; c.fillRect(-6, -3, 10, 9); c.strokeStyle = '#c8321f'; c.lineWidth = 2; c.beginPath(); c.arc(5, 1, 3, -1.5, 1.5); c.stroke(); trait([[-3, -6], [-2, -9]], 1.4, '#8d8478'); trait([[1, -6], [2, -9]], 1.4, '#8d8478'); }
  else if (n === 'balle') { rond(0, 0, 7, '#2b3442'); rond(0, 0, 5.8, '#fdfaf0'); rond(0, 0, 2.5, '#2b3442'); }
  else if (n === 'poisson') { c.fillStyle = '#dd7a2b'; c.beginPath(); c.ellipse(1, 0, 7, 4.2, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-5, 0); c.lineTo(-10, -4); c.lineTo(-10, 4); c.fill(); rond(4, -1, 1, '#2b3442'); }
  else if (n === 'saucisse') { trait([[-6, 3], [0, -1], [6, -3]], 5.5, '#a8412e'); trait([[-4, 1], [3, -3]], 1.2, '#d98a6a'); }
  else if (n === 'photo') { c.fillStyle = '#2b3442'; c.fillRect(-8, -4, 16, 10); c.fillRect(-3, -7, 6, 4); rond(0, 1, 3.6, '#a9d0cc'); }
  else if (n === 'grain') { rond(-4, 0, 1.8, '#e9a51e'); rond(1, -3, 1.8, '#f2c45a'); rond(4, 2, 1.8, '#e9a51e'); rond(-1, 4, 1.8, '#c98532'); }
  else if (n === 'oeuf') { c.fillStyle = '#fffaf0'; c.strokeStyle = '#c9a06a'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 5.6, 7.4, 0, 0, 7); c.fill(); c.stroke(); }
  else if (n === 'poule') { c.fillStyle = '#c9793a'; c.beginPath(); c.ellipse(-1, 2, 7, 5, 0, 0, 7); c.fill(); rond(5, -4, 3.2, '#c9793a'); rond(4.6, -7.6, 1.6, '#c8321f'); trait([[8, -4], [10, -3.4]], 1.8, '#e39a25'); rond(5.8, -4.6, .8, '#2b3442'); }
  else if (n === 'baguette') { trait([[-8, 4], [8, -4]], 5.4, '#c98532'); [-4, 0, 4].forEach(function (x) { trait([[x - 1, -x / 2 - 1.6], [x + 1, -x / 2 + 1.6]], 1.2, '#f6dca4'); }); }
  else if (n === 'pain') { c.fillStyle = '#c98532'; c.beginPath(); c.ellipse(0, 1, 7, 4.8, 0, 0, 7); c.fill(); trait([[-3, -1.6], [-1.4, 2]], 1.2, '#f6dca4'); trait([[1, -2], [2.6, 1.6]], 1.2, '#f6dca4'); }
  else if (n === 'lettre') { c.fillStyle = '#fffaf0'; c.strokeStyle = '#2b6d96'; c.lineWidth = 1.5; c.fillRect(-8, -5, 16, 11); c.strokeRect(-8, -5, 16, 11); trait([[-8, -5], [0, 1.5], [8, -5]], 1.5, '#2b6d96'); }
  else if (n === 'os') { trait([[-5, 2], [5, -2]], 3.4, '#d9c39a'); rond(-6, 0, 2.4, '#d9c39a'); rond(-5, 4, 2.4, '#d9c39a'); rond(5, -4, 2.4, '#d9c39a'); rond(6, 0, 2.4, '#d9c39a'); }
  else if (n === 'carotte') { c.fillStyle = '#e0702a'; c.beginPath(); c.moveTo(-8, 5); c.lineTo(2, -5); c.lineTo(5, -1); c.fill(); trait([[4, -3], [8, -8]], 2, '#3f8a58'); trait([[4, -3], [9, -4]], 2, '#3f8a58'); }
  else if (n === 'fleur') { trait([[0, 8], [0, 0]], 1.8, '#3f8a58'); for (var z = 0; z < 5; z++) rond(3.6 * Math.cos(z * 1.257), -3 + 3.6 * Math.sin(z * 1.257), 2.9, '#dd5a3a'); rond(0, -3, 2.4, '#f2c45a'); }
  else if (n === 'zzz') mot('zzz', '#2b6d96', 13); else if (n === 'non') { trait([[-5, -5], [5, 5]], 3.2, '#c8321f'); trait([[5, -5], [-5, 5]], 3.2, '#c8321f'); }
  else if (n === 'cloche') { c.fillStyle = '#e0a024'; c.beginPath(); c.moveTo(-7, 5); c.quadraticCurveTo(-4, 2, -4, -3); c.arc(0, -3, 4, Math.PI, 0); c.quadraticCurveTo(4, 2, 7, 5); c.fill(); rond(0, 6.4, 1.8, '#8a5a1c'); }
  else if (n === 'goutte') rond(0, 0, 2.2, '#e8fbf6');
};
// les gouttes retombent dans le bassin, et passent derriere ceux qui marchent devant
Histoires.jet = function (c, m) { var j = m.D.pts.jet[0], k, t, w, x, y; c.save(); c.strokeStyle = 'rgba(232,251,246,.95)'; c.lineCap = 'round'; c.lineWidth = 2; for (k = 0; k < 14; k++) { t = (m.T * .95 + k / 14) % 1; w = k * 2.4; x = 11 * Math.cos(w) * t; y = (15 + 5 * Math.sin(w)) * t - 30 * t * (1 - t); c.beginPath(); c.moveTo(j[0] + x, j[1] + y); c.lineTo(j[0] + x * 1.04, j[1] + y + 2); c.stroke(); } c.restore(); };
// le sac ou l'objet tenu suit le rang de celui qui le porte
Histoires.porter = function (c, a) { var x, y;
   if (a.sac && a.al > .5) { x = a.o[0] + a.x - 11 * a.face; y = a.o[1] + a.y - 13; c.fillStyle = '#c98e5a'; c.fillRect(x - 4.5, y, 9, 10); c.fillStyle = '#c8321f'; c.beginPath(); c.arc(x - 1.5, y, 2.8, 0, 7); c.arc(x + 2.2, y - .5, 2.4, 0, 7); c.fill(); } if (a.butin) { c.save(); var g = a.t === 'libre'; c.translate(a.o[0] + a.x + (g ? 12 : a.nez || 29) * a.face, a.o[1] + a.y - (g ? 20 : a.nez ? a.ht * .55 : 13)); c.scale(.8, .8); Histoires.icone(c, a.butin === 1 ? 'saucisse' : a.butin); c.restore(); } 
};
Histoires.dessiner = function (c, m) {
  var T = m.T, k, q, t, x, y, e, j = m.D.pts.jet[0], w = m.D.pts.cascade;
  c.lineCap = 'round';
  c.lineWidth = 1.5; for (k = 0; k < 9; k++) { t = (T * .55 + k * .377) % 1; q = Math.min(w.length - 2, Math.floor(t * (w.length - 1))); e = t * (w.length - 1) - q; c.lineWidth = .7 + .7 * t; x = w[q][0] + (w[q + 1][0] - w[q][0]) * e + (k % 3 - 1) * (.2 + 2.2 * t); y = w[q][1] + (w[q + 1][1] - w[q][1]) * e; c.strokeStyle = 'rgba(255,255,255,' + (.9 * Math.sin(Math.PI * t)).toFixed(2) + ')'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 1.5 + 3 * t); c.stroke(); }
  for (k = 0; k < m.feuilles.length; k++) { q = m.feuilles[k]; c.save(); c.translate(q.x, q.y); c.rotate(T * 2.4 + q.g); c.scale(1, .45 + .4 * Math.sin(T * 5 + q.g)); c.fillStyle = q.h; c.beginPath(); c.ellipse(0, 0, 5, 2.8, 0, 0, 7); c.fill(); c.restore(); }
  for (k = 0; k < m.vols.length; k++) { q = m.vols[k]; t = Math.min(1, (T - q.t) / q.d); c.save(); c.translate(q.a[0] + (q.b[0] - q.a[0]) * t, q.a[1] + (q.b[1] - q.a[1]) * t - 4 * q.h * t * (1 - t)); if (q.ic !== 'goutte') { c.rotate(t * 5); c.scale(.75, .75); } Histoires.icone(c, q.ic); c.restore(); }
  for (k = m.bulles.length - 1; k >= 0; k--) { q = m.bulles[k]; t = T - q.t; if (t > q.d || q.a.al < .3) { m.bulles.splice(k, 1); continue; } e = Math.min(1, t / .16); e = e * (1.25 - .25 * e) * Math.min(1, (q.d - t) / .12); var L = q.ic === 'ha' ? 20 : 14, ht = q.a.ht || { renard: 34, chien: 32, ours: 62 }[q.a.t] || 46; if (q.a.nage) ht = 24; x = q.a.o[0] + q.a.x + 9; y = q.a.o[1] + (q.a.nage ? q.a.sol : q.a.y) - ht;
    c.save(); c.translate(x, y); c.scale(e * 1.12, e * 1.12); [['rgba(30,26,48,.28)', 2], ['#fff6e2', 0]].forEach(function (s) { c.fillStyle = s[0]; c.save(); c.translate(s[1], s[1] * 1.3); c.beginPath(); c.moveTo(-7, 0); c.lineTo(1, -4); c.lineTo(-3, -8); c.fill(); c.beginPath(); c.ellipse(0, -16, L, 13, 0, 0, 7); c.fill(); c.restore(); }); c.translate(0, -16); Histoires.icone(c, q.ic); c.restore(); }
};
