// L'écran TV de « À fond sur la pédale » : une route par voiture, et les coups qui tombent en grand. ES5, pour les vieilles TV.
// Il ne reçoit que l'état public : jamais les mains des joueurs.
(function () {
  "use strict";
  var t = null, coupe = false, vu = "", pose = "", dernier = null, salle = false, lignes = [], popT = 0, finT = 0, CONTRE = 4500;
  var VOITURES = ["ff4d5e", "3d8bff", "ffc92e", "3ddc6a", "a45cff", "ff8a2a"]; // le même ordre que dans jeu.js
  var NOMS = { k25: "25 km", k50: "50 km", k75: "75 km", k100: "100 km", k200: "200 km", accident: "Accident", panne: "Panne sèche", crevaison: "Crevaison", limite: "Limite à 50", feu: "Feu rouge", reparation: "Réparation", essence: "Essence", roue: "Roue de secours", finlimite: "Fin de limite", vert: "Feu vert", as: "As du volant", citerne: "Camion-citerne", increvable: "Increvable", prioritaire: "Prioritaire" };
  var BRUIT = { accident: "choc", panne: "enraye", crevaison: "pneus", feu: "klaxon", limite: "sirene" };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function trouver(l, id) { for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function nom(id) { var f = trouver(t.gens || [], id) || trouver(t.etat && t.etat.gens || [], id); return f ? f.pseudo : "?"; }
  function photo(id) { var f = trouver(t.gens || [], id); return f && /^data:image\/|^https:\/\//.test(f.photo || "") ? f.photo : ""; }
  function couleur(id) { var e = t.etat, i; if (e && e.camps) for (i = 0; i < e.camps.length; i++) if (e.camps[i].membres.indexOf(id) >= 0) return "#" + VOITURES[i]; i = 0; while (i < (t.gens || []).length && t.gens[i].id !== id) i++; return "#" + VOITURES[i % 6]; }
  function rond(id) { var f = photo(id); return f ? '<span class="rond" style="background-image:url(&quot;' + esc(f) + '&quot;)"></span>' : '<span class="rond" style="background-color:' + couleur(id) + '">' + esc(nom(id).charAt(0).toUpperCase()) + "</span>"; }
  function noms(c) { var l = [], i; for (i = 0; i < c.membres.length; i++) l.push(nom(c.membres[i])); return l.join(" et "); }
  function dessin(x) { return '<img src="images/' + x + '.png" alt="">'; }
  function texte(x, h) { if (x.innerHTML !== h) x.innerHTML = h; }

  function attente() {
    var s = "", i, l = t.gens || []; for (i = 0; i < l.length; i++) s += '<span class="tete">' + rond(l[i].id) + '<span class="nom">' + esc(l[i].pseudo) + "</span></span>";
    return '<div class="milieu attente"><img class="logo" src="../commun/objets/a-fond.png" alt=""><p>Sur ton téléphone, ouvre À fond sur la pédale et entre ce code</p><span class="code">' + esc(t.code) + '</span><div class="gens">' + s + "</div></div>";
  }
  // Les routes sont posées une fois ; ensuite les voitures glissent.
  function dresser(e) {
    var s = "", i, j, c, h = Math.min(10.5, 38.4 / e.camps.length), x; lignes = [];
    for (i = 0; i < e.camps.length; i++) {
      c = e.camps[i]; x = ""; for (j = 0; j < c.membres.length; j++) x += rond(c.membres[j]);
      s += '<div class="ligne" style="height:' + (h - .7) + 'rem;margin-bottom:.7rem"><div class="plaque"><u style="background:#' + VOITURES[i] + '"></u><span class="ronds">' + x + '</span><b>' + esc(noms(c)) + '</b><strong></strong><span class="etats"></span></div><div class="route"><i></i><em></em><img src="../course/images/auto-' + VOITURES[i] + '.png" alt=""></div></div>';
    }
    $("scene").innerHTML = '<div class="lignes' + (e.camps.length > 4 ? " serre" : "") + (e.equipes ? " duos" : "") + '">' + s + "</div>"; x = $("scene").firstChild.children;
    for (i = 0; i < x.length; i++) lignes.push({ e: x[i], km: x[i].querySelector("strong"), etats: x[i].querySelector(".etats"), auto: x[i].querySelector(".route img"), vu: 0 });
  }
  function poser(e) {
    var i, j, c, l, s, k; for (i = 0; i < e.camps.length; i++) {
      c = e.camps[i]; l = lignes[i]; k = c.membres.indexOf(e.tour) >= 0 && e.phase !== "fin";
      l.e.className = "ligne" + (k ? " joue" : "") + (e.contre && e.contre.camp === i ? " vise" : "") + (c.arret ? " arretee" : "") + (e.phase === "fin" && e.gagnant === i ? " gagne" : "");
      l.auto.style.left = 1 + 81 * c.km / e.but + "%"; if (l.vu !== c.km || !l.km.innerHTML) { l.km.innerHTML = c.km; l.vu = c.km; }
      s = ""; if (c.arret) s += '<span class="mal">' + dessin(c.arret) + "</span>"; if (c.limite) s += '<span class="mal">' + dessin("limite") + "</span>"; for (j = 0; j < c.bottes.length; j++) s += '<span class="or">' + dessin(c.bottes[j]) + "</span>"; texte(l.etats, s);
    }
  }
  function phrase(e) {
    var d = e.dernier, q; if (!d) return e.rapide ? "C'est parti ! Le premier à faire pile " + e.but + " km gagne." : "Il faut un feu vert pour démarrer.";
    q = "<b>" + esc(nom(d.de)) + "</b> "; if (d.quoi === "borne") return q + "avance de " + NOMS[d.carte]; if (d.quoi === "parade") return q + "joue " + NOMS[d.carte]; if (d.quoi === "botte") return q + "pose une botte et rejoue"; if (d.quoi === "jette") return q + "jette " + NOMS[d.carte];
    if (d.quoi === "fourre") return q + "avait " + NOMS[d.carte] + " en main"; return q + "attaque <b>" + esc(noms(e.camps[d.vers])) + "</b>";
  }
  function pop(classe, img, grand, petit, duree, jauge) {
    fermer(); var p = document.createElement("div"); p.id = "pop"; p.className = classe; p.innerHTML = dessin(img) + "<b>" + grand + "</b><span>" + petit + "</span>" + (jauge ? '<div class="jauge"><i></i></div>' : ""); $("tv").appendChild(p); popT = setTimeout(fermer, duree);
  }
  function fermer() { clearTimeout(popT); var p = $("pop"); if (p) p.parentNode.removeChild(p); }
  function raconter(e) {
    var d = e.dernier; if (!d || d.n !== e.n) { if (!e.contre) fermer(); return; }
    if (d.quoi === "attaque") { Sons.jouer(BRUIT[d.carte]); return pop("mal", d.carte, NOMS[d.carte], esc(noms(e.camps[d.vers])) + (e.contre ? " va répliquer ?" : " est touché"), e.contre ? 20000 : 2200, !!e.contre); }
    if (d.quoi === "fourre") { Sons.jouer("revele"); Sons.jouer("applaudir", { volume: .6, dans: .3 }); return pop("or", d.carte, "Coup fourré !", esc(nom(d.de)) + " avait " + NOMS[d.carte], 3200); }
    fermer(); if (d.quoi === "botte") { Sons.jouer("bonus"); return pop("or", d.carte, NOMS[d.carte], "Une botte pour " + esc(nom(d.de)), 2000); }
    Sons.jouer(d.quoi === "borne" ? "elan" : d.quoi === "jette" ? "glisse" : d.carte === "vert" ? "depart" : "recharge");
  }

  /* ---------- Le déroulé de jeu télé (voir ../tele/scene.js) ---------- */
  Scene.teinte = "#a9dcff"; Scene.sons = { generique: "depart", joueur: "pop", bande: "glisse", podium: "suspense" };
  function presenter(e) {
    var l = [], i, c; for (i = 0; i < e.camps.length; i++) { c = e.camps[i]; l.push({ nom: noms(c), photo: photo(c.membres[0]), couleur: "#" + VOITURES[i] }); }
    Scene.generique({ titre: "À fond sur la pédale", sous: e.but + " km, pile", image: "../commun/photos/a-fond.jpg" }, function () { Scene.joueurs(l); });
  }
  function rang(e) { var l = [], i; for (i = 0; i < e.camps.length; i++) l.push(i); return l.sort(function (a, b) { return (b === e.gagnant ? 1 : 0) - (a === e.gagnant ? 1 : 0) || e.camps[b].km - e.camps[a].km; }); }
  function arrivee(e) {
    var r = [], l = rang(e).slice(0, 3), i, c; for (i = 0; i < l.length; i++) { c = e.camps[l[i]]; r.push({ nom: noms(c), photo: photo(c.membres[0]), couleur: "#" + VOITURES[l[i]], points: c.km }); }
    Sons.fin(e.id); document.body.className = "fin"; Scene.podium($("scene"), r); finT = setTimeout(function () { pose = ""; vu = ""; document.body.className = "fin"; battre(); }, 10000);
  }
  function battre() {
    if (!t) return; var e = t.etat, cle, j, k;
    if (t.phase !== "jeu" || !e || !e.camps) { salle = true; cle = "attente" + JSON.stringify(t.gens); if (cle !== vu) { vu = cle; pose = ""; dernier = null; clearTimeout(finT); fermer(); Scene.arreter(); document.body.className = "debut"; $("titre").innerHTML = $("but").innerHTML = $("pioche").innerHTML = $("bas").innerHTML = ""; $("scene").innerHTML = attente(); } return; }
    cle = e.id + "." + e.n + e.phase + JSON.stringify(t.gens);
    if (cle !== vu) {
      vu = cle; k = e.id + JSON.stringify(t.gens); if (k !== pose) { pose = k; if (e.phase !== "fin") { document.body.className = ""; clearTimeout(finT); } dresser(e); if (salle) { salle = false; presenter(e); } }
      poser(e); if (dernier !== null && dernier !== e.id + e.n) { if (e.phase === "fin") { fermer(); Sons.jouer("elan"); clearTimeout(finT); finT = setTimeout(function () { arrivee(t.etat); }, 1500); } else raconter(e); } dernier = e.id + e.n;
      texte($("but"), e.but + " km"); texte($("pioche"), e.phase === "fin" ? "" : e.pioche + (e.pioche > 1 ? " cartes" : " carte"));
      texte($("titre"), e.phase === "fin" ? esc(noms(e.camps[e.gagnant])) + (e.camps[e.gagnant].membres.length > 1 ? " gagnent" : " gagne") : "Au tour de " + esc(nom(e.tour)));
    }
    texte($("bas"), coupe ? "Plus de réseau. La TV réessaie…" : e.phase === "fin" ? "" : phrase(e));
    j = document.querySelector("#pop .jauge i"); if (j && e.contre) j.style.width = Math.max(0, Math.min(100, 100 * (e.contre.finA - t.maintenant()) / CONTRE)) + "%";
  }
  t = TeleTV.ouvrir({ jeu: "a-fond", etat: function () { setTimeout(battre, 0); }, gens: function () { setTimeout(battre, 0); }, message: function () {}, lien: function (l) { coupe = l === "coupe"; } });
  if (!t) return; battre(); setInterval(battre, 100);
})();
