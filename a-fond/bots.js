// Les bots de « À fond sur la pédale » (voir commun/essai.js) : ils jouent le coup conseillé par moteur.js, avec une petite hésitation.
Essai.robots(b => (e, prive) => {
  if (!e.camps || prive?.id !== e.id) return;
  const main = prive.main;
  if (e.phase === "contre" && Moteur.reponse(e, b.moi, main) !== undefined) b.une(["contre", e.id, e.n].join(), 900, 2600, () => b.s.agir("contrer", { n: e.n }));
  if (e.phase === "jeu" && e.tour === b.moi && main.length) b.une(["tour", e.id, e.n].join(), 1500, 3200, () => { const c = Moteur.conseil(b.s.etat, b.moi, b.s.prive.main); return c.jeter !== undefined ? b.s.agir("jeter", { n: e.n, carte: c.jeter }) : b.s.agir("jouer", { n: e.n, ...c }); });
});
