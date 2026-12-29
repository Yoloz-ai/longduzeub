// Ce que la TV affiche dans « La bombe » : l'arène, la bombe qui vole d'un joueur à l'autre, l'explosion. tv.js donne l'état à EcranBombe.montrer.
// Vieux JavaScript (ES5). L'heure de l'explosion n'est jamais dans l'état public : les lumières chauffent avec le temps écoulé, sans rien trahir.
var EcranBombe = (function () {
  "use strict";
  var O = Plateau.outils, d = O.d, texte = O.texte, mots = O.mots, tete = O.tete, classe = O.classe, ecrire = O.ecrire;
  var MAX = { courte: 25, normale: 50, longue: 80 }, FUMEE = 4500, CY = 545, RY = 200; // les mêmes que dans moteur.js
  var scene, vue = "", v = null, pieces = {}, etaient = null;
  function fiche(id) { var l = v.joueurs || [], i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; l = v.etat.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { pseudo: "?" }; }
  function pseudo(id) { return fiche(id).pseudo; }
  function vivants(e) { return e.gens.filter(function (j) { return e.vies[j.id] > 0; }); }

  /* ---------- L'arène : les joueurs en ovale, la bombe entre eux ---------- */
  // Des places à égale distance le long de l'ovale : avec des angles égaux, on se marche dessus sur les côtés dès 9 joueurs.
  function ovale(n) {
    var pas = 720, l = [0], i, a, x, y, px = 800, py = CY - RY, total, k = 0, places = [], but;
    for (i = 1; i <= pas; i++) { a = -Math.PI / 2 + i * 2 * Math.PI / pas; x = 800 + 610 * Math.cos(a); y = CY + RY * Math.sin(a); l.push(l[i - 1] + Math.sqrt((x - px) * (x - px) + (y - py) * (y - py))); px = x; py = y; }
    total = l[pas]; for (i = 0; i < n; i++) { but = (i + .5) * total / n; while (l[k] < but) k++; a = -Math.PI / 2 + k * 2 * Math.PI / pas; places.push({ x: 800 + 610 * Math.cos(a), y: CY + RY * Math.sin(a) }); }
    return places;
  }
  function arene(e) {
    var n = e.gens.length, l = ovale(n), i, j, k, x, y, b, z, t = n > 10 ? 92 : n > 6 ? 112 : 136; pieces.places = {}; pieces.t = t; d(scene, "piste", 170, CY - RY - 10, 1260, RY * 2 + 20);
    for (i = 0; i < n; i++) {
      j = e.gens[i]; x = l[i].x; y = l[i].y;
      b = d(scene, "joueur", x - 100, y - t / 2, 200, t + 64); tete(b, fiche(j.id), 100 - t / 2, 0, t); texte(b, "c moyen", 0, t + 4, 200, pseudo(j.id), 28); z = d(b, "vies", 0, t + 42, 200, 16);
      for (k = 0; k < e.max; k++) d(z, "vie", 100 + (k - e.max / 2) * 24 + 4, 0, 16, 16); pieces.places[j.id] = { x: x, y: y, e: b, vies: z };
    }
    pieces.bombe = d(scene, "bombe", 0, 0, 200, 200); b = document.createElement("img"); b.src = "../commun/objets/la-bombe.png"; b.alt = ""; pieces.bombe.appendChild(b); d(pieces.bombe, "etincelle"); poser(e, true); pieces.centre = d(scene, "c centre", 490, 462, 620, 210);
  }
  // La bombe se pose sur le bord du joueur, du côté du centre ; pour ceux du haut et du bas, vers l'extérieur, sinon elle cache la phrase du milieu.
  function poser(e, vite) {
    var p = pieces.places[e.porteur], b = pieces.bombe, id, dx, dy, l; if (!p) return; dx = 800 - p.x; dy = CY - p.y; l = Math.sqrt(dx * dx + dy * dy) || 1;
    if (Math.abs(dx) < 460) { dy = dy < 0 ? -.3 : 0; dx = dx > 0 ? -1 : 1; l = 1; }
    if (vite) { b.style.webkitTransition = b.style.transition = "none"; } O.bouger(b, "translate(" + (p.x + dx / l * pieces.t * .98 - 100) + "px," + (p.y + dy / l * pieces.t * .86 - 100) + "px) scale(" + pieces.t / 136 + ")"); if (vite) { b.offsetWidth; b.style.webkitTransition = b.style.transition = ""; }
    for (id in pieces.places) classe(pieces.places[id].e, "tient", id === e.porteur); Plateau.projecteur(p.x, p.y, 460);
  }
  function vies(e) { var id, k, l; for (id in pieces.places) { l = pieces.places[id].vies.childNodes; for (k = 0; k < l.length; k++) classe(l[k], "perdue", k >= e.vies[id]); classe(pieces.places[id].e, "mort", !(e.vies[id] > 0)); } }
  function centre(grand, petit, c) { pieces.centre.innerHTML = ""; mots(pieces.centre, "c gros " + (c || ""), 0, 0, 620, 116, grand, 2, 64); if (petit) mots(pieces.centre, "c gris moyen", 0, 120, 620, 84, petit, 2, 34); }
  function sujet(e) { mots(scene, "c gros sujet", 90, 36, 1420, 180, e.theme, 2, 96); if (e.contrainte) mots(scene, "c contrainte", 500, 222, 600, 58, e.contrainte, 1, 36); }

  /* ---------- Les écrans ---------- */
  function attente() {
    var l = v.joueurs || [], n = l.length, pas = Math.min(170, 1480 / Math.max(1, n)), i, x, m = document.createElement("img"); m.src = "../commun/objets/la-bombe.png"; m.alt = ""; m.className = "flotte"; m.style.cssText = "left:650px;top:50px;width:300px;height:300px"; scene.appendChild(m);
    texte(scene, "c gros", 0, 360, 1600, "La bombe", 130); texte(scene, "c gris", 0, 530, 1600, n ? "La partie démarre quand l'hôte la lance" : "En attente des joueurs", 44);
    for (i = 0; i < n; i++) { x = 800 + (i - (n - 1) / 2) * pas; m = d(scene, "arrive", x - pas / 2, 630, pas, 160); tete(m, l[i], pas / 2 - 55, 0, 110); texte(m, "c moyen", 3, 120, pas - 6, l[i].pseudo, 28); }
    if (v.code) texte(scene, "c clair gros", 0, 822, 1600, "Code : " + v.code, 46); Plateau.projecteur();
  }
  function manche() { var e = v.etat; sujet(e); arene(e); vies(e); }
  function boum(frais) {
    var e = v.etat, id = e.porteur, p, i, x, reste = e.vies[id]; arene(e); vies(e); classe(pieces.bombe, "partie", true); p = pieces.places[id]; classe(p.e, "touche", true);
    mots(scene, "c gros tombe", 60, 40, 1480, 170, "Boum !", 1, 190); centre(reste > 0 ? "Elle explose sur " + pseudo(id) : pseudo(id) + " quitte l'arène", reste > 0 ? "Encore " + reste + (reste > 1 ? " vies" : " vie") : vivants(e).length > 1 ? "Plus que " + vivants(e).length + " joueurs" : "", reste > 0 ? "" : "rouge");
    if (!frais) return; for (i = 0; i < 18; i++) { x = d(scene, "eclat", p.x - 9, p.y - 40, 18, 80); x.style.background = ["#ffd36b", "#fff", "#ff8a3c"][i % 3]; x.style.webkitAnimationDelay = x.style.animationDelay = i % 4 * .03 + "s"; O.bouger(x, "rotate(" + i * 20 + "deg) translateY(-90px)"); }
    x = d(scene, "onde", p.x - 60, p.y - 60, 120, 120); Plateau.eclair("#fff1c9"); Plateau.trembler(); Sons.jouer("explosion");
  }
  function fin() {
    var e = v.etat, g = e.gagnant, l = vivants(e).map(function (j) { return j.id; }).concat((e.sortis || []).slice().reverse()), n = l.length, h = Math.min(96, 660 / Math.max(1, n)), i, b, t, r = e.reponses || {};
    Plateau.ambiance("fete"); Plateau.projecteur(400, 430, 720); if (g) { b = d(scene, "tombe", 220, 250, 360, 440); tete(b, fiche(g), 30, 0, 300); mots(b, "c gros", -60, 314, 480, 90, pseudo(g), 1, 76); }
    mots(scene, "c gros tombe", 0, 40, 1600, 150, g ? "Dernière personne debout !" : "Personne n'a survécu", 1, 104);
    for (i = 0; i < n; i++) { b = d(scene, "rang arrive" + (l[i] === g ? " premier" : ""), 800, 220 + i * h, 700, h - 10); b.style.webkitAnimationDelay = b.style.animationDelay = (n - i) * .14 + "s"; t = h - 22; texte(b, "gros c", 0, (h - 10 - h * .55) / 2, 70, i + 1, h * .44); tete(b, fiche(l[i]), 76, 6, t); texte(b, "moyen", 92 + t, (h - 10 - h * .5) / 2, 360, pseudo(l[i]), h * .4); if (r[l[i]]) texte(b, "droite gris", 470, (h - 10 - h * .42) / 2, 206, r[l[i]] + (r[l[i]] > 1 ? " réponses" : " réponse"), h * .32); }
    if (g) Plateau.confettis();
  }

  /* ---------- Suivi ---------- */
  function heure() { return v.etat && v.etat.pause || v.heure(); }
  function battre() {
    if (!v || !scene) return; var e = v.etat || {}, nom = { pret: "manche", meche: "manche", boum: "boum", fin: "fin" }[e.phase] || "attente", t, p, k, duel, cle = [nom, e.id || "", e.manche || "", nom === "manche" ? e.theme + e.gens.length : "", nom === "attente" ? v.code + JSON.stringify((v.joueurs || []).map(function (j) { return j.id + j.pseudo + !!j.photo; })) : ""].join("|");
    if (cle !== vue) {
      k = vue !== ""; vue = cle; pieces = {}; scene.innerHTML = ""; if (nom !== "fin") Plateau.ambiance("calme");
      if (nom === "manche") {
        manche(); duel = vivants(e).length === 2 && e.gens.length > 2;
        if (e.manche === 1) Plateau.candidats(e.id, "La bombe", v.joueurs && v.joueurs.length ? v.joueurs : e.gens, tete); else if (e.phase === "pret" && !(etaient === e.id + e.manche)) Plateau.carton(e.id + e.manche, duel ? "Duel final" : "Manche " + e.manche, e.contrainte || (duel ? O.liste(vivants(e).map(function (j) { return j.pseudo; })) : pseudo(e.porteur) + " commence"));
        etaient = e.id + e.manche;
      } else if (nom === "boum") boum(heure() - e.quand < FUMEE); else if (nom === "fin") { fin(); Sons.fin(e.id); } else attente();
      if (k && nom === "manche") Sons.jouer("carte");
    }
    if (!pieces.coupe && v.coupe) pieces.coupe = d(scene, "coupe c moyen", 550, 846, 500, 54, "Connexion perdue, un instant…", 30); else if (pieces.coupe && !v.coupe) { scene.removeChild(pieces.coupe); pieces.coupe = null; }
    if (!pieces.pause && e.pause) { pieces.pause = d(scene, "pause", 0, 0, 1600, 900); texte(pieces.pause, "c gros", 0, 330, 1600, "Pause", 160); texte(pieces.pause, "c gris", 0, 540, 1600, "La mèche est éteinte", 44); } else if (pieces.pause && !e.pause) { scene.removeChild(pieces.pause); pieces.pause = null; }
    if (nom !== "manche") return; p = e.passe; k = [e.phase, e.n, (e.contre || []).length, (e.souffles || []).length, e.theme].join();
    if (k !== pieces.suivi) {
      t = pieces.suivi; pieces.suivi = k; if (pieces.porteur !== e.porteur) { if (pieces.porteur && t) Sons.jouer("elan"); poser(e, !pieces.porteur); pieces.porteur = e.porteur; } vies(e); classe(pieces.bombe, "allumee", e.phase === "meche");
      if (e.phase === "pret") centre(pseudo(e.porteur) + " commence", "Préparez vos réponses");
      else if ((e.contre || []).length) centre("Réponse refusée ?", e.contre.length + (e.contre.length > 1 ? " joueurs refusent" : " joueur refuse") + " la réponse de " + pseudo(p.de), "rouge");
      else if (p && p.rendue) centre("Refusé !", "La bombe revient à " + pseudo(e.porteur), "rouge");
      else if (p && p.joker) centre("Joker !", pseudo(p.de) + " passe sans répondre", "jaune");
      else centre(pseudo(e.porteur), (e.souffles || []).length ? O.liste(e.souffles.map(pseudo)) + (e.souffles.length > 1 ? " ont soufflé" : " a soufflé") + " sur la mèche" : "a la bombe");
    }
    if (e.phase === "meche") { // plus le temps passe, plus la bombe bat vite et plus la lumière chauffe
      t = Math.min(1, Math.max(0, (heure() - e.debut) / (MAX[e.meche] * 1000))); if (t > .45) Plateau.ambiance("tendu"); if (new Date() - (pieces.bat || 0) > 850 - 600 * t) { pieces.bat = +new Date(); classe(pieces.bombe, "bat", !/ bat/.test(pieces.bombe.className)); }
      if (!pieces.chaleur) pieces.chaleur = d(scene, "chaleur", 0, 0, 1600, 900); pieces.chaleur.style.opacity = t * .8;
    }
  }
  function ajuster() { if (scene) O.bouger(scene, "scale(" + Math.min(window.innerWidth / 1600, window.innerHeight / 900) + ")"); }
  // donnees : { code, coupe: vrai sans réseau, etat, joueurs: [{ id, pseudo, photo }], heure: fonction qui rend l'heure commune en ms }
  function montrer(ou, donnees) {
    if (!scene) { scene = document.createElement("div"); scene.id = "bombe"; ou.appendChild(scene); Plateau.monter(scene, { photo: "la-bombe", fond: "#0f0604", teinte: "#8a3412", vif: "#ffd36b", clair: "#ff8a3c" }); window.addEventListener("resize", ajuster); setInterval(battre, 100); }
    v = donnees; ajuster(); battre();
  }
  return { montrer: montrer };
})();
