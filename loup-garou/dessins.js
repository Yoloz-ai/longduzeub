// Les cartes : figurines 3D (source/objets-3d/personnages.py) devant un décor dessiné (cartes/decors.js), réunies par assembler.js dans cartes/<rôle>.jpg (600 x 780).
//   Dessins.role("loup") -> texte SVG autour de l'image, sans contour ; Dessins.dos() -> dos de carte
//   Dessins.carte("loup", "loups") -> la même image dans son contour de carte (200 x 260) ; avec `nom` à true, 200 x 280 et la place du nom en bas
//   Dessins.contour("dos") -> le contour seul, à poser sur une carte. Contours dessinés par cartes/cadres.js.
const Dessins = (() => {
  const image = (href, l, h, plus = "") => `<svg class="dessin" viewBox="0 0 ${l} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><image href="${href}" ${plus || `width="${l}" height="${h}"`}/></svg>`;
  const role = r => image(`cartes/${typeof ROLES !== "undefined" && ROLES[r] ? r : "villageois"}.jpg`, 200, 260);
  // Le dos : la photo du jeu, cadrée sur la tête de loup.
  const dos = () => image("../commun/photos/loup-garou.jpg", 200, 280, 'x="-8" y="-24" width="216" height="468"');
  const contour = c => `<img class="contour" src="cartes/cadre-${c}.svg" alt="" draggable="false">`;
  const carte = (r, camp, nom) => { const h = nom ? 280 : 260; return `<svg class="dessin" viewBox="0 0 200 ${h}" aria-hidden="true"><image href="cartes/${ROLES[r] ? r : "villageois"}.jpg" x="8" y="8" width="184" height="${nom ? 240 : 244}" preserveAspectRatio="xMidYMin slice"/><image href="cartes/cadre-${camp}${nom ? "" : "-tv"}.svg" width="200" height="${h}"/></svg>`; };
  const potion = (vie, vide) => `<img src="cartes/potion-${vide ? "vide" : vie ? "vie" : "mort"}.png" alt="" width="96" height="96" draggable="false">`;
  // Le film d'un personnage qui bouge dans sa carte (200 x 260), à poser par-dessus Dessins.carte, avec son contour (`nom` à true : la carte avec la place du nom). Vide s'il n'en a pas ou si les animations sont réduites.
  const FILMS_CARTE = { ours: "ours-grogne", sauvage: "sauvage-bete", mercenaire: "mercenaire-piece", sorciere: "sorciere-potion", voyante: "voyante-cristal", chasseur: "chasseur-fusil", loup: "loup-transforme", garde: "garde-lanterne", cupidon: "cupidon-coeur", louveteau: "louveteau-luciole", noir: "loup-fumee", grand: "grand-babines", louvoyant: "devin-boule", hurleur: "hurleur-cri", blanc: "blanc-traitre", ange: "ange-levite", flute: "flute-melodie", assassin: "assassin-ruee", pyromane: "pyromane-flammes", villageois: "villageois-fourche", fille: "fille-panier", ancien: "ancien-canne", idiot: "idiot-grelots", corbeau: "corbeau-envol", renard: "renard-flair", detective: "detective-lampe", trappeur: "trappeur-piege", pretre: "pretre-priere", juge: "juge-maillet", dictateur: "dictateur-cri", bouc: "bouc-cri", soeur: "soeurs-retrouvailles", frere: "freres-doigt", chien: "chien-loup-mue", chevalier: "chevalier-rouille" };
  const film = (r, camp, nom) => FILMS_CARTE[r] && !matchMedia("(prefers-reduced-motion:reduce)").matches ? `<video src="cartes/${FILMS_CARTE[r]}.mp4" poster="cartes/${FILMS_CARTE[r]}.jpg" autoplay loop muted playsinline disablepictureinpicture tabindex="-1" aria-hidden="true"></video><img class="contour" src="cartes/cadre-${camp ?? ROLES[r].camp}${nom ? "" : "-tv"}.svg" alt="" draggable="false">` : "";
  return { role, dos, carte, contour, potion, film };
})();
