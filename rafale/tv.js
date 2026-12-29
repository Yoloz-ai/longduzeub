// L'écran TV des « Mini-jeux en rafale » : il montre l'état écrit par l'hôte et l'avancée des joueurs en direct.
// ecran.js dessine les mini-jeux ; ../tele/scene.js fait le générique, le rideau et le podium.
(function () {
  "use strict";
  document.body.style.background = document.documentElement.style.background = "#150f06";
  Scene.teinte = "#ffc93c";
  var t = null, vues = "", ouvertPour = "", podium = null;
  function photo(id) { var i; for (i = 0; t && i < t.gens.length; i++) if (t.gens[i].id === id) return t.gens[i].photo; return ""; }
  function carte(e, id) { for (var i = 0, g; i < e.gens.length; i++) if ((g = e.gens[i]).id === id) return { nom: g.pseudo, photo: photo(id), couleur: Infos.TEINTES[g.c % 12] }; return { nom: "?" }; }
  function ranger() { if (podium) { podium.parentNode.removeChild(podium); podium = null; } }
  // Le podium se remplit marche par marche ; les autres places arrivent après le gagnant.
  function monter(e) {
    var l = [], i, c, reste = []; ranger(); for (i = 0; i < e.podium.length; i++) { c = carte(e, e.podium[i]); if (i < 3) l.push(c); else reste.push(i + 1 + ". " + c.nom); }
    podium = document.createElement("div"); podium.className = "re-podium"; podium.innerHTML = "<h1></h1><div></div><p></p>"; podium.childNodes[0].textContent = l[0].nom + " gagne la rafale !"; podium.childNodes[2].textContent = reste.join("   ");
    document.getElementById("tv").appendChild(podium); Scene.podium(podium.childNodes[1], l);
  }
  var ecran = Ecran.creer(document.getElementById("tv"), {
    heure: function () { return t ? t.maintenant() : 0; }, photo: photo,
    pris: function () { Sons.jouer("bon", { volume: .6 }); },
    volet: function (e, x, fn) {
      function changer() { if (e.phase === "fin") monter(e); else ranger(); fn(); }
      if (e.phase === "pari") Scene.bande("Duel final", "Un seul gagnant", changer); else if (e.phase === "bilan" && e.duel || e.phase === "debut") { Scene.arreter(); changer(); } else Scene.rideau(changer);
    },
    phase: function (e, x) {
      if (e.phase === "fin") { if (!podium) monter(e); Sons.jouer("suspense"); setTimeout(function () { Sons.fin(e.id); }, 2300); return; }
      ranger(); Sons.jouer(e.phase === "bilan" ? "revele" : e.phase !== "jeu" ? "" : x < -3000 ? "nouvelle" : x < 0 ? "compte" : "depart");
      if (e.phase !== "debut" || ouvertPour === e.id) return; ouvertPour = e.id;
      var l = [], i, reste = e.suite - t.maintenant(); for (i = 0; i < e.gens.length; i++) l.push(carte(e, e.gens[i].id));
      if (reste > 5000) Scene.generique({ titre: "Mini-jeux en rafale", sous: e.vies > 1 ? e.vies + " vies chacun, le dernier de chaque manche en perd une" : "Une seule vie chacun, le dernier de chaque manche sort", image: "../commun/photos/rafale.jpg" }, function () { Scene.joueurs(l); });
      else if (reste > 1500) Scene.bande("C'est reparti !", l.length + " joueurs");
    }
  });
  function gens() { var l = [], i; for (i = 0; i < t.gens.length; i++) l.push({ id: t.gens[i].id, pseudo: t.gens[i].pseudo, photo: (t.gens[i].photo || "").length }); return l; }
  // Le premier appel peut arriver avant que TeleTV.ouvrir ait rendu la main : on attend le tour suivant.
  function salle() { setTimeout(function () { if (t && !(t.etat && t.etat.gens)) { ranger(); Scene.arreter(); ecran.salle(gens(), t.code); } }, 0); }
  t = TeleTV.ouvrir({ jeu: "rafale",
    etat: function (e) { ecran.etat(e); if (!e || !e.gens) salle(); },
    gens: function () { var v = JSON.stringify(gens()); if (v !== vues) { vues = v; ecran.photos(); } salle(); },
    message: function (m) { if (m.type === "p") ecran.direct(m.de, m.data); else if (m.type === "pari" && m.data) ecran.pari(m.de, m.data.sur); }
  });
  if (t) salle();
})();
