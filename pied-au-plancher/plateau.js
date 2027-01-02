// Le plateau de « Pied au plancher » : l'image calculée avec Blender (un monde en papier), et par-dessus les voitures, les objets posés par les cartes et leurs effets. Lu par la TV et les téléphones (ES5).
//   var p = Plateau.creer(boite, { petit: true, zoom: 1.5, haut: 60, bas: 170 })   haut et bas : ce qui est caché par autre chose, en points, ou en part de la hauteur si c'est moins de 1
//   p.etat(e)   p.taille()   p.suivre(id)   p.ou(id) : où est cette voiture dans la boîte, en points   p.arreter()
// Le tracé et l'inclinaison viennent du script Blender iso4.py : si l'un change, refaire l'image ET la ligne C.
var Plateau = (function () {
  "use strict";
  var C = {"p":[[-30,-11.5],[-29.51,-11.5],[-29.02,-11.5],[-28.53,-11.5],[-28.05,-11.5],[-27.56,-11.5],[-27.07,-11.5],[-26.58,-11.5],[-26.09,-11.5],[-25.6,-11.5],[-25.11,-11.5],[-24.62,-11.5],[-24.14,-11.5],[-23.65,-11.5],[-23.16,-11.5],[-22.67,-11.5],[-22.18,-11.5],[-21.69,-11.5],[-21.2,-11.5],[-20.71,-11.5],[-20.23,-11.5],[-19.74,-11.5],[-19.25,-11.5],[-18.76,-11.5],[-18.27,-11.5],[-17.78,-11.5],[-17.29,-11.5],[-16.81,-11.5],[-16.32,-11.5],[-15.83,-11.5],[-15.34,-11.5],[-14.85,-11.5],[-14.36,-11.5],[-13.87,-11.5],[-13.38,-11.5],[-12.9,-11.5],[-12.41,-11.5],[-11.92,-11.5],[-11.43,-11.5],[-10.94,-11.5],[-10.45,-11.5],[-9.96,-11.5],[-9.47,-11.5],[-8.99,-11.5],[-8.5,-11.5],[-8.01,-11.5],[-7.52,-11.5],[-7.03,-11.5],[-6.54,-11.5],[-6.05,-11.5],[-5.57,-11.5],[-5.08,-11.5],[-4.59,-11.5],[-4.1,-11.5],[-3.61,-11.5],[-3.12,-11.5],[-2.63,-11.5],[-2.14,-11.5],[-1.66,-11.5],[-1.17,-11.5],[-0.68,-11.5],[-0.19,-11.5],[0.3,-11.5],[0.79,-11.5],[1.28,-11.5],[1.77,-11.5],[2.25,-11.5],[2.74,-11.5],[3.23,-11.5],[3.72,-11.5],[4.21,-11.5],[4.7,-11.5],[5.19,-11.5],[5.67,-11.5],[6.16,-11.5],[6.65,-11.5],[7.14,-11.5],[7.63,-11.5],[8.12,-11.5],[8.61,-11.5],[9.1,-11.5],[9.58,-11.5],[10.07,-11.5],[10.56,-11.5],[11.05,-11.5],[11.54,-11.5],[12.03,-11.5],[12.52,-11.5],[13,-11.48],[13.49,-11.41],[13.97,-11.31],[14.43,-11.16],[14.88,-10.98],[15.32,-10.76],[15.73,-10.5],[16.13,-10.21],[16.49,-9.88],[16.83,-9.53],[17.14,-9.15],[17.41,-8.74],[17.64,-8.32],[17.84,-7.87],[18,-7.41],[18.12,-6.94],[18.2,-6.45],[18.24,-5.97],[18.24,-5.48],[18.2,-4.99],[18.11,-4.51],[17.99,-4.04],[17.82,-3.58],[17.62,-3.13],[17.38,-2.71],[17.1,-2.31],[16.79,-1.93],[16.45,-1.58],[16.08,-1.26],[15.69,-0.97],[15.27,-0.72],[14.83,-0.5],[14.38,-0.32],[13.91,-0.18],[13.43,-0.08],[12.95,-0.02],[12.46,0],[11.97,0],[11.48,0],[11,0],[10.51,0],[10.02,0],[9.53,0],[9.04,0],[8.55,0],[8.06,0],[7.57,0],[7.09,0],[6.6,0],[6.11,0],[5.62,0],[5.13,0],[4.64,0],[4.15,0],[3.67,0],[3.18,0],[2.69,0],[2.2,0],[1.71,0],[1.22,0],[0.73,0],[0.24,0],[-0.24,0],[-0.73,0],[-1.22,0],[-1.71,0],[-2.2,0],[-2.69,0],[-3.18,0],[-3.67,0],[-4.15,0],[-4.64,0],[-5.13,0],[-5.62,0],[-6.11,0],[-6.6,0],[-7.09,0],[-7.57,0],[-8.06,0],[-8.55,0],[-9.04,0],[-9.53,0],[-10.02,0],[-10.51,0],[-11,0],[-11.48,0],[-11.97,0],[-12.46,0],[-12.95,0.02],[-13.43,0.08],[-13.91,0.18],[-14.38,0.32],[-14.83,0.5],[-15.27,0.72],[-15.69,0.97],[-16.08,1.26],[-16.45,1.58],[-16.79,1.93],[-17.1,2.31],[-17.38,2.71],[-17.62,3.13],[-17.82,3.58],[-17.99,4.04],[-18.11,4.51],[-18.2,4.99],[-18.24,5.48],[-18.24,5.97],[-18.2,6.45],[-18.12,6.94],[-18,7.41],[-17.84,7.87],[-17.64,8.32],[-17.41,8.74],[-17.14,9.15],[-16.83,9.53],[-16.49,9.88],[-16.13,10.21],[-15.73,10.5],[-15.32,10.76],[-14.88,10.98],[-14.43,11.16],[-13.97,11.31],[-13.49,11.41],[-13,11.48],[-12.52,11.5],[-12.03,11.5],[-11.54,11.5],[-11.05,11.5],[-10.56,11.5],[-10.07,11.5],[-9.58,11.5],[-9.1,11.5],[-8.61,11.5],[-8.12,11.5],[-7.63,11.5],[-7.14,11.5],[-6.65,11.5],[-6.16,11.5],[-5.67,11.5],[-5.19,11.5],[-4.7,11.5],[-4.21,11.5],[-3.72,11.5],[-3.23,11.5],[-2.74,11.5],[-2.25,11.5],[-1.77,11.5],[-1.28,11.5],[-0.79,11.5],[-0.3,11.5],[0.19,11.5],[0.68,11.5],[1.17,11.5],[1.66,11.5],[2.14,11.5],[2.63,11.5],[3.12,11.5],[3.61,11.5],[4.1,11.5],[4.59,11.5],[5.08,11.5],[5.57,11.5],[6.05,11.5],[6.54,11.5],[7.03,11.5],[7.52,11.5],[8.01,11.5],[8.5,11.5],[8.99,11.5],[9.47,11.5],[9.96,11.5],[10.45,11.5],[10.94,11.5],[11.43,11.5],[11.92,11.5],[12.41,11.5],[12.9,11.5],[13.38,11.5],[13.87,11.5],[14.36,11.5],[14.85,11.5],[15.34,11.5],[15.83,11.5],[16.32,11.5],[16.81,11.5],[17.29,11.5],[17.78,11.5],[18.27,11.5],[18.76,11.5],[19.25,11.5],[19.74,11.5],[20.23,11.5],[20.71,11.5],[21.2,11.5],[21.69,11.5],[22.18,11.5],[22.67,11.5],[23.16,11.5],[23.65,11.5],[24.14,11.5],[24.62,11.5],[25.11,11.5],[25.6,11.5],[26.09,11.5],[26.58,11.5],[27.07,11.5],[27.56,11.5],[28.05,11.5],[28.53,11.5],[29.02,11.5],[29.51,11.5],[30,11.5]],"l":146.119,"dep":12.3,"arr":133.819,"rt":2.4,"si":0.5773502691896257,"ci":0.816496580927726,"bornes":[[-7.07,-7.7,0.5],[5.08,-7.7,0.5],[20.53,-13.19,0.9],[14.43,3.6,0.5],[1.52,3.8,0.5],[-10.63,3.8,0.3],[-21.82,7.82,0.5],[-8.12,15.3,0.5],[4.03,15.3,0.3],[16.18,15.3,0.5]]};
  var L = 1600, H = 900, U = 1600 / 52, CASE = [176, 144], HAUT = { stop: 64, limite: 64, panne: 36, crevaison: 36 }, VOIES = [1.5, -.5, .5, -1.5], calme = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches), image = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function ecran(x, y, z) { return [L / 2 + x * U, H / 2 - (y * C.si + (z || 0) * C.ci - 3.75) * U]; }
  function sur(s, ecart) {
    var k = Math.max(0, Math.min(1, s / C.l)) * (C.p.length - 1), i = Math.min(C.p.length - 2, Math.floor(k)), t = k - i, p = C.p[i], q = C.p[i + 1], a = C.p[Math.max(0, i - 1)], b = C.p[Math.min(C.p.length - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: p[0] + (q[0] - p[0]) * t - dy / n * ecart, y: p[1] + (q[1] - p[1]) * t + dx / n * ecart, a: Math.atan2(dy, dx) };
  }
  var SANS_GPU = { willReadFrequently: true }; // dessin par le processeur : sur un PC, la carte graphique étirait les images en longues rayures
  function creer(boite, o) {
    var monde = document.createElement("div"), fond = document.createElement("img"), toile = document.createElement("canvas"), x = toile.getContext("2d", SANS_GPU), autos = {}, IMG = {}, e = null, vise = "", fx = [], camions = [], poses = {}, fini = false, sale = true, dernier = 0, cadre = "";
    monde.style.cssText = "position:absolute;left:0;top:0;width:" + L + "px;height:" + H + "px;-webkit-transform-origin:0 0;transform-origin:0 0"; fond.alt = ""; fond.draggable = false; fond.src = "images/plateau" + (o.petit ? "-petit" : "") + ".jpg"; fond.style.cssText = toile.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%"; toile.width = L; toile.height = H; monde.appendChild(fond);
    // Les habitants (vie.js) ont leur propre toile, sous les voitures. Sur un appareil trop lent, ils ralentissent, puis s'arrêtent.
    var vieToile = null, vx = null, vie = null, vieT = 0, pas = o.petit ? 50 : 33, lent = 0;
    if (!calme && window.Habitants && window.VieDonnees) { vieToile = document.createElement("canvas"); vieToile.width = o.petit ? 1280 : 1920; vieToile.height = vieToile.width * .5625; vieToile.style.cssText = toile.style.cssText; vx = vieToile.getContext("2d", SANS_GPU); monde.appendChild(vieToile); (function () { var im = new Image(); im.onload = function () { vie = Habitants(JSON.parse(JSON.stringify(VieDonnees)), im, { fond: fond }); }; im.src = "images/habitants.png"; })(); }
    function vivre(t) {
      if (!vie || t - vieT < pas - 4) return; var dt = vieT ? t - vieT : pas, k, v, l = vie.autos, r = vieToile.width / 1920; vieT = t; l.length = 0;
      for (k in autos) { v = autos[k]; if (v.px !== undefined) { l.push({ px: v.px * 1.2, py: v.py * 1.2, vx: v.ax === undefined ? 0 : (v.px - v.ax) * 1200 / dt }); v.ax = v.px; } }
      if (dt < 400) { lent += (dt > pas * 1.9 ? 1 : 0) - lent * .02; if (lent > 30) { lent = 0; if (pas >= 90) { vie = null; return; } pas = pas < 60 ? 66 : 100; } }
      vie.avancer(dt / 1000); vx.setTransform(1, 0, 0, 1, 0, 0); vx.clearRect(0, 0, vieToile.width, vieToile.height); vx.setTransform(r, 0, 0, r, 0, 0); vie.dessiner(vx);
    }
    monde.appendChild(toile); boite.appendChild(monde);
    function charge(n) { if (!IMG[n]) { IMG[n] = new Image(); IMG[n].onload = function () { sale = true; }; IMG[n].src = "images/" + n + ".png"; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }

    // Quatre voies. Deux voitures au même endroit dans la même file : la seconde attend juste derrière.
    function placer() {
      var l = e.gens.slice(), n = l.length, cases = nbCases(), pas = (C.arr - C.dep) / cases, files = n < 3 ? [.5, -.5] : VOIES, dernierS = {}, i, g, v, f, s, k, t = +new Date();
      for (i = 0; i < n; i++) l[i].rang = i; l.sort(function (a, b) { return e.j[b.id].km - e.j[a.id].km || a.rang - b.rang; });
      for (i = 0; i < n; i++) {
        g = l[i]; f = g.rang % files.length; k = e.j[g.id].km / e.but; s = k >= 1 ? C.arr + 3.4 : k ? C.dep + (k * cases - .5) * pas : C.dep - 2.4; if (dernierS[f] !== undefined && s > dernierS[f] - 2.5) s = dernierS[f] - 2.5; dernierS[f] = s;
        v = autos[g.id]; if (!v) v = autos[g.id] = { s: s, de: s, a: s, t0: 0, ms: 1, choc: 0 }; v.file = files[f] * C.rt / 2; v.coul = g.coul; if (Math.abs(v.a - s) > .01) { v.de = v.s; v.a = s; v.t0 = t; v.ms = calme ? 1 : 700 + Math.abs(s - v.s) * 55; }
      }
      for (k in autos) { for (i = 0, v = false; i < n; i++) if (l[i].id === k) v = true; if (!v) delete autos[k]; }
    }
    // 20 cases larges jusqu'à 500 km, 40 cases étroites jusqu'à 1000 km : deux images du même plateau
    function nbCases() { return e.but > 500 ? 40 : 20; }
    function decor() { var s = "images/plateau" + (nbCases() > 20 ? "" : "-court") + (o.petit ? "-petit" : "") + ".jpg"; if (fond.getAttribute("src") !== s) fond.src = s; }
    function etat(n) { var ev = n.ev, neuf = e && e.n === n.n && e.coup !== n.coup; if (e && e.n !== n.n) autos = {}; var avant = e; e = n; decor(); placer(); if (avant && avant.n === n.n) changer(avant, n); else { poses = {}; fx = []; camions = []; } if (neuf && coupNeuf(n)) { lancer(ev); reagir(ev); } if (avant && avant.phase !== "fin" && n.phase === "fin") reagir({ type: "arrivee", de: n.gagnant }); sale = true; cadrer(); }
    function reagir(ev) { var v = autos[ev.type === "attaque" ? ev.sur : ev.de]; if (vie && v && v.px !== undefined && ev.type !== "jete") setTimeout(function () { if (vie) vie.reagir(ev.type, v.px * 1.2, v.py * 1.2); }, 500); }
    function bouge(t) { if (fx.length || camions.length) return true; for (var k in poses) if (t - poses[k] < 900) return true; for (k in autos) if (t < autos[k].t0 + autos[k].ms || t - autos[k].choc < 700) return true; return false; }

    function ecrire(n, a, b, h) { n = String(n); x.font = "800 " + (n.length > 3 ? h * .84 : h) + "px Outfit,Arial,sans-serif"; x.fillText(n, a, b); }
    // Un objet de papier debout : son pied est en (a, b), sa hauteur est h.
    function dessiner(nom, a, b, h, angle, miroir) { var im = charge(nom), l; if (!im) return; l = h * im.naturalWidth / im.naturalHeight; x.save(); x.translate(a, b); if (angle) x.rotate(angle); if (miroir) x.scale(-1, 1); x.drawImage(im, -l / 2, -h, l, h); x.restore(); }
    function chute(r) { var n = 7.56; if (calme || r >= 1) return 1; if (r < 1 / 2.75) return n * r * r; if (r < 2 / 2.75) { r -= 1.5 / 2.75; return n * r * r + .75; } if (r < 2.5 / 2.75) { r -= 2.25 / 2.75; return n * r * r + .9375; } r -= 2.625 / 2.75; return n * r * r + .984; }
    // Ce que les cartes laissent à côté d'une voiture, tant que l'ennui dure : devant elle, ou derrière.
    function ennuis(j) { var l = []; if (j.etat === "stop" && j.km) l.push("stop"); if (j.etat === "panne" || j.etat === "crevaison") l.push(j.etat); if (j.limite) l.push("limite"); return l; }
    function objets(p, j, t, devant) {
      var l, i, r, s = p.v.sens, h; if (!j || e.phase !== "jeu") return; l = ennuis(j);
      for (i = 0; i < l.length; i++) { if (devant !== (HAUT[l[i]] < 60 ? 1 : 0)) continue; r = chute((t - (poses[p.id + l[i]] || 0)) / 800); h = HAUT[l[i]]; dessiner(imageObjet(l[i]).slice(7, -4), p.x + s * (l[i] === "limite" ? -58 : l[i] === "stop" ? 62 : -46), p.y + (devant ? 22 : 6) - (1 - r) * 330, h); }
    }
    function effet(id, ms, fait, retard) { fx.push({ id: id, t0: +new Date() + (retard || 0), ms: ms, fait: fait }); }
    // Un ennui qui commence tombe du ciel ; un ennui fini s'envole en tournant.
    function changer(avant, apres) {
      var k, i, a, b, t = +new Date(); function part(nom, id) { effet(id, 750, function (v, r) { x.globalAlpha = 1 - r; dessiner(imageObjet(nom).slice(7, -4), v.px + v.sens * (-55 - 120 * r), v.py - 190 * r, HAUT[nom], -2.2 * r * v.sens); }); }
      for (k in apres.j) { if (!avant.j[k]) continue; a = ennuis(avant.j[k]); b = ennuis(apres.j[k]); for (i = 0; i < b.length; i++) if (a.indexOf(b[i]) < 0) poses[k + b[i]] = t; for (i = 0; i < a.length; i++) if (b.indexOf(a[i]) < 0) part(a[i], k); }
    }
    function etincelles(id, couleur, retard) { effet(id, 800, function (v, r) { var i, a, d = 30 + 62 * (1 - (1 - r) * (1 - r)); x.globalAlpha = 1 - r; x.fillStyle = couleur; for (i = 0; i < 12; i++) { a = i / 12 * 6.283; x.save(); x.translate(v.px + Math.cos(a) * d, v.py - 18 + Math.sin(a) * d * .7); x.rotate(a + r * 3); x.fillRect(-5, -5, i % 2 ? 10 : 7, i % 2 ? 10 : 7); x.restore(); } }, retard); }
    // La citerne roule sur la route, comme les voitures : elle arrive, se gare à côté (ou derrière, si c'est pris), fait le plein, puis s'en va.
    function livrer(id) {
      var v = autos[id], l = C.rt / 2, k, i, f, m, n, d, mieux = null, sort = null; charge("camion");
      function gene(f, s, avant, apres) { var n = 0, q; for (k in autos) { q = Math.abs(autos[k].file - f) / l; if (k !== id && q < 1.1 && autos[k].a > s - avant && autos[k].a < s + apres) n += q < .1 ? 50 : 8; } return n; }
      for (i = 0; i < VOIES.length; i++) {
        f = VOIES[i] * l; d = Math.abs(f - v.file) / l; m = d < .1; // m : dans sa file, donc derrière elle
        n = m ? 3 + gene(f, v.a - 3.9, 3.4, 3.4) : d < 1.1 ? 1 + gene(f, v.a - .4, 3.4, 3.4) : 999; if (!mieux || n < mieux.n) mieux = { n: n, f: f, s: v.a - (m ? 3.9 : .4), derriere: m };
        n = m ? 999 : d + gene(f, v.a, 3, 16); if (!sort || n < sort.n) sort = { n: n, f: f };
      }
      camions.push({ id: id, t0: +new Date(), f: mieux.f, s: mieux.s, sort: mieux.derriere ? sort.f - mieux.f : 0 });
    }
    function camion(c, t) { // où il en est, ou rien quand il est parti
      var r = (t - c.t0) / 5200, d = Math.min(1, r / .32), z = Math.max(0, (r - .7) / .3), g, p, q; if (r >= 1) return null;
      g = c.s - 11 * Math.pow(1 - d, 2.2) + 17 * z * z; p = sur(g, c.f + c.sort * Math.min(1, z * 2.2)); q = ecran(p.x, p.y); return { x: q[0], y: q[1], a: p.a, k: Math.min(1, r * 14, (1 - r) * 9, Math.max(0, g / 2), Math.max(0, (C.l - g) / 2)), plein: r > .36 && r < .66, roule: d < 1 || z > 0 };
    }
    // L'effet de chaque carte sur la map, une fois l'entrée en scène finie.
    function lancer(ev) {
      var id = ev.type === "attaque" ? ev.sur : ev.de, c = ev.carte; if (calme || !autos[id] || ev.type === "jete") return;
      if (ev.type === "km") { effet(id, 1900, function (v, r) { x.globalAlpha = Math.min(1, 4 * (1 - r)); x.font = "800 44px Outfit,Arial,sans-serif"; x.lineWidth = 9; x.lineJoin = "round"; x.strokeStyle = "#1c2a3e"; x.fillStyle = "#ffd45e"; x.strokeText("+" + Cartes[c].km, v.px, v.py - 74 - 34 * r); x.fillText("+" + Cartes[c].km, v.px, v.py - 74 - 34 * r); });
        effet(id, autos[id].ms, function (v, r) { var i, q; x.fillStyle = "#f6e3bd"; for (i = 0; i < 6; i++) { q = (r * 9 + i / 6) % 1; x.globalAlpha = .6 * (1 - q) * Math.min(1, 6 * (1 - r)); x.beginPath(); x.arc(v.px - v.sens * (48 + 52 * q), v.py + 14 - 16 * q + (i % 3) * 5, 5 + 11 * q, 0, 7); x.fill(); } }); return; }
      if (ev.type === "attaque") { autos[id].choc = +new Date() + (c === "limite" || c === "stop" || c === "panne" ? 290 : 0); if (c === "accident" || c === "crevaison") effet(id, 700, function (v, r) { x.globalAlpha = Math.min(1, 2.4 * (1 - r)); dessiner("objet-choc", v.px + v.sens * 38, v.py + 32 + 26 * Math.sin(r * 3.14), 62 + 62 * Math.sin(Math.min(1, r * 1.8) * 1.57), r * .5); });
        if (c === "crevaison") effet(id, 1500, function (v, r) { var i, q; x.fillStyle = "#fdf0d5"; for (i = 0; i < 7; i++) { q = (r * 2.4 + i / 7) % 1; x.globalAlpha = (1 - q) * (1 - r); x.beginPath(); x.arc(v.px + v.sens * (38 + 62 * q), v.py + 18 - 34 * q * (i % 3 - .6), 4 + 13 * q, 0, 7); x.fill(); } }); return; }
      if (ev.type === "parade") { effet(id, 1300, function (v, r) { x.globalAlpha = Math.min(1, 5 * (1 - r)); dessiner("objet-" + c, v.px - v.sens * 12, v.py - 40 - (1 - chute(r * 2.2)) * 260, 56, c === "reparation" ? Math.sin(r * 30) * .12 * (1 - r) : c === "roue" ? r * 5 : 0); }); etincelles(id, c === "vert" || c === "libre" ? "#5fd089" : "#ffd45e", 480); return; }
      // Les jokers
      if (c === "citerne") livrer(id);
      if (c === "sirene") effet(id, 3200, function (v, r) { var i, a = r * 24, k = Math.min(1, 5 * (1 - r)); for (i = 0; i < 2; i++) { x.globalAlpha = .45 * k; x.fillStyle = i ? "#ffe9a8" : "#5fb4ea"; x.beginPath(); x.moveTo(v.px, v.py - 42); x.arc(v.px, v.py - 42, 130, a + i * 3.14, a + i * 3.14 + .7); x.fill(); } x.globalAlpha = k; dessiner("objet-sirene", v.px, v.py - 30 - (1 - chute(r * 4)) * 260, 38); });
      if (c === "as") effet(id, 2600, function (v, r) { x.globalAlpha = Math.min(1, 6 * (1 - r)); dessiner("objet-as", v.px, v.py - 34 - (1 - chute(r * 3)) * 280, 56, Math.sin(r * 12) * .08); });
      if (c === "blinde") effet(id, 2400, function (v, r) { var q = Math.min(1, r * 2.4); x.globalAlpha = Math.min(1, 5 * (1 - r)); x.save(); x.translate(v.px, v.py - 12); x.rotate(r * 6); dessiner("objet-blinde", 0, 48 - 20 * q, 96 - 40 * q); x.restore(); });
      etincelles(id, "#ffd45e", c === "citerne" ? 3100 : 600);
    }

    function peindre(t) {
      var k, v, p, q, l = [], i, r, im, j, c, n, d; x.clearRect(0, 0, L, H); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#1c2a3e";
      for (i = 0; i < C.bornes.length; i++) { q = ecran(C.bornes[i][0], C.bornes[i][1] - .27, C.bornes[i][2] + .93); ecrire(e.but * (i + 1) / 10, q[0], q[1], i === 9 && e.but > 999 ? 19 : 24); }
      for (i = 1, v = nbCases(); i <= v; i++) { p = sur(C.dep + (i - .5) * (C.arr - C.dep) / v, 0); q = ecran(p.x, p.y); x.save(); x.translate(q[0], q[1]); x.scale(1, .72); n = e.but * i / v; r = v > 20 ? 34 : 48; x.fillStyle = i % 2 ? "#4c525e" : "#777b88"; x.fillRect(-r * (n > 999 ? 1.15 : .98), -r * .5, r * (n > 999 ? 2.3 : 1.96), r * .97); x.globalAlpha = .82; x.fillStyle = "#fdf0d5"; ecrire(n, 0, 1, r); x.restore(); }
      for (k in autos) { v = autos[k]; r = Math.max(0, Math.min(1, (t - v.t0) / v.ms)); r = r < .5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2; v.s = v.de + (v.a - v.de) * r; p = sur(v.s, v.file); q = ecran(p.x, p.y); l.push({ id: k, v: v, x: q[0], y: q[1], a: p.a }); v.px = q[0]; v.py = q[1]; v.sens = Math.cos(p.a) < -.01 ? -1 : 1; }
      for (i = camions.length - 1; i >= 0; i--) { q = autos[camions[i].id] && camion(camions[i], t); if (q) { q.camion = camions[i]; l.push(q); } else camions.splice(i, 1); }
      l.sort(function (a, b) { return a.y - b.y; });
      for (i = 0; i < l.length; i++) {
        p = l[i]; c = ((Math.round(p.a / Math.PI * 18) % 36) + 36) % 36;
        if (p.camion) {
          im = charge("camion"); x.globalAlpha = p.k; if (im) x.drawImage(im, c % 6 * 224, Math.floor(c / 6) * 184, 224, 184, p.x - 75, p.y - 71 - (p.roule ? Math.abs(Math.sin(t / 70)) * 1.5 : 0), 150, 123);
          if (p.plein) { v = autos[p.camion.id]; x.strokeStyle = "#1c2a3e"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(p.x, p.y - 12); x.quadraticCurveTo((p.x + v.px) / 2, Math.max(p.y, v.py) + 12, v.px, v.py - 12); x.stroke(); }
          x.globalAlpha = 1; continue;
        }
        d = t - p.v.choc; d = d < 600 ? Math.sin(d / 28) * 7 * (1 - d / 600) : 0; j = e.j[p.id]; n = j && j.etat; objets(p, j, t, 0); im = n === "crevaison" && charge("auto-" + p.v.coul.slice(1) + "-creve") || charge("auto-" + p.v.coul.slice(1));
        if (im) x.drawImage(im, c % 6 * CASE[0], Math.floor(c / 6) * CASE[1], CASE[0], CASE[1], p.x - 59 + d, p.y - 58, 118, 96.5); objets(p, j, t, 1);
      }
      // a qui le tour : une fleche a sa couleur au-dessus de la voiture
      for (i = 0; i < l.length; i++) { p = l[i]; if (p.camion || e.phase !== "jeu" || p.id !== e.tour) continue; x.save(); x.translate(p.x, p.y - 74 - 7 * Math.abs(Math.sin(t / 420))); x.beginPath(); x.moveTo(-24, -24); x.lineTo(24, -24); x.lineTo(0, 8); x.closePath(); x.lineJoin = "round"; x.lineWidth = 13; x.strokeStyle = "#fff6e2"; x.stroke(); x.lineWidth = 3; x.fillStyle = x.strokeStyle = p.v.coul; x.fill(); x.stroke(); x.restore(); }
      for (i = 0; i < l.length; i++) { // la fumée d'un accident
        p = l[i]; j = e.j[p.id]; if (!j || e.phase !== "jeu") continue;
        if (!calme && j.etat === "accident") for (k = 0; k < 3; k++) { r = (t / 1500 + k / 3) % 1; x.globalAlpha = .5 * (1 - r); x.fillStyle = "#e6ebf3"; x.beginPath(); x.arc(p.x + 34 * p.v.sens + Math.sin(k * 2 + r * 4) * 7, p.y - 24 - r * 38, 6 + r * 12, 0, 7); x.fill(); } x.globalAlpha = 1;
      }
      for (i = fx.length - 1; i >= 0; i--) if (t - fx[i].t0 > fx[i].ms) fx.splice(i, 1); for (i = 0; i < fx.length; i++) if (t >= fx[i].t0 && autos[fx[i].id]) { x.save(); fx[i].fait(autos[fx[i].id], (t - fx[i].t0) / fx[i].ms, t); x.restore(); }
    }
    // La caméra : tout le plateau, ou de près sur une voiture (suivre).
    function cadrer() {
      var l = boite.clientWidth, h = boite.clientHeight, haut = o.haut || 0, bas = h - (o.bas < 1 ? o.bas * h : o.bas || 0), v = autos[vise], z = vise && v ? o.zoom || 1 : 1, k = (o.petit ? Math.max(l / L, (bas - haut) / H) : Math.max(l / L, h / H)) * z, p = v ? sur(v.a, v.file) : null, q = p ? ecran(p.x, p.y) : [L / 2, H / 2], tx, ty, c; if (!l) return;
      tx = Math.min(0, Math.max(l - L * k, l / 2 - q[0] * k)); ty = (haut + bas) / 2 - q[1] * k; ty = Math.min(haut, Math.max(bas - H * k, ty)); c = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + k.toFixed(4) + ")"; if (c === cadre) return;
      monde.style.webkitTransition = monde.style.transition = cadre && !calme ? "transform 1.1s cubic-bezier(.45,0,.2,1)" : "none"; cadre = c; monde.style.webkitTransform = monde.style.transform = c;
    }
    function boucle() {
      if (fini) return; image(boucle); if (!e) return; var t = +new Date(); vivre(t); var b = bouge(t), fume = false, k; if (!calme && e.phase === "jeu") for (k in e.j) if (e.j[k].etat === "accident") fume = true;
      if (b || sale || fume && t - dernier > 60) { sale = b; dernier = t; peindre(t); }
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sale = true; }); boucle();
    return { etat: etat, taille: function () { cadre = ""; cadrer(); }, ou: function (id) { var v = autos[id], m, q; if (!v) return null; m = /translate\(([-.\d]+)px,([-.\d]+)px\) scale\(([.\d]+)\)/.exec(cadre); q = sur(v.a, v.file); q = ecran(q.x, q.y); return m ? [+m[1] + q[0] * m[3], +m[2] + (q[1] - 20) * m[3]] : null; }, suivre: function (id) { vise = id || ""; cadrer(); }, arreter: function () { fini = true; if (monde.parentNode) monde.parentNode.removeChild(monde); } };
  }
  return { creer: creer };
})();
