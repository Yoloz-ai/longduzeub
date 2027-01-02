# Pied au plancher

Course aux bornes, avec nos propres cartes, dessins et nom. Voir aussi [[Architecture]] et [[Objets 3D]].

## Règles
- De 2 à 6 joueurs, chacun pour soi. Le premier pile à 1000 km gagne (500 km en partie rapide).
- À son tour, on reçoit une carte, puis on en pose une ou on en jette une. Attaques, parades, jokers, deux 200 km au plus.
- Contre-pied : poser le bon joker juste quand on est attaqué (9 secondes) annule l'attaque et donne le tour.
- Pioche vide : on remélange les cartes jouées sans les attaques, sinon des parties ne finissent jamais.
- 45 secondes par tour, puis l'ordinateur joue.

## Écrans
- Style : carte en papier découpé, vue isométrique, avec un vieux village, un marché rond et un horizon. Style, décor et rythme validés : ne pas les changer sans demande.
- TV : plateau en image calculée d'avance (`images/plateau.jpg`, 40 cases ; `plateau-court.jpg`, 20 cases pour 500 km), voitures posées dessus par `plateau.js`. Chaque joueur a un petit trajet façon GPS.
- Habitants : `vie.js` (fabriqué) et `vie-donnees.js`. Trois histoires à la fois, jamais en boucle. Si l'appareil est lent, ils ralentissent puis s'arrêtent.
- Cartes : `entree.js` et `entree.css` jouent la grande animation, sur la TV et sur le téléphone sans TV. Sur le téléphone, la carte posée vole d'abord jusqu'à la route.
- Téléphone : couché, main de cartes côte à côte en bas. S'il reste debout, c'est la page qui tourne. Sans TV, le plateau est derrière la main.
- Les mains sont secrètes : envoyées seulement à leur joueur par l'hôte (`hote.js`).
- Partie d'essai sur PC : la manette est posée sur la TV simulée. `tv.js` (variable `essai`) cale le plateau entre les bandeaux et la main, et range la main pendant une scène.

## Essai
- `node source/outils/essai-pied-au-plancher.mjs` joue des parties entières et vérifie les règles.
- Le tracé au début de `plateau.js` vient de Blender : si le plateau change, le tracé doit être refait avec lui.
- Les images et `vie.js` sont fabriqués hors du dépôt (Blender et scripts de l'atelier local).

## Limites connues
- Essayé avec des bots, téléphone et TV simulés. Pas encore sur de vrais téléphones, une vraie TV ni à plusieurs par Internet.
