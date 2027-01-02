// Rejoue un tour sur un écran, avec ses bruits. Le même fichier sert à la TV et aux téléphones. ES5.
//   var f = Film.creer(canvas, { maintenant: fn, son: fn(nom, options) ou rien, fini: fn })
//   f.etat(e)            le dernier état publié par l'hôte (voir hote.js)
//   f.image(dt, o)       une image ; o complète Dessin.peindre (moi, visee, zone, cadre…). cadre : "tout", "moi" ou "action"
//   f.joue()             vrai pendant que le tour se rejoue ; f.E l'état affiché ; f.cam la caméra ; f.versMonde(px, py) un point de l'écran dans le monde
//   Film.duree(pas, ko)  combien de millisecondes dure un tour, ralenti compris
var Film = (function () {
  "use strict";
  var LENT = .35, AVANT = 16, APRES = 30;
  // Autour du dernier coup, le temps passe au ralenti.
  function pasVoulu(ms, ko) { var p = ms * .06, a = ko - AVANT, l = (AVANT + APRES) / LENT; if (!ko || p < a) return p; return p < a + l ? a + (p - a) * LENT : p - l + AVANT + APRES; }
  function duree(pas, ko) { return Math.round((pas + (ko ? (AVANT + APRES) * (1 / LENT - 1) : 0)) / .06); }
  var BRUITS = { choc: ["impact", .35], plouf: ["glisse", .4], caisse: ["brique", .6], bonus: ["bonus", .7], porte: ["elan", .4], percute: ["impact", 1], rebond: ["pop", .3], pose: ["pop", .6], sonne: ["alerte", .6], frappe: ["sirene", .5], poison: ["faux", .3], trou: ["elan", .8], feu: ["tir", .3], retour: ["revele", .8] };
  // En plus de l'explosion : la glace casse, le vide aspire, l'acide gicle, la fonte cogne.
  var MATIERE = { pic: ["brique", .6, 1.5], bloc: ["brique", .8, 1.3], blizzard: ["brique", .7, 1.1], rayon: ["elan", .6, .7], trou: ["elan", .9, .5], faille: ["elan", .7, .8], glaire: ["pop", .9, .7], venin: ["glisse", .7, .8], envol: ["pop", .9, .5], fonte: ["impact", 1, .7], rugit: ["gong", .4, 1.2] };
  function creer(toile, o) {
    var d = Dessin.creer(toile), S = null, e = null, cle = "", debut = 0, F = { E: null, cam: null }, vx = toile.getContext("2d");
    function bruit(ev) {
      var b = BRUITS[ev.t]; if (!o.son) return; if (ev.t === "boum") { b = MATIERE[ev.arme]; o.son("explosion", { volume: Math.min(1, .35 + ev.ray / 220) * (b ? .75 : 1), vitesse: 1.25 - ev.ray / 400 }); if (b) o.son(b[0], { volume: b[1], vitesse: b[2] }); } else if (ev.t === "tir") o.son(ev.arme === "jet" || ev.arme === "rayon" || ev.arme === "rugit" ? "elan" : "tir", { volume: .35 }); else if (ev.t === "agit") { if (Moteur.ARMES[ev.arme].genre === "saut" || ev.arme === "envol") o.son(ev.arme === "reacteur" || ev.arme === "levite" ? "elan" : ev.arme === "patin" ? "glisse" : "ressort", { volume: .4, vitesse: ev.arme === "ruade" ? .7 : 1 }); else if (ev.arme === "egide") o.son("porte", { volume: .5 }); else if (ev.arme === "belier") o.son("elan", { volume: .8 }); } else if (ev.t === "ko") o.son(ev.comment === "casse" ? "explosion" : "largage", { volume: .9 }); else if (b && !(ev.t === "choc" && ev.f < 7)) o.son(b[0], { volume: b[1] });
    }
    function finir() { S = null; F.E = e.apres; if (o.fini) o.fini(e); }
    F.joue = function () { return !!S; };
    F.etat = function (n) {
      var c = n.n + "|" + n.m + "|" + n.tour, retard; if (!n.apres) { e = n; S = null; F.E = null; cle = ""; return; } e = n; if (c === cle) { if (!S) F.E = n.apres; return; } if (cle.split("|").slice(0, 2).join("|") !== n.n + "|" + n.m) { d.vider(); F.cam = null; } cle = c;
      if (!n.avant) { S = null; F.E = n.apres; return; }
      retard = o.maintenant() - n.t0; if (retard > n.ms + 1500) { S = null; F.E = n.apres; return; }
      S = Moteur.jouer(n.avant, n.actions || {}, n.vise || null); F.E = S.E; debut = retard > 2500 ? n.t0 : Math.max(n.t0, o.maintenant()); if (retard > 2500) avancer(true);
    };
    function avancer(muet) { var p = pasVoulu(o.maintenant() - debut, e.ko), k = 0, i, r; while (S && S.n < p && (muet || k++ < 12)) { r = Moteur.pas(S); if (!muet) for (i = 0; i < S.ev.length; i++) { d.reagir(S.ev[i], o.coul ? o.coul() : null); bruit(S.ev[i]); if (o.evenement) o.evenement(S.ev[i], e); } if (!r) return finir(); } }
    function cadrer(quoi, dt, o2) {
      var A = toile.height / toile.width, E = F.E, l = Math.max(Moteur.W + (A < 1 ? 70 : 0), Math.min(A < 1 ? 1840 : 1e9, Moteur.H / A)), c = { x: 800, y: 450, l: l }, i, b, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0, k; if (o2.entier) { l = Math.max(l, 920 / A); c.l = l; c.y = 425; }
      function voir(a) { if (a.y < -400) return; x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); y0 = Math.min(y0, a.y); y1 = Math.max(y1, a.y); n++; }
      if (quoi === "moi" && (b = Moteur.trouver(E, o2.moi)) && b.vif) { k = Math.min(l, A > 1 ? 620 : Math.max(900, toile.width / (window.devicePixelRatio || 1))); if (k < l) c = { x: b.x, y: b.y + (o2.decale || 0) * k * A, l: k }; }
      else if (quoi === "action" && A > .8) { if (S) { for (i = 0; i < S.tirs.length; i++) voir(S.tirs[i]); for (i = 0; i < E.bots.length; i++) if (E.bots[i].vif && !E.bots[i].dort) voir(E.bots[i]); for (i = 0; i < S.trous.length; i++) voir(S.trous[i]); } if (!n) for (i = 0; i < E.bots.length; i++) if (E.bots[i].vif) voir(E.bots[i]); if (n || x1 > x0) { k = Math.max(620, x1 - x0 + 260, (y1 - y0 + 360) / A); c = { x: (x0 + x1) / 2, y: Math.min(720, (y0 + y1) / 2), l: Math.min(l, k) }; } }
      // Ne jamais montrer trop de vide sur les côtés.
      k = c.l / 2; if (c.l >= 1660) c.x = 800; else c.x = Math.max(k - 70, Math.min(1670 - k, c.x)); if (!F.cam || o2.net) F.cam = c; else { k = 1 - Math.pow(quoi === "action" ? .06 : .004, dt); F.cam.x += (c.x - F.cam.x) * k; F.cam.y += (c.y - F.cam.y) * k; F.cam.l += (c.l - F.cam.l) * k; }
    }
    // Le combat est sur la TV : avancer sans rien dessiner.
    F.tic = function () { if (S && o.maintenant() >= debut) { avancer(false); if (!S) d.vider(); } };
    F.image = function (dt, p) { if (S && o.maintenant() >= debut) avancer(false); if (!F.E) return; p = p || {}; cadrer(p.cadre || "tout", dt, p); p.E = F.E; p.tirs = S ? S.tirs : null; p.trous = S ? S.trous : null; p.cam = F.cam; p.dt = dt; d.peindre(p); };
    F.versMonde = function (a, b) { var z = toile.width / F.cam.l; return [(a - toile.width / 2) / z + F.cam.x, (b - toile.height / 2) / z + F.cam.y]; };
    F.versEcran = function (a, b) { var z = toile.width / F.cam.l; return [(a - F.cam.x) * z + toile.width / 2, (b - F.cam.y) * z + toile.height / 2]; }; F.ctx = vx; F.dessin = d; return F;
  }
  return { creer: creer, duree: duree };
})();
