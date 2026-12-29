// L'écran TV de « Casse-boulons » : il rejoue les tours calculés par l'hôte (film.js), avec le déroulé de jeu télé. ES5. En salle d'attente, des tanks se battent tout seuls.
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  var toile = $("arene"), fiches = {}, e = null, vue = "", generique = "", serie = "", demo = null, avant = +new Date(), tele = null, tours = 0, elan = {}, premier = false, dernier = -1, tanks = [], IMG = {}, tic = 0, calme = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  Scene.teinte = "#ffc93c"; Scene.sons = {}; if (/[?&]essai=1/.test(location.search)) document.documentElement.className += " essai"; // la manette est posée dessus : laisser la place de son bouton retour
  function propre(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function pl(n, m) { return n + " " + m + (n > 1 ? "s" : ""); }
  function montre(id, oui) { $(id).style.display = oui ? "block" : "none"; }
  function gens(id) { var i, l = e && e.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { id: id, pseudo: "?", coul: "#666688" }; }
  function photo(id) { var p = fiches[id] && fiches[id].photo || ""; return /^data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+$/.test(p) ? p : ""; }
  function visage(id) { var p = photo(id), g = gens(id); return '<span class="tete" style="border-color:' + g.coul + (p ? ";background-image:url(" + p + ')">' : ";background-color:" + g.coul + '">' + propre(g.pseudo.charAt(0).toUpperCase())) + "</span>"; }
  // Les tanks affichés hors du combat : [toile, identifiant, joie, décalage], redessinés par la boucle. Assez de place à droite pour le canon et sa flamme.
  function portrait(c, id, joie, d) { var k = { c: c, id: id, joie: joie, d: d }; tanks.push(k); if (calme) { peindreTank(k, 1); Dessin.pret(function () { peindreTank(k, 1); }, []); } else peindreTank(k, +new Date() / 1000 % 1e4); }
  function peindreTank(k, t) {
    var x = k.c.getContext("2d"), L = k.c.width, r = calme || k.joie ? -1 : (t + k.d * .9) % 5 - 1; if (!e || !e.types || !e.types[k.id]) return; x.clearRect(0, 0, L, k.c.height);
    Dessin.robot(x, e.types[k.id], gens(k.id).coul, L * .37, k.c.height * .6, L * .335, { t: t, d: k.d, s: 1, joie: k.joie, photo: photos()[k.id], recul: r > 0 ? Math.pow(.006, r) : 0 });
  }
  // Les photos de profil, pour la vitre des tanks.
  function photos() { var r = {}, k, p; for (k in fiches) { p = photo(k); if (!p) continue; if (!IMG[k] || IMG[k].de !== p) { IMG[k] = new Image(); IMG[k].de = p; IMG[k].src = p; } r[k] = IMG[k]; } return r; }
  function coul() { var r = {}, i, l = demo ? demo.gens : e && e.gens || []; for (i = 0; i < l.length; i++) r[l[i].id] = l[i].coul; return r; }
  function noms() { var r = {}, i, l = demo ? demo.gens : e && e.gens || []; for (i = 0; i < l.length; i++) r[l[i].id] = l[i].pseudo; return r; }
  function dire(html, c, ms) { var a = $("annonce"); a.innerHTML = html; a.className = c || ""; a.style.display = "none"; a.offsetWidth; a.style.display = "block"; clearTimeout(dire.m); dire.m = setTimeout(function () { a.style.display = "none"; }, ms || 2000); }

  var film = Film.creer(toile, { maintenant: function () { return demo ? +new Date() : tele.maintenant(); }, coul: coul, son: function (n, o) { if (!demo) Sons.jouer(n, o); }, evenement: function (ev) { if (demo) return; if (ev.t === "ko") chute(ev); if (ev.t === "frappe") dire("<b>Frappe aérienne !</b>" + (e.avant.frappe && e.avant.frappe.de ? "<span>Visée par " + propre(gens(e.avant.frappe.de).pseudo) + "</span>" : ""), "rouge"); }, fini: function () { if (!demo) chips(); } });
  // Les éliminations, avec les beaux coups : premier éliminé, doublé, triplé, ou tout seul comme un grand.
  function chute(ev) {
    var g = gens(ev.id), a = ev.par && ev.par !== ev.id ? gens(ev.par) : null, ou = { eau: "à l'eau", lave: "dans la lave", vide: "dans le vide", casse: "en morceaux" }[ev.comment], t = propre(g.pseudo) + " " + ou + " !", s; elan[ev.par] = (elan[ev.par] || 0) + 1; if (a && elan[ev.par] > 1) s = (elan[ev.par] > 2 ? "Triplé" : "Doublé") + " de " + propre(a.pseudo) + " !"; else if (a) s = "Grâce à " + propre(a.pseudo); else s = "Sans l'aide de personne"; if (!premier) { premier = true; s = "Première élimination. " + s; }
    dire('<i style="background:' + g.coul + '"></i><b>' + t + "</b><span>" + s + "</span>", "", 2400); chips();
  }
  function chips() {
    var z = $("joueurs"), i, g, b, E = film.E, s = "", l = e && e.gens || []; if (demo || !E || !e || e.phase !== "tour") { z.style.display = "none"; return; } z.style.display = "block"; z.className = l.length > 6 ? "serre mini" : l.length > 4 ? "serre" : "";
    for (i = 0; i < l.length; i++) { g = l[i]; b = Moteur.trouver(E, g.id); if (!b) continue; s += '<div class="' + (b.vif ? "" : "sorti") + '">' + visage(g.id) + "<b>" + propre(g.pseudo) + "</b><u>" + (b.vif ? b.pv : "K.-O.") + "</u></div>"; } z.innerHTML = s;
  }
  function fermer() { tanks = []; montre("robots", false); montre("bilan", false); montre("podium", false); montre("attente", false); }

  function choixRobots() {
    var z = $("robots-liste"), i, g, d, t; montre("robots", true); z.innerHTML = ""; tanks = []; z.className = e.gens.length > 6 ? "deux" : e.gens.length > 4 ? "deux trois" : "";
    for (i = 0; i < e.gens.length; i++) { g = e.gens[i]; d = document.createElement("div"); d.style.borderBottomColor = g.coul; t = document.createElement("canvas"); t.width = 360; t.height = 250; d.appendChild(t); if (e.types[g.id]) portrait(t, g.id, false, i); d.insertAdjacentHTML("beforeend", "<b>" + propre(g.pseudo) + "</b><small>" + (e.types[g.id] ? Moteur.ROBOTS[e.types[g.id]].nom : "Choisit…") + (g.ia || e.prets.indexOf(g.id) >= 0 ? ' <em>Prêt</em>' : "") + "</small>"); z.appendChild(d); }
  }
  function bilan() {
    var l = [], i, id, max = 1, q = $("bilan-lignes"), v = e.vainqueurs; for (i = 0; i < e.gens.length; i++) { id = e.gens[i].id; l.push(id); max = Math.max(max, e.points[id]); } l.sort(function (a, b) { return e.points[b] - e.points[a]; });
    $("bilan-titre").textContent = v.length > 1 ? "Égalité, tout le monde tombe !" : gens(v[0]).pseudo + " est le dernier debout"; q.className = l.length > 5 ? "serre" : "";
    for (i = 0; i < l.length; i++) { id = l[i]; l[i] = { id: id, points: e.points[id], html: '<i class="plein" style="width:' + Math.round(100 * e.points[id] / max) + "%;background:" + gens(id).coul + '"></i><b class="rang">' + (i + 1) + "</b>" + visage(id) + '<span class="nom">' + propre(gens(id).pseudo) + "</span>" + (e.gains[id] ? '<span class="gain">+' + e.gains[id] + "</span>" : "") + '<span class="points" data-points>' + e.points[id] + "</span>" }; }
    $("bilan").className = v.length === 1 && e.types[v[0]] ? "seul" : ""; if (v.length === 1) portrait($("bilan-tank"), v[0], true, 0); montre("bilan", true); Scene.mouvement($("bilan-titre"), "frappe"); Scene.classement(q, l, "cb" + e.n); Sons.jouer("cloche", { volume: .8 });
  }
  function podium() {
    var l = [], i, g, s = "", k, n = ++tours, G = e.gens, seul = e.manches === 1; for (i = 0; i < G.length; i++) l.push(G[i]); l.sort(function (a, b) { return (seul ? (e.gagnants.indexOf(b.id) >= 0) - (e.gagnants.indexOf(a.id) >= 0) : 0) || e.points[b.id] - e.points[a.id]; });
    function meilleur(f) { var m = null, v = 0, i; for (i = 0; i < G.length; i++) if (!G[i].ia && f(e.bilan[G[i].id]) > v) { v = f(e.bilan[G[i].id]); m = G[i]; } return m; }
    if (k = meilleur(function (b) { return b.elim; })) s += prix("Casseur en chef", k, pl(e.bilan[k.id].elim, "tank") + " éliminé" + (e.bilan[k.id].elim > 1 ? "s" : "")); if (k = meilleur(function (b) { return b.deg; })) s += prix("Force de frappe", k, pl(e.bilan[k.id].deg, "dégât") + " au total");
    $("prix").innerHTML = s; for (i = 0; i < l.length; i++) { g = l[i]; l[i] = { nom: g.pseudo, photo: photo(g.id) || medaillon(g), couleur: g.coul, points: pl(e.points[g.id], "point") }; } $("podium-titre").textContent = e.gagnants.length > 1 ? "Égalité au sommet !" : gens(e.gagnants[0]).pseudo + " gagne la partie !";
    $("podium").className = s ? "avec" : ""; montre("podium", true); Scene.podium($("podium-scene"), l); setTimeout(function () { if (n === tours) { $("podium").className += " fini"; Sons.fin(e.n); } }, 2700);
  }
  // Sans photo de profil, c'est le tank du joueur qui monte sur le podium.
  function medaillon(g) { var c = document.createElement("canvas"), x = c.getContext("2d"); if (!e.types[g.id]) return ""; c.width = c.height = 260; x.fillStyle = g.coul; x.fillRect(0, 0, 260, 260); Dessin.robot(x, e.types[g.id], g.coul, 112, 156, 104, { t: 1, s: 1, photo: photos()[g.id] }); return c.toDataURL("image/png"); }
  function prix(t, g, d) { return "<div><small>" + t + "</small><b>" + propre(g.pseudo) + "</b><span>" + d + "</span></div>"; }

  function suivre() {
    var c = e.n + e.phase + e.m, i, l; montre("pause", !!e.pause); if (demo) { demo = null; film.etat({}); film.dessin.vider(); $("annonce").style.display = "none"; montre("attente", false); }
    if (e.phase === "robots") { if (vue !== c) { vue = c; tours++; fermer(); if (generique !== "vu") { generique = "vu"; Scene.generique({ titre: "Casse-boulons", sous: "Tout le monde vise, puis tout part d'un coup", image: "../commun/photos/casse-boulons.jpg" }); } } choixRobots(); chips(); return; }
    if (e.phase === "tour") {
      if (vue !== c) { vue = c; tours++; premier = false; l = Cartes[e.apres.carte].nom; if (!e.avant) { Scene.rideau(function () { fermer(); film.etat(e); chips(); }, function () { Scene.bande("Combat " + e.m + (e.manches > 1 ? " sur " + e.manches : ""), l); Sons.jouer("depart"); }); return; } fermer(); }
      if (serie !== c + e.tour) { serie = c + e.tour; elan = {}; if (!e.avant) { if (!Scene.occupee()) film.etat(e); } else film.etat(e); chips(); } else if (!Scene.occupee() || film.E) film.etat(e);
      return;
    }
    if (vue === c) return; vue = c; tours++; $("annonce").style.display = "none"; Scene.rideau(function () { fermer(); $("joueurs").style.display = "none"; if (e.phase === "bilan") bilan(); else podium(); });
  }

  /* ---------- La démonstration, pendant l'attente ---------- */
  function lancerDemo() {
    var T = [], k, l = [], coul = ["#c2386a", "#2b6fb3", "#1f8a5b", "#8a4bd0", "#c2571a"], c = []; for (k in Moteur.ROBOTS) T.push(k); T.sort(function () { return Math.random() - .5; }); for (k in Cartes) c.push(k);
    for (k = 0; k < 5; k++) l.push({ id: "d" + k, type: T[k], pseudo: Moteur.ROBOTS[T[k]].nom, coul: coul[k] }); demo = { n: "demo" + Math.random(), m: 1, tour: 1, gens: l, choix: {}, attend: 0, avant: null, apres: Moteur.creer(l, c[Math.floor(Math.random() * c.length)], Math.floor(Math.random() * 1e9)), t0: 0, ms: 0 }; film.etat(demo); serie = vue = "";
  }
  function jouerDemo() {
    var v, i, r, t = +new Date(); if (film.joue()) { demo.attend = t + 1300; return; } if (t < demo.attend) return; v = Moteur.vivants(demo.apres); if (v.length < 2) return lancerDemo();
    for (i = 0; i < v.length; i++) if (!demo.choix[v[i].id]) { demo.choix[v[i].id] = IA.choisir(demo.apres, v[i].id, 0) || { a: 0, x: 0, y: -50, o: 0 }; return; } // un par image, pour ne pas figer la TV
    r = Moteur.resoudre(demo.apres, demo.choix); demo.avant = demo.apres; demo.actions = demo.choix; demo.apres = r.etat; demo.ko = r.ko; demo.tour++; demo.t0 = t; demo.ms = Film.duree(r.pas, r.ko); demo.choix = {}; film.etat(demo);
  }

  function taille() { var l = window.innerWidth, h = window.innerHeight, k = Math.min(1, 1600 / l) * Math.min(window.devicePixelRatio || 1, 1.5); toile.style.width = l + "px"; toile.style.height = h + "px"; toile.width = Math.round(l * k); toile.height = Math.round(h * k); film.cam = null; }
  window.addEventListener("resize", taille);
  var image = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function boucle() {
    var t = +new Date(), dt = Math.min(.1, (t - avant) / 1000), choix, reste, f = {}, i; image(boucle); avant = t; if (demo) jouerDemo();
    choix = !demo && e && e.phase === "tour" && film.E && !film.joue() && tele.maintenant() > e.t0 + e.ms && Moteur.vivants(e.apres).length > 1; if (choix) for (i = 0; i < e.faits.length; i++) f[e.faits[i]] = 1;
    if (demo || e && e.phase === "tour") film.image(dt, { cadre: "tout", coul: coul(), noms: noms(), faits: f, gros: true, etiquettes: !demo, photos: photos(), joie: !demo && !film.joue() && film.E && (i = Moteur.vivants(e.apres)).length === 1 ? i[0].id : "" });
    if (tanks.length && !calme && ++tic % 2) for (i = 0; i < tanks.length; i++) peindreTank(tanks[i], t / 1000 % 1e4); // une image sur deux : les TV sont lentes
    montre("haut", !demo && e && e.phase === "tour" && !!film.E && (!!e.avant || choix)); if (!e || !film.E || demo || e.phase !== "tour") return; reste = choix && !e.pause ? Math.max(0, Math.ceil((e.lim - tele.maintenant()) / 1000)) : -1; if (reste === dernier && $("tour").textContent) return; dernier = reste;
    $("tour").textContent = "Tour " + (e.apres.tour - (film.joue() ? 1 : 0)); $("temps").textContent = reste >= 0 ? reste : film.joue() ? "Feu !" : ""; $("temps").className = reste >= 0 && reste <= 5 ? "vite" : ""; if (reste > 0 && reste <= 5) Sons.decompte(e.n + e.m + e.tour, reste);
  }

  tele = TeleTV.ouvrir({
    jeu: "casse-boulons",
    etat: function (n, phase) { if (phase === "jeu" && n && n.n) { e = n; suivre(); } else { generique = phase === "attente" ? "" : generique; e = null; vue = serie = ""; Scene.arreter(); fermer(); montre("pause", false); montre("attente", true); $("mot").textContent = phase === "jeu" ? "Le combat se prépare…" : "En attente du lancement par l'hôte"; $("joueurs").style.display = "none"; if (!demo) lancerDemo(); } },
    gens: function (l) { var i, s; $("gens").innerHTML = ""; for (i = 0; i < l.length; i++) { fiches[l[i].id] = l[i]; s = document.createElement("span"); s.textContent = l[i].pseudo; $("gens").appendChild(s); } if (e) chips(); },
    lien: function (l) { montre("coupe", l === "coupe"); }
  });
  if (!tele) return;
  $("code").textContent = tele.code; taille(); if (!e && !demo) lancerDemo(); boucle();
})();
