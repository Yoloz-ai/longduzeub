// « Casse-boulons » sur les téléphones : accueil, options, choix du robot, visée, combat (sans TV), fin de partie.
// Avec une TV, le téléphone sert de commande et le combat est sur la TV. Sans TV, chacun voit tout sur son écran : on peut jouer à distance.
{
const JEU = "Casse-boulons", MAX = 8, CLE = "longduzeub.casse-boulons", TYPES = Object.keys(Moteur.ROBOTS), PHOTO = "../commun/photos/casse-boulons.jpg";
const scene = document.getElementById("scene"), fenetre = document.getElementById("fenetre"), racine = document.documentElement.classList;
let memo = { manches: 3, temps: 25, robots: 4, force: 1, type: "tartine", comptee: "", ici: false };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
if (!Moteur.ROBOTS[memo.type]) memo.type = "tartine";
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
// Un petit dessin net sur tous les écrans.
function dessin(l, h, peindre, classe = "") { const k = Math.min(3, devicePixelRatio || 1), c = el("canvas", { class: classe, width: l * k, height: h * k, "aria-hidden": "true" }), x = c.getContext("2d"); c.style.width = l + "px"; c.style.height = h + "px"; x.scale(k, k); peindre(x); return c; }
const portrait = (type, coul, t, plus = {}) => dessin(t, t, x => Dessin.robot(x, type, coul, t * .46, t * .56, t * .58, { t: 1, s: 1, ...plus }), "portrait");
const image = f => { const c = el("canvas", { width: 360, height: 260 }); f(c.getContext("2d")); return c.toDataURL(); };
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);

