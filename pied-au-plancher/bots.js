// Les bots de « Pied au plancher » dans une partie d'essai (voir commun/essai.js) : ils jouent avec Moteur.choisir.
Essai.robots(b => (e, prive) => {
  if (e.phase !== "jeu" || e.pause || prive?.n !== e.n || prive.coup > e.coup) return;
  if (e.suspens) { if (prive.contre && e.ev.sur === b.moi) b.une("c" + e.n + e.coup, 3200, 5200, () => b.L.envoyer("hote", "contre", { coup: e.coup, oui: true })); return; }
  if (e.tour !== b.moi || prive.main.length <= Moteur.MAIN) return;
  b.une("t" + e.n + e.coup, 3400, 5200, () => b.L.envoyer("hote", "jouer", { coup: e.coup, ...Moteur.choisir(e, b.moi, prive.main) }));
});
