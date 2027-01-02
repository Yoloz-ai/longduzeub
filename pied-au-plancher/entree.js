// L'entrée en scène d'une carte, sur la TV et sur le téléphone : elle claque au milieu de l'écran, son objet en jaillit, puis file vers la voiture visée. Là seulement, le plateau change. ES5, style : entree.css.
//   var s = Entree(boite)   s.jouer({ ev, phrase: [titre, détail], coul, tete: f(id) -> html, court, cible: f() -> [x, y], son: f(nom), apres })   s.passer()   s.arreter()
var Entree = function (z) {
  "use strict";
  // Comment chaque objet bouge, et le bruit qu'il fait en arrivant.
  var JEU = { km: ["roule", "elan"], accident: ["secoue", "choc"], panne: ["cale", "enraye"], crevaison: ["cale", "pneus"], limite: ["tombe", "impact"], stop: ["tombe", "klaxon"], reparation: ["saute", "ressort"], essence: ["saute", "ressort"], roue: ["tourne", "roule"], libre: ["tombe", "bon"], vert: ["saute", "depart"], as: ["bat", "bonus"], citerne: ["roule", "klaxon"], blinde: ["tourne", "impact"], sirene: ["bat", "sirene"] };
  var ARRIVEE = { limite: "impact", stop: "impact", crevaison: "pneus", accident: "verre", panne: "enraye", citerne: "elan", roue: "bon", reparation: "bon", essence: "bon" };
  var minuteries = [], fin = null, a, carte, titre;
  function propre(t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function plusTard(f, ms) { minuteries.push(setTimeout(f, ms)); }
  function arreter() { while (minuteries.length) clearTimeout(minuteries.pop()); fin = null; z.style.display = "none"; }
  z.innerHTML = '<div id="bande"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div id="carte"></div><img id="acteur" alt=""><div id="titre-carte"></div>'; carte = z.childNodes[1]; a = z.childNodes[2]; titre = z.childNodes[3];
  function jouer(o) {
    var ev = o.ev, c = ev.carte, m = JEU[c] || JEU.km, court = ev.type === "km" || o.court, garde = court ? 1250 : 2300; arreter();
    z.className = ""; a.style.cssText = ""; carte.innerHTML = dessinCarte(c); a.src = ev.type === "km" ? "images/objet-c" + o.coul.slice(1) + ".png" : "images/objet-" + c + ".png";
    titre.innerHTML = "<b>" + propre(o.phrase[0]) + "</b><span>" + o.tete(ev.de) + propre(o.phrase[1]) + (ev.type === "attaque" ? o.tete(ev.sur) : "") + "</span>";
    z.offsetWidth; z.className = "t-" + (ev.type === "contre" ? "joker" : Cartes[c].type) + (court ? " court" : ""); z.style.display = "block"; a.className = m[0]; o.son(ev.type === "contre" ? "revele" : "carte");
    plusTard(function () { o.son(m[1]); }, court ? 250 : 620);
    plusTard(function () { // l'objet part vers sa cible
      var p = o.cible(), q; z.className += " part"; if (!p) return;
      q = "translate(" + (p[0] - z.offsetLeft - a.offsetLeft - a.offsetWidth / 2).toFixed(0) + "px," + (p[1] - z.offsetTop - a.offsetTop - a.offsetHeight / 2).toFixed(0) + "px) scale(.16)"; a.className = "vole"; a.offsetWidth; a.style.webkitTransform = a.style.transform = q;
    }, garde);
    fin = function () { arreter(); if (ARRIVEE[c]) o.son(ARRIVEE[c]); o.apres(); }; plusTard(fin, garde + 520);
  }
  return { jouer: jouer, arreter: arreter, passer: function () { if (fin) fin(); } };
};
