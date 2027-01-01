// L'écran TV de « Pied au plancher » : le plateau en 3D, les joueurs, la dernière carte posée. ES5. L'état vient de l'hôte (hote.js).
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  var fiches = {}, e = null, plateau = null, partie = "", coup = "", fini = "", tele = null, retour = 0, generique = false, demo = 0;
  Scene.teinte = "#ffc72e"; Scene.sons = {}; if (/[?&]essai=1/.test(location.search)) document.documentElement.className += " essai"; // la manette est posée dessus
  function propre(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function montre(id, oui) { $(id).style.display = oui ? "block" : "none"; }
  function gens(id) { var i, l = e && e.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { id: id, pseudo: "?", coul: "#50606e" }; }
  function nom(id) { return gens(id).pseudo; }
  function photo(id) { var p = fiches[id] && fiches[id].photo || ""; return /^data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+$/.test(p) ? p : ""; }
  function visage(id) { var p = photo(id), g = gens(id); return '<span class="tete" style="border-color:' + g.coul + (p ? ";background-image:url(" + p + ')">' : ";background-color:" + g.coul + '">' + propre(g.pseudo.charAt(0).toUpperCase())) + "</span>"; }

  function joueurs() {
    var i, k, g, j, s = "", m; if (!e || !e.j) return; $("fiches").className = "n" + e.ordre.length;
    for (i = 0; i < e.ordre.length; i++) {
      g = gens(e.ordre[i]); j = e.j[g.id]; m = ""; if (j.etat !== "ok") m += icone(j.etat); if (j.limite) m += icone("limite"); for (k = 0; k < j.jokers.length; k++) m += icone(j.jokers[k], "joker");
      s += '<div class="fiche' + (g.id === e.tour && e.phase === "jeu" ? " ici" : "") + '">' + visage(g.id) + "<b>" + propre(g.pseudo) + "</b><u>" + j.km + " km</u><span>" + m + '</span><i style="width:' + 100 * j.km / e.but + "%;background:" + g.coul + '"></i></div>';
    } $("fiches").innerHTML = s;
  }
  function icone(c, classe) { return '<img class="' + (classe || "") + '" src="images/carte-' + c + '.png" alt="">'; }
  function annoncer() {
    var p = phraseCoup(e.ev, nom), z = $("coup"), vise = e.ev.type === "attaque" ? e.ev.sur : e.ev.de; z.innerHTML = dessinCarte(e.ev.carte) + "<div><b>" + propre(p[0]) + "</b><span>" + propre(p[1]) + "</span></div>";
    z.className = e.j[vise].km > .74 * e.but ? "bas" : ""; z.style.display = "none"; z.offsetWidth; z.style.display = "block"; clearTimeout(annoncer.m); annoncer.m = setTimeout(function () { montre("coup", false); }, 2600); Sons.jouer(sonCoup(e.ev));
    plateau.suivre(e.ev.type === "jete" ? "" : vise); clearTimeout(retour); retour = setTimeout(function () { if (plateau) plateau.suivre(""); }, 2700);
  }
  function ouvrir() { if (!plateau) { $("plateau").innerHTML = ""; plateau = Plateau.creer($("plateau"), { zoom: 1.3, bas: .19 }); } }
  function suivre() {
    var neuf; montre("pause", !!e.pause); clearInterval(demo); demo = 0;
    if (partie !== e.n) { partie = e.n; coup = ""; montre("attente", false); montre("podium", false); ouvrir(); plateau.suivre(""); if (!generique && e.coup === 1) Scene.generique({ titre: "Pied au plancher", sous: "Premier pile à " + e.but + " km", image: "../commun/photos/pied-au-plancher.jpg" }); generique = true; }
    neuf = coup && coup !== e.n + e.coup; coup = e.n + e.coup; if (e.phase === "fin" && fini === e.n) return; plateau.etat(e); joueurs(); if (neuf && e.ev) annoncer(); montre("fiches", true);
    $("tour").textContent = e.phase === "jeu" ? "Au tour de " + nom(e.tour) : "Arrivée !"; montre("tour", true);
    if (e.phase === "fin") { fini = e.n; clearTimeout(retour); plateau.suivre(e.gagnant); setTimeout(function () { if (e && e.n === fini && e.phase === "fin") Scene.rideau(podium); }, neuf ? 3400 : 0); }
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
    var c = ["#b3263c", "#2f5bc4", "#8a6700", "#0f7660"], d = { n: "demo", coup: 0, but: 1000, phase: "attente", gens: [], j: {}, tour: "", ev: null }, i; e = null; partie = coup = fini = ""; if (phase === "attente") generique = false; Scene.arreter(); clearTimeout(retour);
    montre("podium", false); montre("pause", false); montre("coup", false); montre("fiches", false); montre("tour", false); montre("temps", false); montre("attente", true); $("mot").textContent = phase === "jeu" ? "Les moteurs chauffent…" : "En attente du lancement par l'hôte"; if (demo) return; ouvrir(); plateau.suivre("");
    for (i = 0; i < 4; i++) { d.gens.push({ id: "d" + i, pseudo: "", coul: c[i] }); d.j["d" + i] = { km: 0, etat: "ok", jokers: [] }; } plateau.etat(d);
    demo = setInterval(function () { var j = d.j["d" + Math.floor(Math.random() * 4)], k; j.km += [50, 75, 100][Math.floor(Math.random() * 3)]; if (j.km > 1000) for (k in d.j) d.j[k].km = 0; plateau.etat(d); }, 1900);
  }

  setInterval(function () { var r = e && e.phase === "jeu" && !e.pause && !e.suspens ? Math.ceil((e.lim - tele.maintenant()) / 1000) : 99, oui = r <= 15 && r >= 0; montre("temps", oui); if (oui) { $("temps").textContent = r; if (r <= 5) Sons.decompte(e.n + e.coup, r); } }, 250);
  window.addEventListener("resize", function () { if (plateau) plateau.taille(); });
  tele = TeleTV.ouvrir({
    jeu: "pied-au-plancher",
    etat: function (n, phase) { if (phase === "jeu" && n && n.n) { e = n; suivre(); } else attente(phase); },
    gens: function (l) { var i, s; $("gens").innerHTML = ""; for (i = 0; i < l.length; i++) { fiches[l[i].id] = l[i]; s = document.createElement("span"); s.textContent = l[i].pseudo; $("gens").appendChild(s); } if (e) joueurs(); },
    lien: function (l) { montre("coupe", l === "coupe"); }
  });
  if (!tele) return;
  $("code").textContent = tele.code; if (!e && !demo) attente("attente");
})();
