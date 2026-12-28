// L'écran TV des « Mini-jeux en rafale » : il montre l'état écrit par l'hôte et l'avancée des joueurs en direct.
// ecran.js dessine les mini-jeux ; plateau.js fait le générique, les volets et le podium.
(function () {
  "use strict";
  document.body.style.background = document.documentElement.style.background = "#150f06";
  var t = null, vues = "", ouvertPour = "", plateau = Plateau.creer({ teinte: "#ffc93c", fond: "#150f06" });
  function photo(id) { var i; for (i = 0; t && i < t.gens.length; i++) if (t.gens[i].id === id) return t.gens[i].photo; return ""; }
  function carte(e, id, detail) { for (var i = 0, g; i < e.gens.length; i++) if ((g = e.gens[i]).id === id) return { nom: g.pseudo, photo: photo(id), teinte: Infos.TEINTES[g.c % 12], detail: detail }; return { nom: "?", teinte: "#fff" }; }
  function podium(e) {
    var l = [], i, id; for (i = 0; i < e.podium.length; i++) { id = e.podium[i]; l.push(carte(e, id, e.paris && e.paris[id] === e.podium[0] ? "Avait vu juste" : "")); }
    plateau.podium({ titre: l[0].nom + " gagne la rafale !", gens: l });
  }
  var ecran = Ecran.creer(document.getElementById("tv"), {
    heure: function () { return t ? t.maintenant() : 0; }, photo: photo,
    pris: function () { Sons.jouer("bon", { volume: .6 }); },
    volet: function (e, x, fn) {
      var duel = e.phase === "pari", mort = e.phase === "fin";
      plateau.volet({ titre: duel ? "Duel" : "", petit: duel ? "Un seul gagnant" : "", teinte: e.inverse && e.phase === "bilan" ? "#ff3d55" : null, milieu: function () { if (mort) podium(e); else plateau.fermer(); fn(); } });
    },
    phase: function (e, x) {
      if (e.phase === "fin") { Sons.jouer("suspense"); setTimeout(function () { Sons.fin(e.id); }, 2300); if (!plateau.occupe()) podium(e); } else Sons.jouer(e.phase === "bilan" ? "revele" : e.phase === "debut" ? "nouvelle" : e.phase !== "jeu" ? "" : x < -3000 ? "nouvelle" : x < 0 ? "compte" : "depart");
      if (e.phase !== "fin" && e.phase !== "debut") plateau.fermer();
      if (e.phase === "debut" && ouvertPour !== e.id) {
        ouvertPour = e.id; var l = [], i, reste = e.suite - t.maintenant(); for (i = 0; i < e.gens.length; i++) l.push(carte(e, e.gens[i].id, e.vies > 1 ? e.vies + " vies" : "Une seule vie"));
        if (reste > 1500) plateau.presenter({ petit: "Ce soir, en direct", titre: "Mini-jeux en rafale", gens: l, duree: reste, reste: true });
      }
    }
  });
  function gens() { var l = [], i; for (i = 0; i < t.gens.length; i++) l.push({ id: t.gens[i].id, pseudo: t.gens[i].pseudo, photo: (t.gens[i].photo || "").length }); return l; }
  // Le premier appel peut arriver avant que TeleTV.ouvrir ait rendu la main : on attend le tour suivant.
  function salle() { setTimeout(function () { if (t && !(t.etat && t.etat.gens)) { plateau.fermer(); ecran.salle(gens(), t.code); } }, 0); }
  t = TeleTV.ouvrir({ jeu: "rafale",
    etat: function (e) { ecran.etat(e); if (!e || !e.gens) salle(); },
    gens: function () { var v = JSON.stringify(gens()); if (v !== vues) { vues = v; ecran.photos(); } salle(); },
    message: function (m) { if (m.type === "p") ecran.direct(m.de, m.data); else if (m.type === "pari" && m.data) ecran.pari(m.de, m.data.sur); }
  });
  if (t) salle();
})();