/* ---------- Accueil ---------- */
function accueil() {
  montrer(Accueil.creer({ teinte: "#5b3aa8", photo: PHOTO, nom: JEU, phrase: "Des appareils ménagers règlent leurs comptes. Tout le monde vise, puis tout part d'un coup.", detail: `Jusqu'à ${MAX} joueurs, avec ou sans TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Ensemble ou chacun chez soi", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les robots", action: catalogue }, { texte: "Sur la TV", action: () => aideTV() }] }));
}
const etapes = () => [
  { image: image(x => { Dessin.robot(x, "tartine", "#c2386a", 90, 170, 110, { t: 1, s: 1, angle: -.8 }); for (let i = 1; i < 9; i++) { x.beginPath(); x.arc(110 + i * 27, 150 - i * 25 + i * i * 2.1, 7 - i * .4, 0, 7); x.fillStyle = "#fff3dc"; x.fill(); } }), texte: "Choisis une arme ou un saut, puis glisse le doigt pour viser." },
  { image: image(x => { Dessin.robot(x, "givre", "#2b6fb3", 100, 160, 120, { t: 1, s: 1 }); Dessin.robot(x, "bip", "#1f8a5b", 260, 160, 120, { t: 1, s: -1 }); }), texte: "Tout le monde choisit en même temps, en secret. Puis tout part d'un coup." },
  { image: image(x => { Dessin.robot(x, "essor", "#c2571a", 190, 120, 130, { t: 1, s: 1, vx: 9, vy: 9, tourne: .7, aie: true }); x.fillStyle = "#3a4fa0"; x.fillRect(0, 215, 360, 60); }), texte: "Plus de vie, dans l'eau ou hors du terrain : éliminé. Le dernier debout gagne." },
  { image: image(x => Object.keys(Moteur.BONUS).forEach((b, i) => Dessin.bonus(x, b, 80 + i % 3 * 100, 80 + (i > 2 ? 100 : 0), 76))), texte: "Saute sur les bonus pour les prendre." }];
function regles() {
  ouvrir(el("h2", {}, "Comment jouer"), Aides.regles(etapes()), Accueil.regles(["À chaque tour, une seule action : sauter, tirer un missile, ou une de tes deux armes spéciales. Elles se rechargent en quelques tours.",
    "Un robot précis voit plus loin où va son tir. Un robot lourd recule moins, mais saute moins haut.",
    "Bande rouge : une frappe aérienne tombera là à la fin du tour. Saute ailleurs !",
    "Sur certains terrains, les bords verts sont des passages : on sort d'un côté, on revient de l'autre.",
    "Un robot sans vie explose et blesse ses voisins.",
    "Tu es éliminé ? Vise la prochaine frappe aérienne.",
    `Au bout de ${Moteur.SEC} tours, l'eau monte ou les frappes ne s'arrêtent plus.`,
    "Dernier debout : 3 points. Chaque robot éliminé : 1 point."]), bouton("Compris", fermer, "fort"));
}
function catalogue() {
  ouvrir(el("h2", {}, "Les robots"), el("ul", { class: "catalogue" }, TYPES.map((t, i) => { const r = Moteur.ROBOTS[t]; return el("li", {}, portrait(t, Compte.COULEURS[i % Compte.COULEURS.length], 76), el("div", {}, el("b", {}, `${r.nom}, ${r.objet}`), r.armes.map(a => el("p", {}, dessin(26, 26, x => Dessin.icone(x, a, 13, 13, 24)), el("span", {}, el("b", {}, Moteur.ARMES[a].nom), " ", Moteur.ARMES[a].aide))))); })), bouton("Fermer", fermer, "fort"));
}
const etapesTV = code => el("ol", { class: "etapes" }, el("li", {}, "Ouvre le navigateur Internet de la TV, ou branche un ordinateur dessus."), el("li", {}, "Tape cette adresse : ", el("b", { class: "adresse" }, Salon.adresseTV)), el("li", {}, code ? ["Sur la TV, choisis « Taper le code » et entre ", el("b", {}, code), "."] : "Touche « Jouer » ici, puis entre le code affiché par la TV."));
function aideTV(code) { ouvrir(el("h2", {}, "Le combat sur la TV"), etapesTV(code), el("p", { class: "doux" }, "Sans TV, le combat s'affiche sur chaque téléphone ou ordinateur : pratique quand chacun est chez soi."), code && el("a", { class: "btn lien", href: new URL("tv.html?code=" + code, location.href).href, target: "_blank" }, "Ouvrir le grand écran sur cet appareil"), bouton("Fermer", fermer, "fort")); }

/* ---------- Options de l'hôte, dans la salle d'attente ---------- */
let s = null, L = null, film = null, ecran = null, parts = {}, boucle = 0, cle = "", action = null, envoye = null, recu = "", envoi = 0, entree = false, veille = null, avantImage = 0, pret = false, suspense = "", vuSerie = "", bilan = null, bilanDe = "";
const E = () => L?.etat ?? {}, moi = () => E().apres && Moteur.trouver(E().apres, s.moi), duGroupe = () => E().gens?.some(g => g.id === s.moi), nom = id => id === s.moi ? "Toi" : E().gens?.find(g => g.id === id)?.pseudo ?? "?", couleurs = () => Object.fromEntries((E().gens ?? []).map(g => [g.id, g.coul])), surTV = () => L.lienTV !== "absente" && !memo.ici;
function options(zone, salon) {
  L = Tele.lier(salon); zone.classList.add("options");
  const puces = (c, l) => el("div", { class: "puces" }, l.map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(memo[c] === v), onclick() { memo[c] = v; garder(); dessiner(); } }, t)));
  function dessiner() {
    if (!zone.isConnected && zone.dataset.vu) return; zone.dataset.vu = 1; const tv = L.lienTV !== "absente";
    zone.replaceChildren(el("button", { type: "button", class: "etat-tv" + (tv ? " oui" : ""), onclick: () => aideTV(salon.code) }, el("i"), el("span", {}, el("b", {}, tv ? "La TV est reliée" : "Sans TV pour l'instant"), el("small", {}, tv ? "Le combat sera sur le grand écran." : "Le combat s'affichera chez chacun, même à distance."))),
      el("h2", {}, "Durée"), Aides.formules([["Rapide", 1], ["Normale", 3], ["Longue", 5]].map(([n, m]) => ({ nom: n, detail: `${pl(m, "combat")}, ${m * 4} min`, valeurs: { manches: m } })), memo, v => { Object.assign(memo, v); garder(); dessiner(); }),
      el("h2", {}, "Temps pour viser"), puces("temps", [[15, "15 s"], [25, "25 s"], [40, "40 s"]]),
      el("h2", {}, "Robots pour compléter"), puces("robots", [[0, "Aucun"], [4, "Jusqu'à 4"], [6, "Jusqu'à 6"], [8, "Jusqu'à 8"]]),
      el("h2", {}, "Force des robots"), puces("force", [[0, "Facile"], [1, "Normale"], [2, "Difficile"]]));
  }
  dessiner(); const arrets = [salon.ecouter("joueurs", dessiner), L.quand("tv", dessiner)], f = salon.ecouter("phase", p => { if (p === "jeu") { arrets.forEach(a => a()); setTimeout(() => f()); } });
}

/* ---------- Partie ---------- */
async function jouer() {
  if (entree) return; entree = true;
  let v; try { v = await Salon.ouvrir({ jeu: "casse-boulons", titre: JEU, min: 1, max: MAX, tv: true, reglages: options }); } finally { entree = false; }
  if (!v) return accueil();
  s = v; L = Tele.lier(s); commencer(); Hote.brancher(s, L);
  s.ecouter("attente", ranger); s.ecouter("lancement", commencer); s.ecouter("hote", () => { cle = ""; lancer(); suivre(); }); s.ecouter("joueurs", () => suivre());
  L.quand("etat", suivre); L.quand("tv", suivre);
  L.quand("message", m => { if (m.type === "recu" && m.data) { recu = m.data.oui ? m.data.cle : ""; pied(); } Hote.recevoir(m); });
  s.ecouter("fin", raison => { s = null; quitterEcran(); ouvrir(el("h2", {}, raison === "exclu" ? "Tu n'es plus dans la partie" : raison === "perdu" ? "Connexion perdue" : "La partie est fermée"), el("p", { class: "doux" }, raison === "perdu" ? "Touche « Jouer » pour la reprendre." : "Tu peux en créer une autre quand tu veux."), bouton("D'accord", fermer, "fort")); });
  eveil();
}
const lancer = encore => { if (s?.estHote && s.phase === "jeu" && (!E().n || encore)) Hote.lancer(memo); };
function commencer() { cle = ""; pret = false; vuSerie = ""; lancer(); suivre(); }
function ranger() { Aides.pause(); cle = ""; retirer(); fermer(); montrer(el("p", { class: "attente" }, "L'hôte prépare la partie…")); }
function retirer() { cancelAnimationFrame(boucle); boucle = 0; film = null; ecran?.remove(); ecran = null; action = envoye = null; racine.remove("en-jeu"); }
function quitterEcran() { Aides.pause(); Hote.arreter(); cle = ""; retirer(); veille?.release?.().catch(() => {}); veille = null; fermer(); accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
function feuille() {
  const e = E(), joue = e.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles }, { texte: "Les robots", detail: "Leurs armes et leurs pouvoirs.", action: catalogue },
    L.lienTV !== "absente" && { texte: memo.ici ? "Voir le combat sur la TV" : "Voir le combat ici aussi", detail: memo.ici ? "Le téléphone redevient une simple commande." : "Si tu ne vois pas la TV.", action: () => { memo.ici = !memo.ici; garder(); cle = ""; suivre(); } },
    s.estHote && joue && !e.pause && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => Hote.pause(true) },
    s.estHote && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(x => ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer))) },
    { texte: "Quitter", detail: "Un robot jouera à ta place.", sur: true, action: () => { const p = s; s = null; p?.quitter(); quitterEcran(); } }]);
}
document.getElementById("retour").onclick = e => { if (s) { e.preventDefault(); feuille(); } };

function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e.n) return;
  Sons.partout(L.lienTV === "absente" && memo.ici);
  Aides.pause({ oui: !!e.pause, hote: s.estHote, reprendre: () => Hote.pause(false) });
  if (e.phase === "robots" || e.phase === "bilan" && duGroupe() && surTV()) return choisirRobot(e);
  if (e.phase === "fin") return resultat(e); if (e.phase === "bilan") return entracte(e);
  if (!ecran) installer(); if (cle !== "tour") { cle = "tour"; fermer(); }
  if (vuSerie !== Hote.serie(e)) { vuSerie = Hote.serie(e); envoye = null; action = null; recu = ""; }
  film.etat(e); interface_(); pied();
}

/* ---------- Choisir son robot ---------- */
function choisirRobot(e) {
  const c = "robots" + e.n + e.phase + e.m; if (cle !== c) { cle = c; retirer(); fermer(); pret = false; if (duGroupe() && e.types[s.moi] !== memo.type) L.envoyer("hote", "robot", { type: memo.type }); scene.replaceChildren(); }
  if (!duGroupe()) return montrer(el("p", { class: "attente" }, "Cette partie a commencé sans toi. Tu joueras la prochaine."));
  const coul = couleurs()[s.moi], r = Moteur.ROBOTS[memo.type], fait = pret || e.prets.includes(s.moi), entre = e.phase === "bilan", dit = `${memo.type}${fait}${e.prets.length}${e.gens.length}`;
  if (scene.dataset.dit === c + dit) return; scene.dataset.dit = c + dit;
  const jauge = (t, v) => el("div", { class: "jauge" }, el("span", {}, t), el("i", {}, el("b", { style: `width:${v}%` }))), choisir = t => { if (fait && !entre) return; memo.type = t; garder(); Sons.jouer("pop"); L.envoyer("hote", "robot", { type: t }); choisirRobot(E()); };
  const manquent = e.gens.filter(g => !g.ia && !e.prets.includes(g.id) && g.id !== s.moi && s.joueurs.some(j => j.id === g.id));
  montrer(el("div", { class: "choix" }, el("h2", {}, entre ? "Prochain combat bientôt" : "Choisis ton robot"), entre && el("p", { class: "doux centre" }, e.vainqueurs.includes(s.moi) ? "Combat gagné ! Tu peux changer de robot." : "Tu peux changer de robot."),
    el("div", { class: "vedette" }, portrait(memo.type, coul, 190), el("div", {}, el("b", { class: "nom" }, r.nom), el("span", { class: "doux" }, r.objet[0].toUpperCase() + r.objet.slice(1)), jauge("Vie", r.pv / 1.3), jauge("Poids", r.poids / 1.45 * 100), jauge("Précision", r.precision / .38))),
    el("div", { class: "specs" }, r.armes.map(a => el("div", {}, dessin(38, 38, x => Dessin.icone(x, a, 19, 19, 36)), el("p", {}, el("b", {}, Moteur.ARMES[a].nom), Moteur.ARMES[a].aide)))),
    el("div", { class: "grille" }, TYPES.map(t => el("button", { type: "button", "aria-label": Moteur.ROBOTS[t].nom, "aria-pressed": String(t === memo.type), onclick: () => choisir(t) }, portrait(t, t === memo.type ? coul : "#66639c", 64), el("span", {}, Moteur.ROBOTS[t].nom)))),
    !entre && (fait ? el("p", { class: "attente bas" }, manquent.length ? `C'est noté ! On attend ${manquent.length > 3 ? pl(manquent.length, "joueur") : liste(manquent.map(g => g.pseudo))}.` : "C'est noté ! Le combat commence.") : el("div", { class: "bas" }, bouton("Prêt au combat", () => { pret = true; Sons.jouer("envoye"); L.envoyer("hote", "robot", { type: memo.type, pret: true }); choisirRobot(E()); }, "fort"))),
    entre && s.estHote && el("div", { class: "bas" }, bouton("Combat suivant", ev => { ev.currentTarget.disabled = true; Hote.suite(); }, "fort"))));
}

/* ---------- L'écran de jeu ---------- */
const FLECHE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', LOUPE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
let large = false, geste = null;
function installer() {
  retirer(); montrer(); racine.add("en-jeu"); const toile = el("canvas", { class: "toile", tabindex: "0", "aria-label": "Le terrain : glisse pour viser" });
  const sortie = el("button", { type: "button", class: "rondelle", "aria-label": "Règles, pause, quitter", onclick: feuille }); sortie.innerHTML = FLECHE; const loupe = el("button", { type: "button", class: "rondelle", "aria-label": "Voir tout le terrain", "aria-pressed": "false", onclick() { large = !large; loupe.setAttribute("aria-pressed", String(large)); } }); loupe.innerHTML = LOUPE;
  parts = { toile, loupe, mot: el("div", { class: "mot", role: "status" }), temps: el("b", { class: "temps" }), etat: el("div", { class: "mon-etat" }), armes: el("div", { class: "armes" }), aide: el("div", { class: "aide" }), tirer: bouton("Tirer", tirer, "fort tirer"), pied: el("div", { class: "pied" }), regarde: el("div", { class: "regarde" }) };
  parts.pied.append(parts.aide, parts.armes, parts.tirer); ecran = el("div", { class: "ecran" }, toile, parts.regarde, el("div", { class: "haut-jeu" }, sortie, parts.etat, parts.temps, loupe), parts.mot, parts.pied); document.body.append(ecran); large = false;
  film = Film.creer(toile, { maintenant: () => L.maintenant(), son: (n, o) => { if (!surTV()) Sons.jouer(n, o); }, coul: couleurs, fini: () => { interface_(); pied(); }, evenement: ev => { if (ev.t === "aie" && ev.id === s?.moi) { navigator.vibrate?.(60); interface_(); } if (ev.t === "ko" && ev.id === s?.moi) interface_(); if (ev.t === "ko" && !surTV()) annoncer(ev); } });
  toile.onpointerdown = ev => { if (geste || !peutViser()) return; ev.preventDefault(); toile.focus({ preventScroll: true }); try { toile.setPointerCapture(ev.pointerId); } catch {} geste = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: action?.x ?? 0, y0: action?.y ?? 0 }; if (elimine()) viserFrappe(ev); };
  toile.onpointermove = ev => { if (ev.pointerId !== geste?.id) return; if (elimine()) return viserFrappe(ev); const k = 100 / Math.min(150, innerWidth * .34, innerHeight * .3); viser(geste.x0 + (ev.clientX - geste.x) * k, geste.y0 + (ev.clientY - geste.y) * k); };
  toile.onpointerup = toile.onpointercancel = ev => { if (ev.pointerId === geste?.id) geste = null; };
  toile.onkeydown = ev => { const a = action; if (!peutViser() || elimine() || !a) return; const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[ev.key]; if (d) { ev.preventDefault(); viser(a.x + d[0], a.y + d[1]); } else if (ev.key === "Enter") tirer(); else if (/^[1-4]$/.test(ev.key)) prendre(ev.key - 1); };
  mesurer(); avantImage = performance.now(); boucle = requestAnimationFrame(image_);
}
function mesurer() { if (!ecran) return; const k = Math.min(2, devicePixelRatio || 1); parts.toile.width = Math.round(innerWidth * k); parts.toile.height = Math.round(innerHeight * k); if (film) film.cam = null; }
addEventListener("resize", mesurer);
const elimine = () => { const b = moi(); return !!b && !b.vif; }, termine = () => Moteur.vivants(E().apres).length < 2, enChoix = () => s && E().phase === "tour" && film && !film.joue() && L.maintenant() >= E().t0 + (E().avant ? 0 : E().ms) && !termine(), peutViser = () => enChoix() && !envoye && !E().pause && !!moi();
function image_(t) {
  if (!film || !s) return; boucle = requestAnimationFrame(image_); const dt = Math.min(.1, (t - avantImage) / 1000); avantImage = t; const e = E(); if (e.phase !== "tour") return; const b = moi(), choix = enChoix(), haut = innerHeight > innerWidth, a = action ?? envoye;
  const seul = surTV() && !choix && !!b; ecran.classList.toggle("tele", seul); // le combat est sur la TV
  if (seul) film.tic(); else {
    const v = choix && b?.vif && a && a.a >= 0 ? { id: b.id, x: a.x, y: a.y, bx: b.x, by: b.y, arme: Moteur.ARMES[Moteur.armeDe(b, a.a)], pts: Moteur.apercu(e.apres, b.id, a), couleur: envoye ? "#7fdda5" : "#fff3dc" } : null;
    film.image(dt, { cadre: choix && b?.vif && !large ? "moi" : choix || !e.avant ? "tout" : "action", decale: haut ? .1 : .04, coul: couleurs(), noms: Object.fromEntries(e.gens.map(g => [g.id, g.id === s.moi ? "Toi" : g.pseudo])), moi: s.moi, repere: choix, faits: choix ? Object.fromEntries(e.faits.map(id => [id, 1])) : null, visee: v, zone: choix && b && !b.vif && a?.frappe });
    if (choix && b?.vif && !large) reperes(e, b);
  }
  const reste = Math.ceil((e.lim - L.maintenant()) / 1000), n = choix && !e.pause && reste < 60 ? Math.max(0, reste) : ""; if (parts.temps.textContent !== String(n)) { parts.temps.textContent = n; parts.temps.classList.toggle("vite", n !== "" && n <= 5 && !envoye); if (choix && !envoye && b) Sons.decompte(vuSerie, n <= 5 ? n : 0); }
  if (choix !== parts.choix) { parts.choix = choix; interface_(); pied(); if (choix && b) { Sons.jouer("nouvelle", { volume: .5 });  } }
  // La visée en cours part toute seule à la fin du temps ; et on répète tant que l'hôte n'a pas répondu.
  if (choix && b && !e.pause && !envoye && e.lim - L.maintenant() < 150 && a && complet(b, a)) tirer();
  if (envoye && recu !== vuSerie && !e.faits.includes(s.moi) && Date.now() - envoi > 4000) transmettre();
}
// Sur le bord de l'écran, une flèche vers chaque adversaire hors champ.
function reperes(e, b) {
  const x = film.ctx, k = Math.min(2, devicePixelRatio || 1), L_ = parts.toile.width, A = parts.toile.height, m = 26 * k, bas = parts.pied.offsetHeight * k + m, haut = 76 * k, c = couleurs(); x.save();
  for (const o of e.apres.bots) { if (!o.vif || o === b) continue; const [px, py] = film.versEcran(o.x, o.y); if (px > 0 && px < L_ && py > haut && py < A - bas + m) continue; const qx = Math.max(m, Math.min(L_ - m, px)), qy = Math.max(haut, Math.min(A - bas, py)), g = Math.atan2(py - qy, px - qx); x.setTransform(k, 0, 0, k, qx, qy); x.rotate(g); x.beginPath(); x.moveTo(20, 0); x.lineTo(7, -11); x.lineTo(7, 11); x.fillStyle = "#fff3dc"; x.fill(); x.rotate(-g); x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fillStyle = "#fff3dc"; x.fill(); x.beginPath(); x.arc(0, 0, 12, 0, 7); x.fillStyle = c[o.id]; x.fill(); x.fillStyle = "#fff"; x.font = "700 13px 'Host Grotesk',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText([...nom(o.id)][0].toUpperCase(), 0, 1); }
  x.restore();
}
const sansVisee = A => A.genre === "onde" || A.genre === "bouclier", complet = (b, a) => b.vif ? a.a >= 0 && (sansVisee(Moteur.ARMES[Moteur.armeDe(b, a.a)]) || Math.hypot(a.x, a.y) > 8) : a.frappe >= 0;
function viser(x, y) { const l = Math.hypot(x, y), k = l > 100 ? 100 / l : 1, b = moi(); if (!action) prendre(1); if (!action) return; const avant = complet(b, action); action.x = Math.round(x * k); action.y = Math.round(y * k); if (avant !== complet(b, action)) pied(); }
function viserFrappe(ev) { const k = parts.toile.width / innerWidth; action = { a: -1, frappe: Math.max(150, Math.min(1450, Math.round(film.versMonde(ev.clientX * k, ev.clientY * k)[0]))) }; parts.tirer.disabled = false; }
function prendre(n) { const b = moi(); if (!b?.vif || envoye || !enChoix() || !Moteur.dispo(b, n)) return; Sons.jouer("clic"); action = { a: n, x: action?.x ?? 0, y: action?.y ?? 0, o: action?.a === n ? action.o : 0 }; pied(); }
function tirer() { const b = moi(); if (envoye) { if (E().faits.includes(s.moi) || recu) { L.envoyer("hote", "choix", { cle: vuSerie, annule: true }); } action = envoye; envoye = null; recu = ""; return pied(); } if (!peutViser() || !action || !complet(b, action)) return; envoye = action; action = null; Sons.jouer("envoye"); transmettre(); pied(); }
function transmettre() { envoi = Date.now(); L.envoyer("hote", "choix", { cle: vuSerie, ...envoye }); }
let minuterieMot = 0;
function annoncer(ev) { const e = E(), a = ev.par && ev.par !== ev.id, t = ev.comment === "eau" ? "à l'eau" : ev.comment === "lave" ? "dans la lave" : ev.comment === "vide" ? "dans le vide" : "en morceaux"; parts.mot.replaceChildren(el("b", {}, ev.id === s.moi ? `Tu finis ${t} !` : `${nom(ev.id)} ${t} !`), a && el("span", {}, ev.par === s.moi ? "Grâce à toi" : `Grâce à ${nom(ev.par)}`)); parts.mot.classList.add("vu"); clearTimeout(minuterieMot); minuterieMot = setTimeout(() => { parts.mot?.classList.remove("vu"); }, 1900); }
// Le haut de l'écran et le message du moment.
function interface_() {
  if (!ecran) return; const e = E(), b = moi(), etat = film.E && Moteur.trouver(film.E, s.moi) || b, vif = !!etat?.vif; if (e.phase !== "tour") return;
  parts.etat.replaceChildren(...(b ? [portrait(b.type, couleurs()[s.moi], 40, { ko: !vif, sansbras: true }), el("span", {}, el("b", {}, vif ? `${etat.pv} PV` : "Éliminé"), el("small", {}, `Combat ${e.m}/${e.manches}, tour ${e.apres.tour - (film.joue() ? 1 : 0)}`))] : [el("span", {}, el("b", {}, "Tu regardes"), el("small", {}, "Tu joueras la prochaine partie"))]));
  if (!e.avant && L.maintenant() < e.t0 + e.ms) { parts.mot.replaceChildren(el("b", {}, Cartes[e.apres.carte].nom), el("span", {}, `Combat ${e.m} sur ${e.manches}`)); parts.mot.classList.add("vu"); clearTimeout(minuterieMot); minuterieMot = setTimeout(() => parts.mot?.classList.remove("vu"), Math.max(300, e.t0 + e.ms - L.maintenant())); }
  parts.regarde.replaceChildren(...(b ? [portrait(b.type, couleurs()[s.moi], 200, { ko: !vif }), el("b", {}, "Regarde la TV !")] : []));
}
function pied() {
  if (!ecran || E().phase !== "tour") return; const e = E(), b = moi(), choix = enChoix(), a = action ?? envoye; parts.pied.hidden = !choix || !b; parts.loupe.hidden = !b?.vif; if (!choix || !b) return;
  if (!b.vif) { parts.armes.replaceChildren(); parts.aide.replaceChildren(el("p", {}, el("b", {}, envoye ? "Cible choisie." : "Tu es éliminé, mais pas fini."), envoye ? " Si une frappe est tirée, elle peut tomber là." : " Touche le terrain pour viser la prochaine frappe aérienne.")); parts.tirer.textContent = envoye ? "Changer de cible" : "Viser ici"; parts.tirer.disabled = !envoye && !(action?.frappe >= 0); parts.tirer.classList.toggle("fort", !envoye); return; }
  if (!a) { prendre(1); return; }
  const code = Moteur.armeDe(b, a.a), A = Moteur.ARMES[code];
  parts.armes.replaceChildren(...[0, 1, 2, 3].map(n => { const c = Moteur.armeDe(b, n), ok = Moteur.dispo(b, n), att = n > 1 ? b.att[n - 2] : 0; return el("button", { type: "button", class: "arme", "aria-pressed": String(a.a === n), disabled: !ok || !!envoye && a.a !== n, onclick: () => prendre(n) }, dessin(40, 40, x => Dessin.icone(x, c, 20, 20, 38)), el("span", {}, Moteur.ARMES[c].nom), !ok && el("i", {}, n ? pl(att, "tour") : "Gelé")); }));
  const etats = [b.fiole && (b.fiole === "poison" ? "Tir empoisonné" : "Tir glacé"), b.punch && "Dégâts +50 %", b.armure && "Armure", b.poison && `Poison : ${pl(b.poison, "tour")}`].filter(Boolean);
  const autres = Moteur.vivants(e.apres).filter(o => o.id !== s.moi && !e.faits.includes(o.id)).length;
  parts.aide.replaceChildren(envoye ? el("p", { role: "status" }, el("b", {}, "C'est parti !"), autres ? ` On attend encore ${pl(autres, "robot")}.` : " Tout le monde a choisi.") : el("p", {}, el("b", {}, A.nom + "."), " " + A.aide, !complet(b, a) && e.m === 1 && e.tour < 3 && el("span", { class: "geste" }, "Glisse le doigt sur le terrain, loin pour aller fort.")), etats.length && !envoye ? el("p", { class: "etats" }, etats.map(t => el("span", {}, t))) : "",
    A.reglages && !envoye ? el("div", { class: "reglages" }, A.reglages.map(([n], i) => el("button", { type: "button", "aria-pressed": String((a.o | 0) === i), onclick() { a.o = i; Sons.jouer("clic"); pied(); } }, n))) : "");
  parts.tirer.textContent = envoye ? "Changer d'avis" : !complet(b, a) ? "Glisse pour viser" : A.genre === "saut" || A.genre === "envol" ? "Sauter" : sansVisee(A) ? "Activer" : A.genre === "charge" ? "Foncer" : "Tirer"; parts.tirer.disabled = !envoye && !complet(b, a); parts.tirer.classList.toggle("fort", !envoye);
}

/* ---------- Entre deux combats et à la fin ---------- */
function lignes(e, detail) {
  const l = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]); return el("ul", { class: "liste resultats" }, l.map(g => { const j = s.joueurs.find(x => x.id === g.id); return el("li", { class: g.id === s.moi ? "moi" : "" }, portrait(e.types[g.id] ?? "tartine", g.coul, 54), el("div", {}, el("b", {}, j ? nom(g.id) : g.pseudo), el("small", {}, detail(g))), el("strong", {}, String(e.points[g.id]))); }));
}
const titreDe = l => !l.length ? "Personne ne tient debout" : l.length > 1 ? `Égalité : ${liste(l.map(nom))}` : l[0] === s.moi ? "Tu es le dernier debout !" : `${nom(l[0])} est le dernier debout`;
function entracte(e) {
  if (cle === "bilan" + e.m) return; cle = "bilan" + e.m; retirer(); fermer(); Sons.commun("gong"); pret = false;
  montrer(el("div", { class: "fin" }, e.vainqueurs.length && portrait(e.types[e.vainqueurs[0]], couleurs()[e.vainqueurs[0]], 130), el("h2", {}, titreDe(e.vainqueurs)), el("p", { class: "doux" }, `Combat ${e.m} sur ${e.manches}`)), lignes(e, g => e.gains[g.id] ? `+${e.gains[g.id]} dans ce combat` : "Rien dans ce combat"),
    el("div", { class: "bas" }, duGroupe() && bouton("Changer de robot", changerRobot), s.estHote ? bouton("Combat suivant", ev => { ev.currentTarget.disabled = true; Hote.suite(); }, "fort") : el("p", { class: "doux centre" }, "Le combat suivant commence bientôt.")));
}
function changerRobot() { ouvrir(el("h2", {}, "Changer de robot"), el("div", { class: "grille" }, TYPES.map(t => el("button", { type: "button", "aria-pressed": String(t === memo.type), onclick() { memo.type = t; garder(); L.envoyer("hote", "robot", { type: t }); Sons.jouer("pop"); fermer(); } }, portrait(t, couleurs()[s.moi], 64), el("span", {}, Moteur.ROBOTS[t].nom)))), bouton("Fermer", fermer)); }
function resultat(e) {
  if (L.lienTV !== "absente" && !s.essai && suspense !== e.n) { if (cle === "suspense" + e.n) return; cle = "suspense" + e.n; retirer(); fermer(); montrer(el("div", { class: "fin suspense" }, portrait(e.types[s.moi] ?? "tartine", couleurs()[s.moi] ?? "#5b3aa8", 170), el("h2", {}, "Qui gagne la partie ?"), el("p", { class: "doux" }, "Regarde la TV !"))); setTimeout(() => { suspense = e.n; if (s && E().n === e.n) suivre(); }, 4600); return; }
  const c = "fin" + e.n + s.estHote; if (cle === c) return; cle = c; retirer(); fermer(); const g = e.gagnants, gagne = g.includes(s.moi), humains = e.gens.filter(x => !x.ia).length, compte = humains > 1 && duGroupe() && !s.essai; if (duGroupe()) Sons.fin(e.n, gagne); else Sons.fin(e.n);
  if (bilanDe !== e.n) { bilanDe = e.n; bilan = null; if (duGroupe() && humains > 1 && memo.comptee !== e.n) { memo.comptee = e.n; garder(); Compte.terminer(JEU, gagne, { points: e.points[s.moi], elimines: e.bilan[s.moi]?.elim ?? 0 }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } } }
  montrer(el("div", { class: "fin" }, portrait(e.types[g[0]], couleurs()[g[0]], 150), el("h2", {}, g.length > 1 ? `Égalité : ${liste(g.map(nom))}` : gagne ? "Tu as gagné !" : `${nom(g[0])} gagne la partie !`), !compte && !s.essai && duGroupe() && el("p", { class: "doux" }, "Une partie contre des robots seulement ne compte pas dans tes statistiques.")),
    lignes(e, x => `${pl(e.bilan[x.id].elim, "robot")} éliminé${e.bilan[x.id].elim > 1 ? "s" : ""}, ${pl(e.bilan[x.id].deg, "dégât")}`), bilan,
    el("div", { class: "bas" }, s.estHote ? [bouton("Revanche", ev => { ev.currentTarget.disabled = true; pret = false; lancer(true); }, "fort"), bouton("Changer les options", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer)); }); }, "lien")] : el("p", { class: "doux centre" }, "L'hôte peut lancer une revanche.")));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
