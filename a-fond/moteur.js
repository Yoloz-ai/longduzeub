// Les règles de « À fond sur la pédale », sans affichage : une course aux kilomètres avec des cartes.
// etat : public. arbitre : secret de l'hôte (la pioche, la défausse et toutes les mains), gardé dans un canal sans membre. Chacun reçoit sa main dans ses données privées.
// Une carte est un numéro ; TYPES[numéro] dit ce que c'est. Un « camp » est un joueur seul, ou une équipe de deux qui partage la même voiture.
// camp.arret : null quand on roule, sinon ce qui bloque.
// Deux façons de jouer. Classique : il faut un feu vert pour démarrer, et encore un après chaque réparation (arret vaut alors « feu »).
// Rapide (e.rapide, au départ) : on roule dès le début, et une réparation suffit pour repartir. Dès 4 voitures, le paquet est plus gros (« grand ») : sans lui, une partie à 4 demandait près de 300 tours.
// Après une attaque, la phase « contre » dure CONTRE ms : celui qui a la bonne botte en main peut répondre par un coup fourré. Elle a lieu même si personne ne l'a, pour ne rien trahir.
const Moteur = (() => {
  const MAIN = 6, CONTRE = 4500, MAX200 = 2, MELANGES = 3;
  // famille, nom, nombres dans le paquet (classique, rapide, grand classique, grand rapide), puis selon la carte : km, attaque soignée (soigne), attaques bloquées pour toujours (bloque)
  const CARTES = {
    k25: { famille: "borne", nom: "25 km", nb: [10, 10, 16, 16], km: 25 }, k50: { famille: "borne", nom: "50 km", nb: [10, 10, 18, 18], km: 50 }, k75: { famille: "borne", nom: "75 km", nb: [10, 10, 18, 18], km: 75 }, k100: { famille: "borne", nom: "100 km", nb: [12, 12, 20, 20], km: 100 }, k200: { famille: "borne", nom: "200 km", nb: [4, 4, 6, 6], km: 200 },
    accident: { famille: "attaque", nom: "Accident", nb: [3, 3, 3, 3] }, panne: { famille: "attaque", nom: "Panne sèche", nb: [3, 3, 3, 3] }, crevaison: { famille: "attaque", nom: "Crevaison", nb: [3, 3, 3, 3] }, limite: { famille: "attaque", nom: "Limite à 50", nb: [4, 4, 4, 4] }, feu: { famille: "attaque", nom: "Feu rouge", nb: [5, 5, 5, 5] },
    reparation: { famille: "parade", nom: "Réparation", nb: [6, 6, 7, 7], soigne: "accident" }, essence: { famille: "parade", nom: "Essence", nb: [6, 6, 7, 7], soigne: "panne" }, roue: { famille: "parade", nom: "Roue de secours", nb: [6, 6, 7, 7], soigne: "crevaison" }, finlimite: { famille: "parade", nom: "Fin de limite", nb: [6, 6, 6, 6], soigne: "limite" }, vert: { famille: "parade", nom: "Feu vert", nb: [14, 8, 24, 10], soigne: "feu" },
    as: { famille: "botte", nom: "As du volant", nb: [1, 1, 1, 1], bloque: ["accident"] }, citerne: { famille: "botte", nom: "Camion-citerne", nb: [1, 1, 1, 1], bloque: ["panne"] }, increvable: { famille: "botte", nom: "Increvable", nb: [1, 1, 1, 1], bloque: ["crevaison"] }, prioritaire: { famille: "botte", nom: "Prioritaire", nb: [1, 1, 1, 1], bloque: ["feu", "limite"] },
  };
  const TYPES = Object.entries(CARTES).flatMap(([t, c]) => Array(Math.max(...c.nb)).fill(t)), RANG = Object.keys(CARTES);
  const BOTTE = {}; for (const [t, c] of Object.entries(CARTES)) for (const a of c.bloque ?? []) BOTTE[a] = t; // l'attaque -> la botte qui la bloque
  const type = c => TYPES[c], carte = c => CARTES[TYPES[c]], ranger = l => [...l].sort((a, b) => RANG.indexOf(type(a)) - RANG.indexOf(type(b)) || a - b);
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }

  function paquet(rapide, grand) { const n = (grand ? 2 : 0) + (rapide ? 1 : 0), vus = {}; return TYPES.map((_, i) => i).filter(i => (vus[TYPES[i]] = (vus[TYPES[i]] ?? 0) + 1) <= CARTES[TYPES[i]].nb[n]); }

  // camps : la liste des équipes, [[id, id], …]. Sans elle, chacun joue pour soi, dans un ordre tiré au sort.
  function creer({ gens, but = 1000, duree = 0, rapide = true, camps, maintenant = 0 }) {
    const id = Date.now().toString(36) + hasard(1e6).toString(36), groupes = melanger(camps ?? gens.map(j => [j.id])), ordre = [];
    for (let k = 0; k < Math.max(...groupes.map(g => g.length)); k++) for (const g of groupes) if (g[k]) ordre.push(g[k]); // une équipe après l'autre
    const pioche = melanger(paquet(rapide, groupes.length > 3)), mains = {}; for (const j of ordre) mains[j] = ranger(pioche.splice(0, MAIN));
    const arbitre = { id, pioche, defausse: [], mains, melanges: 0 };
    const etat = { id, but, duree, rapide: !!rapide, equipes: !!camps, gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), ordre, n: 0, tour: ordre[0], phase: "jeu", dessus: null,
      camps: groupes.map(membres => ({ membres, km: 0, arret: rapide ? null : "feu", limite: false, bottes: [], deux: 0 })), dernier: null, comptes: Object.fromEntries(ordre.map(j => [j, { attaques: 0, fourres: 0, subis: 0, jetees: 0, km: 0 }])) };
    piocher(etat, arbitre, etat.tour); compter(etat, arbitre); if (duree) etat.finA = maintenant + duree * 1000;
    return { etat, arbitre };
  }
  const campDe = (e, id) => e.camps.findIndex(c => c.membres.includes(id));
  function compter(e, a) { e.pioche = a.pioche.length; e.mains = Object.fromEntries(Object.entries(a.mains).map(([j, l]) => [j, l.length])); }
  // Quand la pioche est vide, la défausse revient, MELANGES fois au plus : la partie finit toujours.
  function piocher(e, a, id) {
    if (!a.pioche.length && a.defausse.length && a.melanges < MELANGES) { a.pioche = melanger(a.defausse); a.defausse = []; a.melanges++; e.dessus = null; }
    if (a.pioche.length) a.mains[id] = ranger([...a.mains[id], a.pioche.pop()]);
  }

  /* ---------- Ce qu'on a le droit de jouer ---------- */
  const protege = (c, attaque) => c.bottes.includes(BOTTE[attaque]);
  // Peut-on attaquer ce camp avec cette carte ?
  function attaquable(c, t) { return !protege(c, t) && (t === "limite" ? !c.limite : !c.arret); }
  const cibles = (e, moi, t) => e.camps.map((_, i) => i).filter(i => i !== campDe(e, moi) && e.camps[i].km < e.but && attaquable(e.camps[i], t));
  // Ce qui empêche de jouer cette carte, en clair. null : elle se joue.
  function refus(e, moi, t) {
    const c = e.camps[campDe(e, moi)], x = CARTES[t], reste = e.but - c.km;
    if (x.famille === "botte") return null;
    if (x.famille === "borne") {
      if (c.arret) return c.arret === "feu" ? "Il te faut un feu vert pour rouler." : `D'abord, ${REMEDE[c.arret]}.`;
      if (c.limite && x.km > 50) return "Limite à 50 : pas plus de 50 km à la fois.";
      if (x.km > reste) return `Trop loin : il reste ${reste} km, et il faut tomber pile.`;
      if (x.km === 200 && c.deux >= MAX200) return "Deux cartes 200 km au maximum par partie.";
      return null;
    }
    if (x.famille === "parade") {
      if (t === "finlimite") return c.limite ? null : "Tu n'as pas de limite de vitesse.";
      if (c.arret === x.soigne) return null;
      return { reparation: "Tu n'as pas eu d'accident.", essence: "Ton réservoir est plein.", roue: "Tes pneus vont bien.", vert: c.arret ? `D'abord, ${REMEDE[c.arret]}.` : "Tu roules déjà." }[t];
    }
    return cibles(e, moi, t).length ? null : t === "limite" ? "Personne à limiter pour l'instant." : "Personne à arrêter : il faut viser quelqu'un qui roule.";
  }
  const REMEDE = { accident: "une réparation", panne: "de l'essence", crevaison: "une roue de secours", feu: "un feu vert" };

  /* ---------- Jouer ---------- */
  const monTour = (e, de, n) => e.phase === "jeu" && e.tour === de && e.n === n;
  const jeter = (e, a, c) => { a.defausse.push(c); e.dessus = type(c); };
  const sortir = (a, de, c) => { a.mains[de] = a.mains[de].filter(x => x !== c); };
  function soigner(e, c, attaque) { if (attaque === "limite") c.limite = false; else if (c.arret === attaque) c.arret = e.rapide || attaque === "feu" || c.bottes.includes("prioritaire") ? null : "feu"; }
  function poserBotte(e, c, t) { c.bottes = [...c.bottes, t]; for (const a of CARTES[t].bloque) soigner(e, c, a); }
  // ctx : { presents, maintenant, contre }. contre : durée de la réplique, plus longue quand le réseau est lent. presents : les joueurs encore là (par défaut, tous).
  function jouer(e, a, de, { n, carte: k, vers } = {}, ctx = {}) {
    if (!monTour(e, de, n) || !a.mains[de]?.includes(k)) return false;
    const t = type(k), x = CARTES[t], i = campDe(e, de), c = e.camps[i]; if (refus(e, de, t)) return false;
    if (x.famille === "attaque" && !cibles(e, de, t).includes(vers)) return false;
    sortir(a, de, k); e.dernier = { n: e.n + 1, de, quoi: x.famille, carte: t };
    if (x.famille === "borne") {
      c.km += x.km; if (x.km === 200) c.deux++; e.comptes[de].km += x.km;
      if (c.km === e.but) { e.n++; compter(e, a); return finir(e, i); }
    } else if (x.famille === "parade") { soigner(e, c, x.soigne); jeter(e, a, k); }
    else if (x.famille === "botte") { poserBotte(e, c, t); return rejouer(e, a, de, ctx); } // une botte fait rejouer
    else {
      const v = e.camps[vers]; if (t === "limite") v.limite = true; else v.arret = t;
      jeter(e, a, k); e.dernier.vers = vers; e.comptes[de].attaques++; for (const m of v.membres) e.comptes[m].subis++;
      // Si la botte est déjà posée quelque part, aucun coup fourré n'est possible : on n'attend pas.
      if (!e.camps.some(y => y.bottes.includes(BOTTE[t]))) { e.phase = "contre"; e.contre = { camp: vers, attaque: t, de, finA: (ctx.maintenant ?? 0) + (ctx.contre ?? CONTRE) }; delete e.finA; e.n++; compter(e, a); return true; }
    }
    return suivant(e, a, ctx);
  }
  // Une botte ne se jette jamais : la poser vaut toujours mieux.
  function defausser(e, a, de, { n, carte: k } = {}, ctx = {}) {
    if (!monTour(e, de, n) || !a.mains[de]?.includes(k) || carte(k).famille === "botte") return false;
    sortir(a, de, k); jeter(e, a, k); e.comptes[de].jetees++; e.dernier = { n: e.n + 1, de, quoi: "jette", carte: type(k) }; return suivant(e, a, ctx);
  }
  // La carte à jouer pour répondre, ou undefined.
  const reponse = (e, id, main) => e.phase === "contre" && campDe(e, id) === e.contre.camp ? main?.find(k => type(k) === BOTTE[e.contre.attaque]) : undefined;
  function contrer(e, a, de, { n } = {}, ctx = {}) {
    const k = e.n === n ? reponse(e, de, a.mains[de]) : undefined; if (k === undefined) return false;
    const c = e.camps[e.contre.camp], attaque = e.contre.attaque, t = type(k); sortir(a, de, k);
    if (attaque === "limite") c.limite = false; else c.arret = null; // comme si l'attaque n'avait jamais eu lieu
    poserBotte(e, c, t); e.comptes[de].fourres++; e.dernier = { n: e.n + 1, de, quoi: "fourre", carte: t, attaque, vers: campDe(e, e.contre.de) }; delete e.contre; e.phase = "jeu";
    piocher(e, a, de); return rejouer(e, a, de, ctx); // la carte remplacée, puis son tour
  }
  function laisserPasser(e, a, { n } = {}, ctx = {}) { if (e.phase !== "contre" || e.n !== n) return false; const de = e.contre.de; delete e.contre; e.phase = "jeu"; e.tour = de; return suivant(e, a, ctx, false); }

  /* ---------- Le tour ---------- */
  function ouvrir(e, a, id, { maintenant = 0 } = {}, compte = true) { e.tour = id; piocher(e, a, id); if (compte || e.dernier) e.n++; if (e.duree) e.finA = maintenant + e.duree * 1000; else delete e.finA; compter(e, a); return true; }
  const rejouer = (e, a, de, ctx) => ouvrir(e, a, de, ctx);
  // Aussi pour passer le tour de quelqu'un qui n'est plus là. Sans carte en main ni pioche, on est sauté ; quand plus personne n'a de carte, le plus loin gagne.
  function suivant(e, a, ctx = {}) {
    const la = id => !ctx.presents || ctx.presents.includes(id), vivants = e.camps.map((c, i) => i).filter(i => e.camps[i].membres.some(la));
    if (vivants.length < 2 && e.camps.length > 1) { e.n++; compter(e, a); return finir(e, vivants[0] ?? plusLoin(e)); }
    const p = e.ordre.indexOf(e.tour), peut = id => la(id) && (a.mains[id].length || a.pioche.length || a.defausse.length && a.melanges < MELANGES);
    for (let k = 1; k <= e.ordre.length; k++) { const id = e.ordre[(p + k) % e.ordre.length]; if (peut(id)) return ouvrir(e, a, id, ctx); }
    e.n++; compter(e, a); return finir(e, plusLoin(e));
  }
  const plusLoin = e => e.camps.reduce((m, c, i) => c.km > e.camps[m].km ? i : m, 0);
  function finir(e, i) { e.phase = "fin"; delete e.finA; delete e.contre; e.gagnant = i; e.gagnants = [...e.camps[i].membres]; return true; }
  const classement = e => e.camps.map((c, i) => i).sort((a, b) => (b === e.gagnant) - (a === e.gagnant) || e.camps[b].km - e.camps[a].km);

  /* ---------- Un bon coup : pour les bots, et quand le temps est écoulé ---------- */
  function conseil(e, moi, main) {
    const c = e.camps[campDe(e, moi)], reste = e.but - c.km, l = main.map(k => ({ k, t: type(k), x: carte(k) })), ok = l.filter(y => !refus(e, moi, y.t)), de = f => ok.filter(y => y.x.famille === f);
    const bornes = de("borne").sort((a, b) => b.x.km - a.x.km); if (bornes[0]?.x.km === reste) return { carte: bornes[0].k };
    const botte = de("botte"), utile = botte.find(y => y.x.bloque.some(a => a === c.arret || a === "limite" && c.limite)), parades = de("parade");
    if (c.arret && parades.length) return { carte: (parades.find(y => y.t !== "finlimite") ?? parades[0]).k };
    if (utile) return { carte: utile.k };
    const cible = t => cibles(e, moi, t).sort((a, b) => e.camps[b].km - e.camps[a].km)[0], attaque = de("attaque").map(y => ({ ...y, v: cible(y.t) })).sort((a, b) => (a.t === "limite") - (b.t === "limite") || e.camps[b.v].km - e.camps[a.v].km)[0];
    if (attaque && (!bornes.length || e.camps[attaque.v].km >= c.km || bornes[0].x.km < 75)) return { carte: attaque.k, vers: attaque.v };
    if (c.limite && parades.length && (!bornes.length || bornes[0].x.km < 50)) return { carte: parades[0].k };
    // Près du but, garder de quoi tomber pile : la plus grande borne qui laisse un reste faisable.
    if (bornes.length) return { carte: bornes[0].k };
    if (parades.length) return { carte: parades[0].k };
    if (botte.length && (e.pioche < 25 || main.length <= 2)) return { carte: botte[0].k };
    const vaut = ({ t, x }) => x.famille === "botte" ? 99 : x.famille === "borne" ? x.km > reste || x.km === 200 && c.deux >= MAX200 ? 0 : 3 + x.km / 50 : x.famille === "attaque" ? (e.camps.every((y, i) => i === campDe(e, moi) || protege(y, t)) ? 0 : 5)
      : c.bottes.includes(BOTTE[x.soigne]) ? 0 : t === "vert" ? 6 : 4;
    const notes = l.map(y => ({ ...y, v: vaut(y) - 2.5 * (l.filter(z => z.t === y.t).length - 1) })).filter(y => y.x.famille !== "botte").sort((a, b) => a.v - b.v);
    return notes.length ? { jeter: notes[0].k } : { carte: botte[0].k };
  }
  return { CARTES, TYPES, BOTTE, REMEDE, MAIN, CONTRE, type, carte, creer, campDe, cibles, refus, jouer, defausser, reponse, contrer, laisserPasser, suivant, classement, conseil, hasard, melanger };
})();
if (typeof module !== "undefined") module.exports = Moteur;
