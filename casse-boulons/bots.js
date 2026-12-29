// Les bots de « Casse-boulons » dans une partie d'essai (voir commun/essai.js) : ils choisissent un robot puis jouent avec IA.choisir.
Essai.robots(b => e => {
  const types = Object.keys(Moteur.ROBOTS);
  if (e.phase === "robots") return b.une("robot" + e.n, 700, 3500, () => b.L.envoyer("hote", "robot", { type: types[(b.n * 3 + b.hasard(types.length)) % types.length], pret: true }));
  if (e.phase !== "tour" || e.pause) return; const moi = Moteur.trouver(e.apres, b.moi), cle = Hote.serie(e), attente = Math.max(0, e.t0 + e.ms - b.L.maintenant()); if (!moi || Moteur.vivants(e.apres).length < 2) return;
  b.une(cle, attente + 900, attente + 5000, () => b.L.envoyer("hote", "choix", moi.vif ? { cle, ...IA.choisir(e.apres, b.moi, e.force) } : { cle, frappe: b.pris(Moteur.vivants(e.apres)).x + b.hasard(160) - 80 }));
});
