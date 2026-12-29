// Les bots du « Menteur » (voir commun/essai.js) : ils écrivent leur histoire, puisqu'ils ne parlent pas.
Essai.robots(b => (e, prive) => {
  const pris = l => l[Math.floor(Math.random() * l.length)], trois = e.mode === "trois";
  if (e.phase === "choix" && e.menteur === b.moi && prive?.id === e.id && prive.tour === e.tour)
    b.une(["choix", e.id, e.tour].join(), 2000, 4500, () => {
      const idees = Object.values(QUESTIONS).flat().map(q => Moteur.couper(q).idee).filter(t => t && t.length <= Moteur.PHRASE), phrases = []; while (phrases.length < 3) { const t = pris(idees); if (!phrases.includes(t)) phrases.push(t); }
      return b.s.agir("pret", trois ? { tour: e.tour, bluff: Moteur.hasard(3), phrases } : { tour: e.tour, bluff: Math.random() < .5, reponse: prive.idee || pris(idees) });
    });
  if (e.phase === "recit" && e.menteur !== b.moi && !e.faits.includes(b.moi))
    b.une(["vote", e.id, e.tour].join(), 4000, 11000, () => b.s.agir("vote", { tour: e.tour, bluff: trois ? Moteur.hasard(3) : Math.random() < .5, sur: Math.random() < .2 }));
});
