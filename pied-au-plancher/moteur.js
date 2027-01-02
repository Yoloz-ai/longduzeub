// Les règles de « Pied au plancher ». Une table : { but, j: { id: { km, etat, limite, jokers, grands, nb } }, ordre: [ids], pioche, defausse, mains: { id: [cartes] } }
// etat : "ok" (roule), "stop" (attend un feu vert), "accident", "panne" ou "crevaison". grands : le nombre de 200 km posés.
const Moteur = (() => {
  const REMEDE = { accident: "reparation", panne: "essence", crevaison: "roue", stop: "vert", limite: "libre" }, MAIN = 6;
  const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const joker = mal => Object.keys(Cartes).find(c => Cartes[c].contre?.includes(mal));

  function creer(ordre, but) {
    const t = { but, ordre: [...ordre], j: {}, pioche: melange(Object.entries(Cartes).flatMap(([c, x]) => Array(x.n).fill(c))), defausse: [], mains: {} };
    for (const id of ordre) { t.j[id] = { km: 0, etat: "stop", limite: false, jokers: [], grands: 0, nb: 0 }; t.mains[id] = []; }
    for (let k = 0; k < MAIN; k++) for (const id of ordre) tirer(t, id); return t;
  }
  // Une pioche vide est refaite avec la défausse, kilomètres posés compris. Les attaques déjà sorties n'y retournent pas : la partie finit toujours, et sans traîner.
  function tirer(t, id) { if (!t.pioche.length) { t.pioche = melange(t.defausse.filter(c => Cartes[c].type !== "attaque")); t.defausse = []; } const c = t.pioche.pop(); if (c) t.mains[id].push(c); t.j[id].nb = t.mains[id].length; }

  // "" si la carte peut se poser, sinon la raison. cible : pour une attaque. Ne lit que ce que tout le monde voit.
  function refus(t, id, carte, cible) {
    const c = Cartes[carte], j = t.j[id]; if (!c || !j) return "Carte inconnue.";
    if (c.type === "joker") return "";
    if (c.type === "km") {
      if (j.etat === "stop") return "Il te faut d'abord un feu vert."; if (j.etat !== "ok") return `Il te faut d'abord : ${Cartes[REMEDE[j.etat]].nom.toLowerCase()}.`;
      if (j.limite && c.km > 50) return "Tu es limité à 50."; if (carte === "200" && j.grands >= 2) return "Pas plus de deux 200 km par partie.";
      return j.km + c.km > t.but ? `Il te reste ${t.but - j.km} km : il faut tomber pile.` : "";
    }
    if (c.type === "parade") { if (carte === "libre") return j.limite ? "" : "Tu n'as pas de limite."; return REMEDE[j.etat] === carte ? "" : j.etat === "ok" ? "Tu roules déjà, pas besoin." : "Ce n'est pas ce qu'il te faut."; }
    const v = t.j[cible]; if (!v || cible === id) return "Choisis un adversaire."; if (v.jokers.includes(joker(carte))) return "Cette voiture est protégée.";
    return carte === "limite" ? v.limite ? "Déjà limité." : "" : v.etat === "ok" ? "" : "Cette voiture est déjà arrêtée.";
  }
  const cibles = (t, id, carte) => Cartes[carte]?.type === "attaque" ? Object.keys(t.j).filter(v => !refus(t, id, carte, v)) : [];
  const posable = (t, id, carte) => Cartes[carte].type === "attaque" ? cibles(t, id, carte).length > 0 : !refus(t, id, carte);

  function retirer(t, id, carte) { const m = t.mains[id], i = m.indexOf(carte); if (i < 0) return false; m.splice(i, 1); t.j[id].nb = m.length; return true; }
  function poserJoker(j, carte) {
    const c = Cartes[carte].contre; j.jokers.push(carte); if (c.includes("limite")) j.limite = false;
    if (c.includes(j.etat)) j.etat = "stop"; if (j.etat === "stop" && j.jokers.includes("sirene")) j.etat = "ok";
  }
  // Pose (ou jette) une carte. Rend false si c'est interdit, sinon ce qui s'est passé. Un joker fait rejouer.
  function jouer(t, id, { carte, cible, jeter }) {
    if (!t.mains[id]?.includes(carte) || !jeter && refus(t, id, carte, cible)) return false;
    const c = Cartes[carte], j = t.j[id]; retirer(t, id, carte); const ev = { type: jeter ? "jete" : c.type, de: id, carte }; if (jeter || c.type !== "joker") t.defausse.push(carte); if (jeter) return ev;
    if (c.type === "km") { j.km += c.km; if (carte === "200") j.grands++; }
    else if (c.type === "joker") poserJoker(j, carte);
    else if (carte === "libre") j.limite = false;
    else if (c.type === "parade") j.etat = carte === "vert" || j.jokers.includes("sirene") ? "ok" : "stop";
    else { ev.sur = cible; if (carte === "limite") t.j[cible].limite = true; else t.j[cible].etat = carte; }
    return ev;
  }
  const peutContrer = (t, ev) => ev?.type === "attaque" && t.mains[ev.sur]?.includes(joker(ev.carte));
  // Le contre : l'attaque est annulée, le joker reste posé, et la main est complétée. C'est ensuite à ce joueur.
  function contrer(t, ev) {
    if (!peutContrer(t, ev)) return false; const j = t.j[ev.sur], c = joker(ev.carte); retirer(t, ev.sur, c);
    if (ev.carte === "limite") j.limite = false; else j.etat = "ok"; poserJoker(j, c); tirer(t, ev.sur); return { type: "contre", de: ev.sur, sur: ev.de, carte: c, mal: ev.carte };
  }

  // Ce que jouerait l'ordinateur : pour les bots, et pour un joueur parti ou trop lent. Il ne regarde que sa main et la table.
  function choisir(t, id, main) {
    const j = t.j[id], ok = main.filter(c => posable(t, id, c)), type = x => ok.filter(c => Cartes[c].type === x), rivaux = Object.keys(t.j).filter(x => x !== id), danger = Math.max(...rivaux.map(x => t.j[x].km)) / t.but;
    const attaque = type("attaque")[0], frapper = () => ({ carte: attaque, cible: cibles(t, id, attaque).sort((a, b) => t.j[b].km - t.j[a].km)[0] });
    const utile = type("joker").find(c => Cartes[c].contre.includes(j.etat) || j.limite && c === "sirene"); if (utile) return { carte: utile };
    if (attaque && danger > .7) return frapper();
    const parade = type("parade").sort((a, b) => (a === "libre") - (b === "libre"))[0]; if (parade && (parade !== "libre" || !type("km").length)) return { carte: parade };
    const km = type("km").sort((a, b) => b - a)[0]; if (attaque && Math.random() < .35) return frapper(); if (km) return { carte: km }; if (parade) return { carte: parade }; if (attaque) return frapper();
    // À jeter : ce qui ne servira plus, puis les doubles, et jamais un joker s'il y a autre chose.
    const poids = c => { const x = Cartes[c], n = main.filter(y => y === c).length; if (x.type === "joker") return 99; if (x.type === "km") return j.km + x.km > t.but || c === "200" && j.grands > 1 ? 0 : 3 + x.km / 50 - n;
      if (x.type === "parade") return j.jokers.some(k => Cartes[k].contre.some(m => REMEDE[m] === c)) ? 0 : (REMEDE[j.etat] === c ? 9 : c === "vert" ? 7 : 5) - 2 * n; return 5 - n; };
    return { carte: [...main].sort((a, b) => poids(a) - poids(b))[0], jeter: true };
  }
  const suivant = (t, id) => t.ordre[(t.ordre.indexOf(id) + 1) % t.ordre.length];
  return { MAIN, REMEDE, joker, creer, tirer, refus, cibles, posable, jouer, peutContrer, contrer, choisir, suivant };
})();
