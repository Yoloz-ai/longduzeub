// L'hôte arbitre « Pied au plancher » : il garde la pioche et les mains (canal « arbitre », lisible par l'hôte seul) et envoie sa main à chacun en privé.
// État public : { n (la partie), but, phase: "jeu" | "fin", gens: [{ id, pseudo, coul }], j (voir moteur.js), ordre, tour: id, coup (un de plus à chaque carte), suspens (une attaque vient de partir), ev (la dernière carte), lim, pioche, gagnant, points, stats, pause }
// Privé : { n, coup, main: [cartes], contre: l'heure limite pour contrer, ou 0 }
const Hote = (() => {
  const TEMPS = 45000, SUSPENS = 1700, CONTRE = 7000; let s = null, L = null, a = null, minuterie = 0, envoyees = {};
  const E = () => L?.etat ?? {}, present = id => s.joueurs.some(j => j.id === id);
  function brancher(salon, liaison) { s = salon; L = liaison; a = null; envoyees = {}; clearInterval(minuterie); minuterie = setInterval(tic, 250); }
  function arreter() { clearInterval(minuterie); minuterie = 0; s = null; }
  const secret = e => { if (a?.n !== e.n) { a = s.canaux.arbitre?.n === e.n ? structuredClone(s.canaux.arbitre) : null; envoyees = {}; } return a; };

  function lancer(but) {
    if (!s?.estHote) return; const gens = s.joueurs.slice(0, 6).map(j => ({ id: j.id, pseudo: j.pseudo, coul: Compte.couleur(j) })), ids = gens.map(g => g.id), k = Math.floor(Math.random() * ids.length), t = Moteur.creer([...ids.slice(k), ...ids.slice(0, k)], but), n = Math.random().toString(36).slice(2, 9);
    envoyees = {}; a = { n, t, contre: 0 }; Moteur.tirer(t, t.ordre[0]);
    publier({ n, phase: "jeu", gens, tour: t.ordre[0], coup: 1, suspens: false, ev: null, lim: L.maintenant() + TEMPS + 5000, stats: Object.fromEntries(ids.map(id => [id, { attaque: 0, contre: 0, touche: 0 }])) });
  }
  function publier(e) {
    const { t } = a, prives = {}, ev = e.ev; e = { ...e, but: t.but, j: structuredClone(t.j), ordre: t.ordre, pioche: t.pioche.length, points: Object.fromEntries(e.gens.map(g => [g.id, t.j[g.id].km])) };
    for (const g of e.gens) {
      const p = { n: a.n, main: t.mains[g.id], contre: a.contre && ev.sur === g.id ? a.contre : 0 }, c = JSON.stringify(p); if (envoyees[g.id] === c || !present(g.id)) continue;
      envoyees[g.id] = c; prives[g.id] = structuredClone({ ...p, coup: e.coup }); if (g.id !== s.moi) L.envoyer(g.id, "main", prives[g.id]); // le message arrive tout de suite, la copie privée résiste à un rechargement
    }
    Promise.resolve(L.ecrire(e, { prives, canaux: { arbitre: { membres: [], data: structuredClone(a) } } })).catch(x => console.warn(x));
  }
  function jouer(e, id, choix) {
    const { t } = a, ev = Moteur.jouer(t, id, choix); if (!ev) return; const stats = structuredClone(e.stats), coup = e.coup + 1;
    if (ev.type === "attaque") { stats[id].attaque++; stats[ev.sur].touche++; const c = Moteur.peutContrer(t, ev); a.contre = c ? L.maintenant() + CONTRE : 0; return publier({ ...e, stats, coup, ev, suspens: true, lim: L.maintenant() + (c ? CONTRE : SUSPENS) }); }
    if (t.j[id].km >= t.but) return publier({ ...e, coup, ev, phase: "fin", gagnant: id });
    donner({ ...e, coup, ev }, ev.type === "joker" ? id : Moteur.suivant(t, id));
  }
  function donner(e, id) { a.contre = 0; Moteur.tirer(a.t, id); publier({ ...e, tour: id, suspens: false, lim: L.maintenant() + TEMPS }); }
  function contrer(e) { const ev = Moteur.contrer(a.t, e.ev); if (!ev) return; const stats = structuredClone(e.stats); stats[ev.de].contre++; donner({ ...e, stats, coup: e.coup + 1, ev }, ev.de); }
  function laisser(e) { donner({ ...e, coup: e.coup + 1 }, Moteur.suivant(a.t, e.tour)); }

  function recevoir({ de, type, data }) {
    if (!s?.estHote || s.phase !== "jeu") return; const e = E(); if (e.phase !== "jeu" || e.pause || !data || data.coup !== e.coup || !secret(e)) return;
    if (type === "jouer" && !e.suspens && de === e.tour) jouer(e, de, { carte: String(data.carte), cible: data.cible, jeter: !!data.jeter });
    if (type === "contre" && e.suspens && a.contre && de === e.ev.sur) data.oui ? contrer(e) : laisser(e);
  }
  function tic() {
    if (!s?.estHote || s.phase !== "jeu") return; const e = E(), t = L.maintenant(); if (e.phase !== "jeu" || e.pause || !secret(e)) return;
    if (e.suspens) { if (a.contre && !present(e.ev.sur) && t > e.lim - CONTRE + SUSPENS) return contrer(e); if (t > e.lim) laisser(e); return; }
    // Un joueur parti ou trop lent : l'ordinateur joue pour lui.
    if (t > e.lim || !present(e.tour) && t > e.lim - TEMPS + 1500) jouer(e, e.tour, Moteur.choisir(a.t, e.tour, a.t.mains[e.tour]));
  }
  function pause(oui) {
    const e = E(); if (!s?.estHote || !e.n || !!e.pause === oui) return; if (oui) return L.modifier({ pause: L.maintenant() });
    const d = L.maintenant() - e.pause, x = { ...e, lim: e.lim + d }; delete x.pause; if (secret(e) && a.contre) { a.contre += d; return publier(x); } L.ecrire(x);
  }
  return { TEMPS, brancher, arreter, lancer, recevoir, pause };
})();
