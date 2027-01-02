// L'écran TV de « Pied au plancher » : le plateau, les joueurs, et chaque carte qui entre en scène avant d'agir sur la map. ES5. L'état vient de l'hôte (hote.js).
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  var fiches = {}, e = null, plateau = null, partie = "", coup = "", fini = "", tele = null, generique = false, demo = 0, dernier = null, file = [], occupe = false, minuteries = [];
  Scene.teinte = "#ffc72e"; Scene.sons = {}; if (/[?&]essai=1/.test(location.search)) document.documentElement.className += " essai"; // la manette est posée dessus
  function propre(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function montre(id, oui) { $(id).style.display = oui ? "block" : "none"; }
  function gens(id) { var i, l = e && e.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { id: id, pseudo: "?", coul: "#50606e" }; }
  function nom(id) { return gens(id).pseudo; }
  function photo(id) { var p = fiches[id] && fiches[id].photo || ""; return /^data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+$/.test(p) ? p : ""; }
  function visage(id) { var p = photo(id), g = gens(id); return '<span class="tete" style="border-color:' + g.coul + (p ? ";background-image:url(" + p + ')">' : ";background-color:" + g.coul + '">' + propre(g.pseudo.charAt(0).toUpperCase())) + "</span>"; }

  // Chaque joueur a son petit GPS : sa route, son point qui avance, et le drapeau de l'arrivée.
  var ROUTE = "M10 19C23 19 24 8 38 8S56 20 72 20S92 7 108 7S126 15 146 15", trajets = {}, gpsTourne = false;
  function joueurs() {
    var i, k, g, j, s = "", m, r; if (!e || !e.j) return; $("fiches").className = "n" + e.ordre.length;
    for (i = 0; i < e.ordre.length; i++) {
      g = gens(e.ordre[i]); j = e.j[g.id]; m = ""; if (j.etat !== "ok") m += icone(j.etat); if (j.limite) m += icone("limite"); for (k = 0; k < j.jokers.length; k++) m += icone(j.jokers[k], "joker");
      r = e.but - j.km; s += '<div class="fiche' + (g.id === e.tour && e.phase === "jeu" ? " ici" : "") + '">' + visage(g.id) + "<b>" + propre(g.pseudo) + "</b><u>" + (r ? j.km + " km" : "arrivé !") + "</u><span>" + m + '</span><div class="gps"><svg viewBox="0 0 160 27" preserveAspectRatio="none"><path class="rue" d="M0 3L44 27M58 0L50 27M84 0L96 27M118 27L134 0M0 12L160 24"/><path class="eau" d="M0 27C10 22 20 24 30 27ZM60 0C72 7 88 5 94 0Z"/><path class="bord" d="' + ROUTE + '"/><path class="reste" d="' + ROUTE + '"/><path class="fait" style="stroke:' + g.coul + '" d="' + ROUTE + '"/></svg><i class="but"></i><i class="point" style="background:' + g.coul + '"></i></div></div>';
    }
    $("fiches").innerHTML = s; for (k in trajets) if (!e.j[k]) delete trajets[k];
    for (i = 0; i < e.ordre.length; i++) { k = e.ordre[i]; r = Math.min(1, e.j[k].km / e.but); g = trajets[k]; if (!g || g.partie !== e.n) g = trajets[k] = { partie: e.n, x: r, de: r, a: r, t0: 0 }; if (g.a !== r) { g.de = g.x; g.a = r; g.t0 = +new Date(); } }
    guider(); if (!gpsTourne) { gpsTourne = true; suite(); }
  }
  function guider() { // place les points ; rend vrai tant que l'un d'eux avance
    var l = $("fiches").children, i, g, r, c, q, n, t = +new Date(), encore = false;
    for (i = 0; i < l.length; i++) { g = trajets[e.ordre[i]]; if (!g) continue; r = Math.min(1, (t - g.t0) / 1500); if (r < 1) encore = true; g.x = g.de + (g.a - g.de) * (1 - Math.pow(1 - r, 3)); c = l[i].querySelector(".fait"); n = c.getTotalLength(); q = c.getPointAtLength(n * g.x); c.style.strokeDasharray = n * g.x + " " + (n + 9); c = l[i].querySelector(".point"); c.style.left = q.x / 1.6 + "%"; c.style.top = q.y / .27 + "%"; }
    return encore;
  }
  function suite() { if (e && guider()) setTimeout(suite, 33); else gpsTourne = false; }
  function icone(c, classe) { return '<img class="' + (classe || "") + '" src="' + imageObjet(c) + '" alt="">'; }

  // Partie d'essai : la manette est posée sur cet écran. Elle montre déjà les joueurs et le tour ; le plateau se cale entre ses bandeaux et sa main, et la main se range pendant une scène.
  var essai = /[?&]essai=1/.test(location.search) && parent !== window, cadre = {};
  function caler() { if (!essai) return; var l = parent.innerWidth, h = parent.innerHeight, a = Math.max(l, h), b = Math.min(l, h), u = Math.max(.72, Math.min(1.9, b / 390, a / 760)), v = Math.min(a, b * 16 / 9) * .5625, r = window.innerHeight / v, vide = (b - v) / 2; cadre.haut = Math.max(0, 68 * u - vide) * r; cadre.bas = Math.max(0, 176 * u - vide) * r; }
  function ranger(oui) { if (essai) try { parent.document.getElementById("telephone").contentDocument.querySelector(".ecran").classList[oui ? "add" : "remove"]("en-scene"); } catch (x) {} }
  var scene = Entree($("scene-carte"));
  function plusTard(f, ms) { minuteries.push(setTimeout(f, ms)); }
  function oublier() { while (minuteries.length) clearTimeout(minuteries.pop()); file = []; occupe = false; scene.arreter(); ranger(false); montre("coup", false); }
  function entrer(n, ensuite) {
    var ev = n.ev, vise = ev.type === "attaque" ? ev.sur : ev.de; plateau.suivre(vise); ranger(true);
    scene.jouer({ ev: ev, phrase: phraseCoup(ev, nom), coul: gens(ev.de).coul, tete: visage, court: file.length > 1, cible: function () { return plateau.ou(vise); }, son: Sons.jouer, apres: function () { ranger(false); ensuite(); } });
  }
  function jeter(ev) { var p = phraseCoup(ev, nom), z = $("coup"); z.innerHTML = dessinCarte(ev.carte) + "<div><b>" + propre(p[0]) + "</b><span>" + propre(p[1]) + "</span></div>"; z.style.display = "none"; z.offsetWidth; z.style.display = "block"; Sons.jouer("papier"); plusTard(function () { montre("coup", false); }, 1500); }

  function ouvrir() { if (!plateau) { $("plateau").innerHTML = ""; caler(); cadre.zoom = 1.35; plateau = Plateau.creer($("plateau"), cadre); } }
  // Les états arrivent parfois plus vite que les scènes : ils attendent leur tour. Trop de retard : on passe directement au plus récent.
  function recevoir(n) {
    dernier = n; montre("pause", !!n.pause); clearInterval(demo); demo = 0;
    if (partie !== n.n) { oublier(); partie = n.n; coup = ""; e = n; montre("attente", false); montre("podium", false); ouvrir(); plateau.suivre(""); if (!generique && n.coup === 1) Scene.generique({ titre: "Pied au plancher", sous: "Premier pile à " + n.but + " km", image: "../commun/photos/pied-au-plancher.jpg" }); generique = true; }
    if (file.length > 3) file = []; file.push(n); avancer();
  }
  function avancer() {
    var n; if (occupe || !file.length) return; n = file.shift(); if (n.phase === "fin" && fini === n.n) return;
    var neuf = coup && coup !== n.n + n.coup && coupNeuf(n); coup = n.n + n.coup;
    if (!neuf) { poser(n); return avancer(); }
    occupe = true; montre("fiches", true);
    if (n.ev.type === "jete") { jeter(n.ev); poser(n); plusTard(libre, 900); return; }
    entrer(n, function () { poser(n); plusTard(libre, n.ev.type === "joker" && n.ev.carte === "citerne" ? 5300 : n.ev.type === "km" ? 1300 : 1700); });
  }
  function libre() { occupe = false; if (!file.length && plateau && e && e.phase === "jeu") plateau.suivre(essai ? e.tour : ""); avancer(); }
  function poser(n) {
    e = n; plateau.etat(e); joueurs(); montre("fiches", true); $("tour").textContent = e.phase === "jeu" ? e.suspens ? "L'attaque touche " + nom(e.ev.sur) : "Au tour de " + nom(e.tour) : "Arrivée !"; montre("tour", true); if (essai && !occupe && e.phase === "jeu") plateau.suivre(e.tour);
    if (e.phase === "fin") { fini = e.n; plateau.suivre(e.gagnant); plusTard(function () { if (e && e.n === fini && e.phase === "fin") Scene.rideau(podium); }, coup ? 3200 : 0); }
  }
  function podium() {
    var l = e.gens.slice(), i, s = "", n = e.n, k; l.sort(function (a, b) { return e.j[b.id].km - e.j[a.id].km; }); montre("fiches", false); montre("tour", false); montre("coup", false); plateau.suivre("");
    function plus(quoi) { var m = null, v = 0, i; for (i = 0; i < l.length; i++) if (e.stats[l[i].id][quoi] > v) { v = e.stats[l[i].id][quoi]; m = l[i]; } return m && { g: m, v: v }; }
    if (k = plus("attaque")) s += prix("Danger public", k, "attaque"); if (k = plus("touche")) s += prix("Abonné au garage", k, "attaque") .replace("</span>", " reçue" + (k.v > 1 ? "s" : "") + "</span>"); if (k = plus("contre")) s += prix("Réflexes d'acier", k, "contre-pied");
    for (i = 0; i < l.length; i++) l[i] = { nom: l[i].pseudo, photo: photo(l[i].id), couleur: l[i].coul, points: e.j[l[i].id].km + " km" };
    $("prix").innerHTML = s; $("podium-titre").textContent = nom(e.gagnant) + " gagne la course !"; $("podium").className = s ? "avec" : ""; montre("podium", true); Scene.podium($("podium-scene"), l); setTimeout(function () { if (e && e.n === n && e.phase === "fin") { $("podium").className += " fini"; Sons.fin(n); } }, 2700);
  }
  function prix(t, k, m) { return "<div><small>" + t + "</small><b>" + propre(k.g.pseudo) + "</b><span>" + k.v + " " + m + (k.v > 1 && m === "attaque" ? "s" : "") + "</span></div>"; }

  // Pendant l'attente, des voitures roulent sur le plateau.
  function attente(phase) {
    var c = ["#b3263c", "#2f5bc4", "#8a6700", "#0f7660"], d = { n: "demo", coup: 0, but: 1000, phase: "attente", gens: [], j: {}, tour: "", ev: null }, i; e = null; partie = coup = fini = ""; dernier = null; oublier(); if (phase === "attente") generique = false; Scene.arreter();
    montre("podium", false); montre("pause", false); montre("coup", false); montre("fiches", false); montre("tour", false); montre("temps", false); montre("attente", true); $("mot").textContent = phase === "jeu" ? "Les moteurs chauffent…" : "En attente du lancement par l'hôte"; if (demo) return; ouvrir(); plateau.suivre("");
    for (i = 0; i < 4; i++) { d.gens.push({ id: "d" + i, pseudo: "", coul: c[i] }); d.j["d" + i] = { km: 0, etat: "ok", jokers: [] }; } plateau.etat(d);
    demo = setInterval(function () { var j = d.j["d" + Math.floor(Math.random() * 4)], k; j.km += [50, 75, 100][Math.floor(Math.random() * 3)]; if (j.km > 1000) for (k in d.j) d.j[k].km = 0; plateau.etat(d); }, 1900);
  }

  setInterval(function () { var n = dernier, r = n && e && n.coup === e.coup && n.phase === "jeu" && !n.pause && !n.suspens ? Math.ceil((n.lim - tele.maintenant()) / 1000) : 99, oui = r <= 15 && r >= 0; montre("temps", oui); if (oui) { $("temps").textContent = r; if (r <= 5) Sons.decompte(e.n + e.coup, r); } }, 250);
  function retailler() { caler(); if (plateau) plateau.taille(); }
  window.addEventListener("resize", retailler); if (essai) parent.addEventListener("resize", retailler);
  tele = TeleTV.ouvrir({
    jeu: "pied-au-plancher",
    etat: function (n, phase) { if (phase === "jeu" && n && n.n) recevoir(n); else attente(phase); },
    gens: function (l) { var i, s; $("gens").innerHTML = ""; for (i = 0; i < l.length; i++) { fiches[l[i].id] = l[i]; s = document.createElement("span"); s.textContent = l[i].pseudo; $("gens").appendChild(s); } if (e) joueurs(); },
    lien: function (l) { montre("coupe", l === "coupe"); }
  });
  if (!tele) return;
  $("code").textContent = tele.code; if (!e && !demo) attente("attente");
})();
