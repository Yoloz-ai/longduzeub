// « Casse-boulons » sur les téléphones : accueil, options, choix du tank, visée, combat (sans TV), fin de partie.
// Avec une TV, le téléphone sert de commande et le combat est sur la TV. Sans TV, chacun voit tout sur son écran : on peut jouer à distance.
{
const JEU = "Casse-boulons", MAX = 8, CLE = "longduzeub.casse-boulons", TYPES = Object.keys(Moteur.ROBOTS), PHOTO = "../commun/photos/casse-boulons.jpg";
const scene = document.getElementById("scene"), fenetre = document.getElementById("fenetre"), racine = document.documentElement.classList;
let memo = { manches: 3, temps: 25, robots: 4, force: 1, type: "fournaise", comptee: "", ici: false, inverse: false };
try { memo = { ...memo, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
if (!Moteur.ROBOTS[memo.type]) memo.type = "fournaise";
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
function dessin(l, h, peindre, classe = "") { const k = Math.min(3, devicePixelRatio || 1), c = el("canvas", { class: classe, width: l * k, height: h * k, "aria-hidden": "true" }), x = c.getContext("2d"); c.style.width = l + "px"; c.style.height = h + "px"; x.scale(k, k); peindre(x); Dessin.pret(() => { x.clearRect(0, 0, l, h); peindre(x); }, []); return c; }
const portrait = (type, coul, t, plus = {}) => dessin(t, t, x => Dessin.robot(x, type, coul, t * .36, t * .6, t * .38, { t: 1, s: 1, ...plus }), "portrait");
const vitre = (type, coul, t) => dessin(t, t, x => Dessin.robot(x, type, coul, t * .5, t * (type === "neant" ? .74 : .64), t * .52, { t: 1, s: 1, sanscanon: true }), "portrait"); // le tank sans son canon, pour les petites cases
const calme = matchMedia("(prefers-reduced-motion:reduce)");
// Le même dessin, mais vivant : redessiné à chaque image tant qu'il est à l'écran. peindre(x, t), t en secondes.
function vivant(l, h, peindre, classe) {
  const c = dessin(l, h, x => peindre(x, performance.now() / 1000), classe); if (calme.matches) return c;
  const x = c.getContext("2d"), image = t => { if (!c.isConnected) return; x.clearRect(0, 0, l, h); peindre(x, t / 1000); requestAnimationFrame(image); }; requestAnimationFrame(image); return c;
}
// Le grand tank du choix : il vit, et tire de temps en temps. u : l'unité de l'écran.
function vitrine(x, t, type, coul, u, photo) {
  const c = t % 3.6 - 1.2, a = -.35, m = 112 / 60 * u; Dessin.robot(x, type, coul, 128 * u, 142 * u, 112 * u, { t, s: 1, angle: a, photo, recul: c > 0 ? Math.pow(.006, c) : 0 });
  if (c > 0 && c < .32) { const d = (92 + c * 330) * m; x.save(); x.globalAlpha = Math.min(1, (.32 - c) * 8); Dessin.tir(x, Moteur.ROBOTS[type].base, 128 * u + Math.cos(a) * d, 142 * u - 12 * m + Math.sin(a) * d, a, t, 1.15 * m); x.restore(); }
}
const image = f => { const c = el("canvas", { width: 360, height: 260 }); f(c.getContext("2d")); return c.toDataURL(); }; // après Dessin.pret
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);

/* ---------- Accueil ---------- */
function accueil() {
  montrer(Accueil.creer({ teinte: "#5b3aa8", photo: PHOTO, nom: JEU, phrase: "Des tanks pas comme les autres. Tout le monde vise, puis tout part d'un coup.", detail: `Jusqu'à ${MAX} joueurs, avec ou sans TV`,
    boutons: [{ icone: "chacun", texte: "Jouer", detail: "Ensemble ou chacun chez soi", action: jouer, fort: true }, Essai.bouton({ tv: true })],
    liens: [{ texte: "Comment jouer", action: regles }, { texte: "Les tanks", action: catalogue }, { texte: "Sur la TV", action: () => aideTV() }] }));
}
const etapes = () => [
  { image: image(x => { Dessin.robot(x, "fournaise", "#e0457b", 80, 180, 84, { t: 1, s: 1, angle: -.8 }); for (let i = 1; i < 9; i++) { x.beginPath(); x.arc(110 + i * 27, 150 - i * 25 + i * i * 2.1, 7 - i * .4, 0, 7); x.fillStyle = "#fff3dc"; x.fill(); } }), texte: "Choisis une arme ou un saut, puis glisse le doigt pour viser." },
  { image: image(x => { Dessin.robot(x, "givral", "#2b8fe0", 68, 170, 68, { t: 1, s: 1 }); Dessin.robot(x, "crapule", "#1fa35b", 292, 170, 68, { t: 1, s: -1 }); }), texte: "Tout le monde choisit en même temps, en secret. Puis tout part d'un coup." },
  { image: image(x => { Dessin.robot(x, "bourrin", "#e08a1a", 180, 120, 90, { t: 1, s: 1, vx: 9, vy: 9, tourne: .7, aie: true }); x.fillStyle = "#3a4fa0"; x.fillRect(0, 215, 360, 60); }), texte: "Plus de vie, dans l'eau ou hors du terrain : éliminé. Le dernier debout gagne." },
  { image: image(x => Object.keys(Moteur.BONUS).forEach((b, i) => Dessin.bonus(x, b, 80 + i % 3 * 100, 80 + (i > 2 ? 100 : 0), 76))), texte: "Saute sur les bonus pour les prendre." }];
function regles() {
  Dessin.pret(() => ouvrir(el("h2", {}, "Comment jouer"), Aides.regles(etapes()), Accueil.regles(["À chaque tour, une seule action : sauter, faire ton tir de base, ou utiliser une de tes deux armes spéciales. Elles se rechargent en quelques tours.",
    "Chaque tank a son tir, son saut, ses deux armes et un pouvoir qui marche tout le temps.",
    "Un tank précis voit plus loin où va son tir. Un tank lourd recule moins, mais saute moins haut.",
    "Bande rouge : une frappe aérienne tombera là à la fin du tour. Saute ailleurs !",
    "Sur certains terrains, les bords verts sont des passages : on sort d'un côté, on revient de l'autre.",
    "Un tank sans vie explose et blesse ses voisins.",
    "Tu es éliminé ? Vise la prochaine frappe aérienne.",
    `Au bout de ${Moteur.SEC} tours, l'eau monte ou les frappes ne s'arrêtent plus.`,
    "Dernier debout : 3 points. Chaque tank éliminé : 1 point."]), bouton("Compris", fermer, "fort")));
}
function catalogue() {
  ouvrir(el("h2", {}, "Les tanks"), el("ul", { class: "catalogue" }, TYPES.map((t, i) => { const r = Moteur.ROBOTS[t]; return el("li", {}, portrait(t, Compte.COULEURS[i % Compte.COULEURS.length], 76), el("div", {}, el("b", {}, `${r.nom}, ${r.objet}`), [...[r.base, r.saut, ...r.armes].map(a => [a, Moteur.ARMES[a].nom, Moteur.ARMES[a].aide]), [r.trait, ...r.pouvoir]].map(([i, n, t]) => el("p", {}, dessin(26, 26, x => Dessin.icone(x, i, 13, 13, 24)), el("span", {}, el("b", {}, n), " ", t))))); })), bouton("Fermer", fermer, "fort"));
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
      el("h2", {}, "Tanks pour compléter"), puces("robots", [[0, "Aucun"], [4, "Jusqu'à 4"], [6, "Jusqu'à 6"], [8, "Jusqu'à 8"]]),
      el("h2", {}, "Force de ces tanks"), puces("force", [[0, "Facile"], [1, "Normale"], [2, "Difficile"]]));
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
function retirer() { cancelAnimationFrame(boucle); boucle = 0; film = null; ecran?.remove(); ecran = null; action = envoye = null; racine.remove("en-jeu", "debout", "inverse", "sur-tele"); try { parent.essaiPaysage?.(false); } catch {} }
// Tout ce qui se joue se tient couché. Si le téléphone reste debout (rotation bloquée), c'est la page qui tourne.
let long_ = 844, court = 390, unite = 1;
function coucher() {
  if (!ecran) return; const debout = innerWidth < innerHeight; long_ = Math.max(innerWidth, innerHeight); court = Math.min(innerWidth, innerHeight); unite = Math.max(.72, Math.min(1.7, court / 390, long_ / 760));
  racine.toggle("debout", debout); racine.toggle("inverse", debout && memo.inverse); ecran.style.setProperty("--u", unite + "px");
}
const vu = ev => { const x = ev.clientX, y = ev.clientY; return innerWidth >= innerHeight ? [x, y] : memo.inverse ? [innerHeight - y, x] : [y, innerWidth - x]; }; // le doigt, dans l'écran couché
function poser(classe, ...contenu) {
  retirer(); montrer(); racine.add("en-jeu"); ecran = el("div", { class: "ecran " + classe }, ...contenu); try { if (s?.essai && parent.essaiPaysage) { parent.essaiPaysage(true); racine.add("sur-tele"); } } catch {} coucher(); document.body.append(ecran);
}
const retourner = () => { memo.inverse = !memo.inverse; garder(); coucher(); };
function quitterEcran() { Aides.pause(); Hote.arreter(); cle = ""; retirer(); veille?.release?.().catch(() => {}); veille = null; fermer(); accueil(); }
async function eveil() { try { if (s && !document.hidden) veille = await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", eveil);
function feuille() {
  const e = E(), joue = e.phase && e.phase !== "fin";
  Aides.partie([{ texte: "Les règles", action: regles }, { texte: "Les tanks", detail: "Leurs armes et leurs pouvoirs.", action: catalogue },
    L.lienTV !== "absente" && { texte: memo.ici ? "Voir le combat sur la TV" : "Voir le combat ici aussi", detail: memo.ici ? "Le téléphone redevient une simple commande." : "Si tu ne vois pas la TV.", action: () => { memo.ici = !memo.ici; garder(); cle = ""; suivre(); } },
    racine.contains("debout") && { texte: "Retourner la manette", detail: "Pour la tenir de l'autre côté.", action: retourner },
    s.estHote && joue && !e.pause && { texte: "Mettre en pause", detail: "Le temps s'arrête pour tout le monde.", action: () => Hote.pause(true) },
    s.estHote && { texte: "Terminer la partie", detail: "Retour aux options, avec les mêmes joueurs.", sur: true, action: () => s.rejouer().catch(x => ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer))) },
    { texte: "Quitter", detail: "L'ordinateur jouera à ta place.", sur: true, action: () => { const p = s; s = null; p?.quitter(); quitterEcran(); } }]);
}
document.getElementById("retour").onclick = e => { if (s) { e.preventDefault(); feuille(); } };

function suivre() {
  if (!s || s.phase !== "jeu") return; const e = E(); if (!e.n) return;
  Sons.partout(L.lienTV === "absente" && memo.ici);
  Aides.pause({ oui: !!e.pause, hote: s.estHote, reprendre: () => Hote.pause(false) });
  if (e.phase === "robots" || e.phase === "bilan" && duGroupe() && surTV()) return choisirRobot(e);
  if (e.phase === "fin") return resultat(e); if (e.phase === "bilan") return entracte(e);
  if (!film) installer(); if (cle !== "tour") { cle = "tour"; fermer(); }
  if (vuSerie !== Hote.serie(e)) { vuSerie = Hote.serie(e); envoye = null; action = null; recu = ""; }
  film.etat(e); interface_(); pied();
}

/* ---------- Choisir son tank ---------- */
const boutonRetour = () => { const b = el("button", { type: "button", class: "rondelle", "aria-label": "Règles, pause, quitter", onclick: feuille }); b.innerHTML = FLECHE; return b; };
const carte = (icone, titre, texte, u, plus = "") => el("div", { class: "pouvoir " + plus }, el("i", { class: "tuile" }, dessin(30 * u, 30 * u, x => Dessin.icone(x, icone, 15 * u, 15 * u, 27 * u))), el("p", {}, el("b", {}, titre), texte));
function choisirRobot(e) {
  const c = "robots" + e.n + e.phase + e.m; if (cle !== c) { cle = c; retirer(); fermer(); pret = false; if (duGroupe() && e.types[s.moi] !== memo.type) L.envoyer("hote", "robot", { type: memo.type }); vuChoix = ""; }
  if (!duGroupe()) { retirer(); return montrer(el("p", { class: "attente" }, "Cette partie a commencé sans toi. Tu joueras la prochaine.")); }
  const coul = couleurs()[s.moi], r = Moteur.ROBOTS[memo.type], fait = pret || e.prets.includes(s.moi), entre = e.phase === "bilan", dit = [c, memo.type, fait, e.prets.length, e.gens.length, innerWidth, innerHeight, s.estHote].join();
  if (vuChoix === dit) return; vuChoix = dit; const neufTank = vuTank !== c + memo.type; vuTank = c + memo.type;
  const jauge = (t, v) => el("div", { class: "jauge" }, el("span", {}, t), el("i", {}, el("b", { style: `width:${Math.min(100, v)}%` }))), choisir = t => { if (fait && !entre) return; memo.type = t; garder(); Sons.jouer("pop"); L.envoyer("hote", "robot", { type: t }); choisirRobot(E()); };
  const manquent = e.gens.filter(g => !g.ia && !e.prets.includes(g.id) && g.id !== s.moi && s.joueurs.some(j => j.id === g.id)), neuf = !ecran, suite = entre ? s.estHote && bouton("Combat suivant", ev => { ev.currentTarget.disabled = true; Hote.suite(); }, "gros") : fait ? el("p", { class: "attendre" }, manquent.length ? `Prêt ! On attend ${manquent.length > 2 ? pl(manquent.length, "joueur") : liste(manquent.map(g => g.pseudo))}.` : "Prêt ! Le combat commence.") : bouton("Prêt !", () => { pret = true; Sons.jouer("envoye"); L.envoyer("hote", "robot", { type: memo.type, pret: true }); choisirRobot(E()); }, "gros");
  if (neuf) poser("choix"); const u = unite, T = Dessin.TANKS[memo.type]; ecran.style.setProperty("--lueur", T.lueur);
  ecran.replaceChildren(el("div", { class: "rayons" }), el("div", { class: "bande" }),
    el("div", { class: "haut-jeu" }, boutonRetour(), el("b", { class: "titre" }, entre ? e.vainqueurs.includes(s.moi) ? "Combat gagné !" : "Prochain combat" : "Choisis ton tank")),
    el("div", { class: "vitrine" }, el("i", { class: "socle" }), vivant(430 * u, 236 * u, (x, t) => vitrine(x, t, memo.type, coul, u, photos()[s.moi]), "grand-tank" + (neufTank ? " arrive" : ""))),
    el("div", { class: "fiche" }, el("b", { class: "nom" }, r.nom), el("span", { class: "objet" }, r.objet[0].toUpperCase() + r.objet.slice(1)), el("div", { class: "jauges" }, jauge("Vie", r.pv / 1.3), jauge("Poids", r.poids / 1.45 * 100), jauge("Visée", r.precision / .32)),
      el("div", { class: "capacites" }, [r.base, r.saut, ...r.armes].map(a => carte(a, Moteur.ARMES[a].nom, Moteur.ARMES[a].aide, u)), carte(r.trait, r.pouvoir[0], r.pouvoir[1], u, "permanent"))),
    el("div", { class: "garage" }, TYPES.map(t => el("button", { type: "button", "aria-label": Moteur.ROBOTS[t].nom, "aria-pressed": String(t === memo.type), disabled: fait && !entre, onclick: () => choisir(t) }, vitre(t, t === memo.type ? coul : "#6a7390", (long_ / u < 760 ? 53 : 62) * u)))), el("div", { class: "suite" }, suite));
}
let vuChoix = "", vuTank = "";

/* ---------- L'écran de jeu ---------- */
const FLECHE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', LOUPE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
let large = false, geste = null;
function installer() {
  const toile = el("canvas", { class: "toile", tabindex: "0", "aria-label": "Le terrain : glisse pour viser" }), loupe = el("button", { type: "button", class: "rondelle", "aria-label": "Voir tout le terrain", "aria-pressed": "false", onclick() { large = !large; loupe.setAttribute("aria-pressed", String(large)); } }); loupe.innerHTML = LOUPE;
  parts = { toile, loupe, mot: el("div", { class: "mot", role: "status" }), temps: el("b", { class: "temps" }), etat: el("div", { class: "mon-etat" }), armes: el("div", { class: "armes" }), aide: el("div", { class: "aide" }), tirer: el("button", { type: "button", class: "tirer", onclick: tirer }), pied: el("div", { class: "pied" }), regarde: el("div", { class: "regarde" }) };
  parts.pied.append(parts.armes, parts.aide, parts.tirer); poser("combat", toile, parts.regarde, el("div", { class: "haut-jeu" }, boutonRetour(), parts.etat, parts.temps, loupe), parts.mot, parts.pied); large = false;
  film = Film.creer(toile, { maintenant: () => L.maintenant(), son: (n, o) => { if (!surTV()) Sons.jouer(n, o); }, coul: couleurs, fini: () => { interface_(); pied(); }, evenement: ev => { if (ev.t === "aie" && ev.id === s?.moi) { navigator.vibrate?.(60); interface_(); } if (ev.t === "ko" && ev.id === s?.moi) interface_(); if (ev.t === "ko" && !surTV()) annoncer(ev); } });
  toile.onpointerdown = ev => { if (geste || !peutViser()) return; ev.preventDefault(); toile.focus({ preventScroll: true }); try { toile.setPointerCapture(ev.pointerId); } catch {} geste = { id: ev.pointerId, x: vu(ev)[0], y: vu(ev)[1], x0: action?.x ?? 0, y0: action?.y ?? 0 }; if (elimine()) viserFrappe(ev); };
  toile.onpointermove = ev => { if (ev.pointerId !== geste?.id) return; if (elimine()) return viserFrappe(ev); const k = 100 / Math.min(150, court * .34), [x, y] = vu(ev); viser(geste.x0 + (x - geste.x) * k, geste.y0 + (y - geste.y) * k); };
  toile.onpointerup = toile.onpointercancel = ev => { if (ev.pointerId === geste?.id) geste = null; };
  toile.onkeydown = ev => { const a = action; if (!peutViser() || elimine() || !a) return; const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[ev.key]; if (d) { ev.preventDefault(); viser(a.x + d[0], a.y + d[1]); } else if (ev.key === "Enter") tirer(); else if (/^[1-4]$/.test(ev.key)) prendre(ev.key - 1); };
  mesurer(); avantImage = performance.now(); boucle = requestAnimationFrame(image_);
}
// La manette a son propre espace. Le canevas conserve la même échelle sur les deux axes.
function dimensionner() {
  const k = Math.min(2, devicePixelRatio || 1);
  ecran.classList.toggle("serre", long_ / unite < 800);
  const h = court - (parts.pied.hidden ? 0 : parts.pied.offsetHeight);
  parts.toile.style.height = h + "px";
  parts.toile.width = Math.round(long_ * k);
  parts.toile.height = Math.round(h * k);
  film.cam = null;
}
function mesurer() { coucher(); if (!film) { if (ecran && s) suivre(); return; } dimensionner(); }
addEventListener("resize", mesurer);
const elimine = () => { const b = moi(); return !!b && !b.vif; }, termine = () => Moteur.vivants(E().apres).length < 2, enChoix = () => s && E().phase === "tour" && film && !film.joue() && L.maintenant() >= E().t0 + (E().avant ? 0 : E().ms) && !termine(), peutViser = () => enChoix() && !envoye && !E().pause && !!moi();
function image_(t) {
  if (!film || !s) return; boucle = requestAnimationFrame(image_); const dt = Math.min(.1, (t - avantImage) / 1000); avantImage = t; const e = E(); if (e.phase !== "tour") return; const b = moi(), choix = enChoix(), a = action ?? envoye;
  const seul = surTV() && !choix && !!b; ecran.classList.toggle("tele", seul); // le combat est sur la TV
  if (seul) film.tic(); else {
    const v = choix && b?.vif && a && a.a >= 0 ? { id: b.id, x: a.x, y: a.y, bx: b.x, by: b.y, arme: Moteur.ARMES[Moteur.armeDe(b, a.a)], pts: Moteur.apercu(e.apres, b.id, a), couleur: envoye ? "#7fdda5" : "#fff3dc" } : null;
    film.image(dt, { cadre: choix && b?.vif && !large ? "moi" : choix || !e.avant ? "tout" : "action", entier: choix && (large || !b?.vif), decale: -.055, coul: couleurs(), photos: photos(), noms: Object.fromEntries(e.gens.map(g => [g.id, g.id === s.moi ? "Toi" : g.pseudo])), moi: s.moi, repere: choix, faits: choix ? Object.fromEntries(e.faits.map(id => [id, 1])) : null, visee: v, zone: choix && b && !b.vif && a?.frappe, joie: !film.joue() && termine() && Moteur.vivants(e.apres)[0]?.id });
    if (choix && b?.vif && !large) reperes(e, b);
  }
  const reste = Math.ceil((e.lim - L.maintenant()) / 1000), n = choix && !e.pause && reste < 60 ? Math.max(0, reste) : ""; if (parts.temps.textContent !== String(n)) { parts.temps.textContent = n; parts.temps.classList.toggle("vite", n !== "" && n <= 5 && !envoye); if (choix && !envoye && b) Sons.decompte(vuSerie, n <= 5 ? n : 0); }
  if (choix !== parts.choix) { parts.choix = choix; interface_(); pied(); if (choix && b) { Sons.jouer("nouvelle", { volume: .5 });  } }
  // La visée en cours part toute seule à la fin du temps ; et on répète tant que l'hôte n'a pas répondu.
  if (choix && b && !e.pause && !envoye && e.lim - L.maintenant() < 150 && a && complet(b, a)) tirer();
  if (envoye && recu !== vuSerie && !e.faits.includes(s.moi) && Date.now() - envoi > 4000) transmettre();
}
// Les photos de profil, pour la vitre des tanks.
const IMG = {};
function photos() { const o = {}; for (const j of s.joueurs) if (/^data:image\//.test(j.photo ?? "")) { if (IMG[j.id]?.src !== j.photo) { IMG[j.id] = new Image(); IMG[j.id].src = j.photo; } o[j.id] = IMG[j.id]; } return o; }
// Sur le bord de l'écran, une flèche vers chaque adversaire hors champ.
function reperes(e, b) {
  const x = film.ctx, k = Math.min(2, devicePixelRatio || 1), L_ = parts.toile.width, A = parts.toile.height, m = 26 * k, bas = m, haut = 76 * unite * k, c = couleurs(); x.save();
  for (const o of e.apres.bots) { if (!o.vif || o === b) continue; const [px, py] = film.versEcran(o.x, o.y); if (px > 0 && px < L_ && py > haut && py < A) continue; const qx = Math.max(m, Math.min(L_ - m, px)), qy = Math.max(haut, Math.min(A - bas, py)), g = Math.atan2(py - qy, px - qx); x.setTransform(k, 0, 0, k, qx, qy); x.rotate(g); x.beginPath(); x.moveTo(20, 0); x.lineTo(7, -11); x.lineTo(7, 11); x.fillStyle = "#fff3dc"; x.fill(); x.rotate(-g); x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fillStyle = "#fff3dc"; x.fill(); x.beginPath(); x.arc(0, 0, 12, 0, 7); x.fillStyle = c[o.id]; x.fill(); x.fillStyle = "#fff"; x.font = "14px 'Lilita One','Host Grotesk',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText([...nom(o.id)][0].toUpperCase(), 0, 1); }
  x.restore();
}
const sansVisee = A => A.genre === "onde" || A.genre === "bouclier", complet = (b, a) => b.vif ? a.a >= 0 && (sansVisee(Moteur.ARMES[Moteur.armeDe(b, a.a)]) || Math.hypot(a.x, a.y) > 8) : a.frappe >= 0;
function viser(x, y) { const l = Math.hypot(x, y), k = l > 100 ? 100 / l : 1, b = moi(); if (!action) prendre(1); if (!action) return; const avant = complet(b, action); action.x = Math.round(x * k); action.y = Math.round(y * k); if (avant !== complet(b, action)) pied(); else puissance(action); }
function viserFrappe(ev) { const k = parts.toile.width / long_, [x, y] = vu(ev); action = { a: -1, frappe: Math.max(150, Math.min(1450, Math.round(film.versMonde(x * k, y * k)[0]))) }; parts.tirer.disabled = false; }
function prendre(n) { const b = moi(); if (!b?.vif || envoye || !enChoix() || !Moteur.dispo(b, n)) return; Sons.jouer("clic"); action = { a: n, x: action?.x ?? 0, y: action?.y ?? 0, o: action?.a === n ? action.o : 0 }; pied(); }
function tirer() { const b = moi(); if (envoye) { if (E().faits.includes(s.moi) || recu) { L.envoyer("hote", "choix", { cle: vuSerie, annule: true }); } action = envoye; envoye = null; recu = ""; return pied(); } if (!peutViser() || !action || !complet(b, action)) return; envoye = action; action = null; Sons.jouer("envoye"); transmettre(); pied(); }
function transmettre() { envoi = Date.now(); L.envoyer("hote", "choix", { cle: vuSerie, ...envoye }); }
let minuterieMot = 0;
function annoncer(ev) { const e = E(), a = ev.par && ev.par !== ev.id, t = ev.comment === "eau" ? "à l'eau" : ev.comment === "lave" ? "dans la lave" : ev.comment === "vide" ? "dans le vide" : "en morceaux"; parts.mot.replaceChildren(el("b", {}, ev.id === s.moi ? `Tu finis ${t} !` : `${nom(ev.id)} ${t} !`), a && el("span", {}, ev.par === s.moi ? "Grâce à toi" : `Grâce à ${nom(ev.par)}`)); parts.mot.classList.add("vu"); clearTimeout(minuterieMot); minuterieMot = setTimeout(() => { parts.mot?.classList.remove("vu"); }, 1900); }
// Le haut de l'écran et le message du moment.
function interface_() {
  if (!film) return; const e = E(), b = moi(), etat = film.E && Moteur.trouver(film.E, s.moi) || b, vif = !!etat?.vif; if (e.phase !== "tour") return;
  parts.etat.replaceChildren(...(b ? [vitre(b.type, couleurs()[s.moi], 46 * unite), el("span", {}, el("b", {}, vif ? Moteur.ROBOTS[b.type].nom : "Éliminé"), el("i", { class: "vie" }, el("u", { style: `width:${vif ? etat.pv / Moteur.ROBOTS[b.type].pv * 100 : 0}%`, class: etat.pv < Moteur.ROBOTS[b.type].pv * .3 ? "bas" : "" }), el("em", {}, String(vif ? etat.pv : 0))))] : [el("span", {}, el("b", {}, "Tu regardes"), el("small", {}, "Tu joueras la prochaine partie"))]));
  if (!e.avant && L.maintenant() < e.t0 + e.ms) { parts.mot.replaceChildren(el("b", {}, Cartes[e.apres.carte].nom), el("span", {}, `Combat ${e.m} sur ${e.manches}`)); parts.mot.classList.add("vu"); clearTimeout(minuterieMot); minuterieMot = setTimeout(() => parts.mot?.classList.remove("vu"), Math.max(300, e.t0 + e.ms - L.maintenant())); }
  parts.regarde.replaceChildren(...(b ? [el("div", { class: "rayons" }), dessin(300 * unite, 200 * unite, x => Dessin.robot(x, b.type, couleurs()[s.moi], 116 * unite, 124 * unite, 96 * unite, { t: 1, s: 1, ko: !vif })), el("b", {}, "Regarde la TV !")] : []));
}
const CIBLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/></svg>';
function puissance(a) {
  if (!parts.force?.isConnected) return;
  const valeur = Math.min(100, Math.round(Math.hypot(a.x, a.y)));
  parts.force.textContent = valeur + " %";
  if (parts.barre?.isConnected) parts.barre.style.width = valeur + "%";
}
const courts = { braises: "Braises", bloc: "Bloc", venin: "Venin", envol: "Envol", rugit: "Rugir" };
function pied() {
  if (!film || E().phase !== "tour") return; const e = E(), b = moi(), choix = enChoix(), a = action ?? envoye; const cache = !choix || !b; if (parts.pied.hidden !== cache) { parts.pied.hidden = cache; dimensionner(); } parts.loupe.hidden = !b?.vif || !choix; if (!choix || !b) return;
  const gros = (texte, libre, annule) => { parts.tirer.innerHTML = annule ? "" : CIBLE; parts.tirer.append(el("b", {}, texte)); parts.tirer.disabled = !libre; parts.tirer.classList.toggle("annule", !!annule); };
  parts.pied.classList.toggle("elimine", !b.vif);
  if (!b.vif) { parts.armes.replaceChildren(); parts.aide.replaceChildren(el("p", {}, el("b", {}, envoye ? "Cible choisie" : "Éliminé, mais pas fini !"), envoye ? "Si une frappe est tirée, elle peut tomber là." : "Touche le terrain pour viser la prochaine frappe aérienne.")); gros(envoye ? "Changer" : "Viser", envoye || action?.frappe >= 0, envoye); return; }
  if (!a) { prendre(1); return; }
  const code = Moteur.armeDe(b, a.a), A = Moteur.ARMES[code], u = unite;
  parts.armes.replaceChildren(...[0, 1, 2, 3].map(n => {
    const c = Moteur.armeDe(b, n), ok = Moteur.dispo(b, n), att = n > 1 ? b.att[n - 2] : 0;
    const nom = Moteur.ARMES[c].nom, court = ["Saut", "Tir"][n] || courts[c] || nom;
    const etat = ok ? "" : n ? pl(att, "tour") : "Gelé";
    return el("button", { type: "button", class: "arme", "aria-pressed": String(a.a === n),
      "aria-label": [court, nom !== court && nom, etat].filter(Boolean).join(", "),
      disabled: !ok || !!envoye && a.a !== n, onclick: () => prendre(n) },
      dessin(46 * u, 46 * u, x => Dessin.icone(x, c, 23 * u, 23 * u, 38 * u)),
      el("span", {}, court), !ok && el("i", {}, etat));
  }));
  const etats = [b.fiole && (b.fiole === "poison" ? "Tir empoisonné" : "Tir glacé"), b.punch && "Dégâts +50 %", b.armure && "Armure", b.poison && `Poison : ${pl(b.poison, "tour")}`].filter(Boolean);
  const autres = Moteur.vivants(e.apres).filter(o => o.id !== s.moi && !e.faits.includes(o.id)).length;
  const guide = !sansVisee(A) && !complet(b, a), regle = !envoye && A.reglages;
  const message = envoye ? (autres ? "On attend encore " + pl(autres, "tank") + "." : "Tout le monde a choisi.") :
    guide ? (a.a === 0 ? "Glisse vers le point de saut" : "Glisse sur le terrain pour viser") : A.aide;
  const info = el("div", { class: "action" },
    el("b", {}, envoye ? "Action confirmée" : A.nom),
    !envoye && !sansVisee(A) && (parts.force = el("strong", { "aria-label": "Puissance" })));
  parts.aide.replaceChildren(...[info,
    !regle && el("span", { class: "consigne" }, message),
    !envoye && !sansVisee(A) && !regle && el("div", { class: "force" }, parts.barre = el("i")),
    !!etats.length && !envoye && el("div", { class: "etats" }, etats.map(t => el("span", {}, t))),
    regle && el("div", { class: "reglages", "aria-label": A.nom }, A.reglages.map(([n], i) =>
      el("button", { type: "button", "aria-pressed": String((a.o | 0) === i), onclick() { a.o = i; Sons.jouer("clic"); pied(); } }, n)))].filter(Boolean));
  puissance(a);
  gros(envoye ? "Annuler" : A.genre === "saut" || A.genre === "envol" ? "Sauter" : sansVisee(A) ? "Activer" : A.genre === "charge" ? "Foncer" : "Feu !", envoye || complet(b, a), envoye);
}

/* ---------- Entre deux combats et à la fin ---------- */
function lignes(e, detail) {
  const l = [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]); return el("ul", { class: "liste resultats" }, l.map(g => { const j = s.joueurs.find(x => x.id === g.id); return el("li", { class: g.id === s.moi ? "moi" : "" }, portrait(e.types[g.id] ?? "fournaise", g.coul, 54), el("div", {}, el("b", {}, j ? nom(g.id) : g.pseudo), el("small", {}, detail(g))), el("strong", {}, String(e.points[g.id]))); }));
}
const titreDe = l => !l.length ? "Personne ne tient debout" : l.length > 1 ? `Égalité : ${liste(l.map(nom))}` : l[0] === s.moi ? "Tu es le dernier debout !" : `${nom(l[0])} est le dernier debout`;
function entracte(e) {
  if (cle === "bilan" + e.m) return; cle = "bilan" + e.m; retirer(); fermer(); Sons.commun("gong"); pret = false;
  const v = e.vainqueurs[0], u = Math.max(.72, Math.min(1.7, Math.min(innerWidth, innerHeight) / 390, Math.max(innerWidth, innerHeight) / 760)); poser("choix bilan", el("div", { class: "rayons" }), el("div", { class: "bande" }), el("div", { class: "haut-jeu" }, boutonRetour(), el("b", { class: "titre" }, titreDe(e.vainqueurs))),
    v && el("div", { class: "vitrine" }, el("i", { class: "socle" }), vivant(430 * u, 236 * u, (x, t) => Dessin.robot(x, e.types[v], couleurs()[v], 128 * u, 142 * u, 112 * u, { t, s: 1, joie: true, photo: photos()[v] }), "grand-tank arrive")),
    el("div", { class: "scores" + (e.gens.length > 5 ? " serre" : "") }, [...e.gens].sort((a, b) => e.points[b.id] - e.points[a.id]).map((g, i) => el("div", { class: g.id === s.moi ? "moi" : "", style: `--c:${g.coul}` }, el("b", { class: "rang" }, String(i + 1)), vitre(e.types[g.id] ?? "fournaise", g.coul, (e.gens.length > 5 ? 26 : 38) * u), el("span", {}, s.joueurs.some(j => j.id === g.id) ? nom(g.id) : g.pseudo), e.gains[g.id] ? el("em", {}, "+" + e.gains[g.id]) : "", el("strong", {}, String(e.points[g.id]))))),
    el("div", { class: "suite" }, duGroupe() && bouton("Changer de tank", changerRobot, "petit"), s.estHote ? bouton("Combat suivant", ev => { ev.currentTarget.disabled = true; Hote.suite(); }, "gros") : el("p", { class: "attendre" }, `Combat ${e.m} sur ${e.manches}`))); if (v) ecran.style.setProperty("--lueur", Dessin.TANKS[e.types[v]].lueur);
}
function changerRobot() { ouvrir(el("h2", {}, "Changer de tank"), el("div", { class: "grille" }, TYPES.map(t => el("button", { type: "button", "aria-pressed": String(t === memo.type), onclick() { memo.type = t; garder(); L.envoyer("hote", "robot", { type: t }); Sons.jouer("pop"); fermer(); } }, portrait(t, couleurs()[s.moi], 64), el("span", {}, Moteur.ROBOTS[t].nom)))), bouton("Fermer", fermer)); }
function resultat(e) {
  if (L.lienTV !== "absente" && !s.essai && suspense !== e.n) { if (cle === "suspense" + e.n) return; cle = "suspense" + e.n; retirer(); fermer(); poser("combat tele", el("div", { class: "regarde" }, el("div", { class: "rayons" }), dessin(300, 200, x => Dessin.robot(x, e.types[s.moi] ?? "fournaise", couleurs()[s.moi] ?? "#5b3aa8", 116, 124, 96, { t: 1, s: 1 })), el("b", {}, "Qui gagne la partie ?"))); setTimeout(() => { suspense = e.n; if (s && E().n === e.n) suivre(); }, 4600); return; }
  const c = "fin" + e.n + s.estHote; if (cle === c) return; cle = c; retirer(); fermer(); const g = e.gagnants, gagne = g.includes(s.moi), humains = e.gens.filter(x => !x.ia).length, compte = humains > 1 && duGroupe() && !s.essai; if (duGroupe()) Sons.fin(e.n, gagne); else Sons.fin(e.n);
  if (bilanDe !== e.n) { bilanDe = e.n; bilan = null; if (duGroupe() && humains > 1 && memo.comptee !== e.n) { memo.comptee = e.n; garder(); Compte.terminer(JEU, gagne, { points: e.points[s.moi], elimines: e.bilan[s.moi]?.elim ?? 0 }); try { bilan = Passe.bilan(); } catch (x) { console.warn(x); } } }
  montrer(el("div", { class: "fin" }, vivant(240, 170, (x, t) => Dessin.robot(x, e.types[g[0]], couleurs()[g[0]], 104, 112, 74, { t, s: 1, joie: true, photo: photos()[g[0]] }), "portrait"), el("h2", {}, g.length > 1 ? `Égalité : ${liste(g.map(nom))}` : gagne ? "Tu as gagné !" : `${nom(g[0])} gagne la partie !`), !compte && !s.essai && duGroupe() && el("p", { class: "doux" }, "Une partie contre l'ordinateur seulement ne compte pas dans tes statistiques.")),
    lignes(e, x => `${pl(e.bilan[x.id].elim, "tank")} éliminé${e.bilan[x.id].elim > 1 ? "s" : ""}, ${pl(e.bilan[x.id].deg, "dégât")}`), bilan,
    el("div", { class: "bas" }, s.estHote ? [bouton("Revanche", ev => { ev.currentTarget.disabled = true; pret = false; lancer(true); }, "fort"), bouton("Changer les options", ev => { const b = ev.currentTarget; b.disabled = true; s.rejouer().catch(x => { b.disabled = false; ouvrir(el("p", {}, Salon.phrase(x)), bouton("D'accord", fermer)); }); }, "lien")] : el("p", { class: "doux centre" }, "L'hôte peut lancer une revanche.")));
}

accueil();
if (new URLSearchParams(location.search).get("code") || Essai.actif) jouer();
}
