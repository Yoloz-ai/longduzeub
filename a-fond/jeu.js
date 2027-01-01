// Les écrans de « À fond sur la pédale ». Les règles sont dans moteur.js, les bots dans bots.js.
{
const JEU = "À fond sur la pédale", MIN = 2, MAX = 6, CLE = "longduzeub.a-fond";
const scene = document.getElementById("scene"), titre = document.getElementById("titre"), fenetre = document.getElementById("fenetre");
const C = Moteur.CARTES;
// Une voiture par camp : les images de Course de fous. Le même ordre est dans tv.js.
const VOITURES = ["ff4d5e", "3d8bff", "ffc92e", "3ddc6a", "a45cff", "ff8a2a"];

/* ---------- Mémoire du téléphone ---------- */
let memo = { mode: "solo", but: null, rapide: true, duree: 0, comptee: "" };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

/* ---------- Petits outils ---------- */
function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
const image = (t, classe = "") => el("img", { class: classe, src: `images/${t}.png`, alt: "", draggable: "false" });
const voiture = i => `../course/images/auto-${VOITURES[i]}.png`;
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const pause = ms => new Promise(ok => setTimeout(ok, ms));
let bulle;
function signaler(texte) { bulle?.remove(); bulle = el("p", { class: "bulle", role: "status" }, texte); document.body.append(bulle); const b = bulle; setTimeout(() => b.remove(), 4000); }
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
fenetre.onclick = e => { if (e.target === fenetre) fenetre.close(); };
function montrer(nom, ...contenu) { titre.textContent = nom; scene.replaceChildren(...contenu.filter(Boolean)); scrollTo(0, 0); }

/* ---------- Accueil ---------- */
function accueil() {
  montrer(JEU, Accueil.creer({ teinte: "#2f6f9f", photo: "../commun/photos/a-fond.jpg", nom: JEU, phrase: "Roule, sabote, et réplique au bon moment.", detail: `De ${MIN} à ${MAX} joueurs`,
    boutons: [{ icone: "chacun", texte: "Un téléphone chacun", detail: "Ensemble ou à distance", action: jouer, fort: true }, Essai.bouton()],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les cartes", action: cartes }] }));
}
function regles() {
  const classique = E()?.camps ? !E().rapide : !memo.rapide;
  ouvrir(el("h2", {}, "Comment jouer"), Accueil.regles(["Le premier qui fait pile le nombre de kilomètres prévu gagne.",
    "À ton tour, tu as une carte de plus. Tu en joues une, ou tu en jettes une.",
    "Les bornes te font avancer. Les attaques arrêtent quelqu'un qui roule. Les parades te font repartir.",
    "On t'attaque et tu as la bonne botte ? Touche « Coup fourré » avant la fin du temps : l'attaque est annulée et c'est à toi de jouer."]),
    el("p", { class: "doux" }, classique ? "Règles classiques : il faut un feu vert pour démarrer, et encore un après chaque réparation." : "Règles rapides : tu roules dès le départ, et une réparation suffit pour repartir."),
    bouton("Voir les cartes", cartes), bouton("Compris", () => fenetre.close(), "fort"));
}
function cartes() {
  const ligne = (img, nom, texte) => el("li", {}, image(img), el("div", {}, el("b", {}, nom), el("small", {}, texte)));
  const paires = [["accident", "reparation", "as"], ["panne", "essence", "citerne"], ["crevaison", "roue", "increvable"], ["feu", "vert", "prioritaire"], ["limite", "finlimite", "prioritaire"]];
  ouvrir(el("h2", {}, "Les cartes"), el("div", { class: "paires" }, el("b", {}, "Attaque"), el("b", {}, "Parade"), el("b", {}, "Botte"), paires.flat().map(t => el("div", {}, image(t), el("small", {}, C[t].nom)))),
    el("ul", { class: "liste lexique" }, ligne("prioritaire", "Une botte protège toute la partie", "Il n'y en a qu'une de chaque. La poser te fait rejouer."), ligne("limite", "Limite à 50", "Tu roules encore, mais avec les bornes de 25 et 50 km seulement."), ligne("k200", "200 km", "Deux au maximum par voiture.")),
    bouton("Fermer", () => fenetre.close(), "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
const BUTS = [500, 700, 1000];
// Nombre de tours mesuré avec les bots, pour annoncer une durée : [500, 700, 1000 km]. À peu près 8 secondes par tour.
const TOURS = { solo: { 2: [50, 65, 88], 3: [76, 113, 154], 4: [70, 106, 169], 5: [90, 129, 266], 6: [96, 170, 321] }, equipes: { 4: [40, 48, 70], 6: [66, 105, 135] } };
let duos = [];
const enEquipe = n => memo.mode === "equipes" && (n === 4 || n === 6);
const butDe = n => memo.but ?? (n < 3 || enEquipe(n) ? 1000 : n < 5 ? 700 : 500);
const minutes = (n, k) => Math.max(5, Math.round(TOURS[enEquipe(n) ? "equipes" : "solo"][Math.min(MAX, Math.max(MIN, n))][k] * (memo.rapide ? 8 : 9.6) / 60));
// Les équipes suivent les arrivées ; « Mélanger » les change.
function equipes(joueurs) {
  const ids = joueurs.map(j => j.id); duos = [...duos.filter(i => ids.includes(i)), ...ids.filter(i => !duos.includes(i))];
  return Array.from({ length: Math.floor(duos.length / 2) }, (_, i) => duos.slice(i * 2, i * 2 + 2));
}
function options(zone, salon) {
  const puce = (actif, onclick, ...texte) => el("button", { type: "button", class: "puce", "aria-pressed": String(actif), onclick }, texte);
  const regler = champs => { Object.assign(memo, champs); garder(); options(zone, salon); };
  const n = salon.joueurs.length, eq = memo.mode === "equipes", nom = id => salon.joueurs.find(j => j.id === id)?.pseudo ?? "?";
  zone.replaceChildren(...[
    el("h2", {}, "Qui roule avec qui"),
    el("div", { class: "puces egales" }, puce(!eq, () => regler({ mode: "solo" }), "Chacun pour soi"), puce(eq, () => regler({ mode: "equipes" }), "Équipes de deux")),
    eq && !enEquipe(n) && el("p", { class: "doux" }, `Il faut être 4 ou 6 pour les équipes. À ${n}, ce sera chacun pour soi.`),
    eq && enEquipe(n) && el("div", { class: "duos" }, equipes(salon.joueurs).map((d, i) => el("p", {}, el("img", { src: voiture(i), alt: "" }), liste(d.map(nom))))),
    eq && enEquipe(n) && bouton("Mélanger les équipes", () => { duos = Moteur.melanger(duos); Sons.jouer("cartes"); options(zone, salon); }, "lien"),
    el("h2", {}, "Distance"),
    el("div", { class: "puces egales buts" }, BUTS.map((b, k) => puce(butDe(n) === b, () => regler({ but: b }), el("b", {}, `${b} km`), el("small", {}, `${minutes(n, k)} min environ`)))),
    el("h2", {}, "Règles"),
    el("div", { class: "puces egales" }, puce(memo.rapide, () => regler({ rapide: true }), "Rapides"), puce(!memo.rapide, () => regler({ rapide: false }), "Classiques")),
    el("p", { class: "doux" }, memo.rapide ? "On roule dès le départ, et une réparation suffit pour repartir." : "Il faut un feu vert pour démarrer, et encore un après chaque réparation."),
    el("h2", {}, "Temps par tour"),
    el("div", { class: "puces egales" }, [[0, "Libre"], [20, "20 s"], [40, "40 s"]].map(([d, t]) => puce(memo.duree === d, () => regler({ duree: d }), t)))].filter(Boolean));
}

/* ---------- Partie ---------- */
let s = null, arbitre = null, envoyees = {}, cle = "", vu = null, bilan = null, veille = null, entree = false, horloge = 0, choix = null, envoi = null, avant = [], table = null, popT = 0;
const E = () => s?.etat, fiche = id => s?.joueurs.find(j => j.id === id) ?? E()?.gens?.find(j => j.id === id) ?? { pseudo: "?" };
const nom = id => id === s.moi ? "Toi" : fiche(id).pseudo, avatar = (id, taille = "") => el("span", { class: "av " + taille }, Compte.avatar(fiche(id)));
const nomCamp = c => liste(c.membres.map(id => id === s.moi ? "toi" : fiche(id).pseudo));
const rate = e => { console.warn(e); signaler(Salon.phrase(e)); };
const monCamp = e => Moteur.campDe(e, s.moi), maMain = e => s.prive?.id === e.id ? s.prive.main : [];
const presents = () => s.joueurs.map(j => j.id);

// Les réglages dans la salle d'attente, avec la TV en premier.
function reglagesSalon(place, salon) {
  salon.tele = Tele.lier(salon); const zone = el("div", { class: "options" }), tv = salon.essai ? parent === window && bouton("Avec une TV simulée", () => { location.href = "../commun/essai.html?jeu=a-fond"; }) : el("p", { class: "doux", role: "status" });
  place.replaceChildren(...[tv, zone].filter(Boolean)); place.classList.add("options"); options(zone, salon);
  salon.ecouter("joueurs", () => { if (zone.isConnected) options(zone, salon); });
  if (!salon.essai) salon.tele.quand("tv", ({ lien }) => tv.replaceChildren(...(lien === "absente" ? ["Avec une TV, si vous voulez : ouvre ", el("b", {}, Salon.adresseTV), " dessus et entre le code ", el("b", {}, salon.code), "."] : [el("b", {}, "La TV est reliée.")])));
}
async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "a-fond", titre: JEU, min: MIN, max: MAX, tv: true, reglages: reglagesSalon }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; s.tele ??= Tele.lier(s); arbitre = null; preparer();
  s.tele.quand("message", recevoir);
  s.ecouter("attente", preparer); s.ecouter("lancement", () => { preparer(); suivre(); });
  s.ecouter("etat", suivre); s.ecouter("prive", suivre); s.ecouter("canaux", suivre);
  s.ecouter("hote", () => { arbitre = null; envoyees = {}; suivre(); }); s.ecouter("joueurs", suivre);
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Un téléphone chacun » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", () => fenetre.close(), "fort")); });
  clearInterval(horloge); horloge = setInterval(battre, 200); eveil();
}
function vider() { cle = ""; vu = null; bilan = null; arbitre = null; envoyees = {}; choix = null; envoi = null; avant = []; table = null; clearTimeout(popT); document.querySelector(".pop")?.remove(); if (fenetre.open) fenetre.close(); }
function quitterEcran() { clearInterval(horloge); vider(); veille?.release?.().catch(() => {}); veille = null; accueil(); }
function preparer() { vider(); montrer(JEU, el("div", { class: "vide" }, el("img", { class: "objet", src: "../commun/objets/a-fond.png", alt: "" }), el("p", {}, "On distribue les cartes…"))); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
document.getElementById("retour").onclick = ev => {
  if (!s) return; ev.preventDefault();
  Aides.partie([{ texte: "Les règles", action: regles }, { texte: "Les cartes", action: cartes },
    s.estHote && E()?.phase && { texte: "Terminer la partie", detail: "Tout le monde revient dans la salle d'attente.", action: () => s.rejouer().catch(rate), sur: true },
    { texte: "Quitter", detail: "Les autres continuent sans toi, et tu ne pourras pas revenir avant la prochaine partie.", sur: true, action: () => { const p = s; s = null; p.quitter(); quitterEcran(); } }]);
};

/* ---- Côté hôte */
function secret() {
  if (!s?.estHote || !E()?.id) return null;
  if (arbitre?.id !== E().id) arbitre = s.canaux.arbitre?.id === E().id ? structuredClone(s.canaux.arbitre) : null;
  return arbitre;
}
// Chaque main ne part que chez son joueur, et seulement quand elle a changé.
function publier(etat) {
  const prives = {}; for (const id of presents()) { const t = JSON.stringify(arbitre.mains[id] ?? null); if (arbitre.mains[id] && envoyees[id] !== etat.id + t) { envoyees[id] = etat.id + t; prives[id] = { id: etat.id, main: arbitre.mains[id] }; } }
  s.tele?.ecrire(etat, { leger: true }); // la TV et les téléphones reliés d'abord, sans attendre Firestore
  return s.ecrireTout({ etat, prives, canaux: { arbitre: { membres: [], data: structuredClone(arbitre) } } }).catch(rate);
}
function demarrer() {
  const n = s.joueurs.length, p = Moteur.creer({ gens: s.joueurs, but: butDe(n), duree: memo.duree, rapide: memo.rapide, camps: enEquipe(n) ? equipes(s.joueurs) : undefined, maintenant: s.maintenant() });
  arbitre = p.arbitre; envoyees = {}; publier(p.etat);
}
// La réplique dure plus longtemps si quelqu'un passe par le réseau lent.
const ctx = () => ({ presents: presents(), maintenant: s.maintenant(), contre: s.joueurs.some(j => s.tele?.lienDe(j.id) !== "direct") ? 7500 : Moteur.CONTRE });
// Change l'état puis l'envoie. agir reçoit une copie : rien ne bouge si elle renvoie false. Un nouvel hôte peut attendre un instant les données secrètes.
async function changer(agir) {
  for (let i = 0; i < 60 && s?.estHote && !secret(); i++) await pause(150);
  const a = secret() && structuredClone(arbitre); if (!a) return; const e = structuredClone(E());
  if (agir(e, a) !== false) { arbitre = a; return publier(e); }
}
function recevoir({ de, type, data }) {
  data ??= {};
  if (type === "jouer") return changer((e, a) => Moteur.jouer(e, a, de, data, ctx()));
  if (type === "jeter") return changer((e, a) => Moteur.defausser(e, a, de, data, ctx()));
  if (type === "contrer") return changer((e, a) => Moteur.contrer(e, a, de, data, ctx()));
}
// Le temps de réplique, le temps par tour et ceux qui sont partis : c'est l'hôte qui s'en occupe.
function arbitrer(e) {
  if (!secret() || !s.joueurs.some(j => j.moi)) return; const h = s.maintenant(), la = presents();
  if (e.phase === "contre") { if (h > e.contre.finA + 400) changer((x, a) => Moteur.laisserPasser(x, a, { n: e.n }, ctx())); return; }
  if (e.phase !== "jeu") return;
  if (!la.includes(e.tour) || e.camps.filter(c => c.membres.some(m => la.includes(m))).length < 2) return changer((x, a) => x.n === e.n ? Moteur.suivant(x, a, ctx()) : false);
  if (e.finA && h > e.finA + 1000) changer((x, a) => { if (x.n !== e.n) return false; const c = Moteur.conseil(x, x.tour, a.mains[x.tour]); return c.jeter !== undefined ? Moteur.defausser(x, a, x.tour, { n: x.n, carte: c.jeter }, ctx()) : Moteur.jouer(x, a, x.tour, { n: x.n, ...c }, ctx()); });
}
function battre() {
  const e = E(); if (!s || s.phase !== "jeu" || !e?.camps) return;
  const jauge = scene.querySelector(".jauge i");
  if (jauge) { const fin = e.phase === "contre" ? e.contre.finA : e.finA, total = e.phase === "contre" ? Moteur.CONTRE : e.duree * 1000, reste = fin ? Math.max(0, fin - s.maintenant()) : 0; jauge.style.transform = `scaleX(${fin ? Math.min(1, reste / total) : 0})`; if (e.phase === "jeu" && fin && e.tour === s.moi) Sons.decompte(e.id + e.n, reste < 5500 ? Math.ceil(reste / 1000) : 99); }
  if (envoi && Date.now() > envoi.t) { envoi = null; peindre(e); }
  if (s.estHote) arbitrer(e);
}

/* ---- Écrans */
function suivre() {
  if (!s || s.phase !== "jeu") return;
  const e = E();
  if (!e?.camps) { if (s.estHote && s.joueurs.some(j => j.moi)) demarrer(); return; }
  if (e.phase === "fin") { if (cle !== e.id + "fin") { cle = e.id + "fin"; fin(e); } return piedFin(); }
  if (cle !== e.id) { cle = e.id; vu = null; avant = []; dresser(e); }
  if (vu !== e.n) { const neuf = vu !== null; vu = e.n; choix = null; envoi = null; if (neuf) raconter(e); if (e.phase === "jeu" && e.tour === s.moi) { Sons.jouer("nouvelle", { volume: .6 }); } }
  peindre(e);
}
// La table est montée une fois ; ensuite seules les choses qui changent bougent, pour que les voitures glissent.
function dresser(e) {
  const i = monCamp(e), autres = e.camps.map((_, k) => k).filter(k => k !== i);
  table = { autres: el("div", { class: "autres n" + autres.length }), pins: {}, moi: el("img", { class: "auto", src: voiture(Math.max(0, i)), alt: "" }), km: el("b", {}), etat: el("div", { class: "etat" }), fil: el("p", { class: "fil", role: "status" }), main: el("div", { class: "main" }), bas: el("div", { class: "bas" }) };
  const piste = el("div", { class: "piste", "aria-hidden": "true" }, autres.map((k, r) => table.pins[k] = el("i", { class: "pin", style: `--c:#${VOITURES[k]};margin-left:${4 + r * 9}px` })), table.moi);
  montrer("", table.autres, el("section", { class: "tableau" }, piste, el("div", { class: "compteur" }, el("p", {}, table.km, el("span", {}, ` / ${e.but} km`)), table.etat)), table.fil, table.main, table.bas);
}
const place = (km, but) => 4 + 82 * km / but;
const ARRET = { feu: "Feu rouge", accident: "Accident", panne: "Panne sèche", crevaison: "Crevaison" };
function raisonArret(e, c) { return c.arret ? [c.arret, c.arret === "feu" && !e.rapide ? "Attend un feu vert" : ARRET[c.arret]] : null; }
function badges(e, c, court) {
  const a = raisonArret(e, c);
  return [a && el("span", { class: "badge stop" }, image(a[0]), court ? null : a[1]), c.limite && el("span", { class: "badge stop" }, image("limite"), court ? null : "Limite à 50"), !a && !c.limite && !court && el("span", { class: "badge roule" }, "Tu roules"),
    ...c.bottes.map(t => el("span", { class: "badge botte", title: C[t].nom }, image(t)))].filter(Boolean);
}
function peindre(e) {
  if (!table?.main.isConnected) return;
  const i = monCamp(e), moi = e.camps[i], tour = e.phase === "jeu" && e.tour === s.moi, main = maMain(e), t = choix !== null && main.includes(choix) ? Moteur.type(choix) : null, cibles = t && C[t].famille === "attaque" && tour ? Moteur.cibles(e, s.moi, t) : [];
  titre.textContent = e.phase === "contre" ? "Attaque !" : tour ? "À toi de jouer" : `Au tour de ${fiche(e.tour).pseudo}`;
  // Les adversaires
  table.autres.replaceChildren(...e.camps.map((c, k) => k).filter(k => k !== i).map(k => {
    const c = e.camps[k], vise = cibles.includes(k), dit = [c.arret && raisonArret(e, c)[1], c.limite && "Limite à 50", ...c.bottes.map(b => C[b].nom)].filter(Boolean);
    const b = el("button", { type: "button", class: `camp${c.membres.includes(e.tour) ? " joue" : ""}${vise ? " vise" : ""}${t && C[t].famille === "attaque" && !vise && tour ? " hors" : ""}`, style: `--c:#${VOITURES[k]}`, "aria-label": `${nomCamp(c)}, ${c.km} km${dit.length ? ", " + dit.join(", ") : ""}${vise ? ". Attaquer" : ""}`, onclick: () => vise ? envoyer("jouer", { carte: choix, vers: k }) : detail(e, c) },
      el("span", { class: "tetes" }, c.membres.map(m => avatar(m, "mini"))), el("span", { class: "qui" }, el("b", {}, c.membres.map(m => fiche(m).pseudo).join(" et ")), el("span", {}, el("strong", {}, c.km), " km")), el("span", { class: "badges" }, badges(e, c, true)));
    table.pins[k].style.left = place(c.km, e.but) + "%"; return b;
  }));
  // Ma voiture
  if (moi) { table.moi.style.left = place(moi.km, e.but) + "%"; table.moi.classList.toggle("arretee", !!moi.arret); if (table.km.textContent !== String(moi.km)) compter(table.km, moi.km); table.etat.replaceChildren(...badges(e, moi)); }
  table.fil.textContent = phrase(e);
  // Ma main
  const rep = Moteur.reponse(e, s.moi, main), neuves = avant.length ? main.filter(k => !avant.includes(k)) : [];
  table.main.replaceChildren(...main.map(k => {
    const x = C[Moteur.type(k)], non = Moteur.refus(e, s.moi, Moteur.type(k));
    return el("button", { type: "button", class: `jc ${x.famille}${non ? " non" : ""}${neuves.includes(k) ? " neuve" : ""}${envoi?.carte === k ? " part" : ""}`, "aria-pressed": String(choix === k), disabled: !!envoi, "aria-label": x.nom + (non ? ". " + non : ""), onclick: () => { choix = choix === k ? null : k; Sons.jouer("carte", { volume: .5 }); peindre(E()); } }, image(Moteur.type(k)), el("b", {}, x.nom));
  }));
  avant = main; table.main.classList.toggle("dort", !tour && rep === undefined);
  // En bas : ce qu'on peut faire
  const barre = (e.phase === "contre" || e.duree > 0) && el("div", { class: "jauge" + (e.phase === "contre" ? " vite" : "") }, el("i"));
  const dire = x => el("p", {}, x);
  let bas;
  if (envoi) bas = [dire("…")];
  else if (e.phase === "contre") {
    const touche = e.contre.camp === i;
    bas = rep !== undefined ? [bouton("Coup fourré !", () => envoyer("contrer", { carte: rep }), "fort fourre")] : [dire(touche ? "Pas de botte pour ça. Aïe." : e.contre.de === s.moi ? `${nomsCamp(e, e.contre.camp)} peut répliquer…` : `${nomsCamp(e, e.contre.camp)} va répliquer ?`)];
  } else if (!tour) bas = [dire(choix !== null && t ? C[t].nom + (Moteur.refus(e, s.moi, t) ? ". " + Moteur.refus(e, s.moi, t) : "") : `${fiche(e.tour).pseudo} choisit une carte…`)];
  else if (!t) bas = [dire(main.length && main.every(k => Moteur.refus(e, s.moi, Moteur.type(k))) ? "Rien à jouer : choisis une carte à jeter." : "Choisis une carte.")];
  else {
    const x = C[t], non = Moteur.refus(e, s.moi, t), jeter = x.famille !== "botte" && bouton("Jeter", () => envoyer("jeter", { carte: choix }), non ? "fort" : "");
    const faire = non ? null : x.famille === "attaque" ? cibles.length === 1 ? bouton(`Attaquer ${nomsCamp(e, cibles[0])}`, () => envoyer("jouer", { carte: choix, vers: cibles[0] }), "fort") : dire("Touche ta cible, en haut.")
      : bouton(x.famille === "borne" ? `Avancer de ${x.km} km` : x.famille === "botte" ? "Poser et rejouer" : t === "vert" ? "Passer au vert" : t === "finlimite" ? "Lever la limite" : "Réparer", () => envoyer("jouer", { carte: choix }), "fort");
    bas = [non && dire(non), el("div", { class: "actions" }, [faire, jeter].filter(Boolean))].filter(Boolean);
  }
  table.bas.replaceChildren(...[barre, ...bas].filter(Boolean)); battreJauge(e);
}
function battreJauge(e) { const j = scene.querySelector(".jauge i"); if (!j) return; const f = e.phase === "contre" ? e.contre.finA : e.finA; j.style.transform = `scaleX(${f ? Math.min(1, Math.max(0, f - s.maintenant()) / (e.phase === "contre" ? Moteur.CONTRE : e.duree * 1000)) : 0})`; }
const nomsCamp = (e, k) => k === monCamp(e) && e.camps[k].membres.length < 2 ? "toi" : liste(e.camps[k].membres.map(id => id === s.moi ? "toi" : fiche(id).pseudo));
// Le compteur défile jusqu'au nouveau kilométrage.
function compter(x, vers) {
  const de = Number(x.textContent) || 0, t0 = performance.now(); if (!x.textContent || matchMedia("(prefers-reduced-motion:reduce)").matches) { x.textContent = vers; return; }
  x.dataset.vers = vers; (function pas(t) { if (x.dataset.vers !== String(vers)) return; const p = Math.min(1, (t - t0) / 700); x.textContent = Math.round(de + (vers - de) * Math.max(0, p)); if (p < 1) requestAnimationFrame(pas); })(t0);
}
function envoyer(type, data) {
  const e = E(); if (envoi) return; envoi = { carte: data.carte, t: Date.now() + 5000 }; Sons.jouer("envoye", { volume: .6 }); peindre(e);
  s.agir(type, { n: e.n, ...data }).catch(x => { envoi = null; rate(x); peindre(E()); });
}
function detail(e, c) {
  ouvrir(el("h2", {}, c.membres.map(m => fiche(m).pseudo).join(" et ")), el("p", { class: "doux" }, `${c.km} km sur ${e.but}. ${pl(c.membres.reduce((n, m) => n + e.mains[m], 0), "carte")} en main.`),
    el("ul", { class: "liste lexique" }, [raisonArret(e, c)?.slice(), c.limite && ["limite", "Limite à 50"], ...c.bottes.map(t => [t, `${C[t].nom}, protégé jusqu'à la fin`])].filter(Boolean).map(([img, x]) => el("li", {}, image(img), el("b", {}, x)))), !c.arret && !c.limite && el("p", {}, "Roule sans souci."), bouton("Fermer", () => fenetre.close(), "fort"));
}

/* ---- Ce qui vient de se passer */
const QUELLE = { accident: "un accident", panne: "une panne sèche", crevaison: "une crevaison", feu: "un feu rouge", limite: "une limite à 50" };
function phrase(e) {
  const d = e.dernier, k = monCamp(e); if (!d && e.equipes && k >= 0) return `Tu roules avec ${liste(e.camps[k].membres.filter(m => m !== s.moi).map(m => fiche(m).pseudo))}. Chacun garde ses cartes.`;
  if (!d) return e.rapide ? `C'est parti ! ${e.but} km, pile.` : "Il faut un feu vert pour démarrer.";
  const moi = d.de === s.moi, q = moi ? "Tu" : fiche(d.de).pseudo, a = (x, y) => `${q} ${moi ? x : y}`;
  if (d.quoi === "borne") return a("avances", "avance") + ` de ${C[d.carte].km} km.`;
  if (d.quoi === "parade") return a("joues", "joue") + ` ${C[d.carte].nom}.`;
  if (d.quoi === "botte") return a("poses", "pose") + ` une botte : ${C[d.carte].nom}. ` + (moi ? "Tu rejoues !" : "Encore à jouer !");
  if (d.quoi === "jette") return a("jettes", "jette") + ` ${C[d.carte].nom}.`;
  if (d.quoi === "fourre") return `Coup fourré ! ` + a("avais", "avait") + ` ${C[d.carte].nom}.`;
  return a("colles", "colle") + ` ${QUELLE[d.carte]} à ${nomsCamp(e, d.vers)}.`;
}
const BRUIT = { accident: "choc", panne: "enraye", crevaison: "pneus", feu: "klaxon", limite: "sirene" };
function raconter(e) {
  const d = e.dernier; if (!d || d.n !== e.n) return; // un tour passé ou une réplique finie ne raconte rien de neuf
  const contre = monCamp(e) === d.vers;
  if (d.quoi === "borne") Sons.commun("elan"); else if (d.quoi === "parade") Sons.commun(d.carte === "vert" ? "depart" : "recharge"); else if (d.quoi === "botte") Sons.commun("bonus"); else if (d.quoi === "jette") Sons.commun("glisse", { volume: .5 });
  if (d.quoi === "attaque") { contre ? Sons.jouer(BRUIT[d.carte]) : Sons.commun(BRUIT[d.carte], { volume: .6 }); if (contre) { pop(d.carte, C[d.carte].nom, `Merci ${fiche(d.de).pseudo}`, "mal"); try { navigator.vibrate?.([80, 50, 120]); } catch {} } }
  if (d.quoi === "fourre") { Sons.commun("revele"); Sons.commun("applaudir", { volume: .4, dans: .3 }); pop(d.carte, "Coup fourré !", d.de === s.moi ? `${C[d.attaque].nom} annulé` : `${fiche(d.de).pseudo} avait ${C[d.carte].nom}`, "or"); }
}
function pop(img, grand, petit, classe) {
  document.querySelector(".pop")?.remove(); clearTimeout(popT); const p = el("div", { class: "pop " + classe, "aria-hidden": "true" }, image(img), el("b", {}, grand), el("span", {}, petit)); document.body.append(p); popT = setTimeout(() => p.remove(), 1700);
}

/* ---- La fin */
function fin(e) {
  clearTimeout(popT); document.querySelector(".pop")?.remove(); if (fenetre.open) fenetre.close();
  const gagne = e.gagnants.includes(s.moi); Sons.fin(e.id, e.gens.some(j => j.id === s.moi) ? gagne : undefined);
  if (memo.comptee !== e.id) {
    memo.comptee = e.id; garder();
    if (e.gens.some(j => j.id === s.moi)) { Compte.terminer(JEU, gagne, { points: e.camps[monCamp(e)].km }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } }
  }
  const g = e.camps[e.gagnant], pile = g.km === e.but, noms = liste(g.membres.map(id => fiche(id).pseudo));
  table = { bas: el("div", { class: "bas" }) };
  montrer("Arrivée", el("div", { class: "podium" }, el("img", { class: "gagne", src: voiture(e.gagnant), alt: "" }), el("div", {}, g.membres.map(id => avatar(id, g.membres.length > 1 ? "grand" : "geant")))),
    el("h2", { class: "centre" }, gagne ? g.membres.length > 1 ? `Victoire pour ${noms}` : "Tu passes la ligne en premier" : pile ? `${noms} ${g.membres.length > 1 ? "passent" : "passe"} la ligne en premier` : `${noms} ${g.membres.length > 1 ? "sont allés" : "est allé"} le plus loin`),
    el("ol", { class: "liste final" }, Moteur.classement(e).map(k => {
      const c = e.camps[k], n = q => c.membres.reduce((x, m) => x + e.comptes[m][q], 0), dit = [n("attaques") && pl(n("attaques"), "attaque"), n("fourres") && (n("fourres") > 1 ? `${n("fourres")} coups fourrés` : "1 coup fourré"), c.bottes.length && pl(c.bottes.length, "botte")].filter(Boolean);
      return el("li", { class: k === e.gagnant ? "gagnant" : "" }, el("span", { class: "tetes" }, c.membres.map(m => avatar(m, c.membres.length > 1 ? "mini" : ""))), el("div", {}, el("b", {}, liste(c.membres.map(m => nom(m)))), el("small", {}, dit.length ? liste(dit) : "Conduite très sage")), el("strong", {}, `${c.km} km`));
    })), bilan, table.bas);
}
function piedFin() {
  if (!table?.bas.isConnected || table.bas.dataset.hote === String(s.estHote)) return; table.bas.dataset.hote = s.estHote;
  table.bas.replaceChildren(s.estHote ? bouton("Rejouer", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; rate(x); }); }, "fort") : el("p", {}, `${fiche(s.hote).pseudo} peut relancer une partie.`));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
