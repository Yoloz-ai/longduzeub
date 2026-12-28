// Ce que la TV affiche dans « Sur la même longueur d'onde » : le grand cadran, l'indice, les scores. tv.js donne l'état à EcranOnde.montrer.
// Vieux JavaScript (ES5). La cible n'est dans l'état public qu'à la révélation : la TV ne peut donc pas la trahir.
var EcranOnde = (function () {
  "use strict";
  var O = Plateau.outils, d = O.d, texte = O.texte, mots = O.mots, tete = O.tete, classe = O.classe, ecrire = O.ecrire;
  var CAMPS = ["Les dorés", "Les turquoise"], ZONES = [[15, "#f1e8da", 2, 12], [9, "#e0662a", 3, 6.25], [3.5, "#efc36a", 4, 0]], SUSPENSE = 2100, OUVRE = 1200; // ZONES : celles de moteur.js. SUSPENSE + OUVRE : le même délai que revele() dans jeu.js
  var scene, vue = "", v = null, pieces = {}, avant = null, scores = null;
  function fiche(id) { var l = v.joueurs || [], i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; l = v.etat.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { pseudo: "?" }; }
  function pseudo(id) { return fiche(id).pseudo; }
  function membres(e, c) { var r = [], i; for (i = 0; i < e.gens.length; i++) if (e.mode !== "equipes" || e.gens[i].camp === c) r.push(e.gens[i].id); return r; }

  /* ---------- Le cadran : 400 x 226, centre en (200, 200), de 0 à gauche à 100 à droite ---------- */
  var X = 330, Y = 268, K = 2.35;
  function pt(r, p) { var a = (180 - p * 1.8) * Math.PI / 180; return [(200 + r * Math.cos(a)).toFixed(2), (200 - r * Math.sin(a)).toFixed(2)]; }
  function part(r, a, b) { a = Math.max(0, a); b = Math.min(100, b); return "M200 200L" + pt(r, a) + "A" + r + " " + r + " 0 0 1 " + pt(r, b) + "Z"; }
  function zone(c) {
    var t = "", i, z, q, s; for (i = 0; i < 3; i++) t += '<path d="' + part(170, c - ZONES[i][0], c + ZONES[i][0]) + '" fill="' + ZONES[i][1] + '"/>';
    for (i = 0; i < 3; i++) for (s = -1; s < 2; s += 2) { z = c + s * ZONES[i][3]; if (z < 1 || z > 99 || !ZONES[i][3] && s > 0) continue; q = pt(140, z); t += '<text x="' + q[0] + '" y="' + q[1] + '" dy=".36em" transform="rotate(' + (z * 1.8 - 90) + " " + q[0] + " " + q[1] + ')" fill="' + (i === 1 ? "#fff" : "#2a1206") + '">' + ZONES[i][2] + "</text>"; }
    return t;
  }
  function cadran(e) {
    var b = d(scene, "cadran", X, Y, 400 * K, 226 * K), i, traits = "", lampes = "", q;
    for (i = 0; i <= 40; i++) traits += "M" + pt(i % 10 ? 161 : 152, i * 2.5) + "L" + pt(169, i * 2.5);
    for (i = 0; i <= 30; i++) { q = pt(184, i * 100 / 30); lampes += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.600"/>'; }
    b.innerHTML = '<svg width="' + 400 * K + '" height="' + 226 * K + '" viewBox="0 0 400 226"><defs><clipPath id="face"><path d="M30 200a170 170 0 0 1 340 0z"/></clipPath><linearGradient id="or" x1="0" x2="1"><stop offset="0" stop-color="#8b5d17"/><stop offset=".3" stop-color="#fbe3a6"/><stop offset=".55" stop-color="#b98230"/><stop offset="1" stop-color="#f3d389"/></linearGradient><linearGradient id="volet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d2560"/><stop offset="1" stop-color="#2c0d26"/></linearGradient><radialGradient id="nuit" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#3a1833"/><stop offset="1" stop-color="#0d060c"/></radialGradient></defs>'
      + '<path d="M5 200a195 195 0 0 1 390 0v12H5z" fill="#0b0409"/><path d="M5 200a195 195 0 0 1 390 0" fill="none" stroke="url(#or)" stroke-width="3"/><path d="M27 200a173 173 0 0 1 346 0" fill="none" stroke="url(#or)" stroke-width="3"/><g class="lampes">' + lampes + '</g><path d="M30 200a170 170 0 0 1 340 0z" fill="url(#nuit)"/>'
      + '<g clip-path="url(#face)"><g class="zone"></g><path d="' + traits + '" class="traits"/><g class="volet"><path d="M30 200a170 170 0 0 1 340 0z" fill="url(#volet)"/><path d="' + traits + '" class="traits"/><path class="onde" d="M70 200a130 130 0 0 1 260 0M110 200a90 90 0 0 1 180 0M150 200a50 50 0 0 1 100 0"/></g></g>'
      + '<g class="aiguille"><path d="M193 200 198.500 36h3l5.500 164z" fill="#fff"/></g><circle cx="200" cy="200" r="17" fill="url(#or)"/><circle cx="200" cy="200" r="7" fill="#12060f"/><path d="M0 211h400" stroke="url(#or)" stroke-width="3"/></svg>';
    pieces.zone = b.querySelector(".zone"); pieces.volet = b.querySelector(".volet"); pieces.aiguille = b.querySelector(".aiguille"); pieces.lampes = b.querySelectorAll(".lampes circle"); pieces.tetes = {};
    mots(scene, "c gros bord", 24, 640, 296, 190, e.theme.gauche, 3, 58); mots(scene, "c gros bord", 1280, 640, 296, 190, e.theme.droite, 3, 58); return b;
  }
  function tourner(p) { if (!pieces.aiguille) return; pieces.aiguille.style.opacity = p == null ? 0 : 1; if (p != null) O.bouger(pieces.aiguille, "rotate(" + (p - 50) * 1.8 + "deg)"); }
  // Les visages sur le bord du cadran. Ceux qui se touchent s'écartent vers l'extérieur.
  function visages(l) {
    var mis = [], i, j, r, q, id, e, trop; l = l.slice().sort(function (a, b) { return a[1] - b[1]; });
    for (i = 0; i < l.length; i++) {
      id = l[i][0]; r = 212; do { q = pt(r, l[i][1]); trop = false; for (j = 0; j < mis.length; j++) if (Math.abs(q[0] - mis[j][0]) < 27 && Math.abs(q[1] - mis[j][1]) < 27) trop = true; r -= 26; } while (trop && r > 90); mis.push(q);
      e = pieces.tetes[id]; if (!e) { e = pieces.tetes[id] = d(scene, "visage", 0, 0, 64, 64); tete(e, fiche(id), 0, 0, 64); O.bouger(e, "translate(768px,700px) scale(.3)"); e.offsetWidth; }
      O.bouger(e, "translate(" + (X + q[0] * K - 32) + "px," + (Y + q[1] * K - 32) + "px)");
    }
  }

  /* ---------- Les écrans ---------- */
  function moyenne(l) { var i, s = 0; for (i = 0; i < l.length; i++) s += l[i][1]; return l.length ? s / l.length : null; }
  function paires(o) { var r = [], k; for (k in o) r.push([k, o[k]]); return r; }
  function haut(e) {
    var c, b, s; texte(scene, "c gris moyen", 500, 28, 600, "Tour " + e.tour + " sur " + e.total, 32); pieces.scores = {};
    if (e.mode === "equipes") for (c = 0; c < 2; c++) { b = d(scene, "panneau camp" + c + (c === e.camp ? " joue" : ""), c ? 1180 : 40, 30, 380, 104); texte(b, "moyen " + (c ? "droite" : ""), c ? 150 : 24, 32, 206, CAMPS[c], 32); s = texte(b, "gros nombre " + (c ? "" : "droite"), c ? 24 : 206, 8, 150, 0, 72); pieces.scores[c] = s; }
    else if (e.mode === "ensemble") { b = d(scene, "panneau camp0 joue", 40, 30, 420, 104); texte(b, "moyen", 24, 34, 250, "But : " + e.but, 32); pieces.scores.tous = texte(b, "gros nombre droite", 246, 8, 150, 0, 72); }
    for (c in pieces.scores) ecrire(pieces.scores[c], scores && scores[c] != null ? scores[c] : e.scores[c]);
    c = e.defi ? "Défi : " + e.defi.toLowerCase() : ""; if (e["double"]) c = (c ? c + ", " : "") + "points doublés"; if (c) mots(scene, "c defi", 420, 206, 760, 50, c, 1, 30);
    pieces.temps = texte(scene, "c gros chrono", 700, Y + 226 * K + 14, 200, "", 60);
  }
  function indiceHaut(e) { tete(scene, fiche(e.guide), 420, 96, 96); mots(scene, "gros indice gauche", 540, 78, 640, 124, e.indice ? "«\u00a0" + e.indice + "\u00a0»" : "Indice donné à voix haute", 2, e.indice ? 76 : 48); }
  function attente() {
    var l = v.joueurs || [], n = l.length, pas = Math.min(170, 1480 / Math.max(1, n)), i, x, m = document.createElement("img"); m.src = "../commun/objets/longueur-onde.png"; m.alt = ""; m.className = "flotte"; m.style.cssText = "left:650px;top:50px;width:300px;height:300px"; scene.appendChild(m);
    texte(scene, "c gros", 0, 370, 1600, "Sur la même longueur d'onde", 100); texte(scene, "c gris", 0, 520, 1600, n ? "La partie démarre quand l'hôte la lance" : "En attente des joueurs", 44);
    for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; m = d(scene, "arrive", x - pas / 2, 630, pas, 160); tete(m, l[i], pas / 2 - 55, 0, 110); texte(m, "c moyen", 3, 120, pas - 6, l[i].pseudo, 28); }
    if (v.code) texte(scene, "c clair gros", 0, 822, 1600, "Code : " + v.code, 46);
  }
  function camps() {
    var e = v.etat, c, i, l, h, b; texte(scene, "c gros", 0, 50, 1600, "Les équipes", 100);
    for (c = 0; c < 2; c++) { b = d(scene, "equipe camp" + c, c ? 830 : 90, 210, 680, 620); texte(b, "c gros", 0, 26, 680, CAMPS[c], 62); l = membres(e, c); h = Math.min(116, 480 / Math.max(1, l.length)); for (i = 0; i < l.length; i++) { tete(b, fiche(l[i]), 90, 124 + i * h, h - 16); texte(b, "moyen", 90 + h + 10, 124 + i * h + h * .16, 440, pseudo(l[i]), Math.min(44, h * .42)); } }
    texte(scene, "c gris", 0, 840, 1600, "Changez d'équipe sur vos téléphones", 34);
  }
  function indice() {
    var e = v.etat; haut(e); cadran(e); tourner(null); tete(scene, fiche(e.guide), e.mode === "ensemble" ? 540 : 420, 96, 96); mots(scene, "gros gauche", e.mode === "ensemble" ? 610 : 540, 84, 640, 112, pseudo(e.guide) + " cherche un indice", 2, 58); classe(scene, "cherche", true);
  }
  function vise() { var e = v.etat; haut(e); indiceHaut(e); cadran(e); pieces.pied = texte(scene, "c moyen gris", 0, 0, 10, "", 30); pieces.pied.style.display = "none"; }
  function pari() {
    var e = v.etat, i, c; haut(e); indiceHaut(e); cadran(e); pieces.cotes = [];
    for (i = 0; i < 2; i++) { c = d(scene, "cote camp" + (1 - e.camp) + " k" + i, i ? 1350 : 90, 420, 160, 160); c.innerHTML = '<svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + (i ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7") + '"/></svg>'; }
    mots(scene, "c moyen camp" + (1 - e.camp), 24, 330, 296, 80, CAMPS[1 - e.camp] + " parient", 2, 34);
  }
  function revele() { var e = v.etat; haut(e); if (e.guide) indiceHaut(e); cadran(e); pieces.zone.innerHTML = zone(e.resultat.cible); pieces.debut = +new Date() - (avant && avant.id === e.id && avant.tour === e.tour && avant.phase !== "revele" ? 0 : 60000); }
  function annoncer(e) {
    var r = e.resultat, solo = e.mode === "solo", g = solo ? null : r.gains[e.mode === "equipes" ? e.camp : "tous"], b, k, l, i, n, pas, x, mieux = 0;
    for (k in r.gains) mieux = Math.max(mieux, r.gains[k]);
    if (solo) { l = paires(r.gains).sort(function (a, b) { return b[1] - a[1]; }); n = l.length; pas = Math.min(150, 1500 / n); d(scene, "voile", 0, 690, 1600, 210); for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; b = d(scene, "arrive", x - pas / 2, 712, pas, 170); b.style.webkitAnimationDelay = b.style.animationDelay = i * .08 + "s"; tete(b, fiche(l[i][0]), pas / 2 - 40, 0, 80); texte(b, "c moyen", 2, 84, pas - 4, pseudo(l[i][0]), 26); texte(b, "c gros" + (l[i][1] > 3 ? " or" : ""), 0, 116, pas, "+" + l[i][1], 42); } }
    else {
      b = d(scene, "gain" + (r.base === 4 ? " or" : g ? "" : " nul"), 510, 706, 580, 184); texte(b, "c gros", 0, -2, 580, "+" + g, 112);
      mots(b, "c moyen", 20, 124, 540, 50, e.aiguille === null ? "Personne n'a visé" : r.base === 4 ? "En plein dans l'or !" : r.base === 3 ? "Tout près !" : r.base === 2 ? "Limite, mais ça compte" : "Complètement à côté", 1, 40);
      if (r.bon) { b = d(scene, "arrive prime camp" + (1 - e.camp), 1180, 150, 380, 64); texte(b, "c moyen", 0, 12, 380, "Pari gagné : +" + r.gains[1 - e.camp], 32); if (e.camp) b.style.left = "40px"; }
      for (k in pieces.scores) if (r.gains[k]) { Plateau.compter(pieces.scores[k], e.scores[k] - r.gains[k], e.scores[k], 900); classe(pieces.scores[k].parentNode, "monte", true); }
    }
    scores = e.scores; if (mieux > 3) { Plateau.confettis(); Plateau.eclair("#efc36a"); } Plateau.ambiance(mieux > 3 ? "fete" : "calme");
  }
  function fin() {
    var e = v.etat, s = e.scores, g = e.gagnants || [], t, l, i, b, h, x, m = Math.max(1, s[0] || 0, s[1] || 0); Plateau.ambiance("fete");
    if (e.mode === "equipes") {
      t = s[0] === s[1] ? "Égalité parfaite !" : CAMPS[s[0] > s[1] ? 0 : 1] + " gagnent !"; mots(scene, "c gros tombe", 0, 40, 1600, 150, t, 1, 120);
      for (i = 0; i < 2; i++) { h = 150 + 330 * s[i] / m; b = d(scene, "colonne camp" + i, i ? 840 : 400, 760 - h, 360, h); b = texte(scene, "c gros score", i ? 840 : 400, 780 - h, 360, "0", 110); Plateau.compter(b, 0, s[i], 1600); l = membres(e, i); x = Math.min(74, 360 / Math.max(1, l.length)); for (t = 0; t < l.length; t++) tete(scene, fiche(l[t]), (i ? 1020 : 580) + (t - l.length / 2) * x + 2, 778, x - 6); texte(scene, "c moyen", i ? 800 : 360, 848, 440, CAMPS[i], 36); }
    } else if (e.mode === "ensemble") {
      mots(scene, "c gros tombe", 0, 60, 1600, 150, g.length ? "Vous êtes sur la même longueur d'onde !" : "Vous ne captez pas la même radio", 1, 100); t = texte(scene, "c gros" + (g.length ? " or" : ""), 0, 280, 1600, "0", 260); Plateau.compter(t, 0, s.tous, 1800); texte(scene, "c gris", 0, 630, 1600, "points sur " + 4 * e.total + ", il en fallait " + e.but, 46);
      l = e.gens; x = Math.min(130, 1480 / l.length); for (i = 0; i < l.length; i++) tete(scene, fiche(l[i].id), 800 + (i - l.length / 2) * x + 8, 740, x - 16);
    } else {
      mots(scene, "c gros tombe", 0, 30, 1600, 130, g.length ? O.liste(g.map(pseudo)) + (g.length > 1 ? " gagnent !" : " gagne la partie !") : "Personne n'a marqué", 1, 100);
      l = e.gens.slice().sort(function (a, b) { return s[b.id] - s[a.id]; }); h = Math.min(100, 690 / l.length); for (i = 0; i < l.length; i++) { b = d(scene, "rang arrive" + (g.indexOf(l[i].id) >= 0 ? " premier" : ""), 300, 190 + i * h, 1000, h - 10); b.style.webkitAnimationDelay = b.style.animationDelay = (l.length - i) * .14 + "s"; tete(b, fiche(l[i].id), 10, 6, h - 22); texte(b, "moyen", h + 10, (h - 10 - h * .52) / 2, 640, pseudo(l[i].id), h * .42); texte(b, "gros droite", 780, (h - 10 - h * .6) / 2, 190, s[l[i].id], h * .48); }
    }
    if (g.length) Plateau.confettis();
  }

  /* ---------- Suivi ---------- */
  var ECRANS = { attente: attente, camps: camps, indice: indice, vise: vise, pari: pari, revele: revele, fin: fin }, SONS = { camps: "carte", indice: "carte", vise: "envoye", pari: "suspense" };
  function heure() { return v.etat && v.etat.pause || v.heure(); }
  function lampes(nom) { // le tour de lumières : lent quand on réfléchit, rapide pendant le suspense
    if (!pieces.lampes) return; var t = Math.floor(new Date() / (nom === "suspense" ? 60 : nom === "ouvert" ? 250 : 220)), i, n = pieces.lampes.length; for (i = 0; i < n; i++) pieces.lampes[i].style.opacity = nom === "ouvert" ? (i + t) % 2 ? 1 : .35 : nom === "suspense" ? Math.abs(i - (n - 1) / 2) > (n - 1) / 2 - t % 16 ? 1 : .2 : (i + n - t % n) % n < 5 ? 1 : .25;
  }
  function battre() {
    if (!v || !scene) return; var e = v.etat || {}, nom = ECRANS[e.phase] ? e.phase : "attente", t, i, l, m, cle = [nom, e.id || "", nom === "camps" ? JSON.stringify(e.gens) : e.tour || "", nom === "indice" ? e.theme.gauche + e.guide : "", nom === "attente" ? v.code + JSON.stringify((v.joueurs || []).map(function (j) { return j.id + j.pseudo + !!j.photo; })) : ""].join("|");
    if (cle !== vue) {
      m = vue !== ""; vue = cle; pieces = {}; scene.innerHTML = ""; scene.className = ""; Plateau.ambiance("calme"); if (nom === "camps" || nom === "attente" || nom === "indice") scores = nom === "indice" ? e.scores : null;
      if (nom === "camps" && !(avant && avant.phase === "camps")) Plateau.candidats(e.id, "Longueur d'onde", v.joueurs || [], tete);
      if (nom === "indice") { if (e.mode !== "equipes" && e.tour === 1) Plateau.candidats(e.id, "Longueur d'onde", v.joueurs || [], tete); else Plateau.carton(e.id + e.tour, e["double"] ? "Points doublés" : e.defi ? "Défi" : "Tour " + e.tour, (e.defi ? e.defi + ". " : "") + (e.mode === "equipes" ? CAMPS[e.camp] + " jouent, " : "") + pseudo(e.guide) + " guide"); }
      ECRANS[nom](); if (nom === "fin") Sons.fin(e.id); else if (m && SONS[nom]) Sons.jouer(SONS[nom]); avant = { id: e.id, tour: e.tour, phase: e.phase };
    }
    if (!pieces.coupe && v.coupe) pieces.coupe = d(scene, "coupe c moyen", 550, 846, 500, 54, "Connexion perdue, un instant…", 30); else if (pieces.coupe && !v.coupe) { scene.removeChild(pieces.coupe); pieces.coupe = null; }
    if (!pieces.pause && e.pause) { pieces.pause = d(scene, "pause", 0, 0, 1600, 900); texte(pieces.pause, "c gros", 0, 330, 1600, "Pause", 160); } else if (pieces.pause && !e.pause) { scene.removeChild(pieces.pause); pieces.pause = null; }
    if (pieces.temps && e.limite && (nom === "vise" || nom === "pari")) { t = Math.max(0, Math.ceil((e.limite - heure()) / 1000)); ecrire(pieces.temps, Math.floor(t / 60) + ":" + (t % 60 < 10 ? "0" : "") + t % 60); classe(pieces.temps, "vite", t <= 10); if (t <= 10) Plateau.ambiance("tendu"); if (!e.pause) Sons.decompte(cle, t); }
    if (nom === "vise") {
      l = paires(e.mode === "solo" ? {} : e.aiguilles); tourner(moyenne(l)); visages(l);
      if (e.mode === "solo" || !l.length) { m = e.mode === "equipes" ? membres(e, e.camp) : membres(e, 0); m = m.filter(function (id) { return id !== e.guide && (!v.joueurs.length || v.joueurs.some(function (j) { return j.id === id; })); }); rangee(m, e.faits); }
      else if (pieces.rang) { scene.removeChild(pieces.rang); pieces.rang = null; }
      lampes("calme");
    } else if (nom === "indice") lampes("calme");
    else if (nom === "pari") { tourner(e.aiguille); visages(paires(e.aiguilles)); lampes("calme"); l = 0; m = 0; for (i in e.paris) { m++; } if (pieces.votes !== m) { if (pieces.votes != null) Sons.jouer("clic"); pieces.votes = m; if (!pieces.compte) pieces.compte = texte(scene, "c moyen gris", 1280, 360, 296, "", 32); ecrire(pieces.compte, m ? m + (m > 1 ? " paris posés" : " pari posé") : "Quel côté ?"); } }
    else if (nom === "revele") {
      tourner(e.mode === "solo" ? null : e.aiguille); visages(paires(e.aiguilles)); t = new Date() - pieces.debut;
      if (t < SUSPENSE) { lampes("suspense"); Plateau.ambiance("tendu"); if (!pieces.roule) { pieces.roule = 1; Sons.jouer("suspense"); } }
      else { if (!pieces.ouvert) { pieces.ouvert = 1; if (t > 30000) classe(pieces.volet.parentNode, "sec", true); else Sons.jouer("revele"); pieces.volet.setAttribute("class", "volet ouvert"); } lampes("ouvert"); }
      if (t >= SUSPENSE + OUVRE && !pieces.dit) { pieces.dit = 1; annoncer(e); if (t < 30000) { m = 0; for (i in e.resultat.gains) m = Math.max(m, e.resultat.gains[i]); Sons.jouer(m > 3 ? "applaudir" : m ? "piece" : "faux"); } }
    }
  }
  // Chacun pour soi, ou avant la première aiguille : qui a fini, sans rien montrer.
  function rangee(l, faits) {
    var k = l.join(), i, x, n = l.length, b; if (!pieces.rang || pieces.rang.cle !== k) { if (pieces.rang) scene.removeChild(pieces.rang); b = pieces.rang = d(scene, "", 0, 560, 1600, 110); b.cle = k; b.tetes = {}; for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * Math.min(100, 640 / n); b.tetes[l[i]] = tete(b, fiche(l[i]), x - 38, 0, 76); } }
    for (i = 0; i < n; i++) classe(pieces.rang.tetes[l[i]], "pret", faits.indexOf(l[i]) >= 0);
  }
  function ajuster() { if (scene) O.bouger(scene, "scale(" + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ")"); }
  // donnees : { code, coupe: vrai sans réseau, etat, joueurs: [{ id, pseudo, photo }], heure: fonction qui rend l'heure commune en ms }
  function montrer(ou, donnees) {
    if (!scene) { scene = document.createElement("div"); scene.id = "onde"; ou.appendChild(scene); Plateau.monter(scene, { photo: "longueur-onde", fond: "#0f050d", teinte: "#74205f", vif: "#efc36a", clair: "#6fd6d2" }); window.addEventListener("resize", ajuster); setInterval(battre, 100); }
    v = donnees; ajuster(); battre();
  }
  return { montrer: montrer };
})();
