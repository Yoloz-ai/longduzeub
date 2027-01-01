// « Pied au plancher » sur les téléphones : accueil, options, main de cartes (écran couché), fin de partie.
// Avec une TV, le plateau est dessus et le téléphone montre la main. Sans TV, le plateau est aussi sur chaque téléphone : on peut jouer à distance.
{
const JEU = "Pied au plancher", MAX = 6, CLE = "longduzeub.pied-au-plancher", PHOTO = "../commun/photos/pied-au-plancher.jpg";
const scene = document.getElementById("scene"), fenetre = document.getElementById("fenetre"), racine = document.documentElement.classList;
let memo = { but: 1000, comptee: "", ici: false, inverse: false };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch {} };

function el(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null && x !== false)); return e;
}
const bouton = (texte, onclick, classe = "", plus = {}) => el("button", { type: "button", class: "btn " + classe, onclick, ...plus }, texte);
function ouvrir(...contenu) { fenetre.replaceChildren(...contenu.flat().filter(Boolean)); if (!fenetre.open) fenetre.showModal(); fenetre.scrollTop = 0; }
const fermer = () => { if (fenetre.open) fenetre.close(); };
fenetre.onclick = e => { if (e.target === fenetre) fermer(); };
function montrer(...contenu) { scene.replaceChildren(...contenu.flat().filter(Boolean)); scrollTo(0, 0); }
const objet = c => `images/carte-${c}.png`, carteDe = (c, classe) => { const d = el("template"); d.innerHTML = dessinCarte(c, classe); return d.content.firstChild; };

