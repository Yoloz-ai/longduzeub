// Les règles du « Menteur », sans affichage.
// etat : public. arbitre : secret de l'hôte (choix du menteur, votes, questions à venir), gardé dans un canal sans membre.
// La question part d'abord au seul menteur, dans ses données privées ; elle devient publique quand il est prêt.
// Points : 1 à chaque joueur qui a deviné juste, et 1 au menteur par joueur trompé. Autant de tours pour tous, donc autant de chances.
// « Je suis sûr » (votes.sur) : 2 points au lieu de 1 si c'est juste, sinon 2 points au menteur.
// Deux modes : « question » (un vote vaut true pour bluff) et « trois », deux vérités et un mensonge (un vote vaut le numéro de la phrase, 0 à 2).
const Moteur = (() => {
  const CHANGES = 2, REPONSE = 200, PHRASE = 80; // changements de question par tour ; longueur d'une réponse écrite
  const hasard = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = hasard(i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; }
  const couper = ligne => { const [question, idee = ""] = ligne.split(" | "); return { question: question.trim(), idee: idee.trim() }; };

  // Les questions jamais vues d'abord, puis les plus anciennes.
  function tirer(toutes, vues, combien) {
    const rang = new Map(vues.map((q, i) => [q, i]));
    const neuves = melanger(toutes.filter(q => !rang.has(q))), autres = toutes.filter(q => rang.has(q)).sort((a, b) => rang.get(a) - rang.get(b));
    return [...neuves, ...autres].slice(0, combien);
  }
  function creer({ gens, questions, tours, duree = 0, ecrit = false, mode = "question" }) {
    const id = Date.now().toString(36) + hasard(1e6).toString(36), ordre = melanger(gens.map(j => j.id));
    const arbitre = { id, questions, pos: 0, reste: CHANGES, bluff: null, votes: {} };
    const etat = { id, tour: 0, total: ordre.length * tours, duree, mode: mode === "trois" ? "trois" : "question", ecrit: !!ecrit && mode !== "trois", gens: gens.map(({ id, pseudo }) => ({ id, pseudo })), ordre, points: Object.fromEntries(ordre.map(i => [i, 0])), histoire: [] };
    commencer(etat, arbitre);
    return { etat, arbitre };
  }
  function commencer(e, a) {
    e.phase = "choix"; e.menteur = e.ordre[e.tour % e.ordre.length]; e.faits = [];
    for (const k of ["question", "reponse", "phrases", "finA", "bluff", "votes", "surs"]) delete e[k];
    a.reste = CHANGES; a.bluff = null; a.votes = {}; a.surs = [];
  }
  const actuelle = a => couper(a.questions[a.pos % a.questions.length]);
  // Ce que le menteur est seul à lire.
  const fiche = (e, a) => ({ id: e.id, tour: e.tour, ...actuelle(a), reste: a.questions.length > 1 && e.mode !== "trois" ? a.reste : 0 });
  const net = t => typeof t === "string" ? t.trim().replace(/\s+/g, " ") : "";
  const permis = (e, v) => e.mode === "trois" ? Number.isInteger(v) && v >= 0 && v < 3 : typeof v === "boolean";

  const cestLui = (e, de, tour) => e.phase === "choix" && e.tour === tour && e.menteur === de;
  function changerQuestion(e, a, de, { tour } = {}) { if (!cestLui(e, de, tour) || a.reste < 1) return false; a.reste--; a.pos++; return true; }
  function pret(e, a, de, { tour, bluff, reponse, phrases } = {}, maintenant = 0) {
    if (!cestLui(e, de, tour) || !permis(e, bluff)) return false;
    const texte = net(reponse).slice(0, REPONSE), trois = e.mode === "trois" && [0, 1, 2].map(i => net(phrases?.[i]).slice(0, PHRASE));
    if (e.ecrit && !texte || trois && !trois.every(Boolean)) return false;
    a.bluff = bluff; e.question = trois ? "Laquelle est le mensonge ?" : actuelle(a).question; if (trois) e.phrases = trois; else if (texte) e.reponse = texte;
    e.phase = "recit"; if (e.duree) e.finA = maintenant + e.duree * 1000;
    return true;
  }
  function voter(e, a, de, { tour, bluff, sur } = {}) {
    if (e.phase !== "recit" || tour !== e.tour || de === e.menteur || !permis(e, bluff) || !e.gens.some(j => j.id === de) || de in a.votes) return false;
    a.votes[de] = bluff; if (sur === true) (a.surs ??= []).push(de); e.faits = Object.keys(a.votes); return true;
  }
  const votants = e => e.gens.filter(j => j.id !== e.menteur);
  function complet(e, presents) {
    const l = votants(e).filter(j => presents.includes(j.id));
    return e.phase === "recit" && e.faits.length > 0 && l.every(j => e.faits.includes(j.id));
  }
  const trompes = t => Object.values(t.votes).filter(v => v !== t.bluff).length;
  // Ce que ce joueur gagne sur l'histoire révélée.
  function gain(e, id) {
    const mise = x => e.surs?.includes(x) ? 2 : 1;
    if (id === e.menteur) return Object.keys(e.votes).reduce((n, x) => n + (e.votes[x] === e.bluff ? 0 : mise(x)), 0);
    return id in e.votes && e.votes[id] === e.bluff ? mise(id) : 0;
  }
  function reveler(e, a) {
    if (e.phase !== "recit") return false;
    e.phase = "verdict"; e.bluff = a.bluff; e.votes = { ...a.votes }; e.surs = [...(a.surs ?? [])];
    for (const id of [...Object.keys(e.votes), e.menteur]) e.points[id] += gain(e, id);
    e.histoire = [...e.histoire, { de: e.menteur, bluff: e.bluff, votes: e.votes, surs: e.surs }];
    return true;
  }
  // Aussi pour passer le tour de quelqu'un qui n'est plus là.
  function suivant(e, a) {
    a.pos++; e.tour++;
    if (e.tour >= e.total) return finir(e);
    commencer(e, a);
  }
  function finir(e) {
    e.phase = "fin"; const max = Math.max(...Object.values(e.points));
    e.gagnants = max > 0 ? e.gens.filter(j => e.points[j.id] === max).map(j => j.id) : [];
  }
  // Combien de personnes ce joueur a trompées, et combien de fois il a vu clair.
  function bilan(e, id) {
    const b = { trompes: 0, justes: 0, votes: 0 };
    for (const t of e.histoire) { if (t.de === id) b.trompes += trompes(t); else if (id in t.votes) { b.votes++; if (t.votes[id] === t.bluff) b.justes++; } }
    return b;
  }
  return { tirer, creer, couper, fiche, changerQuestion, pret, voter, votants, complet, trompes, gain, reveler, suivant, bilan, hasard, CHANGES, REPONSE, PHRASE };
})();
if (typeof module !== "undefined") module.exports = Moteur;
