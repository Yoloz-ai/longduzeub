// Les règles de Tueur, sans affichage. L'état complet G reste chez l'arbitre (l'hôte) ; les joueurs y sont des numéros.
// Les vivants forment une boucle : chacun a une cible, et hérite de celle de sa victime.
const Moteur = (() => {
  const LISTE = (typeof FACONS !== "undefined" ? FACONS : require("./facons.js")).liste;
  const CHANGEMENTS = 2, ATTENTE = 30 * 60000;
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const elider = (t, nom) => t.replace(/\{c\}/g, () => nom);
  const MIN = 60000, HEURE = 60 * MIN;
  // Heures protégées, en minutes depuis minuit, à l'heure du téléphone. Personne ne meurt pendant ce temps.
  const PLAGES = { repas: { nom: "Pendant les repas", detail: "De 12 h à 13 h 30 et de 19 h 30 à 21 h", heures: [[720, 810], [1170, 1260]] }, nuit: { nom: "La nuit", detail: "De 23 h à 9 h", heures: [[1380, 1440], [0, 540]] } };
  const REFUGES = ["La cuisine", "La salle de bain", "La terrasse", "La chambre", "Le travail"];
  // La protection en cours : { nom, fin } ou null. fin : null tant que l'hôte ne reprend pas.
  function protege(G, t) {
    if (G.treve && (!G.treve.fin || t < G.treve.fin)) return { nom: "Trêve", fin: G.treve.fin };
    const d = new Date(t), m = d.getHours() * 60 + d.getMinutes();
    for (const cle of G.plages ?? []) for (const [a, b] of PLAGES[cle]?.heures ?? []) if (m >= a && m < b) {
      const f = new Date(t); f.setHours(0, b, 0, 0); const suite = b === 1440 && protege({ plages: G.plages }, f.getTime());
      return { nom: PLAGES[cle].nom, fin: suite ? suite.fin : f.getTime() };
    }
    return null;
  }
  // L'heure qu'il sera après « ms » de jeu, sans compter les heures protégées.
  function apres(G, t, ms) { while (ms > 0) { const p = protege({ plages: G.plages }, t); if (p) { t = p.fin; continue; } const pas = Math.min(ms, 5 * MIN); t += pas; ms -= pas; } return t; }
  const vivants = G => G.joueurs.map((_, i) => i).filter(i => !G.joueurs[i].mort);
  const chasseur = (G, i) => G.joueurs.findIndex(j => !j.mort && j.cible === i);
  const texte = (G, f, c) => elider(LISTE[f]?.texte ?? "Élimine {c}", G.joueurs[c].pseudo);
  const aide = (G, f, c) => elider(LISTE[f]?.aide ?? "", G.joueurs[c].pseudo);

  function piocher(G, i) {
    const bonnes = LISTE.map((_, n) => n).filter(n => [...LISTE[n].lieux].some(l => G.lieux.includes(l)));
    let neuves = bonnes.filter(n => !G.sorties.includes(n));
    if (!neuves.length) { G.sorties = []; neuves = bonnes.filter(n => n !== G.joueurs[i].facon); }
    const f = neuves[Math.floor(Math.random() * neuves.length)];
    G.sorties.push(f); G.joueurs[i].facon = f;
    // Numéro de contrat : une réponse à un ancien contrat est ignorée.
    G.joueurs[i].k = ++G.n;
  }

  function creer(joueurs, { duree = 0, lieux = ["m", "t", "d"], plages = [], refuges = [], prime = false, finale = false } = {}, t = 0) {
    const G = {
      id: t.toString(36) + Math.random().toString(36).slice(2, 6), phase: "jeu", debut: t, fin: duree ? t + duree * 3600000 : null, lieux: lieux.length ? lieux : ["m", "t", "d"], n: 0,
      plages, refuges, prime: prime ? { attente: duree ? Math.max(10 * MIN, Math.min(3 * HEURE, duree * HEURE / 8)) : 45 * MIN, i: null, t } : null, finale: finale ? { t: 0 } : null, treve: null,
      joueurs: joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, cible: null, facon: null, change: CHANGEMENTS, tues: 0, mort: null, vu: t })),
      sorties: [], coups: [], journal: [],
    };
    const boucle = melanger(joueurs.map((_, i) => i));
    boucle.forEach((i, p) => { G.joueurs[i].cible = boucle[(p + 1) % boucle.length]; piocher(G, i); });
    return G;
  }

  function finir(G, t) {
    if (G.phase === "fin") return false;
    G.phase = "fin"; G.termine = t; G.coups = G.coups.filter(c => c.etat !== "attente");
    // Le dernier en vie gagne. Si la partie s'arrête avant, c'est le survivant qui a fait le plus de victimes.
    const v = vivants(G), max = Math.max(0, ...v.map(i => G.joueurs[i].tues));
    G.gagnants = v.length === 1 ? v : max ? v.filter(i => G.joueurs[i].tues === max) : [];
    return true;
  }
  // La victime sort de la boucle, son chasseur prend sa cible.
  function sortir(G, i, t, mort) {
    const h = chasseur(G, i), suivante = G.joueurs[i].cible;
    G.joueurs[i].mort = { t, ...mort }; G.joueurs[i].cible = null;
    for (const c of G.coups) if (c.vers === i && c.etat === "attente") c.etat = "nul";
    if (G.prime?.i === i) G.prime = { ...G.prime, i: null, t };
    if (vivants(G).length < 2) return finir(G, t);
    if (h >= 0) { G.joueurs[h].cible = suivante; piocher(G, h); }
    if (G.finale && !G.finale.t && G.joueurs.length > 4 && vivants(G).length === 3) ouvrirFinale(G, t);
  }
  // Plus que trois : la fin approche, tout le monde peut encore changer de façon et les réponses se font moins attendre.
  function ouvrirFinale(G, t) {
    const ms = t - G.debut > 8 * HEURE ? 4 * HEURE : 30 * MIN;
    G.finale = { t }; for (const i of vivants(G)) { G.joueurs[i].change++; G.joueurs[i].vu = t; }
    if (G.treve && !G.treve.fin) G.reste = Math.min(G.reste ?? Infinity, ms);
    else { const f = apres(G, Math.max(t, G.treve?.fin ?? 0), ms); G.fin = G.fin ? Math.min(G.fin, f) : f; }
    if (G.prime) G.prime.i = null;
    G.journal.push({ t, type: "finale" });
  }
  const attente = G => G.finale?.t ? 5 * MIN : ATTENTE;
  // Une trêve arrête aussi le chrono. minutes : 0 pour attendre que l'hôte reprenne.
  function poserTreve(G, minutes, t) {
    if (G.phase !== "jeu" || G.treve) return false;
    G.treve = { debut: t, fin: minutes ? t + minutes * MIN : null };
    if (G.fin) { if (minutes) G.fin += minutes * MIN; else { G.reste = G.fin - t; G.fin = null; } }
    return true;
  }
  function leverTreve(G, t) {
    if (!G.treve) return false; const { fin } = G.treve; G.treve = null;
    if (fin) { if (G.fin && fin > t) G.fin -= fin - t; } else if (G.reste != null) { G.fin = t + G.reste; G.reste = null; }
    for (const j of G.joueurs) j.vu = Math.max(j.vu, t); return true;
  }
  // À appeler de temps en temps : fin d'une trêve, prime sur le joueur trop discret. Rend vrai si quelque chose a changé.
  function veiller(G, t) {
    if (G.phase !== "jeu") return false;
    if (G.treve?.fin && t >= G.treve.fin) return leverTreve(G, G.treve.fin);
    const p = G.prime; if (!p || p.i != null || G.finale?.t || protege(G, t) || vivants(G).length < 4 || t - p.t < p.attente / 2) return false;
    // Le temps passé pendant une protection ne compte pas : personne ne pouvait rien faire.
    for (let x = t - p.attente; x < t; x += 10 * MIN) if (protege({ plages: G.plages }, x)) return false;
    const l = vivants(G).filter(i => t - G.joueurs[i].vu >= p.attente).sort((a, b) => G.joueurs[a].tues - G.joueurs[b].tues || G.joueurs[a].vu - G.joueurs[b].vu);
    if (!l.length) return false;
    const memes = l.filter(i => G.joueurs[i].tues === G.joueurs[l[0]].tues && G.joueurs[i].vu === G.joueurs[l[0]].vu), i = memes[Math.floor(Math.random() * memes.length)];
    G.prime = { ...p, i, t }; G.journal.push({ t, type: "prime", a: i }); return true;
  }
  // Une victime déjà éliminée entre-temps garde le coup qu'elle avait porté avant : il est jugé normalement.
  function eliminer(G, c, t) {
    const prime = G.prime?.i === c.vers;
    c.etat = "oui"; G.joueurs[c.de].tues += prime ? 2 : 1; G.joueurs[c.de].vu = t;
    if (G.prime?.i === c.de) G.prime = { ...G.prime, i: null, t };
    G.journal.push({ t, type: "elimine", a: c.de, b: c.vers, f: c.f, ...(prime ? { prime } : {}) });
    sortir(G, c.vers, t, { par: c.de, f: c.f });
  }

  // Applique l'action d'un joueur. Rend false si elle n'est pas (ou plus) permise.
  function jouer(G, id, type, d, t) {
    const i = G.joueurs.findIndex(j => j.id === id), moi = G.joueurs[i]; d ??= {};
    if (!moi || G.phase !== "jeu") return false;
    const enAttente = G.coups.find(c => c.de === i && c.etat === "attente");
    if (type === "toucher") {
      if (moi.mort || enAttente || d.k !== moi.k || protege(G, t)) return false;
      moi.vu = t; G.coups.push({ k: ++G.n, de: i, vers: moi.cible, f: moi.facon, t, etat: "attente" }); return true;
    }
    if (type === "repondre") {
      const c = G.coups.find(x => x.k === d.k && x.vers === i && x.etat === "attente"); if (!c) return false;
      if (d.oui) eliminer(G, c, t); else { c.etat = "non"; }
      return true;
    }
    if (type === "annuler") { if (!enAttente || enAttente.k !== d.k) return false; enAttente.etat = "nul"; return true; }
    if (type === "forcer") {
      if (!enAttente || enAttente.k !== d.k || t - enAttente.t < attente(G)) return false;
      eliminer(G, enAttente, t); return true;
    }
    if (type === "changer") {
      if (moi.mort || enAttente || moi.change < 1 || d.k !== moi.k) return false;
      moi.change--; piocher(G, i); return true;
    }
    return false;
  }

  // Un joueur s'en va pour de bon : la boucle se referme sans compter de victime.
  function depart(G, id, t) {
    const i = G.joueurs.findIndex(j => j.id === id), j = G.joueurs[i]; if (!j || j.parti || G.phase === "fin") return false;
    j.parti = true;
    for (const c of G.coups) if (c.de === i && c.etat === "attente") c.etat = "nul";
    if (!j.mort) { G.journal.push({ t, type: "parti", a: i }); sortir(G, i, t, { par: null }); }
    return true;
  }

  /* ---------- Ce que chacun a le droit de lire ---------- */
  const id = (G, i) => i == null || i < 0 ? null : G.joueurs[i].id;
  function publique(G) {
    const v = {
      id: G.id, phase: G.phase, debut: G.debut, fin: G.fin, treve: G.treve, plages: G.plages ?? [], refuges: G.refuges ?? [],
      prime: id(G, G.prime?.i), finale: G.finale?.t || null, attente: attente(G),
      joueurs: G.joueurs.map(j => ({ id: j.id, pseudo: j.pseudo, mort: j.mort ? j.mort.t : null, parti: !!j.parti, tues: j.tues })),
      journal: G.journal.map(l => ({ t: l.t, type: l.type, a: id(G, l.a), b: id(G, l.b), texte: l.f == null ? "" : texte(G, l.f, l.b), ...(l.prime ? { prime: true } : {}), ...(G.phase === "fin" && l.f != null ? { arme: l.f } : {}) })),
    };
    if (G.phase === "fin") { v.termine = G.termine; v.gagnants = G.gagnants.map(i => id(G, i)); }
    return v;
  }
  const chaine = G => vivants(G).map(i => ({ de: id(G, i), vers: id(G, G.joueurs[i].cible), texte: texte(G, G.joueurs[i].facon, G.joueurs[i].cible) }));
  function privee(G, qui) {
    const i = G.joueurs.findIndex(j => j.id === qui), j = G.joueurs[i], v = { partie: G.id };
    const mien = G.coups.filter(c => c.de === i).at(-1);
    if (mien?.etat === "attente") v.coup = { k: mien.k, vers: id(G, mien.vers), t: mien.t, texte: texte(G, mien.f, mien.vers) };
    if (mien?.etat === "non" && !j.mort && mien.vers === j.cible) v.refus = id(G, mien.vers);
    // Le nom du chasseur n'est pas dans la question : si le coup est refusé, il reste secret.
    const recu = G.coups.find(c => c.vers === i && c.etat === "attente");
    if (recu) v.touche = { k: recu.k, texte: texte(G, recu.f, i) };
    if (j.mort) { v.fantome = true; v.chaine = G.phase === "jeu" ? chaine(G) : []; }
    else if (G.phase === "jeu") v.contrat = { k: j.k, cible: id(G, j.cible), texte: texte(G, j.facon, j.cible), aide: aide(G, j.facon, j.cible), change: j.change };
    return v;
  }
  return { creer, jouer, depart, finir, publique, privee, chaine, vivants, protege, apres, poserTreve, leverTreve, veiller, PLAGES, REFUGES, CHANGEMENTS, ATTENTE };
})();
if (typeof module !== "undefined") module.exports = Moteur;
