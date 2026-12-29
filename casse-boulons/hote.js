// L'hôte arbitre « Casse-boulons » : il attend les choix, calcule le tour et l'envoie à tous les écrans, qui le rejouent.
// État public : { n (la partie), m (la manche), manches, tour, phase: "robots" | "tour" | "bilan" | "fin", gens: [{ id, pseudo, coul, ia }], types: { id }, prets: [ids], points: { id }, bilan: { id: { elim, deg, tours } },
//   avant, actions, vise, t0, ms, ko : le tour à rejouer ; apres : l'état ensuite ; lim : l'heure limite pour choisir ; faits: [ids] ; gagnants, pause, temps, force }
// Les choix ne sont jamais dans l'état avant le tour : ils arrivent en privé, par « choix ».
const Hote = (() => {
  const NOMS = ["Boulon", "Rondelle", "Écrou", "Vis sans fin", "Rivet", "Cheville", "Goupille", "Clavette"], hasard = l => l[Math.floor(Math.random() * l.length)], TYPES = Object.keys(Moteur.ROBOTS);
  let s = null, L = null, choix = {}, vises = {}, cle = "", minuterie = 0, occupe = false;
  const E = () => L?.etat ?? {}, present = id => s.joueurs.some(j => j.id === id), humain = g => !g.ia && present(g.id), serie = e => `${e.n}|${e.m}|${e.tour}`;

  function brancher(salon, liaison) { s = salon; L = liaison; choix = {}; vises = {}; cle = ""; clearInterval(minuterie); minuterie = setInterval(tic, 200); }
  function arreter() { clearInterval(minuterie); minuterie = 0; s = null; }
  function lancer(o) {
    if (!s?.estHote) return; const gens = s.joueurs.slice(0, 8).map(j => ({ id: j.id, pseudo: j.pseudo, coul: Compte.couleur(j) })), pris = new Set(gens.map(g => g.coul)), vieux = E().types ?? {};
    const libres = Compte.COULEURS.filter(c => !pris.has(c)), voulu = Math.min(8, Math.max(2, s.essai ? 0 : o.robots)); for (let i = 0; gens.length < voulu; i++) gens.push({ id: "ia" + i, pseudo: NOMS[i], coul: libres[i % libres.length] ?? "#6a6a86", ia: 1 });
    const types = {}; for (const g of gens) { const reste = TYPES.filter(t => !Object.values(types).includes(t)); types[g.id] = g.ia ? hasard(reste.length ? reste : TYPES) : vieux[g.id] ?? null; }
    choix = {}; vises = {}; L.ecrire({ n: Math.random().toString(36).slice(2, 9), m: 0, manches: o.manches, temps: o.temps, force: o.force, tour: 0, phase: "robots", gens, types, prets: [], points: Object.fromEntries(gens.map(g => [g.id, 0])), bilan: Object.fromEntries(gens.map(g => [g.id, { elim: 0, deg: 0 }])), lim: L.maintenant() + 40000 });
  }
  function recevoir({ de, type, data }) {
    if (!s?.estHote) return; const e = E(), g = e.gens?.find(x => x.id === de); if (!g) return;
    if (type === "robot" && (e.phase === "robots" || e.phase === "bilan") && Moteur.ROBOTS[data?.type]) { const prets = data.pret && !e.prets.includes(de) ? [...e.prets, de] : e.prets; if (e.types[de] === data.type && prets === e.prets) return; return L.modifier({ types: { ...e.types, [de]: data.type }, prets }, { leger: true }); }
    if (type !== "choix" || e.phase !== "tour" || data?.cle !== serie(e)) return; const b = Moteur.trouver(e.apres, de); if (!b) return; ouvrirTour(e);
    if (!b.vif) { if (data.frappe >= 0) { vises[de] = Math.max(150, Math.min(1450, Math.round(data.frappe))); noter(e, de, true); } return; }
    if (data.annule) { delete choix[de]; return noter(e, de, false); }
    const c = { a: data.a | 0, x: Math.round(data.x) || 0, y: Math.round(data.y) || 0, o: data.o | 0 }, l = Math.hypot(c.x, c.y); if (c.a < 0 || c.a > 3 || !Moteur.dispo(b, c.a)) return; if (l > 101) { c.x = Math.round(c.x * 100 / l); c.y = Math.round(c.y * 100 / l); }
    choix[de] = c; noter(e, de, true);
  }
  function noter(e, id, oui) { L.envoyer(id, "recu", { cle: serie(e), oui }); if (oui !== e.faits.includes(id)) L.modifier({ faits: oui ? [...e.faits, id] : e.faits.filter(x => x !== id) }, { leger: true }); }
  function ouvrirTour(e) { if (cle !== serie(e)) { cle = serie(e); choix = {}; vises = {}; } }

  function tic() {
    if (!s?.estHote || s.phase !== "jeu" || occupe) return; const e = E(), t = L.maintenant(); if (!e.n || e.pause) return;
    if (e.phase === "robots") { const l = e.gens.filter(humain); if (t > e.lim || l.every(g => e.prets.includes(g.id))) manche(e); return; }
    if (e.phase === "bilan") { if (t > e.lim) manche(e); return; }
    if (e.phase !== "tour") return; ouvrirTour(e); const vivants = Moteur.vivants(e.apres), fini = vivants.length < 2;
    if (t < e.t0 + e.ms + (fini ? 1700 : 0)) return; if (fini) return compter(e, vivants);
    // Un robot à la fois, pour ne jamais figer le téléphone de l'hôte.
    const robot = vivants.find(b => !choix[b.id] && (e.gens.find(g => g.id === b.id)?.ia || !present(b.id))); if (robot) { choix[robot.id] = IA.choisir(e.apres, robot.id, e.force); return noter(e, robot.id, true); }
    const attendus = vivants.filter(b => !choix[b.id]); if (attendus.length && t < e.lim + 2200) return; // le temps que les dernières visées arrivent toutes seules
    tour(e);
  }
  function tour(e) {
    const de = hasard(Object.keys(vises)), vise = de ? { x: vises[de], de } : null, actions = {}; for (const b of Moteur.vivants(e.apres)) if (choix[b.id]) actions[b.id] = choix[b.id];
    const r = Moteur.resoudre(e.apres, actions, vise), t0 = L.maintenant() + (L.lent ? 900 : 350), ms = Film.duree(r.pas, r.ko);
    ecrire({ ...e, avant: e.apres, actions, vise, apres: r.etat, ko: r.ko, t0, ms, tour: e.tour + 1, lim: t0 + ms + e.temps * 1000, faits: [] });
  }
  function manche(e) {
    const types = { ...e.types }; for (const g of e.gens) types[g.id] ??= hasard(TYPES.filter(t => !Object.values(types).includes(t))) ?? hasard(TYPES);
    const l = Object.keys(Cartes).filter(c => !(e.cartes ?? []).includes(c)), carte = hasard(l.length ? l : Object.keys(Cartes)), gens = e.gens.filter(g => g.ia || present(g.id)), E0 = Moteur.creer(gens.map(g => ({ id: g.id, type: types[g.id] })), carte, Math.floor(Math.random() * 1e9)), t0 = L.maintenant(), ms = L.lienTV === "absente" ? 2600 : e.m ? 3400 : 4600;
    ecrire({ ...e, types, m: e.m + 1, tour: 1, phase: "tour", cartes: [...(l.length ? e.cartes ?? [] : []), carte], avant: null, actions: null, vise: null, ko: 0, apres: E0, t0, ms, lim: t0 + ms + e.temps * 1000 + 5000, faits: [] });
  }
  // Dernier debout : 3 points. Chaque robot éliminé : 1 point. Si tout le monde tombe au même tour, ceux de ce tour-là se partagent la victoire.
  function compter(e, vivants) {
    const B = e.apres.bots, max = Math.max(...B.map(b => b.ko || 0)), g = vivants.length ? vivants : B.filter(b => b.ko === max), points = { ...e.points }, bilan = { ...e.bilan }, gains = {};
    for (const b of B) { gains[b.id] = b.elim + (g.includes(b) ? 3 : 0); points[b.id] = (points[b.id] ?? 0) + gains[b.id]; bilan[b.id] = { elim: (bilan[b.id]?.elim ?? 0) + b.elim, deg: (bilan[b.id]?.deg ?? 0) + b.deg }; }
    const fin = e.m >= e.manches, haut = Math.max(...Object.values(points)), gagnants = fin ? e.manches === 1 ? g.map(b => b.id) : Object.keys(points).filter(id => points[id] === haut) : [];
    ecrire({ ...e, phase: fin ? "fin" : "bilan", points, bilan, gains, vainqueurs: g.map(b => b.id), gagnants, prets: [], lim: L.maintenant() + 11000 });
  }
  function ecrire(e) { occupe = true; Promise.resolve(L.ecrire(e)).catch(x => console.warn(x)).finally(() => { occupe = false; }); }
  function pause(oui) { const e = E(); if (!s?.estHote || !e.n || !!e.pause === oui) return; if (oui) return L.modifier({ pause: L.maintenant() }); const d = L.maintenant() - e.pause, x = { ...e, lim: e.lim + d }; delete x.pause; L.ecrire(x); }
  return { brancher, arreter, lancer, recevoir, pause, serie, suite: () => { const e = E(); if (s?.estHote && e.phase === "bilan") manche(e); } };
})();