/* ---------- Accueil ---------- */
function accueil() {
  montrer(Accueil.creer({ teinte: "#1f5a8a", photo: PHOTO, nom: JEU, phrase: "Pose tes kilomètres, mets les autres en panne, et arrive pile à la borne.", detail: `De 2 à ${MAX} joueurs, avec ou sans TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Ensemble ou chacun chez soi", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les cartes", action: catalogue }, { texte: "Sur la TV", action: () => aideTV() }] }));
}
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles([
    { image: objet("vert"), texte: "Il faut un feu vert pour démarrer." }, { image: objet("km"), texte: "Pose des kilomètres. Le premier pile à l'arrivée gagne." },
    { image: objet("accident"), texte: "Attaque ceux qui roulent : accident, panne, crevaison, feu rouge, limite à 50." }, { image: objet("as"), texte: "Un joker te protège d'une attaque pour toute la partie." }]),
  Accueil.regles(["À ton tour, tu reçois une carte, puis tu en poses une ou tu en jettes une.",
    "Arrêté par une attaque ? Pose la bonne parade, puis un feu vert pour repartir.",
    "Limité à 50, tu peux encore poser des 25 et des 50.",
    "Deux 200 km au plus par partie. Et pas question de dépasser l'arrivée : il faut tomber pile.",
    "Après un joker, tu reçois une carte et tu rejoues.",
    "Contre-pied : si on t'attaque alors que tu as le bon joker en main, pose-le tout de suite. L'attaque est annulée et c'est à toi de jouer.",
    "Quand la pioche est vide, on remélange les cartes déjà jouées, sans les attaques.",
    "Trop long à jouer ? Au bout de 45 secondes, l'ordinateur joue pour toi."]), bouton("Compris", fermer, "fort"));
}
function catalogue() {
  const rang = (titre, aide, type) => [el("h2", {}, titre), el("p", { class: "doux" }, aide), el("ul", { class: "catalogue" }, Object.keys(Cartes).filter(c => Cartes[c].type === type).map(c => el("li", {}, carteDe(c), el("span", {}, Cartes[c].aide ?? "", el("small", {}, `${Cartes[c].n} dans le jeu`)))))];
  ouvrir(rang("Les kilomètres", "Pour avancer, quand tu roules.", "km"), rang("Les attaques", "À poser sur un adversaire.", "attaque"), rang("Les parades", "Pour repartir.", "parade"), rang("Les jokers", "Une protection jusqu'à la fin.", "joker"), bouton("Fermer", fermer, "fort"));
}
function aideTV(code) {
  ouvrir(el("h2", {}, "Le plateau sur la TV"), el("ol", { class: "etapes" }, el("li", {}, "Ouvre le navigateur Internet de la TV, ou branche un ordinateur dessus."), el("li", {}, "Tape cette adresse : ", el("b", { class: "adresse" }, Salon.adresseTV)), el("li", {}, code ? ["Sur la TV, choisis « Taper le code » et entre ", el("b", {}, code), "."] : "Touche « Jouer » ici, puis entre le code affiché par la TV.")),
    el("p", { class: "doux" }, "Sans TV, le plateau s'affiche sur chaque téléphone ou ordinateur."), code && el("a", { class: "btn lien", href: new URL("tv.html?code=" + code, location.href).href, target: "_blank" }, "Ouvrir le grand écran sur cet appareil"), bouton("Fermer", fermer, "fort"));
}

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
let s = null, L = null, ecran = null, parts = {}, plateau = null, cle = "", recue = null, choisie = -1, envoye = 0, vuCoup = "", entree = false, veille = null, bilan = null, bilanDe = "", suspense = "", minuterie = 0, arrivee = 0;
const E = () => L?.etat ?? {}, duGroupe = () => E().gens?.some(g => g.id === s.moi), nom = id => E().gens?.find(g => g.id === id)?.pseudo ?? "?", surTV = () => L.lienTV !== "absente" && !memo.ici;
function options(zone, salon) {
  L = Tele.lier(salon); zone.classList.add("options");
  function dessiner() {
    if (!zone.isConnected && zone.dataset.vu) return; zone.dataset.vu = 1; const tv = L.lienTV !== "absente";
    zone.replaceChildren(el("button", { type: "button", class: "etat-tv" + (tv ? " oui" : ""), onclick: () => aideTV(salon.code) }, el("i"), el("span", {}, el("b", {}, tv ? "La TV est reliée" : "Sans TV pour l'instant"), el("small", {}, tv ? "Le plateau sera sur le grand écran." : "Le plateau s'affichera chez chacun, même à distance."))),
      el("h2", {}, "Distance"), Aides.formules([{ nom: "Rapide", detail: "500 km", valeurs: { but: 500 } }, { nom: "Normale", detail: "1000 km", valeurs: { but: 1000 } }], memo, v => { Object.assign(memo, v); garder(); dessiner(); }));
  }
  dessiner(); const arret = L.quand("tv", dessiner), f = salon.ecouter("phase", p => { if (p === "jeu") { arret(); setTimeout(() => f()); } });
}

/* ---------- Partie ---------- */
async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "pied-au-plancher", titre: JEU, min: 2, max: MAX, tv: true, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); commencer(); Hote.brancher(s, L);
  s.ecouter("attente", ranger); s.ecouter("lancement", commencer); s.ecouter("hote", () => { lancer(); suivre(); }); s.ecouter("joueurs", () => suivre()); s.ecouter("prive", suivre); s.ecouter("canaux", () => {});
  L.quand("etat", suivre); L.quand("tv", suivre);
  L.quand("message", m => { if (m.type === "main" && m.de === s.hote) { recue = m.data; suivre(); } else Hote.recevoir(m); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", fermer, "fort")); });
  eveil(); clearInterval(minuterie); minuterie = setInterval(compter, 250);
}
const lancer = encore => { if (s?.estHote && s.phase === "jeu" && (!E().n || encore)) Hote.lancer(memo.but); };
function commencer() { cle = vuCoup = ""; recue = null; lancer(); suivre(); }
function ranger() { Aides.pause(); cle = ""; retirer(); fermer(); montrer(el("p", { class: "attente" }, "L'hôte prépare la partie…")); }
function retirer() { plateau?.arreter(); plateau = null; ecran?.remove(); ecran = null; racine.remove("en-jeu", "debout", "inverse", "sur-tele"); try { parent.essaiPaysage?.(false); } catch {} }
// La main se joue téléphone couché. S'il reste debout (rotation bloquée), c'est la page qui tourne.
function coucher() {
  if (!ecran) return; const debout = innerWidth < innerHeight, long = Math.max(innerWidth, innerHeight), court = Math.min(innerWidth, innerHeight);
  racine.toggle("debout", debout); racine.toggle("inverse", debout && memo.inverse); const u = Math.max(.72, Math.min(1.9, court / 390, long / 760)); ecran.style.setProperty("--u", u + "px");
  if (plateau) { plateau.arreter(); poserPlateau(u); const e = E(); if (e.j) { plateau.etat(e); plateau.suivre(vise(e)); } }
}
function poserPlateau(u) { plateau = Plateau.creer(parts.fond, { petit: true, zoom: 1.35, haut: 68 * u, bas: 176 * u }); }
addEventListener("resize", coucher);
function poser() {
  retirer(); montrer(); racine.add("en-jeu"); const retour = el("button", { type: "button", class: "rondelle", "aria-label": "Règles, pause, quitter", onclick: feuille }); retour.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  parts = { fond: el("div", { class: "fond" }), gens: el("div", { class: "gens" }), coup: el("div", { class: "coup", "aria-live": "polite" }), mot: el("div", { class: "mot" }), main: el("div", { class: "main" }), contre: el("div", { class: "contre", hidden: true }) };
  ecran = el("div", { class: "ecran" }, parts.fond, parts.coup, el("div", { class: "haut-jeu" }, retour, parts.gens), parts.mot, parts.main, parts.contre);
  ecran.classList.toggle("avec-tv", surTV()); try { if (s?.essai && parent.essaiPaysage && surTV()) { parent.essaiPaysage(true); racine.add("sur-tele"); } } catch {}
  document.body.append(ecran); if (!surTV()) poserPlateau(1); coucher();
}
function quitterEcran() { clearInterval(minuterie); Aides.pause(); Hote.arreter(); cle = ""; retirer(); veille?.release?.().catch(() => {}); veille = null; fermer(); accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
function feuille() {
  const e = E(), joue = e.phase === "jeu";
  Aides.partie([{ texte: "Les règles", action: regles }, { texte: "Les cartes", detail: "Ce que fait chacune.", action: catalogue },
    L.lienTV !== "absente" && { texte: memo.ici ? "Voir le plateau sur la TV" : "Voir le plateau ici aussi", detail: memo.ici ? "Le téléphone ne garde que ta main." : "Si tu ne vois pas la TV.", action: () => { memo.ici = !memo.ici; garder(); cle = vuCoup = ""; suivre(); } },
    racine.contains("debout") && { texte: "Retourner l'écran", detail: "Pour tenir le téléphone de l'autre côté.", action: () => { memo.inverse = !memo.inverse; garder(); coucher(); } },
    s.estHote && joue && !e.pause && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => Hote.pause(true) },
    s.estHote && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(x => ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer))) },
    { texte: "Quitter", detail: "L'ordinateur jouera à ta place.", sur: true, action: () => { const p = s; s = null; p?.quitter(); quitterEcran(); } }]);
}
document.getElementById("retour").onclick = e => { if (s) { e.preventDefault(); feuille(); } };

// Ma main : celle du message direct ou de la copie privée, la plus récente des deux.
const prive = e => [recue, s.prive].filter(p => p?.n === e.n).sort((a, b) => b.coup - a.coup)[0] ?? null;
const aMoi = e => e.phase === "jeu" && !e.pause && !e.suspens && e.tour === s.moi && envoye !== e.coup && prive(e)?.main.length > Moteur.MAIN;
const vise = e => e.suspens || e.ev?.type === "km" && L.maintenant() < arrivee ? e.suspens ? e.ev.sur : e.ev.de : e.tour;

function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e.n) return;
  Sons.partout(L.lienTV === "absente" && memo.ici); Aides.pause({ oui: !!e.pause, hote: s.estHote, reprendre: () => Hote.pause(false) });
  if (e.phase === "fin") return resultat(e);
  const mode = "jeu" + surTV(); if (cle !== mode) { cle = mode; fermer(); choisie = -1; poser(); }
  const coup = e.n + e.coup; if (vuCoup !== coup) { const neuf = vuCoup.startsWith(e.n); vuCoup = coup; choisie = -1; annoncer(e, neuf); if (e.tour === s.moi && !e.suspens && neuf) { Sons.jouer("carte"); try { navigator.vibrate?.(40); } catch {} } }
  plateau?.etat(e); plateau?.suivre(vise(e)); gens(e); main(e); mot(e); contre(e);
}
function annoncer(e, neuf) {
  parts.coup.replaceChildren(); if (!e.ev) return; const [t, d] = phraseCoup(e.ev, nom, s.moi); if (neuf) Sons.commun(sonCoup(e.ev));
  parts.coup.append(carteDe(e.ev.carte), el("span", {}, el("b", {}, t), el("small", {}, d))); parts.coup.classList.remove("vu"); void parts.coup.offsetWidth; parts.coup.classList.add("vu");
  if (e.ev.type === "km") { arrivee = L.maintenant() + 2300; setTimeout(() => plateau?.suivre(vise(E())), 2400); }
}
const ennuis = j => [j.etat !== "ok" && j.etat, j.limite && "limite"].filter(Boolean);
function gens(e) {
  const p = prive(e), c = aMoi(e) && p.main[choisie], cibles = c ? Moteur.cibles(e, s.moi, c) : [], i = e.ordre.indexOf(s.moi), ordre = i < 0 ? e.ordre : [...e.ordre.slice(i), ...e.ordre.slice(0, i)];
  parts.gens.replaceChildren(...ordre.map(id => {
    const g = e.gens.find(x => x.id === id), j = e.j[id], f = s.joueurs.find(x => x.id === id), cible = cibles.includes(id);
    const tete = f ? Compte.avatar(f) : el("span", { class: "rond" }, [...g.pseudo][0]); tete.style.borderColor = g.coul;
    return el(cible ? "button" : "div", { ...(cible && { type: "button", onclick: () => jouerCarte({ cible: id }), "aria-label": `Attaquer ${g.pseudo}` }), class: "joueur" + (id === s.moi ? " moi" : "") + (id === e.tour && !e.suspens ? " tour" : "") + (cible ? " cible" : "") }, tete, el("span", { class: "infos" }, el("b", {}, id === s.moi ? "Toi" : g.pseudo), el("i", {}, `${j.km} km`)),
      el("span", { class: "marques" }, ennuis(j).map(x => el("img", { src: objet(x), alt: Cartes[x].nom })), j.jokers.map(x => el("img", { class: "joker", src: objet(x), alt: Cartes[x].nom }))), el("em", { style: `width:${100 * j.km / e.but}%;background:${g.coul}` }));
  }));
}
let dessinee = "";
function main(e) {
  const p = prive(e), jouable = aMoi(e), c = JSON.stringify([e.n, p?.main, jouable, choisie, e.j[s.moi], e.coup]); if (dessinee === c && parts.main.childElementCount) return; const avant = parts.main.childElementCount; dessinee = c;
  parts.main.replaceChildren(...(p?.main ?? []).map((x, i) => { const b = el("button", { type: "button", class: "carte-main" + (i === choisie ? " choisie" : "") + (jouable && !Moteur.posable(e, s.moi, x) ? " non" : "") + (p.main.length > Moteur.MAIN && i === p.main.length - 1 && avant <= Moteur.MAIN ? " neuve" : ""), "aria-label": Cartes[x].nom, "aria-pressed": String(i === choisie), onclick: () => { if (!aMoi(E())) return; choisie = i === choisie ? -1 : i; Sons.jouer("carte"); const e = E(); gens(e); main(e); mot(e); } }, carteDe(x)); return b; }));
  parts.main.classList.toggle("repos", !jouable);
}
function mot(e) {
  const p = prive(e), c = aMoi(e) ? p?.main[choisie] : null; if (!p) return parts.mot.replaceChildren(el("span", {}, "Tu regardes cette partie."));
  if (!c) return parts.mot.replaceChildren(el("span", { class: aMoi(e) ? "fort-mot" : "" }, aMoi(e) ? "À toi ! Touche une carte." : e.suspens ? "L'attaque part…" : e.tour === s.moi ? "C'est posé." : `Au tour de ${nom(e.tour)}`), el("i", { class: "temps" }));
  const x = Cartes[c], cibles = Moteur.cibles(e, s.moi, c), non = x.type === "attaque" ? cibles.length ? "" : "Personne à attaquer pour l'instant." : Moteur.refus(e, s.moi, c);
  parts.mot.replaceChildren(...[el("span", {}, non || (x.type === "attaque" && cibles.length > 1 ? "Touche un joueur en haut." : x.aide || `Il te restera ${e.but - e.j[s.moi].km - x.km} km.`)),
    !non && (x.type !== "attaque" || cibles.length === 1) && bouton(x.type === "attaque" ? `Attaquer ${nom(cibles[0])}` : "Poser", () => jouerCarte(x.type === "attaque" ? { cible: cibles[0] } : {}), "fort"), bouton("Jeter", () => jouerCarte({ jeter: true })), el("i", { class: "temps" })].filter(Boolean));
}
function jouerCarte(plus) { const e = E(), c = prive(e)?.main[choisie]; if (!aMoi(e) || !c) return; envoye = e.coup; choisie = -1; L.envoyer("hote", "jouer", { coup: e.coup, carte: c, ...plus }); setTimeout(() => { if (envoye === E().coup && E().n === e.n) { envoye = 0; suivre(); } }, 5000); suivre(); }
// On m'attaque et j'ai le bon joker : quelques secondes pour le poser.
function contre(e) {
  const p = prive(e), oui = e.suspens && e.ev.sur === s.moi && p?.contre && p.coup === e.coup, d = parts.contre; if (!oui) { d.hidden = true; d.dataset.coup = ""; return; } if (d.dataset.coup === vuCoup) return; d.dataset.coup = vuCoup; d.hidden = false; const c = Moteur.joker(e.ev.carte);
  const repondre = v => { d.hidden = true; L.envoyer("hote", "contre", { coup: e.coup, oui: v }); };
  d.replaceChildren(carteDe(c, "grande"), el("div", {}, el("b", {}, `${nom(e.ev.de)} t'attaque !`), el("p", {}, `Tu as « ${Cartes[c].nom} ». Pose ce joker maintenant : l'attaque est annulée et c'est à toi.`), bouton("Contre-pied !", () => repondre(true), "fort"), bouton("Encaisser", () => repondre(false)), el("i", { class: "jauge" }, el("u", { style: `animation-duration:${Math.max(500, p.contre - L.maintenant())}ms` }))));
  Sons.jouer("alerte"); try { navigator.vibrate?.([80, 60, 80]); } catch {}
}
function compter() { const e = E(), t = ecran && parts.mot.querySelector(".temps"); if (!t || e.phase !== "jeu") return; const r = Math.ceil((e.lim - L.maintenant()) / 1000), oui = !e.pause && !e.suspens && r <= 15 && r >= 0; t.textContent = oui ? r : ""; if (oui && r <= 5 && e.tour === s.moi) Sons.decompte(e.n + e.coup, r); }

/* ---------- Fin ---------- */
function resultat(e) {
  // La TV montre l'arrivée d'abord ; sans TV, le temps de voir la voiture passer la ligne.
  if (!s.essai || ecran) if (suspense !== e.n) { if (cle === "suspense" + e.n) return; cle = "suspense" + e.n; if (ecran) { annoncer(e, true); plateau?.etat(e); plateau?.suivre(e.gagnant); gens(e); parts.main.replaceChildren(); parts.contre.hidden = true; parts.mot.replaceChildren(el("span", { class: "fort-mot" }, e.gagnant === s.moi ? "Arrivée !" : `${nom(e.gagnant)} passe l'arrivée !`)); } setTimeout(() => { suspense = e.n; if (s && E().n === e.n) suivre(); }, 4200); return; }
  const c = "fin" + e.n + s.estHote; if (cle === c) return; cle = c; retirer(); fermer(); const gagne = e.gagnant === s.moi, compte = duGroupe() && !s.essai; if (duGroupe()) Sons.fin(e.n, gagne); else Sons.fin(e.n);
  if (bilanDe !== e.n) { bilanDe = e.n; bilan = null; if (compte && memo.comptee !== e.n) { memo.comptee = e.n; garder(); Compte.terminer(JEU, gagne, { km: e.j[s.moi].km, contres: e.stats[s.moi].contre }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } } }
  montrer(el("div", { class: "fin" }, el("img", { src: "../commun/objets/pied-au-plancher.png", alt: "" }), el("h2", {}, gagne ? "Tu as gagné !" : `${nom(e.gagnant)} gagne la course !`)),
    el("ol", { class: "lignes" }, [...e.gens].sort((a, b) => e.j[b.id].km - e.j[a.id].km).map((g, i) => { const f = s.joueurs.find(x => x.id === g.id), t = f ? Compte.avatar(f) : el("span", { class: "rond" }, [...g.pseudo][0]), a = e.stats[g.id]; return el("li", { class: g.id === s.moi ? "moi" : "" }, el("b", {}, i + 1), t, el("span", {}, g.id === s.moi ? "Toi" : g.pseudo, el("small", {}, `${a.attaque} attaque${a.attaque > 1 ? "s" : ""}, ${a.contre} contre-pied`)), el("strong", {}, `${e.j[g.id].km} km`)); })), bilan,
    el("div", { class: "bas" }, s.estHote ? [bouton("Revanche", ev => { ev.currentTarget.disabled = true; lancer(true); }, "fort"), bouton("Changer les options", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer)); }); }, "lien")] : el("p", { class: "doux centre" }, "L'hôte peut lancer une revanche.")));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
