// Les règles de « Casse-boulons » : tout le monde choisit en secret, puis tout part d'un coup. ES5 : lu par la TV et les téléphones.
// Le calcul est le même partout (pas de cosinus ni de hasard du navigateur) : l'hôte envoie l'état d'avant, les choix et l'état d'après, et chaque écran rejoue le tour.
//   Moteur.creer([{ id, type }], "lac", graine)      -> E, l'état au repos (du JSON simple)
//   Moteur.jouer(E, { id: { a, x, y, o } }, frappe)  -> S, le tour en train de se jouer ; Moteur.pas(S) avance d'un soixantième et rend faux quand c'est fini ; S.ev : ce qui vient d'arriver
//   Moteur.resoudre(E, choix, frappe)                -> { etat, pas, ko } d'un coup
//   Moteur.apercu(E, id, choix)                      -> [x, y, x, y…] : la ligne de visée, plus ou moins longue selon la précision du robot
// Un choix : a = 0 à 3 (saut, missile, spéciale 1, spéciale 2), x et y = la visée (entiers, 100 de long au plus), o = le réglage de l'arme.
var Moteur = (function () {
  "use strict";
  var W = 1600, H = 900, G = 1400 / 3600, R = 30, MAXPAS = 900, RECUL = .72, sq = Math.sqrt;

  // v : vitesse au plus fort (par pas), g : poids du tir, r : grosseur, deg : dégâts, ray : portée du souffle, pousse : recul, pause : tours d'attente.
  var ARMES = {
    // Le tir de base de chaque tank. bonds : combien de rebonds avant d'exploser. pousse négatif : attire au lieu de repousser.
    lave: { nom: "Obus de lave", aide: "Met le feu : 8 dégâts de plus à la fin du tour.", v: 20, g: 1, r: 10, deg: 20, ray: 92, pousse: 8, effet: "feu" },
    pic: { nom: "Pic de glace", aide: "File vite et ricoche une fois.", v: 24, g: .7, r: 9, deg: 25, ray: 84, pousse: 8, rebond: .8, bonds: 1 },
    rayon: { nom: "Rayon du vide", aide: "Tout droit. Attire vers lui au lieu de repousser.", v: 23, fixe: 1, g: 0, r: 8, deg: 22, ray: 105, pousse: -9 },
    glaire: { nom: "Glaire", aide: "Rebondit deux fois, puis éclate.", v: 20, g: 1, r: 11, deg: 27, ray: 105, pousse: 8, rebond: .62, bonds: 2 },
    fonte: { nom: "Boulet de fonte", aide: "Court et lourd, mais il envoie valser.", v: 18.5, g: 1.1, r: 12, deg: 25, ray: 95, pousse: 13 },
    // Le saut de chaque tank. leger : la part de gravité, glisse et bond : à l'arrivée, souffle : l'explosion du départ.
    reacteur: { nom: "Réacteurs", aide: "Décolle en brûlant ceux qui sont à côté.", genre: "saut", v: 15.2, souffle: "flamme" },
    patin: { nom: "Patinage", aide: "Glisse très loin en touchant le sol.", genre: "saut", v: 15.6, glisse: 1 },
    levite: { nom: "Lévitation", aide: "Plane longtemps avant de retomber.", genre: "saut", v: 12.4, leger: .52 },
    bond: { nom: "Double bond", aide: "Rebondit une fois en touchant le sol.", genre: "saut", v: 16, bond: .78 },
    ruade: { nom: "Écrasement", aide: "Retomber sur quelqu'un l'écrase.", genre: "saut", v: 15.8, ecrase: 26 },
    flamme: { deg: 10, ray: 105, pousse: 7, effet: "feu" },
    braises: { nom: "Double braise", aide: "Deux boules de lave d'un coup.", v: 20, g: 1, r: 10, deg: 21, ray: 85, pousse: 7, n: 2, reglages: [["Serré", .07], ["Large", .2]], pause: 2 },
    meteore: { nom: "Météore", aide: "Lourd, lent, énorme explosion.", v: 16, g: 1.15, r: 15, deg: 44, ray: 160, pousse: 12, pause: 4 },
    bloc: { nom: "Bloc de glace", aide: "Gèle : pas de saut au tour suivant.", v: 21, g: 1, r: 12, deg: 24, ray: 105, pousse: 6, effet: "glace", pause: 3 },
    egide: { nom: "Bouclier", aide: "Presque aucun dégât ni recul ce tour-ci.", genre: "bouclier", pause: 3 },
    trou: { nom: "Trou noir", aide: "Aspire tout le monde, puis explose.", v: 18, g: 1, r: 12, deg: 30, ray: 130, pousse: 10, trou: 1, pause: 4 },
    blizzard: { nom: "Blizzard", aide: "Repousse très fort tout autour de toi.", genre: "onde", deg: 14, ray: 235, pousse: 21, pause: 2 },
    faille: { nom: "Faille", aide: "Tu réapparais là où elle tombe, et ça souffle les voisins.", v: 21, g: 1, r: 11, deg: 16, ray: 130, pousse: 13, saute: 1, pause: 3 },
    jet: { nom: "Arc électrique", aide: "File tout droit, sans retomber.", v: 25, fixe: 1, g: 0, r: 9, deg: 32, ray: 75, pousse: 12, pause: 2 },
    venin: { nom: "Crachat toxique", aide: "10 dégâts par tour pendant 3 tours.", v: 19, g: 1, r: 12, deg: 8, ray: 130, pousse: 3, effet: "poison", pause: 4 },
    belier: { nom: "Charge", aide: "Fonce, corne en avant, et percute les autres.", genre: "charge", v: 19, deg: 26, pousse: 11, pause: 2 },
    chaussettes: { nom: "Billes", aide: "Cinq billes qui rebondissent.", v: 18, g: 1, r: 9, deg: 14, ray: 70, pousse: 5, n: 5, ecart: .16, meche: 75, rebond: .6, pause: 4 },
    rafale: { nom: "Rafale", aide: "Trois tirs à la suite.", v: 23, g: .8, r: 7, deg: 17, ray: 70, pousse: 5, suite: 3, pause: 2 },
    envol: { nom: "Saut du crapaud", aide: "Un bond géant qui secoue à l'arrivée.", genre: "envol", v: 23, deg: 20, ray: 140, pousse: 11, pause: 3 },
    tetu: { nom: "Missile têtu", aide: "Cherche tout seul le tank le plus proche.", v: 12, fixe: 1, g: 0, r: 10, deg: 30, ray: 90, pousse: 7, guide: 1, pause: 4 },
    mine: { nom: "Mine", aide: "Reste posée et explose quand on approche.", v: 15, g: 1, r: 11, deg: 40, ray: 130, pousse: 13, mine: 1, pause: 2 },
    rugit: { nom: "Rugissement", aide: "Une onde qui traverse les murs.", v: 17, fixe: 1, g: 0, r: 13, deg: 21, ray: 72, pousse: 6, perce: 1, pause: 3 },
    popcorn: { nom: "Boule de foudre", aide: "Rebondit, explose, et recommence en petit.", v: 18, g: 1, r: 12, deg: 20, ray: 95, pousse: 7, rebond: .5, eclats: 5, reglages: [["1 s", 60], ["2 s", 120], ["3 s", 180]], pause: 3 },
    eclat: { v: 1, g: 1, r: 6, deg: 9, ray: 52, pousse: 4 },
    auto: { deg: 18, ray: 125, pousse: 10 },
    eruption: { deg: 30, ray: 185, pousse: 14, effet: "feu" },
    bombe: { nom: "Frappe aérienne", v: 1, g: 1, r: 13, deg: 24, ray: 100, pousse: 9 }
  };
  // pv : points de vie. poids : un lourd recule moins et saute moins haut. precision : longueur de la ligne de visée, en pas de calcul.
  // trait : le pouvoir que le tank a tout le temps (cherche son nom dans ce fichier pour voir ce qu'il change).
  var ROBOTS = {
    fournaise: { nom: "Fournaise", objet: "la forge du volcan", pv: 112, poids: 1.2, precision: 23, base: "lave", saut: "reacteur", armes: ["braises", "meteore"], trait: "eruption", pouvoir: ["Éruption", "Éliminé, il explose deux fois plus fort."] },
    givral: { nom: "Givral", objet: "le mammouth de glace", pv: 112, poids: 1.4, precision: 18, base: "pic", saut: "patin", armes: ["bloc", "blizzard"], trait: "fourrure", pouvoir: ["Fourrure gelée", "15 % de dégâts en moins, et jamais gelé."] },
    neant: { nom: "Néant", objet: "la machine du vide", pv: 88, poids: .95, precision: 28, base: "rayon", saut: "levite", armes: ["trou", "faille"], trait: "retour", pouvoir: ["Retour du vide", "Sa première chute coûte 40 points, pas la vie."] },
    crapule: { nom: "Crapule", objet: "le crapaud toxique", pv: 118, poids: .95, precision: 27, base: "glaire", saut: "bond", armes: ["venin", "envol"], trait: "pustules", pouvoir: ["Pustules", "Empoisonne ceux qui le touchent."] },
    bourrin: { nom: "Bourrin", objet: "le rhinocéros blindé", pv: 114, poids: 1.35, precision: 20, base: "fonte", saut: "ruade", armes: ["belier", "rugit"], trait: "rage", pouvoir: ["Rage", "Sous 45 points de vie, il frappe 35 % plus fort."] }
  };
  var BONUS = { soin: "Trousse de soin", recharge: "Recharge", punch: "Dégâts +50 %", armure: "Armure", poison: "Fiole de poison", glace: "Fiole de glace" }, SORTES = ["soin", "soin", "recharge", "punch", "armure", "poison", "glace"];
  var SEC = 11; // à partir de ce tour, le niveau monte ou les frappes n'arrêtent plus

  // Un hasard partagé : la même graine donne la même suite sur tous les écrans.
  function hasard(E) { E.g = E.g * 16807 % 2147483647; return E.g / 2147483647; }
  function copie(x) { return JSON.parse(JSON.stringify(x)); }
  function trouver(E, id) { for (var i = 0; i < E.bots.length; i++) if (E.bots[i].id === id) return E.bots[i]; return null; }
  function armeDe(b, a) { return a === 0 ? ROBOTS[b.type].saut : a === 1 ? ROBOTS[b.type].base : ROBOTS[b.type].armes[a - 2]; }
  function vivants(E) { var l = [], i; for (i = 0; i < E.bots.length; i++) if (E.bots[i].vif) l.push(E.bots[i]); return l; }
  function dispo(b, a) { return a === 0 ? !b.gel : a === 1 || !(b.att[a - 2] > 0); }

  function creer(joueurs, carte, graine) {
    var E = { carte: carte, g: graine % 2147483646 + 1, tour: 1, eau: Cartes[carte].eau, sols: [], bots: [], bonus: [], mines: [], frappe: null }, i, n = Cartes[carte].nids.slice(), k, r, j;
    for (i = 0; i < Cartes[carte].sols.length; i++) E.sols.push(Cartes[carte].sols[i].casse || 0);
    for (i = 0; i < joueurs.length; i++) {
      // Les plus éloignés possible les uns des autres, avec un peu de hasard.
      for (k = 0, r = -1, j = 0; j < n.length; j++) { var d = 1e9, m; for (m = 0; m < E.bots.length; m++) d = Math.min(d, (E.bots[m].x - n[j][0]) * (E.bots[m].x - n[j][0]) + (E.bots[m].y - n[j][1]) * (E.bots[m].y - n[j][1])); d = Math.min(d, 90000) * (.6 + hasard(E)); if (d > r) { r = d; k = j; } }
      r = ROBOTS[joueurs[i].type]; E.bots.push({ id: joueurs[i].id, type: joueurs[i].type, x: n[k][0], y: n[k][1] - R - 2, s: n[k][0] > W / 2 ? -1 : 1, pv: r.pv, vif: 1, att: [0, 0], gel: 0, poison: 0, feu: 0, retour: 0, punch: 0, armure: 0, fiole: "", elim: 0, deg: 0, ko: 0 }); n.splice(k, 1);
    }
    return E;
  }

  /* ---------- Le terrain ---------- */
  var boites = {};
  function boite(carte) { var l, i, k, p, b; if (boites[carte]) return boites[carte]; l = []; for (i = 0; i < Cartes[carte].sols.length; i++) { p = Cartes[carte].sols[i].p; b = [1e9, 1e9, -1e9, -1e9]; for (k = 0; k < p.length; k += 2) { b[0] = Math.min(b[0], p[k]); b[1] = Math.min(b[1], p[k + 1]); b[2] = Math.max(b[2], p[k]); b[3] = Math.max(b[3], p[k + 1]); } l.push(b); } return boites[carte] = l; }
  // Le contact le plus enfoncé d'un rond avec le terrain : { x, y } la direction pour sortir, d la profondeur, i le morceau.
  function contact(E, x, y, r) {
    var C = Cartes[E.carte].sols, B = boite(E.carte), i, k, p, n, ax, ay, bx, by, t, dx, dy, d, m, mx, my, dedans, c = null;
    for (i = 0; i < C.length; i++) {
      if (C[i].casse && E.sols[i] <= 0) continue; if (x < B[i][0] - r || x > B[i][2] + r || y < B[i][1] - r || y > B[i][3] + r) continue;
      p = C[i].p; n = p.length; m = 1e18; dedans = false; mx = my = 0;
      for (k = 0; k < n; k += 2) {
        ax = p[k]; ay = p[k + 1]; bx = p[(k + 2) % n]; by = p[(k + 3) % n];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) dedans = !dedans;
        dx = bx - ax; dy = by - ay; t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - ax - t * dx; dy = y - ay - t * dy; d = dx * dx + dy * dy; if (d < m) { m = d; mx = dx; my = dy; }
      }
      d = sq(m); if (!dedans && d >= r) continue; if (d < 1e-6) { mx = 0; my = -1; d = 1; m = 0; if (dedans) dedans = false; } 
      m = dedans ? d + r : r - (m === 0 ? 0 : d); if (!c || m > c.d) c = { x: (dedans ? -mx : mx) / d, y: (dedans ? -my : my) / d, d: m, i: i };
    }
    return c;
  }
  // Les passages verts : ce qui sort d'un côté revient de l'autre.
  function passer(E, o) { var p = Cartes[E.carte].portes; if (!p || o.y < p[0] || o.y > p[1]) return false; if (o.x < 0 && o.vx < 0) { o.x += W; return true; } if (o.x > W && o.vx > 0) { o.x -= W; return true; } return false; }

  /* ---------- Un tour ---------- */
  function jouer(E, choix, frappe) {
    var S = { E: copie(E), n: 0, etape: 0, calme: 0, tirs: [], trous: [], file: [], ev: [], ko: 0, frappe: frappe || null }, i, b, c; S.vivants = vivants(E).length;
    for (i = 0; i < S.E.bots.length; i++) { b = S.E.bots[i]; b.vx = b.vy = 0; b.dort = S.E.eau === null || b.y <= S.E.eau + 6; b.repos = 0; b.par = ""; b.bouclier = 0; b.charge = 0; b.envol = 0; b.fin = 0; b.saut = ""; c = choix[b.id]; if (b.vif && c && dispo(b, c.a)) agir(S, b, c); }
    return S;
  }
  function elan(c, v, fixe) { var d = sq(c.x * c.x + c.y * c.y), k; if (d < 1) return [0, 0]; k = fixe ? v / d : v * Math.min(1, d / 100) / d; return [c.x * k, c.y * k]; }
  function sauter(b, c, v) { var e = elan(c, v * (1.12 - .12 * ROBOTS[b.type].poids)); b.vx = e[0]; b.vy = e[1]; b.dort = false; b.repos = 0; if (e[0]) b.s = e[0] < 0 ? -1 : 1; }
  function agir(S, b, c) {
    var nom = armeDe(b, c.a), A = ARMES[nom], i, e, k, o = A.reglages ? (A.reglages[c.o | 0] || A.reglages[0])[1] : 0, n = A.n || 1; if (c.a > 1) b.att[c.a - 2] = A.pause + 1;
    if (c.x) b.s = c.x < 0 ? -1 : 1; S.ev.push({ t: "agit", id: b.id, arme: nom, x: b.x, y: b.y });
    if (A.genre === "saut") { sauter(b, c, A.v); b.saut = nom; if (A.souffle) boum(S, b.x, b.y + R, A.souffle, b.id, { sauf: b.id }); } else if (A.genre === "envol") { sauter(b, c, A.v); b.envol = 1; } else if (A.genre === "bouclier") b.bouclier = 1;
    else if (A.genre === "onde") S.file.push({ n: 14, x: b.x, y: b.y, arme: nom, de: b.id, sauf: b.id });
    else if (A.genre === "charge") { e = elan(c, A.v, 1); b.vx = e[0]; b.vy = e[1] - 2; b.dort = false; b.charge = 34; b.vus = {}; }
    else {
      for (i = 0; i < n; i++) { k = n > 1 ? (i - (n - 1) / 2) * (A.reglages ? o : A.ecart) : 0; S.file.push({ n: 1, de: b.id, arme: nom, c: { x: c.x - c.y * k, y: c.y + c.x * k }, o: o }); }
      for (i = 1; i < (A.suite || 1); i++) S.file.push({ n: 1 + i * 11, de: b.id, arme: nom, c: c, o: 0 });
    }
  }
  function tirer(S, f) {
    var b = trouver(S.E, f.de), A = ARMES[f.arme], e = elan(f.c, A.v, A.fixe), d = sq(e[0] * e[0] + e[1] * e[1]) || 1; if (!b || !b.vif) return;
    S.tirs.push({ x: b.x + e[0] / d * 20, y: b.y + e[1] / d * 20, vx: e[0], vy: e[1], arme: f.arme, de: b.id, age: 0, meche: f.arme === "popcorn" ? f.o : A.meche || 0, fiole: b.fiole }); if (b.fiole) b.fiole = "";
    S.ev.push({ t: "tir", id: b.id, arme: f.arme, x: b.x, y: b.y, vx: e[0], vy: e[1] });
  }
  function reveiller(S) { for (var i = 0; i < S.E.bots.length; i++) { S.E.bots[i].dort = false; S.E.bots[i].repos = 0; } }

  function aTrait(b, n) { return ROBOTS[b.type].trait === n; }
  function force(a) { return a ? (a.punch ? 1.5 : 1) * (aTrait(a, "rage") && a.pv < 45 ? 1.35 : 1) : 1; }
  function empoisonner(b, n, de) { if (!aTrait(b, "pustules")) { b.poison = Math.max(b.poison, n); b.emp = de; } }
  function geler(b) { if (!aTrait(b, "fourrure")) b.gel = 2; }
  function blesser(S, b, deg, de, x, y) {
    var a; if (!b.vif || deg <= 0) return; if (b.bouclier) deg *= .2; if (b.armure) deg *= .5; if (aTrait(b, "fourrure")) deg *= .85; deg = Math.max(1, Math.round(deg)); if (de && de !== b.id) b.par = de; b.pv = Math.max(0, b.pv - deg); a = de && trouver(S.E, de); if (a && a !== b) a.deg += deg;
    S.ev.push({ t: "aie", id: b.id, deg: deg, x: b.x, y: b.y }); if (b.pv <= 0 && !b.fin) { b.fin = 26; b.dort = false; }
  }
  // Les deux premiers tours poussent moins fort : personne ne doit tomber avant d'avoir joué.
  function doux(E) { return E.tour < 2 ? .3 : E.tour < 3 ? .6 : 1; }
  function boum(S, x, y, nom, de, o) {
    var A = ARMES[nom], E = S.E, i, b, dx, dy, d, f, a = de && trouver(E, de), fort = force(a), C = Cartes[E.carte].sols, c, effet = A.effet || (o && o.fiole) || ""; o = o || {};
    S.ev.push({ t: "boum", x: x, y: y, ray: A.ray, arme: nom, effet: effet });
    for (i = 0; i < E.bots.length; i++) {
      b = E.bots[i]; if (!b.vif || b.id === o.sauf) continue; dx = b.x - x; dy = b.y - y; d = sq(dx * dx + dy * dy); if (d - R * .6 > A.ray) continue;
      f = 1 - .55 * Math.max(0, d - R * .6) / A.ray; if (de && b.id !== de) b.par = de;
      dy -= 14; d = sq(dx * dx + dy * dy) || 1; var p = A.pousse * RECUL * doux(S.E) * f * (b.bouclier ? .15 : 1) / ROBOTS[b.type].poids; b.vx += dx / d * p; b.vy += dy / d * p - (b.bouclier ? 0 : 1.2); b.dort = false; b.repos = 0; b.envol = 0;
      blesser(S, b, A.deg * f * fort * (b.id === de ? .7 : 1), de);
      if (b.vif && !b.bouclier) { if (effet === "poison") empoisonner(b, 3, de); if (effet === "glace") geler(b); if (effet === "feu" && b.id !== de && !aTrait(b, "eruption")) { b.feu = 1; b.bru = de; } }
    }
    for (i = 0; i < C.length; i++) if (C[i].casse && E.sols[i] > 0) { c = boite(E.carte)[i]; dx = Math.max(c[0] - x, 0, x - c[2]); dy = Math.max(c[1] - y, 0, y - c[3]); if (dx * dx + dy * dy < A.ray * A.ray * .5) { E.sols[i] -= A.deg; if (E.sols[i] <= 0) { E.sols[i] = 0; S.ev.push({ t: "caisse", x: (c[0] + c[2]) / 2, y: (c[1] + c[3]) / 2, i: i }); reveiller(S); } } }
    for (i = E.mines.length - 1; i >= 0; i--) { d = E.mines[i]; if ((d.x - x) * (d.x - x) + (d.y - y) * (d.y - y) < A.ray * A.ray && !d.sonne) d.sonne = 14; }
  }
  function sortir(S, b, comment) {
    var a = b.par && b.par !== b.id ? trouver(S.E, b.par) : null, C = Cartes[S.E.carte], i, k, d, m, r = -1, n = null;
    if (comment !== "casse" && !b.fin && aTrait(b, "retour") && !b.retour && b.pv > 40) { // Néant : la première chute le ramène sur le nid le plus tranquille
      for (i = 0; i < C.nids.length; i++) { if (S.E.eau !== null && C.nids[i][1] > S.E.eau - 40 || contact(S.E, C.nids[i][0], C.nids[i][1] - R - 2, R - 4)) continue; for (d = 1e9, k = 0; k < S.E.bots.length; k++) { m = S.E.bots[k]; if (m.vif && m !== b) d = Math.min(d, (m.x - C.nids[i][0]) * (m.x - C.nids[i][0]) + (m.y - C.nids[i][1]) * (m.y - C.nids[i][1])); } if (d > r) { r = d; n = C.nids[i]; } }
      if (n) { S.ev.push({ t: "retour", id: b.id, x: b.x, y: Math.min(b.y, H), x2: n[0], y2: n[1] - R - 2 }); b.retour = 1; b.x = n[0]; b.y = n[1] - R - 2; b.vx = b.vy = 0; b.saut = ""; b.charge = b.envol = 0; b.dort = false; b.repos = 0; blesser(S, b, 40, b.par); b.par = ""; return; }
    }
    b.vif = 0; b.pv = 0; b.ko = S.E.tour; b.dort = true; b.vx = b.vy = 0; if (a) a.elim++; S.ko = S.n;
    S.ev.push({ t: "ko", id: b.id, par: a ? a.id : "", x: b.x, y: b.y, comment: comment });
  }

  function bouger(S, b) {
    var E = S.E, i, c, vn, v, dur, liquide = E.eau; if (!b.vif || b.dort) return; var J = ARMES[b.saut] || {}; b.vy += G * (J.leger || 1); v = sq(b.vx * b.vx + b.vy * b.vy); if (v > 24) { b.vx *= 24 / v; b.vy *= 24 / v; }
    if (b.charge > 0) { b.charge--; b.vy -= G * .8; } b.x += b.vx; b.y += b.vy; if (passer(E, b)) S.ev.push({ t: "porte", x: b.x, y: b.y }); b.sol = false;
    for (i = 0; i < 3; i++) {
      c = contact(E, b.x, b.y, R); if (!c) break; b.x += c.x * c.d; b.y += c.y * c.d; vn = b.vx * c.x + b.vy * c.y; dur = Cartes[E.carte].sols[c.i].glisse || J.glisse;
      if (vn < 0) { v = c.y < -.5 ? (vn < -7 ? .22 : 0) : .4; if (J.bond && c.y < -.5 && vn < -3) { v = J.bond; b.saut = ""; J = {}; } b.vx -= (1 + v) * vn * c.x; b.vy -= (1 + v) * vn * c.y; if (vn < -4) S.ev.push({ t: "choc", id: b.id, x: b.x - c.x * R, y: b.y - c.y * R, f: -vn }); if (b.envol && c.y < -.4) { b.envol = 0; boum(S, b.x, b.y + R, "envol", b.id, { sauf: b.id }); } }
      if (c.y < -.5) { b.sol = true; v = b.vx * -c.y + b.vy * c.x; v *= 1 - (dur ? .985 : .88); if (J.leger) b.saut = ""; b.vx -= v * -c.y; b.vy -= v * c.x; }
    }
    if (b.sol && b.vx * b.vx + b.vy * b.vy < .35) { if (++b.repos > 5) { b.dort = true; b.vx = b.vy = 0; } } else b.repos = 0;
    if (liquide !== null && b.y > liquide + 6 && b.vy >= 0) sortir(S, b, Cartes[E.carte].lave ? "lave" : "eau"); else if (b.y > H + 60 || b.x < -90 || b.x > W + 90) sortir(S, b, "vide");
  }
  function cogner(S) {
    var B = S.E.bots, i, j, a, b, dx, dy, d, v, ma, mb, k, A; for (i = 0; i < B.length; i++) for (j = i + 1; j < B.length; j++) {
      a = B[i]; b = B[j]; if (!a.vif || !b.vif || a.dort && b.dort) continue; dx = b.x - a.x; dy = b.y - a.y; d = sq(dx * dx + dy * dy); if (d >= 2 * R || d < .01) continue; dx /= d; dy /= d; ma = ROBOTS[a.type].poids; mb = ROBOTS[b.type].poids;
      k = (2 * R - d) / (ma + mb); a.x -= dx * k * mb; a.y -= dy * k * mb; b.x += dx * k * ma; b.y += dy * k * ma; v = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy;
      if (v > .3) { k = 1.35 * v / (ma + mb); a.vx -= k * mb * dx; a.vy -= k * mb * dy; b.vx += k * ma * dx; b.vy += k * ma * dy; a.dort = b.dort = false; a.repos = b.repos = 0; }
      percuter(S, a, b, dx, dy); percuter(S, b, a, -dx, -dy);
      if (v > .8) { if (aTrait(a, "pustules")) toucher(S, a, b); if (aTrait(b, "pustules")) toucher(S, b, a); }
      // Tomber sur la tête de quelqu'un fait mal, sans arme.
      if (v > 9 && !a.charge && !b.charge) { A = a.vy > b.vy ? b : a; k = A === a ? b : a; blesser(S, A, ((ARMES[k.saut] || {}).ecrase || 10) * force(k), k.id); S.ev.push({ t: "choc", id: A.id, x: A.x, y: A.y - R, f: v }); }
    }
  }
  function toucher(S, a, b) { if (b.poison || b.bouclier || aTrait(b, "pustules")) return; empoisonner(b, 1, a.id); S.ev.push({ t: "poison", id: b.id, x: b.x, y: b.y }); }
  function percuter(S, a, b, dx, dy) { var A = ARMES.belier, D = doux(S.E); if (!a.charge || a.vus[b.id]) return; a.vus[b.id] = 1; b.par = a.id; b.vx += dx * A.pousse * D / ROBOTS[b.type].poids; b.vy += dy * A.pousse * D / ROBOTS[b.type].poids - 4; b.dort = false; if (a.fiole) { if (a.fiole === "poison") empoisonner(b, 3, a.id); else geler(b); a.fiole = ""; } blesser(S, b, A.deg * force(a), a.id); S.ev.push({ t: "percute", x: b.x, y: b.y }); }

  function voler(S, t) {
    var E = S.E, A = ARMES[t.arme], k, i, b, dx, dy, d, c, vn, m; t.age++;
    if (A.guide && t.age > 12) {
      for (m = 1e18, c = null, i = 0; i < E.bots.length; i++) { b = E.bots[i]; if (!b.vif || b.id === t.de) continue; dx = b.x - t.x; dy = b.y - t.y; d = dx * dx + dy * dy; if (d < m) { m = d; c = b; } }
      if (c) { d = sq(m) || 1; t.vx += (c.x - t.x) / d * .62; t.vy += (c.y - t.y) / d * .62; d = sq(t.vx * t.vx + t.vy * t.vy) || 1; t.vx *= A.v / d; t.vy *= A.v / d; }
    }
    t.vy += G * A.g * .55;
    for (k = 0; k < 2; k++) {
      t.x += t.vx / 2; t.y += t.vy / 2; if (passer(E, t)) S.ev.push({ t: "porte", x: t.x, y: t.y });
      for (i = 0; i < E.bots.length; i++) { b = E.bots[i]; if (!b.vif || b.id === t.de && t.age < 22) continue; dx = b.x - t.x; dy = b.y - t.y; if (dx * dx + dy * dy < (R + A.r) * (R + A.r)) { fin(S, t); return false; } }
      if (!A.perce && (c = contact(E, t.x, t.y, A.r))) {
        if (A.mine) { t.x += c.x * c.d; t.y += c.y * c.d; E.mines.push({ x: t.x, y: t.y, de: t.de, age: 0, fiole: t.fiole }); S.ev.push({ t: "pose", x: t.x, y: t.y }); return false; }
        if (!A.rebond || A.bonds && (t.bonds = (t.bonds || 0) + 1) > A.bonds) { fin(S, t); return false; }
        t.x += c.x * c.d; t.y += c.y * c.d; vn = t.vx * c.x + t.vy * c.y; if (vn < 0) { t.vx = (t.vx - (1 + A.rebond) * vn * c.x) * .92; t.vy = (t.vy - (1 + A.rebond) * vn * c.y) * .92; if (vn < -2) S.ev.push({ t: "rebond", x: t.x, y: t.y }); }
      }
    }
    if (t.meche && t.age >= t.meche) { fin(S, t); return false; }
    if (E.eau !== null && t.y > E.eau + 10) { S.ev.push({ t: "plouf", x: t.x, y: E.eau, petit: 1 }); return false; }
    return !(t.x < -300 || t.x > W + 300 || t.y > H + 80 || t.age > 420);
  }
  function fin(S, t) {
    var A = ARMES[t.arme], i, b, c; if (A.trou) { S.trous.push({ x: t.x, y: t.y, de: t.de, n: 66, fiole: t.fiole }); S.ev.push({ t: "trou", x: t.x, y: t.y }); return; }
    if (A.saute && (b = trouver(S.E, t.de)) && b.vif) { S.ev.push({ t: "porte", x: b.x, y: b.y }); b.x = t.x; b.y = t.y - 12; for (i = 0; i < 8 && (c = contact(S.E, b.x, b.y, R)); i++) { b.x += c.x * c.d; b.y += c.y * c.d; } b.vx = b.vy = 0; b.dort = false; b.repos = 0; S.ev.push({ t: "porte", x: b.x, y: b.y }); boum(S, t.x, t.y, t.arme, t.de, { sauf: t.de, fiole: t.fiole }); return; }
    boum(S, t.x, t.y, t.arme, t.de, { fiole: t.fiole }); if (A.eclats) for (i = 0; i < A.eclats; i++) S.tirs.push({ x: t.x, y: t.y - 10, vx: (i - (A.eclats - 1) / 2) * 3 + hasard(S.E) - .5, vy: -8 - hasard(S.E) * 3, arme: "eclat", de: t.de, age: 0, meche: 0 });
  }

  function pas(S) {
    var E = S.E, i, k, b, t, dx, dy, d, l; S.ev = S.n ? [] : S.ev; S.n++; if (S.etape === 4) return false;
    for (i = 0; i < S.file.length; i++) { t = S.file[i]; if (--t.n <= 0) { S.file.splice(i--, 1); if (t.sauf) { if (trouver(E, t.de).vif) boum(S, t.x, t.y, t.arme, t.de, { sauf: t.sauf }); } else if (t.chute) { S.tirs.push({ x: t.x, y: -60, vx: 0, vy: 11, arme: "bombe", de: t.de, age: 30, meche: 0 }); } else tirer(S, t); } }
    for (l = S.tirs, S.tirs = [], i = 0; i < l.length; i++) if (voler(S, l[i])) S.tirs.push(l[i]);
    for (i = S.trous.length - 1; i >= 0; i--) {
      t = S.trous[i]; for (k = 0; k < E.bots.length; k++) { b = E.bots[k]; if (!b.vif || b.bouclier) continue; dx = t.x - b.x; dy = t.y - b.y; d = sq(dx * dx + dy * dy); if (d > 260 || d < 1) continue; b.dort = false; b.repos = 0; if (b.id !== t.de) b.par = t.de; b.vx = (b.vx + dx / d * .62 * doux(E) / ROBOTS[b.type].poids) * .985; b.vy = (b.vy + dy / d * .75 * doux(E) / ROBOTS[b.type].poids - .12) * .985; }
      if (--t.n <= 0) { S.trous.splice(i, 1); boum(S, t.x, t.y, "trou", t.de, { fiole: t.fiole }); }
    }
    for (i = 0; i < E.bots.length; i++) bouger(S, E.bots[i]); cogner(S);
    for (i = 0; i < E.bots.length; i++) {
      b = E.bots[i]; if (!b.vif) continue; if (b.fin && --b.fin === 0) { k = { x: b.x, y: b.y }; sortir(S, b, "casse"); boum(S, k.x, k.y, aTrait(b, "eruption") ? "eruption" : "auto", b.par || "", { sauf: b.id }); continue; }
      for (k = E.bonus.length - 1; k >= 0; k--) { t = E.bonus[k]; if ((t.x - b.x) * (t.x - b.x) + (t.y - b.y) * (t.y - b.y) < 54 * 54) { E.bonus.splice(k, 1); prendre(S, b, t); } }
    }
    for (i = E.mines.length - 1; i >= 0; i--) {
      t = E.mines[i]; t.age++; if (!t.sonne) for (k = 0; k < E.bots.length; k++) { b = E.bots[k]; if (b.vif && (b.id !== t.de || t.age > 90 && !b.dort) && (b.x - t.x) * (b.x - t.x) + (b.y - t.y) * (b.y - t.y) < 74 * 74 && t.age > 25) { t.sonne = 22; S.ev.push({ t: "sonne", x: t.x, y: t.y }); break; } }
      if (t.sonne && --t.sonne === 0 || E.eau !== null && t.y > E.eau) { E.mines.splice(i, 1); if (E.eau === null || t.y <= E.eau) boum(S, t.x, t.y, "mine", t.de, { fiole: t.fiole }); }
    }
    // Tout le monde s'est arrêté : la frappe aérienne, puis le poison, puis le tour suivant.
    k = !S.tirs.length && !S.trous.length && !S.file.length; for (i = 0; k && i < E.bots.length; i++) if (E.bots[i].vif && (!E.bots[i].dort || E.bots[i].fin)) k = false; for (i = 0; k && i < E.mines.length; i++) if (E.mines[i].sonne) k = false;
    S.calme = k ? S.calme + 1 : 0; if (S.n > MAXPAS + S.etape * 240) { S.calme = 99; S.tirs = []; S.trous = []; S.file = []; } if (S.calme < 24) return true;
    S.calme = 0; S.etape++;
    if (S.etape === 1) { if (!E.frappe || vivants(E).length < 2) S.etape = 2; else { S.ev.push({ t: "frappe", x: E.frappe.x }); for (i = 0; i < 6; i++) S.file.push({ n: 20 + i * 9, chute: 1, x: E.frappe.x + (i - 2.5) * 46 + (hasard(E) - .5) * 26, de: "" }); return true; } }
    if (S.etape === 2) { k = false; for (i = 0; i < E.bots.length; i++) { b = E.bots[i]; if (b.vif && b.feu && vivants(E).length > 1) { b.feu = 0; b.par = b.bru || ""; blesser(S, b, 8, b.bru); S.ev.push({ t: "feu", id: b.id, x: b.x, y: b.y }); k = true; } if (b.vif && b.poison && vivants(E).length > 1) { b.poison--; b.par = b.emp || ""; blesser(S, b, 10, b.emp); S.ev.push({ t: "poison", id: b.id, x: b.x, y: b.y }); k = true; } } if (k) { S.calme = -14; return true; } S.etape = 3; }
    cloturer(S); S.etape = 4; return false;
  }
  function prendre(S, b, t) {
    S.ev.push({ t: "bonus", id: b.id, quoi: t.t, x: t.x, y: t.y });
    if (t.t === "soin") { b.pv = Math.min(ROBOTS[b.type].pv, b.pv + 35); b.poison = b.feu = 0; } else if (t.t === "recharge") b.att = [0, 0]; else if (t.t === "punch") b.punch = 3; else if (t.t === "armure") b.armure = 3; else b.fiole = t.t;
  }
  function rond(v) { return Math.round(v * 100) / 100; }
  function cloturer(S) {
    var E = S.E, i, k, b, l, C = Cartes[E.carte], n, v = vivants(E), libre; E.tour++;
    for (i = 0; i < E.bots.length; i++) { b = E.bots[i]; b.x = rond(b.x); b.y = rond(b.y); for (k = 0; k < 2; k++) if (b.att[k]) b.att[k]--; if (b.gel) b.gel--; if (b.punch) b.punch--; if (b.armure) b.armure--; l = "vx vy dort repos par bouclier charge envol fin sol vus saut bru".split(" "); for (k = 0; k < l.length; k++) delete b[l[k]]; b.feu = 0; if (!b.poison) delete b.emp; }
    for (i = 0; i < E.mines.length; i++) { E.mines[i].x = rond(E.mines[i].x); E.mines[i].y = rond(E.mines[i].y); E.mines[i].age = 26; }
    if (E.tour >= SEC && C.monte) E.eau -= 38;
    for (i = E.bonus.length - 1; i >= 0; i--) if (E.eau !== null && E.bonus[i].y > E.eau) E.bonus.splice(i, 1);
    n = E.bonus.length < 1 ? .9 : E.bonus.length < 3 ? .5 : 0; if (hasard(E) < n) {
      l = []; for (i = 0; i < C.nids.length; i++) { b = { x: C.nids[i][0], y: C.nids[i][1] - 24 }; libre = (E.eau === null || b.y < E.eau - 20) && !contact(E, b.x, b.y, 12); for (k = 0; k < v.length; k++) if ((v[k].x - b.x) * (v[k].x - b.x) + (v[k].y - b.y) * (v[k].y - b.y) < 8100) libre = false; for (k = 0; k < E.bonus.length; k++) if (E.bonus[k].x === b.x && E.bonus[k].y === b.y) libre = false; if (libre) l.push(b); }
      if (l.length) { b = l[Math.floor(hasard(E) * l.length)]; b.t = SORTES[Math.floor(hasard(E) * SORTES.length)]; E.bonus.push(b); }
    }
    // Une frappe annoncée pour le tour suivant. Si un éliminé a visé, c'est là qu'elle tombe.
    k = S.frappe; n = E.tour >= SEC && !C.monte ? 1 : k ? .75 : E.tour > 2 ? .28 : 0; E.frappe = hasard(E) < n ? k ? { x: k.x, de: k.de } : { x: Math.round(v.length && E.tour >= SEC ? Math.max(150, Math.min(W - 150, v[Math.floor(hasard(E) * v.length)].x + (hasard(E) - .5) * 160)) : 180 + hasard(E) * (W - 360)), de: "" } : null;
  }

  function resoudre(E, choix, frappe) { var S = jouer(E, choix, frappe); while (pas(S)); return { etat: S.E, pas: S.n, ko: vivants(S.E).length < 2 ? S.ko : 0 }; }

  // La ligne de visée. Le point d'arrivée n'est montré qu'aux robots assez précis.
  function apercu(E, id, c) {
    var b = trouver(E, id), nom, A, e, l = [], x, y, vx, vy, i, n, o; if (!b) return l; nom = armeDe(b, c.a); A = ARMES[nom]; n = ROBOTS[b.type].precision; if (A.genre === "onde" || A.genre === "bouclier") return l;
    if (A.genre) { e = elan(c, A.v * (A.genre === "charge" ? 1 : 1.12 - .12 * ROBOTS[b.type].poids), A.genre === "charge"); x = b.x; y = b.y; vx = e[0]; vy = e[1] - (A.genre === "charge" ? 2 : 0); for (i = 0; i < n + 8; i++) { vy += A.genre === "charge" ? G * .2 : G * (A.leger || 1); x += vx; y += vy; o = { x: x, y: y, vx: vx }; passer(E, o); x = o.x; if (i > 2 && contact(E, x, y, R - 3)) break; l.push(x, y); } return l; }
    e = elan(c, A.v, A.fixe); x = b.x; y = b.y; vx = e[0]; vy = e[1]; for (i = 0; i < n; i++) { vy += G * A.g * .55; x += vx; y += vy; o = { x: x, y: y, vx: vx }; passer(E, o); x = o.x; if (!A.perce && contact(E, x, y, 3)) break; l.push(x, y); } return l;
  }

  return { W: W, H: H, R: R, G: G, ARMES: ARMES, ROBOTS: ROBOTS, BONUS: BONUS, SEC: SEC, creer: creer, jouer: jouer, pas: pas, resoudre: resoudre, apercu: apercu, armeDe: armeDe, dispo: dispo, trouver: trouver, vivants: vivants, copie: copie, contact: contact };
})();
