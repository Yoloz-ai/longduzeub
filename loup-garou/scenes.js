// Les scènes du village pour les rôles qui ne sont ni des loups, ni la sorcière, la voyante, le chasseur, le garde ou Cupidon (ceux-là sont dans decor.js). Chargé juste avant decor.js, qui lui prête ses outils (V).
// Comme decor.js : écrit pour de vieux navigateurs de TV, seuls transform et opacity bougent, les places sont en % de l'image du village.
// Règles : chacun a sa propre entrée (voir LIEUX) ; personne n'apparaît au milieu du décor ; la scène est la même quoi qu'il choisisse ; une fois sur deux, la version drôle.
(function () {
  "use strict";
  var R = window.VillageRoles = { planches: {}, scenes: {}, derniere: null };
  // Les planches (source/objets-3d/rodeurs.py puis source/decor-loup/23-rodeurs.py, qui affiche ces lignes). Le sens de chaque case est noté dans rodeurs.py. 0 à 4 : il tourne, de profil gauche à face.
  R.planches = {
    renard: { r: 1.065, x: .535, y: .976, t: .037, rangs: 5 },
    "poule-calme": { r: .903, x: .468, y: .963, t: .074, rangs: 2 },
    detective: { r: .913, x: .630, y: .975, t: .057, rangs: 4 },
    trappeur: { r: 1.045, x: .549, y: .973, t: .038, rangs: 4 },
    assassin: { r: .700, x: .544, y: .976, t: .033, rangs: 4 },
    pretre: { r: .684, x: .578, y: .972, t: .015, rangs: 4 },
    "chat-village": { r: .859, x: .371, y: .936, t: .064, rangs: 2 },
    pyromane: { r: .715, x: .615, y: .975, t: .011, rangs: 6 },   // 15 à 29 : les mêmes cases que 0 à 14, avec d'autres flammes
    dictateur: { r: .894, x: .585, y: .974, t: .037, rangs: 4 },
    corbeau: { r: .996, x: .542, y: .977, t: .101, rangs: 4 },
    flute: { r: .857, x: .462, y: .978, t: .004, rangs: 4 },
    sauvage: { r: .949, x: .443, y: .975, t: .075, rangs: 4 },
    "hibou-village": { r: .986, x: .516, y: .960, t: .040, rangs: 2 },
    "chien-loup": { r: .913, x: .482, y: .975, t: .029, rangs: 4 },
    // le jour et les victoires
    chevalier: { r: .571, x: .489, y: .977, t: .006, rangs: 3 },
    ours: { r: .758, x: .608, y: .972, t: .028, rangs: 3 },
    montreur: { r: .733, x: .540, y: .972, t: .005, rangs: 3 },
    juge: { r: .693, x: .533, y: .974, t: .037, rangs: 3 },
    idiot: { r: .722, x: .529, y: .978, t: .048, rangs: 3 },
    bouc: { r: .861, x: .494, y: .977, t: .042, rangs: 3 },
    "mouton-village": { r: 1.075, x: .497, y: .959, t: .034, rangs: 1 },
    ange: { r: 1.104, x: .470, y: .975, t: .084, rangs: 3 },
    mercenaire: { r: .747, x: .495, y: .973, t: .005, rangs: 3 }
  };
  // Sur le téléphone, la barre « Ma carte » cache tout ce qui est sous 91,4 % : personne ne pose le pied plus bas.
  // Par où chacun arrive, et où il joue. h : sa taille tout devant, en % de la hauteur. nuit : le rond de lumière. Un 3e chiffre dans un point impose la taille (toits, gros plan).
  var FORET = { tv: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [44.8, 71.4], [44.6, 76]], tel: [[40, 56.6], [46.5, 58], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 71.6], [38, 73.4], [30.6, 78.5]] };
  var LIEUX = {
    // le renard : le sentier de la forêt. "portes" : [où il s'arrête, tourné vers la droite ?]
    renard: {
      tv: { h: 15, poule: 6, nuit: [55, 80, .62, .6], foret: FORET.tv, portes: [[[33.8, 79], 0], [[75.6, 82], 1], [[85.4, 89], 1]], fin: [68, 92.5], pond: [[106, 94], [84, 92], [66, 90.5]], guet: [48, 88], prise: [61.6, 91], gros: [1.8, 63, 86] },
      tel: { h: 10, poule: 4.2, nuit: [48, 84, 1.1, .34], foret: FORET.tel, portes: [[[27, 84.8], 0], [[17, 89.8], 0], [[77, 89.8], 1]], fin: [78, 90.2], pond: [[116, 91], [96, 90.8], [87, 90.4]], guet: [72.8, 83], prise: [74, 89.6], gros: [1.35, 84, 91], retour: [[72, 82], [62, 75], [54.4, 68], [48, 64.4], [54.2, 60.8], [48.8, 57.9], [46.5, 58], [40, 56.6]] }
    },
    // le détective : le bord droit
    detective: {
      tv: { h: 17, nuit: [70, 84, .5, .55], entre: [[106, 95.5], [80.5, 93.5]], traces: [[75.6, 93.6], [68.4, 92.2]], ici: [73.4, 92.4], pres: [79.8, 95.2], gros: [2.3, 88, 96] },
      tel: { h: 11.4, nuit: [74, 86, .9, .3], entre: [[118, 90.6], [99, 90.6]], traces: [[81.6, 90.6], [73.8, 88.8]], ici: [84, 90.2], proches: [[76.5, 90.8], [69, 89.4]], pres: [87.6, 91.2], gros: [2.2, 100, 93] }
    },
    // le trappeur : le bord gauche
    trappeur: {
      tv: { h: 17, nuit: [36, 84, .5, .55], entre: [[-7, 96], [14, 95], [31, 91]], piege: [39.4, 92], ecart: [30, 90.4], drole: { fin: [38, 91], piege: [46.4, 92], ecart: [30.4, 90.4], panneau: [38.6, 90.8] }, gros: [1.6, 38, 86] },
      tel: { h: 11.4, nuit: [46, 73, .9, .28], entre: [[-18, 90.8], [2, 90.4], [20, 88], [27, 80], [32, 74], [42, 72]], piege: [52.6, 71.6], ecart: [40.4, 72.2], vue: [1.9, 45, 64], drole: { fin: [45, 71.8], piege: [57, 71.4], ecart: [35.6, 72.4], panneau: [46.6, 72] }, gros: [2.1, 43, 64] }
    },
    // l'assassin : les toits, de la droite vers la gauche, en passant devant la lune. "faite" : le bord des toits où il court ; "loin" : le toit d'en face ; "lune" : le haut du saut
    assassin: {
      tv: { h: 17, k: .62, nuit: [52, 42, .9, .9], faite: [[104, 23.6], [96, 21], [89.4, 18.6]], guet: [80.6, 36.8], bord: [77.2, 35.9], lune: 24.6, loin: [30.6, 42.6], fuite: [[27, 44], [23.4, 52]], gros: [1.7, 80, 34], chute: [73.4, 88.4], sort: [[50, 91], [20, 95], [-9, 97]] },
      tel: { h: 11.4, k: .72, nuit: [52, 40, 1.6, .7], faite: [[112, 25], [100, 28.8], [91.6, 33.4]], guet: [85.6, 33], bord: [80.9, 32.7], lune: 25.8, loin: [24.6, 34.4], fuite: [[15, 36], [8, 42]], gros: [1.5, 80, 34], chute: [77, 90.4], sort: [[96, 90.8], [120, 91]] }
    },
    // le prêtre : la porte d'une maison. "puits", "banc" : ce qu'il bénit ; "chat" : celui du village, où il est assis et par où il s'en va
    pretre: {
      tv: { h: 17, nuit: [62, 84, .55, .55], battant: [[77.4, 65.6], [80.3, 64.6], [80.1, 79.1], [77.8, 78.3]], porte: [79, 79.2], pas: [77, 84.6], lieu: [66, 92], benit: [57, 90], puits: [62.4, 79], versPuits: true, benit2: [27, 91], banc: [16, 82.6], versChat: false, chat: 4.6, minou: [[15.4, 82.2, 1], [21.5, 92.6, 1.1], [8, 95, 1.15], [-6, 97, 1.2]], saut: 78, gros: [2.1, 14, 92] },
      tel: { h: 11.4, nuit: [40, 86, 1.1, .32], battant: [[14, 73.1], [20.05, 72.25], [17.6, 83.7], [11.3, 85.7]], porte: [16.4, 84.6], pas: [21, 87], lieu: [24, 90], benit: [26, 89], puits: [40, 86.4], versPuits: true, benit2: [71.6, 84.4], banc: [81.4, 82.6], versChat: true, chat: 2.8, minou: [[81.4, 83.3, 1], [87, 89.6, 1.06], [98, 90.4, 1.1], [112, 90.8, 1.12]], saut: 81, gros: [1.6, 80, 86] }
    },
    // le pyromane : la ruelle derrière les maisons de droite
    pyromane: {
      tv: { h: 17, nuit: [48, 86, .55, .55], voile: 1, cache: [[76.8, 73.6], [66, 72.4], [57, 75]], verse: [[57, 87], [50, 91], [40, 91.6]], sens: true, fin: [40, 91.6] },
      tel: { h: 11.4, nuit: [80, 86, .9, .3], voile: 1, cache: [[91, 77], [77.500, 78.600]], verse: [[73, 84.6], [79, 88.6], [89, 90.4]], sens: false, fin: [87, 90.2] }
    },
    // le dictateur : l'autre porte et le banc ; au téléphone, il vient de notre côté en poussant sa caisse
    dictateur: {
      tv: { h: 17, nuit: [34, 86, .6, .55], battant: [[28.9, 63.9], [30.8, 64.7], [30.4, 76.9], [28.4, 77.8]], entre: [[29.6, 77.6], [30.4, 83], [23.4, 91.6]], dessus: [16.4, 84, .88], chat: 4.6, minou: [[15.4, 82.2, 1], [9, 93.4, 1.1], [-6, 96, 1.15]], saut: 78, poule: 6, file: [104, 94], ecart: 5.4, attend: [0, 1500], rang: [[36, 93.4], [42.5, 93.4], [49, 93.4]], tordue: 0, revue: [[54, 88.4], [47, 88.4], [41.6, 88.6]] },
      tel: { h: 10.6, nuit: [24, 86, .9, .3], entre: [[31, 106], [29, 90.6]], caisse: [17.8, 90.85, 3.2], dessus: [17.8, 88.8, .87], poule: 4.2, file: [-8, 90.8], ecart: 9.6, attend: [1500, 0], rang: [[30.5, 91], [21, 90.9], [11.5, 90.8]], tordue: 2, revue: [[31, 86.8], [25, 86.6], [20, 86.8]] }
    },
    // le corbeau : le ciel
    corbeau: {
      tv: { h: 15, nuit: [54, 40, .8, .8], vol: [[108, 32, .5], [80, 27, .58], [51, 24, .66], [35, 10, .78], [26, -12, .9]], lune: 2, plume: [53, 86.6], large: 3, arrive: [92, 26, .7], toit: [77.6, 36.8, .72], gros: [1.8, 77, 44], repart: [[62, 24, .8], [44, -10, .95]] },
      tel: { h: 12, nuit: [56, 40, 1.5, .6], vol: [[118, 36, .55], [84, 30.5, .62], [51, 28.4, .72], [20, 30.6, .86], [-22, 27, 1]], lune: 2, plume: [75, 87.4], large: 6, arrive: [104, 24, .75], toit: [82, 33, .82], gros: [1.6, 82, 30], repart: [[56, 30, .9], [14, 29.4, .98], [-22, 26, 1.05]] }
    },
    // le joueur de flûte : le chemin du moulin. "eau" : d'où sort la corde ; "corde" : sa longueur
    flute: {
      tv: { h: 17, nuit: [60, 82, .55, .6], chemin: [[63.6, 49.9], [63.2, 53.4], [59.2, 59], [56.6, 65], [53, 75]], lieu: [54.6, 88], cote: true, bec: [16, 42], large: 3, eau: [68.6, 74.6], corde: 9.4 },
      tel: { h: 11.4, nuit: [36, 84, 1.1, .32], chemin: [[54.7, 47.5], [56.4, 49], [49, 52], [57.2, 54.7], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 72.6], [40, 75], [31, 79]], lieu: [24.5, 88.6], cote: true, bec: [16, 42], large: 5, eau: [47, 85], corde: 7.4 }
    },
    // l'enfant sauvage : derrière le grand arbre ; au téléphone, le coin de la maison de gauche
    sauvage: {
      tv: { h: 14.5, nuit: [38, 80, .6, .6], voile: 1, cache: [[19, 85.6], [28.5, 85]], pres: [33, 85.6], versVitre: false, vitre: [[24.5, 62.4], [26.8, 63], [26.5, 70.8], [24.3, 70.9]], gros: [1.7, 29, 76], lieu: [38, 89], hibou: [64.4, 55.9, 3.4], duo: [1.9, 51, 84], large: 3 },
      tel: { h: 9.8, nuit: [32, 82, 1.1, .34], voile: 1, cache: [[11, 77], [29, 78]], pres: [25, 86], versVitre: false, vitre: [[6.5, 63.2], [9.8, 63.9], [7.9, 70], [4, 70.2]], gros: [1.5, 0, 80], lieu: [25, 88.6], hibou: [51, 76.6, 2.4], duo: [1.5, 38, 83], large: 6 }
    },
    // le chien-loup : il vient de notre côté. "maison", "foret" : où il va de chaque côté ; "baton" : où le bâton tombe, "croque" : où il l'attrape
    chien: {
      tv: { h: 17, nuit: [46, 82, .6, .6], entre: [[41, 116], [46, 89]], lieu: [46, 89], vitre: "d", maison: [54, 87.6], foret: [44.6, 82], yeux: [43.2, 57.6, 1.9], baton: [27, 92.4], croque: [31.4, 92], sommet: 32 },
      tel: { h: 11.4, nuit: [40, 84, 1.2, .34], entre: [[23, 107], [25, 89]], lieu: [25, 89], vitre: "d", maison: [30.500, 87.6], foret: [28.500, 81], yeux: [36, 55, 1.5], baton: [84, 89.8], croque: [76, 89.4], sommet: 40 }
    },
    // ---- Le jour. Pas de "nuit" : la place reste au soleil. "gens" : les villageois sans visage, [qui, d'où il vient..., où il s'arrête], "g" ou "d" : le côté où il regarde. Au téléphone, tout se passe derrière le puits, et on s'approche.
    // l'ours et son montreur : le bord droit. "flaire" : les deux places où il renifle, "centre" : là où il se plante
    ours: {
      tv: { h: 17, ours: 18, entre: [[107, 95.5], [70, 93.4]], maitre: [50, 87.4], bord: [116, 96.5], flaire: [[37.5, 90.6], [56.4, 91.6]], centre: [43, 91.4], gros: [1.45, 42, 92], gens: [["boulangere", "d", [-8, 94], [29, 90.4]], ["fermier", "g", [109, 91], [62.5, 88.6]]] },
      tel: { h: 11.4, ours: 12, entre: [[118, 89.6], [94, 88.4], [79, 82.4], [68, 76]], maitre: [55, 70.8], bord: [134, 90.2], flaire: [[38.6, 73.4], [64.6, 74.2]], centre: [44.8, 73.4], gros: [1.7, 50, 70], gens: [["boulangere", "d", [11, 78], [27, 77.4], [28.6, 73]], ["fermier", "g", [91, 77.4], [77, 77], [74, 73.2]]] }
    },
    // le chevalier : le bord gauche ; l'épée se plante dans la terre du chemin
    chevalier: {
      tv: { h: 17, loup: 10.4, entre: [[-8, 96], [14, 94], [29.5, 85.4]], epee: [35.4, 85.2], loups: [[108, 95], [78, 94], [54, 89.6]], prend: [47, 86.6], touche: [40.2, 85.6], tombe: [43.6, 86.4], gros: [1.7, 38, 86] },
      tel: { h: 11.4, loup: 7, entre: [[-18, 90.8], [2, 90.4], [20, 88], [27, 80], [33, 75], [41, 72.2]], epee: [49, 72.6], loups: [[118, 89.4], [94, 88.2], [80, 82], [70, 75]], prend: [62.5, 72.8], touche: [55, 72.7], tombe: [58, 72.9], gros: [1.9, 50, 70] }
    },
    // le juge : une porte à droite ; au téléphone, la ruelle derrière les maisons de droite
    juge: {
      tv: { h: 17, battant: [[77.4, 65.6], [80.3, 64.6], [80.1, 79.1], [77.8, 78.3]], entre: [[79, 79.2], [77, 86], [66, 91.4], [51, 90.4]], retombe: [58.6, 91.4], gros: [1.45, 44, 92], gens: [["fermier", "d", [-8, 95], [27, 91]], ["enfant", "d", [-14, 97], [34.5, 94]], ["boulangere", "g", [109, 95], [66, 91.6]]] },
      tel: { h: 11.4, voile: 1, entre: [[91, 77.4], [77.5, 77.4], [66, 74], [56, 72.4]], retombe: [65, 73.4], gros: [1.7, 50, 70], gens: [["fermier", "d", [11, 78], [27, 77.4], [31, 72.8]], ["enfant", "d", [6, 78.6], [27, 78], [38.4, 75]], ["boulangere", "g", [94, 77.8], [77, 77.6], [73.4, 74]]] }
    },
    // l'idiot : derrière le grand arbre ; au téléphone, le coin de la maison de gauche. "part" : par où on le laisse filer
    idiot: {
      tv: { h: 16.4, voile: 1, entre: [[19, 85.6], [28.5, 85], [43, 90.6]], part: [[60, 88.6], [80, 92.4], [108, 95]], gros: [1.45, 43, 92], gens: [["forgeron", "d", [-9, 95], [31, 91.6]], ["boulangere", "g", [109, 95], [54, 92]], ["porteuse", "g", [116, 96], [63, 90]]] },
      tel: { h: 11, voile: 1, entre: [[11, 77], [29, 78], [38, 74], [49, 72.6]], part: [[62, 71], [73, 76.4], [84, 84], [96, 88.6], [118, 90]], gros: [1.7, 50, 70], gens: [["forgeron", "d", [6, 78.4], [27, 77.8], [36, 73.4]], ["boulangere", "g", [91, 77.4], [77, 77.6], [61, 73.6]], ["porteuse", "g", [97, 78], [78, 77.8], [71.5, 72.6]]] }
    },
    // le bouc émissaire : il est déjà avec les autres, qui arrivent des deux côtés
    bouc: {
      tv: { h: 17, entre: [[-9, 95.4], [43, 90.4]], part: [[30, 95.6], [10, 97], [-10, 97]], mouton: 8.4, brebis: [[112, 96], [57.4, 95]], gros: [1.45, 43, 92], gens: [["fermier", "g", [-18, 95], [27.5, 89.6]], ["porteuse", "g", [-26, 96], [34.6, 87.2]], ["forgeron", "d", [109, 93], [53, 88]], ["boulangere", "d", [118, 95], [61.4, 91]]] },
      tel: { h: 11.4, entre: [[-10, 90.4], [14, 88.6], [27, 80], [38, 74.6], [49.5, 72.8]], part: [[38, 75], [27, 80.4], [14, 88.8], [-12, 90.6]], mouton: 5.8, brebis: [[118, 90], [93, 88.4], [78, 82], [67, 75.8], [55.8, 75.2]], gros: [1.7, 50, 70], gens: [["fermier", "g", [11, 78], [27, 77.4], [31, 73.4]], ["porteuse", "g", [6, 78.6], [27, 77], [39.4, 71]], ["forgeron", "d", [91, 77.4], [77, 76.8], [60.6, 71]], ["boulangere", "d", [97, 78], [78, 77.8], [70.5, 73.2]]] }
    },
    // l'ange : notre côté, puis le ciel. "perdue" : où tombe son auréole
    ange: {
      tv: { h: 17, entre: [[40, 118], [44, 90]], perdue: [38.4, 90.8], ciel: -16, lent: 230, rayon: 15 },
      tel: { h: 11.4, entre: [[86, 108], [82, 89]], perdue: [71.4, 89.8], ciel: -10, lent: 150, rayon: 26 }
    },
    // le mercenaire : le bord gauche. "affiche" : [x, y, hauteur, pente], sur le grand arbre ; au téléphone, sur le mur de la maison
    mercenaire: {
      tv: { h: 17, entre: [[-9, 97], [14, 97], [27, 92.6]], affiche: [16.6, 72, 11, 0], pres: [22.6, 90], bourse: [72, 116], ici: [30, 92], sort: [[14, 97], [-10, 98]], gros: [1.7, 20, 84], facture: [2.1, 27, 92] },
      tel: { h: 11.4, entre: [[-18, 90.9], [8, 90.6], [29, 88.6]], affiche: [15.4, 78.4, 5.6, -21], pres: [24.6, 87.4], bourse: [84, 112], ici: [30, 88.6], sort: [[14, 90.4], [-16, 91]], gros: [1.7, 14, 86], facture: [2.1, 24, 91] }
    }
  };

  // ---- La troupe : des gestes qui se suivent. Un geste est une fonction à qui l'on passe la suite.
  function theatre(V, A) {
    var S = V.plateau(A.nuit), T = { S: S, drap: null, bouger: V.bouger, L: V.L, H: V.H, anime: V.anime, taille: V.taille, boite: V.boite, image: V.image, donnees: R.donnees || {} }, a = S.a, L = V.L, H = V.H;
    // les acteurs sont pleins tout de suite, seule la pénombre monte doucement
    S.g.style.transition = "none"; S.g.style.opacity = 1; if (S.g.animate) V.anime(S.g.firstChild, [{ opacity: 0 }, { opacity: 1 }], 1200); S.fuir = function () { S.g.style.transition = S.g.style.opacity = ""; return 0; };
    // "drap" : tout ce qui y est passe derrière les maisons, l'arbre et le puits
    T.fond = function () { if (!T.drap) { T.drap = V.fond(S.g); S.g.insertBefore(T.drap, S.scene); } return T.drap; };
    T.acteur = function (nom, h, ou, cache) {
      var p = V.acteur(nom, h, cache ? cache === 1 ? T.fond() : T.voile(cache) : S.scene), o = p.F.x * 100 + "% " + p.F.y * 100 + "%"; p.h = h; p.bat = 0; p.pos = ou; p.droite = false; p.P.d.style.webkitTransformOrigin = p.P.d.style.transformOrigin = o;
      V.poser(p, ou[0], ou[1], ou[2]); p.d.style.zIndex = Math.round(ou[1]); T.mets(p, 0); p.d.offsetWidth; return p;   // la lecture force sa première place, sinon le premier trajet serait sauté
    };
    T.mets = function (p, k) { p.vraie = k; if (p.simple) return; V.voir(p, k + (p.alt || 0)); if (p.porte) p.porte(k); };
    T.cote = function (p, d) { p.droite = d; V.bouger(p.s, d ? "scaleX(-1)" : "none"); };
    T.sortir = function (p) { S.scene.appendChild(p.d); };
    // le corps s'écrase et se détend à chaque nouvelle pose, autour de son socle
    T.souple = function (p, f) { f = f || 1; V.anime(p.P.d, [{ transform: "scale(" + (1 + .035 * f) + "," + (1 - .05 * f) + ")" }, { transform: "scale(" + (1 - .015 * f) + "," + (1 + .025 * f) + ")", offset: .55 }, { transform: "none" }], 260, { fill: "none", easing: "ease-out" }); };
    // il se retourne en passant par la face
    function vire(p, d, fin) {
      if (p.droite === d) return fin(); var l = [1, 2, 3, 4, 4, 3, 2, 1], n = ++p.bat;
      l.forEach(function (k, i) { a(i * 32, function () { if (p.bat !== n) return; if (i === 4) T.cote(p, d); T.mets(p, k); }); }); a(l.length * 32, fin);
    }
    T.vire = function (p, d) { return function (fin) { vire(p, d, fin); }; };
    function tourner(p, l, ms) { var n = ++p.bat, i = 0; (function pas() { if (p.bat !== n) return; T.mets(p, l[i++ % l.length]); a(ms, pas); })(); }
    // un voile à la forme d'un élément du décor : ce qui est dedans passe derrière (masques de 24-fond.py : "puits", "arbre", "bosquet")
    T.voile = function (nom) {
      T.voiles = T.voiles || {}; var f = T.voiles[nom], s, m = "url(decor/vie/masque-" + nom + "-" + V.plan + ".png)"; if (f) return f;
      f = T.voiles[nom] = V.boite("fond", S.g); s = f.style; s.width = L + "px"; s.height = H + "px"; s.webkitMaskImage = s.maskImage = m; s.webkitMaskSize = s.maskSize = "100% 100%"; S.g.insertBefore(f, S.scene); return f;
    };
    // Au téléphone, le puits touche presque la barre « Ma carte » : pas de place devant. On passe juste derrière lui, au ras de la margelle, et son toit nous cache.
    function autour(x, y, r) {
      if (V.plan === "tv") return V.contourner(x, y, r); var w = r * 1.1 * H / L, g = 37.5 - w, d = 65.5 + w, G = [g - .3, 82.4], D = [d + .3, 82.4], l = [[y], [G, y], [D, y], [G, [51.5, 80.6], D, y], [D, [51.5, 80.6], G, y]], i, j, u, v, q, s, ok;
      for (i = 0; i < l.length; i++) { ok = true; q = x; for (j = 0; ok && j < l[i].length; j++) { s = l[i][j]; if (i < 3 || j === 0 || j === 3) for (u = 0; u <= 40; u++) { v = q[0] + (s[0] - q[0]) * u / 40; if (v > g && v < d && q[1] + (s[1] - q[1]) * u / 40 > 82) { ok = false; break; } } q = s; } if (ok) return l[i]; } return [y];
    }
    // Il avance, d'une seule courbe qui passe par tous les points. o.pas : les cases de sa marche ; o.lent : millisecondes pour parcourir sa propre taille ; o.cadence : le temps d'une case ; o.presse : petits bonds rapides ; o.glisse : sans bond ; o.libre : le puits ne compte pas ; o.face : il ne se retourne pas
    T.va = function (p, l, o) {
      o = o || {}; return function (fin) {
        var P = [p.pos], M = [], D = [], Q = [], i, j, n, u, a1, a2, a3, a4, q, b, t = 0, s = p.droite, vires = [], bord, seuil = p.px * .1, film, fini, fait = 0;
        function k(q) { return q[2] || V.taille(q[1]); } function X(q) { return q[0] * L / 100; } function Y(q) { return q[1] * H / 100; }
        for (i = 0; i < l.length; i++) { if (o.libre || l[i][2]) P.push(l[i]); else P = P.concat(autour(P[P.length - 1], l[i], p.h * .2)); }
        for (i = 1; i < P.length; i++) if (Math.abs(X(P[i]) - X(P[i - 1])) + Math.abs(Y(P[i]) - Y(P[i - 1])) < .5) P.splice(i--, 1); n = P.length; if (n < 2) return fin();
        for (i = 0; i < n - 1; i++) D[i] = Math.sqrt(Math.pow(X(P[i + 1]) - X(P[i]), 2) + Math.pow(Y(P[i + 1]) - Y(P[i]), 2));
        for (i = 0; i < n; i++) M[i] = [0, 1].map(function (c) { var g = c ? Y : X; if (!i) return (g(P[1]) - g(P[0])) / D[0]; if (i === n - 1) return (g(P[i]) - g(P[i - 1])) / D[i - 1]; return ((g(P[i]) - g(P[i - 1])) / D[i - 1] * D[i] + (g(P[i + 1]) - g(P[i])) / D[i] * D[i - 1]) / (D[i - 1] + D[i]); });
        Q.push([X(P[0]), Y(P[0]), k(P[0]), 0]);
        for (i = 0; i < n - 1; i++) { b = Math.max(3, Math.min(14, Math.round(D[i] / (p.px * .18)))); for (j = 1; j <= b; j++) { u = j / b; a1 = 2 * u * u * u - 3 * u * u + 1; a2 = u * u * u - 2 * u * u + u; a3 = -2 * u * u * u + 3 * u * u; a4 = u * u * u - u * u; q = [a1 * X(P[i]) + a2 * D[i] * M[i][0] + a3 * X(P[i + 1]) + a4 * D[i] * M[i + 1][0], a1 * Y(P[i]) + a2 * D[i] * M[i][1] + a3 * Y(P[i + 1]) + a4 * D[i] * M[i + 1][1]]; q[2] = P[i][2] || P[i + 1][2] ? k(P[i]) + (k(P[i + 1]) - k(P[i])) * u : V.taille(q[1] / H * 100); var z = Q[Q.length - 1]; t += Math.sqrt(Math.pow(q[0] - z[0], 2) + 3 * Math.pow(q[1] - z[1], 2)) / (p.px * Math.max(.36, (q[2] + z[2]) / 2)) * (o.lent || 300); q[3] = t; Q.push(q); } }
        t = Math.max(60, t); fini = P[n - 1];
        // il se retourne là où la courbe rebrousse chemin
        if (!o.face) { bord = Q[0]; Q.forEach(function (q) { if (s ? q[0] > bord[0] : q[0] < bord[0]) bord = q; else if (Math.abs(q[0] - bord[0]) > seuil * q[2]) { s = !s; vires.push([bord[3], s]); bord = q; } }); }
        function pas() { tourner(p, o.pas || [5, 6], o.cadence || 300); }
        function couche(q) { p.d.style.zIndex = Math.round(q[1] / H * 100); if (V.plan === "tv" || o.libre || p.d.parentNode !== S.scene && p.d.parentNode !== (T.voiles || {}).puits) return; var x = q[0] / L * 100, y = q[1] / H * 100, e = y > 74.5 && y < 82.8 && x > 28 && x < 75 ? T.voile("puits") : S.scene; if (p.d.parentNode !== e) e.appendChild(p.d); }
        function part() {
          var g = Q.map(function (q) { return { transform: "translate3d(" + q[0] + "px," + q[1] + "px,0) scale(" + q[2] + ")", offset: Math.min(1, q[3] / t) }; }); g[g.length - 1].offset = 1;
          pas(); p.i.className = o.glisse ? "geste" : "geste saute" + (o.presse ? " presse" : ""); V.duree(p.d, 1); V.duree(p.o, t); film = V.anime(p.d, g, t, { easing: "linear" }); V.poser(p, fini[0], fini[1], fini[2]); p.pos = fini;
          Q.forEach(function (q, i) { if (i % 2 || i === Q.length - 1) a(q[3], function () { couche(q); }); }); vires.forEach(function (v) { if (v[0] > 1) a(v[0], function () { vire(p, v[1], function () { if (!fait) pas(); }); }); });   // un demi-tour commencé juste avant l'arrivée ne doit pas relancer la marche : la suite serait perdue
          a(t, function () { fait = 1; p.bat++; if (vires.length && p.droite !== s) T.cote(p, s); p.i.className = "geste"; setTimeout(function () { film.cancel(); }, 30); fin(); });
        }
        if (vires.length && vires[0][0] <= 1) vire(p, vires[0][1], part); else part();
      };
    };
    // un bond en cloche, d'un point à l'autre ; "sommet" : la hauteur du plus haut point, en % du village
    T.bond = function (p, b, sommet, ms, poses, tour) { return function (fin) { var de = p.pos, P = [], n, u, x, y, k, f = (Math.sqrt(Math.max(1, de[1] - sommet)) / (Math.sqrt(Math.max(1, de[1] - sommet)) + Math.sqrt(Math.max(1, b[1] - sommet)))); T.cote(p, b[0] > de[0]); p.bat++; p.i.className = "geste"; T.mets(p, poses[0]);
      for (n = 0; n <= 20; n++) { u = n / 20; x = de[0] + (b[0] - de[0]) * u; y = sommet + (u < f ? (de[1] - sommet) * Math.pow(1 - u / f, 2) : (b[1] - sommet) * Math.pow((u - f) / (1 - f), 2)); k = (de[2] || V.taille(de[1])) * (1 - u) + (b[2] || V.taille(b[1])) * u; P.push({ transform: "translate3d(" + x * L / 100 + "px," + y * H / 100 + "px,0) scale(" + k + ") rotate(" + (tour || 0) * u + "deg)" }); }
      V.duree(p.d, 1); p.d.style.zIndex = 97; var vol = V.anime(p.d, P, ms, { easing: "linear" }); if (poses[1] !== undefined) T.S.a(ms * .72, function () { T.mets(p, poses[1]); });
      T.S.a(ms, function () { V.poser(p, b[0], b[1], b[2]); p.pos = b; setTimeout(function () { vol.cancel(); }, 30); T.souple(p, 3); fin(); }); }; };
    // une suite de cases, l'une après l'autre ; un nombre seul tient "ms", [case, durée] la sienne
    T.poses = function (p, l, ms) { return function (fin) { var i = 0, n = ++p.bat; p.i.className = "geste repos"; (function pas() { if (p.bat !== n) return; if (i >= l.length) return fin(); var c = l[i++], k = c.length ? c[0] : c; T.mets(p, k); if (!(c.length && c[2])) T.souple(p); a(c.length ? c[1] : ms, pas); })(); }; };
    // il passe d'un profil à la face, ou l'inverse
    T.face = function (p, retour) { return T.poses(p, (retour ? [3, 2, 1, 0] : [1, 2, 3]).map(function (k) { return [k, 42, 1]; }), 42); };
    T.dit = function (fn, ms) { return function (fin) { fn(); a(ms || 1, fin); }; };
    T.attend = function (ms) { return function (fin) { a(ms, fin); }; };
    T.suite = function (l, fin) { var i = 0; (function pas() { if (i >= l.length) return fin && fin(); l[i++](pas); })(); };
    T.ensemble = function () { var l = arguments; return function (fin) { var n = l.length, i; function un() { if (!--n) fin(); } for (i = 0; i < l.length; i++) T.suite(l[i], un); }; };
    // il reste là, vivant, jusqu'à la fin de l'appel
    T.reste = function (p, l, ms) { return function (fin) { p.i.className = "geste repos"; tourner(p, l, ms || 1500); fin(); }; };
    T.son = function (n) { return T.dit(function () { V.son(n); }, 1); };
    // Un objet : sa hauteur en % du village, sa largeur en proportion. la() donne l'image d'une animation : x, y en % du village (le milieu de l'objet), angle, taille, opacité.
    T.objet = function (contenu, h, r, parent) {
      var d = V.boite("objet", parent || S.scene), hp = h * H / 100, i; d.style.width = hp * r + "px"; d.style.height = hp + "px"; if (contenu.charAt(0) === "<") d.innerHTML = contenu; else { i = V.image(contenu + ".png", d); i.style.width = "100%"; i.style.height = "100%"; } d.l = hp * r; d.h = hp; return d;
    };
    T.la = function (o, x, y, r, k, op, plus) { var f = { transform: "translate(" + (x * L / 100 - o.l / 2) + "px," + (y * H / 100 - o.h / 2) + "px) rotate(" + (r || 0) + "deg) scale(" + (k === undefined ? 1 : k) + ")", opacity: op === undefined ? 1 : op }, i; for (i in plus || {}) f[i] = plus[i]; return f; };
    // un objet tenu : sa place dépend de la case montrée, en % de la case [x, y, angle, taille]
    T.tient = function (p, o, places) { p.i.appendChild(o); p.porte = function (k) { var m = places[k] || places.sinon; V.bouger(o, "translate(" + (m[0] * p.l / 100 - o.l / 2) + "px," + (m[1] * p.c / 100 - o.h / 2) + "px) rotate(" + (m[2] || 0) + "deg) scale(" + (m[3] || 1) + ")"); }; p.porte(p.vraie); };
    // où se trouve, en % du village, un point de la case (x, y en %)
    T.point = function (p, x, y) { var k = p.pos[2] || V.taille(p.pos[1]), dx = (x / 100 - p.F.x) * p.l * k * (p.droite ? -1 : 1), dy = (y / 100 - p.F.y) * p.c * k; return [p.pos[0] + dx / L * 100, p.pos[1] + dy / H * 100]; };
    T.poussiere = function (x, y, h, n) { V.gerbe(S, "poussiere", n || 6, x * L / 100, y * H / 100, h * 1.1, h * .3, h * .2, 480); };
    T.gros = function (g, ms) { return T.dit(function () { V.camera(S, g[0], g[1], g[2], ms || 900); }, 1); };
    T.large = function (ms) { return T.dit(function () { V.camera(S, 1, 50, 50, ms || 900); }, 1); };
    // ---- Les accessoires des scènes
    T.poser = function (o, x, y, r, k) { V.bouger(o, T.la(o, x, y, r, k).transform); };
    T.ici = function (p) { var m = new (window.DOMMatrix || window.WebKitCSSMatrix)(getComputedStyle(p.d).transform); return [m.m41 / L * 100, m.m42 / H * 100]; };
    T.fondu = function (o, de, vers, ms) { V.anime(o, [{ opacity: de }, { opacity: vers }], ms); };
    T.adieu = function (fn) { var f = S.fuir; S.fuir = function () { fn(); return f(); }; };
    // un animal du décor (hibou, chat) prend vie : le nôtre prend sa place, exactement, et la lui rend à la fin
    T.remplace = function (nom, planche, h, ou) {
      var v = V.fixe(nom), p = T.acteur(planche, h, ou), f; p.o.style.display = "none"; if (v) { f = V.anime(v, [{ opacity: 1 }, { opacity: 0 }], 200); T.fondu(p.d, 0, 1, 200); T.adieu(function () { f.cancel(); V.anime(v, [{ opacity: 0 }, { opacity: 1 }], 900, { fill: "none" }); }); } return p;
    };
    // une lueur ronde derrière un objet ou un acteur ; "k" : combien de fois sa taille
    T.halo = function (o, c, k) { var h = V.boite("objet", o), d = Math.max(o.l, o.h) * k; h.style.width = h.style.height = d + "px"; h.style.left = (o.l - d) / 2 + "px"; h.style.top = (o.h - d) / 2 + "px"; h.style.zIndex = -1; h.style.background = "radial-gradient(closest-side,rgba(" + c + ",.6),rgba(" + c + ",.2) 50%,rgba(" + c + ",0))"; return h; };
    // des petits morceaux (gouttes...) lancés en arc de "de" vers "a"
    T.lance = function (dessin, h, r, de, vers, n, large, ms) { for (var i = 0, o, x, y, u; i < n; i++) { o = T.objet(dessin, h * (.7 + i % 3 * .25), r); o.style.zIndex = 96; u = (i * 5 % n) / Math.max(1, n - 1) * 2 - 1; x = vers[0] + u * large * H / L; y = vers[1] + (i % 3 - 1) * large * .16; V.anime(o, [T.la(o, de[0], de[1], 0, .5, 0), T.la(o, (de[0] + x) / 2, Math.min(de[1], y) - large * (.5 + i % 3 * .2), 0, 1, 1, { offset: .45, easing: "ease-in" }), T.la(o, x, y, 0, .8, .9, { offset: .9 }), T.la(o, x, y, 0, .4, 0)], ms + i % 4 * 50, { delay: i * 16, easing: "ease-out" }); } };
    // de la fumée qui monte d'un point de la case
    T.fumee = function (p, x, y, n) { for (var i = 0, q = T.point(p, x, y), o; i < n; i++) { o = T.objet("<svg viewBox='0 0 20 20' width='100%' height='100%'><circle cx='10' cy='10' r='9' fill='#b9b2cc'/></svg>", p.h * .12, 1); o.style.zIndex = 97; V.anime(o, [T.la(o, q[0], q[1], 0, .3, 0), T.la(o, q[0] + (i % 2 ? .5 : -.5), q[1] - p.h * .12, 0, .7, .6, { offset: .25 }), T.la(o, q[0] + (i % 2 ? -.8 : 1), q[1] - p.h * .5, 0, 1.7, 0)], 1100, { delay: i * 190, easing: "ease-out" }); } };
    // ses cheveux brûlent : deux jeux de flammes qui alternent, et une lueur au sol
    T.flamme = function (p, n) { p.alt = 0; var h = T.halo({ l: p.l, h: p.c, appendChild: function (e) { p.d.insertBefore(e, p.d.firstChild); } }, "255,130,50", 1.5); V.anime(h, [{ opacity: .4 }, { opacity: .75 }], 260, { iterations: Infinity, direction: "alternate" }); (function bat() { p.alt = p.alt ? 0 : n; V.voir(p, (p.vraie || 0) + p.alt); a(135, bat); })(); };
    // une porte du décor qui s'ouvre
    T.porte = function (q) { var e = V.ouvertures(S.scene, [q])[0], s = e.parentNode.style; s.zIndex = 0; return { ouvre: function () { e.setAttribute("class", "porte ouverte"); }, ferme: function () { e.setAttribute("class", "porte"); } }; };
    function forme(p, nom, attr) { var e = document.createElementNS("http://www.w3.org/2000/svg", nom), k; for (k in attr) e.setAttribute(k, attr[k]); p.appendChild(e); return e; }
    function coins(q, k) { var x = 0, y = 0; q.forEach(function (c) { x += c[0] / q.length; y += c[1] / q.length; }); return { x: x * L / 100, y: y * H / 100, l: q.map(function (c) { return (x + (c[0] - x) * k) * L / 100 + "," + (y + (c[1] - y) * k) * H / 100; }).join(" "), h: Math.abs(q[2][1] - q[1][1]) * H / 100, w: Math.abs(q[1][0] - q[0][0]) * L / 100 }; }
    // une vitre qui s'allume plus fort
    T.vitre = function (q) { var s = V.dessin(S.scene, "portes"), c = coins(q, 1), e = forme(s, "polygon", { points: c.l, fill: "#fff0b0", opacity: 0 }), h; s.style.zIndex = 0; h = T.halo({ l: 0, h: c.h, appendChild: function (x) { S.scene.appendChild(x); } }, "255,214,120", 5); h.style.left = c.x - c.h * 2.5 + "px"; h.style.top = c.y - c.h * 2.5 + "px"; h.style.zIndex = 0; h.style.opacity = 0; return { allume: function () { T.fondu(e, 0, .95, 140); T.fondu(h, 0, .8, 200); }, eteint: function () { T.fondu(e, .95, 0, 200); T.fondu(h, .8, 0, 300); } }; };
    // des fenêtres qui se balancent : un trou sombre, et par-dessus la fenêtre éclairée qui penche en rythme
    T.fenetres = function (l) { var s = V.dessin(S.scene, "portes"), G = []; s.style.zIndex = 0; s.style.opacity = 1; l.forEach(function (q) { var c = coins(q, 1.12), d = coins(q, 1), g, m = function (a, b) { return [(q[a][0] + q[b][0]) / 200 * L, (q[a][1] + q[b][1]) / 200 * H]; }, u = m(0, 1), v = m(3, 2), w = m(0, 3), z = m(1, 2), e = Math.max(1.5, c.w * .07); forme(s, "polygon", { points: c.l, fill: "#2a1a33" }); g = forme(s, "g", {}); forme(g, "polygon", { points: d.l, fill: "#ffc872", stroke: "#4a2c3c", "stroke-width": e * 1.5 }); forme(g, "line", { x1: u[0], y1: u[1], x2: v[0], y2: v[1], stroke: "#4a2c3c", "stroke-width": e }); forme(g, "line", { x1: w[0], y1: w[1], x2: z[0], y2: z[1], stroke: "#4a2c3c", "stroke-width": e }); g.style.transformOrigin = c.x + "px " + (c.y - c.h * .5) + "px"; G.push(g); }); T.fondu(s, 0, 1, 260);
      return { danse: function () { G.forEach(function (g, i) { g.film = V.anime(g, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + (i % 2 ? -11 : 11) + "deg)", offset: .25 }, { transform: "rotate(0deg)", offset: .5 }, { transform: "rotate(" + (i % 2 ? 11 : -11) + "deg)", offset: .75 }, { transform: "rotate(0deg)" }], 1040, { iterations: 4 }); }); }, calme: function () { T.fondu(s, 1, 0, 500); } }; };
    // une ombre derrière une fenêtre : quelqu'un se penche, sans qu'on sache qui
    T.ombre = function (q) { var s = V.dessin(S.scene, "portes"), c = coins(q, 1), id = "vitre" + Date.now(), g, b, w = c.w, h = c.h, r = Math.min(w * .36, h * .22); s.style.zIndex = 0; forme(forme(s, "clipPath", { id: id }), "polygon", { points: c.l }); g = forme(s, "g", { "clip-path": "url(#" + id + ")" }); forme(g, "polygon", { points: c.l, fill: "#ffdc92" }); b = forme(g, "g", {}); forme(b, "circle", { cx: c.x, cy: c.y - r * .5, r: r, fill: "#4a2a3a" }); forme(b, "path", { d: "M" + (c.x - r * .55) + " " + (c.y + r * .3) + "L" + (c.x + r * .55) + " " + (c.y + r * .3) + "L" + (c.x + r * 1.35) + " " + (c.y + h) + "L" + (c.x - r * 1.35) + " " + (c.y + h) + "Z", fill: "#4a2a3a" }); b.style.transformOrigin = c.x + "px " + (c.y + h * .5) + "px"; var de = "translateX(" + w * 1.4 + "px)"; b.style.transform = de; T.fondu(g, 0, 1, 400);
      function va(vers, ms) { V.anime(b, [{ transform: de }, { transform: vers }], ms); de = vers; } return { vient: function () { va("none", 700); }, penche: function (x, y) { va("translateY(" + y * h + "px) rotate(" + x + "deg)", 420); }, part: function () { va("translateX(" + -w * 1.6 + "px)", 700); T.S.a(600, function () { T.fondu(g, 1, 0, 400); }); } }; };
    // la corde du puits, dressée comme un serpent : neuf bouts accrochés l'un à l'autre
    T.corde = function (A) { var n = 9, s = A.corde * H / 100 / n, w = s * .5, c = V.boite("objet", S.scene), m = V.boite("objet", c), e = m, i, b, bas = "translateY(" + (n + 2) * s + "px)"; c.style.width = s * 12 + "px"; c.style.height = (n + 3) * s + "px"; c.style.left = A.eau[0] * L / 100 - s * 6 + "px"; c.style.top = A.eau[1] * H / 100 - (n + 3) * s + "px"; c.style.overflow = "hidden"; c.style.zIndex = Math.round(A.eau[1]); m.style.width = w + "px"; m.style.height = s + "px"; m.style.left = s * 6 - w / 2 + "px"; m.style.top = (n + 2) * s + "px"; m.style.transform = bas;
      for (i = 0; i < n; i++) { b = V.boite("objet", e); b.style.width = w + "px"; b.style.height = s * 1.16 + "px"; b.style.left = 0; b.style.top = i ? -s + "px" : 0; b.style.borderRadius = w / 2 + "px"; b.style.background = "repeating-linear-gradient(160deg,#c79a62 0,#c79a62 " + w * .34 + "px,#93683f " + w * .34 + "px,#93683f " + w * .5 + "px)"; b.style.transformOrigin = "50% 100%"; V.anime(b, [{ transform: "rotate(" + -(2 + i * 1.5) + "deg)" }, { transform: "rotate(" + (2 + i * 1.5) + "deg)" }], 640, { iterations: Infinity, direction: "alternate", delay: -i * 150 }); e = b; }
      b = T.objet("<svg viewBox='0 0 40 40' width='100%' height='100%'><ellipse cx='20' cy='15' rx='13' ry='12' fill='none' stroke='#c79a62' stroke-width='7'/><ellipse cx='20' cy='30' rx='9' ry='7' fill='#93683f'/></svg>", w * 3.4 / H * 100, 1, e); b.style.left = -w * 1.2 + "px"; b.style.top = -w * 2.9 + "px";
      return { monte: function () { V.anime(m, [{ transform: bas }, { transform: "translateY(" + n * s * .45 + "px)", offset: .4 }, { transform: "translateY(" + n * s * .6 + "px)", offset: .55 }, { transform: "translateY(0)" }], 2200); }, tombe: function () { V.anime(m, [{ transform: "translateY(0)" }, { transform: bas }], 460, { easing: "ease-in" }); } }; };
    // deux yeux dans la forêt
    T.yeux = function (q) { var o = T.objet("<svg viewBox='0 0 100 40' width='100%' height='100%'><path d='M4 14Q22 2 42 24Q20 34 4 14Z' fill='#ffd75a'/><path d='M96 14Q78 2 58 24Q80 34 96 14Z' fill='#ffd75a'/></svg>", q[2], 2.5); o.style.zIndex = 0; T.poser(o, q[0], q[1]); T.fondu(o, 0, 1, 500); T.S.a(3600, function () { T.fondu(o, 1, 0, 500); }); return o; };
    // la caisse du dictateur : devant lui tant qu'il la pousse, puis par terre
    T.caisse = function (A, p) { var h = A.caisse[2], c, k = V.taille(A.caisse[1]); function sol() { c = T.objet("caisse", h * k, 1.475); c.style.zIndex = Math.round(A.caisse[1]) - 1; T.poser(c, A.caisse[0], A.caisse[1] - h * k * .42); } if (!p) return sol(); c = T.objet("caisse", h, 1.475, p.i); T.tient(p, c, { sinon: [-14, 88, 0] }); return { pose: function () { p.porte = null; c.style.display = "none"; sol(); } }; };
    T.caisse2 = function (p, h) {
      function deux(parent, k) { var c = T.objet("caisse", h * .34 * k, 1.475, parent), b = T.objet("marteau-socle", h * .085 * k, 2.289, parent); c.style.zIndex = 2; b.style.zIndex = 3; return [c, b]; }
      var l = deux(p.i, 1), x = p.F.x * p.l - p.px * .58, y = p.F.y * p.c; V.bouger(l[0], "translate(" + (x - l[0].l / 2) + "px," + (y - l[0].h) + "px)"); V.bouger(l[1], "translate(" + (x - l[1].l / 2) + "px," + (y - l[0].h - l[1].h * .72) + "px)");
      return { pose: function () { var k = V.taille(p.pos[1]), n = deux(S.scene, k), g = p.pos[0] - p.px * .58 * k / L * 100, z = Math.round(p.pos[1]); l[0].style.display = l[1].style.display = "none"; n[0].style.zIndex = z; n[1].style.zIndex = z; T.poser(n[0], g, p.pos[1] - n[0].h / 2 / H * 100); T.poser(n[1], g, p.pos[1] - (n[0].h + n[1].h * .22) / H * 100); p.d.style.zIndex = z + 1; } };
    };
    // ---- Le jour
    // un villageois sans visage, comme les passants du décor : il marche et se retourne, rien de plus
    T.passant = function (nom, ou, cache) {
      var tv = { fermier: 16.4, boulangere: 16, forgeron: 15.4, porteuse: 15.6, enfant: 12.4 }, tel = { fermier: 10.6, boulangere: 10.4, forgeron: 10, porteuse: 10.2, enfant: 8 }, h = (V.plan === "tv" ? tv : tel)[nom], F = V.tailles[nom], p = V.pion(nom, h, cache ? T.fond() : S.scene, "", false);
      p.simple = 1; p.h = h; p.bat = 0; p.pos = ou; p.droite = false; p.px = h * H / 100; p.l = p.px * F[0]; p.c = p.px; p.F = { x: F[1], y: 1 }; V.poser(p, ou[0], ou[1], ou[2]); p.d.style.zIndex = Math.round(ou[1]); p.d.offsetWidth; return p;
    };
    // il sursaute, sur place
    T.sursaut = function (p, k) { V.anime(p.simple ? p.i : p.P.d, [{ transform: "none" }, { transform: "translateY(-" + (k || 12) + "%) scale(.95,1.07)", offset: .35 }, { transform: "scale(1.06,.93)", offset: .72 }, { transform: "none" }], 420, { fill: "none" }); };
    // la foule : "vient" les amène à leur place ; G[i] : chacun ; T.G.tourne(i, droite) : il se tourne avec un petit bond
    T.foule = function (l) {
      var G = l.map(function (d, i) { var p = T.passant(d[0], d[2], d.length > 4); p.but = d.slice(3); p.cache = d.length > 4; p.veut = d[1] === "d"; return p; });
      G.vient = function (fin) { G.forEach(function (p, i) { T.suite([T.attend(i * 380), T.va(p, p.cache ? p.but.slice(0, 1) : p.but, { lent: 170 })].concat(p.cache ? [T.dit(function () { T.sortir(p); }, 1), T.va(p, p.but.slice(1), { lent: 170 })] : [], [T.dit(function () { T.cote(p, p.veut); }, 1)])); }); fin(); };
      G.pose = function () { G.forEach(function (p) { var b = p.but[p.but.length - 1]; T.sortir(p); V.poser(p, b[0], b[1]); p.pos = b; p.d.style.zIndex = Math.round(b[1]); T.cote(p, p.veut); }); };
      G.tourne = function (i, d) { return T.dit(function () { if (G[i].droite !== d) { T.cote(G[i], d); T.sursaut(G[i], 7); } }, 1); };
      G.saute = function (k) { return T.dit(function () { G.forEach(function (p, i) { a(i * 60, function () { T.sursaut(p, k); }); }); }, 1); };
      return G;
    };
    // où se trouve, à l'instant, un point de la case (x, y en %) : même en pleine marche
    T.vif = function (p, x, y) { var m = new (window.DOMMatrix || window.WebKitCSSMatrix)(getComputedStyle(p.d).transform); return [m.m41 + (x / 100 - p.F.x) * p.l * m.m11 * (p.droite ? -1 : 1), m.m42 + (y / 100 - p.F.y) * p.c * m.m11]; };
    // une laisse entre deux points vivants : une seule courbe, étirée, qui pend quand ils sont proches
    T.laisse = function (p, pa, q, qa, long) {
      var s = V.dessin(S.scene, "portes"), c = forme(s, "path", { d: "M0 0Q50 100 100 0", fill: "none", stroke: "#4a3140", "stroke-width": Math.max(1.5, p.px * .022), "vector-effect": "non-scaling-stroke", "stroke-linecap": "round" }); s.style.opacity = 1;
      (function bat() { var u = T.vif(p, pa[0], pa[1]), v = T.vif(q, qa[0], qa[1]), x = v[0] - u[0], y = v[1] - u[1], d = Math.sqrt(x * x + y * y), n = Math.max(d * .06, (long * p.px * V.taille(p.pos[1]) - d) * .7); s.style.zIndex = Math.min(+p.d.style.zIndex, +q.d.style.zIndex); c.setAttribute("transform", "matrix(" + x / 100 + " " + y / 100 + " 0 " + n / 100 + " " + u[0] + " " + u[1] + ")"); a(33, bat); })();
    };
    // un objet jeté : une cloche de "de" vers "vers", "sommet" en % du village, "tours" en degrés, k : sa taille au départ et à l'arrivée
    T.jet = function (o, de, vers, sommet, ms, tours, k0, k1) {
      return T.dit(function () { var P = [], i, u, f = Math.sqrt(Math.max(1, de[1] - sommet)); f = f / (f + Math.sqrt(Math.max(1, vers[1] - sommet))); for (i = 0; i <= 20; i++) { u = i / 20; P.push(T.la(o, de[0] + (vers[0] - de[0]) * u, u < f ? sommet + (de[1] - sommet) * Math.pow(1 - u / f, 2) : sommet + (vers[1] - sommet) * Math.pow((u - f) / (1 - f), 2), (tours || 0) * u, (k0 || 1) + ((k1 || 1) - (k0 || 1)) * u)); } o.style.zIndex = 97; V.anime(o, P, ms, { easing: "linear" }); }, ms);
    };
    // le rayon de lumière de l'ange, du ciel jusqu'à ses pieds
    T.rayon = function (x, y, large) {
      var o = V.boite("objet", S.scene), w = large * L / 100, h = y * H / 100; o.style.width = w + "px"; o.style.height = h * 1.06 + "px"; o.style.left = x * L / 100 - w / 2 + "px"; o.style.opacity = 0; o.style.zIndex = 0;
      o.innerHTML = "<svg viewBox='0 0 100 100' preserveAspectRatio='none' width='100%' height='100%'><defs><linearGradient id='rai' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fffbe0' stop-opacity='.62'/><stop offset='.7' stop-color='#fff3b4' stop-opacity='.46'/><stop offset='1' stop-color='#fff0a4' stop-opacity='.35'/></linearGradient></defs><path d='M34 0H66L96 95Q50 101 4 95Z' fill='url(#rai)'/><path d='M43 0H57L74 96Q50 99 26 96Z' fill='#fffdf0' opacity='.16'/></svg>"; return o;
    };
    return T;
  }
  // Un ou deux petits bruits par scène, très bas, jamais de pas, de voix ni d'eau (demandé). Les bruits de chaque rôle : de vrais enregistrements (commun/sons/credits.html). On ne charge que ceux des rôles de la partie, dès son début : un bruit qui arrive trop tard ne se joue pas.
  R.bruits = {
    renard: "flaire poule", trappeur: "piege", assassin: "lame tuile", pretre: "eglise miaou", pyromane: "feu allumette", dictateur: "grillons poule", corbeau: "croa", flute: "flute flute2", sauvage: "hibou", chien: "loup aboie",
    ours: "ours", chevalier: "fer rouille", juge: "marteau", idiot: "grelots", bouc: "bouc", ange: "harpe", mercenaire: "bourse piece", hurleur: "volet hurlement voix", blanc: "attaque", louvoyant: "grogne"
  };
  var prevus = "";
  R.prevoir = function (roles, charge) { var c = roles.join(" "), l = [], i; if (c === prevus) return; prevus = c; for (i = 0; i < roles.length; i++) (R.bruits[roles[i]] || "").split(" ").forEach(function (n) { if (n && l.indexOf("v-" + n) < 0) l.push("v-" + n); }); if (l.length) charge(l.join(" ")); };

  // Déclare une scène : "pret" [normale, drôle] : quand le choix peut apparaître ; "pose" : ce qu'on voit si l'écran arrive après ; "joue" : la scène.
  function scene(nom, pret, pose, joue) {
    R.scenes[nom] = { pret: pret, jouer: function (V, vite, drole) {
      var A = LIEUX[nom][V.plan], T = theatre(V, A), t = Date.now(); if (V.calme || vite || !T.S.g.animate) return pose(T, A, V.calme || !T.S.g.animate);
      T.S.a(450, function () { T.suite(joue(T, A, !!drole, V), function () { R.derniere = { nom: nom, drole: !!drole, ms: Date.now() - t }; }); });
    } };
  }

  // ---- Le renard. Il flaire trois portes ; ou une seule, puis il sent la poule et oublie sa mission.
  var GUEULE = { 18: [24, 54], 19: [35, 43], 20: [34, 46], 21: [44, 48], 22: [47, 47], sinon: [34, 46] };
  scene("renard", [9900, 14300], function (T, A, fixe) { var p = T.acteur("renard", A.h, A.fin); T.mets(p, 11); if (!fixe) T.reste(p, [11, 4, 12, 4], 1100)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("renard", A.h, A.foret[0]), q, trotte = { pas: [5, 6], lent: 170, cadence: 190, presse: 1 };
    function flaire(n, trouve) { var d = A.portes[n]; return [T.va(p, [d[0]], trotte), T.vire(p, !!d[1]), T.dit(function () { if (!n && !drole) V.son("v-flaire"); }, 1), T.poses(p, [[7, 260], [8, 150], [7, 150], [8, 150], [7, 150], [8, 240]]), T.poses(p, trouve ? [[10, 620]] : [[9, 420]])]; }
    if (!drole) return [T.va(p, A.foret.slice(1), trotte)].concat(flaire(0), flaire(1), flaire(2, true), [T.va(p, [A.fin], { pas: [23, 24], lent: 210, cadence: 240 }), T.face(p), T.reste(p, [11, 4, 12, 4], 1100)]);
    q = T.acteur("poule-calme", A.poule, A.pond[0]);
    function mord() { T.mets(p, 18); T.poussiere(q.pos[0], q.pos[1], p.px * .3, 5); q.bat++; q.o.style.display = "none"; q.i.className = "geste"; p.i.appendChild(q.d); q.d.style.webkitTransition = q.d.style.transition = "none"; T.mets(q, 5); p.porte = function (k) { var m = GUEULE[k] || GUEULE.sinon; T.bouger(q.d, "translate(" + m[0] * p.l / 100 + "px," + (m[1] * p.c / 100 + q.px * .84) + "px)"); }; p.porte(18); }
    return [T.ensemble([T.va(p, A.foret.slice(1), trotte)].concat(flaire(0, true)), [T.son("v-poule"), T.va(q, A.pond.slice(1), { pas: [0, 7], lent: 165, cadence: 230 }), T.poses(q, [[1, 300], [8, 500]])]),
      T.vire(p, true), T.poses(p, [[13, 420], [14, 260], [13, 300]]), T.va(p, [A.guet], { pas: [23, 24], lent: 260, cadence: 260 }), T.poses(p, [[17, 420]]), T.va(p, [A.prise], { pas: [17], lent: 420, glisse: 1, libre: 1 }), T.poses(p, [[17, 460]]), T.gros(A.gros, 420), T.dit(mord, 420),
      T.poses(p, [[19, 260], [20, 220]]), T.dit(function () { T.mets(q, 2); }, 1), T.poses(p, [[21, 700]]), T.dit(function () { T.mets(q, 3); }, 170), T.dit(function () { T.mets(q, 2); }, 1), T.poses(p, [[22, 760]]), T.large(700),
      T.va(p, A.retour || A.foret.slice().reverse(), { pas: [19, 20], lent: 165, cadence: 210, presse: 1 }), T.dit(function () { p.d.style.opacity = 0; }, 350)];
  });

  // ---- Le détective. Il compare deux traces à la loupe ; ou il nous remarque et vient nous examiner.
  var LOUPE = { 0: [16, 62, -14], 1: [16, 62, -14], 2: [18, 62, -12], 3: [20, 62, -10], 4: [20, 62, -10], 5: [22, 90, 28], 6: [27, 92, 24], 7: [24, 62, -10], 8: [22, 62, -8], 9: [18, 64, -14], 10: [17, 63, -8], 11: [15, 52, -20], 12: [49.5, 53, 0, 1], 13: [58, 52, 6, 1], 14: [17, 62, -12], 15: [10, 66, -14], 16: [12, 68, -8], 17: [16, 64, -16], 18: [22, 62, -6], 19: [20, 66, -10], sinon: [18, 62, -12] };
  function semelles(patte) {
    var s = "<svg viewBox='0 0 120 40' width='100%' height='100%'><g fill='#1c1730' opacity='.62'>", i, x, y;
    for (i = 0; i < 3; i++) { x = 20 + i * 38; y = i % 2 ? 27 : 13; s += patte ? "<ellipse cx='" + x + "' cy='" + y + "' rx='8' ry='4.6'/><circle cx='" + (x - 9) + "' cy='" + (y - 4.5) + "' r='2.7'/><circle cx='" + (x - 3.4) + "' cy='" + (y - 7) + "' r='2.9'/><circle cx='" + (x + 3.4) + "' cy='" + (y - 7) + "' r='2.9'/><circle cx='" + (x + 9) + "' cy='" + (y - 4.5) + "' r='2.7'/>" : "<ellipse cx='" + (x - 3) + "' cy='" + y + "' rx='9' ry='4.4'/><ellipse cx='" + (x + 10.5) + "' cy='" + y + "' rx='3.8' ry='3.4'/>"; }
    return s + "</g></svg>";
  }
  scene("detective", [9000, 12500], function (T, A, fixe) { var p = T.acteur("detective", A.h, A.ici); T.tient(p, T.objet("loupe", A.h * .46, .625, p.i), LOUPE); T.mets(p, 9); if (!fixe) T.reste(p, [9, 4, 10, 4], 1300)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("detective", A.h, A.entre[0]), g = T.objet("loupe", A.h * .46, .625, p.i), t, i, oeil, iris, paupiere, R = drole && A.proches || A.traces; T.tient(p, g, LOUPE);   // les traces restent à côté de lui : il ne marche jamais dessus
    for (i = 0; i < 2; i++) { t = T.objet(semelles(i), A.h * (V.plan === "tv" ? .24 : .12), 3, T.S.scene); t.style.zIndex = 1; V.bouger(t, T.la(t, R[i][0] - (V.plan === "tv" ? 2.2 : 0), R[i][1]).transform); }
    function devant(n) { return [R[n][0] + (V.plan === "tv" ? 2.6 : 11), R[n][1]]; }
    var debut = [T.va(p, [A.entre[1]], { pas: [15, 16], lent: 330, cadence: 320 }), T.va(p, [devant(0)], { pas: [16], lent: 420 }), T.poses(p, [[5, 620], [6, 520], [5, 420]])];
    if (!drole) return debut.concat([T.va(p, [devant(1)], { pas: [16], lent: 330 }), T.poses(p, [[6, 480], [5, 520]]), T.poses(p, [[2, 60, 1], [9, 620], [10, 560], [7, 520], [8, 520], [7, 380], [8, 380]]), T.poses(p, [[11, 760], [14, 700]]), T.reste(p, [9, 4, 10, 4], 1300)]);
    // l'oeil énorme, derrière le verre : il suit ce qu'il regarde, et cligne
    g.style.overflow = "visible"; oeil = V.boite("objet", g); oeil.innerHTML = "<svg viewBox='0 0 100 100' width='100%' height='100%'><defs><clipPath id='verre'><circle cx='50' cy='50' r='50'/></clipPath></defs><g clip-path='url(#verre)'><circle cx='50' cy='50' r='50' fill='#efe3e6'/><g class='iris'><circle cx='50' cy='52' r='27' fill='#5d3a2c'/><circle cx='50' cy='52' r='20' fill='#7b5038'/><circle cx='50' cy='52' r='13' fill='#1b1420'/><circle cx='42' cy='43' r='5.5' fill='#fff'/></g><g class='paupiere'><path d='M-6 -90H106V14Q50 -6 -6 14Z' fill='#c98a74'/><path d='M-6 14Q50 -6 106 14' fill='none' stroke='#33222b' stroke-width='6'/></g></g></svg>";
    oeil.style.width = g.l * .74 + "px"; oeil.style.height = g.l * .74 + "px"; oeil.style.left = g.l * .13 + "px"; oeil.style.top = g.l * .13 + "px"; oeil.style.opacity = 0; oeil.style.zIndex = -1; iris = oeil.querySelector(".iris"); paupiere = oeil.querySelector(".paupiere");
    function voit(x, y, ms) { return T.dit(function () { iris.style.transition = "transform " + (ms || 160) + "ms ease-out"; iris.style.transform = "translate(" + x + "px," + y + "px)"; }, 1); }
    function cligne() { V.anime(paupiere, [{ transform: "none" }, { transform: "translateY(92px)", offset: .4 }, { transform: "translateY(92px)", offset: .55 }, { transform: "none" }], 260, { fill: "none" }); }
    return debut.concat([T.poses(p, [[2, 70, 1], [17, 760], [18, 620]]), 
      T.ensemble([T.va(p, [A.pres], { pas: [4, 18], lent: 520, cadence: 330, face: 1 }), T.poses(p, [[18, 420], [4, 300]])], [T.gros(A.gros, 1500), T.attend(1450)]), T.poses(p, [[19, 300]]), T.dit(function () { oeil.style.opacity = 1; }, 1), T.poses(p, [[12, 620]]), voit(-16, 4), T.attend(420), voit(17, 6), T.attend(420), voit(0, 0), T.dit(cligne, 420), T.dit(cligne, 380), T.poses(p, [[13, 420]]), voit(8, 16), T.attend(520), voit(0, -4), T.dit(cligne, 460),
      T.dit(function () { oeil.style.opacity = 0; }, 1), T.poses(p, [[14, 700]]), T.large(1500), T.poses(p, [[4, 420], [10, 620], [9, 420]]), T.reste(p, [9, 4, 10, 4], 1300)]);
  });

  // ---- Le trappeur. Il cache son piège sous des feuilles ; ou il plante à côté une pancarte qui dit le contraire.
  var PORTE = { 5: [6, 74, -8], 6: [6, 76, 6], sinon: [8, 76, 0] }, MAILLET = { 14: [2, -14, -30], 15: [-16, 19, -92], sinon: [6, 10, -40] };
  function feuille(c) { return "<svg viewBox='0 0 40 24' width='100%' height='100%'><path d='M2 13Q12 -2 26 4Q36 8 38 13Q28 24 14 21Q6 19 2 13Z' fill='" + c + "'/><path d='M3 13Q20 11 37 13' stroke='#2b2036' stroke-opacity='.45' stroke-width='1.8' fill='none'/></svg>"; }
  function planche(texte) { return "<svg viewBox='0 0 200 190' width='100%' height='100%'><rect x='91' y='70' width='18' height='120' rx='3' fill='#5a3a34'/><path d='M8 14L192 6L194 92L6 98Z' fill='#8a5a44'/><path d='M8 14L192 6L192 15L8 24Z' fill='#a06d52'/><path d='M7 60L193 53' stroke='#6d4538' stroke-width='3'/><circle cx='100' cy='20' r='4' fill='#3a2a34'/><circle cx='100' cy='86' r='4' fill='#3a2a34'/>" + (texte ? "<g fill='#2a1c28' font-family='Georgia,serif' font-weight='700' font-size='29' text-anchor='middle' transform='rotate(-2.2 100 50)'><text x='100' y='47'>Ceci n’est</text><text x='100' y='78'>pas un piège</text></g>" : "") + "</svg>"; }
  scene("trappeur", [9100, 10500], function (T, A, fixe) { var p = T.acteur("trappeur", A.h, A.ecart); T.cote(p, true); T.mets(p, 16); if (!fixe) T.reste(p, [16, 4, 17, 4], 1400)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("trappeur", A.h, A.entre[0]), ph = A.h * .2, pg = T.objet("piege0", ph, 2.342, p.i), D = drole ? A.drole : A, pi = D.piege, ec = D.ecart, k = V.taille(pi[1]), Q = V.plan === "tv" ? 1 : k, sol, dos, bois, m, n = 0; T.cote(p, true); T.tient(p, pg, PORTE);
    // le piège passe de ses mains au sol, sans saut
    function poser() { var ici = T.point(p, PORTE[5][0], PORTE[5][1]); p.porte = null; pg.style.display = "none"; sol = T.objet("piege0", ph * k, 2.342); sol.style.zIndex = Math.round(pi[1]) - 1; V.anime(sol, [T.la(sol, ici[0], ici[1], 8), T.la(sol, pi[0], pi[1] - ph * k * .4, 0)], 520, { easing: "ease-in" }); }
    var debut = [T.va(p, drole ? A.entre.slice(1, -1).concat([D.fin]) : A.entre.slice(1), { pas: [5, 6], lent: 330, cadence: 340 }), T.dit(poser, 1), T.poses(p, [[7, 520]]), T.dit(function () { T.poussiere(pi[0], pi[1], p.px * .3 * Q, 5); }, 1), T.poses(p, [[8, 360], [7, 300], [9, 560]]), T.son("v-piege"), T.poses(p, [[8, 260], [7, 260]])];
    function pluie() { var C = ["#7d4a3c", "#96604a", "#5c5a3e", "#6d6c48", "#84503f"], i, f, d, x, y; for (i = 0; i < 18; i++) { f = T.objet(feuille(C[i % 5]), A.h * Q * (.06 + i % 3 * .011), 1.67); f.style.zIndex = Math.round(A.piege[1]); d = T.point(p, 12, 78); x = A.piege[0] + (((i * 7) % 18) / 17 * 2 - 1) * A.h * Q * .2 * V.H / V.L; y = A.piege[1] - (.03 + (i * 11 % 18) / 17 * .1 * (1 - Math.abs((i * 7) % 18 / 17 * 2 - 1) * .7)) * A.h * Q; V.anime(f, [T.la(f, d[0], d[1], i * 50, .4, 0), T.la(f, (d[0] + x) / 2, y - A.h * Q * (.34 + i % 3 * .08), i * 50 + 120, 1, 1, { offset: .4 }), T.la(f, x, y, i * 47 % 130 - 65, 1, 1)], 560 + i % 4 * 60, { delay: i * 52, easing: "ease-in-out" }); } }
    if (!drole) return debut.concat(A.vue ? [T.gros(A.vue, 900)] : [], [T.dit(pluie, 1), T.poses(p, [[8, 330], [7, 330], [8, 330], [7, 420]]), T.va(p, [A.ecart], { pas: [19], lent: 420, face: 1 }), T.poses(p, [[10, 560], [11, 560], [10, 320], [12, 900]]), T.large(1000), T.reste(p, [16, 4, 17, 4], 1400)]);
    // la pancarte : il la portait sur l'épaule, le côté écrit se découvre quand il la plante
    var ch = A.h * .74 * Q, P = D.panneau; dos = T.objet(planche(false), ch / Q * .8, 1.05, p.i); p.i.insertBefore(dos, p.i.firstChild); V.bouger(dos, "translate(" + (p.l * .62 - dos.l / 2) + "px," + (p.c * .3 - dos.h / 2) + "px) rotate(38deg)");
    function planter() { var ici = T.point(p, 62, 30); dos.style.display = "none"; bois = T.objet(planche(true), ch, 1.05); bois.style.zIndex = Math.round(P[1]) - 1; V.anime(bois, [T.la(bois, ici[0], ici[1], -38, .8 * V.taille(p.pos[1]) / Q), T.la(bois, P[0], P[1] - ch * .62, 10, 1, 1, { offset: .7 }), T.la(bois, P[0], P[1] - ch * .56, 5, 1)], 620, { easing: "ease-in-out" }); }
    function sortir() { m = T.objet("maillet", A.h * .5, .475, p.i); T.tient(p, m, MAILLET); }
    function coup() { n++; var y = P[1] - ch * (.56 - n * .045), r = [5, -4, 2, 0][n]; V.anime(bois, [T.la(bois, P[0], y - ch * .045, [5, 5, -4, 2][n], 1), T.la(bois, P[0], y + ch * .012, r, 1, 1, { offset: .4 }), T.la(bois, P[0], y, r, 1)], 200); T.poussiere(P[0], P[1], p.px * .3 * Q, 6); }
    function tape(ms) { return [T.poses(p, [[14, ms]]), T.dit(coup, 1), T.poses(p, [[15, 210]])]; }
    return debut.concat([T.va(p, [ec], { pas: [19], lent: 330, face: 1 }), T.dit(planter, 1), T.poses(p, [[7, 420], [8, 300]]), T.gros(A.gros), T.dit(sortir, 1)], tape(430), tape(330), tape(330), [T.dit(function () { p.porte = null; m.style.display = "none"; }, 1), T.face(p), T.poses(p, [[13, 620], [12, 860], [16, 700]]), T.large(1000), T.reste(p, [16, 4, 17, 4], 1400)]);
  });

  // ---- L'assassin. Une ombre de toit en toit, une lame, un saut devant la lune ; ou une tuile glisse, il tombe, se relève et file.
  scene("assassin", [7200, 6700], function () {}, function (T, A, drole, V) {
    var haut = function (q) { return [q[0], q[1], A.k]; }, p = T.acteur("assassin", A.h, haut(A.faite[0])), g, court = { pas: [5, 6], lent: 105, cadence: 110, glisse: 1, libre: 1 }; p.o.style.display = "none";
    function bond(b, sommet, ms, poses, tour) { return T.bond(p, b, sommet, ms, poses, tour); }
    var G = haut(A.guet), B = haut(A.bord), N = A.faite.length, entree = [T.va(p, A.faite.slice(1).map(haut), court)];
    if (!drole) {
      // la lame sort à côté de lui, un éclat court dessus
      function lame() { g = T.objet("epee", A.h * .52, .315, p.i); T.tient(p, g, { sinon: [92, 62, 200] }); V.son("v-lame"); V.anime(g.firstChild, [{ opacity: 0, transform: "translateY(46%) scale(.9,.3)" }, { opacity: 1, transform: "translateY(-6%) scale(1,1.05)", offset: .7 }, { opacity: 1, transform: "none" }], 300); var e = V.boite("objet eclat-lame", g); e.style.left = "-60%"; e.style.width = "220%"; e.style.height = g.h * .7 + "px"; e.style.top = "35%"; V.anime(e, [{ opacity: 0, transform: "scale(.1) rotate(0deg)" }, { opacity: 1, transform: "scale(1) rotate(50deg)", offset: .45 }, { opacity: 0, transform: "scale(.1) rotate(100deg)" }], 620, { delay: 260 }); }
      return entree.concat([bond(G, A.faite[N - 1][1] - 6, 520, [7, 8]), T.gros(A.gros, 700), T.poses(p, [[8, 380], [9, 520], [10, 520], [11, 260]]), T.dit(lame, 1), T.poses(p, [[11, 720], [12, 620]]), T.large(520), T.poses(p, [[8, 430]]), T.va(p, [B], { pas: [5, 6], lent: 100, cadence: 90, glisse: 1, libre: 1 }), bond(haut(A.loin), A.lune, 1150, [7, 8]), T.poses(p, [[8, 260]]), T.dit(function () { T.fond().appendChild(p.d); }, 1), T.va(p, A.fuite.map(haut), court), T.dit(function () { p.d.style.opacity = 0; }, 350)]);
    }
    function tuile() { var t = T.objet("<svg viewBox='0 0 40 30' width='100%' height='100%'><path d='M4 3H36V18Q20 34 4 18Z' fill='#a8385a'/><path d='M4 3H36V9H4Z' fill='#c04c68'/></svg>", A.h * .09, 1.33), x = A.guet[0], y = A.guet[1], c = A.chute; t.style.zIndex = 98; T.S.a(770, function () { V.son("v-tuile"); }); V.anime(t, [T.la(t, x, y, 0), T.la(t, x - (x - c[0]) * .3, y + 11, -30, 1, 1, { offset: .4, easing: "ease-in" }), T.la(t, c[0] + (V.plan === "tv" ? 3 : 8), c[1], -400, 1, 1, { offset: .86 }), T.la(t, c[0] + (V.plan === "tv" ? 4 : 11), c[1], -450, 1, 1)], 900, { easing: "ease-in" }); }
    function sol() { p.o.style.display = ""; T.poussiere(A.chute[0], A.chute[1], p.px * V.taille(A.chute[1]) * .8, 10); V.secousse(T.S, .5, 260); }
    return entree.concat([bond(G, A.faite[N - 1][1] - 5, 480, [7, 8]), T.dit(tuile, 1), T.poses(p, [[13, 210], [14, 200], [13, 170], [14, 170], [15, 230]]), bond(A.chute, A.guet[1] - 5, 620, [15, 16], -12), T.dit(sol, 1), T.poses(p, [[16, 420], [17, 380], [18, 420], [19, 420], [12, 300]]), T.poses(p, [[8, 200]]), T.va(p, A.sort, { pas: [5, 6], lent: 100, cadence: 100, presse: 1 }), T.dit(function () { p.d.style.opacity = 0; }, 300)]);
  });

  // ---- Le prêtre. Il prie sous la lune et sa fiole s'allume ; ou il bénit tout ce qu'il croise, même le chat, qui repart avec une auréole.
  var FIOLE = { 0: [2, 70], 1: [2, 70], 2: [4, 70], 10: [2, 92, -30], 11: [4, 40, 40], 14: [0, 88, -20], 15: [2, 72], 16: [2, 72], sinon: [6, 72] };
  scene("pretre", [8700, 12900], function (T, A, fixe) { var p = T.acteur("pretre", A.h, A.lieu); T.tient(p, T.objet("eau", A.h * .3, .656, p.i), FIOLE); T.mets(p, 6); if (!fixe) T.reste(p, [5, 6, 7, 6], 1500)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("pretre", A.h, A.porte), f = T.objet("eau", A.h * .3, .656, p.i), P = T.porte(A.battant), marche = { pas: [15, 16], lent: 340, cadence: 420 }, lueur, c, aure; T.tient(p, f, FIOLE); p.d.style.opacity = 0;
    var sort = [T.dit(P.ouvre, 420), T.dit(function () { p.d.style.opacity = 1; }, 380)];
    if (!drole) return sort.concat([T.va(p, [A.pas, A.lieu], marche), T.dit(P.ferme, 1), T.face(p), T.poses(p, [[5, 900], [6, 800]]),
      T.dit(function () { lueur = T.halo(f, "255,236,170", 5); V_(lueur, 0, .95, 1500); V.son("v-eglise"); }, 1), T.poses(p, [[5, 500], [8, 1100], [9, 900], [8, 500]]), T.dit(function () { V_(lueur, .95, .4, 900); }, 1), T.poses(p, [[19, 700], [17, 800]]), T.reste(p, [5, 6, 7, 6], 1500)]);
    function V_(o, a, b, ms) { T.fondu(o, a, b, ms); }
    // l'eau part de la fiole en arc et retombe sur ce qu'il bénit
    function eau(vers) { return T.dit(function () { var ici = T.point(p, 4, 44); T.lance("<svg viewBox='0 0 10 14' width='100%' height='100%'><path d='M5 0Q10 7 9 10A4 4 0 0 1 1 10Q0 7 5 0Z' fill='#a9d8f2'/></svg>", A.h * .055, .72, ici, vers, 9, A.h * .28, 520); }, 1); }
    function benit(vers, d) { return [T.vire(p, d), T.poses(p, [[11, 330], [10, 110]]), eau(vers), T.poses(p, [[10, 420]])]; }
    c = T.remplace("chat", "chat-village", A.chat, A.minou[0]); c.d.style.zIndex = 98;
    function aureoler() { aure = T.objet("<svg viewBox='0 0 60 22' width='100%' height='100%'><ellipse cx='30' cy='11' rx='26' ry='8' fill='none' stroke='#ffe08a' stroke-width='5.5'/></svg>", A.chat * .17, 2.7, c.i); T.tient(c, aure, { 0: [36, -7], 1: [36, -7], 6: [40, -6], 7: [40, -6], 8: [34, 4], sinon: [38, -5] }); T.fondu(aure, 0, 1, 500); T.fondu(T.halo(aure, "255,224,138", 2.4), 0, .7, 700); T.S.a(20, function () { V.son("v-miaou"); }); }
    return sort.concat([T.va(p, [A.pas, A.benit], marche), T.dit(P.ferme, 1)], benit(A.puits, A.versPuits), [T.poses(p, [[12, 520]]), T.va(p, [A.benit2], marche)], benit(A.banc, A.versChat), [T.poses(c, [[3, 520]]), T.gros(A.gros, 800), T.dit(aureoler, 1), T.poses(p, [[14, 620]]), T.poses(c, [[9, 620], [5, 720]]), T.bond(c, A.minou[1], A.saut, 420, [6, 0]),
      T.ensemble([T.va(c, A.minou.slice(2), { pas: [6, 7], lent: 330, cadence: 260 })], [T.poses(p, [[12, 700]]), T.large(1000), T.poses(p, [[18, 700], [4, 500]])]), T.reste(p, [12, 4, 13, 4], 1400)]);
  });

  // ---- Le pyromane. Il verse son huile, craque une allumette, nous regarde et la souffle ; ou il grille une saucisse sur ses propres cheveux.
  scene("pyromane", [9000, 9400], function (T, A, fixe) { var p = T.acteur("pyromane", A.h, A.fin); if (fixe) return T.mets(p, 4); T.flamme(p, 15); T.reste(p, [10, 8, 4, 8], 1300)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("pyromane", A.h, A.cache[0], A.voile), marche = { pas: [14, 5], lent: 300, cadence: 260 }, o, m, feu, i = 0, devant = (A.sens ? 1 : -1) * A.h * .3 * V.H / V.L; T.flamme(p, 15);
    var vient = [T.son("v-feu"), T.va(p, A.cache.slice(1), { pas: [14, 0], lent: 270, cadence: 260, libre: 1 }), T.dit(function () { T.sortir(p); }, 1)];
    if (drole) {
      function mange() { m.style.display = "none"; }
      function cuit() { var n = T.objet("broche1", A.h * .56, .508, p.i); n.style.cssText += ";z-index:2"; T.fondu(n, 0, 1, 900); T.tient(p, n, G); o.style.display = ""; T.fondu(o, 1, 0, 900); m = n; }
      var G = { 11: [58, 2, 8], 12: [17, 60, 60], 13: [12, 64, 56], 8: [60, 4, 4], 4: [60, 1, 0], 0: [6, 40, -30], 14: [6, 44, -24], sinon: [60, 2, 0] };
      o = T.objet("broche0", A.h * .56, .508, p.i); T.tient(p, o, G);
      return vient.concat([T.va(p, [A.fin], { pas: [14, 0], lent: 290, cadence: 260 }), T.face(p), T.poses(p, [[4, 420]]), T.poses(p, [[11, 900]]), T.dit(function () { T.fumee(p, 60, -6, 3); }, 1), T.poses(p, [[8, 700]]), T.dit(cuit, 1), T.dit(function () { T.fumee(p, 60, -8, 4); }, 1), T.poses(p, [[11, 1100], [4, 380]]), T.poses(p, [[12, 420], [12, 300]]), T.dit(mange, 1), T.poses(p, [[12, 420], [13, 380], [12, 380], [13, 1100]]), T.dit(function () { p.porte = null; }, 1), T.reste(p, [13, 4, 8, 4], 1300)]);
    }
    // l'huile : des flaques qui se touchent, posées derrière lui à mesure qu'il recule
    function goutte() { if (i < 0) return; var q = T.ici(p), k = V.taille(q[1]), n = i++, d = T.objet("<svg viewBox='0 0 80 26' width='100%' height='100%'><ellipse cx='40' cy='13' rx='39' ry='12' fill='#15101f' opacity='.86'/><ellipse cx='30' cy='9' rx='15' ry='3' fill='#8a7fc0' opacity='.35'/></svg>", A.h * (.085 + n % 3 * .016) * k, 3.1); d.style.zIndex = 1; V.anime(d, [T.la(d, q[0] + devant * k, q[1] + n % 2 * .3, 0, .2, 0), T.la(d, q[0] + devant * k, q[1] + n % 2 * .3, 0, 1, 1)], 380); T.S.a(150, goutte); }
    o = T.objet("cruche", A.h * .36, .969, p.i); T.tient(p, o, { 5: [6, 66, -78], 14: [6, 66, -78], 4: [4, 78, 0], 0: [4, 70, -10], sinon: [2, 82, 0] });
    function craque() { p.porte = null; o.style.display = "none"; m = T.objet("allumette", A.h * .3, .15, p.i); T.tient(p, m, { 6: [6, 74, -30], 7: [8, 44, -12], 8: [10, 52, -8], 9: [8, 52, -8], sinon: [8, 56, -8] }); feu = T.objet("<svg viewBox='0 0 30 46' width='100%' height='100%'><path d='M15 0Q30 20 27 32A12 12 0 0 1 3 32Q1 22 9 14Q13 9 15 0Z' fill='#e8622a'/><path d='M15 16Q23 28 21 35A6.500 6.500 0 0 1 9 35Q8 28 15 16Z' fill='#ffc24a'/></svg>", A.h * .15, .65, m); V.bouger(feu, "translate(" + (m.l / 2 - feu.l / 2) + "px," + -feu.h * .82 + "px)"); feu.firstChild.style.transformOrigin = "50% 100%"; V.anime(feu.firstChild, [{ transform: "scale(.94,1.06) skewX(-5deg)" }, { transform: "scale(1.06,.92) skewX(6deg)" }], 170, { iterations: Infinity, direction: "alternate" }); T.halo(feu, "255,150,60", 5); V.son("v-allumette"); }
    function souffle() { T.fondu(feu, 1, 0, 160); T.fumee(p, 10, 40, 4); }
    return vient.concat([T.va(p, [A.verse[0]], { pas: [14, 0], lent: 290, cadence: 260 }), T.vire(p, !!A.sens), T.poses(p, [[5, 260]]), T.dit(goutte, 1), T.va(p, A.verse.slice(1), { pas: [5], lent: 420, face: 1, glisse: 1 }), T.dit(function () { i = -1; }, 1), T.face(p), T.poses(p, [[4, 420]]), T.dit(craque, 1), T.poses(p, [[6, 520], [7, 1200], [8, 1300], [9, 260]]), T.dit(souffle, 1), T.poses(p, [[9, 420], [10, 1100]]), T.dit(function () { p.porte = null; m.style.display = "none"; }, 1), T.reste(p, [10, 8, 4, 8], 1300)]);
  });

  // ---- Le dictateur. Il grimpe et répète son discours devant une place vide ; ou il passe trois poules en revue.
  scene("dictateur", [10600, 12500], function (T, A, fixe) { var p; if (A.caisse) T.caisse(A); p = T.acteur("dictateur", A.h, A.dessus); T.mets(p, 11); if (!fixe) T.reste(p, [11, 12, 4, 12], 1500)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("dictateur", A.h, A.entre[0]), P = A.battant ? T.porte(A.battant) : null, chat = A.minou && T.remplace("chat", "chat-village", A.chat, A.minou[0]), defile = { pas: [5, 6], lent: 330, cadence: 380 }, q = [], i, c, sort = [];
    if (P) { p.d.style.opacity = 0; sort = [T.dit(P.ouvre, 420), T.dit(function () { p.d.style.opacity = 1; T.S.a(1500, P.ferme); }, 380)]; }
    // le chat du banc lui laisse la place, à contrecoeur
    if (chat) T.S.a(drole ? 5200 : 1100, function () { T.suite([T.poses(chat, [[9, 420], [8, 360]]), T.bond(chat, A.minou[1], A.saut, 420, [0, 0]), T.va(chat, A.minou.slice(2), { pas: [0, 1], lent: 330, cadence: 260 })]); });
    if (!drole) {
      // au téléphone, pas de banc : il pousse sa caisse devant lui
      if (A.caisse) { c = T.caisse(A, p); }
      return sort.concat([T.va(p, A.entre.slice(1), defile), T.dit(function () { if (c) c.pose(); }, 1), T.poses(p, [[16, 260]]), T.bond(p, A.dessus, A.dessus[1] - A.h * .32, 460, [6, 16]), T.dit(function () { }, 1), T.face(p), T.poses(p, [[4, 520]]), T.poses(p, [[7, 520], [9, 620], [8, 520], [10, 480], [7, 380], [8, 380], [9, 900]]), T.dit(function () { V.son("v-grillons"); }, 1), T.poses(p, [[11, 1500], [17, 500], [12, 900]]), T.reste(p, [11, 12, 4, 12], 1500)]);
    }
    for (i = 0; i < 3; i++) { q[i] = T.acteur("poule-calme", A.poule, [A.file[0] + (A.file[0] > 50 ? 1 : -1) * i * A.ecart, A.file[1]]); }
    function range(i) { return [T.va(q[i], [[A.rang[i][0], A.rang[i][1] + (i === A.tordue ? -2.2 : 0)]], { pas: [0, 7], lent: 190, cadence: 200 }), T.poses(q[i], [[1, 160, 1], [i === A.tordue ? 9 : 5, 200]])]; }
    function droit() { T.S.a(120, function () { var h = q[A.tordue]; T.mets(h, 5); V.duree(h.d, 260); V.poser(h, A.rang[A.tordue][0], A.rang[A.tordue][1]); T.souple(h, 2); }); }
    function salut(k) { return T.dit(function () { q.forEach(function (h, n) { if (n !== A.tordue || k === 6) { T.mets(h, k); T.souple(h); } }); }, 1); }
    return [T.ensemble([T.son("v-poule"), T.attend(A.attend[0])].concat(range(0)), [T.attend(A.attend[0])].concat(range(1)), [T.attend(A.attend[0])].concat(range(2)), [T.attend(A.attend[1])].concat(sort, [T.va(p, A.entre.slice(1, 2).concat([A.revue[0]]), defile)])), salut(6), T.vire(p, A.revue[1][0] > A.revue[0][0]), T.poses(p, [[13, 620]]), T.va(p, [A.revue[1]], { pas: [13, 14], lent: 520, cadence: 420, glisse: 1 }), T.poses(p, [[14, 520], [16, 420]]), T.va(p, [A.revue[2]], { pas: [13, 14], lent: 520, cadence: 420, glisse: 1 }), T.poses(p, [[17, 700], [14, 420]]), T.dit(droit, 1), T.poses(p, [[15, 560], [16, 520]]), T.face(p), T.poses(p, [[4, 420], [18, 420]]), salut(6), T.poses(p, [[18, 800]]), T.reste(p, [11, 4, 12, 4], 1500)];
  });

  // ---- Le corbeau. Il passe devant la lune et lâche une plume ; ou une fenêtre s'allume et il fait la girouette sur son toit.
  var PLUME = "<svg viewBox='0 0 90 30' width='100%' height='100%'><path d='M2 17Q22 0 58 4Q80 7 88 15Q72 27 44 27Q18 27 2 17Z' fill='#17142a'/><path d='M0 18Q40 13 86 15' stroke='#4a4470' stroke-width='2' fill='none'/><path d='M30 25L36 16M46 27L52 16M62 25L66 16' stroke='#2c2748' stroke-width='1.500'/></svg>";
  scene("corbeau", [9300, 11400], function (T, A) { var f = T.objet(PLUME, A.h * .2, 3); f.style.zIndex = 2; T.poser(f, A.plume[0], A.plume[1], -12); }, function (T, A, drole, V) {
    var p = T.acteur("corbeau", A.h, A.vol[0]), vole = { pas: [5, 6, 7, 8, 9, 8, 7, 6], lent: drole ? 170 : 330, cadence: 62, glisse: 1, libre: 1 }, f; p.o.style.display = "none"; p.d.style.zIndex = 96;
    function lache() { var q = T.point(p, 6, 30), x = A.plume[0], y = A.plume[1], P = [], i, u; f = T.objet(PLUME, A.h * .2, 3); f.style.zIndex = 95; for (i = 0; i <= 24; i++) { u = i / 24; P.push(T.la(f, q[0] + (x - q[0]) * u + Math.sin(u * 15) * A.large * (1 - u * .35), q[1] + (y - q[1]) * u - Math.abs(Math.sin(u * 15)) * 1.4, Math.cos(u * 15) * 34 * (1 - u * .4) - 12 * u, .55 + .45 * u)); } V.anime(f, P, 4200, { easing: "linear" }); T.S.a(4200, function () { f.style.zIndex = 2; }); }
    if (!drole) return [T.va(p, A.vol.slice(0, A.lune + 1), vole), T.dit(lache, 1), T.son("v-croa"), T.poses(p, [[10, 160, 1]]), T.va(p, A.vol.slice(A.lune + 1), vole), T.dit(function () { p.d.style.opacity = 0; }, 1500)];
    // la girouette : il tourne d'un bloc autour de son socle, poussé par le vent
    function tourne() { T.bouger(p.s, "none"); V.anime(p.s, [{ transform: "scaleX(1)" }, { transform: "scaleX(.12)", offset: .14 }, { transform: "scaleX(-1)", offset: .28 }, { transform: "scaleX(-.86)", offset: .4 }, { transform: "scaleX(-1)", offset: .5 }, { transform: "scaleX(-.1)", offset: .62 }, { transform: "scaleX(1)", offset: .76 }, { transform: "scaleX(.8)", offset: .87 }, { transform: "scaleX(1)" }], 2700, { fill: "none" }); }
    var vitre = T.vitre(V.vitres.d), toit = [A.toit[0], A.toit[1], A.toit[2]];
    return [T.va(p, [A.arrive, toit], vole), T.dit(function () { p.d.style.zIndex = 96; }, 1), T.poses(p, [[11, 320], [2, 260]]), T.son("v-croa"), T.poses(p, [[12, 420], [13, 420], [14, 420]]), T.gros(A.gros, 700), T.attend(500), T.dit(function () { vitre.allume(); }, 260), T.poses(p, [[15, 520], [16, 520, 1]]), T.dit(tourne, 1), T.poses(p, [[16, 1000, 1], [17, 1000, 1], [16, 800, 1]]), T.dit(function () { vitre.eteint(); }, 420), T.poses(p, [[17, 300, 1], [18, 420], [19, 560]]), T.large(800), T.va(p, A.repart, vole), T.dit(function () { p.d.style.opacity = 0; }, 1)];
  });

  // ---- Le joueur de flûte. Il joue près du puits et les fenêtres se balancent ; ou c'est la corde du puits qui se dresse.
  scene("flute", [10600, 13500], function (T, A, fixe) { var p = T.acteur("flute", A.h, A.lieu); T.cote(p, !!A.cote); T.mets(p, 5); if (!fixe) T.reste(p, [5, 6, 7, 8], 620)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("flute", A.h, A.chemin[0]), marche = { pas: [16, 17], lent: 230, cadence: 260 }, F, on = 1, k = 0;
    function note() { if (!on) return; var q = T.point(p, A.bec[0], A.bec[1]), n = k++, s = p.droite ? 1 : -1, o = T.objet(n % 2 ? "<svg viewBox='0 0 24 34' width='100%' height='100%'><ellipse cx='8' cy='28' rx='7' ry='5' fill='#ffe9a8'/><path d='M14 28V3Q22 6 21 14' stroke='#ffe9a8' stroke-width='2.600' fill='none'/></svg>" : "<svg viewBox='0 0 24 34' width='100%' height='100%'><ellipse cx='5' cy='28' rx='5' ry='4' fill='#c9f2c4'/><ellipse cx='18' cy='25' rx='5' ry='4' fill='#c9f2c4'/><path d='M9 28V6L22 3V25' stroke='#c9f2c4' stroke-width='2.600' fill='none'/></svg>", A.h * .13, .7); o.style.zIndex = 97; V.anime(o, [T.la(o, q[0], q[1], -10, .3, 0), T.la(o, q[0] + s * A.large * 1.1, q[1] - A.h * .16, 12, 1, 1, { offset: .25 }), T.la(o, q[0] + s * A.large * (1.6 + n % 3 * .5), q[1] - A.h * .42, -12, 1, .9, { offset: .65 }), T.la(o, q[0] + s * A.large * (2.4 + n % 3 * .6), q[1] - A.h * .7, 10, .9, 0)], 1900, { easing: "linear" }); T.S.a(2100, function () { if (o.parentNode) o.parentNode.removeChild(o); }); T.S.a(430, note); }
    var vient = [T.va(p, A.chemin.slice(1).concat([A.lieu]), marche), T.vire(p, !!A.cote), T.poses(p, [[1, 80, 1], [2, 260]]), T.dit(function () { note(); V.son(drole ? "v-flute" : "v-flute2"); }, 1)], joue = [[5, 520], [6, 520], [7, 520], [8, 520]];
    if (!drole) return vient.concat([T.poses(p, joue.slice(0, 2)), T.dit(function () { F = T.fenetres([V.vitres.g, V.vitres.d, V.vitres.h || V.vitres.b]); F.danse(); }, 1), T.poses(p, joue.concat(joue)), T.dit(function () { F.calme(); }, 1), T.reste(p, [5, 6, 7, 8], 620)]);
    return vient.concat([T.poses(p, joue.slice(0, 2)), T.dit(function () { F = T.corde(A); F.monte(); }, 1), T.poses(p, [[9, 620], [10, 620], [11, 560], [12, 560], [13, 560], [11, 560], [12, 560], [13, 560]]), T.dit(function () { on = 0; }, 1), T.poses(p, [[14, 260]]), T.dit(function () { F.tombe(); }, 1), T.poses(p, [[14, 760], [15, 820], [18, 700]]), T.reste(p, [15, 4, 15, 18], 1400)]);
  });

  // ---- L'enfant sauvage. Il imite une ombre à la fenêtre ; ou il hurle à la lune, le hibou répond, et ils se disputent.
  scene("sauvage", [11600, 12700], function (T, A, fixe) { var p = T.acteur("sauvage", A.h, A.lieu); T.mets(p, 4); if (!fixe) T.reste(p, [4, 10, 4, 9], 1300)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("sauvage", A.h, A.cache[0], A.voile), rampe = { pas: [5, 6], lent: 250, cadence: 240, presse: 1 }, O, h;
    var vient = [T.poses(p, [[4, 420]]), T.va(p, A.cache.slice(1), { pas: [5, 6], lent: 250, cadence: 240, presse: 1, libre: 1 }), T.dit(function () { T.sortir(p); }, 1), T.poses(p, [[7, 380], [8, 380]])];
    if (!drole) {
      function imite(k, x, y) { return [T.dit(function () { O.penche(x, y); }, 620), T.poses(p, [[k, 720]])]; }
      return vient.concat([T.va(p, [A.pres], rampe), T.vire(p, !!A.versVitre), T.dit(function () { O = T.ombre(A.vitre); O.vient(); }, 1), T.poses(p, [[7, 620], [8, 520]]), T.face(p), T.gros(A.gros, 1200)], imite(9, -16, 0), imite(10, 16, 0), imite(11, 0, .22), imite(12, 0, -.1), [T.dit(function () { O.part(); }, 300), T.son("v-hibou"), T.poses(p, [[8, 620], [7, 420]]), T.large(1000), T.va(p, [A.lieu], rampe), T.face(p), T.reste(p, [4, 10, 4, 9], 1300)]);
    }
    // le hibou du puits : le nôtre prend sa place, exactement, le temps de la dispute
    h = T.remplace("hibou", "hibou-village", A.hibou[2], [A.hibou[0], A.hibou[1], 1]);
    function hou(q, x, y, n) { return T.dit(function () { var a = T.point(q, x, y), i, s = q.droite ? 1 : -1, o; if (q === h && n > 2) V.son("v-hibou"); if (q === h) s = A.lieu[0] < A.hibou[0] ? -1 : 1; for (i = 0; i < (n || 2); i++) { o = T.objet("<svg viewBox='0 0 20 40' width='100%' height='100%'><path d='M4 4Q18 20 4 36' stroke='#f3ecd8' stroke-width='3' fill='none' stroke-linecap='round'/></svg>", A.h * .24, .5); o.style.zIndex = 97; V.anime(o, [T.la(o, a[0], a[1], s < 0 ? 180 : 0, .3, 0), T.la(o, a[0] + s * A.large * .5, a[1] - .6, s < 0 ? 180 : 0, .8, .9, { offset: .3 }), T.la(o, a[0] + s * A.large * 1.3, a[1] - 1.6, s < 0 ? 180 : 0, 1.3, 0)], 620, { delay: i * 150 }); } }, 1); }
    return vient.concat([T.va(p, [A.lieu], rampe), T.vire(p, A.hibou[0] > A.lieu[0]), T.poses(p, [[13, 420]]), hou(p, 22, 14, 3), T.poses(p, [[14, 900], [13, 420], [4, 300]]), T.gros(A.duo, 900), T.poses(h, [[1, 380]]), hou(h, 40, 40), T.poses(h, [[2, 420], [1, 220]]), T.poses(p, [[15, 700]]), hou(p, 14, 44), T.poses(p, [[16, 380]]), hou(h, 40, 40), T.ensemble([T.poses(h, [[3, 200], [4, 200], [3, 200], [4, 220]])], [T.poses(p, [[15, 360]])]), hou(p, 14, 44, 3), T.poses(p, [[17, 300], [16, 260], [17, 380]]), hou(h, 40, 40, 3), T.poses(h, [[4, 180], [3, 180], [4, 180], [3, 200], [5, 420]]), T.poses(h, [[6, 160, 1], [7, 900, 1]]), T.face(p), T.poses(p, [[18, 620]]), T.large(900), T.reste(p, [18, 4, 19, 4], 1300)]);
  });

  // ---- Le chien-loup. Il hésite entre la maison et la forêt ; ou on lui lance un bâton, il reste digne... puis il court.
  scene("chien", [9900, 12000], function (T, A, fixe) { var p = T.acteur("chien-loup", A.h, A.lieu); T.mets(p, 4); if (!fixe) T.reste(p, [4, 9, 4, 10], 1500)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("chien-loup", A.h, A.entre[0]), marche = { pas: [5, 6], lent: 300, cadence: 300 }, b, vitre = T.vitre(V.vitres[A.vitre]), Y;
    var vient = [T.va(p, A.entre.slice(1), marche), T.face(p), T.poses(p, [[4, 500]])];
    if (!drole) return vient.concat([T.dit(function () { vitre.allume(); }, 1), T.vire(p, A.maison[0] > A.lieu[0]), T.poses(p, [[7, 900]]), T.va(p, [A.maison], { pas: [7, 5], lent: 420, cadence: 320 }), T.poses(p, [[9, 520]]), T.dit(function () { Y = T.yeux(A.yeux); V.son("v-loup"); }, 1), T.poses(p, [[4, 420], [8, 900]]), T.va(p, [A.foret], { pas: [5, 6], lent: 420, cadence: 320 }), T.poses(p, [[10, 620], [9, 520], [10, 420]]), T.va(p, [A.lieu], marche), T.face(p), T.poses(p, [[4, 420], [11, 700]]), T.reste(p, [4, 9, 4, 10], 1500)]);
    function lance() { var g = V.vitres[A.vitre], x = (g[0][0] + g[2][0]) / 2, y = (g[0][1] + g[2][1]) / 2, P = [], i, u, s = A.sommet, f; b = T.objet("baton", A.h * .1, 5.05); b.style.zIndex = 96; f = Math.sqrt(y - s) / (Math.sqrt(y - s) + Math.sqrt(A.baton[1] - s)); for (i = 0; i <= 20; i++) { u = i / 20; P.push(T.la(b, x + (A.baton[0] - x) * u, u < f ? s + (y - s) * Math.pow(1 - u / f, 2) : s + (A.baton[1] - s) * Math.pow((u - f) / (1 - f), 2), 900 * u * (A.baton[0] > x ? 1 : -1), .4 + .6 * u)); } V.anime(b, P, 1000, { easing: "linear" }); T.S.a(1000, function () { T.poussiere(A.baton[0], A.baton[1], p.px * .3, 5); b.style.zIndex = Math.round(A.baton[1]); }); }
    function prend() { p.i.appendChild(b); b.getAnimations && b.getAnimations().forEach(function (x) { x.cancel(); }); b.style.zIndex = 3; T.tient(p, b, { 15: [8, 40, 4], 16: [8, 40, 4], 17: [30, 46, 6], 18: [32, 46, -6], 4: [48, 44, 0], 19: [48, 46, 4], 1: [20, 38, 4], 2: [30, 40, 4], 3: [42, 42, 2], 0: [12, 38, 4], sinon: [30, 44, 4] }); }
    return vient.concat([T.poses(p, [[11, 420]]), T.dit(function () { vitre.allume(); }, 420), T.dit(lance, 1100), T.poses(p, [[11, 900]]), T.poses(p, [[12, 700], [11, 620], [12, 420], [13, 160], [14, 160], [13, 140], [14, 140], [13, 120], [14, 120], [13, 120], [14, 220]]), T.son("v-aboie"), T.va(p, [A.croque], { pas: [15, 16], lent: 110, cadence: 110, presse: 1 }), T.dit(prend, 1), T.poses(p, [[17, 420], [18, 420]]), T.va(p, [A.lieu], { pas: [17, 18], lent: 190, cadence: 190, presse: 1 }), T.poses(p, [[2, 60, 1], [3, 60, 1], [19, 620]]), T.reste(p, [19, 4, 17, 4], 1200)]);
  });

  // ================ LE JOUR ET LES VICTOIRES. Les durées sont aussi dans moteur.js (JOUES) : l'étape attend la fin de la scène.

  // ---- L'ours. Il flaire ses voisins, puis grogne ou se rendort, comme le dit la narratrice ; ou c'est lui qui promène son maître.
  function dodo(T, p, h) { function z() { var q = T.vif(p, 40, 30), L = T.L, H = T.H, o = T.objet("<svg viewBox='0 0 30 30' width='100%' height='100%'><path d='M6 5H24L6 25H24' fill='none' stroke='#fff' stroke-width='5' stroke-linejoin='round' stroke-linecap='round'/></svg>", h * .13, 1), x = q[0] / L * 100, y = q[1] / H * 100; o.style.zIndex = 97; T.anime(o, [T.la(o, x, y, -8, .4, 0), T.la(o, x + h * .1, y - h * .16, 8, .7, 1, { offset: .3 }), T.la(o, x + h * .24, y - h * .5, -8, 1.1, 0)], 1900, { easing: "linear" }); T.S.a(780, z); } z(); }
  scene("ours", [5600, 5900], function (T, A, fixe) {
    var G = T.foule(A.gens), m = T.acteur("montreur", A.h, A.maitre), p = T.acteur("ours", A.ours, A.centre), g = T.donnees.ours; G.pose(); T.mets(m, g ? 9 : 11); T.mets(p, g ? 9 : 11); if (!fixe) T.reste(p, g ? [9, 10] : [11, 12], g ? 420 : 1500)(function () {});
  }, function (T, A, drole, V) {
    var G = T.foule(A.gens), m = T.acteur("montreur", A.h, drole ? A.bord : A.entre[0]), p = T.acteur("ours", A.ours, drole ? A.entre[0] : A.bord), g = T.donnees.ours, chemin = A.entre.slice(1), pas = { pas: [5, 6], lent: 210, cadence: 260 }, vient;
    if (drole) T.laisse(p, [57, 43], m, [42, 43], .8); else T.laisse(m, [54, 62], p, [57, 43], .8);   // au milieu du collier : elle ne dépasse jamais de l'autre côté du cou
    function flaire(n, d) { return [T.va(p, [A.flaire[n]], { pas: [5, 6], lent: 300, cadence: 260 }), T.vire(p, d), T.poses(p, [[7, 260], [8, 170], [7, 170], [8, 170], [7, 170], [8, 260]])]; }
    vient = T.ensemble([T.va(p, chemin.concat([A.flaire[0]]), drole ? { pas: [13, 5], lent: 200, cadence: 260 } : pas)], [T.attend(drole ? 260 : 1), T.va(m, chemin.concat([A.maitre]), drole ? { pas: [7], lent: 205, presse: 1 } : pas)], [T.attend(900), T.gros(A.gros, 1700)]);
    return [G.vient, vient, T.ensemble(flaire(0, false).concat(flaire(1, true)), drole ? [T.poses(m, [[14, 900], [13, 700], [8, 900]])] : [T.poses(m, [[1, 60, 1], [3, 900], [4, 900]])]), T.va(p, [A.centre], { pas: [5, 6], lent: 300, cadence: 260 }), T.face(p)].concat(g ? [
      T.dit(function () { V.son("v-ours"); V.secousse(T.S, .5, 520); T.mets(m, 9); T.souple(m, 2); }, 1), G.saute(14), T.poses(p, [[9, 300], [10, 260], [9, 260], [10, 260], [9, 700]]), T.large(1200), T.reste(p, [9, 10, 9, 4], 420)
    ] : [T.poses(p, [[4, 420], [11, 620]]), T.dit(function () { T.mets(p, 12); dodo(T, p, A.h); }, 1), T.poses(m, drole ? [[14, 620], [12, 700]] : [[10, 620], [11, 700]]), T.large(1200), T.reste(p, [11, 12], 1500)]);
  });

  // ---- Le chevalier. Son épée rouillée est plantée dans la terre ; le loup qui s'y frotte s'écroule, ou rouille jusqu'à devenir une statue qui grince.
  var LAME = { 5: [6, 62, -24], 6: [6, 64, -20], 0: [6, 62, -24], 1: [8, 62, -22], 7: [2, 22, -158], sinon: [6, 62, -20] };
  scene("chevalier", [10300, 13500], function (T, A, fixe) {
    var p = T.acteur("chevalier", A.h, A.entre[A.entre.length - 1]), k = T.taille(A.epee[1]), e = T.objet("epee-rouille", A.h * .7 * k, .327); T.cote(p, true); T.mets(p, 13); T.poser(e, A.epee[0], A.epee[1] - A.h * .7 * k * .4); if (!fixe) T.reste(p, [13, 4, 13, 14], 1400)(function () {});
  }, function (T, A, drole, V) {
    var p = T.acteur("chevalier", A.h, A.entre[0]), h = A.h * .7, e = T.objet("epee-rouille", h, .327, p.i), k = V.taille(A.epee[1]), sol, w = V.bete(T.S, null, A.loup, A.loups[0][1], { face: [], trois: [] }), r;
    T.tient(p, e, LAME); w.place(A.loups[0]); w.mine(0); w.sens(false);
    function plante() { e.style.display = "none"; p.porte = null; sol = T.objet("epee-rouille", h * k, .327); T.poser(sol, A.epee[0], A.epee[1] - h * k * .4, 3); sol.style.zIndex = Math.round(A.epee[1]); sol.style.transformOrigin = "50% 86%"; T.poussiere(A.epee[0], A.epee[1], p.px * k * .5, 7); terre(); }
    // un petit tas de terre cache la pointe
    function terre() { var o = T.objet("<svg viewBox='0 0 60 20' width='100%' height='100%'><path d='M2 17Q8 6 20 8Q28 1 38 7Q52 6 58 17Q30 21 2 17Z' fill='#8f6448'/><path d='M8 16Q20 10 30 12Q44 10 52 16Q30 19 8 16Z' fill='#765039'/></svg>", h * k * .17, 2.7); o.style.zIndex = Math.round(A.epee[1]) + 1; T.poser(o, A.epee[0], A.epee[1] + .1); }
    function vibre(f) { var P = [], i; for (i = 0; i < 9; i++) P.push(T.la(sol, A.epee[0], A.epee[1] - h * k * .4, 3 + (i % 2 ? 1 : -1) * f * (1 - i / 8))); V.anime(sol, P, 700, { fill: "none" }); }
    function va(l, lent, ms) { return function (fin) { w.aller(l, lent, fin, ms); }; }
    function touche() { V.son("v-fer"); vibre(9); V.secousse(T.S, .35, 260); w.mine(2); T.poussiere(A.touche[0], A.touche[1], p.px * k * .4, 5); }
    function recule() { w.i.className = "geste"; V.duree(w.d, 260); V.duree(w.o, 260); w.place(A.tombe); w.sauter(16); }
    function tombe() { w.corps([{ transform: "none" }, { transform: "rotate(-9deg)", offset: .16 }, { transform: "rotate(7deg)", offset: .32 }, { transform: "rotate(-6deg)", offset: .46 }, { transform: "rotate(12deg)", offset: .6 }, { transform: "translateY(-3%) rotate(84deg)", offset: .84 }, { transform: "translateY(-3%) rotate(78deg)", offset: .91 }, { transform: "translateY(-3%) rotate(82deg)" }], 1700, { fill: "both", easing: "ease-in-out" }); T.S.a(1430, function () { w.o.style.opacity = 0; T.poussiere(A.tombe[0] + A.loup * .2, A.tombe[1], p.px * k * .8, 10); V.secousse(T.S, .4, 300); }); }
    function rouille() { V.son("v-rouille"); r = V.bete(T.S, "meute-rouille", A.loup, A.tombe[1], { face: [], trois: [] }); r.place(A.tombe); r.sens(false); r.mine(0); r.o.style.display = "none"; [w, r].forEach(function (x) { x.q.d.style.webkitAnimation = x.q.d.style.animation = "none"; }); r.d.style.zIndex = Math.round(A.tombe[1]) + 1; V.anime(r.d, [{ opacity: 0 }, { opacity: .3, offset: .25 }, { opacity: .3, offset: .4 }, { opacity: .7, offset: .6 }, { opacity: .7, offset: .72 }, { opacity: 1 }], 2600); T.S.a(2620, function () { w.d.style.opacity = 0; }); }
    // il bouge encore, par à-coups, de moins en moins
    function coince(n) { return T.dit(function () { [w, r].forEach(function (x) { if (x) V.anime(x.s, [{ transform: "rotate(0)" }, { transform: "rotate(" + n + "deg)" }], 90, { easing: "linear" }); }); }, 330); }
    var vient = [T.ensemble([T.va(p, A.entre.slice(1), { pas: [5, 6], lent: 250, cadence: 300 })], [T.attend(900), T.gros(A.gros, 1700)]), T.poses(p, [[7, 520], [7, 260]]), T.dit(plante, 1), T.poses(p, [[8, 620], [3, 90, 1]]), T.vire(p, true), T.poses(p, [[13, 420]]),
      va(A.loups.slice(1).concat([A.prend]), 95), T.dit(function () { w.mine(1); w.gronder(420); }, 460), T.dit(function () { w.sauter(26); }, 1), va([A.touche], 60, 330), T.dit(touche, 260), T.dit(recule, 380)];
    if (!drole) return vient.concat([T.dit(tombe, 1900), T.poses(p, [[4, 420], [14, 900]]), T.large(1100), T.reste(p, [13, 4, 14, 4], 1500)]);
    return vient.concat([T.dit(function () { w.mine(0); w.gronder(420); }, 620), T.dit(rouille, 260), coince(-5), coince(3), coince(-2), T.attend(300), coince(2), T.attend(700), coince(0), T.dit(function () { V.anime(r.s, [{ transform: "rotate(0)" }, { transform: "rotate(-7deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(2deg)" }, { transform: "rotate(0)" }], 1100); }, 500), T.poses(p, [[9, 420], [10, 380], [11, 380], [10, 340], [12, 900]]), T.large(1100), T.reste(p, [12, 13, 12, 14], 1500)]);
  });

  // ---- Le juge. Trois coups de marteau et tout le monde revient voter ; ou le troisième est si fort que la tête du marteau s'envole.
  function marteau(T, p, px) {   // px : sa taille ; tout est en part de sa taille, depuis ses pieds
    var o = T.boite("objet", p.i), t, m, w = px * .3; o.style.width = w + "px"; o.style.height = px * .42 + "px"; o.style.left = p.F.x * p.l - px * .17 - w / 2 + "px"; o.style.top = p.F.y * p.c - px * .47 - px * .42 + "px"; o.style.transformOrigin = "50% 100%"; o.style.zIndex = 4;
    m = T.image("marteau-manche.png", o); m.style.width = px * .062 + "px"; m.style.height = "100%"; m.style.left = w / 2 - px * .031 + "px"; t = T.image("marteau-tete.png", o); t.style.width = w + "px"; t.style.height = w / 1.431 + "px"; t.style.top = -w * .3 + "px"; T.bouger(o, "rotate(-24deg)"); return { o: o, t: t, r: -24 };
  }
  scene("juge", [6500, 9200], function (T, A, fixe) {
    var G = T.foule(A.gens), p = T.acteur("juge", A.h, A.entre[A.entre.length - 1]), c = T.caisse2(p, A.h), m = marteau(T, p, p.px); G.pose(); c.pose(); T.bouger(m.o, "rotate(-80deg)"); T.mets(p, 4); if (!fixe) T.reste(p, [13, 4, 14, 4], 1500)(function () {});
  }, function (T, A, drole, V) {
    var G = T.foule(A.gens), p = T.acteur("juge", A.h, A.entre[0], A.voile), c = T.caisse2(p, A.h), m = marteau(T, p, p.px), D = A.battant && T.porte(A.battant), fin = A.entre[A.entre.length - 1], k = V.taille(fin[1]);
    function angle(r, ms, e) { V.anime(m.o, [{ transform: "rotate(" + m.r + "deg)" }, { transform: "rotate(" + r + "deg)" }], ms, { easing: e || "ease-in-out" }); m.r = r; }
    function tape(f) { return [T.dit(function () { T.mets(p, 8); T.souple(p); angle(-12, 260); }, 340), T.dit(function () { angle(-80, 90, "ease-in"); }, 80), T.dit(function () { T.mets(p, 9); T.souple(p, 1 + f * 2); if (f < 1) V.son("v-marteau"); V.secousse(T.S, .3 + f * .5, 260); T.poussiere(fin[0] - A.h * .57 * k * T.H / T.L, fin[1] - A.h * .4 * k, p.px * k * .3, 5); }, 1), G.saute(6 + f * 10), T.attend(330)]; }
    function vole() { var o = T.objet("marteau-tete", A.h * .21 * k, 1.431), x = fin[0] - A.h * .57 * k * T.H / T.L, y = fin[1] - A.h * .5 * k; m.t.style.opacity = 0; T.suite([T.jet(o, [x, y], [x + 4, -14], -15, 620, 900, 1, 1), T.attend(1250), T.jet(o, [A.retombe[0], -14], [A.retombe[0], A.retombe[1] - A.h * .06], -15, 520, 560, 1, 1), T.dit(function () { o.style.zIndex = Math.round(A.retombe[1]); V.secousse(T.S, .6, 340); T.poussiere(A.retombe[0], A.retombe[1], p.px * k * .7, 9); }, 1), G.saute(16)]); }
    if (D) { p.d.style.opacity = 0; D.ouvre(); T.S.a(350, function () { T.fondu(p.d, 0, 1, 350); }); T.S.a(1500, function () { D.ferme(); }); }
    var chemin = A.entre.slice(1), marche = { pas: [5, 6], lent: 230, cadence: 260, presse: 1 };
    var vient = [T.attend(D ? 400 : 1), T.ensemble([T.va(p, chemin.slice(0, 1), marche), T.dit(function () { T.sortir(p); }, 1), T.va(p, chemin.slice(1), marche), T.dit(c.pose, 1)], [T.attend(800), T.gros(A.gros, 1600)]), T.dit(function () { angle(-80, 300); T.mets(p, 7); T.souple(p); }, 620)];
    if (!drole) return vient.concat(tape(0), tape(.4), [T.attend(60), G.vient], tape(1), [T.poses(p, [[1, 60, 1], [3, 420], [13, 700]]), T.attend(500), T.large(1100), T.reste(p, [13, 4, 14, 4], 1500)]);
    return [G.vient].concat(vient, tape(0), tape(.4), [T.attend(200)], tape(1).slice(0, 2), [T.dit(vole, 1), T.dit(function () { T.mets(p, 9); V.secousse(T.S, .7, 300); }, 200), T.poses(p, [[10, 760], [11, 700], [10, 620]]), T.dit(function () { angle(-14, 300); }, 1), T.poses(p, [[12, 900]]), T.dit(function () { angle(-80, 300); }, 1), T.poses(p, [[13, 620], [14, 760]]), T.large(1100), T.reste(p, [13, 4, 14, 4], 1500)]);
  });

  // ---- L'idiot. Il fait sa révérence et on le laisse filer ; ou il prend le vote pour sa fête, et offre une fleur à chacun.
  scene("idiot", [7100, 8300], function (T, A, fixe) { var G = T.foule(A.gens), p = T.acteur("idiot", A.h, A.entre[A.entre.length - 1]); G.pose(); T.mets(p, 4); if (!fixe) T.reste(p, [13, 4, 14, 4], 1100)(function () {}); }, function (T, A, drole, V) {
    var G = T.foule(A.gens), p = T.acteur("idiot", A.h, A.entre[0], A.voile), gambade = { pas: [5, 6], lent: 180, cadence: 200 }, fin = A.entre[A.entre.length - 1], k = V.taille(fin[1]), n = 0;
    function offre(i) { var q = G[i], la = q.but[q.but.length - 1], d = la[0] > fin[0], x = la[0] + (d ? -1 : 1) * A.h * .38 * k * T.H / T.L, o; return [T.dit(function () { T.mets(p, d ? 12 : 11); T.souple(p); o = T.objet("fleur" + n++ % 3, A.h * .32 * k, .456); T.poser(o, fin[0] + (d ? 1 : -1) * A.h * .2 * T.H / T.L * k, fin[1] - A.h * .5 * k); o.style.zIndex = 97; }, 1), T.attend(260), function (suite) { T.jet(o, [fin[0] + (d ? 1 : -1) * A.h * .2 * T.H / T.L * k, fin[1] - A.h * .5 * k], [x, la[1] - A.h * .15 * k], fin[1] - A.h * k * 1.15, 420, d ? 370 : -370)(function () { o.style.zIndex = Math.round(la[1]) + 1; T.sursaut(q, 9); suite(); }); }, T.attend(320)]; }
    var vient = [G.vient, T.ensemble([T.son("v-grelots"), T.va(p, A.entre.slice(1, 2), { pas: [5, 6], lent: 180, cadence: 200, libre: 1 }), T.dit(function () { T.sortir(p); }, 1), T.va(p, A.entre.slice(2), gambade)], [T.attend(500), T.gros(A.gros, 1500)]), T.vire(p, false), T.face(p)];
    if (!drole) return vient.concat([T.poses(p, [[7, 560], [8, 620], [13, 420]]), T.poses(p, [[10, 820], [4, 200], [10, 620], [14, 520]]), G.tourne(1, true), G.tourne(2, true), T.ensemble([T.va(p, A.part, gambade), T.dit(function () { p.d.style.opacity = 0; }, 1)], [T.attend(500), T.large(1300)])]);
    return vient.concat([T.poses(p, [[7, 520], [8, 520]]), T.poses(p, [[9, 700]])], offre(0), offre(1), offre(2), [T.poses(p, [[13, 420], [10, 620], [14, 520]]), T.large(1100), T.reste(p, [13, 4, 14, 9], 900)]);
  });

  // ---- Le bouc émissaire. Il mâche, il n'a rien fait ; tous se tournent vers lui, puis il s'en va. Ou même le mouton s'y met.
  scene("bouc", [9400, 12600], function (T, A, fixe) { var G = T.foule(A.gens), p = T.acteur("bouc", A.h, A.entre[A.entre.length - 1]); G.pose(); G.forEach(function (q) { T.cote(q, q.pos[0] < p.pos[0]); }); T.mets(p, 8); if (!fixe) T.reste(p, [8, 9, 10, 4], 1200)(function () {}); }, function (T, A, drole, V) {
    var G = T.foule(A.gens), p = T.acteur("bouc", A.h, A.entre[0]), fin = A.entre[A.entre.length - 1], b = drole && T.acteur("mouton-village", A.mouton, A.brebis[0]);
    function vers(i) { return G.tourne(i, G[i].but[G[i].but.length - 1][0] < fin[0]); }
    var vient = [G.vient, T.ensemble([T.va(p, A.entre.slice(1), { pas: [0, 1], lent: 210, cadence: 300 }), T.vire(p, false), T.face(p)], [T.attend(700), T.gros(A.gros, 1600)], b ? [T.attend(200), T.va(b, A.brebis.slice(1), { pas: [0], lent: 200 })] : []), T.poses(p, [[5, 260], [6, 260], [5, 260], [6, 260]])];
    var tous = [vers(0), T.poses(p, [[6, 260], [5, 200]]), vers(3), T.poses(p, [[6, 220]]), vers(1), T.attend(160), vers(2), T.poses(p, [[5, 420]]), T.poses(p, [[7, 760]])];
    if (!drole) return vient.concat(tous, [T.son("v-bouc"), T.poses(p, [[8, 560], [9, 560], [10, 820]]), T.ensemble([T.va(p, A.part, { pas: [11, 12], lent: 270, cadence: 330 }), T.dit(function () { p.d.style.opacity = 0; }, 1)], [T.attend(700), T.large(1300)])]);
    return vient.concat(tous, [T.poses(p, [[8, 420]]), T.poses(b, [[1, 420], [2, 260]]), T.son("v-bouc"), T.poses(p, [[14, 760]]), T.poses(b, [[3, 260], [2, 380]]), T.dit(function () { T.sursaut(b, 8); }, 260), T.poses(p, [[7, 420], [13, 620], [10, 760]]), T.ensemble([T.va(p, A.part, { pas: [11, 12], lent: 260, cadence: 330 }), T.dit(function () { p.d.style.opacity = 0; }, 1)], [T.attend(700), T.large(1300)])]);
  });

  // ---- L'ange. Il monte dans un rayon de lumière ; ou il monte, redescend chercher son auréole, et remonte.
  var NIMBE = { 12: [45, 5, -8], 13: [44, 5, 8], 14: [17, 32, -34], sinon: [47, 4, 0] };
  scene("ange", [7700, 12100], function (T, A, fixe) { var f = A.entre[1], r = T.rayon(f[0], f[1], A.rayon); r.style.opacity = .8; }, function (T, A, drole, V) {
    var p = T.acteur("ange", A.h, A.entre[0]), o = T.objet("aureole", A.h * .16, 1.967, p.i), f = A.entre[1], r = T.rayon(f[0], f[1], A.rayon), k = V.taille(f[1]), sol; T.tient(p, o, NIMBE); T.halo(o, "255,240,170", 1.7);
    function vole(l, lent) { return T.va(p, l, { pas: [7, 8, 9, 8], lent: lent, cadence: 120, libre: 1, glisse: 1, face: 1 }); }
    function monte(lent) { return [T.dit(function () { V.anime(p.o, [{ opacity: 1 }, { opacity: 0 }], 700); }, 1), vole([[f[0], f[1] - A.h * .16, k], [f[0], A.ciel, k * .82]], lent)]; }
    var vient = [T.va(p, [f], { pas: [5, 4], lent: 300, cadence: 380, face: 1 }), T.poses(p, [[4, 260], [5, 620]]), T.dit(function () { T.fondu(r, 0, 1, 900); V.son("v-harpe"); }, 300), T.poses(p, [[6, 900]])];
    if (!drole) return vient.concat(monte(A.lent), [T.dit(function () { T.fondu(r, 1, 0, 1200); }, 900)]);
    function perd() { var q = T.point(p, NIMBE.sinon[0], NIMBE.sinon[1]); o.style.display = "none"; sol = T.objet("aureole", A.h * .16 * k, 1.967); T.halo(sol, "255,240,170", 1.7); T.suite([T.jet(sol, q, [A.perdue[0], A.perdue[1] - .5], q[1] - 2, 760, 380), T.dit(function () { sol.style.zIndex = Math.round(A.perdue[1]); }, 1), T.jet(sol, [A.perdue[0], A.perdue[1] - .5], [A.perdue[0], A.perdue[1] - .5], A.perdue[1] - A.h * .12, 260), T.dit(function () { sol.style.zIndex = Math.round(A.perdue[1]); }, 1)]); }
    var ici = [A.perdue[0] + A.h * .3 * k * T.H / T.L, f[1]];
    return vient.concat([T.dit(function () { T.S.a(300, perd); }, 1)], monte(A.lent * .62), [T.attend(520), T.dit(function () { V.anime(p.o, [{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], 1500); }, 1), T.va(p, [[ici[0], ici[1], k]], { pas: [12, 13], lent: A.lent * .55, cadence: 140, libre: 1, glisse: 1, face: 1 }), T.poses(p, [[1, 60, 1], [0, 160], [14, 520]]), T.dit(function () { sol.style.display = "none"; o.style.display = "block"; T.mets(p, 14); }, 260), T.poses(p, [[2, 60, 1], [4, 420], [5, 420]]), T.va(p, [f], { pas: [4], lent: 260, face: 1 })], monte(A.lent * .55), [T.dit(function () { T.fondu(r, 1, 0, 900); }, 600)]);
  });

  // ---- Le mercenaire. Il barre l'affiche de sa cible et part avec sa bourse ; ou il mord sa pièce pour vérifier, puis nous tend la facture.
  function papier(dedans, x) { return "<svg viewBox='0 0 80 100' width='100%' height='100%' style='overflow:visible'><path d='M3 4L77 2L78 97L4 98Z' fill='#f0dfb4'/><path d='M3 4L77 2L77 9L3 11Z' fill='#e0c88f'/><g fill='#3a2630' font-family='Georgia,serif' font-weight='700' text-anchor='middle'>" + dedans + "</g>" + (x ? "<g stroke='#c2283a' stroke-width='8' stroke-linecap='round'><path class='croix' d='M12 22L68 88'/><path class='croix' d='M68 22L12 88'/></g>" : "") + "</svg>"; }
  var VISE = "<text x='40' y='26' font-size='14'>CIBLE</text><circle cx='40' cy='48' r='12'/><path d='M34 58H46L56 88H24Z'/>", NOTE = "<text x='40' y='24' font-size='14'>FACTURE</text><text x='40' y='44' font-size='8.400'>1 contrat</text><text x='40' y='58' font-size='8.400'>1 déplacement</text><path d='M14 65H66V67H14Z'/><text x='40' y='83' font-size='14'>12 pièces</text>";
  scene("mercenaire", [7800, 10100], function (T, A, fixe) { var p = T.acteur("mercenaire", A.h, A.ici); T.mets(p, 4); if (!fixe) T.reste(p, [4, 14, 12, 4], 1300)(function () {}); }, function (T, A, drole, V) {
    var p = T.acteur("mercenaire", A.h, A.entre[0]), h = A.affiche[2], af = T.objet(papier(VISE, 1), h, .8), marche = { pas: [5, 6], lent: 280, cadence: 300 }, X = af.querySelectorAll(".croix"), k = V.taille(A.ici[1]), b = T.objet("bourse", A.h * .36 * k, .925), pc, F, i; b.style.opacity = 0;
    af.style.zIndex = 1; T.poser(af, A.affiche[0], A.affiche[1]); af.firstChild.style.transform = "skewY(" + A.affiche[3] + "deg)"; V.anime(af.firstChild, [{ transform: "skewY(" + A.affiche[3] + "deg) scaleY(0)" }, { transform: "skewY(" + A.affiche[3] + "deg) scaleY(1.06)", offset: .8 }, { transform: "skewY(" + A.affiche[3] + "deg)" }], 620); af.firstChild.style.transformOrigin = "50% 0"; for (i = 0; i < 2; i++) X[i].style.opacity = 0;
    function trait(n) { var l = X[n].getTotalLength(); X[n].style.strokeDasharray = l; X[n].style.opacity = 1; V.anime(X[n], [{ strokeDashoffset: l }, { strokeDashoffset: 0 }], 200, { easing: "ease-in" }); T.mets(p, n ? 8 : 7); T.souple(p); }
    var vient = [T.ensemble([T.va(p, A.entre.slice(1).concat([A.pres]), marche)], [T.attend(700), T.gros(A.gros, 1600)]), T.vire(p, false), T.poses(p, [[7, 860]]), T.dit(function () { trait(0); }, 300), T.dit(function () { trait(1); }, 520), T.poses(p, [[12, 420]]), T.ensemble([T.va(p, [A.ici], marche), T.vire(p, false), T.face(p)], [T.large(1000)])];
    if (!drole) {
      return vient.concat([T.jet(b, A.bourse, [A.ici[0] + A.h * .2 * k * T.H / T.L, A.ici[1] - A.h * .34 * k], 52, 760, 720, 1, 1), T.dit(function () { V.son("v-bourse"); b.style.opacity = 0; p.i.appendChild(b); if (b.getAnimations) b.getAnimations().forEach(function (x) { x.cancel(); }); b.style.zIndex = 4; b.style.opacity = 1; T.tient(p, b, { 5: [18, 66, -6, 1 / k], 6: [18, 68, 6, 1 / k], 0: [18, 66, 0, 1 / k], 1: [20, 66, 0, 1 / k], 2: [26, 67, 0, 1 / k], sinon: [36, 68, 0, 1 / k] }); T.mets(p, 4); T.souple(p, 2); }, 260), T.poses(p, [[12, 620], [4, 420]]), T.va(p, A.sort, marche), T.dit(function () { p.d.style.opacity = 0; }, 1)]);
    }
    b.style.display = "none"; pc = T.objet("piece", A.h * .15 * k, 1.017);
    return vient.concat([T.jet(pc, A.bourse, T.point({ F: p.F, l: p.l, c: p.c, pos: A.ici, droite: false }, 30, 54), 50, 700, 1080), T.dit(function () { V.son("v-piece"); p.i.appendChild(pc); if (pc.getAnimations) pc.getAnimations().forEach(function (x) { x.cancel(); }); pc.style.zIndex = 4; T.tient(p, pc, { 10: [30, 38, -12, 1 / k], 11: [38, 40, 8, 1 / k], 9: [22, 54, 0, 1 / k], 12: [24, 58, 0, 1 / k], sinon: [24, 58, 0, 1 / k] }); T.mets(p, 9); }, 1), T.gros(A.facture, 900), T.poses(p, [[9, 520], [10, 260], [11, 260]]), T.poses(p, [[10, 260], [11, 300], [12, 760]]), T.dit(function () {
      pc.style.opacity = 0; F = T.objet(papier(NOTE), A.h * .52, .8, p.i); F.style.zIndex = 5; T.tient(p, F, { sinon: [18, 66, -5] }); V.anime(F.firstChild, [{ transform: "translateY(40%) scale(.2)", opacity: 0 }, { transform: "translateY(-6%) scale(1.06)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], 360); }, 1), T.poses(p, [[13, 1300], [14, 900]]), T.large(1100), T.reste(p, [14, 13, 4, 14], 1300)]);
  });
})();
