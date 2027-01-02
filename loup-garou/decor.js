// Le village vivant du loup-garou, sur la TV et les téléphones : moulin, puits, villageois en pions, le jour sur la place, la nuit au loin, loups pendant l'attaque.
// Écrit pour de vieux navigateurs de TV. Seuls transform et opacity bougent. Rien ici ne dépend des rôles : le décor ne trahit personne.
// Les places sont en % de l'image du village (pas de l'écran), pour rester collées au dessin quel que soit l'écran.
(function () {
  "use strict";
  var ciel = document.getElementById("ciel") || document.getElementById("decor"); if (!ciel) return;
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches, toile, ombres, L = 0, H = 0, Z = 1, plan = "", faits = [], attentes = [];
  // Chaque image : largeur / hauteur, puis place du pied dans la largeur (table donnée par source/decor-loup/6-vie.py).
  var TAILLE = { fermier: [.625, .497], boulangere: [.606, .559], forgeron: [.571, .496], porteuse: [.843, .502], enfant: [.56, .496], poule: [.994, .47], mouton: [1.119, .519], loup: [.736, .441], hurle: [.707, .38], veilleur: [.762, .633], chat: [.798, .313], hibou: [.543, .494], chasseur: [.494, .491], "chasseur-face": [0.519, 0.505], "dos-fermier": [0.675, 0.535], "dos-boulangere": [0.558, 0.527], "dos-forgeron": [0.845, 0.662], "dos-porteuse": [0.831, 0.543], "dos-enfant": [0.558, 0.499], meute: [.863, .5], "meute-rouille": [.863, .5], "loup-noir": [.863, .5], "loup-colere": [.863, .5], "loup-grand": [.863, .5], "loup-devin": [.863, .5], "loup-hurleur": [.863, .5], "loup-blanc": [.863, .5], "voyante-visage": [.563, .498], "sorciere-visage": [.565, .496], sorciere: [.589, .499] };

  // h = hauteur en % de l'image pour quelqu'un tout devant. La taille se déduit de la hauteur des pieds (sol), comme une vraie perspective.
  // Marcheurs : un chemin [x, y]. "porte" en 3e : il entre et sort par la porte de ce rang. Fixes : x, y, un petit geste, et une taille imposée quand il n'est pas au sol.
  var PLANS = {
    tv: { image: [1600, 900], sol: [40.3, 97], moulin: [65.4, 37.8, 12.2], puits: [62.5, 62.6, 3, 11.4], soleil: 50.3, lueurs: [[80.6, 64.3, 9], [31.7, 65.6, 6]],
      portes: [[[28.9, 63.9], [30.8, 64.7], [30.4, 76.9], [28.4, 77.8]], [[77.4, 65.6], [80.3, 64.6], [80.1, 79.1], [77.8, 78.3]]],
      jour: {
        marche: [
          ["fermier", 16.4, 5200, [[29.6, 77.6, 0], [32.4, 78.6], [39.5, 78.4], [36, 83.5], [29, 90], [20, 99], [13, 118, -1]]],
          ["boulangere", 16, 4800, [[78.9, 79, 1], [77.6, 80.6], [76, 86], [66, 93.4], [51, 93], [42, 84], [40, 79.6], [38.5, 78], [32.4, 78.6], [29.6, 77.6, 0]]],
          ["enfant", 12.4, 2600, [[107, 99, -1], [77, 97], [64, 95.6], [50, 93], [45, 88], [53, 93.4], [70, 96.4], [107, 99.6, -1]]],
          ["poule", 5.6, 2300, [[104, 95.6, -1], [72, 92.6], [59, 94], [47, 90], [43.4, 85], [52, 90.6], [66, 93.6], [104, 97.6, -1]]]],
        fixe: [["porteuse", 15.6, 54.6, 78.6, "salue"], ["forgeron", 15.4, 88.2, 87.6, "tape"], ["poule", 5.4, 17.4, 92.4, "picore"], ["mouton", 6.4, 40.8, 70.2, "picore"], ["mouton", 6.4, 55.4, 69.6, "picore"]] },
      nuit: {
        marche: [
        ],
        fond: [
          ["nuit-fermier", 16.4, 6200, [[29, 73.6, -1], [36.6, 75.4], [50, 72.6], [56.6, 65], [59.2, 59], [63.2, 53.4], [63.6, 49.9, -1]]],
          ["nuit-boulangere", 16, 5600, [[63.6, 49.9, -1], [63.2, 53.4], [59.2, 59], [56.6, 65], [58, 70], [66, 72.4], [76.5, 73.4, -1]]],
          ["nuit-porteuse", 15.6, 6000, [[29, 73.6, -1], [36.6, 75.4], [44.5, 74.4], [54, 74.6], [66, 73.4], [76.5, 74, -1]]]],
        fixe: [["hibou", 3.4, 64.4, 55.9, "guette", 1], ["chat", 4.6, 15.4, 82.2, "guette", 1]] },
      sang: {
        marche: [],
        fixe: [] } },
    tel: { image: [832, 1766], sol: [45, 97], moulin: [61.6, 40.9, 16.4], puits: [48.6, 79.6, 5, 4.7], soleil: 51, lueurs: [[18.4, 67.6, 17], [85.7, 69.2, 17]], portes: [],
      jour: {
        marche: [
          ["fermier", 10.6, 5200, [[54.7, 47.5, -1], [56.4, 49], [49, 52], [57.2, 54.7], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 72.6], [40, 75], [31, 78], [26, 84], [14, 90.4], [-14, 91.4, -1]]],
          ["boulangere", 10.4, 4400, [[-14, 91.2, -1], [12, 90.4], [25, 85], [31, 78], [40, 75], [53.6, 72.6], [54.4, 68], [48, 64.4], [54.2, 60.8], [48.8, 57.9], [57.2, 54.7], [49, 52], [56.4, 49], [54.7, 47.5, -1]]],
          ["enfant", 8, 2500, [[-12, 91, -1], [14, 90.6], [26, 84], [31, 77.6], [40, 74.8], [56, 73.8], [66, 74.8], [56, 73.8], [40, 74.8], [31, 78], [24, 86], [-12, 91.2, -1]]],
          ["poule", 3.8, 2300, [[108, 91, -1], [90, 90.8], [79, 91], [91, 90.4], [108, 91.2, -1]]]],
        fixe: [["porteuse", 10.2, 76, 84.8, "salue"], ["mouton", 4.6, 76, 70.6, "picore"], ["mouton", 4.6, 70.5, 65.4, "picore"], ["poule", 3.8, 90, 88.6, "picore"]] },
      nuit: {
        marche: [
],
        fond: [
          ["nuit-fermier", 10.6, 5600, [[54.7, 47.5, -1], [56.4, 49], [49, 52], [57.2, 54.7], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 71.6], [42, 74], [30, 77.4], [15, 78.6, -1]]],
          ["nuit-boulangere", 10.4, 5400, [[87, 77.4, -1], [73, 76], [62, 72], [54.4, 68], [48, 64.4], [54.2, 60.8], [48.8, 57.9], [57.2, 54.7], [49, 52], [56.4, 49], [54.7, 47.5, -1]]],
          ["nuit-porteuse", 10.2, 6000, [[15, 79, -1], [30, 77.4], [46, 73.6], [62, 74], [76, 77], [89, 78, -1]]]],
        fixe: [["hibou", 2.4, 51, 76.6, "guette", 1], ["chat", 2.8, 81.4, 83.3, "guette", 1]] },
      sang: {
        marche: [],
        fixe: [] } }
  };

  // La voyante : elle sort du moulin et descend le sentier. "k" : sa taille au début et à la fin du chemin ; "roule" : le trajet de sa boule jusqu'au puits, quand elle tombe ; "eau" : l'ouverture du puits (centre, rayons) ; "saut" : le haut du dernier bond ; "boule" : son diamètre en arrivant ; "nuit" : le rond de lumière.
  var COLLINE = {
    tv: { h: 19, k: [.12, .66], cote: 1, chemin: [[64, 49.7], [63.2, 53.4], [59.2, 59], [56.6, 65], [50.6, 70.4], [44.5, 73.4]], roule: [[47.5, 73.6], [49.6, 74.4], [52, 76.6], [55.4, 79.2], [58.8, 80.6]], eau: [66.3, 73.9, 5, 1.2], saut: 68.5, boule: 2.7, nuit: [51, 73, .36, .42] },
    tel: { h: 13.4, k: [.1, .68], cote: -1, chemin: [[62.5, 47.3], [57, 48.6], [50, 52], [57.2, 54.7], [50, 57.9], [61, 62.6]], roule: [[53, 62.8], [48.4, 64.8], [54.4, 68], [55, 72.6], [66, 76.6], [71, 81.4], [68, 85.6]], eau: [51.1, 83.9, 8.3, 1.25], saut: 81.6, boule: 6, nuit: [54, 71, .85, .32] }
  };

  // Le chasseur, qui joue quand il meurt, en plein jour. Au bout du "chemin" il s'affale contre le puits, face à nous. "foule" : les villageois encore en vie, en demi-cercle entre lui et l'écran, vus de dos : [x, y des pieds, hauteur], plus gros quand ils sont près de nous. Le canon passe sur les 4 premiers.
  // "vol" : d'où partent les oiseaux.
  var TIREUR = {
    tv: { h: 27, chemin: [[107, 93], [94, 91.5], [80, 90], [65, 88.5]], foule: [[50, 95, 22], [80, 95, 22], [41, 102, 28], [89, 102, 28], [58, 113, 27], [72, 113, 27], [48, 114, 32], [82, 114, 32], [33, 110, 34], [97, 110, 34]], vol: [[30, 42], [18, 30], [45, 50], [58, 44], [74, 34], [90, 26]], nuit: [64, 86, .55, .6] },
    tel: { h: 18, chemin: [[116, 93], [94, 92], [72, 91.5], [50, 91]], foule: [[24, 96.5, 14.5], [76, 96.5, 14.5], [11, 101, 18], [89, 101, 18], [40, 109, 18], [61, 109, 18], [24, 111, 23], [77, 111, 23], [4, 111, 25], [97, 111, 25]], vol: [[16, 40], [30, 44], [50, 46], [66, 44], [84, 38], [92, 34]], nuit: [50, 88, 1, .36] }
  };
  var GENS = [["dos-fermier", 1.02, 9], ["dos-boulangere", 1, 20], ["dos-porteuse", .98, 8], ["dos-forgeron", .97, 16], ["dos-enfant", .78, 22]];
  // Ses images (source/decor-loup/12-chasseur.py) : 25 directions de 5 degrés, puis 5 où tout retombe. Places en % du corps ; "bout" : la sortie du canon.
  var FACE = { tete: [11.5, 10.6, 104.5, 48.8], coiffe: [0.7, -0.9, 102.4, 28.4], fusil: [-57.7, 47.5, 216.3, 51.6], bout: [[-7, 15], [-4, 17], [-1, 19], [2, 21], [6, 22], [10, 24], [15, 25], [20, 27], [26, 28], [32, 29], [38, 29], [44, 30], [50, 30], [56, 30], [62, 29], [68, 29], [74, 28], [80, 27], [85, 25], [90, 24], [94, 22], [98, 21], [101, 19], [104, 17], [107, 15]] };
  // La meute. Toujours trois loups, quel que soit le nombre de joueurs loups. "yeux" : dans la forêt [x, y, largeur]. "foret" : le chemin par où ils repartent.
  // Chacun arrive en villageois, silhouette noire que rien ne distingue, le long de "avant" ; il se transforme au bout (à partir de "t" millisecondes), le premier hurle ("cri"), puis il court le long de "chemin", renifle au bout ("vers" : 1 vers la droite), va en "fin" et nous regarde. "h" est la hauteur du corps sans la tête : le loup entier fait 1,9 fois plus, à peine plus grand qu'un villageois.
  // Un loup est fait d'un corps, d'une planche de têtes et d'une de queues (source/decor-loup/15-meute.py), places en % du corps. Têtes : 0-12 de profil à face, 13-18 il hurle, 19-24 il renifle. "mue" : les quinze images de la transformation.
  var LOUP = { tete: [-41.2, -89.2, 173.6, 135.0], colere: [-42.6, -89.2, 175.0, 135.0], grand: [-46.6, -89.2, 179.1, 135.0], devin: [-42.2, -89.2, 174.7, 135.0], hurleur: [-41.2, -89.2, 173.0, 135.0], blanc: [-43.2, -89.2, 175.7, 139.4], queue: [34.5, -0.6, 114.9, 88.0], mue: [-58.8, -84.8, 208.1, 191.0] };
  var MEUTE = {
    tv: { h: 9.6, nuit: [50, 80, .62, .7], rate: { bord: [-6, 90], la: [19, 87], autres: [[39, 83], [55, 85]] }, foret: [[45, 76], [44.8, 71.4], [44.2, 68.6], [47.4, 65.4], [46.4, 63.7], [43.6, 61.8], [43.1, 60]], yeux: [[36.5, 58, 1.9], [40.2, 55.4, 1.5], [47.6, 59, 1.8], [52.2, 59.6, 1.4], [49.4, 54.6, 1.5], [70.6, 50, 1.5], [33.4, 51.6, 1.4], [43.1, 57.2, 1.3]],
      loups: [{ t: 60, cri: 1, vite: .55, avant: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [45, 77.5]], chemin: [[45, 76], [46.5, 81], [56, 83]], vers: 1, fin: [61, 87], retour: [[51, 80]] }, { t: 1300, avant: [[-6, 90], [5, 88], [14, 85]], chemin: [[23, 85], [32.4, 79.8]], vers: 0, fin: [44, 86], retour: [[43, 79]] }, { t: 2300, avant: [[106, 91], [98, 90], [90, 88]], chemin: [[84, 87], [75.6, 82]], vers: 1, fin: [78, 86], retour: [[56, 81]] }] },
    tel: { h: 6.3, nuit: [50, 84, 1.1, .36], rate: { bord: [-14, 90], la: [13, 87.5], autres: [[30, 85], [73, 87.5]] }, foret: [[54.4, 69.5], [48, 64.4], [54.2, 60.8], [50.5, 57.9], [57.2, 54.7], [49, 50.5]], yeux: [[33, 49, 5], [40.5, 46.4, 3.6], [69, 48.2, 4], [75.6, 52.4, 5], [37, 54, 5.4], [71.6, 58, 5.6], [64, 45.4, 3.2], [33.6, 60, 5.8]],
      loups: [{ t: 60, cri: 1, vite: .55, avant: [[40, 56.6], [46.5, 58], [54.2, 60.8], [48, 64.4], [52, 67.4]], chemin: [[53.6, 72.6], [31, 80]], vers: 1, fin: [49, 92], retour: [[33, 84], [35, 78.5]] }, { t: 1300, avant: [[-14, 92], [2, 90.5], [14, 88.5]], chemin: [[22, 87]], vers: 0, fin: [22, 89], retour: [[30, 79.5]] }, { t: 2300, avant: [[114, 91], [100, 90], [87, 87.5]], chemin: [[80, 86.5]], vers: 1, fin: [76, 89], retour: [[68, 78]] }] }
  };
  // Le puits est un obstacle : personne ne pose le pied dedans, ni derrière (il le cacherait). x, x, haut, bas, en % de l'image ; "contourner" ajoute les détours.
  var PUITS = { tv: [60.4, 73, 58, 84.8], tel: [37, 66, 76, 91] };
  // Le garde et Cupidon : une planche de 15 images chacun (source/decor-loup/16-nuit.py). r : largeur / hauteur d'une case ; x, y : la place du pied ; t : le haut de la tête ; mains : où pend la lanterne, en % de la case.
  var ACTEURS = {
    garde: { r: 0.653, x: 0.494, y: 0.983, t: 0.003, mains: [[27.2, 48.9], [19.1, 49.8], [12.7, 50.9], [8.6, 52.3], [7.2, 53.8], [8.6, 55.2], [13.0, 56.7], [20.1, 57.9], [29.7, 58.8], [40.8, 59.4], [52.7, 59.5], [64.3, 59.1], [74.6, 58.4], [14.1, 33.2], [21.2, 72.3]] },
    cupidon: { r: 0.791, x: 0.417, y: 0.954, t: 0.010, rangs: 6, planche: "cupidon-vivant" }
  };
  // Les autres rôles ont leurs scènes dans scenes.js, chargé avant ce fichier : il leur prête ses outils.
  var ROLES = window.VillageRoles || { planches: {}, scenes: {} }, autre; for (autre in ROLES.planches) ACTEURS[autre] = ROLES.planches[autre];
  function outils() { return { L: L, H: H, plan: plan, calme: calme, boite: boite, image: image, bouger: bouger, duree: duree, taille: taille, poser: poser, fond: fond, contourner: contourner, plateau: plateau, pion: pion, tailles: TAILLE, bete: bete, acteur: acteur, voir: voir, anime: anime, gerbe: gerbe, camera: camera, secousse: secousse, dessin: dessin, trace: trace, ouvertures: ouvertures, menage: menage, porteTel: PORTE_TEL, vitres: VITRES[plan], fixe: function (n) { return ombres.querySelector(".vie-nuit>.p-" + n); }, son: function (x) { if (toquerFort) toquerFort(x); } }; }
  // Sa ronde : il entre par "entre", s'arrête à "milieu", éclaire la porte ("porte", toujours la même, elle ne dit rien de son choix), puis prend son poste.
  var RONDE = {
    tv: { h: 18.5, nuit: [52, 84, .5, .55], entre: [105, 93], milieu: [72, 91], porte: [36.5, 82.5], poste: [52, 90] },
    tel: { h: 12.6, nuit: [42, 86, 1, .3], entre: [114, 93], milieu: [80, 90.5], porte: [24, 87], poste: [25, 90.8] }
  };
  // Cupidon : sous l'arbre ("chemin"), ou caché derrière le toit de droite ("a" : ses pieds, "k" : sa taille là-haut, "devant" : la ligne du toit, il n'est visible qu'au-dessus). Tombé derrière, il ressort par le coin de la maison ("mur" : la partie visible tant qu'il est derrière), en fait le tour ("tour") et vient vers nous ("sortie"). "tirs" : une vitre dans chaque maison, toujours les mêmes ; f : la vitre, cote : où il se tourne.
  var VITRES = { tv: { g: [[24.9, 48.7], [26.6, 49.8], [26.6, 55.5], [24.9, 54.5]], d: [[76.4, 50.8], [78.4, 49.5], [78.7, 54.9], [76.7, 55.9]], h: [[89.8, 40.6], [92, 39], [92.7, 48], [90.3, 49.2]] }, tel: { g: [[13.3, 48.4], [16.4, 49.9], [15, 53.5], [11.3, 52.4]], d: [[82, 54.2], [84.8, 53], [85.2, 56.8], [83, 58]], b: [[6.5, 63.2], [9.8, 63.9], [7.9, 70], [4, 70.2]] } };
  // Le loup noir (source/objets-3d/meute.py avec COULEUR=noir, puis 15-meute.py noir). Têtes : les 25 des loups, puis 25 il souffle, 26 joues gonflées, 27 et 28 il tousse, 29 les yeux ronds.
  // "chemin" : de la pénombre de la forêt, à gauche, jusqu'à la porte ("pause" : où il s'arrête pour nous regarder ; "lent", "vite" : à l'aller, au retour) ; "seuil" : le bas de la porte ; "vitre" et "oeil" : la fenêtre où les yeux rouges s'allument.
  var FUMEE = {
    tv: { h: 10.6, nuit: [31, 70, .32, .5], chemin: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [44.8, 71.4], [45.5, 76], [40, 79.5], [35, 82]], lent: 400, pause: 4, vite: 150, seuil: [29.6, 76.8], vitre: [[25, 49.3], [26.45, 50.1], [26.45, 55.2], [25, 54.4]], oeil: 1.8, penche: 11 },
    tel: { h: 7, nuit: [20, 76, .8, .3], chemin: [[40, 56.6], [46.5, 58], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 72.6], [36, 75.4], [33, 78.5], [31, 82], [28.4, 87.4]], lent: 250, pause: 4, vite: 100, seuil: [14.8, 84.2], vitre: VITRES.tel.b, oeil: 4.2, penche: 9 }
  };
  // La colère : "sol" : la capuche par terre (elle y est dès la scène de la meute), "ecart" : entre elle et les loups de chaque côté, en hauteurs de loup, "fond" : la place du troisième, derrière, "course" : son trajet quand il devient fou, jusqu'au puits, "retour" : par où il revient.
  // Le grand méchant loup : "chemin" : de la forêt à la porte ; "seuil" : là où il souffle ; "vitre", "oeil" : la fenêtre des yeux ronds ; "vole" : où son bonnet retombe ; "foret" : par où il repart.
  var GRAND = {
    tv: { h: 11.2, chemin: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [44.8, 71.4], [47, 77], [53, 84], [61, 88.4], [74.6, 88.4], [75.4, 82.8]], lent: 185, vite: 85, seuil: [78.8, 73.5], vitre: VITRES.tv.d, oeil: 1.7, vole: [55.5, 85], foret: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [46, 76]] },
    tel: { h: 7.4, chemin: FUMEE.tel.chemin, lent: 215, vite: 90, seuil: [15.6, 80], vitre: VITRES.tel.b, oeil: 4, vole: [33.6, 75.4], revient: 1, foret: FUMEE.tel.chemin.slice(0, 7) }
  };
  // Les trois derniers loups. Une seule petite aide pour les trois : bete().
  // Le loup devin : "chemin" : de la forêt à sa place, la boule flotte devant lui ; "gros" : où la caméra s'approche.
  var DEVIN = {
    tv: { h: 11.4, nuit: [46, 78, .5, .55], chemin: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [44.8, 71.4], [45.5, 76], [43, 82.5]], lent: 215, vite: 85, gros: [1.4, 40, 80] },
    tel: { h: 7.6, nuit: [34, 80, 1, .32], chemin: FUMEE.tel.chemin.slice(0, 9).concat([[28, 82.5], [22.5, 87]]), lent: 215, vite: 90, gros: [1.4, 20, 82] }
  };
  // Le hurleur : "vitre", "oeil" : la fenêtre sous laquelle il hurle, toujours la même ; "autres" : toutes celles du village, de la plus proche à la plus loin [vitre, largeur des yeux, nombre de paires] ; "gros" : où la caméra s'approche.
  var HURLE = {
    tv: { h: 11.2, chemin: [[43.1, 60], [43.6, 61.8], [46.4, 63.7], [47.4, 65.4], [44.2, 68.6], [44.8, 71.4], [45.5, 76], [40, 79.5], [34.5, 82]], lent: 215, vite: 85, vitre: VITRES.tv.g, oeil: 1.5, gros: [1.4, 27, 74],
      autres: [[[[29.3, 53], [31.2, 53.8], [31, 58.3], [29.9, 57.6]], 1.2], [[[24.7, 63.6], [26.6, 64.2], [26.5, 71], [24.6, 70.9]], 1.6], [[[7.3, 62.2], [10.2, 62.8], [9.9, 73], [7.1, 73.2]], 2.3], [[[74.8, 65.4], [75.7, 65.5], [75.9, 69.9], [74.8, 69.9]], .85], [VITRES.tv.d, 1.6], [[[82.1, 64.4], [83.4, 64.2], [83.9, 71.3], [82.4, 71.3]], 1.15], [[[88, 64.7], [92.6, 63.8], [93.1, 74.2], [88.5, 73.9]], 1.8, 2], [VITRES.tv.h, 2]] },
    tel: { h: 7.4, chemin: FUMEE.tel.chemin.slice(0, 6).concat([[60, 71.5], [70, 75.4], [77, 82.4]]), lent: 215, vite: 90, vitre: [[91.3, 64.4], [96.4, 63.5], [98.4, 69.9], [92.6, 70]], oeil: 4.4, gros: [1.4, 88, 74],
      autres: [[[[91.5, 76.7], [95.9, 77.3], [96.9, 81.3], [92.4, 80.5]], 3.6], [VITRES.tel.d, 2.1], [[[92.7, 49.4], [96.8, 47.7], [99.1, 52.3], [94.2, 53.9]], 4], [[[23.4, 53.2], [25.6, 54.1], [24.6, 57.3], [22.6, 56.8]], 1.9], [VITRES.tel.b, 3], [VITRES.tel.g, 3], [[[3.6, 74.1], [8.1, 73.5], [6.9, 78.3], [2.1, 79.3]], 3.8], [[[-2, 45.2], [1.9, 46.9], [.3, 50.1], [-2.6, 48.6]], 3]] }
  };
  // Le loup blanc : tout se passe à la lisière de la forêt, jamais sur la place. "bois" : d'où ils sortent ; "tour" : le trajet du loup qu'il suit ; "suit" : le sien, un pas derrière ; "yeux" : les deux regards dans la forêt [x, y, largeur] ; "fin" : où il revient, seul ; "vue" : le plan de la scène, "noir" : le gros plan dans la forêt [combien de fois, x, y].
  var TRAITRE = {
    tv: { h: 10.2, nuit: [40, 66, .3, .42], bois: [[43.1, 60], [43.3, 61.4], [42.8, 63]], tour: [[39.6, 66], [36.4, 68.6], [43, 70.4]], suit: [[42.4, 64], [39.7, 66.6], [38.9, 69.6]], retour: [[43.2, 65]], yeux: [[40, 56.4, 2.5], [44.2, 56.8, 2.5]], fin: [37.6, 70], lent: 175, vue: [1.6, 36, 62], noir: [2.2, 47.5, 62] },
    tel: { h: 6.8, nuit: [47, 65, 1, .26], bois: [[35.6, 57], [37, 59], [39, 61.4]], tour: [[45, 66], [56, 68.6], [46, 71]], suit: [[40, 63.6], [49.6, 67], [52.6, 70.4]], retour: [[41, 65]], yeux: [[33.6, 46.8, 6.6], [44.4, 46.6, 6.6]], fin: [50, 71], lent: 175, vue: [1.7, 45, 61], noir: [2, 39, 52] }
  };
  var COLERE = {
    tv: { sol: [51.5, 79.6], ecart: 1.15, fond: [51.7, 73.2], course: [[40, 74.5], [31, 81], [35, 88], [47, 90], [54, 88.4], [43, 86.8], [27, 86.8], [23, 84.6], [58.8, 84]], retour: [[58, 77.5], [56.5, 73.6]] },
    tel: { sol: [45, 73.4], ecart: 1.05, fond: [45.2, 68.8], course: [[57, 70], [80, 76.5], [90, 84], [82, 89], [74, 86], [92, 80.5], [94, 85], [68.6, 84.6]], retour: [[80, 77], [57, 69.8]] }
  };
  var AMOUR = {
    tv: { h: 16.5, pas: 190, nuit: [50, 66, .75, .75], chemin: [[29.5, 76], [32.6, 76.5], [35.8, 77], [36.4, 80.5], [33, 83.5], [29, 86.5]], tirs: [{ f: VITRES.tv.g, cote: -1 }, { f: VITRES.tv.d, cote: 1 }], retour: [[-8, 93]],
      toit: { a: [81.4, 40.8], k: .62, devant: [[55, 0], [55, 60], [73.5, 50], [77, 35.8], [85.4, 37.8], [87.4, 29], [89, 18.5], [95, 0]], tirs: [{ f: VITRES.tv.g, cote: -1 }, { f: VITRES.tv.h, cote: 1 }] }, mur: [[0, 0], [74.2, 0], [74.2, 79.5], [74.2, 100], [0, 100]], tour: [[78.5, 71], [74.6, 71.3], [73.1, 71.5], [73.7, 77], [75.3, 82.5], [77, 90]], sortie: [70, 150] },
    tel: { h: 11.5, pas: 330, nuit: [48, 70, 1.25, .55], chemin: [[13, 79], [22.5, 79.6], [31, 81], [31.5, 84.5], [28, 87.5], [24, 90]], tirs: [{ f: VITRES.tel.g, cote: -1 }, { f: VITRES.tel.d, cote: 1 }], retour: [[-16, 91.5]],
      toit: { a: [86, 36], k: .7, devant: [[30, 0], [30, 60], [78.8, 41], [80.6, 32.6], [91.4, 33.5], [100, 28.6], [110, 0]], tirs: [{ f: VITRES.tel.g, cote: -1 }, { f: VITRES.tel.b, cote: -1 }] }, mur: [[0, 0], [78, 0], [80.4, 70], [84.6, 84], [84.6, 100], [0, 100]], tour: [[91, 77.5], [82, 77.8], [77, 78], [74.5, 83], [76, 89.5]], sortie: [70, 128] }
  };
  // La porte ajoutée à la maison de gauche du téléphone.
  var PORTE_TEL = [[14, 73.1], [20.05, 72.25], [17.6, 83.7], [11.3, 85.7]];
  // Ceux qui sortent quand la narratrice les appelle, et la porte où ils vont toquer. "mur" : la partie visible tant qu'ils n'ont pas dépassé le coin de la maison ;
  // "porte" : ses quatre coins ; "cote" : le bord qui s'entrouvre (0 gauche, 1 droit) ; "fenetres" : celles de la même maison, d'où sortent les flashs (les "hautes" se brisent, la "basse" s'éteint). Tout le monde voit la même scène, chaque nuit, fioles pleines, qu'elles servent ou non : on ne sait jamais ce qui se passe derrière la porte.
  var APPELS = {
    tv: { sorciere: { h: 19, vite: 85, mur: "polygon(34.7% 0,100% 0,100% 100%,0 100%,0 90%,32% 77%,32.6% 64%,34.7% 63.5%)", porte: PLANS.tv.portes[0], cote: 1, hautes: [0, 1], basse: 2, fenetres: [VITRES.tv.g, [[29.3, 53], [31.2, 53.8], [31, 58.3], [29.9, 57.6]], [[24.7, 63.6], [26.6, 64.2], [26.5, 71], [24.6, 70.9]]], chemin: [[29.5, 76], [35.6, 77], [36.6, 79.8], [33.4, 81.6]] } },
    tel: { sorciere: { h: 13.4, vite: 95, mur: "polygon(25.2% 0,100% 0,100% 100%,0 100%,0 90%,21.9% 82.4%,25.2% 64%)", porte: PORTE_TEL, cote: 1, hautes: [1, 2], basse: 4, fenetres: [[[-1, 44], [1.9, 46.6], [.2, 50], [-1, 50]], [[13.3, 48.4], [16.4, 49.9], [15, 53.5], [11.3, 52.4]], [[23.4, 53.2], [25.6, 54.1], [24.6, 57.3], [22.6, 56.8]], [[6.5, 63.2], [9.8, 63.9], [7.9, 70], [4, 70.2]], [[3.6, 74], [8.1, 73.5], [6.9, 78.4], [2, 79.3]]], chemin: [[15, 79], [27.5, 80], [31, 83.4], [25.6, 87.2]] } }
  };
  var appele = null, sortie = null, magie = false, toquerFort = null, foule = [], touche = -1, petit = false;

  function boite(classe, parent) { var d = document.createElement("div"); d.className = classe; parent.appendChild(d); return d; }
  // dos-fermier-2 : le même pion que dos-fermier, avec une autre robe (source/decor-loup/14-villageois.py).
  function modele(nom) { return nom.replace(/^nuit-|-(rouge|\d)$/g, ""); }
  function image(nom, parent, classe) { var i = document.createElement("img"); i.alt = ""; i.src = "decor/vie/" + nom; if (classe) i.className = classe; parent.appendChild(i); return i; }
  function placer(d, x, y, l, h) { var s = d.style; s.left = x + "%"; s.top = y + "%"; if (l) s.width = l + "%"; if (h) s.height = h + "%"; }
  function bouger(d, t) { d.style.webkitTransform = t; d.style.transform = t; }
  function duree(d, ms) { d.style.webkitTransition = "-webkit-transform " + ms + "ms linear,opacity .35s"; d.style.transition = "transform " + ms + "ms linear,opacity .35s"; }
  function plustard(f, ms) { attentes.push(setTimeout(f, ms)); }
  function moment() { return ciel.id === "ciel" ? document.body.className || "nuit" : document.body.getAttribute("data-moment") || "nuit"; }

  // Un pion : le cadre porte la place et la taille, « sens » le retourne, l'image fait le geste. Dessous son ombre, dessus le voile du lointain.
  function pion(nom, h, parent, geste, nuit) {
    var T = TAILLE[modele(nom)], d = boite("pion p-" + nom, parent), o = image(nuit ? "ombre-nuit.svg" : "ombre.svg", d, "au-sol"), s = boite("sens", d), g = boite("geste " + geste, s), px = h * H / 100, l = px * T[0], large = nom === "poule" ? px * .42 : Math.min(l, px * .56);
    image(nom + ".png", g); var v = image((/^nuit-/.test(nom) ? "" : "voile-") + nom.replace(/-\d$|-rouille$/, "") + ".png", g, "voile");   // la nuit, pas de voile clair : il en ferait des fantômes
    d.style.height = px + "px"; d.style.width = l + "px"; d.style.marginLeft = -l * T[1] + "px"; d.style.marginTop = -px + "px"; d.style.webkitTransformOrigin = d.style.transformOrigin = s.style.webkitTransformOrigin = s.style.transformOrigin = g.style.webkitTransformOrigin = g.style.transformOrigin = T[1] * 100 + "% 100%";
    o.style.width = large + "px"; o.style.height = px * .5 + "px"; o.style.left = l * T[1] - large / 2 + "px"; o.style.top = px * .92 + "px"; return { d: d, s: s, i: g, o: o, v: v, geste: geste };
  }
  function taille(y) { var s = PLANS[plan].sol; return Math.max(.05, (y - s[0]) / (s[1] - s[0])); }
  // La taille suit la distance, le voile aussi, et l'ombre s'écarte de la lune ou du soleil.
  function poser(p, x, y, k) {
    k = k || taille(y); bouger(p.d, "translate3d(" + x * L / 100 + "px," + y * H / 100 + "px,0) scale(" + k + ")");
    bouger(p.o, "skewX(" + Math.max(-48, Math.min(48, (x - PLANS[plan].soleil) * 1.25)) + "deg)"); p.v.style.opacity = Math.max(0, Math.min(.62, (.86 - k) * .8));
  }
  // Il avance de case en case comme un pion qu'on déplace, s'arrête parfois, puis repart dans l'autre sens. Il n'apparaît jamais au milieu de l'image : il vient d'un bord, d'une porte, ou d'un endroit qui le cache (3e chiffre du chemin : -1).
  // Un seul passant dehors à la fois (« jeton ») : ils ne se croisent ni ne se chevauchent jamais. La nuit, dès que quelqu'un est appelé, il s'efface et repartira de sa cachette.
  function marcher(def, groupe, quand, rang, portes, jeton) {
    var p = pion(def[0], def[1], groupe, "", quand !== "jour"), chemin = def[3], i = 0, sens = 1, dedans = chemin[0][2] !== undefined;
    p.d.style.opacity = dedans ? 0 : 1; poser(p, chemin[0][0], chemin[0][1]);
    function ouvrir(n, oui) { if (portes[n]) portes[n].setAttribute("class", oui ? "porte ouverte" : "porte"); }
    function partir() {
      if (quand === "nuit" && !dedans && ombres.className) { p.d.style.opacity = 0; i = 0; sens = 1; dedans = true; jeton.pris = false; plustard(function () { duree(p.d, 1); poser(p, chemin[0][0], chemin[0][1]); }, 500); return plustard(partir, 3000); }
      if (moment() !== quand || dedans && jeton && (jeton.pris || ombres.className)) return plustard(partir, 1500 + Math.random() * 1500);
      var a = chemin[i], b = chemin[i + sens], dx, dy, t;
      if (!b) { sens = -sens; p.i.className = "geste repos"; if (a[2] !== undefined) { p.d.style.opacity = 0; dedans = true; if (jeton) jeton.pris = false; plustard(function () { ouvrir(a[2], false); }, 900); } return plustard(partir, 3500 + Math.random() * 5000); }
      if (dedans) { dedans = false; if (jeton) jeton.pris = true; ouvrir(a[2], true); plustard(function () { p.d.style.opacity = 1; }, 500); plustard(function () { ouvrir(a[2], false); }, 4200); return plustard(partir, 1500); }
      if (b[2] !== undefined) ouvrir(b[2], true);
      dx = (b[0] - a[0]) * L / 100; dy = (b[1] - a[1]) * H / 100; t = def[2] * (.2 + Math.sqrt(dx * dx + dy * dy) / (L * .16) * .75 / Math.max(.3, (taille(a[1]) + taille(b[1])) / 2));
      t = Math.min(t, def[2] * 2.4); duree(p.d, t); duree(p.o, t); p.v.style.webkitTransition = p.v.style.transition = "opacity " + t + "ms linear"; bouger(p.s, dx > 0 ? "scaleX(-1)" : "none"); p.i.className = "geste saute"; p.d.style.zIndex = Math.round(b[1]); poser(p, b[0], b[1]); i += sens;
      plustard(function () { if (chemin[i + sens] && Math.random() < .2) { p.i.className = "geste repos"; plustard(partir, 900 + Math.random() * 1800); } else partir(); }, t);
    }
    plustard(partir, 300 + rang * (quand === "sang" ? 500 : 1400));
  }
  // Les portes ouvertes : l'intérieur de la maison, dessiné par-dessus la porte fermée.
  function ouvertures(parent, liste) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), k, i, g, q, pts, fin, faites = []; s.setAttribute("viewBox", "0 0 " + L + " " + H); s.setAttribute("class", "portes"); s.style.width = L + "px"; s.style.height = H + "px";
    for (k = 0; k < liste.length; k++) {
      q = liste[k]; g = document.createElementNS(ns, "g"); g.setAttribute("class", "porte"); pts = []; for (i = 0; i < 4; i++) pts.push(q[i][0] * L / 100 + "," + q[i][1] * H / 100);
      fin = document.createElementNS(ns, "polygon"); fin.setAttribute("class", "dedans"); fin.setAttribute("points", pts.join(" ")); g.appendChild(fin);
      // le battant, rabattu vers l'intérieur du côté droit
      fin = document.createElementNS(ns, "polygon"); fin.setAttribute("class", "battant"); fin.setAttribute("points", [pts[1], pts[2], (q[2][0] * .72 + q[3][0] * .28) * L / 100 + "," + (q[2][1] - 1.1) * H / 100, (q[1][0] * .72 + q[0][0] * .28) * L / 100 + "," + (q[1][1] + 1.1) * H / 100].join(" ")); g.appendChild(fin);
      s.appendChild(g); faites.push(g);
    }
    parent.appendChild(s); return faites;
  }
  function fond(parent) { var f = boite("fond", parent), s = f.style, m = "url(decor/vie/masque-" + plan + ".png)"; s.width = L + "px"; s.height = H + "px"; s.webkitMaskImage = s.maskImage = m; s.webkitMaskSize = s.maskSize = "100% 100%"; return f; }
  function groupe(quand, def) {
    var g = boite("vie vie-" + quand, quand === "jour" ? toile : ombres), portes = ouvertures(g, PLANS[plan].portes), k, f, p; faits.push(g);
    for (k = 0; k < def.fixe.length; k++) {
      f = def.fixe[k]; p = pion(f[0], f[1], g, f[4], quand !== "jour"); p.d.style.zIndex = Math.round(f[3]); p.i.style.webkitAnimationDelay = p.i.style.animationDelay = -k * 1.7 + "s"; poser(p, f[2], f[3], f[5]);
      if (f[5]) { p.o.style.display = "none"; p.v.style.opacity = 0; }
      if (f[2] < 40 && f[0] === "chat" || f[0] === "porteuse") bouger(p.s, "scaleX(-1)");
    }
    if (calme) return g; var jeton = {}, loin = def.fond || []; for (k = 0; k < def.marche.length; k++) marcher(def.marche[k], g, quand, k, portes, jeton);
    // Ceux du fond passent derrière les maisons, l'arbre et le puits (masque fait par source/decor-loup/24-fond.py).
    if (loin.length) f = fond(g); for (k = 0; k < loin.length; k++) marcher(loin[k], f, quand, k + def.marche.length, portes, jeton);
    return g;
  }
  function volee(nom, classe, n, parent) { for (var k = 0, v; k < n; k++) { v = boite("vol " + classe + " v" + (k + 1), parent); image(nom, v, "bat"); } }

  // Pose le village pile sur l'image du fond, quelle que soit la fenêtre : même taille (« cover ») et même bord que dans style.css (en bas) et tv.css (au milieu). Appelé à chaque changement de taille : tout suit d'un bloc, sans rien refaire, et la scène en cours continue.
  // Rend 0 si la taille est la même, 1 si le village est étiré, 2 s'il faut tout refaire (téléphone tourné, premier appel).
  function caler() {
    var l = ciel.clientWidth, h = ciel.clientHeight, tele = ciel.id === "ciel", nom = tele || l >= h ? "tv" : "tel", P = PLANS[nom], k, d, r, z; if (!l || !h) return 0;
    r = Math.max(l / P.image[0], h / P.image[1]); if (nom !== plan) { plan = nom; L = P.image[0] * r; H = P.image[1] * r; k = 2; } z = P.image[0] * r / L; if (Math.abs(z - 1) < .001) z = 1; Z = z; // Z : les places lues à l'écran (getBoundingClientRect) se divisent par lui
    [toile, ombres].forEach(function (e) { d = e.style; d.width = L + "px"; d.height = H + "px"; d.webkitTransformOrigin = d.transformOrigin = "0 0"; d.webkitTransform = d.transform = z === 1 ? "none" : "scale(" + z + ")"; d.left = (l - L * z) / 2 + "px"; d.top = (h - H * z) / (tele ? 2 : 1) + "px"; });
    if (sortie && sortie.vue) camera(sortie, sortie.vue.k, sortie.vue.x, sortie.vue.y, 1);
    return k || (z === 1 ? 0 : 1);
  }
  function dresser() {
    var P, k = caler(), d, g; if (!k || k === 1 && (sortie || magie)) return; if (k === 1) { plan = ""; caler(); } P = PLANS[plan];
    while (attentes.length) clearTimeout(attentes.pop()); while (faits.length) { d = faits.pop(); if (d.parentNode) d.parentNode.removeChild(d); }
    d = boite("moulin", toile); faits.push(d); placer(d, P.moulin[0], P.moulin[1]); d.style.width = d.style.height = P.moulin[2] * L / 100 + "px"; d.style.marginLeft = d.style.marginTop = -P.moulin[2] * L / 200 + "px"; g = boite("ailes", d); image("ailes-nuit.svg", g, "a-nuit"); image("ailes-rouge.svg", g, "a-sang"); image("ailes-jour.svg", g, "a-jour");
    for (k = 0; k < P.lueurs.length; k++) { d = boite("lueur l" + (k + 1), toile); faits.push(d); placer(d, P.lueurs[k][0], P.lueurs[k][1]); d.style.width = d.style.height = P.lueurs[k][2] * L / 100 + "px"; d.style.marginLeft = d.style.marginTop = -P.lueurs[k][2] * L / 200 + "px"; }
    g = groupe("jour", P.jour); volee("oiseau.svg", "oiseau", 3, g);
    g = groupe("nuit", P.nuit); volee("chauve-souris.svg", "souris", 3, g);
    groupe("sang", P.sang);
    if (plan === "tel") porteTel(ombres);
    if (appele) { sortie = null; ombres.className = toile.className = ""; var qui = appele; appele = null; magie = false; appeler(qui, true); }
  }

  // ---- Les appels de la nuit
  function fiole(nom, parent) { var f = boite("fiole " + nom, parent); boite("eclat", f); image(nom + ".svg", f); return f; }
  function entre(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function trace(parent, classe, l) { var p = document.createElementNS("http://www.w3.org/2000/svg", "polygon"), s = [], i; for (i = 0; i < l.length; i++) s.push(l[i][0] * L / 100 + "," + l[i][1] * H / 100); p.setAttribute("class", classe); p.setAttribute("points", s.join(" ")); parent.appendChild(p); return p; }
  function dessin(parent, classe) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 " + L + " " + H); s.setAttribute("class", classe); s.style.width = L + "px"; s.style.height = H + "px"; parent.appendChild(s); return s; }
  // La maison du téléphone n'avait pas de porte : cadre, planches, poignée.
  function porteTel(parent) {
    var s = dessin(parent, "portes fixe"), q = PORTE_TEL, k, c = entre(entre(q[0], q[1], .82), entre(q[3], q[2], .82), .55), p;
    trace(s, "cadre", [[q[0][0] - .9, q[0][1] - .35], [q[1][0] + .8, q[1][1] - .55], [q[2][0] + .75, q[2][1] - .3], [q[3][0] - .95, q[3][1] + .45]]); trace(s, "bois", q);
    for (k = 1; k < 4; k++) trace(s, "fente", [entre(q[0], q[1], k / 4), entre(q[0], q[1], k / 4 + .03), entre(q[3], q[2], k / 4 + .03), entre(q[3], q[2], k / 4)]);
    for (k = .16; k < .9; k += .6) trace(s, "ferrure", [entre(q[0], q[3], k), entre(entre(q[0], q[3], k), entre(q[1], q[2], k), .6), entre(entre(q[0], q[3], k + .035), entre(q[1], q[2], k + .035), .6), entre(q[0], q[3], k + .035)]);
    p = document.createElementNS("http://www.w3.org/2000/svg", "circle"); p.setAttribute("class", "poignee"); p.setAttribute("cx", c[0] * L / 100); p.setAttribute("cy", c[1] * H / 100); p.setAttribute("r", L * .006); s.appendChild(p);
  }
  // Le début de la phrase qui l'appelle (la narratrice finit d'abord celle d'avant), à l'heure commune.
  function debutAppel(e) {
    var D = typeof NARRATION === "undefined" ? {} : NARRATION.durees, n = e.narr || [], k = n.length - 1, t = e.debut;
    for (; k >= 0; k--) { t -= ((D[n[k]] || 0) + .35) * 1000; if (n[k].replace(/\d$|^gagne_|_grogne$|_calme$/g, "") === e.nom) return t; } return e.debut;
  }
  // À rappeler souvent avec l'étape en cours : fait sortir et rentrer chacun à son heure.
  function suivre(e, t, bruit, joueurs) {
    ROLES.donnees = e && e.data || {};   // ce que la scène a le droit de savoir (l'ours grogne ou non : la narratrice le dit aussi)
    var tir = e && e.nom === "tir", nom = e && (tir ? "chasseur" : e.nom === "vision" && e.data ? e.data.de : e.nom), oui = SCENES[nom] || nom && plan && APPELS[plan][nom], d = oui ? debutAppel(e) : 0; toquerFort = bruit; petit = !!(e && e.data && e.data.colere); if (nom === "chasseur") peupler(joueurs || [], tir && e.data && e.data.morts || []);
    appeler(oui && (tir || t >= d || nom === "colere" && appele === "loups") ? nom : null, tir || e && e.nom === "vision" || t > d + (SCENES[nom] ? 1500 : 5000), nom === "voyante" ? tombe(e) : variante(e));
    if (tir && sortie && sortie.fusil && !sortie.tire && t >= d) { sortie.tire = true; tirer(sortie, rate(e), t > d + 1500); }
  }
  // Chaque joueur a son villageois, le même toute la partie (sa place dans la liste). "foule" : ceux qui sont encore en vie ; "touche" : celui que le chasseur vient d'emporter. Aucun nom n'est affiché.
  function peupler(joueurs, morts) {
    var ids = {}, l = [], i; for (i = 0; i < morts.length; i++) ids[morts[i].id] = 1; touche = -1;
    for (i = 0; i < joueurs.length; i++) { if (joueurs[i].vivant || ids[joueurs[i].id]) l.push(i); if (morts.length && joueurs[i].id === morts[0].id) touche = i; }
    if (!sortie) { foule = l.slice(0, 10); if (touche >= 0 && foule.indexOf(touche) < 0) foule[foule.length - 1] = touche; }
  }
  function habit(n) { var g = GENS[n % 5], c = Math.floor(n / 5) % 3; return [g[0] + (c ? "-" + c : ""), g[1], g[2]]; }
  // Une nuit sur deux, au hasard, la boule de la voyante tombe. Le hasard vient de l'heure de l'étape : tous les écrans voient la même chose.
  function tombe(e) { return API.boule ? API.boule === "tombe" : Math.floor(e.debut / 7) % 2 === 0; }
  // Une fois sur deux, le fusil du chasseur s'enraye d'abord. Même hasard partagé.
  function rate(e) { return API.tir ? API.tir === "rate" : Math.floor(e.debut / 7) % 2 === 0; }
  // L'heure où le choix (voyante) ou la carte de la victime (chasseur) peut apparaître : la scène passe d'abord.
  function pret(e) { return !e || calme ? 0 : ROLES.scenes[e.nom] ? debutAppel(e) + ROLES.scenes[e.nom].pret[variante(e) ? 1 : 0] : e.nom === "voyante" ? debutAppel(e) + (tombe(e) ? 7000 : 4700) : e.nom === "loups" ? debutAppel(e) + (variante(e) ? 10700 : 9300) : e.nom === "garde" ? debutAppel(e) + (variante(e) ? 9000 : 6200) : e.nom === "cupidon" ? debutAppel(e) + (variante(e) ? 13900 : 11200) : e.nom === "noir" ? debutAppel(e) + (variante(e) ? 17300 : 11800) : e.nom === "colere" ? debutAppel(e) + (variante(e) ? 15000 : 11500) : e.nom === "grand" ? debutAppel(e) + (variante(e) ? 18000 : 12000) : e.nom === "louvoyant" ? debutAppel(e) + (variante(e) ? 17000 : 11000) : e.nom === "hurleur" ? debutAppel(e) + (variante(e) ? 21000 : 13000) : e.nom === "blanc" ? debutAppel(e) + (variante(e) ? 28400 : 21400) : e.nom === "chasseur" ? debutAppel(e) + 6300 : e.nom === "tir" ? debutAppel(e) + (rate(e) ? 7400 : 5200) : 0; }
  // Le titre et la phrase du coup de feu attendent que le coup parte : de combien ils sont retardés, et s'ils doivent encore se taire.
  function retard(e) { return !e || calme ? 0 : e.nom === "ours" && ROLES.scenes.ours ? pret(e) - debutAppel(e) - 500 : e.nom !== "tir" ? 0 : rate(e) ? 3540 : 1300; }   // l'ours flaire d'abord ses voisins, la phrase vient avec sa réponse
  function silence(e, t) { var r = retard(e); return r > 0 && e.nom === "tir" && t < debutAppel(e) + r; }
  // La nuit se resserre autour de lui et les passants disparaissent. "vite" : il est déjà là, sans marcher.
  // Une fois sur deux aussi : le garde fait l'idiot avec sa lanterne, Cupidon tire depuis la branche.
  var SCENES = { voyante: 1, chasseur: 1, loups: 1, garde: 1, cupidon: 1, noir: 1, colere: 1, grand: 1, louvoyant: 1, hurleur: 1, blanc: 1 }; for (autre in ROLES.scenes) SCENES[autre] = 1;
  function variante(e) { return API.variante ? API.variante === "drole" : Math.floor(e.debut / 7) % 2 === 0; }
  function appeler(nom, vite, chute) {
    nom = plan && (SCENES[nom] || APPELS[plan][nom]) ? nom : null; if (nom === appele) return; appele = nom; if (magie) return;
    if (nom === "colere" && sortie && sortie.meute) return rager(vite, chute, sortie);   // la meute est déjà là : elle reste
    if (sortie) rentrer(); if (!nom) return; if (ROLES.scenes[nom]) return ROLES.scenes[nom].jouer(outils(), vite, chute); if (nom === "voyante") return colline(vite, chute); if (nom === "chasseur") return chasse(vite); if (nom === "loups") return meute(vite, chute); if (nom === "garde") return ronde(vite, chute); if (nom === "cupidon") return amour(vite, chute); if (nom === "noir") return fumer(vite, chute); if (nom === "colere") return rager(vite, chute); if (nom === "grand") return devorer(vite, chute); if (nom === "louvoyant") return flairer(vite, chute); if (nom === "hurleur") return hurlement(vite, chute); if (nom === "blanc") return trahir(vite, chute);
    var A = APPELS[plan][nom], C = A.chemin, fin = C[C.length - 1], g = boite("appel", ombres), sombre = boite("penombre", g), scene = boite("sc", g), s = dessin(scene, "portes seuil"), q = A.porte,
      a = A.cote ? .5 : 0, b = A.cote ? 1 : .5, fente = [entre(q[0], q[1], a), entre(q[0], q[1], b), entre(q[3], q[2], b), entre(q[3], q[2], a)], p = pion(nom + "-visage", A.h, scene, "repos", true), i = 0, S, c = [fin[0], fin[1] - 6];
    S = sortie = { g: g, scene: scene, p: p, A: A, x: fin[0], y: fin[1], lueur: trace(s, "entrouverte", fente), vert: trace(s, "entrouverte verte", fente), rouge: trace(s, "entrouverte rouge", fente), trou: entre(entre(fente[0], fente[1], .5), entre(fente[2], fente[3], .5), .55), main: entre(entre(q[0], q[1], A.cote), entre(q[3], q[2], A.cote), .45) };
    faits.push(g); g.style.width = L + "px"; g.style.height = H + "px"; sombre.style.background = "radial-gradient(" + L * (plan === "tv" ? .30 : .62) + "px " + H * (plan === "tv" ? .40 : .26) + "px at " + c[0] + "% " + c[1] + "%,rgba(9,7,32,0) 30%,rgba(9,7,32,.5) 70%,rgba(9,7,32,.74))";
    S.vie = fiole("fiole-vie", p.i); S.mort = fiole("fiole-mort", p.i); ombres.className = "secret"; p.d.style.zIndex = Math.round(fin[1]);
    function tourne() { bouger(p.s, A.cote ? "none" : "scaleX(-1)"); }
    function attendre() { plustard(function () { if (sortie !== S) return; if (!magie) toquer(S); attendre(); }, 9000); }
    if (calme || vite) { poser(p, fin[0], fin[1]); tourne(); g.className = "appel la"; if (!calme) attendre(); return; }
    if (A.mur) scene.style.webkitClipPath = scene.style.clipPath = A.mur;
    poser(p, C[0][0], C[0][1]);
    function pas() {
      if (sortie !== S) return; var a = C[i], b = C[i + 1], t; if (!b) { p.i.className = "geste repos"; tourne(); plustard(function () { if (sortie === S && !magie) { toquer(S); if (toquerFort) toquerFort("toc"); } }, 350); return attendre(); }
      t = 420 + Math.abs(b[0] - a[0]) * A.vite + Math.abs(b[1] - a[1]) * 80; if (i === C.length - 2) scene.style.webkitClipPath = scene.style.clipPath = "none";
      duree(p.d, t); duree(p.o, t); p.v.style.webkitTransition = p.v.style.transition = "opacity " + t + "ms linear"; bouger(p.s, b[0] > a[0] ? "scaleX(-1)" : "none"); p.i.className = "geste saute"; poser(p, b[0], b[1]); i++; plustard(pas, t);
    }
    plustard(function () { if (sortie === S) g.className = "appel la"; }, 60);
    plustard(function () { if (sortie !== S) return; pas(); }, 400);
  }
  // La boule de cristal : la brume tourne à l'intérieur, le reflet du verre reste en place.
  function cristal(d) { var r = boite("tourne", d); image("boule.svg", r); image("boule-reflet.svg", d); return r; }
  // Des grains qui partent d'un point et retombent : poussière, gouttes, étincelles. l : largeur du jet, h : sa hauteur, c : taille, tous en pixels.
  function gerbe(S, classe, n, x, y, l, h, c, ms) {
    for (var i = 0, e, u, v; i < n; i++) {
      e = boite(classe, S.scene); u = (i * 5 % n - (n - 1) / 2) / n * 2; v = .35 + .65 * Math.abs(Math.sin(i * 12.9 + 1)) * (1.15 - Math.abs(u) * .5); e.style.width = e.style.height = c * (.7 + i % 3 * .35) + "px"; e.style.left = x + "px"; e.style.top = y + "px";
      anime(e, [{ transform: "translate(-50%,-50%)", opacity: 1, easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: "translate(-50%,-50%) translate(" + u * l * .7 + "px," + -h * v + "px)", opacity: .9, offset: .45, easing: "ease-in" }, { transform: "translate(-50%,-50%) translate(" + u * l + "px," + (classe === "poussiere" ? -h * v * .8 : 0) + "px) scale(" + (classe === "poussiere" ? 2 : .5) + ")", opacity: 0 }], ms + i % 3 * 90); menage(e, ms + 400);
    }
  }
  // La voyante sort du moulin et descend jusqu'à nous, sa boule flotte à côté d'elle. Parfois la boule s'éteint d'un coup, tombe, roule jusqu'au village, saute dans le puits, et un flash violet en sort.
  function colline(vite, chute) {
    var A = COLLINE[plan], C = A.chemin, fin = C[C.length - 1], N = A.nuit, g = boite("appel", ombres), sombre = boite("penombre", g), scene = boite("sc", g), p = pion("voyante-visage", A.h, scene, "repos", true), b = boite("boule", p.i), i = 0, S = sortie = { g: g, scene: scene, p: p };
    faits.push(g); g.style.width = L + "px"; g.style.height = H + "px"; ombres.className = "secret"; p.d.style.zIndex = Math.round(fin[1]); p.v.style.display = "none"; boite("eclat", b); cristal(b);
    sombre.style.background = "radial-gradient(" + L * N[2] + "px " + H * N[3] + "px at " + N[0] + "% " + N[1] + "%,rgba(9,7,32,0) 40%,rgba(9,7,32,.45) 75%,rgba(9,7,32,.7))";
    function k(y) { return A.k[0] + (A.k[1] - A.k[0]) * (y - C[0][1]) / (fin[1] - C[0][1]); }
    function a(ms, fn) { plustard(function () { if (sortie === S) fn(); }, ms); }
    if (calme || vite) { poser(p, fin[0], fin[1], A.k[1]); bouger(p.s, A.cote > 0 ? "scaleX(-1)" : "none"); g.className = "appel la"; return; }
    poser(p, C[0][0], C[0][1], A.k[0]); a(60, function () { g.className = "appel la"; });
    function pas() {
      var u = C[i], v = C[i + 1], t; if (!v) { p.i.className = "geste repos"; bouger(p.s, A.cote > 0 ? "scaleX(-1)" : "none"); return; }
      t = 330 + Math.abs(v[0] - u[0]) * (plan === "tv" ? 55 : 30); duree(p.d, t); duree(p.o, t); bouger(p.s, v[0] > u[0] ? "scaleX(-1)" : "none"); p.i.className = "geste saute"; poser(p, v[0], v[1], k(v[1])); i++; a(t, pas);
    }
    a(350, pas); if (!g.animate) return;
    if (!chute) return a(3300, function () { 
      var haut = A.h * H / 100 * A.k[1], x = fin[0] * L / 100 + A.cote * haut * .43, y = fin[1] * H / 100 - haut * .55, m; anime(b.firstChild, [{ transform: "scale(1)" }, { transform: "scale(2.3)", offset: .4 }, { transform: "scale(1)" }], 1300, { fill: "none" });
      for (m = 0; m < 3; m++) { var w = boite("onde violette", scene); w.style.width = w.style.height = haut * 1.5 + "px"; w.style.left = x + "px"; w.style.top = y + "px"; anime(w, [{ transform: "translate(-50%,-50%) scale(.15)", opacity: .9 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], 1000, { delay: m * 240, easing: "ease-out" }); menage(w, 1800); }
      gerbe(S, "etincelle", 12, x, y, haut * .8, haut * .7, haut * .05, 1100);
    });
    a(3300, function () {
      var haut = A.h * H / 100 * A.k[1], gros = A.boule * L / 100, c0 = haut * .3 / gros, R = A.roule, l = [0], o = boite("goulot", scene), f = boite("boule libre", o), e = boite("eclat", f), r = cristal(f), P = [], Q = [], O = [], G = [], n, m, u, x, y, z, q, s, total = 0, E = A.eau, ex = E[0] * L / 100, ey = E[1] * H / 100, T = 2780;
      f.style.width = f.style.height = gros + "px"; o.style.zIndex = 95; b.style.opacity = 0; if (toquerFort) toquerFort("roule"); anime(e, [{ opacity: 1 }, { opacity: .1, offset: .05 }, { opacity: .1, offset: .13 }, { opacity: .75, offset: .3 }, { opacity: 1 }], T); // elle s'éteint d'un coup, puis se ranime en roulant
      for (n = 1; n < R.length; n++) { x = (R[n][0] - R[n - 1][0]) * L / 100; y = (R[n][1] - R[n - 1][1]) * H / 100; l.push(total += Math.sqrt(x * x + y * y)); }
      // x, y : le point où elle touche le sol ; h : sa hauteur au-dessus ; z : sa taille
      function image1(t, x, y, h, z, tour, op) { P.push({ transform: "translate(" + (x - gros / 2) + "px," + (y - h - gros * (1 + z) / 2) + "px) scale(" + z + ")", opacity: op === undefined ? 1 : op, offset: t / T }); O.push({ transform: "translate(" + (x - gros / 2) + "px," + (y - gros * .16) + "px) scale(" + z * (1 - Math.min(.5, h / haut)) + ")", opacity: t > 2020 ? 0 : .5, offset: t / T }); G.push({ transform: "translate(" + (x - gros * 2) + "px," + (y - gros * .6) + "px) scale(" + z + ")", opacity: t > 2400 ? 0 : t < 370 ? .15 : .7, offset: t / T }); Q.push({ transform: "rotate(" + tour + "deg)", offset: t / T }); }
      x = R[0][0] * L / 100; y = R[0][1] * H / 100; s = haut * .42; image1(0, x, y, s, c0, 0); image1(110, x, y, s, c0, 0); for (n = 1; n <= 4; n++) image1(110 + 65 * n, x, y, s * (1 - n * n / 16), c0, 0);
      for (n = 1; n <= 44; n++) {
        u = n / 44; q = total * Math.pow(u, 1.45); for (m = 1; m < l.length - 1 && l[m] < q; m++); z = (q - l[m - 1]) / (l[m] - l[m - 1]); x = (R[m - 1][0] + (R[m][0] - R[m - 1][0]) * z) * L / 100; y = (R[m - 1][1] + (R[m][1] - R[m - 1][1]) * z) * H / 100;
        z = c0 + (1 - c0) * q / total; image1(370 + 1650 * u, x, y, Math.abs(Math.sin(u * Math.PI * 6)) * haut * .26 * (1 - u * .75) + (n === 44 ? 0 : gros * .03), z, q / gros * 115);
      }
      for (n = 1; n <= 10; n++) { u = n / 10; image1(2020 + 480 * u, x + (ex - x) * u, y + (ey - y) * u, 4 * u * (1 - u) * Math.max(0, (y + ey) / 2 - A.saut * H / 100), 1 - .12 * u, total / gros * 115 + 200 * u * (ex > x ? 1 : -1)); }
      image1(2780, ex, ey + gros * 1.7, 0, .84, total / gros * 115 + 260);
      anime(f, P, T, { easing: "linear" }); anime(r, Q, T, { easing: "linear" });
      // au sol : son ombre et la flaque de lumière ; derrière elle : une traînée
      m = boite("flaque", scene); m.style.width = gros * 4 + "px"; m.style.height = gros * 1.2 + "px"; anime(m, G, T, { easing: "linear" }); menage(m, T); m = boite("ombre-boule", scene); m.style.width = gros + "px"; m.style.height = gros * .32 + "px"; anime(m, O, T, { easing: "linear" }); menage(m, T);
      for (n = 1; n <= 7; n++) { m = boite("trainee", o); m.style.width = m.style.height = gros + "px"; q = boite("fil", m); q.style.opacity = .5 - n * .06; bouger(q, "scale(" + (1 - n * .09) + ")"); o.insertBefore(m, f); anime(m, P, T, { easing: "linear", delay: n * 26 }); }
      // la poussière à chaque rebond, puis les gouttes et les ronds dans le puits
      for (n = 0; n < 6; n++) (function (t) { a(t, function () { var i = 0; while (i < O.length - 1 && O[i].offset * T < t) i++; var z = /translate\(([-\d.e]+)px,([-\d.e]+)px/.exec(O[i].transform); gerbe(S, "poussiere", 6, +z[1] + gros / 2, +z[2] + gros * .16, gros * 1.3, gros * .5, gros * .28, 420); }); })(370 + 275 * n);
      a(2640, function () { gerbe(S, "goutte", 12, ex, ey, E[2] * L / 100 * 1.3, E[2] * L / 100 * 1.1, gros * .2, 520); for (var i = 0; i < 2; i++) { var w = boite("onde eau", scene); w.style.width = E[2] * L / 50 + "px"; w.style.height = E[3] * H / 50 + "px"; w.style.left = E[0] + "%"; w.style.top = E[1] + "%"; anime(w, [{ transform: "translate(-50%,-50%) scale(.1)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(.95)", opacity: 0 }], 520, { delay: i * 130, easing: "ease-out" }); menage(w, 900); } });
      // au-dessus du puits, seul ce qui dépasse du bord avant reste visible
      a(2480, function () { var s = "0 0,100% 0,100% " + E[1] + "%", w; for (w = 0; w <= 12; w++) s += "," + (E[0] + E[2] * Math.cos(w * Math.PI / 12)) + "% " + (E[1] + E[3] * Math.sin(w * Math.PI / 12)) + "%"; s = "polygon(" + s + ",0 " + E[1] + "%)"; o.style.webkitClipPath = o.style.clipPath = s; });
      menage(o, T);
      // elle sursaute, puis se penche pour la voir filer
      anime(p.i, [{ transform: "none" }, { transform: "none", offset: .13 }, { transform: "translateY(-16%) rotate(5deg)", offset: .24 }, { transform: "none", offset: .34 }, { transform: "rotate(-13deg)", offset: .5 }, { transform: "rotate(-9deg)", offset: .85 }, { transform: "none" }], 2900, { fill: "none" });
      a(3080, function () { jaillir(S, A); });
    });
  }
  // Le flash violet qui sort du puits : le trou s'allume, des rayons montent, la nuit entière devient violette un instant, puis il reste une lueur.
  function jaillir(S, A) {
    var E = A.eau, x = E[0] * L / 100, y = E[1] * H / 100, w = E[2] * L / 100, s = dessin(S.scene, "portes jet"), k, o, h, n = document.createElementNS("http://www.w3.org/2000/svg", "ellipse"), P = [{ opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: .85, offset: .3 }, { opacity: 0 }], v = boite("voile-violet", S.scene);
    s.style.zIndex = 93; s.insertAdjacentHTML("afterbegin", "<defs><linearGradient id=\"jet\" x1=\"0\" x2=\"0\" y1=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#f0c8ff\" stop-opacity=\".95\"/><stop offset=\".35\" stop-color=\"#b45cff\" stop-opacity=\".6\"/><stop offset=\"1\" stop-color=\"#8a3dff\" stop-opacity=\"0\"/></linearGradient></defs>");
    for (k = -2; k <= 2; k++) { h = E[2]; o = trace(s, "", [[E[0] + h * (k * .36 - .22), E[1]], [E[0] + h * (k * 1.5 - .75), E[1] - (plan === "tv" ? 46 : 30) + Math.abs(k) * 5], [E[0] + h * (k * 1.5 + .75), E[1] - (plan === "tv" ? 46 : 30) + Math.abs(k) * 5], [E[0] + h * (k * .36 + .22), E[1]]]); o.setAttribute("fill", "url(#jet)"); }
    n.setAttribute("cx", x); n.setAttribute("cy", y); n.setAttribute("rx", w); n.setAttribute("ry", E[3] * H / 100); n.setAttribute("fill", "#f3d4ff"); s.appendChild(n);
    s.style.transformOrigin = x + "px " + y + "px"; anime(s, [{ opacity: 0, transform: "scale(.7,.1)" }, { opacity: 1, transform: "none", offset: .1 }, { opacity: .8, transform: "none", offset: .35 }, { opacity: 0, transform: "scale(1.06,1.05)" }], 1300, { easing: "ease-out" });
    v.style.zIndex = 91; anime(v, P, 1000);
    for (k = 0; k < 2; k++) { o = boite("halo-sol violet", S.scene); h = w * (k ? 3.4 : 9); o.style.zIndex = 92; o.style.width = o.style.height = h + "px"; o.style.left = x - h / 2 + "px"; o.style.top = y - h / 2 + "px"; anime(o, k ? [{ opacity: 0 }, { opacity: .8 }] : P, k ? 900 : 1200); }
    for (k = 0; k < 2; k++) { o = boite("onde violette", S.scene); o.style.width = w * 9 + "px"; o.style.height = w * 3 + "px"; o.style.left = x + "px"; o.style.top = y + "px"; anime(o, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], 900, { delay: k * 160, easing: "ease-out" }); menage(o, 1400); }
    gerbe(S, "etincelle", 16, x, y, w * 3.4, w * 5, w * .09, 1500);
    for (k = 0; k < 14; k++) { o = boite("etincelle", S.scene); h = w * (.07 + k % 3 * .04); o.style.zIndex = 94; o.style.width = o.style.height = h + "px"; o.style.left = x + "px"; o.style.top = y + "px"; n = (k * 5 % 14 - 6.5) / 6.5; anime(o, [{ transform: "none", opacity: 1, easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: "translate(" + n * w * 2 + "px," + -w * (2.6 + k * 7 % 5 * .8) + "px)", opacity: 1, offset: .5, easing: "ease-in" }, { transform: "translate(" + n * w * 2.7 + "px," + -w * (1 + k % 4 * .5) + "px) scale(.3)", opacity: 0 }], 1300 + k % 4 * 160); menage(o, 2000); }
  }
  // Un pion souple : son image est coupée en tranches accrochées l'une à l'autre, de bas en haut, qui penchent chacune un peu. J : [haut, bas, part de la pliure]. Le cou plie le plus.
  var SOUPLE = [[.87, 1, 0], [.72, .87, .14], [.58, .72, .2], [.47, .58, .4], [-.1, .47, .26]];
  function souple(p, nom, J) {
    var par = p.i, h = parseFloat(p.d.style.height), l = parseFloat(p.d.style.width), k, o, f, m; p.i.firstChild.style.display = p.v.style.display = "none"; p.plis = [];
    for (k = 0; k < J.length; k++) {
      o = boite("pli", par); o.style.webkitTransformOrigin = o.style.transformOrigin = TAILLE[modele(nom)][1] * 100 + "% " + J[k][1] * 100 + "%"; f = boite("tranche", o); m = J[k][0] - (k < J.length - 1 ? .02 : 0); f.style.top = m * h + "px"; f.style.height = (J[k][1] - m) * h + "px"; f.style.left = -l * .3 + "px"; f.style.width = l * 1.6 + "px";
      f = image(nom + ".png", f); f.style.width = l + "px"; f.style.height = h + "px"; f.style.left = l * .3 + "px"; f.style.top = -m * h + "px"; o.part = J[k][2]; p.plis.push(o); par = o;
    }
    return par;
  }
  function tourne(o, t, ms) { o.style.webkitTransition = "-webkit-transform " + ms + "ms cubic-bezier(.35,1.35,.5,1)"; o.style.transition = "transform " + ms + "ms cubic-bezier(.35,1.35,.5,1)"; bouger(o, t); }
  function plier(p, deg, ms) { for (var k = 1; k < p.plis.length; k++) tourne(p.plis[k], "rotate(" + deg * p.plis[k].part + "deg)", ms * (.8 + k * .1)); }
  // Une planche : une fenêtre sur une grande image de 5 colonnes ; montrer(P, k) affiche la case k.
  function planche(nom, parent, F, rangs) { var d = boite("planche", parent), i = image(nom, d); if (F) placer(d, F[0], F[1], F[2], F[3]); i.style.width = "500%"; i.style.height = rangs * 100 + "%"; return { d: d, i: i, rangs: rangs }; }
  function montrer(P, k) { bouger(P.i, "translate(" + -(k % 5) * 20 + "%," + -Math.floor(k / 5) * 100 / P.rangs + "%)"); }
  function regarder(S, k) { S.ou = k; montrer(S.canon, k); montrer(S.tete, k); if (k < 25) montrer(S.coiffe, k); }
  // Le canon, la tête et le chapeau tournent ensemble jusqu'à la case k.
  function orienter(S, k, ms) {
    var d = S.ou, n = Math.max(1, Math.round(ms / 33)), tour = S.tour = (S.tour || 0) + 1, i;
    function pas(i) { plustard(function () { if (sortie === S && S.tour === tour) { var u = i / n; regarder(S, Math.round(d + (k - d) * u * u * (3 - 2 * u))); } }, i * 33); }
    for (i = 1; i <= n; i++) pas(i);
  }
  // La case du canon pour viser celui dont les pieds sont là. La profondeur compte trois fois sa hauteur à l'écran.
  function vers(S, x, y) { return Math.max(0, Math.min(24, Math.round((Math.atan2((x - S.x) * L / 100, Math.max(30, (y - S.y) * H / 100 * 3)) * 57.3 + 60) / 5))); }
  function lever(S, deg, ms) { tourne(S.canon.d, "rotate(" + deg + "deg)", ms); }
  // ---- Le chasseur : il arrive en boitant, mordu, et laisse des gouttes de sang ; il s'affale contre le puits, face à nous, et tend son fusil. Le canon passe de l'un à l'autre : il ne dit jamais qui.
  function chasse(vite) {
    var A = TIREUR[plan], C = A.chemin, fin = C[C.length - 1], N = A.nuit, g = boite("appel", ombres), sombre = boite("crepuscule", g), scene = boite("sc", g), m, p, f, i = 0, k, q, v, G, S = sortie = { g: g, scene: scene, A: A, x: fin[0], y: fin[1], gens: [], fusil: true }, haut = A.h * H / 100 * taille(S.y);
    faits.push(g); g.style.width = L + "px"; g.style.height = H + "px"; ombres.className = "secret"; toile.className = "desert";
    for (k = 0; k < foule.length; k++) S.gens.push(villageois(k, foule[k])); function villageois(k, n) { v = A.foule[k]; G = habit(n); q = pion(G[0], v[2] * G[1], scene, "", false); q.d.style.zIndex = Math.round(v[1]); q.p = v; q.h = v[2] * G[1] * H / 100; q.amp = G[2]; q.n = n; poser(q, v[0], v[1], 1); souple(q, G[0], SOUPLE); if (v[0] < fin[0]) bouger(q.s, "scaleX(-1)"); return q; }
    m = pion("chasseur", A.h * 1.12, scene, "", false); m.d.style.zIndex = 93; f = souple(m, "chasseur", SOUPLE); image("chasseur-chapeau.png", f); f = boite("fusil", m.i); image("fusil.png", f); bouger(f, "rotate(74deg)");
    p = S.p = pion("chasseur-face", A.h, scene, "", false); p.v.style.display = "none"; p.d.style.zIndex = 93; p.d.style.visibility = "hidden"; poser(p, fin[0], fin[1]);
    S.cou = boite("pli cou", p.i); S.tete = planche("face-tete.png", S.cou, FACE.tete, 6); S.coiffe = planche("face-chapeau.png", S.cou, FACE.coiffe, 5); S.canon = planche("face-fusil.png", p.i, FACE.fusil, 6); S.canon.d.className += " canon"; regarder(S, 12);
    sombre.style.background = "radial-gradient(" + L * N[2] + "px " + H * N[3] + "px at " + N[0] + "% " + N[1] + "%,rgba(60,16,24,0) 30%,rgba(60,16,30,.14) 68%,rgba(36,10,34,.28))";
    function a(ms, fn) { plustard(function () { if (sortie === S && !S.tire) fn(); }, ms); }
    function tache(nom, x, y, w, ms, de) { var e = boite("tache", scene); e.style.width = w + "px"; e.style.height = w * (nom === "flaque" ? .325 : .333) + "px"; e.style.left = x + "px"; e.style.top = y + "px"; e.style.marginLeft = -w / 2 + "px"; e.style.marginTop = -w * .165 + "px"; image(nom + ".svg", e); if (ms && g.animate) anime(e, [{ transform: "scale(" + de + ")", opacity: 0 }, { transform: "scale(" + (de + .25) + ")", opacity: 1, offset: .08 }, { transform: "none", opacity: 1 }], ms, { easing: "ease-out" }); }
    // chacun remue, se penche, se redresse : personne n'est raide
    function remuer(q, k, n) { if (!q.vise) plier(q, Math.sin(k * 2.1 + n * 1.9) * q.amp, 620); q.vise = false; if (g.animate && n < 60) a(700 + (k * 170 + n * 230) % 520, function () { remuer(q, k, n + 1); }); }
    function viser() {
      for (k = 0; k < S.gens.length; k++) S.gens[k].i.className = "geste tremble"; if (!g.animate) return;
      var n = Math.min(4, foule.length), ordre = [[], [0], [0, 1], [0, 2, 1], [0, 2, 3, 1]][n], c;
      for (c = 0; c * n < 24 && n; c++) for (k = 0; k < n; k++) (function (q, ms) { a(ms, function () { orienter(S, vers(S, q.p[0], q.p[1]), 700); }); a(ms + 560, function () { q.vise = true; plier(q, q.amp * 1.7, 240); }); })(S.gens[ordre[k]], 450 + (c * n + k) * 1500 - (c + k ? 740 : 440)); // le canon arrive sur lui : il se cambre
    }
    function affale() { m.d.style.display = "none"; p.d.style.visibility = ""; }
    S.villageois = villageois; S.asseoir = function () { affale(); lever(S, 0, 0); if (!S.sang) tache("flaque", S.x * L / 100, S.y * H / 100, haut * 1.05); };
    if (g.animate && !calme) for (k = 0; k < foule.length; k++) remuer(S.gens[k], k, 0);
    if (calme || vite) { S.asseoir(); S.sang = true; p.i.className = "geste essouffle"; g.className = "appel la"; if (!calme) viser(); return; }
    poser(m, C[0][0], C[0][1]); a(60, function () { g.className = "appel la"; });
    // à chaque pas il penche, et une goutte tombe
    function boiter(n) {
      if (i > 90) return; plier(m, n % 2 ? 26 : -9, 640); a(760, function () { boiter(n + 1); });
      a(200, function () { var r = m.i.getBoundingClientRect(), z = g.getBoundingClientRect(); tache("gouttes", ((r.left + r.right) / 2 - z.left) / Z + haut * .1, S.y * H / 100 + (n % 2 ? .012 : -.004) * H, haut * (.3 + n % 3 * .09), 260, .3); });
    }
    function pas() {
      var u = C[i], v = C[i + 1], t; if (!v) return ecroule();
      t = (620 + Math.abs(v[0] - u[0]) * (plan === "tv" ? 20 : 9)) * 1.7; duree(m.d, t); duree(m.o, t); m.i.className = "geste boite-bas"; poser(m, v[0], v[1]); i++; a(t, pas);
    }
    // ses jambes lâchent : il part en arrière, le dos cogne la pierre, le dessous du pion bascule vers nous
    function ecroule() {
      i = 99; m.i.className = "geste"; plier(m, -30, 240); if (g.animate) anime(m.s, [{ transform: "none" }, { transform: "translateY(-5%) scale(1.05,.8)" }], 240, { easing: "ease-in" });
      a(230, function () {
        affale(); lever(S, -28, 0); bouger(S.cou, "translateY(-3%) rotate(-12deg)");
        if (g.animate) anime(p.s, [{ transform: "translateY(-12%) scale(.86,1.12)", easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "scale(1.14,.82)", offset: .36, easing: "ease-out" }, { transform: "translateY(-2%) scale(.96,1.05)", offset: .66 }, { transform: "none" }], 620, { fill: "none" });
        a(60, function () { tourne(S.cou, "translateY(3%) rotate(17deg)", 380); });
        a(210, function () { gerbe(S, "poussiere", 12, S.x * L / 100, S.y * H / 100, haut * .8, haut * .24, haut * .2, 600); gerbe(S, "sang", 9, S.x * L / 100, S.y * H / 100 - haut * .15, haut * .7, haut * .3, haut * .05, 520); S.sang = true; tache("flaque", S.x * L / 100, S.y * H / 100, haut * 1.05, 7000, .35); });
      });
      a(1000, function () { p.i.className = "geste essouffle"; tourne(S.cou, "none", 420); lever(S, 0, 420); if (toquerFort) toquerFort("recharge"); viser(); });
    }
    a(200, function () { boiter(0); pas(); });
  }
  // ---- La meute : une silhouette noire monte vers la forêt et se transforme en loup, il hurle ; deux autres se glissent dans l'ombre des maisons et se transforment aussi ; des yeux s'allument dans la forêt, tous reniflent les portes, puis se plantent face à nous. Rien ne dit combien ils sont, ni qui ils visent.
  function loup(h, parent, nom) {
    var n = nom || "meute", w = pion(n, h, parent, "", false); w.v.style.display = "none"; w.corps = w.i.querySelector("img"); w.aura = boite("aura", w.d); w.d.insertBefore(w.aura, w.d.firstChild); w.q = planche(n + "-queue.png", w.i, LOUP.queue, 1); w.i.insertBefore(w.q.d, w.i.firstChild); w.q.d.className += " queue"; w.t = planche(n + "-tete.png", w.i, nom === "loup-colere" ? LOUP.colere : nom === "loup-grand" ? LOUP.grand : LOUP[(nom || "").slice(5)] || LOUP.tete, nom ? { "loup-noir": 6, "loup-devin": 7, "loup-hurleur": 9, "loup-blanc": 8, "meute-rouille": 5 }[nom] || 9 : 5); w.t.d.className += " gueule"; if (!nom) { w.m = planche("meute-mue.png", w.i, LOUP.mue, 3); w.m.d.style.opacity = 0; } w.k = 0; w.tour = 0; montrer(w.q, 0); montrer(w.t, 0); return w;
  }
  // Il tourne la tête jusqu'à la case k, en passant par les cases du milieu. "corps" : tout le corps tourne, la queue suit.
  function tete(S, w, k, ms, corps) {
    var a = w.k, l = [], serie = function (x) { return x < 13 ? 0 : x < 19 ? 12 : 18; }, sa = serie(a), sb = serie(k), i, n, tour = ++w.tour; w.k = k;
    if (sa === sb) for (i = a; i !== k; i += k > a ? 1 : -1) l.push(i); else { for (i = a - sa; i > 0; i--) l.push(i + sa); l.push(0); for (i = 1; i < k - sb; i++) l.push(i + sb); } l.push(k); n = Math.max(1, Math.round(ms / 33));
    function pas(i) { plustard(function () { if (w.tour !== tour || !S.la()) return; var u = i / n, c = l[Math.round((l.length - 1) * u * u * (3 - 2 * u))]; montrer(w.t, c); if (corps) montrer(w.q, c < 13 ? Math.round(c / 3) : 0); }, i * 33); }
    for (i = 1; i <= n; i++) pas(i);
  }
  // v = 0 : la silhouette noire ; 1 : le loup en couleurs. La silhouette s'efface par-dessus.
  function habiller(w, v, ms) { [w.corps, w.q.d, w.t.d].forEach(function (e) { e.style.webkitTransition = e.style.transition = "none"; e.style.opacity = v; }); w.m.d.style.webkitTransition = w.m.d.style.transition = "opacity " + (ms || 0) + "ms"; w.m.d.style.opacity = w.aura.style.opacity = v ? 0 : 1; if (!v) montrer(w.m, 0); }
  // Le chemin de a à b sans traverser le puits, pour un pied de rayon r (en % de la hauteur) : la suite de points la plus courte par ses coins.
  function contourner(a, b, r) {
    var P = PUITS[plan], x = r * H / L, Z = [P[0] - x, P[1] + x, P[2], P[3] + r * .3], m = .05, C = [[Z[0] - m, Z[2] - m], [Z[1] + m, Z[2] - m], [Z[1] + m, Z[3] + m], [Z[0] - m, Z[3] + m]], mieux = null, prix = 1e9;
    function libre(p, q) { for (var i = 0, u, v, w; i <= 60; i++) { u = i / 60; v = p[0] + (q[0] - p[0]) * u; w = p[1] + (q[1] - p[1]) * u; if (v > Z[0] && v < Z[1] && w > Z[2] && w < Z[3]) return false; } return true; }
    function loin(p, q) { var u = (q[0] - p[0]) * L, v = (q[1] - p[1]) * H * 2; return Math.sqrt(u * u + v * v); }
    function suite(p, faits, cout) { if (cout >= prix) return; if (libre(p, b)) { cout += loin(p, b); if (cout < prix) { prix = cout; mieux = faits.concat([b]); } return; } if (faits.length < 3) C.forEach(function (c) { if (faits.indexOf(c) < 0 && loin(p, c) > 1 && libre(p, c)) suite(c, faits.concat([c]), cout + loin(p, c)); }); }
    suite(a, [], 0); return mieux || [b];
  }
  function meute(vite, drole) {
    var A = MEUTE[plan], N = A.nuit, g = boite("appel", ombres), sombre = boite("penombre", g), scene = boite("sc", g), S = sortie = { g: g, scene: scene, meute: true, gens: [], la: function () { return sortie === S; } }, k, w, bouge = !calme && !!g.animate;
    faits.push(g); g.style.width = L + "px"; g.style.height = H + "px"; ombres.className = "secret bois"; g.className = "appel la";
    sombre.style.background = "radial-gradient(" + L * N[2] + "px " + H * N[3] + "px at " + N[0] + "% " + N[1] + "%,rgba(20,2,8,0) 35%,rgba(20,2,8,.35) 72%,rgba(14,1,6,.62))";
    function a(ms, fn) { plustard(function () { if (sortie === S) fn(); }, ms); }
    function sens(w, droite) { w.droite = droite; bouger(w.s, droite ? "scaleX(-1)" : "none"); }
    for (k = 0; k < 3; k++) { w = loup(A.h, scene); w.A = A.loups[k]; w.n = k; w.pos = w.A.avant[0]; poser(w, w.pos[0], w.pos[1]); sens(w, w.A.fin[0] < 45); S.gens.push(w); }
    // il court d'un point à l'autre, penché en avant ; chaque foulée est un bond
    function courir(w, l, fin) {
      if (!l.length) { w.i.className = "geste"; return fin && fin(); }
      l = contourner(w.pos, l[0], A.h * .25).concat(l.slice(1)); var p = l[0], dx = (p[0] - w.pos[0]) * L / 100, dy = (p[1] - w.pos[1]) * H / 100, t = 130 + Math.sqrt(dx * dx + dy * dy * 4) / (A.h * H / 100) / Math.max(.3, (taille(w.pos[1]) + taille(p[1])) / 2) * (S.part ? 70 : w.homme ? 190 * (w.A.vite || 1) : 105);
      duree(w.d, t); duree(w.o, t); if (Math.abs(dx) > 4) sens(w, dx > 0); w.i.className = w.homme ? "geste saute" : "geste galope"; w.d.style.zIndex = Math.round(p[1]); poser(w, p[0], p[1]); w.pos = p; plustard(function () { if (S.la() || S.part) courir(w, l.slice(1), fin); }, t);
    }
    // de temps en temps, chacun regarde ailleurs, ou hurle, puis nous fixe de nouveau
    function guetter(w, n) {
      var u = (n * 7 + w.n * 5) % 9; w.i.className = "geste gronde";
      a(1500 + (n * 370 + w.n * 610) % 1400, function () {
        if (u < 2) { tete(S, w, 0, 260, true); a(300, function () { tete(S, w, 18, 420); }); a(2100, function () { tete(S, w, 0, 360); }); a(2500, function () { tete(S, w, 12, 420, true); }); }
        else { tete(S, w, [12, 7, 9, 4, 8, 10, 5, 11, 6][u], 380); a(1250, function () { tete(S, w, 12, 420); }); }
        a(3100, function () { guetter(w, n + 1); });
      });
    }
    function face(w) { w.d.style.zIndex = Math.round(w.A.fin[1]); tete(S, w, 12, 420, true); if (bouge) guetter(w, 0); }
    // ils repartent par le chemin, de plus en plus petits, et la forêt les avale
    S.fuir = function () {
      if (!bouge) return 0; S.part = true;
      S.gens.forEach(function (w) { montrer(w.t, 0); montrer(w.q, 0); w.tour++; habiller(w, 1); w.homme = false; courir(w, w.A.retour.concat(A.foret), function () { w.d.style.opacity = 0; }); }); return 2300;
    };
    if (petit) { new Image().src = "decor/vie/loup-colere-tete.png"; k = capuche(S); if (bouge && !vite) anime(k, [{ opacity: 0 }, { opacity: 1 }], 900); }
    if (!bouge || vite) { for (k = 0; k < 3; k++) { w = S.gens[k]; w.pos = w.A.fin; poser(w, w.pos[0], w.pos[1]); w.d.style.zIndex = Math.round(w.pos[1]); w.k = 12; montrer(w.t, 12); montrer(w.q, 4); if (bouge) guetter(w, k); } return; }
    // les yeux dans la forêt
    A.yeux.forEach(function (y, i) { var e = boite("yeux", scene), b; e.style.width = y[2] + "%"; e.style.height = y[2] * .4 * L / H + "%"; e.style.left = y[0] - y[2] / 2 + "%"; e.style.top = y[1] + "%"; b = image("yeux.svg", e, "cligne"); b.style.webkitAnimationDelay = b.style.animationDelay = -i * 1.3 + "s"; a((drole ? 500 : 2300) + i * 190, function () { anime(e, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(1.15)", offset: .7 }, { opacity: 1, transform: "none" }], 260); }); a((drole ? 4200 : 7800) + i * 420, function () { anime(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scaleY(.05)" }], 220); }); });
    function renifler(w, i) {
      if (!S.la()) return; sens(w, !!w.A.vers); tete(S, w, 24, 260);
      a(300, function () { anime(w.t.d, [{ transform: "none" }, { transform: "translate(-3%,1%)" }, { transform: "translate(1%,-1%)" }, { transform: "translate(-4%,1%) rotate(-3deg)" }, { transform: "none" }], 1050 + i * 160, { fill: "none" }); });
      a(1400 + i * 200, function () { tete(S, w, 0, 220); }); a(1660 + i * 200, function () { courir(w, [w.A.fin], function () { if (S.la()) face(w); }); });
    }
    // il s'arrête sur le chemin, baisse le nez, puis hurle à la lune
    function hurler(w, fin) {
      if (!S.la()) return; tete(S, w, 22, 200);
      a(330, function () { if (toquerFort) toquerFort("hurlement"); tete(S, w, 18, 460); anime(w.i, [{ transform: "none" }, { transform: "scale(.96,1.07) rotate(2deg)", offset: .2 }, { transform: "scale(.97,1.05) rotate(1deg)", offset: .85 }, { transform: "none" }], 2350, { fill: "none" }); anime(w.t.d, [{ transform: "none" }, { transform: "rotate(3deg)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(3deg)" }, { transform: "none" }], 2350, { fill: "none" }); });
      a(2650, function () { tete(S, w, 0, 300); }); a(2850, fin);
    }
    // il se plie, tremble, le museau, les oreilles et la queue poussent, ses yeux s'allument ; puis la couleur vient
    function muer(w, fin) {
      if (!S.la()) return; var i, h = A.h * H / 100 * taille(w.pos[1]); w.i.className = "geste";
      anime(w.i, [{ transform: "none" }, { transform: "translateX(-2%)" }, { transform: "translateX(2.5%)" }, { transform: "translateX(-3%) scale(1.03,.98)" }, { transform: "translateX(2%)" }, { transform: "scale(1.04,1.05)" }, { transform: "none" }], 1500, { fill: "none" });
      function image(k) { a(250 + k * 100, function () { montrer(w.m, k); if (k === 7) gerbe(S, "poil", 10, w.pos[0] * L / 100, w.pos[1] * H / 100 - h * 1.3, h * 1.1, h * .7, Math.max(3, h * .09), 700); }); }
      for (i = 1; i < 15; i++) image(i);
      a(1800, function () { habiller(w, 1, 450); w.homme = false; }); a(2150, fin);
    }
    // L'autre version : deux loups sortent de la forêt ; le troisième, encore villageois, rate sa transformation deux fois, à l'écart, contre la maison de gauche, avant d'y arriver.
    function rater(w, n, fin) {
      if (!S.la()) return; var i, h = A.h * H / 100 * taille(w.pos[1]); w.i.className = "geste"; function pousse(k, ms) { a(ms, function () { montrer(w.m, k); }); }
      anime(w.i, [{ transform: "none" }, { transform: "translateX(-3%)" }, { transform: "translateX(3%)" }, { transform: "translateX(-4%) scale(1.04,.97)" }, { transform: "translateX(4%)" }, { transform: "scale(1.05,1.07)" }], n * 90 + 260, { fill: "none" });
      for (i = 1; i <= n; i++) pousse(i, i * 90); for (i = n - 1; i >= 0; i--) pousse(i, n * 90 + 260 + (n - i) * 26);
      a(n * 118 + 280, function () { gerbe(S, "poussiere", 7, w.pos[0] * L / 100, w.pos[1] * H / 100 - h * .9, h * .9, h * .5, h * .2, 600); anime(w.i, [{ transform: "scale(1.05,1.07)" }, { transform: "scale(1.2,.74)", offset: .25 }, { transform: "scale(.95,1.06)", offset: .55 }, { transform: "none" }], 460, { fill: "none" }); S.gens.forEach(function (q, k) { if (k && q.la) { tete(S, q, 12, 300); a(520, function () { tete(S, q, 0, 300); }); } }); });
      a(n * 118 + 1000, fin);
    }
    function sursauter(q, k) { if (k) anime(q.i, [{ transform: "none" }, { transform: "translateY(-14%) scale(.96,1.05)" }, { transform: "scale(1.06,.93)" }, { transform: "none" }], 420, { fill: "none" }); }
    function reussir(w) { muer(w, function () { S.gens.forEach(sursauter); hurler(w, function () { S.gens.forEach(function (q) { courir(q, [q.A.fin], function () { if (S.la()) face(q); }); }); }); }); }
    if (drole) {
      S.gens.forEach(function (w, i) {
        var F = i ? A.rate.autres[i - 1] : A.rate.la, l = A.foret.slice().reverse().concat([F]); w.d.style.opacity = 0;
        if (!i) { w.homme = true; habiller(w, 0); w.pos = A.rate.bord; poser(w, w.pos[0], w.pos[1]); w.d.style.opacity = 1; a(100, function () { courir(w, [F], function () { rater(w, 6, function () { rater(w, 10, function () { reussir(w); }); }); }); }); return; }
        habiller(w, 1); w.pos = l[0]; poser(w, w.pos[0], w.pos[1]);
        a(900 + i * 350, function () { w.d.style.opacity = 1; courir(w, l.slice(1), function () { if (!S.la()) return; w.la = true; w.i.className = "geste gronde"; sens(w, false); tete(S, w, 0, 200); }); });
      }); return;
    }
    S.gens.forEach(function (w, i) {
      var P = w.A; w.homme = true; habiller(w, 0); w.d.style.opacity = 0; sens(w, P.avant[1][0] > P.avant[0][0]);
      a(P.t, function () {
        w.d.style.opacity = 1; if (P.vite) anime(w.d, [{ opacity: 0 }, { opacity: 1 }], 700);   // celui-là sort de la forêt
        courir(w, P.avant.slice(1), function () { muer(w, function () { if (P.cri) hurler(w, function () { courir(w, P.chemin, function () { renifler(w, i); }); }); else courir(w, P.chemin, function () { renifler(w, i); }); }); });
      });
    });
  }
  // ---- Le loup noir : il sort de la pénombre de la forêt, à gauche, descend le chemin jusqu'à la maison de gauche, renifle, souffle une fumée noire sous la porte (toujours la même), la fenêtre s'éteint et deux yeux rouges s'y allument. Toujours la même scène, qu'il transforme quelqu'un ou non.
  // L'autre version : il avale sa fumée, hoquette, tousse, disparaît dans son nuage, et recommence, vexé.
  function fumer(vite, drole) {
    var A = FUMEE[plan], S = plateau(A.nuit), a = S.a, C = A.chemin, fin = C[C.length - 1], tour = 0, w = loup(A.h, S.scene, "loup-noir"), haut = A.h * H / 100 * taille(fin[1]), pos = C[0], bouge = !calme && !!S.g.animate, s, noir, yeux, k;
    S.la = function () { return sortie === S; }; ombres.className = "secret bois";
    S.g.firstChild.style.display = "none";   // pas de voile sombre : le village garde sa lumière
    s = dessin(S.scene, "portes"); s.style.zIndex = 3; S.carreau = trace(s, "carreau-noir", A.vitre); noir = trace(s, "braise", A.vitre); yeux = regard(A.vitre, A.oeil); yeux.firstChild.style.webkitTransform = yeux.firstChild.style.transform = "rotate(" + A.penche + "deg)"; yeux.firstChild.className = "";
    function regard(q, l) { var x = 0, y = 0, i, e = boite("yeux", S.scene); for (i = 0; i < 4; i++) { x += q[i][0] / 4; y += q[i][1] / 4; } return oeillade(e, x, y, l); }
    function oeillade(e, x, y, l) { e.style.width = l + "%"; e.style.height = l * .4 * L / H + "%"; e.style.left = x - l / 2 + "%"; e.style.top = y - l * .2 * L / H + "%"; e.style.zIndex = 96; image("yeux-rouges.svg", e, "cligne"); return e; }
    function ouvrir(e, ms) { anime(e, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(1.2)", offset: .7 }, { opacity: 1, transform: "none" }], ms || 260); }
    function fermer(e) { anime(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scaleY(.05)" }], 160); }
    function sens(droite) { bouger(w.s, droite ? "scaleX(-1)" : "none"); }
    // une expression : 25 souffle, 26 joues gonflées, 27 et 28 tousse, 29 yeux ronds
    function mine(n) { w.tour++; var f = n === 12 || n > 27; montrer(w.t, n); montrer(w.q, f ? 4 : 0); w.k = f ? 12 : 0; }
    function corps(pas, ms, plus) { if (w.vie) w.vie.cancel(); w.vie = anime(w.i, pas, ms, plus || { fill: "none" }); }
    function respirer() { corps([{ transform: "none" }, { transform: "scale(1.03,.965)" }, { transform: "none" }], 1300, { iterations: Infinity, fill: "none" }); }
    function aller(l, lent, apres, n) {
      n = n || ++tour; if (n !== tour) return;
      if (!l.length) { w.i.className = "geste"; return apres && apres(); }
      var q = l[0], dx = (q[0] - pos[0]) * L / 100, dy = (q[1] - pos[1]) * H / 100, t = 140 + Math.sqrt(dx * dx + dy * dy * 4) / haut * lent; duree(w.d, t); duree(w.o, t); if (Math.abs(dx) > 3) sens(dx > 0);
      w.i.className = "geste saute"; w.d.style.zIndex = Math.round(q[1]); poser(w, q[0], q[1]); pos = q; plustard(function () { if (sortie === S || S.part) aller(l.slice(1), lent, apres, n); }, t);
    }
    // une bouffée de fumée, de "de" à "a2" en pixels ; elle gonfle puis se perd
    function bouffee(de, vers, gros, ms, reste) {
      var e = boite("fumee", S.scene), c = haut * .8, n = S.n = (S.n || 0) + 1, r = n * 77 % 360, T = "translate(-50%,-50%) translate("; e.style.backgroundPosition = n % 4 * 100 / 3 + "% 0"; e.style.width = e.style.height = c + "px"; e.style.left = de[0] + "px"; e.style.top = de[1] + "px"; vers = [vers[0] - de[0], vers[1] - de[1]];
      anime(e, [{ transform: T + "0,0) scale(.14) rotate(" + r + "deg)", opacity: 0 }, { opacity: .85, offset: .1 }, { transform: T + vers[0] * .7 + "px," + (vers[1] * .7 - haut * .05) + "px) scale(" + gros + ") rotate(" + (r + 40) + "deg)", opacity: .7, offset: .6 }, { transform: T + vers[0] + "px," + vers[1] + "px) scale(" + gros * (reste || 1.35) + ") rotate(" + (r + 65) + "deg)", opacity: 0 }], ms, { easing: "ease-out" }); menage(e, ms + 60);
    }
    function gueule() { return [fin[0] * L / 100 - haut * .54, fin[1] * H / 100 - haut * .62]; }
    function tete0() { return [fin[0] * L / 100, fin[1] * H / 100 - haut * 1.27]; }
    // il gonfle les joues, puis souffle : la fumée file sous la porte
    function souffler(n) {
      mine(26); corps([{ transform: "none" }, { transform: "rotate(7deg) scale(1.06,1.08)" }], 620, { fill: "forwards" });
      a(700, function () {
        mine(25); corps([{ transform: "rotate(7deg) scale(1.06,1.08)" }, { transform: "rotate(-9deg) scale(1.02,.95)", offset: .14 }, { transform: "rotate(-7deg) scale(1,.98)", offset: .85 }, { transform: "none" }], n * 62 + 420); a(n * 62 + 440, respirer);
        for (var i = 0; i < n; i++) (function (i) { a(i * 62, function () { var g = gueule(), b = [A.seuil[0] * L / 100, A.seuil[1] * H / 100]; bouffee(g, [b[0] + (i % 5 - 2) * haut * .09, b[1] - i % 3 * haut * .05], .8 + i % 4 * .2, 1050 + i % 3 * 160, .9); }); })(i);
        a(n * 62 + 200, function () { mine(0); });
      });
      return 700 + n * 62 + 700;
    }
    // la vitre noire rougeoie par à-coups, retombe, et deux yeux rouges s'ouvrent derrière
    function prendre() {
      S.carreau.style.opacity = 1; anime(noir, [{ opacity: 0 }, { opacity: .9 }, { opacity: .15 }, { opacity: 1 }, { opacity: .3 }, { opacity: 1 }, { opacity: 0 }], 950);
      a(1050, function () { ouvrir(yeux, 420); var e = boite("halo-sol rouge", S.scene), x = (A.vitre[0][0] + A.vitre[2][0]) / 2, y = (A.vitre[0][1] + A.vitre[2][1]) / 2; e.style.left = x + "%"; e.style.top = y + "%"; e.style.width = e.style.height = haut * 1.7 + "px"; e.style.marginLeft = e.style.marginTop = -haut * .85 + "px"; anime(e, [{ opacity: 0 }, { opacity: .9, offset: .3 }, { opacity: .22 }], 1100); });
    }
    function surveiller(n) {
      respirer(); w.aura.style.opacity = .75;
      a(1500 + n * 430 % 1100, function () { tete(S, w, [6, 9, 3, 8][n % 4], 420); a(1000, function () { tete(S, w, 12, 420, true); }); if (n % 2) a(1500, function () { var q = tete0(); for (var i = -1; i < 2; i += 2) bouffee([q[0] + i * haut * .07, q[1] + haut * .3], [q[0] + i * haut * .35, q[1] + haut * .12], .5, 900); }); a(2300, function () { surveiller(n + 1); }); });
    }
    function finir() { tete(S, w, 12, 420, true); a(500, function () { corps([{ transform: "none" }, { transform: "scale(1.08,.92)", offset: .35 }, { transform: "scale(.97,1.05)", offset: .7 }, { transform: "none" }], 520); }); a(1050, function () { surveiller(0); }); }
    // il repart par où il est venu, et la forêt l'avale
    S.fuir = function () { if (!bouge) return 0; S.part = true; if (w.vie) w.vie.cancel(); mine(0); w.aura.style.opacity = 0; fermer(yeux); aller(C.slice(1, -1).reverse(), A.vite, function () { aller([C[0]], 330); anime(w.d, [{ opacity: 1 }, { opacity: 0 }], 420); }); return 2700; };
    if (!bouge || vite) { pos = fin; poser(w, fin[0], fin[1]); w.d.style.zIndex = Math.round(fin[1]); mine(12); S.carreau.style.opacity = yeux.style.opacity = 1; if (bouge) surveiller(0); return; }
    poser(w, pos[0], pos[1]); w.d.style.zIndex = Math.round(pos[1]); mine(0); sens(true); anime(w.d, [{ opacity: 0 }, { opacity: 1 }], 1100);   // noir sur noir : la pénombre le lâche peu à peu
    a(250, function () { aller(C.slice(1, A.pause + 1), A.lent, function () { respirer(); tete(S, w, 12, 300); a(780, function () { tete(S, w, 0, 200); }); a(1000, function () { w.vie.cancel(); aller(C.slice(A.pause + 1), A.lent, arrive); }); }); });
    function arrive() {
      sens(false); respirer(); tete(S, w, 24, 260); a(320, function () { anime(w.t.d, [{ transform: "none" }, { transform: "translate(-3%,1%)" }, { transform: "translate(1%,-1%)" }, { transform: "translate(-4%,1%) rotate(-3deg)" }, { transform: "none" }], 620, { fill: "none" }); }); a(960, function () { tete(S, w, 10, 360); }); a(1500, function () { tete(S, w, 0, 220); });
      a(1760, drole ? avaler : function () { var t = souffler(30); a(t - 500, prendre); a(t + 1300, finir); });
    }
    function sauter(k) { corps([{ transform: "none" }, { transform: "scale(1.1,.86)", offset: .2 }, { transform: "translateY(-13%) scale(.94,1.08)", offset: .5 }, { transform: "scale(1.07,.92)", offset: .8 }, { transform: "none" }], k || 340); }
    function avaler() {
      var i; mine(26); corps([{ transform: "none" }, { transform: "rotate(9deg) scale(1.1,1.1)" }], 700, { fill: "forwards" });
      // il s'étrangle : les yeux ronds, trois hoquets, la fumée sort par les oreilles
      a(850, function () { mine(29); corps([{ transform: "scale(1.1,1.1)" }, { transform: "scale(.9,1.12)", offset: .4 }, { transform: "none" }], 300); });
      for (i = 0; i < 3; i++) a(1350 + i * 430, function () { sauter(); mine(28); a(200, function () { mine(29); }); var q = tete0(); [-1, 1].forEach(function (z) { bouffee([q[0] + z * haut * .3, q[1] - haut * .4], [q[0] + z * haut * .75, q[1] - haut * .85], .7, 750); }); });
      // puis il tousse, et son nuage l'avale
      for (i = 0; i < 6; i++) (function (i) { a(2750 + i * 210, function () { mine(i % 2 ? 28 : 27); corps([{ transform: "none" }, { transform: "rotate(-8deg) scale(1.05,.93)", offset: .35 }, { transform: "none" }], 200); for (var k = 0; k < 4; k++) { var q = tete0(), v = i * 4 + k; bouffee([q[0] - (i % 2 ? 0 : haut * .36), q[1] + haut * (i % 2 ? .3 : .5)], [q[0] + Math.sin(v * 2.4) * haut * .6, q[1] + haut * .45 + Math.cos(v * 1.7) * haut * .65], 1.9 + v % 3 * .35, 2500 - i * 90, 1.3); } }); })(i);
      a(4000, function () { mine(12); var q = tete0(), e = oeillade(boite("yeux", S.scene), q[0] / L * 100, (q[1] + haut * .02) / H * 100, haut * .62 / L * 100); ouvrir(e, 200); a(420, function () { anime(e, [{ transform: "none" }, { transform: "scaleY(.05)" }, { transform: "none" }, { transform: "scaleY(.05)" }, { transform: "none" }], 420); }); a(1000, function () { fermer(e); menage(e, 220); }); });
      // il s'ébroue, vexé, et recommence pour de bon
      a(5150, function () { corps([{ transform: "none" }, { transform: "rotate(-9deg)" }, { transform: "rotate(9deg)" }, { transform: "rotate(-7deg)" }, { transform: "rotate(6deg)" }, { transform: "none" }], 460); }); a(5650, function () { respirer(); tete(S, w, 5, 300); }); a(6050, function () { tete(S, w, 0, 200); });
      a(6300, function () { var t = souffler(18); a(t - 500, prendre); a(t + 750, function () { mine(29); sauter(420); }); a(t + 1500, finir); });
    }
  }
  // ---- Le grand méchant loup, son bonnet de mère-grand sur la tête : il sort de la forêt, toque en prenant l'air sage ; deux yeux ronds regardent par la fenêtre, il montre les dents, ils disparaissent, et il se lèche les babines. Toujours la même maison.
  // L'autre version : personne ne répond, il souffle sur la maison ; le vent rebondit sur la porte et emporte son bonnet. Il court le ramasser, et reprend son air méchant.
  function devorer(vite, drole) {
    var A = GRAND[plan], S = plateau(MEUTE[plan].nuit), a = S.a, C = A.chemin, fin = C[C.length - 1], w = loup(A.h, S.scene, "loup-grand"), haut = A.h * H / 100 * taille(fin[1]), pos = C[0], tour = 0, droite = A.seuil[0] > fin[0], bouge = !calme && !!S.g.animate, yeux, lignes, coiffe;
    S.la = function () { return sortie === S; }; ombres.className = "secret bois"; S.g.firstChild.style.display = "none"; w.lent = A.lent;
    function sens(d) { bouger(w.s, d ? "scaleX(-1)" : "none"); }
    // une expression (source/objets-3d/meute.py, COULEUR=grand)
    function mine(n) { w.tour++; var f = n === 12 || n > 28 && n < 36 || n === 38, q = n === 28 || n === 37 || n === 41; montrer(w.t, n); montrer(w.q, f ? 4 : q ? 2 : 0); w.k = f ? 12 : 0; }
    function corps(pas, ms, plus) { if (w.vie) w.vie.cancel(); w.vie = anime(w.i, pas, ms, plus || { fill: "none" }); }
    function respirer() { corps([{ transform: "none" }, { transform: "scale(1.03,.965)" }, { transform: "none" }], 1350, { iterations: Infinity, fill: "none" }); }
    function aller(l, lent, apres, n) {
      if (!n) { n = ++tour; if (w.vie) { w.vie.cancel(); w.vie = null; } } if (n !== tour) return;
      if (!l.length) { w.i.className = "geste"; return apres && apres(); }
      l = contourner(pos, l[0], A.h * .25).concat(l.slice(1)); var q = l[0], dx = (q[0] - pos[0]) * L / 100, dy = (q[1] - pos[1]) * H / 100, t = 120 + Math.sqrt(dx * dx + dy * dy * 4) / haut * lent; duree(w.d, t); duree(w.o, t); if (Math.abs(dx) > 3) sens(dx > 0);
      w.i.className = lent < 130 ? "geste galope" : "geste saute"; w.d.style.zIndex = Math.round(q[1]); poser(w, q[0], q[1]); pos = q; plustard(function () { if (S.la() || S.part) aller(l.slice(1), lent, apres, n); }, t);
    }
    // toc toc toc, tout sucre tout miel
    function toquer3() {
      mine(27); if (toquerFort) toquerFort("toc"); var P = [{ transform: "none" }], z = droite ? 1 : -1, k; for (k = 0; k < 3; k++) { P.push({ transform: "translateX(-7%) rotate(-7deg)", offset: .14 + k * .28 }); P.push({ transform: "translateX(-1%) rotate(-1deg)", offset: .28 + k * .28 }); } P.push({ transform: "none" }); if (z > 0) P = P.map(function (p) { return { transform: p.transform.replace(/-(\d)/g, "$1"), offset: p.offset }; }); if (z > 0) P.forEach(function (p) { if (p.offset === undefined) delete p.offset; });
      corps(P, 1050);
    }
    // la langue passe d'un côté à l'autre
    function lecher(apres) { [29, 30, 31, 32, 33, 34, 34, 33, 32, 31, 30, 29, 35].forEach(function (n, i) { a(i * 95 + (i > 5 ? 90 : 0), function () { mine(n); }); }); a(120, function () { corps([{ transform: "none" }, { transform: "scale(1.04,.96)", offset: .3 }, { transform: "scale(.97,1.05)", offset: .75 }, { transform: "none" }], 1200); }); a(2050, function () { mine(12); if (apres) apres(); }); }
    function surveiller(n) { respirer(); a(1500 + n * 430 % 1100, function () { if (n % 2) return lecher(function () { surveiller(n + 1); }); tete(S, w, [6, 9, 3, 8][n / 2 % 4], 420); a(1000, function () { tete(S, w, 12, 420, true); }); a(1700, function () { surveiller(n + 1); }); }); }
    S.fuir = function () { if (!bouge) return 0; S.part = true; mine(0); if (coiffe) coiffe.style.display = "none"; if (yeux) yeux.style.opacity = 0; aller(A.foret.slice().reverse(), A.vite, function () { anime(w.d, [{ opacity: 1 }, { opacity: 0 }], 300); }); return 2700; };
    if (!bouge || vite) { pos = drole && !A.revient ? A.vole : fin; poser(w, pos[0], pos[1]); w.d.style.zIndex = Math.round(pos[1]); mine(12); if (bouge) surveiller(0); return; }
    poser(w, pos[0], pos[1]); mine(0); sens(true); anime(w.d, [{ opacity: 0 }, { opacity: 1 }], 900); a(200, function () { aller(C.slice(1), A.lent, arrive); });
    function arrive() { sens(droite); respirer(); a(250, function () { tete(S, w, 14, 200); }); a(750, function () { tete(S, w, 0, 200); }); a(1050, toquer3); a(2350, drole ? attendre : guetter); }
    // deux yeux ronds à la fenêtre : ils regardent d'un côté, de l'autre, le voient, et plongent
    function guetter() {
      var q = A.vitre, x = 0, y = 0, i; for (i = 0; i < 4; i++) { x += q[i][0] / 4; y += q[i][1] / 4; } respirer();
      yeux = boite("yeux", S.scene); yeux.style.width = A.oeil + "%"; yeux.style.height = A.oeil * .5 * L / H + "%"; yeux.style.left = x - A.oeil / 2 + "%"; yeux.style.top = y - A.oeil * .25 * L / H + "%"; yeux.style.zIndex = 4; image("yeux-peur.svg", yeux);
      anime(yeux, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(1.1)", offset: .7 }, { opacity: 1, transform: "none" }], 260);
      a(400, function () { anime(yeux, [{ transform: "none" }, { transform: "translateX(-9%)", offset: .2 }, { transform: "translateX(-9%)", offset: .45 }, { transform: "translateX(9%)", offset: .65 }, { transform: "translateX(9%)" }], 900); });
      a(700, function () { tete(S, w, 14, 220); }); a(1450, function () { mine(37); corps([{ transform: "none" }, { transform: "scale(1.09,1.09)", offset: .3 }, { transform: "scale(1.06,1.04)" }], 420, { fill: "forwards" }); });
      a(1600, function () { anime(yeux, [{ transform: "none" }, { transform: "scale(1.25)", offset: .15 }, { transform: "scale(1.2) translateX(-6%)", offset: .3 }, { transform: "scale(1.2) translateX(6%)", offset: .45 }, { transform: "scale(1.2) translateX(-6%)", offset: .6 }, { transform: "scale(1.2) translateX(5%)", offset: .75, opacity: 1 }, { transform: "scale(1.1,.05)", opacity: 0 }], 800); });
      a(2700, function () { mine(38); respirer(); }); a(3500, function () { lecher(function () { surveiller(0); }); });
    }
    function attendre() { respirer(); mine(0); a(350, function () { tete(S, w, 12, 320, true); }); a(1300, function () { tete(S, w, 0, 260, true); }); a(1750, souffler); }
    function vent(k) {
      var z = droite ? 1 : -1, x = fin[0] * L / 100, y = fin[1] * H / 100, u = haut, p = document.createElementNS("http://www.w3.org/2000/svg", "path"), o = (k % 5 - 2) * u * .11, sx = A.seuil[0] * L / 100, sy = A.seuil[1] * H / 100 + o, vx = A.vole[0] * L / 100, vy = A.vole[1] * H / 100, loin = Math.max(Math.abs(vx - x), u * 2.4);
      p.setAttribute("class", "vent"); p.setAttribute("pathLength", "100"); p.setAttribute("stroke-width", u * (.035 + k % 3 * .012));
      p.setAttribute("d", "M" + (x + z * u * .55) + " " + (y - u * 1.12 + o * .3) + "Q" + (x + z * u * .8) + " " + (sy - u * .1) + " " + sx + " " + sy + "C" + (sx + z * u * .25) + " " + (sy - u * .75) + " " + (x + z * u * .2) + " " + (y - u * 1.9 - o) + " " + (x - z * u * .5) + " " + (y - u * 2 - o * 1.4) + "C" + (x - z * u * 1.1) + " " + (y - u * 2.05 - o) + " " + (x - z * (loin - u * .7)) + " " + (Math.min(vy, y - u * .9) - u * 1.1 - o) + " " + (x - z * loin) + " " + (vy - u * .7 + o)); lignes.appendChild(p);
      anime(p, [{ strokeDashoffset: "30" }, { strokeDashoffset: "-100" }], 1050 + k % 3 * 120, { easing: "cubic-bezier(.3,.1,.6,1)" }); menage(p, 1400);
    }
    function souffler() {
      var i; lignes = dessin(S.scene, "portes"); lignes.style.zIndex = 95; mine(26); corps([{ transform: "none" }, { transform: "rotate(" + (droite ? -8 : 8) + "deg) scale(1.13,1.14)" }], 780, { fill: "forwards" });
      a(880, function () {
        mine(25); if (toquerFort) toquerFort("fouh"); var r = droite ? 9 : -9; corps([{ transform: "rotate(" + -r + "deg) scale(1.13,1.14)" }, { transform: "rotate(" + r + "deg) scale(1.03,.94)", offset: .12 }, { transform: "rotate(" + r * .8 + "deg) scale(1,.97)", offset: .85 }, { transform: "none" }], 1250);
        for (i = 0; i < 12; i++) (function (k) { a(k * 65, function () { vent(k); }); })(i);
        a(260, function () { gerbe(S, "poussiere", 8, A.seuil[0] * L / 100, A.seuil[1] * H / 100 + haut * .35, haut * .9, haut * .4, haut * .16, 700); });
      });
      a(1440, envoler);
    }
    function envoler() {
      var l = haut * TAILLE["loup-grand"][0] * .58, z = A.vole[0] > pos[0] ? 1 : -1, x0 = pos[0] * L / 100, y0 = pos[1] * H / 100 - haut * 1.62, dx = A.vole[0] * L / 100 + z * haut * .3 - x0, dy = A.vole[1] * H / 100 - l * .32 - y0, T = "translate(-50%,-50%) "; coiffe = boite("pion", S.scene); coiffe.style.width = l + "px"; coiffe.style.height = l * .92 + "px"; coiffe.style.left = x0 + "px"; coiffe.style.top = y0 + "px"; coiffe.style.zIndex = 97; image("bonnet.png", coiffe);
      function p(u, v, r, o, e) { return { transform: T + "translate(" + (dx * u) + "px," + v + "px) rotate(" + z * r + "deg)", offset: o, easing: e || "linear" }; }
      mine(39); anime(coiffe, [p(0, 0, 0, 0), p(.1, -haut * .5, 70, .14), p(.35, Math.min(0, dy) - haut * .95, 210, .36), p(.62, Math.min(0, dy) - haut * .7, 330, .55), p(.9, dy - haut * .35, 395, .74), p(.97, dy, 350, .82), p(1.01, dy - haut * .14, 368, .9), p(1, dy, 360, 1)], 1750);
      a(560, function () { mine(44); corps([{ transform: "none" }, { transform: "translateY(-12%) scale(.94,1.08)", offset: .35 }, { transform: "scale(1.07,.92)", offset: .7 }, { transform: "none" }], 380); });
      a(980, function () { sens(z > 0); mine(40); }); a(1700, function () { mine(44); }); a(1950, function () { mine(41); }); // il nous regarde : on a tout vu
      a(2700, function () { mine(42); aller([[A.vole[0] - z * .2, A.vole[1]]], 95, ramasser); });
    }
    function ramasser() {
      mine(43); respirer(); a(420, function () { coiffe.style.display = "none"; mine(24); corps([{ transform: "none" }, { transform: "scale(1.08,.88)", offset: .2 }, { transform: "rotate(-8deg)", offset: .4 }, { transform: "rotate(8deg)", offset: .6 }, { transform: "rotate(-5deg)", offset: .8 }, { transform: "none" }], 620); a(120, function () { tete(S, w, 0, 220); }); });
      a(1000, function () { if (A.revient) aller([fin], 130, reprendre); else reprendre(); });
      function reprendre() { sens(droite); mine(37); respirer(); a(170, function () { mine(38); }); a(1000, function () { lecher(function () { surveiller(0); }); }); }
    }
  }
  // ---- Les trois derniers loups. bete() : un loup qui marche, respire et change de tête. F.face et F.trois : ses têtes vues de face, de trois quarts (la queue suit).
  function bete(S, nom, h, bas, F) {
    var w = loup(h, S.scene, nom), haut = h * H / 100 * taille(bas), tour = 0; w.haut = haut; if (!nom) habiller(w, 1);
    w.sens = function (d) { w.droite = d; bouger(w.s, d ? "scaleX(-1)" : "none"); };
    w.mine = function (n) { w.tour++; var f = n === 12 || F.face.indexOf(n) >= 0; montrer(w.t, n); montrer(w.q, f ? 4 : F.trois.indexOf(n) >= 0 ? 2 : 0); w.k = f ? 12 : 0; };
    w.peau = w.corps; w.corps = function (pas, ms, plus) { if (w.vie) w.vie.cancel(); w.vie = anime(w.i, pas, ms, plus || { fill: "none" }); };
    w.respirer = function () { w.corps([{ transform: "none" }, { transform: "scale(1.03,.965)" }, { transform: "none" }], 1350, { iterations: Infinity, fill: "none" }); };
    w.gronder = function (ms) { w.corps([{ transform: "none" }, { transform: "translateX(-1.2%) scale(1.05,.96)" }, { transform: "translateX(1.2%) scale(1.06,.95)" }, { transform: "translateX(-1.2%) scale(1.06,.95)" }, { transform: "translateX(1.2%) scale(1.06,.95)" }, { transform: "translateX(-1%) scale(1.05,.96)" }, { transform: "none" }], ms); };
    w.sauter = function (k) { w.corps([{ transform: "none" }, { transform: "translateY(-" + (k || 12) + "%) scale(.94,1.08)", offset: .35 }, { transform: "scale(1.07,.92)", offset: .7 }, { transform: "none" }], 400); };
    w.place = function (p) { w.pos = p; poser(w, p[0], p[1]); w.d.style.zIndex = Math.round(p[1]); };
    // il va de point en point sans traverser le puits ; "ms" : la durée d'un trajet, pour marcher au même pas qu'un autre
    w.aller = function (l, lent, apres, ms, n) {
      if (!n) { n = ++tour; if (w.vie) { w.vie.cancel(); w.vie = null; } } if (n !== tour) return;
      if (!l.length) { w.i.className = "geste"; return apres && apres(); }
      l = contourner(w.pos, l[0], h * .25).concat(l.slice(1)); var q = l[0], dx = (q[0] - w.pos[0]) * L / 100, dy = (q[1] - w.pos[1]) * H / 100, t = ms || 120 + Math.sqrt(dx * dx + dy * dy * 4) / haut * lent; duree(w.d, t); duree(w.o, t); if (Math.abs(dx) > 3) w.sens(dx > 0);
      w.i.className = lent < 130 ? "geste galope" : "geste " + (F.pas || "saute"); w.place(q); plustard(function () { if (S.la() || S.part) w.aller(l.slice(1), lent, apres, ms, n); }, t);
    };
    w.paraitre = function (ms) { anime(w.d, [{ opacity: 0 }, { opacity: 1 }], ms); }; w.partir = function (ms) { anime(w.d, [{ opacity: 1 }, { opacity: 0 }], ms); };
    return w;
  }
  function ouvrirYeux(e, ms) { anime(e, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(1.15)", offset: .7 }, { opacity: 1, transform: "none" }], ms || 260); }
  function fermerYeux(e, ms) { anime(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scaleY(.05)" }], ms || 180); }
  function yeuxA(S, nom, x, y, l, forme) { var e = boite("yeux", S.scene); e.style.width = l + "%"; e.style.height = l * forme * L / H + "%"; e.style.left = x - l / 2 + "%"; e.style.top = y - l * forme / 2 * L / H + "%"; image(nom, e, forme < .5 ? "cligne" : ""); return e; }
  function guigner(S, w, apres) { [32, 31, 30, 31, 32, 33, 34, 33, 32].forEach(function (n, i) { S.a([0, 60, 120, 700, 760, 820, 880, 1460, 1520][i], function () { w.mine(n); }); }); S.a(1800, function () { w.mine(29); w.gronder(1100); }); S.a(2350, function () { w.mine(35); }); S.a(2950, function () { w.mine(12); if (apres) apres(); }); }

  // Le loup devin : il sort de la forêt avec sa boule, flaire le sol puis l'air, ferme les yeux ; le troisième s'ouvre et une carte sort de la boule. On n'en voit que le dos : elle ne dit rien de son choix.
  // L'autre version : la carte s'échappe de la boule et volette comme un papillon ; il la rate deux fois, bondit, l'attrape dans sa gueule, la secoue comme une proie et la rend à la boule.
  function flairer(vite, drole) {
    var A = DEVIN[plan], S = plateau(A.nuit), a = S.a, C = A.chemin, fin = C[C.length - 1], bouge = !calme && !!S.g.animate, w = bete(S, "loup-devin", A.h, fin[1], { face: [25, 26, 31, 32], trois: [30], pas: "glisse" }), haut = w.haut, c = boite("carte-devin", w.s), p = boite("porte-boule", w.s), b = boite("boule turquoise", p);
    S.la = function () { return sortie === S; }; ombres.className = "secret bois"; image("carte-dos.svg", c); boite("eclat", b); image("boule-devin.svg", boite("tourne", b)); image("boule-reflet.svg", b); w.s.insertBefore(c, w.i);
    function centre() { return [w.pos[0] * L / 100 + (w.droite ? 1 : -1) * haut * .85, w.pos[1] * H / 100 - haut * .76]; }
    // il ferme les yeux et repart dans ses visions, la boule bat comme un coeur
    function surveiller(n) { w.corps([{ transform: "none" }, { transform: "translateY(-3%) scale(1.01,1)" }, { transform: "none" }], 2600, { iterations: Infinity, fill: "none" }); a(1600 + n * 430 % 900, function () { w.mine(25); a(700, function () { w.mine(26); anime(b, [{ transform: "none" }, { transform: "scale(1.16)" }, { transform: "scale(1.04)" }, { transform: "scale(1.16)" }, { transform: "none" }], 1300, { fill: "none" }); }); a(2100, function () { w.mine(25); }); a(2500, function () { w.mine(32); }); a(3400, function () { w.mine(12); surveiller(n + 1); }); }); }
    S.fuir = function () { if (!bouge) return 0; S.part = true; w.mine(0); w.aller(C.slice(1, -1).reverse(), A.vite, function () { w.partir(300); w.aller([C[0]], 120); }); return 2700; };
    if (!bouge || vite) { w.place(fin); w.sens(true); w.mine(12); if (bouge) surveiller(0); return; }
    w.place(C[0]); w.sens(true); w.mine(0); w.paraitre(900); a(200, function () { w.aller(C.slice(1), A.lent, arrive); });
    function humer() { tete(S, w, 15, 240); a(300, function () { anime(w.t.d, [{ transform: "none" }, { transform: "translate(-2%,-1%)" }, { transform: "translate(1%,0)" }, { transform: "translate(-3%,-1%)" }, { transform: "none" }], 520, { fill: "none" }); }); a(850, function () { tete(S, w, 0, 180); }); }
    function arrive() { w.respirer(); tete(S, w, 23, 240); a(300, function () { anime(w.t.d, [{ transform: "none" }, { transform: "translate(-3%,1%)" }, { transform: "translate(1%,-1%)" }, { transform: "translate(-4%,1%) rotate(-3deg)" }, { transform: "none" }], 700, { fill: "none" }); }); a(1050, humer); a(2000, function () { camera(S, A.gros[0], A.gros[1], A.gros[2], 1300); }); a(2100, drole ? attraper : voyance); }
    // son troisième oeil s'ouvre d'un coup : l'air tremble
    function transe() { w.mine(26); secousse(S, .45, 380); for (var i = 0, e, q = centre(); i < 4; i++) { e = boite("onde turquoise", S.scene); e.style.width = e.style.height = haut * 2.8 + "px"; e.style.left = q[0] + "px"; e.style.top = q[1] + "px"; anime(e, [{ transform: "translate(-50%,-50%) scale(.15)", opacity: .9 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], 1000, { delay: i * 230, easing: "ease-out" }); menage(e, 1800); } }
    // le troisième oeil s'ouvre, la carte monte de la boule, tourne sur elle-même, et y redescend
    function voyance() {
      var haute = "translateY(-122%) scale(1)", plate = "translateY(-122%) scaleX(.05)"; w.respirer(); tete(S, w, 12, 260, true); a(320, function () { w.mine(25); }); a(420, function () { anime(p, [{ transform: "none" }, { transform: "translateY(-16%)" }], 600); anime(b, [{ transform: "none" }, { transform: "scale(1.18)", offset: .5 }, { transform: "scale(1.1)" }], 900); });
      a(950, transe);
      a(1300, function () { anime(c, [{ transform: "translateY(24%) scale(.05)", opacity: 0 }, { opacity: 1, offset: .15 }, { transform: "translateY(-130%) scale(1.06)", opacity: 1, offset: .75 }, { transform: haute, opacity: 1 }], 700); });
      a(1750, function () { tete(S, w, 5, 320, true); }); a(2050, function () { anime(c, [{ transform: haute }, { transform: plate, offset: .25 }, { transform: haute, offset: .5 }, { transform: plate, offset: .75 }, { transform: haute }], 1300, { easing: "linear" }); });
      a(3050, function () { w.mine(32); }); a(3500, function () { anime(c, [{ transform: haute, opacity: 1 }, { transform: "translateY(-134%) scale(1.04)", opacity: 1, offset: .25 }, { opacity: 1, offset: .9 }, { transform: "translateY(24%) scale(.05)", opacity: 0 }], 520); });
      a(4050, function () { anime(p, [{ transform: "translateY(-16%)" }, { transform: "none" }], 500); anime(b, [{ transform: "scale(1.25)" }, { transform: "none" }], 400); w.mine(12); surveiller(0); camera(S, 1, 50, 50, 1100); });
    }
    function attraper() {
      var G = [.83, -1.18], z = w.droite ? 1 : -1, l = haut * .47, X0 = w.pos[0] * L / 100, Y0 = w.pos[1] * H / 100, e = boite("carte-vole", S.scene), v = boite("ailes-carte", e), bat, ici = [.85, -.76, 0, .05];
      e.style.width = l + "px"; e.style.height = l * 1.3 + "px"; image("carte-dos.svg", v);
      function T(q) { return "translate(" + (X0 + z * q[0] * haut - l / 2) + "px," + (Y0 + q[1] * haut - l * .65) + "px) rotate(" + z * (q[2] || 0) + "deg) scale(" + (q[3] || 1) + ")"; }   // en hauteurs de loup, devant lui puis vers le haut
      function voler(P, ms, plus) { P = [ici].concat(P); ici = P[P.length - 1]; anime(e, P.map(function (q) { return { transform: T(q) }; }), ms, plus); }
      function battre(oui) { if (bat) bat.cancel(); bat = oui ? anime(v, [{ transform: "none" }, { transform: "scaleX(.2)" }, { transform: "none" }], 300, { iterations: Infinity }) : null; }
      w.respirer(); tete(S, w, 12, 260, true); a(320, function () { w.mine(25); }); a(420, function () { anime(b, [{ transform: "none" }, { transform: "scale(1.2)", offset: .5 }, { transform: "scale(1.1)" }], 900); }); a(950, transe);
      a(1300, function () { anime(e, [{ opacity: 0 }, { opacity: 1 }], 120); voler([[.85, -1.75, 0]], 650); });
      // elle lui échappe
      a(2150, function () { voler([[.8, -1.75, -14], [.9, -1.75, 14], [.85, -1.75, -14], [.85, -1.8, 0]], 420); }); a(2300, function () { w.mine(31); }); a(2560, function () { battre(true); voler([[1.25, -2.3, 18], [.75, -2.45, -12]], 760); }); a(2700, function () { w.mine(0); tete(S, w, 15, 240); });
      // il claque des dents dans le vide, une fois en l'air, une fois par terre
      a(3330, function () { w.mine(17); w.corps([{ transform: "none" }, { transform: "translate(-4%,-22%) scale(.93,1.1)", offset: .4 }, { transform: "scale(1.09,.9)", offset: .85 }, { transform: "none" }], 460); voler([[1.5, -2.9, 40], [1.75, -2.2, -20]], 480, { easing: "ease-out" }); a(170, function () { w.mine(14); }); });
      a(3950, function () { voler([[1.9, -1.3, 20], [1.45, -.75, -10]], 620); a(200, function () { tete(S, w, 21, 240); }); });
      a(4650, function () { w.mine(16); w.corps([{ transform: "none" }, { transform: "translateX(5%) scale(1.08,.9)", offset: .25 }, { transform: "translateX(-26%) rotate(-7deg) scale(1.08,.95)", offset: .6 }, { transform: "none" }], 560); a(230, function () { w.mine(0); voler([[1.9, -1.6, -40], [.95, -2.75, 10]], 620, { easing: "ease-out" }); gerbe(S, "poussiere", 5, X0 + z * haut * .5, Y0, haut * .5, haut * .2, haut * .12, 420); }); });
      // cette fois il se ramasse, gronde, et bondit
      a(5400, function () { w.mine(13); voler([[.9, -2.85, -10], [1, -2.75, 10], [.95, -2.8, 0]], 1000); w.corps([{ transform: "none" }, { transform: "scale(1.12,.84)", offset: .5 }, { transform: "translateX(1.5%) scale(1.13,.83)", offset: .62 }, { transform: "translateX(-1.5%) scale(1.13,.83)", offset: .74 }, { transform: "translateX(1.5%) scale(1.13,.83)", offset: .86 }, { transform: "scale(1.15,.8)" }], 900, { fill: "forwards" }); });
      a(6320, function () { w.mine(17); w.corps([{ transform: "scale(1.15,.8)", easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: "translate(-20%,-98%) rotate(6deg) scale(.92,1.12)", offset: .45, easing: "cubic-bezier(.6,0,.9,.4)" }, { transform: "none" }], 640); anime(w.o, [{ opacity: 1 }, { opacity: .35, offset: .45 }, { opacity: 1 }], 640, { fill: "none" }); });
      a(6560, function () { battre(false); w.mine(0); if (toquerFort) toquerFort("v-grogne"); voler([[.78, -2.3, 70], [G[0], G[1], 82]], 390, { easing: "cubic-bezier(.6,0,.9,.4)" }); });
      a(6960, function () { secousse(S, .8, 420); w.corps([{ transform: "scale(1.2,.76)" }, { transform: "scale(.96,1.05)", offset: .6 }, { transform: "none" }], 340); gerbe(S, "poussiere", 10, X0, Y0, haut * 1.1, haut * .35, haut * .16, 620); });
      // il la secoue comme une proie, puis nous la montre, fier de lui
      a(7350, function () { var P = [], Q = [], i, k; for (i = 0; i <= 10; i++) { k = i % 10 ? (i % 2 ? 1 : -1) : 0; P.push({ transform: "translateX(" + k * 4 + "%) rotate(" + k * 6 + "deg)" }); Q.push([G[0] - k * .06, G[1] - k * .07, 82 + k * 22]); } w.corps(P, 950); voler(Q, 950, { easing: "linear" }); });
      a(8450, function () { voler([[.85, -1.5, 20], [.85, -.76, 0, .05]], 520); w.mine(14); }); a(8900, function () { anime(e, [{ opacity: 1 }, { opacity: 0 }], 80); anime(b, [{ transform: "scale(1.1)" }, { transform: "scale(1.45)", offset: .3 }, { transform: "none" }], 520); w.mine(32); menage(e, 200); });
      a(9900, function () { w.mine(12); surveiller(0); camera(S, 1, 50, 50, 1100); });
    }
  }

  // Les volets d'une fenêtre : u va de 0 (ouverts, contre le mur) à 1 (fermés).
  function volets(S, q, s) {
    var l = [], V = { u: 0 };
    [[q[0], q[1], q[3], q[2]], [q[1], q[0], q[2], q[3]]].forEach(function (g) { var e = { g: g, p: trace(s, "volet", q), f: [trace(s, "volet-fente", q), trace(s, "volet-fente", q)] }; l.push(e); });
    function points(P) { return P.map(function (z) { return z[0] * L / 100 + "," + z[1] * H / 100; }).join(" "); }
    V.mettre = function (u) { V.u = u; var k = -Math.cos(Math.PI * u) * .5; k = Math.abs(k) < .04 ? .04 : k; l.forEach(function (e) { var g = e.g, h = entre(g[0], g[1], k), b = entre(g[2], g[3], k); e.p.setAttribute("points", points([g[0], h, b, g[2]])); e.f.forEach(function (f, i) { var a = .3 + i * .36, c = a + .05; f.setAttribute("points", points([entre(entre(g[0], g[2], a), entre(h, b, a), .14), entre(entre(g[0], g[2], a), entre(h, b, a), .86), entre(entre(g[0], g[2], c), entre(h, b, c), .86), entre(entre(g[0], g[2], c), entre(h, b, c), .14)])); }); }); };
    V.vers = function (u, ms) { var de = V.u, n = Math.max(2, Math.round(ms / 30)), t = V.tour = (V.tour || 0) + 1, i; function pas(i) { S.a(i * 30, function () { if (V.tour === t) V.mettre(de + (u - de) * (i / n) * (i / n)); }); } for (i = 1; i <= n; i++) pas(i); };
    V.trembler = function (ms) { var t = V.tour = (V.tour || 0) + 1, n = Math.round(ms / 55), i; function pas(i) { S.a(i * 55, function () { if (V.tour === t) V.mettre(i === n ? 0 : (i % 2 ? .2 : .06) * (.6 + .4 * Math.sin(i))); }); } for (i = 0; i <= n; i++) pas(i); };
    V.secouer = function (ms) { var t = V.tour = (V.tour || 0) + 1, n = Math.round(ms / 50), i; function pas(i) { S.a(i * 50, function () { if (V.tour === t) V.mettre(i === n ? 1 : i % 2 ? .8 + .08 * Math.sin(i) : 1); }); } for (i = 0; i <= n; i++) pas(i); };   // fermés, ils battent sur leurs gonds
    V.mettre(0); return V;
  }
  // Le loup hurleur : il sort de la forêt, se plante sous une fenêtre (toujours la même) et hurle ; à toutes les fenêtres du village les volets tremblent, des yeux ronds s'ouvrent, et tout claque, maison après maison.
  // L'autre version : sa voix déraille, tout le village le regarde, deux bras sortent de la fenêtre et lui vident un seau d'eau dessus. Furieux, il hurle pour de bon et tout claque.
  function hurlement(vite, drole) {
    var A = HURLE[plan], S = plateau(MEUTE[plan].nuit), a = S.a, C = A.chemin, fin = C[C.length - 1], bouge = !calme && !!S.g.animate, w = bete(S, "loup-hurleur", A.h, fin[1], { face: [32, 34, 37, 38], trois: [33, 36] }), haut = w.haut, q = A.vitre, x = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, y = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, droite = x > fin[0], s = dessin(S.scene, "portes"), F = [[q, A.oeil]].concat(A.autres).map(function (f) { return fenetre(f); });
    S.la = function () { return sortie === S; }; ombres.className = "secret bois"; S.g.firstChild.style.display = "none"; s.style.zIndex = 5;
    // F : toutes les fenêtres ; F[0] : celle sous laquelle il hurle
    function fenetre(f) { var g = f[0], x = (g[0][0] + g[1][0] + g[2][0] + g[3][0]) / 4, y = (g[0][1] + g[1][1] + g[2][1] + g[3][1]) / 4, n = f[2] || 1, r = { V: volets(S, g, s), x: x, y: y, l: Math.abs(g[1][0] - g[0][0]) * L / 100, yeux: [] }, i, e; for (i = 0; i < n; i++) { e = yeuxA(S, "yeux-peur.svg", x + (i - (n - 1) / 2) * f[1] * 1.25, y + (n > 1 ? i * 2.4 - 1.2 : 0), f[1], .5); e.style.zIndex = 4; r.yeux.push(e); } return r; }
    function regarder(f, ms) { f.yeux.forEach(function (e, i) { a(ms + i * 140, function () { ouvrirYeux(e); }); a(ms + i * 140 + 300, function () { anime(e, [{ transform: "none" }, { transform: "scale(1.1) translateX(-9%)" }, { transform: "scale(1.1) translateX(9%)" }, { transform: "scale(1.15) translateX(-9%)" }, { transform: "scale(1.15) translateX(9%)" }, { transform: "scale(1.15)" }], 700); }); }); }
    function claquer(f, ms, fort) { a(ms, function () { f.V.vers(1, fort ? 170 : 210); a(150, function () { f.yeux.forEach(function (e) { anime(e, [{ opacity: 0 }, { opacity: 0 }], 60); }); }); a(180, function () { if (toquerFort && fort) toquerFort("v-volet"); secousse(S, fort ? 1 : .3, fort ? 480 : 130); gerbe(S, "poussiere", fort ? 9 : 5, f.x * L / 100, f.y * H / 100, f.l * 1.6, f.l * .7, f.l * .4, 480); }); }); }
    // tout le village a peur : les yeux s'ouvrent partout, puis les volets claquent de proche en proche ; celle d'au-dessus de lui en dernier, le plus fort
    function peur(de) { F.forEach(function (f, i) { a(de + i * 70, function () { f.V.trembler(1500 + i * 60); }); regarder(f, de + 350 + i * 90); if (i) claquer(f, de + 1650 + i * 170); }); claquer(F[0], de + 1650 + F.length * 170 + 260, true); }
    // une fenêtre s'entrouvre, des yeux regardent ; il se tourne vers elle, gronde, elle se referme ; il nous fixe de nouveau
    function surveiller(n) {
      var f = F[(n * 3 + 1) % F.length]; w.respirer();
      a(1500 + n * 430 % 900, function () { f.V.vers(.62, 420); a(300, function () { f.yeux.forEach(function (e) { ouvrirYeux(e); }); }); a(1000, function () { w.sens(f.x > w.pos[0]); tete(S, w, 0, 220, true); }); a(1300, function () { w.mine(35); w.gronder(800); }); a(1650, function () { f.yeux.forEach(function (e) { fermerYeux(e, 90); }); f.V.vers(1, 150); }); a(2300, function () { w.mine(0); tete(S, w, 12, 300, true); }); a(2800, function () { surveiller(n + 1); }); });
    }
    function onde(g, ms, casse) { var e = boite("onde cri" + (casse ? " cassee" : ""), S.scene), k = w.k === 12 ? 0 : 1; e.style.width = e.style.height = haut * g + "px"; e.style.left = w.pos[0] * L / 100 + k * (w.droite ? 1 : -1) * haut * .32 + "px"; e.style.top = w.pos[1] * H / 100 - haut * (k ? 1.86 : 1.5) + "px"; anime(e, [{ transform: "translate(-50%,-50%) scale(.08)", opacity: .75 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], ms, { easing: "ease-out" }); menage(e, ms + 150); }
    S.fuir = function () { if (!bouge) return 0; S.part = true; w.mine(0); w.aller(C.slice(1, -1).reverse(), A.vite, function () { w.partir(300); w.aller([C[0]], 120); }); return 2700; };
    if (!bouge || vite) { F.forEach(function (f) { f.V.mettre(1); }); w.place(fin); w.mine(12); w.sens(droite); if (bouge) surveiller(0); return; }
    w.place(C[0]); w.sens(true); w.mine(0); w.paraitre(900); a(200, function () { w.aller(C.slice(1), A.lent, arrive); });
    function arrive() { w.sens(droite); w.respirer(); a(250, function () { tete(S, w, 16, 260); }); a(1000, function () { tete(S, w, 0, 220); }); a(1100, function () { camera(S, A.gros[0], A.gros[1], A.gros[2], 1000); }); a(1350, drole ? derailler : crier); }
    function ondes() { for (var i = 0; i < 6; i++) a(i * 360, function () { onde(2.6, 1150); }); }
    function gonfler() { w.mine(31); w.corps([{ transform: "none" }, { transform: "rotate(-3deg) scale(1.12,.93)" }], 620, { fill: "forwards" }); }
    function lever(ms) { for (var i = 0; i < 6; i++) (function (i) { a(i * ms, function () { w.mine(25 + i); }); })(i); }
    function crier() {
      var i; gonfler();
      a(720, function () { if (toquerFort) toquerFort("v-hurlement"); lever(40); w.corps([{ transform: "rotate(-3deg) scale(1.12,.93)" }, { transform: "scale(.93,1.13) rotate(2deg)", offset: .12 }, { transform: "scale(.96,1.08) rotate(1deg)", offset: .9 }, { transform: "none" }], 3300); anime(w.t.d, [{ transform: "none" }, { transform: "rotate(3deg)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-1deg)" }, { transform: "none" }], 3200, { fill: "none" }); ondes(); });
      a(900, function () { secousse(S, .7, 900); }); a(1750, function () { camera(S, 1, 50, 50, 700); }); peur(1300);
      a(4000, function () { for (i = 0; i < 6; i++) (function (i) { a(i * 45, function () { w.mine(30 - i); }); })(i); a(320, function () { w.mine(0); w.respirer(); }); });
      a(5300, function () { tete(S, w, 12, 320, true); }); a(5750, function () { w.mine(38); w.gronder(1100); }); a(7000, function () { w.mine(12); surveiller(0); });
    }
    // sa voix casse en plein hurlement : elle grince, lâche, et il s'étrangle. Le silence, et tout le village qui le regarde
    function derailler() {
      gonfler();
      a(720, function () { if (toquerFort) toquerFort("v-voix"); lever(40); w.corps([{ transform: "rotate(-3deg) scale(1.12,.93)" }, { transform: "scale(.93,1.13) rotate(2deg)", offset: .3 }, { transform: "scale(.96,1.08)" }], 900, { fill: "forwards" }); onde(2.2, 1000); a(360, function () { onde(2.2, 1000); }); });
      a(1640, function () { var P = [], i; for (i = 0; i < 14; i++) { P.push({ transform: "translateX(" + (i % 2 ? 2.5 : -2.5) + "%) rotate(" + (i % 2 ? 5 : -4) + "deg) scale(" + (i % 4 < 2 ? ".9,1.14" : "1.06,.95") + ")" }); (function (i) { a(i * 100, function () { w.mine([30, 27, 29, 26, 30, 28][i % 6]); if (i % 2) onde(.8 + i % 3 * .35, 380, true); }); })(i); } P.push({ transform: "none" }); w.corps(P, 1400); });
      a(3080, function () { w.mine(25); }); [3180, 3560].forEach(function (t) { a(t, function () { w.mine(36); w.corps([{ transform: "none" }, { transform: "translateX(-7%) scale(1.12,.88)", offset: .4 }, { transform: "none" }], 300); a(180, function () { w.mine(33); }); }); });
      a(3300, function () { camera(S, 1, 50, 50, 900); }); F.forEach(function (f, i) { f.yeux.forEach(function (e, k) { a(3900 + i * 110 + k * 60, function () { ouvrirYeux(e); }); [5300, 5600].forEach(function (t) { a(t, function () { anime(e, [{ transform: "none" }, { transform: "scaleY(.06)" }, { transform: "none" }], 170); }); }); }); });
      a(4300, function () { w.mine(34); w.respirer(); }); a(4900, function () { w.sens(!droite); w.mine(33); }); a(5450, function () { w.sens(droite); w.mine(34); }); a(5900, function () { camera(S, A.gros[0] - .1, A.gros[1], A.gros[2] - 4, 900); }); a(6300, arroser);
    }
    // deux bras sortent de la fenêtre avec un seau, prennent leur élan et le vident sur lui
    function arroser() {
      var l = haut * .72, d = droite ? -1 : 1, X = x * L / 100 + d * haut * 1.05, Y = y * H / 100, tx = w.pos[0] * L / 100, ty = w.pos[1] * H / 100 - haut * 1.75, eau, i, c = boite("bras", S.scene), t = boite("tend", c), loin = image("bras.svg", t, "loin"), s = boite("seau-tenu", t), pres = image("bras.svg", t, "pres");
      c.style.width = haut * 1.9 + "px"; c.style.height = haut * 2 + "px"; c.style.left = x * L / 100 + "px"; c.style.top = Y - haut + "px"; bouger(c, "scaleX(" + d + ")"); s.style.width = l + "px"; s.style.height = l * 1.05 + "px"; s.style.left = haut * 1.05 - l / 2 + "px"; s.style.top = haut - l * .55 + "px"; image("seau-jete.svg", s);
      [loin, pres].forEach(function (e, k) { e.style.width = haut * 1.2 + "px"; e.style.height = haut * .4 + "px"; e.style.left = (k ? 0 : haut * .06) + "px"; e.style.top = haut * (k ? .86 : .68) + "px"; }); c.style.opacity = 1;
      F[0].yeux.forEach(function (e) { fermerYeux(e, 120); });
      anime(t, [{ transform: "translateX(-100%)" }, { transform: "translateX(4%)", offset: .75 }, { transform: "none" }], 460); a(560, function () { anime(t, [{ transform: "none" }, { transform: "translateX(-12%) translateY(-4%)", offset: .45 }, { transform: "translateX(3%) translateY(2%)" }], 440); });
      s.style.transformOrigin = "50% 55%"; a(560, function () { anime(s, [{ transform: "none" }, { transform: "rotate(-26deg)", offset: .45 }, { transform: "rotate(122deg)" }], 440); }); a(1500, function () { anime(s, [{ transform: "rotate(122deg)" }, { transform: "translateY(-8%) rotate(122deg)" }, { transform: "translateY(5%) rotate(128deg)" }, { transform: "translateY(-8%) rotate(122deg)" }, { transform: "rotate(122deg)" }], 420); gerbe(S, "goutte eau", 5, X + d * l * .3, Y + l * .2, haut * .3, 1, haut * .09, 420); });
      a(860, function () { arroser2(); });
      a(2050, function () { anime(t, [{ transform: "translateX(3%) translateY(2%)" }, { transform: "translateX(-104%)" }], 330); a(360, function () { c.style.display = "none"; F[0].yeux.forEach(function (e) { ouvrirYeux(e); }); }); });
      function arroser2() {
      eau = dessin(S.scene, "portes"); eau.style.zIndex = 96;
      a(20, function () { for (i = 0; i < 6; i++) { var p = document.createElementNS("http://www.w3.org/2000/svg", "path"), o = (i - 2.5) * haut * .11; p.setAttribute("class", "jet"); p.setAttribute("pathLength", "100"); p.setAttribute("stroke-width", haut * (.15 + i % 3 * .05)); p.setAttribute("d", "M" + (X + d * l * .35) + " " + (Y + o * .3) + "Q" + (tx - d * haut * .1 + o) + " " + (Math.min(Y, ty) - haut * .3 + o * .5) + " " + (tx + o) + " " + ty); eau.appendChild(p); anime(p, [{ strokeDashoffset: "48" }, { strokeDashoffset: "-104" }], 620 + i * 60, { easing: "cubic-bezier(.4,.1,.8,.8)" }); menage(p, 1100); } });
      a(340, function () { w.mine(32); secousse(S, .7, 380); w.corps([{ transform: "none" }, { transform: "scale(1.16,.78)", offset: .25 }, { transform: "scale(.96,1.05)", offset: .65 }, { transform: "none" }], 460); gerbe(S, "goutte eau", 18, tx, ty + haut * .15, haut * 1.5, haut * .8, haut * .1, 640); a(160, function () { gerbe(S, "goutte eau", 12, tx, ty + haut * .5, haut * 1.2, haut * .4, haut * .08, 620); }); });
      a(530, function () { var e = boite("flaque eau", S.scene); e.style.width = haut * 1.9 + "px"; e.style.height = haut * .5 + "px"; e.style.left = tx + "px"; e.style.top = w.pos[1] * H / 100 + "px"; anime(e, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1)", opacity: .75, offset: .1 }, { transform: "translate(-50%,-50%) scale(1.05)", opacity: .7, offset: .7 }, { transform: "translate(-50%,-50%) scale(.9)", opacity: 0 }], 9000); menage(e, 9100); });
      // il dégouline, puis s'ébroue
      [1700, 2000, 2300].forEach(function (t, i) { a(t, function () { gerbe(S, "goutte eau", 3, tx + (i - 1) * haut * .3, ty + haut * .7, haut * .15, 1, haut * .08, 420); }); }); a(1950, function () { w.mine(32); });
      a(2650, function () { for (i = 0; i < 9; i++) (function (i) { a(i * 85, function () { w.sens(i % 2 ? droite : !droite); w.mine(33); if (i % 2) gerbe(S, "goutte eau", 7, tx, ty + haut * .4, haut * 1.9, haut * .7, haut * .075, 520); }); })(i); w.corps([{ transform: "none" }, { transform: "scale(1.05,.95)" }, { transform: "scale(.97,1.04)" }, { transform: "scale(1.05,.95)" }, { transform: "scale(.97,1.04)" }, { transform: "none" }], 780); });
      // furieux : il nous fixe, se retourne vers la fenêtre et cette fois il hurle pour de bon
        a(3500, function () { w.sens(droite); w.mine(37); w.gronder(800); }); a(3600, function () { camera(S, A.gros[0] + .15, A.gros[1], A.gros[2] + 1, 800); }); a(4300, function () { w.mine(36); }); a(4420, function () { w.mine(39); w.corps([{ transform: "none" }, { transform: "rotate(-4deg) scale(1.13,.88)" }], 520, { fill: "forwards" }); });
        a(5000, function () { w.mine(40); if (toquerFort) toquerFort("v-hurlement"); w.corps([{ transform: "rotate(-4deg) scale(1.13,.88)" }, { transform: "translateX(-8%) scale(1.02,1.1)", offset: .1 }, { transform: "translateX(-5%) scale(1.04,1.06)", offset: .3 }, { transform: "translateX(-8%) scale(1.02,1.1)", offset: .5 }, { transform: "translateX(-5%) scale(1.04,1.06)", offset: .7 }, { transform: "translateX(-6%) scale(1.02,1.05)", offset: .88 }, { transform: "none" }], 3200); ondes(); }); a(5100, function () { secousse(S, 1, 1000); }); a(6150, function () { camera(S, 1, 50, 50, 600); }); peur(5500);
        a(8300, function () { w.mine(39); }); a(9100, function () { w.mine(37); w.gronder(1000); }); a(10300, function () { w.mine(12); surveiller(1); });
      }
    }
  }

  // Le loup blanc : à la lisière de la forêt, un loup de la meute rôde, le blanc un pas derrière lui, déguisé en loup bleu comme les autres, figé comme une statue dès que l'autre se retourne. L'autre rentre dans la forêt ; lui s'ébroue, ses poils bleus tombent, il est blanc, et il le suit ; les yeux jaunes s'éteignent, les bleus restent, et le blanc revient seul. Toujours la même scène, qu'il trahisse quelqu'un ou non.
  // L'autre version : un, deux, trois, soleil. L'autre se retourne à chaque pas ; la dernière fois, il lui rentre dedans.
  function trahir(vite, drole) {
    var A = TRAITRE[plan], S = plateau(A.nuit), N = A.noir, U = A.vue, a = S.a, B = A.bois, bouge = !calme && !!S.g.animate, w = bete(S, "loup-blanc", A.h, A.fin[1], { face: [27, 29, 30, 31, 32, 33, 34, 35, 37], trois: [26, 28], pas: "rode" }), haut = w.haut, v, jaunes, bleus, retour = B.slice().reverse();
    S.la = function () { return sortie === S; }; ombres.className = "secret bois"; S.g.firstChild.style.display = "none";
    // ses yeux glissent d'un côté, de l'autre, et il montre les crocs
    function surveiller(n) { w.respirer(); a(1500 + n * 430 % 1100, function () { guigner(S, w, function () { surveiller(n + 1); }); }); }
    S.fuir = function () { if (!bouge) return 0; S.part = true; w.mine(0); if (v) v.d.style.display = "none"; w.aller(retour.slice(0, -1), 85, function () { w.partir(300); w.aller([B[0]], 120); }); return 2700; };
    if (!bouge || vite) { w.place(A.fin); w.mine(12); camera(S, U[0], U[1], U[2], 1); if (bouge) surveiller(0); return; }
    deguiser(true); v = bete(S, null, A.h, A.fin[1], { face: [], trois: [] }); jaunes = yeuxA(S, "yeux.svg", A.yeux[0][0], A.yeux[0][1], A.yeux[0][2], .4); bleus = yeuxA(S, "yeux-bleus.svg", A.yeux[1][0], A.yeux[1][1], A.yeux[1][2], .4);
    v.place(B[0]); w.place(B[0]); w.d.style.opacity = 0; v.mine(0); w.mine(0); v.sens(true); w.sens(true); v.paraitre(700);
    a(100, function () { camera(S, U[0], U[1], U[2], 1700); }); a(150, function () { v.aller(B.slice(1), A.lent, function () { pas(0); }); }); a(1050, function () { w.paraitre(600); w.aller(B.slice(1, -1), A.lent); });
    // déguisé en loup de la meute : le corps et la queue de la meute, et sa tête repeinte en bleu, posés sur les siennes (elles sont déjà chargées quand il se dévoile)
    function deguiser(oui) {
      if (oui) {
        w.bleu = [w.peau.cloneNode()]; w.blanc = [w.peau]; w.bleu[0].src = "decor/vie/meute.png"; w.peau.parentNode.insertBefore(w.bleu[0], w.peau.nextSibling);
        [[w.q, "meute-queue.png"], [w.t, "loup-cache-tete.png"]].forEach(function (c) { var P = c[0], d = document.createElement("div"), i = P.i, b = i.cloneNode(); d.style.cssText = i.style.cssText; d.style.position = "absolute"; d.style.left = d.style.top = 0; P.d.insertBefore(d, i); d.appendChild(i); b.src = "decor/vie/" + c[1]; d.appendChild(b); [i, b].forEach(function (e) { e.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%"; }); P.i = d; w.bleu.push(b); w.blanc.push(i); });
      }
      w.bleu.forEach(function (e) { e.style.opacity = oui ? 1 : 0; }); w.blanc.forEach(function (e) { e.style.opacity = oui ? 0 : 1; });
    }
    // seul, il s'ébroue comme un chien mouillé : ses poils bleus volent, retombent par terre, et il est blanc
    function touffes(n, fort) {
      var X = w.pos[0] * L / 100, Y = w.pos[1] * H / 100, i, e, c, u, z, k;
      for (i = 0; i < n; i++) {
        e = boite("poil bleu", S.scene); c = haut * (.07 + i % 4 * .022); u = ((i * 7 + fort) % n / (n - 1) - .5) * 2; z = haut * (.25 + (i * 5 % 9) / 9 * 1.35); k = haut * (.5 + (i * 3 % 7) / 7 * .75) * fort; e.style.width = c + "px"; e.style.height = c * 1.9 + "px"; e.style.left = X + "px"; e.style.top = Y + "px"; e.style.zIndex = Math.round(w.pos[1]) + (i % 3 ? 1 : 0);
        anime(e, [{ transform: "translate(-50%,-50%) translate(" + u * haut * .3 + "px," + -z + "px) rotate(" + i * 50 + "deg) scale(.3)", opacity: 1, easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: "translate(-50%,-50%) translate(" + u * k * .8 + "px," + (-z - haut * .35) + "px) rotate(" + (i * 50 + 160) + "deg)", opacity: 1, offset: .16, easing: "ease-in-out" }, { transform: "translate(-50%,-50%) translate(" + (u * k + haut * .12) + "px," + -z * .4 + "px) rotate(" + (i * 50 + 250) + "deg)", opacity: 1, offset: .3, easing: "ease-in" }, { transform: "translate(-50%,-50%) translate(" + u * k * 1.1 + "px," + (i * 11 % 7 - 3) / 3 * haut * .1 + "px) rotate(" + (i % 2 ? 80 : 100) + "deg)", opacity: 1, offset: .44 }, { transform: "translate(-50%,-50%) translate(" + u * k * 1.1 + "px," + (i * 11 % 7 - 3) / 3 * haut * .1 + "px) rotate(" + (i % 2 ? 80 : 100) + "deg)", opacity: 1, offset: .85 }, { transform: "translate(-50%,-50%) translate(" + u * k * 1.1 + "px," + (i * 11 % 7 - 3) / 3 * haut * .1 + "px) rotate(" + (i % 2 ? 80 : 100) + "deg)", opacity: 0 }], 3600 + i % 5 * 160); menage(e, 4600);
      }
    }
    function sebrouer(fin) {
      var d = w.droite, i; w.mine(28); a(520, function () { w.corps([{ transform: "none" }, { transform: "scale(1.12,.86)" }], 260, { fill: "forwards" }); });
      a(800, function () {
        w.corps([{ transform: "scale(1.12,.86) rotate(-5deg)" }, { transform: "scale(1.04,.97) rotate(6deg)" }, { transform: "scale(1.1,.92) rotate(-6deg)" }, { transform: "scale(1.02,1) rotate(6deg)" }, { transform: "scale(1.09,.94) rotate(-6deg)" }, { transform: "scale(1.02,1) rotate(5deg)" }, { transform: "scale(1.06,.97) rotate(-3deg)" }, { transform: "none" }], 960);
        for (i = 0; i < 12; i++) (function (i) { a(i * 78, function () { w.sens(i % 2 ? d : !d); w.mine(i < 5 ? 0 : 28); if (i === 1) touffes(9, .8); if (i === 4) { deguiser(false); touffes(26, 1.25); secousse(S, .55, 420); } if (i === 8) touffes(9, 1); }); })(i);
      });
      a(1760, function () { w.sens(d); w.mine(29); w.corps([{ transform: "scale(1.12,1.12)" }, { transform: "scale(.97,.98)", offset: .5 }, { transform: "none" }], 320); }); a(2100, function () { w.gronder(520); }); a(2650, fin);
    }
    // un trajet : ils marchent au même rythme, et s'arrêtent ensemble
    function pas(i) {
      var t = 950; w.mine(0); v.mine(0); v.aller([A.tour[i]], A.lent, null, t); w.aller([A.suit[i]], A.lent, null, t);
      a(t * (i ? 1 : 1) + 60, function () { var dernier = i === A.tour.length - 1; if (drole || dernier) volteface(i, dernier); else a(120, function () { pas(i + 1); }); });
    }
    // l'autre se retourne : le blanc se fige
    function volteface(i, dernier) {
      var d = v.droite; v.i.className = w.i.className = "geste"; tete(S, v, 23, 200);
      if (drole && dernier) return tamponner(d);
      a(420, function () { tete(S, v, 0, 160); }); a(700, function () { v.sens(!d); v.sauter(5); }); a(660, function () { figer(i); });
      a(1850, function () { v.sens(d); }); a(2050, function () { w.sens(d); w.mine(28); w.gronder(260); a(260, function () { if (dernier) partir(); else pas(i + 1); }); });
    }
    function figer(i) { if (drole && i === 1) { w.mine(25); w.corps([{ transform: "translateY(-9%) rotate(-13deg)" }, { transform: "translateY(-8.5%) rotate(-14deg)", offset: .5 }, { transform: "translateY(-9%) rotate(-13deg)" }], 1350, { fill: "forwards" }); return; } w.mine(i ? 26 : 25); }   // une statue ; une fois sur trois, en plein pas
    // il ne s'arrête pas à temps
    function tamponner(d) {
      var z = d ? 1 : -1, x = v.pos[0] - z * haut * .62 / L * 100, dos = w.pos; w.mine(37); w.aller([[x, v.pos[1] + .4]], A.lent, function () {
        w.sens(d); w.mine(25); secousse(S, .5, 260); w.corps([{ transform: "none" }, { transform: "scale(.86,1.08)", offset: .2 }, { transform: "translateX(" + -z * 12 + "%) scale(1.05,.96)", offset: .6 }, { transform: "translateX(" + -z * 9 + "%)" }], 420); v.corps([{ transform: "none" }, { transform: "translateX(" + z * 14 + "%) rotate(" + z * 9 + "deg)", offset: .35 }, { transform: "none" }], 520); tete(S, v, 0, 100);
        a(620, function () { v.sens(!d); v.sauter(9); }); a(1000, function () { w.aller([dos], 120, function () { w.sens(d); w.mine(25); }); });
        a(1500, function () { tete(S, v, 14, 200); }); a(2100, function () { tete(S, v, 0, 200); }); a(2600, function () { v.sens(d); }); a(2900, function () { if (w.vie) w.vie.cancel(); w.mine(28); a(300, partir); });
      }, 430);
    }
    // l'autre rentre dans la forêt, le blanc sur ses talons
    function partir() {
      w.mine(0); v.mine(0); v.aller(A.retour.concat(retour.slice(0, -1)), 120, function () { v.partir(260); v.aller([B[0]], 150); a(300, function () { sebrouer(suivre); }); }); a(400, function () { w.respirer(); });
      function suivre() { ouvrirYeux(jaunes); w.mine(0); w.aller(A.retour.concat(retour.slice(0, -1)), 120, function () { w.partir(260); w.aller([B[0]], 150); a(500, sousBois); }); }
    }
    // dans le noir : la caméra s'enfonce entre les arbres. Le bleu glisse vers le jaune sans bruit, grossit, saute ; le jaune s'éteint ; le bleu se tourne vers nous
    function sousBois() {
      var x = A.yeux[0][0] * L / 100, y = A.yeux[0][1] * H / 100, l = A.yeux[0][2] * L / 100, P = "translateX(-42%) "; camera(S, N[0], N[1], N[2], 1100);
      a(500, function () { anime(jaunes, [{ transform: "none" }, { transform: "translateX(-16%)" }], 500); }); a(700, function () { ouvrirYeux(bleus, 320); }); a(1050, function () { anime(bleus, [{ transform: "none" }, { transform: "scaleY(.7)", offset: .2 }, { transform: P + "scale(1.2,.8)" }], 1100); });
      a(2000, function () { anime(jaunes, [{ transform: "translateX(-16%)" }, { transform: "translateX(12%)", offset: .3 }, { transform: "translateX(12%) scale(1.25,1.7)", offset: .5 }, { transform: "translateX(7%) scale(1.25,1.7)" }, { transform: "translateX(14%) scale(1.25,1.7)" }, { transform: "translateX(7%) scale(1.25,1.7)" }], 480); });
      a(2520, function () { anime(bleus, [{ transform: P + "scale(1.2,.8)" }, { transform: "translateX(-168%) scale(1.75,1.5)" }], 130, { easing: "ease-in" }); fermerYeux(jaunes, 70); if (toquerFort) toquerFort("v-attaque"); a(70, function () { secousse(S, 1, 620); gerbe(S, "poil", 22, x, y, l * 1.5, l, l * .13, 1000); }); });
      a(2700, function () { fermerYeux(bleus, 60); }); a(3500, function () { bouger(bleus, "none"); anime(bleus, [{ opacity: 0, transform: P + "scale(1.5,.05)" }, { opacity: 1, transform: P + "scale(1.5)", offset: .5 }, { opacity: 1, transform: P + "scale(1.5)" }], 520); });
      a(4350, function () { anime(bleus, [{ opacity: 1, transform: P + "scale(1.5)" }, { opacity: 1, transform: P + "scale(1.6,.75)" }], 380); }); a(5000, function () { anime(bleus, [{ opacity: 1, transform: P + "scale(1.6,.75)" }, { opacity: 0, transform: P + "scale(1.6,.04)" }], 170); camera(S, U[0], U[1], U[2], 1100); });
      a(5500, function () { w.mine(0); w.place(B[0]); w.paraitre(500); w.aller(B.slice(1).concat([A.fin]), 185, function () { w.respirer(); tete(S, w, 12, 300, true); a(450, function () { camera(S, U[0] * 1.2, U[1], U[2] + 1, 2200); w.mine(29); w.gronder(1500); }); a(1400, function () { w.mine(35); }); a(2300, function () { w.mine(12); surveiller(1); }); }); });
    }
  }
  // ---- La colère, la nuit qui suit la mort du louveteau : sa petite capuche est par terre depuis le début de la nuit. La meute ne repart pas dans la forêt : un loup voit la capuche, s'approche, les deux autres le rejoignent. Ils baissent la tête, et quand ils la relèvent ils ont les yeux rouges et les dents serrées ; ils hurlent, puis nous fixent.
  // L'autre version : l'un d'eux court partout de rage, se cogne au puits, tombe KO, et se relève vite. Rien ne dit qui était le louveteau.
  function capuche(S) {
    var P = COLERE[plan].sol, e = boite("pion", S.scene), l = MEUTE[plan].h * H / 100 * .74 * taille(P[1]), o = image("ombre-nuit.svg", e, "au-sol"), q; e.style.width = l + "px"; e.style.height = l * .78 + "px"; e.style.left = P[0] * L / 100 - l / 2 + "px"; e.style.top = P[1] * H / 100 - l * .72 + "px"; e.style.zIndex = Math.round(P[1]) + 1; e.style.opacity = 1;
    o.style.width = l + "px"; o.style.height = l * .4 + "px"; o.style.left = 0; o.style.top = l * .5 + "px"; q = image("capuche.png", e, "capuche"); q.style.width = l + "px"; q.style.left = q.style.top = 0; e.q = q; S.capuche = e; return e;
  }
  // V : la scène de la meute, encore en place ; sans elle (écran arrivé après), ils sont déjà autour de la capuche.
  function rager(vite, drole, V) {
    var A = COLERE[plan], M = MEUTE[plan], F = M.foret, N = M.nuit, h = M.h, c = h * H / 100, u0 = c * taille(A.sol[1]) * A.ecart / L * 100, LA = [[A.sol[0] + u0, A.sol[1] - .3], [A.sol[0] - u0, A.sol[1] - .3], A.fond], S = V ? { g: V.g, scene: V.scene, capuche: V.capuche } : plateau(N), a, bouge = !calme && !!S.g.animate, W = [], k, w, v;
    if (V) { sortie = S; S.a = function (ms, fn) { plustard(function () { if (sortie === S) fn(); }, ms); }; } else S.g.firstChild.style.background = "radial-gradient(" + L * N[2] + "px " + H * N[3] + "px at " + N[0] + "% " + N[1] + "%,rgba(20,2,8,0) 35%,rgba(20,2,8,.35) 72%,rgba(14,1,6,.62))";
    a = S.a; S.la = function () { return sortie === S; }; ombres.className = "secret bois"; if (!S.capuche) capuche(S);
    for (k = 0; k < 3; k++) { w = loup(h, S.scene, "loup-colere"); w.n = k; w.haut = c * taille(LA[k][1]); W.push(w); }
    function sens(w, droite) { bouger(w.s, droite ? "scaleX(-1)" : "none"); }
    function place(w, p) { w.pos = p; poser(w, p[0], p[1]); w.d.style.zIndex = Math.round(p[1]); }
    // 25 et 26 assommé (de face, de trois quarts), 27 le nez bas, les yeux fermés, 28 à 34 la rage, de profil à face, 35 à 40 il hurle, les yeux rouges
    function mine(w, n) { w.tour++; var f = n === 12 || n === 25 || n === 34; montrer(w.t, n); montrer(w.q, f ? 4 : n === 26 ? 2 : 0); w.n0 = n; w.k = f ? 12 : 0; }
    // il passe par toutes les cases de n0 à n
    function glisser(w, n, ms) { var de = w.n0, l = Math.max(1, Math.abs(n - de)), t = ++w.tour, i; function pas(i) { a(ms * i / l, function () { if (w.tour !== t) return; var c = de + (n > de ? i : -i); montrer(w.t, c); if (c > 27 && c < 35) montrer(w.q, Math.round((c - 28) * 2 / 3)); w.n0 = c; }); } for (i = 1; i <= l; i++) pas(i); }
    function corps(w, pas, ms, plus) { if (w.vie) w.vie.cancel(); w.vie = anime(w.i, pas, ms, plus || { fill: "none" }); }
    function respirer(w) { corps(w, [{ transform: "none" }, { transform: "scale(1.03,.965)" }, { transform: "none" }], 1200 + w.n * 130, { iterations: Infinity, fill: "none" }); }
    function aller(w, l, lent, fin, suite) {
      if (!suite && w.vie) { w.vie.cancel(); w.vie = null; }
      if (!l.length) { w.i.className = "geste"; return fin && fin(); }
      l = (w.fou ? [l[0]] : contourner(w.pos, l[0], h * .25)).concat(l.slice(1)); var p = l[0], dx = (p[0] - w.pos[0]) * L / 100, dy = (p[1] - w.pos[1]) * H / 100, t = (lent > 130 ? 130 : 60) + Math.sqrt(dx * dx + dy * dy * 4) / c / Math.max(.3, (taille(w.pos[1]) + taille(p[1])) / 2) * lent;
      duree(w.d, t); duree(w.o, t); if (Math.abs(dx) > 4) sens(w, dx > 0); w.i.className = lent > 130 ? "geste saute" : "geste galope"; place(w, p);
      if (w.fou) gerbe(S, "poussiere", 5, p[0] * L / 100 - dx * .5, p[1] * H / 100 - dy * .5, w.haut * .7, w.haut * .2, w.haut * .16, 520);
      plustard(function () { if (S.la() || S.part) aller(w, l.slice(1), lent, fin, 1); }, t);
    }
    // la rage : il relève la tête, les yeux rouges, les dents serrées, et se tend vers l'avant en tremblant à peine
    function rage(w, ms) { mine(w, 28); var P = [{ transform: "none" }], i, m = Math.round(ms / 70); for (i = 1; i < m; i++) P.push({ transform: "translateX(" + (i % 2 ? -.8 : .8) + "%) scale(" + (1 + .04 * Math.min(1, i / 4)) + "," + (1 - .05 * Math.min(1, i / 4)) + ")" }); P.push({ transform: "none" }); corps(w, P, ms, { fill: "none", easing: "linear" }); }
    function menacer(w, n) { respirer(w); a(1500 + (n * 410 + w.n * 730) % 1500, function () { glisser(w, [32, 31, 33][w.n], 300); a(900, function () { glisser(w, 34, 340); }); a(1700, function () { menacer(w, n + 1); }); }); }
    function fin() { W.forEach(function (w, i) { a(i * 140, function () { glisser(w, 34, 380); menacer(w, i); }); }); }
    S.fuir = function () {
      if (!bouge) return 0; S.part = true;
      W.forEach(function (w) { w.fou = false; if (w.vie) w.vie.cancel(); mine(w, 28); aller(w, F, 70, function () { w.d.style.opacity = 0; }); }); return 2500;
    };
    if (!V || !bouge || vite) { if (V) V.gens.forEach(function (o) { S.scene.removeChild(o.d); }); W.forEach(function (w, i) { place(w, LA[i]); mine(w, 34); if (bouge) menacer(w, i); }); return; }
    // les mêmes loups, au même endroit, avec leurs têtes de colère en plus
    W.forEach(function (w, i) { v = V.gens[i]; v.tour++; place(w, v.pos); sens(w, v.droite); w.k = v.k; montrer(w.t, v.k); montrer(w.q, v.k < 13 ? Math.round(v.k / 3) : 0); S.scene.removeChild(v.d); respirer(w); });
    var arrives = 0;
    function arriver(w, i) { sens(w, i === 1); respirer(w); if (i === 1) tete(S, w, 23, 300); else mine(w, 21); if (++arrives === 3) a(450, pleurer); }
    function voir(w, ms) { tete(S, w, 0, ms, true); sens(w, A.sol[0] > w.pos[0]); }
    // le deuxième la voit, sursaute, et s'approche tout doucement ; les autres tournent la tête, puis viennent
    a(450, function () { voir(W[1], 280); });
    a(800, function () { corps(W[1], [{ transform: "none" }, { transform: "translateY(-10%) scale(.95,1.07)", offset: .3 }, { transform: "scale(1.06,.93)", offset: .7 }, { transform: "none" }], 420); });
    a(1500, function () { aller(W[1], [LA[1]], 170, function () { arriver(W[1], 1); }); });
    [0, 2].forEach(function (i) { a(1250 + i * 120, function () { voir(W[i], 300); }); a(2100 + i * 200, function () { aller(W[i], [LA[i]], 120, function () { arriver(W[i], i); }); }); });
    // le nez bas, les yeux fermés ; le premier la pousse du museau, elle ne bouge plus. Quand ils relèvent la tête, ils ont les yeux rouges.
    function pleurer() {
      W.forEach(function (w, i) { a(i * 140, function () { mine(w, 27); }); });
      a(450, function () { corps(W[1], [{ transform: "none" }, { transform: "translateX(-9%) rotate(-3deg)", offset: .45 }, { transform: "none" }], 720); anime(S.capuche.q, [{ transform: "none" }, { transform: "translateX(9%) rotate(7deg)", offset: .5 }, { transform: "rotate(-2deg)", offset: .8 }, { transform: "none" }], 800, { fill: "none" }); });
      W.forEach(function (w, i) { a(1450 + i * 170, function () { rage(w, 1100); }); }); a(2750, drole ? folie : hurler);
    }
    function hurler() {
      W.forEach(function (w, i) { a(i * 210, function () { mine(w, 35); glisser(w, 40, 420); corps(w, [{ transform: "none" }, { transform: "scale(.96,1.07) rotate(2deg)", offset: .2 }, { transform: "scale(.97,1.05) rotate(1deg)", offset: .85 }, { transform: "none" }], 2500 - i * 150); anime(w.t.d, [{ transform: "none" }, { transform: "rotate(3deg)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(3deg)" }, { transform: "none" }], 2400, { fill: "none" }); }); });
      if (toquerFort) toquerFort("hurlement"); a(2750, function () { W.forEach(function (w, i) { a(i * 90, function () { glisser(w, 35, 260); a(300, function () { mine(w, 28); }); }); }); }); a(3500, fin);
    }
    // le troisième ne se contient plus : il court partout, fonce sans regarder, et le puits l'arrête net
    function folie() { var w = W[2]; respirer(W[0]); respirer(W[1]); w.fou = true; aller(w, A.course, 62, function () { choc(w); }); }
    function regarder(n) { [W[0], W[1]].forEach(function (w) { sens(w, true); mine(w, n); }); }
    function choc(w) {
      var x = w.pos[0] * L / 100, y = w.pos[1] * H / 100, u = w.haut, z = w.pos[0] > PUITS[plan][1] ? -1 : 1, KO = "translate(6%,-30%) rotate(82deg)"; w.i.className = "geste"; mine(w, 26); if (toquerFort) toquerFort("cogne");
      gerbe(S, "poussiere", 9, x + z * u * .5, y - u * .5, u * .8, u * .4, u * .17, 600);
      // il s'écrase, chancelle, et tombe à la renverse
      corps(w, [{ transform: "translateX(-6%) scale(.76,1.14)" }, { transform: "rotate(9deg)", offset: .2 }, { transform: "rotate(3deg)", offset: .42, easing: "ease-in" }, { transform: "translate(6%,-30%) rotate(86deg)", offset: .74, easing: "ease-out" }, { transform: "translate(6%,-38%) rotate(77deg)", offset: .86, easing: "ease-in" }, { transform: KO }], 900, { fill: "forwards", easing: "ease-out" });
      a(330, function () { mine(w, 25); }); a(650, function () { gerbe(S, "poussiere", 8, x - z * u * .7, y, u * 1.3, u * .18, u * .17, 560); });
      a(150, function () { regarder(0); });
      a(820, function () { var e = boite("etoiles", w.s), i, s; e.style.left = w.i.offsetWidth * TAILLE["loup-colere"][1] + c * 1.2 + "px"; e.style.top = c * .12 + "px"; for (i = 0; i < 4; i++) { s = image("etoile.svg", e); s.style.width = s.style.height = c * .16 + "px"; s.style.webkitAnimationDelay = s.style.animationDelay = -i * .25 + "s"; s.style.setProperty("--l", c * .42 + "px"); } menage(e, 1150); });
      // il se relève d'un bond, se secoue, et revient à sa place l'air de rien
      a(2000, function () { mine(w, 27); corps(w, [{ transform: KO, easing: "ease-in" }, { transform: "translate(0,-16%) rotate(-8deg) scale(.95,1.07)", offset: .4 }, { transform: "scale(1.08,.9)", offset: .55 }, { transform: "rotate(-8deg)", offset: .66 }, { transform: "rotate(8deg)", offset: .77 }, { transform: "rotate(-5deg)", offset: .88 }, { transform: "none" }], 720); });
      a(2800, function () { w.fou = false; mine(w, 0); aller(w, A.retour.concat([LA[2]]), 120, function () { sens(w, false); mine(w, 28); a(200, function () { sens(W[0], false); mine(W[0], 28); mine(W[1], 28); }); a(650, fin); }); });
    }
  }
  // ---- Le garde et Cupidon
  // La caméra : elle s'approche (k fois) du point x, y du village, en %, qui reste à sa place à l'écran ; tout le décor suit, pas le texte. k = 1 : elle revient. rentrer() la ramène toujours.
  function camera(S, k, x, y, ms) {
    if (!ciel.animate) return; var r = ombres.style, de = getComputedStyle(ciel).transform, X = (parseFloat(r.left) + x * L * Z / 100) * (1 - k), Y = (parseFloat(r.top) + y * H * Z / 100) * (1 - k), a = S.film; ciel.style.transformOrigin = "0 0";
    X = Math.min(0, Math.max(ciel.clientWidth * (1 - k), X)); Y = Math.min(0, Math.max(ciel.clientHeight * (1 - k), Y)); S.vue = { k: k, x: x, y: y, X: X, Y: Y };
    S.film = anime(ciel, [{ transform: de === "none" ? "translate(0,0) scale(1)" : de }, { transform: "translate(" + X + "px," + Y + "px) scale(" + k + ")" }], ms || 1); if (a) a.cancel();
  }
  // Tout l'écran tremble sous un choc. "f" : la force, de 0 à 1.
  function secousse(S, f, ms) {
    if (!ciel.animate) return; var v = S.vue || { k: 1, X: 0, Y: 0 }, l = ciel.clientWidth, h = ciel.clientHeight, k = Math.max(v.k, 1.03), X = v.k < 1.03 ? l * -.015 : v.X, Y = v.k < 1.03 ? h * -.015 : v.Y, P = [], n = Math.round(ms / 45), i, m = Math.min(l, h) * .014 * f;
    for (i = 0; i < n; i++) P.push({ transform: "translate(" + (X + (i % 2 ? 1 : -1) * m * (1 - i / n)) + "px," + (Y + (i % 3 - 1) * m * (1 - i / n)) + "px) scale(" + k + ")" });
    P.push({ transform: "translate(" + v.X + "px," + v.Y + "px) scale(" + v.k + ")" }); anime(ciel, P, ms, { fill: "none", easing: "linear" });
  }
  // Sans rond de lumière (N vide) : une scène de jour. Les passants du jour s'effacent, et les ombres sont celles du soleil.
  function plateau(N, forme) {
    var g = boite("appel", ombres), sombre = boite("penombre", g), S = sortie = { g: g, scene: boite("sc", g) }; faits.push(g); g.style.width = L + "px"; g.style.height = H + "px"; ombres.className = "secret"; S.jour = !N; S.la = function () { return sortie === S; }; if (!N) toile.className = "desert";
    if (N) sombre.style.background = "radial-gradient(" + L * N[2] + "px " + H * N[3] + "px at " + N[0] + "% " + N[1] + "%,rgba(9,7,32,0) 30%,rgba(9,7,32,.36) 72%,rgba(9,7,32,.6))"; S.a = function (ms, fn) { plustard(function () { if (sortie === S) fn(); }, ms); }; S.a(40, function () { g.className = "appel la"; }); return S;
  }
  // Un pion fait d'une planche : voir(p, k) montre la case k. La planche entière est calée sur ses pieds.
  function acteur(nom, h, parent) {
    var F = ACTEURS[nom], d = boite("pion p-" + nom, parent), o = image(sortie && sortie.jour ? "ombre.svg" : "ombre-nuit.svg", d, "au-sol"), s = boite("sens", d), g = boite("geste", s), px = h * H / 100, c = px / (F.y - F.t), l = c * F.r, P = planche((F.planche || nom) + ".png", g, null, F.rangs || 3), pied = F.x * 100 + "% 100%", e = [d, s, g], k;
    d.style.width = l + "px"; d.style.height = c * F.y + "px"; d.style.marginLeft = -l * F.x + "px"; d.style.marginTop = -c * F.y + "px"; for (k = 0; k < 3; k++) e[k].style.webkitTransformOrigin = e[k].style.transformOrigin = pied;
    P.d.style.left = P.d.style.top = 0; P.d.style.width = l + "px"; P.d.style.height = c + "px"; o.style.width = px * .6 + "px"; o.style.height = px * .5 + "px"; o.style.left = l * F.x - px * .3 + "px"; o.style.top = c * F.y - px * .08 + "px";
    return { d: d, s: s, i: g, o: o, v: { style: {} }, P: P, F: F, l: l, c: c, px: px, k: 0 };
  }
  function voir(p, k) { p.k = k; montrer(p.P, k); if (p.lampe) { var m = p.F.mains[k]; p.lampe.style.left = m[0] * p.l / 100 + "px"; p.lampe.style.top = m[1] * p.c / 100 + "px"; } }
  function virer(S, p, k, ms) { var de = p.k, n = Math.max(1, Math.abs(k - de)), t = p.tour = (p.tour || 0) + 1, i; function pas(i) { S.a(ms * i / n, function () { if (p.tour === t) voir(p, de + (k > de ? i : -i)); }); } for (i = 1; i <= n; i++) pas(i); }
  function ronde(vite, drole) {
    var A = RONDE[plan], S = plateau(A.nuit), a = S.a, p = S.p = acteur("garde", A.h, S.scene), l = p.lampe = boite("lampe", p.i), b = boite("balance", l), halo = boite("halo-lampe", b), eteinte = image("lanterne-eteinte.png", b), feu = image("lanterne.png", b), sol = boite("sol-lampe", p.d), pos = A.entre, haut = p.px * .36;
    b.style.width = haut * .58 + "px"; b.style.height = haut + "px"; b.style.left = -haut * .29 + "px"; b.style.top = -haut * .06 + "px"; p.d.insertBefore(sol, p.d.firstChild); voir(p, 1); poser(p, pos[0], pos[1]);
    function aller(but, fin, presse) { var l = contourner(pos, but, A.h * .25), q = l[0]; if (l.length > 1) return pas(q, function () { aller(but, fin, presse); }, presse, true); pas(q, fin, presse); }
    function pas(q, fin, presse, suite) { var dx = (q[0] - pos[0]) * L / 100, dy = (q[1] - pos[1]) * H / 100, t = 200 + Math.sqrt(dx * dx + dy * dy * 4) / (p.px * taille((q[1] + pos[1]) / 2)) * (presse ? 250 : 400); p.tour = (p.tour || 0) + 1; voir(p, dx > 0 ? 11 : 1); duree(p.d, t); duree(p.o, t); p.i.className = "geste saute"; b.className = "balance va"; p.d.style.zIndex = Math.round(q[1]); poser(p, q[0], q[1]); pos = q; a(t, function () { if (!suite) { p.i.className = "geste"; b.className = "balance"; } fin(); }); }
    function veiller(n) { p.i.className = "geste repos"; b.className = "balance pend"; var u = [3, 6, 9, 6][n % 4]; virer(S, p, u, 420); a(1500 + n % 3 * 500, function () { veiller(n + 1); }); }
    function lueur(v, ms) { [feu, halo, sol].forEach(function (e) { e.style.webkitTransition = e.style.transition = "opacity " + ms + "ms"; e.style.opacity = v; }); }
    if (calme || vite) { poser(p, A.poste[0], A.poste[1]); voir(p, 6); if (!calme) veiller(1); return; }
    // sa ronde : il regarde des deux côtés, va éclairer la porte, puis se poste
    function serieux() { a(150, function () { virer(S, p, 9, 420); }); a(720, function () { virer(S, p, 3, 420); }); a(1250, function () { aller(A.porte, function () { virer(S, p, 3, 160); a(200, function () { anime(b, [{ transform: "none" }, { transform: "translateY(-28%) scale(1.15)", offset: .3 }, { transform: "translateY(-28%) scale(1.15) rotate(8deg)", offset: .7 }, { transform: "none" }], 800, { fill: "none" }); }); a(1000, function () { aller(A.poste, function () { veiller(1); }); }); }); }); }
    // l'idiot : il fait tourner sa lanterne, la lance, la rattrape, la relance trop haut, et la prend sur le casque
    function idiot() {
      var F = p.F, m0 = F.mains[6], m = F.mains[13], ox = m0[0] * p.l / 100, oy = m0[1] * p.c / 100, hx = m[0] * p.l / 100, hy = m[1] * p.c / 100, tx = F.x * p.l, h = p.px, e;
      function vers(x, y, r) { return "translate(" + x + "px," + y + "px) rotate(" + r + "deg)"; }
      virer(S, p, 6, 260); a(300, function () { anime(b, [{ transform: "rotate(0deg)" }, { transform: "rotate(-40deg)", offset: .14 }, { transform: "rotate(1080deg)" }], 1250, { fill: "none", easing: "cubic-bezier(.4,0,.5,1)" }); p.i.className = "geste repos"; });
      a(1700, function () { voir(p, 13); anime(l, [{ transform: "none", easing: "cubic-bezier(.2,.6,.5,1)" }, { transform: vers(h * .05, -h * .62, 200), offset: .5, easing: "cubic-bezier(.5,0,.8,.4)" }, { transform: vers(0, 0, 360) }], 760, { fill: "none" }); });
      a(2500, function () { anime(p.i, [{ transform: "none" }, { transform: "translateY(-9%)" }, { transform: "none" }, { transform: "translateY(-6%)" }, { transform: "none" }], 420, { fill: "none" }); });
      a(3050, function () { voir(p, 13); anime(l, [{ transform: "none", easing: "cubic-bezier(.15,.7,.5,1)" }, { transform: vers((tx - hx) * .5, -h * 1.35, 420), offset: .55, easing: "cubic-bezier(.5,0,.9,.5)" }, { transform: vers(tx - hx, F.t * p.c - hy - haut * .7, 700) }], 1050); });
      a(4100, function () {
        p.k = 14; montrer(p.P, 14); lueur(0, 90); S.g.firstChild.style.opacity = 1; anime(p.i, [{ transform: "scale(1.22,.72)" }, { transform: "scale(.93,1.08)" }, { transform: "scale(1.05,.95)" }, { transform: "none" }], 480, { fill: "none" });
        anime(l, [{ transform: vers(tx - hx, F.t * p.c - hy - haut * .7, 700), easing: "ease-out" }, { transform: vers(-h * .22, -h * .1, 860), offset: .35, easing: "ease-in" }, { transform: vers(-h * .3, F.y * p.c - hy - haut * .3, 990), offset: .75 }, { transform: vers(-h * .36, F.y * p.c - hy - haut * .3, 990) }], 700);
        e = boite("etoiles", p.i); e.style.left = tx + "px"; e.style.top = -h * .04 + "px"; for (var i = 0, s; i < 4; i++) { s = image("etoile.svg", e); s.style.width = s.style.height = h * .13 + "px"; s.style.webkitAnimationDelay = s.style.animationDelay = -i * .25 + "s"; s.style.setProperty("--l", h * .3 + "px"); } menage(e, 1500);
        anime(p.s, [{ transform: "none" }, { transform: "rotate(7deg)" }, { transform: "rotate(-7deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], 1500, { fill: "none" });
      });
      // il la ramasse, la rallume, vérifie que personne n'a rien vu, et file
      a(5650, function () { voir(p, 6); anime(l, [{ transform: vers(hx - ox - h * .36, F.y * p.c - oy - haut * .3, 270) }, { transform: "rotate(360deg)" }], 260); });
      a(5950, function () { lueur(1, 60); }); a(6060, function () { lueur(.2, 60); }); a(6180, function () { lueur(1, 120); }); a(6300, function () { virer(S, p, 1, 220); }); a(6800, function () { virer(S, p, 11, 380); }); a(7450, function () { aller(A.poste, function () { veiller(1); }, true); });
    }
    a(80, function () { aller(A.milieu, drole ? idiot : serieux); });
  }
  function amour(vite, drole) {
    var A = AMOUR[plan], T = A.toit, S = plateau(A.nuit), a = S.a, bat = 0, ici = drole ? T.a : A.chemin[0], h, p, loin, sautille = 0, lent = 1; if (calme || vite) return;
    // là-haut, il passe sous la pénombre, et le toit le cache
    if (drole) { loin = boite("sc", S.g); S.g.insertBefore(loin, S.g.firstChild); loin.style.left = loin.style.top = 0; loin.style.width = L + "px"; loin.style.height = H + "px"; loin.style.webkitClipPath = loin.style.clipPath = "polygon(" + T.devant.map(function (q) { return q[0] + "% " + q[1] + "%"; }).join(",") + ")"; }
    p = S.p = acteur("cupidon", A.h, loin || S.scene); h = p.px * (drole ? T.k : taille(A.chemin[5][1]));
    p.arc = arc();
    function ou(q, k, r) { return "translate3d(" + q[0] * L / 100 + "px," + q[1] * H / 100 + "px,0) scale(" + k + ") rotate(" + (r || 0) + "deg)"; }
    function cote(v) { bouger(p.s, v > 0 ? "scaleX(-1)" : "none"); }
    function pose(n) { bat++; voir(p, n); }
    // une suite de poses qui tourne en boucle, jusqu'à la suivante
    function jouer(l, ms) { var t = ++bat, i = 0; (function pas() { if (bat !== t || sortie !== S) return; voir(p, l[i++ % l.length]); plustard(pas, ms); })(); }
    function boiter(ms, l) { jouer(l || [11, 12], ms); }
    function calmer() { jouer([2, 1, 0, 1, 2, 3, 4, 3, 2, 2, 15, 2, 1, 1, 2, 3, 3, 2], 85); }   // ses ailes battent doucement, il cligne des yeux
    function voler() { jouer([2, 1, 0, 1, 2, 3, 4, 3], 45); }
    // son corps respire tout le temps ; il se penche, s'écrase et rebondit autour de son socle
    function corps(pas, ms, plus) { if (p.vie) p.vie.cancel(); p.vie = anime(p.P.d, pas, ms, plus || { fill: "none" }); }
    function respirer() { corps([{ transform: "none" }, { transform: "scale(1.025,.965)" }, { transform: "none" }], 900, { iterations: Infinity, fill: "none" }); }
    function vivant() { p.P.d.style.webkitTransformOrigin = p.P.d.style.transformOrigin = p.F.x * 100 + "% " + p.F.y * 100 + "%"; respirer(); }
    function coeurs(n) { for (var i = 0; i < n; i++) (function (i) { a(i * 130, function () { var v = image("coeur.svg", drole && ici === T.a ? loin : S.scene, "petit-coeur"), x = ici[0] * L / 100, y = ici[1] * H / 100 - h * 1.02, q = (i - (n - 1) / 2) * h * .2; v.style.width = v.style.height = h * (.12 + i % 2 * .05) + "px"; anime(v, [{ transform: "translate(" + x + "px," + y + "px) scale(.2)", opacity: 0 }, { transform: "translate(" + (x + q) + "px," + (y - h * .22) + "px) scale(1)", opacity: 1, offset: .35 }, { transform: "translate(" + (x + q * 1.5) + "px," + (y - h * .55) + "px) scale(.7) rotate(" + q / h * 60 + "deg)", opacity: 0 }], 900, { easing: "ease-out" }); menage(v, 950); }); })(i); }
    // il se retourne en passant par la face, au lieu de basculer d'un coup
    function volteface(v) { pose(22); a(70, function () { pose(16); }); a(150, function () { cote(v); pose(16); }); a(220, function () { pose(22); }); a(300, calmer); }
    function clin() { pose(16); a(160, function () { pose(17); }); corps([{ transform: "none" }, { transform: "rotate(-4deg) scale(1.03,.97)", offset: .4 }, { transform: "none" }], 480); a(490, respirer); }
    function content() { repos(); jouer([18, 19], 80); coeurs(4); corps([{ transform: "none" }, { transform: "scale(1.08,.9)", offset: .12 }, { transform: "rotate(-5deg) scale(.96,1.06)", offset: .3 }, { transform: "scale(1.08,.9)", offset: .5 }, { transform: "rotate(5deg) scale(.96,1.06)", offset: .75 }, { transform: "none" }], 620); a(640, respirer); anime(p.i, [{ transform: "none" }, { transform: "translateY(-8%)" }, { transform: "none" }, { transform: "translateY(-5%)" }, { transform: "none" }], 460, { fill: "none" }); }
    // il avance par petits bonds, comme tous les pions du village
    function marcher(l, fin, droit) {
      if (!l.length) sautille = 0; if (!l.length) { p.i.className = "geste"; if (!droit) calmer(); return fin && fin(); }
      if (!droit) { l = contourner(ici, l[0], A.h * .25).concat(l.slice(1)); if (!sautille) { sautille = 1; voler(); } } var q = l[0], dx = (q[0] - ici[0]) * L / 100, dy = (q[1] - ici[1]) * H / 100, t = 120 + Math.sqrt(dx * dx + dy * dy * 4) / (p.px * taille((q[1] + ici[1]) / 2)) * A.pas; t *= lent;
      cote(dx > 0 ? 1 : -1); duree(p.d, t); duree(p.o, t); p.i.className = "geste saute"; p.d.style.zIndex = Math.round(q[1]); poser(p, q[0], q[1]); ici = q; a(t, function () { marcher(l.slice(1), fin, droit); });
    }
    // son arc flotte devant lui et tourne autour de sa poignée : l'angle vient du départ de la flèche, il pointe donc toujours là où elle va
    function arc() {
      var b = boite("arc", p.i), w = p.px * .62, s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), f, g = { b: b, r: 16, y: .4 };
      function trait(c, l, t) { var q = document.createElementNS("http://www.w3.org/2000/svg", "path"); q.setAttribute("fill", "none"); q.setAttribute("stroke", c); q.setAttribute("stroke-width", l); q.setAttribute("stroke-linecap", "round"); if (t) q.setAttribute("d", t); s.appendChild(q); return q; }
      b.style.width = b.style.height = w + "px"; s.setAttribute("viewBox", "-60 -60 120 120"); s.style.width = s.style.height = w + "px"; b.appendChild(s);
      g.corde = trait("#c3b6bd", 1.5); trait("#74503c", 5.5, "M7-42C-14-38-25-20-25 0S-14 38 7 42");
      f = image("fleche.png", b); f.style.width = w * 106 / 120 + "px"; f.style.height = w * 106 / 120 / 3.62 + "px"; f.style.top = w / 2 - w * 106 / 120 / 7.24 + "px";
      g.la = function (r, y) { return "translate(" + (p.F.x * p.l - p.px * .42 - w / 2) + "px," + (p.F.y * p.c - p.px * y - w / 2) + "px) rotate(" + r + "deg)"; };
      g.tourner = function (r, y, ms) { anime(b, [{ transform: g.la(g.r, g.y) }, { transform: g.la(r, y) }], ms); g.r = r; g.y = y; };
      g.tendre = function (t, avec) { var n = 7 + t * 33; g.corde.setAttribute("d", "M7-42L" + n + " 0L7 42"); f.style.opacity = avec ? 1 : 0; f.style.left = (n - 46) / 120 * w + "px"; };
      bouger(b, g.la(g.r, g.y)); g.tendre(0); return g;
    }
    function decocher(R) {
      var c = [(R.f[0][0] + R.f[2][0]) / 2 * L / 100, (R.f[0][1] + R.f[2][1]) / 2 * H / 100], x = ici[0] * L / 100 + R.cote * h * .42, y = ici[1] * H / 100 - h * .56, dx = c[0] - x, dy = c[1] - y, mx = x + dx / 2, my = y + dy / 2 - Math.sqrt(dx * dx + dy * dy) * .09, n = Math.sqrt((mx - x) * (mx - x) + (my - y) * (my - y)), r = Math.atan2(my - y, (mx - x) * -R.cote) * 57.3 - 180, i;
      if (r < -180) r += 360; cote(R.cote); corps([{ transform: "none" }, { transform: "rotate(3deg) scale(1.03,.96)", offset: .3 }, { transform: "rotate(8deg) scale(.98,1.02)", offset: .69 }, { transform: "rotate(-9deg) scale(1.05,.94)", offset: .78 }, { transform: "rotate(4deg) scale(.98,1.03)", offset: .88 }, { transform: "none" }], 1200); a(1210, respirer); p.arc.tourner(r, .56, 340); a(130, function () { pose(r > 48 ? 7 : r > 14 ? 6 : r > -10 ? 5 : r > -32 ? 8 : 9); });
      for (i = 0; i <= 10; i++) (function (t) { a(300 + t * 400, function () { p.arc.tendre(t * (2 - t), true); }); })(i / 10);
      a(840, function () { [0, .14, -.1, .07, -.04, 0].forEach(function (t, i) { a(i * 45, function () { p.arc.tendre(t); }); }); jouer([0, 2, 4, 2], 40); a(330, function () { pose(2); }); lancer(R, x + (mx - x) / n * h * .067, y + (my - y) / n * h * .067, c, mx, my); });
    }
    function repos() { calmer(); p.arc.tourner(16, .4, 260); }
    // la flèche part de x, y, suit sa courbe et allume la vitre en rose
    function lancer(R, x, y, c, mx, my) {
        var F = R.f, e = boite("fleche", S.scene), l = h * .55, s, k, v, pas = [], u, r, avant;
        e.style.width = l + "px"; e.style.height = l / 3.62 + "px"; image("fleche.png", e);
        for (k = 0; k <= 12; k++) { u = k / 12; r = Math.atan2(2 * (1 - u) * (my - y) + 2 * u * (c[1] - my), 2 * (1 - u) * (mx - x) + 2 * u * (c[0] - mx)) * 57.3 + 180; if (k) { while (r - avant > 180) r -= 360; while (r - avant < -180) r += 360; } avant = r; pas.push({ opacity: 1, transform: "translate(" + ((1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * c[0] - l / 2) + "px," + ((1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * c[1] - l / 7.24) + "px) rotate(" + r + "deg) scale(" + (1 - u * .35) + ")" }); }
        anime(e, pas, 560, { easing: "linear" }); menage(e, 570);
        a(560, function () {
          if (toquerFort) toquerFort("fouh"); s = dessin(S.scene, "portes rosee"); trace(s, "rose", F); anime(s, [{ opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: .85, offset: .6 }, { opacity: 0 }], 2100); menage(s, 2200);
          v = boite("halo-rose", S.scene); k = L * (plan === "tv" ? .08 : .2); v.style.width = v.style.height = k * 2 + "px"; v.style.left = c[0] - k + "px"; v.style.top = c[1] - k + "px"; anime(v, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.15)", offset: .1 }, { opacity: .7, transform: "scale(1)", offset: .4 }, { opacity: 0, transform: "scale(1.1)" }], 2100); menage(v, 2200);
          v = image("coeur-flash.svg", S.scene, "petit-coeur"); k *= .95; v.style.width = v.style.height = k * 2 + "px"; r = "translate(" + (c[0] - k) + "px," + (c[1] - k) + "px) "; anime(v, [{ opacity: 0, transform: r + "scale(.2)" }, { opacity: .95, transform: r + "scale(1.12)", offset: .09 }, { opacity: .85, transform: r + "scale(1)", offset: .2 }, { opacity: .55, transform: r + "scale(1.04)", offset: .6 }, { opacity: 0, transform: r + "scale(1.25)" }], 1700); menage(v, 1800);
          for (k = 0; k < 6; k++) { v = image("coeur.svg", S.scene, "petit-coeur"); v.style.width = v.style.height = h * (.13 + k % 3 * .045) + "px"; anime(v, [{ transform: "translate(" + c[0] + "px," + c[1] + "px) scale(.2)", opacity: 1 }, { transform: "translate(" + (c[0] + (k - 2.5) * h * .2) + "px," + (c[1] - h * (.38 + k % 2 * .16)) + "px) scale(1) rotate(" + (k - 2) * 12 + "deg)", opacity: 1, offset: .5 }, { transform: "translate(" + (c[0] + (k - 2.5) * h * .26) + "px," + (c[1] - h * (.8 + k % 2 * .24)) + "px) scale(.8)", opacity: 0 }], 1300 + k * 90, { easing: "ease-out" }); menage(v, 1900); }
        });
    }
    vivant();
    if (!drole) { // sous l'arbre : il arrive en sautillant, tire, nous fait un clin d'oeil, tire en face, saute de joie et repart
      // il sort de derrière la maison de gauche, comme la sorcière : on voit d'abord dépasser son arc et sa tête, il regarde, puis il vient
      S.scene.style.webkitClipPath = S.scene.style.clipPath = APPELS[plan].sorciere.mur; voir(p, 2); poser(p, ici[0], ici[1]); cote(1); lent = 1.7;
      a(500, function () { marcher([A.chemin[1]], function () { calmer(); a(420, function () { marcher([A.chemin[2]], function () { S.scene.style.webkitClipPath = S.scene.style.clipPath = "none"; lent = 1; voler(); marcher(A.chemin.slice(3), function () { calmer();
        a(200, function () { volteface(-1); }); a(620, function () { decocher(A.tirs[0]); }); a(1850, function () { repos(); clin(); }); a(2380, function () { volteface(1); }); a(2720, function () { decocher(A.tirs[1]); }); a(4150, content); a(4850, function () { volteface(-1); }); a(5200, function () { marcher(A.retour, function () { p.d.style.opacity = 0; }); });
      }, true); }, true); }); }, true); }); return;
    }
    // sur le toit : il se montre, tire ses deux flèches, saute de joie, et glisse
    var g = h / H * 100, x = h / L * 100; p.o.style.opacity = 0; cote(-1); voler(); bouger(p.d, ou([ici[0], ici[1] + g], T.k));
    a(200, function () { anime(p.d, [{ transform: ou([ici[0], ici[1] + g], T.k) }, { transform: ou([ici[0], ici[1] - g * .1], T.k), offset: .7 }, { transform: ou(ici, T.k) }], 520); });
    a(740, function () { clin(); }); a(1300, function () { decocher(T.tirs[0]); }); a(2500, repos); a(2650, function () { if (T.tirs[1].cote !== T.tirs[0].cote) volteface(T.tirs[1].cote); }); a(3000, function () { decocher(T.tirs[1]); }); a(4350, content);
    // il perd l'équilibre, bat des ailes comme un fou, reste un instant en l'air, comprend, et tombe derrière la maison
    a(5000, function () {
      function en(dx, dy, r, k) { return ou([ici[0] + x * dx, ici[1] + g * dy], T.k * (k || 1), r); }
      jouer([20, 21], 60); corps([{ transform: "none" }], 10); anime(p.arc.b, [{ transform: p.arc.la(16, .4), opacity: 1 }, { transform: p.arc.la(-60, .75), opacity: 1, offset: .35 }, { transform: p.arc.la(-230, -.5), opacity: 0 }], 750, { easing: "ease-in" });
      anime(p.d, [{ transform: en(0, 0, 0) }, { transform: en(-.05, 0, -13), offset: .13 }, { transform: en(.06, .01, 15), offset: .28 }, { transform: en(-.04, .02, -17), offset: .43 }, { transform: en(.1, -.2, 12, .98), offset: .62 }, { transform: en(.13, -.34, -4, .97), offset: .8 }, { transform: en(.13, -.34, 0, .97) }], 1500);
      a(1430, function () { pose(28); });
      a(1850, function () { pose(10); anime(p.d, [{ transform: en(.13, -.34, 0, .97) }, { transform: en(.13, -.4, 4, .97), offset: .22 }, { transform: en(.17, 1.6, 60, .88) }], 430, { easing: "ease-in" }); });
    });
    // il s'écrase derrière : tout tremble un petit coup, un peu de poussière et trois étoiles montent de derrière le toit
    a(7300, function () {
      var u = (ici[0] + x * .1) * L / 100, z = (ici[1] + g * .25) * H / 100, i, e, w = L * .004; p.d.style.display = "none"; gerbe({ scene: loin }, "poussiere", 12, u, z, h * .8, h * .75, h * .34, 1000);
      anime(ciel, [{ transform: "none" }, { transform: "scale(1.012) translate(" + w + "px," + -w + "px)" }, { transform: "scale(1.012) translate(" + -w + "px," + w * .8 + "px)" }, { transform: "scale(1.006) translate(" + w * .5 + "px,0)" }, { transform: "none" }], 360, { fill: "none", easing: "linear" });
      for (i = 0; i < 3; i++) { e = image("etoile.svg", loin, "petit-coeur"); e.style.width = e.style.height = h * .2 + "px"; anime(e, [{ opacity: 0, transform: "translate(" + u + "px," + z + "px) scale(.3)" }, { opacity: 1, transform: "translate(" + (u + (i - 1) * h * .32) + "px," + (z - h * (.75 + i % 2 * .2)) + "px) scale(1) rotate(" + (i - 1) * 60 + "deg)", offset: .4 }, { opacity: 0, transform: "translate(" + (u + (i - 1) * h * .42) + "px," + (z - h * (.6 + i % 2 * .2)) + "px) scale(.7) rotate(" + (i - 1) * 120 + "deg)" }], 1200 + i * 60, { easing: "ease-out" }); menage(e, 1700); }
    });
    // il ressort à pied par le coin de la même maison ("mur" : ce qui dépasse du mur), en fait le tour en boitant, et vient vers nous
    a(7900, function () {
      var C = boite("sc", S.scene), m = "polygon(" + A.mur.map(function (q) { return q[0] + "% " + q[1] + "%"; }).join(",") + ")"; C.style.left = C.style.top = 0; C.style.width = L + "px"; C.style.height = H + "px"; C.style.webkitClipPath = C.style.clipPath = m;
      p = S.p = acteur("cupidon", A.h, C); ici = A.tour[0]; h = p.px * taille(A.tour[2][1]); poser(p, ici[0], ici[1]); cote(-1); boiter(170, [23, 24]); C.style.zIndex = 60; lent = 2; p.d.offsetWidth; // sa place de départ est prise en compte avant qu'il bouge : sinon il apparaît d'un coup
      // la tête d'abord, encore sonné, puis tout entier
      a(150, function () { marcher([A.tour[1]], function () { pose(13); a(420, function () { boiter(170, [23, 24]); marcher([A.tour[2]], function () {
        lent = 1.25; C.style.webkitClipPath = C.style.clipPath = "none"; pose(27); h = p.px * taille(ici[1]); etoiler(p, .02); a(230, function () { pose(13); }); a(460, function () { pose(27); });
        a(700, function () { boiter(170, [25, 26]); marcher(A.tour.slice(3), function () {
          h = p.px * taille(ici[1]); cote(-1); [13, 27, 13, 27].forEach(function (n, i) { a(i * 130, function () { pose(n); }); }); a(560, function () { pose(14); corps([{ transform: "none" }, { transform: "scale(1.1,.86)", offset: .3 }, { transform: "scale(.96,1.07)", offset: .6 }, { transform: "none" }], 420); });
          a(1250, function () { boiter(130); p.i.className = "geste saute presse"; p.o.style.opacity = 0; p.d.style.zIndex = 98; anime(p.d, [{ transform: ou(ici, taille(ici[1])) }, { transform: ou(A.sortie, 3.1) }], 1300, { easing: "cubic-bezier(.5,0,.9,.7)" }); menage(p.d, 1350); });
        }, true); });
      }, true); }); }, true); });
    });
    function etoiler(p, y) { var e = boite("etoiles", p.i), i, s; e.style.left = p.F.x * p.l + "px"; e.style.top = p.px * y + "px"; for (i = 0; i < 4; i++) { s = image("etoile.svg", e); s.style.width = s.style.height = p.px * .13 + "px"; s.style.webkitAnimationDelay = s.style.animationDelay = -i * .25 + "s"; s.style.setProperty("--l", p.px * .3 + "px"); } menage(e, 800); }
  }
  // Le tir : le coup part, son chapeau tombe, un villageois s'écroule, puis lui. "rateDabord" : son fusil s'enraye d'abord, puis part tout seul quand il tape dessus. "tard" : écran arrivé après, tout est fini.
  function tirer(S, rateDabord, tard) {
    var A = S.A, p = S.p, haut = A.h * H / 100 * taille(S.y), t = 1150, mort = null, W, k, sens, bas;
    for (k = 0; k < S.gens.length; k++) if (S.gens[k].n === touche) mort = S.gens[k];
    if (!mort) { if (!S.gens.length) return; k = S.gens.length - 1; if (touche >= 0) { S.gens[k].d.style.display = "none"; S.gens[k] = S.villageois(k, touche); } mort = S.gens[k]; } // plus de dix en vie : il prend la dernière place
    W = vers(S, mort.p[0], mort.p[1]); sens = mort.p[0] < S.x ? 1 : -1; bas = Math.min(0, (97 - mort.p[1]) * H / 100); // ceux du premier rang retombent dans l'écran
    function a(ms, fn) { plustard(function () { if (sortie === S) fn(); }, ms); }
    function son(x) { if (toquerFort) toquerFort(x); }
    S.tour = (S.tour || 0) + 1; S.asseoir(); p.i.className = "geste"; tourne(S.cou, "none", 300);
    if (calme || !S.g.animate || tard) { S.coiffe.d.style.display = "none"; regarder(S, 29); mort.i.className = "geste"; bouger(mort.i, "rotate(88deg)"); plier(mort, 16, 0); return; }
    orienter(S, W, 420); lever(S, 0, 300);
    function sursaut() { for (var k = 0; k < S.gens.length; k++) if (S.gens[k] !== mort) { S.gens[k].i.className = "geste"; plier(S.gens[k], S.gens[k].amp * 1.9, 170); (function (q) { a(330, function () { plier(q, -q.amp * .9, 420); }); a(1000, function () { plier(q, q.amp * .8, 600); }); })(S.gens[k]); anime(S.gens[k].i, [{ transform: "none" }, { transform: "translateY(-20%) rotate(7deg) scale(.97,1.05)", offset: .28 }, { transform: "scale(1.06,.9)", offset: .55 }, { transform: "rotate(5deg)" }], 520 + k % 3 * 60, { delay: 30 + k % 4 * 35, easing: "ease-out" }); } }
    function coup() {
      var b = boite("bouche", S.canon.d), r, o = S.g.getBoundingClientRect(), x, y, k, e, v, w = haut * 1.5, f = boite("feu", S.scene), T = "translate(-50%,-50%) "; b.style.left = FACE.bout[S.ou][0] + "%"; b.style.top = FACE.bout[S.ou][1] + "%"; r = b.getBoundingClientRect(); x = (r.left - o.left) / Z; y = (r.top - o.top) / Z; menage(b, 10); son("fusil"); sursaut();
      f.style.width = f.style.height = w + "px"; f.style.left = x + "px"; f.style.top = y + "px"; image("feu-face.svg", f); anime(f, [{ transform: T + "scale(.35)", opacity: 1 }, { transform: T + "scale(1.15)", opacity: 1, offset: .3 }, { transform: T + "scale(.9)", opacity: 0 }], 210, { easing: "ease-out" }); menage(f, 230);
      v = boite("eclair-tir", S.scene); anime(v, [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: .5, offset: .25 }, { opacity: 0 }], 520, { easing: "linear" }); menage(v, 560);
      for (k = 0; k < 11; k++) { e = boite("fumee", S.scene); w = haut * (.16 + k % 4 * .05); e.style.width = e.style.height = w + "px"; e.style.left = x + "px"; e.style.top = y + "px"; anime(e, [{ transform: "translate(-50%,-50%) scale(.4)", opacity: .95 }, { transform: "translate(-50%,-50%) translate(" + haut * .34 * Math.cos(k * 2.4) + "px," + haut * .22 * Math.sin(k * 2.4) + "px) scale(1.7)", opacity: .75, offset: .25 }, { transform: "translate(-50%,-50%) translate(" + haut * .6 * Math.cos(k * 2.4) + "px," + haut * (.3 * Math.sin(k * 2.4) - .35) + "px) scale(3)", opacity: 0 }], 1300 + k % 4 * 220, { easing: "ease-out" }); menage(e, 2300); }
      gerbe(S, "etincelle feu-grain", 12, x, y, haut * .7, haut * .3, haut * .06, 420);
      // le recul : le canon saute, le dos retape la pierre, la tête part en arrière
      anime(S.canon.d, [{ transform: "none" }, { transform: "translateY(-13%) rotate(" + (S.ou < 12 ? 9 : -9) + "deg) scale(.9)", offset: .16 }, { transform: "none" }], 600, { fill: "none", easing: "ease-out" }); anime(p.i, [{ transform: "none" }, { transform: "translateY(-3%) scale(1.08,.9)", offset: .14 }, { transform: "scale(.98,1.03)", offset: .45 }, { transform: "none" }], 560, { fill: "none", easing: "ease-out" }); tourne(S.cou, "translateY(-4%) rotate(" + (S.ou < 12 ? 13 : -13) + "deg)", 130); a(240, function () { tourne(S.cou, "none", 420); });
      w = L * .005; anime(ciel, [{ transform: "none" }, { transform: "scale(1.02) translate(" + w + "px," + -w + "px)", offset: .1 }, { transform: "scale(1.02) translate(" + -w + "px," + w * .8 + "px)", offset: .3 }, { transform: "scale(1.01) translate(" + w * .6 + "px," + -w * .4 + "px)", offset: .55 }, { transform: "none" }], 380, { fill: "none", easing: "linear" });
      for (k = 0; k < A.vol.length * 2; k++) { e = boite("envol", S.scene); w = H * (.022 + k % 3 * .006); y = A.vol[k % A.vol.length]; e.style.width = w * 2 + "px"; e.style.height = w + "px"; e.style.left = y[0] + k % 4 - 2 + "%"; e.style.top = y[1] + k % 3 + "%"; v = image("oiseau.svg", e, "bat"); v.style.webkitAnimationDuration = v.style.animationDuration = .13 + k % 3 * .03 + "s"; x = (y[0] > 50 ? 1 : -1) * L * (.12 + k % 5 * .07); anime(e, [{ transform: "scale(.3)", opacity: 0 }, { transform: "translate(" + x * .15 + "px," + -H * .05 + "px) scale(1)", opacity: 1, offset: .12 }, { transform: "translate(" + x + "px," + -H * (.3 + k % 4 * .07) + "px) scale(.75)", opacity: 1, offset: .8 }, { transform: "translate(" + x * 1.3 + "px," + -H * (.4 + k % 4 * .07) + "px) scale(.6)", opacity: 0 }], 2300 + k % 5 * 220, { delay: 60 + k * 35, easing: "cubic-bezier(.3,.2,.6,1)" }); menage(e, 3900); }
      chapeauTombe(); a(70, tombeMort);
    }
    // au moment du coup, le recul fait sauter son chapeau : il retombe au sol en se balançant
    function chapeauTombe() {
      var r = S.coiffe.d.getBoundingClientRect(), o = S.g.getBoundingClientRect(), w = r.width / Z, h1 = r.height / Z, c = boite("chapeau-vole", S.scene), P = [], n, u, h, x0 = (r.left - o.left) / Z, y0 = (r.top - o.top) / Z, bas = S.y * H / 100 + haut * .03, V = planche("face-chapeau.png", c, [0, 0, 100, 100], 5);
      c.style.width = w + "px"; c.style.height = h1 + "px"; montrer(V, S.ou); S.coiffe.d.style.opacity = 0;
      for (n = 0; n <= 24; n++) { u = n / 24; h = u < .25 ? -haut * .5 * (1 - Math.pow(1 - u / .25, 2)) : -haut * .5 + (bas - h1 * .92 - y0 + haut * .5) * Math.pow((u - .25) / .75, 1.5); P.push({ transform: "translate(" + (x0 + haut * (.78 * u + .16 * Math.sin(u * 12) * (1 - u) * (u > .25 ? 1 : 0))) + "px," + (y0 + h) + "px) rotate(" + (u < .25 ? -u * 200 : -50 * Math.cos((u - .25) * 14) * (1 - u)) + "deg)" }); }
      anime(c, P, 1350, { easing: "linear" }); a(1300, function () { gerbe(S, "poussiere", 5, x0 + haut * .78 + w / 2, bas, haut * .4, haut * .1, haut * .14, 450); });
    }
    // celui qu'il emporte : soufflé vers nous, au-dessus des têtes, il retombe sur le dos
    function tombeMort() {
      var h = mort.h, x = mort.p[0] * L / 100, y = mort.p[1] * H / 100; mort.i.className = "geste"; mort.o.style.opacity = 0; plier(mort, -34, 110); a(170, function () { plier(mort, 34, 320); }); a(520, function () { plier(mort, 14, 380); });
      gerbe(S, "sang", 10, x, y - h * .6, h * .6, h * .3, h * .06, 460);
      mort.d.style.zIndex = Math.max(96, Math.round(mort.p[1])); function la(x, y, r, e, ease, o) { var f = { transform: "translate(" + x + "%," + "calc(" + y + "% + " + bas + "px)) rotate(" + r + "deg) scale(" + e + ")" }; if (ease) f.easing = ease; if (o) f.offset = o; return f; }
      anime(mort.i, [{ transform: "none" }, la(8, -62, 38, 1.08, "ease-in-out", .36), la(12, -58, 66, 1.12, "ease-in", .5), la(14, 2, 96, 1.15, "ease-out", .84), la(14, -3, 86, 1.15, "ease-in", .92), la(14, 0, 90, 1.15)], 1050, { easing: "cubic-bezier(.1,.6,.4,1)" }); a(880, function () { gerbe(S, "poussiere", 10, x - sens * h * .4, y + bas, h * .8, h * .25, h * .22, 650); });
    }
    // le silence avant le coup : il retient son souffle
    if (!rateDabord) a(t, coup);
    if (rateDabord) {
      // enrayé : clic, rien ne part. Tous se sont recroquevillés, puis soufflent. Il regarde son fusil, le secoue, tape dessus... et au troisième coup il part tout seul.
      a(t, function () {
        son("enraye"); anime(S.canon.d, [{ transform: "none" }, { transform: "translateY(-3%) scale(.98)", offset: .3 }, { transform: "none" }], 160, { fill: "none" });
        S.gens.forEach(function (q) { q.i.className = "geste"; plier(q, -q.amp * 1.5, 120); anime(q.i, [{ transform: "none" }, { transform: "scale(1.09,.86)", offset: .15 }, { transform: "scale(1.09,.86)", offset: .6 }, { transform: "scale(.97,1.04)", offset: .82 }, { transform: "none" }], 900); });
      });
      a(t + 520, function () {
        tourne(S.cou, "translateY(2%) rotate(-9deg)", 260);
        S.gens.forEach(function (q, k) { plier(q, q.amp * (k % 2 ? 1.1 : -.7), 480); var e = boite("fumee", S.scene), w = q.h * .16, s = q.p[0] < S.x ? 1 : -1, x = q.p[0] * L / 100 + s * q.h * .2, y = q.p[1] * H / 100 - q.h * .74; e.style.width = e.style.height = w + "px"; e.style.left = x + "px"; e.style.top = y + "px"; anime(e, [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-50%) translate(" + s * w * .7 + "px," + -w * .3 + "px) scale(1)", opacity: .9, offset: .3 }, { transform: "translate(-50%,-50%) translate(" + s * w * 1.6 + "px," + -w + "px) scale(1.8)", opacity: 0 }], 850, { delay: k * 45, easing: "ease-out" }); menage(e, 1500); });
      });
      a(t + 980, function () {
        lever(S, -10, 160); son("secoue");
        anime(S.canon.d, [{ transform: "rotate(0)" }, { transform: "translate(-6%,-14%) rotate(-24deg)" }, { transform: "translate(6%,3%) rotate(16deg)" }, { transform: "translate(-6%,-12%) rotate(-22deg)" }, { transform: "translate(6%,3%) rotate(16deg)" }, { transform: "rotate(-10deg)" }], 480, { fill: "none", easing: "linear" });
        anime(p.i, [{ transform: "none" }, { transform: "translateX(-5%) rotate(-6deg)" }, { transform: "translateX(5%) rotate(6deg)" }, { transform: "translateX(-5%) rotate(-6deg)" }, { transform: "translateX(2%) rotate(2deg)" }, { transform: "none" }], 480, { fill: "none", easing: "linear" });
      });
      // il tape dessus, de plus en plus fort
      [1560, 1900].forEach(function (ms, i) { a(t + ms, function () { son("tape"); tourne(S.cou, "translateY(" + (5 + i * 3) + "%) rotate(" + (i ? 17 : -17) + "deg)", 110); anime(S.canon.d, [{ transform: "rotate(-10deg)" }, { transform: "translateY(" + (13 + i * 6) + "%) rotate(" + (-24 - i * 8) + "deg)", offset: .3 }, { transform: "rotate(-10deg)" }], 240, { fill: "none", easing: "ease-out" }); anime(p.i, [{ transform: "none" }, { transform: "scale(1.08,.89)", offset: .3 }, { transform: "none" }], 240, { fill: "none" }); }); });
      t += 2240; a(t - 20, function () { lever(S, 0, 60); tourne(S.cou, "none", 60); }); a(t, coup);
    }    // le canon retombe, son cou lâche : la tête roule sur l'épaule, les yeux se ferment
    a(t + 520, function () { S.tour++; [25, 26, 27, 28, 29].forEach(function (k, i) { a(i * 105, function () { regarder(S, k); }); }); anime(p.i, [{ transform: "none" }, { transform: "translateY(1%) scale(1.05,.93)", offset: .7 }, { transform: "scale(1.03,.96)" }], 800); });
  }
  function rentrer() { var S = sortie, t = S.fuir ? S.fuir() : 0; sortie = null; if (S.vue) { camera(S, 1, 50, 50, calme ? 1 : 1100); setTimeout(function () { S.film.cancel(); }, 1200); } ombres.className = toile.className = ""; plustard(function () { S.g.className = "appel"; }, t); plustard(function () { if (S.g.parentNode) S.g.parentNode.removeChild(S.g); }, t + 1300); }
  // Trois petits coups : il se penche vers la porte, et le bois résonne. (Une vieille TV sans Element.animate garde le son seul.)
  function toquer(S) {
    if (calme || !S.g.animate) return; var k, o, sens = -1, t = L * (plan === "tv" ? .02 : .055), P = [{ transform: "none" }];
    for (k = 0; k < 3; k++) { P.push({ transform: "translateX(" + sens * 9 + "%) rotate(" + sens * 9 + "deg)", offset: .16 + k * .26 }); P.push({ transform: "translateX(" + sens * 2 + "%) rotate(" + sens * 2 + "deg)", offset: .29 + k * .26 }); }
    P.push({ transform: "none" }); anime(S.p.i, P, 1100, { fill: "none" });
    for (k = 0; k < 3; k++) { o = boite("onde", S.scene); o.style.width = o.style.height = t + "px"; o.style.left = S.main[0] + "%"; o.style.top = S.main[1] + "%"; anime(o, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: .9 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], 520, { delay: 150 + k * 285, easing: "ease-out" }); menage(o, 1700); }
  }
  function menage(e, ms) { setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, ms); }
  function anime(e, pas, ms, plus) { var o = { duration: ms, fill: "both", easing: "ease-in-out" }, k; for (k in plus || {}) o[k] = plus[k]; return e.animate(pas, o); }

  // Les fioles servent : elle toque, la porte s'entrouvre, chaque fiole glisse à l'intérieur, la porte se referme, un silence, puis les fenêtres lancent des flashs de la couleur de la fiole. On ne voit ni qui, ni quoi.
  // Une fois sur deux, au hasard, personne n'ouvre : elle retoque, la lumière du bas s'éteint, elle s'énerve et jette la fiole dans la fenêtre du haut, qui se brise. Mêmes flashs ensuite.
  // l = ["vie", "mort"] ou une seule des deux ; facon : "porte" ou "fenetre" pour choisir (essais). Seulement sur le téléphone de celui qui joue, jamais sur la TV.
  function verser(l, bruit, apres, facon) {
    var S = sortie, t = 1250, k; if (!S || calme || !l.length || !S.g.animate) return apres && apres();
    function a(ms, fn) { setTimeout(function () { if (S.g.parentNode) fn(); }, ms); }
    function son(x) { if (bruit) bruit(x); }
    magie = true; duree(S.p.d, 300); duree(S.p.o, 300); S.p.i.className = "geste repos"; S.scene.style.webkitClipPath = S.scene.style.clipPath = "none"; bouger(S.p.s, S.A.cote ? "none" : "scaleX(-1)"); poser(S.p, S.x, S.y);
    toquer(S); son("toc");
    if ((facon || (Math.random() < .5 ? "fenetre" : "porte")) === "porte") {
      a(t, function () { S.lueur.style.opacity = 1; son("porte"); }); t += 650;
      for (k = 0; k < l.length; k++) { glisser(l[k], t); t += 1150; }
      t += 150; a(t, function () { S.lueur.style.opacity = 0; son("porte"); }); t += 950;
    } else {
      t += 650; a(t, function () { toquer(S); son("toc"); }); t += 1250;
      a(t, function () { var s = dessin(S.scene, "portes"); anime(trace(s, "eteinte", S.A.fenetres[S.A.basse]), [{ opacity: 0 }, { opacity: .85 }], 160); }); t += 650;
      a(t, enerver); t += 1000;
      for (k = 0; k < l.length; k++) { jeter(l[k], S.A.hautes[k], t); t += 1150; }
      t += 150;
    }
    for (k = 0; k < l.length; k++) { eclairs(l[k], t); t += 1650; }
    setTimeout(function () { magie = false; if (appele !== "sorciere" && sortie === S) { var qui = appele; appele = null; rentrer(); if (qui) appeler(qui); } if (apres) apres(); }, t + 200);
    // Elle trépigne, et la colère lui sort du chapeau.
    function enerver() {
      var haut = S.A.h * H / 100 * taille(S.y), k, o, q, P = [{ transform: "none" }];
      for (k = 0; k < 4; k++) { P.push({ transform: "translateY(-5%) rotate(-6deg)" }); P.push({ transform: "none" }); P.push({ transform: "translateY(-5%) rotate(6deg)" }); P.push({ transform: "none" }); }
      anime(S.p.i, P, 900, { fill: "none", easing: "linear" });
      for (k = 0; k < 6; k++) { o = boite("colere", S.scene); q = k % 2 ? 1 : -1; o.style.width = o.style.height = haut * .2 + "px"; o.style.left = S.x + "%"; o.style.top = S.y + "%"; anime(o, [{ transform: "translate(-50%,-50%) translate(" + q * haut * .12 + "px," + -haut * .95 + "px) scale(.3)", opacity: 0 }, { opacity: .9, offset: .25 }, { transform: "translate(-50%,-50%) translate(" + q * haut * (.38 + k * .03) + "px," + -haut * (1.2 + k * .05) + "px) scale(1.2)", opacity: 0 }], 700, { delay: k * 90, easing: "ease-out" }); menage(o, 1400); }
    }
    // La fiole part en cloche, tourne sur elle-même et traverse la vitre.
    function jeter(quoi, n, quand) {
      a(quand, function () {
        var q = S.A.fenetres[n], haut = S.A.h * H / 100 * taille(S.y), c = haut * .32, f = fiole("fiole-" + quoi, S.scene), z = S.A.cote ? 1 : -1, cx = (q[0][0] + q[2][0]) / 2 * L / 100, cy = (q[0][1] + q[2][1]) / 2 * H / 100, d = [S.x * L / 100 + z * haut * .3 - c / 2, S.y * H / 100 - haut * .6], b = [cx - c / 2, cy - c * .67], P = [], i, u, sommet = Math.min(b[1], d[1]) - haut * .45;
        for (i = 0; i <= 12; i++) { u = i / 12; P.push({ transform: "translate(" + (d[0] + (b[0] - d[0]) * u) + "px," + ((1 - u) * (1 - u) * d[1] + 2 * u * (1 - u) * (2 * sommet - (d[1] + b[1]) / 2) + u * u * b[1]) + "px) rotate(" + -z * 720 * u + "deg) scale(" + (1.15 - .4 * u) + ")" }); }
        f.style.width = c + "px"; f.style.height = c * 1.333 + "px"; f.style.zIndex = 95; S[quoi].style.opacity = 0; son("elan");
        anime(S.p.i, [{ transform: "none" }, { transform: "rotate(" + z * 12 + "deg)", offset: .25 }, { transform: "rotate(" + -z * 14 + "deg)", offset: .5 }, { transform: "none" }], 650, { fill: "none" }); anime(f, P, 700, { easing: "linear" }); menage(f, 700);
        a(690, function () { son("verre"); briser(q, z); });
      });
    }
    // Un trou noir aux bords pointus, et les morceaux qui tombent dehors.
    function briser(q, z) {
      var s = dessin(S.scene, "portes"), k, e, t = (plan === "tv" ? .008 : .02) * L, x, y, vx, vy, bas, B = [[0, 0], [.25, 0], [.55, 0], [.8, 0], [1, 0], [1, .3], [1, .65], [1, 1], [.7, 1], [.4, 1], [0, 1], [0, .7], [0, .35]], C = [[.2, .3], [.4, .16], [.66, .24], [.76, .14], [.82, .4], [.78, .5], [.86, .74], [.6, .72], [.55, .86], [.24, .74], [.2, .84], [.12, .5], [.26, .4]];
      function en(p) { return entre(entre(q[0], q[1], p[0]), entre(q[3], q[2], p[0]), p[1]); }
      s.style.zIndex = 84; trace(s, "trou", q); for (k = 0; k < B.length; k++) trace(s, k % 3 ? "tesson" : "tesson clair", [en(B[k]), en(B[(k + 1) % B.length]), en(C[k])]);
      for (k = 0; k < 16; k++) {
        e = boite("eclat-verre", S.scene); x = (q[0][0] + (q[2][0] - q[0][0]) * (k * 5 % 16) / 15) * L / 100; y = (q[0][1] + (q[2][1] - q[0][1]) * (k * 7 % 16) / 15) * H / 100; vx = z * t * (1 + (k * 3 % 7) * 1.1) + (k % 3 - 1) * t; vy = -t * (.6 + (k * 5 % 6) * .5); bas = Math.min(H * .9, S.y * H / 100 + (k % 5 - 2) * t) - y;
        e.style.width = e.style.height = t * (.7 + (k * 3 % 5) * .22) + "px"; e.style.left = x + "px"; e.style.top = y + "px";
        anime(e, [{ transform: "none", opacity: 1, easing: "ease-out" }, { transform: "translate(" + vx + "px," + vy + "px) rotate(" + (k * 47 % 160 - 80) + "deg)", opacity: 1, offset: .2, easing: "ease-in" }, { transform: "translate(" + vx * 2.6 + "px," + bas + "px) rotate(" + (k * 131 % 700 - 350) + "deg)", opacity: 1, offset: .78 }, { transform: "translate(" + vx * 2.8 + "px," + bas + "px) rotate(" + (k * 131 % 700 - 350) + "deg)", opacity: 0 }], 1150 + k % 4 * 90); menage(e, 1500);
      }
    }
    // Trois éclats qui faiblissent : la vitre, son halo, et un rayon qui file dehors.
    function eclairs(quoi, quand) {
      a(quand, function () {
        var vie = quoi === "vie", s = dessin(S.scene, "portes flash " + (vie ? "f-vert" : "f-rouge")), F = S.A.fenetres, z = S.A.cote ? 1 : -1, i, q, v, h, r, dx = plan === "tv" ? 13 : 34, P = [{ opacity: 0 }, { opacity: 1, offset: .07 }, { opacity: .25, offset: .27 }, { opacity: .9, offset: .36 }, { opacity: .2, offset: .58 }, { opacity: .6, offset: .66 }, { opacity: 0 }];
        s.style.zIndex = 85; son("flash");
        s.insertAdjacentHTML("afterbegin", "<defs><linearGradient id=\"rayon\" x1=\"" + (z > 0 ? 0 : 1) + "\" x2=\"" + (z > 0 ? 1 : 0) + "\" y1=\"0\" y2=\"0\"><stop offset=\"0\" stop-color=\"" + (vie ? "#5dea8c" : "#ff4766") + "\" stop-opacity=\".6\"/><stop offset=\"1\" stop-color=\"" + (vie ? "#5dea8c" : "#ff4766") + "\" stop-opacity=\"0\"/></linearGradient></defs>");
        for (i = 0; i < F.length; i++) {
          q = F[i]; v = z > 0 ? [q[1], q[2]] : [q[0], q[3]]; h = q[2][1] - q[1][1];
          r = trace(s, "rayon", [v[0], [v[0][0] + z * dx, v[0][1] + h * .3], [v[1][0] + z * dx, v[1][1] + h * 1.9], v[1]]); r.setAttribute("fill", "url(#rayon)"); trace(s, "vitre", q);
          h = boite("halo-sol " + (vie ? "vert" : "rouge"), S.scene); h.style.left = (q[0][0] + q[2][0]) / 2 + "%"; h.style.top = (q[0][1] + q[2][1]) / 2 + "%"; h.style.width = h.style.height = (plan === "tv" ? .11 : .34) * L + "px"; h.style.webkitTransform = h.style.transform = "translate(-50%,-50%)"; h.style.opacity = 0; anime(h, P, 1500, { delay: i * 45, easing: "linear" }); menage(h, 1800);
        }
        anime(s, P, 1500, { easing: "linear" }); menage(s, 1700);
        h = boite("halo-sol " + (vie ? "vert" : "rouge"), S.scene); h.style.left = S.x + "%"; h.style.top = S.y + "%"; h.style.width = L * (plan === "tv" ? .4 : .95) + "px"; h.style.height = H * .16 + "px"; h.style.webkitTransform = h.style.transform = "translate(-50%,-50%)"; h.style.opacity = 0; anime(h, P, 1500, { easing: "linear" }); menage(h, 1700);
      });
    }
    function glisser(quoi, quand) {
      a(quand, function () {
        var haut = S.A.h * H / 100 * taille(S.y), c = haut * .3, x = S.x * L / 100, y = S.y * H / 100, w = haut * TAILLE.sorciere[0], f = fiole("fiole-" + quoi, S.scene), cote = quoi === "vie" === !!S.A.cote ? -1 : 1, d = [x + cote * w * .6 - c / 2, y - haut * .5], b = [S.trou[0] * L / 100 - c / 2, S.trou[1] * H / 100 - c * .67];
        function en(p, r, z) { return "translate(" + p[0] + "px," + p[1] + "px) rotate(" + r + "deg) scale(" + z + ")"; }
        f.style.width = c + "px"; f.style.height = c * 1.333 + "px"; f.style.zIndex = 95; S[quoi].style.opacity = 0; son("elan");
        anime(f, [{ transform: en(d, 0, .8), opacity: 1 }, { transform: en([d[0] * .7 + b[0] * .3, Math.min(d[1], b[1]) - haut * .34], -10, 1.15), opacity: 1, offset: .45 }, { transform: en(b, 8, .8), opacity: 1, offset: .86 }, { transform: en(b, 8, .5), opacity: 0 }], 1050); menage(f, 1100);
        a(900, function () {
          son("glisse"); anime(quoi === "vie" ? S.vert : S.rouge, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], 700, { fill: "none" });
        });
      });
    }
  }
  // Pour choisir (essais) : boule "tombe" ou "flotte", tir "droit" ou "rate" ; sinon le hasard.
  var API = window.Village = { suivre: suivre, debutAppel: debutAppel, pret: pret, retard: retard, silence: silence, appeler: appeler, verser: verser, boule: null, tir: null, variante: null };

  toile = document.createElement("div"); toile.id = "vivant"; ciel.insertBefore(toile, ciel.querySelector(".soir")); ombres = document.createElement("div"); ombres.id = "ombres"; ciel.appendChild(ombres); dresser();
  var bientot = 0; window.addEventListener("resize", function () { if (ciel.id === "ciel" || ciel.clientWidth >= ciel.clientHeight === (plan === "tv")) caler(); clearTimeout(bientot); bientot = setTimeout(dresser, 250); });
})();
