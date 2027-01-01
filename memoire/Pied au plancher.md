# Pied au plancher

Course aux bornes, avec nos propres cartes, dessins et nom. Voir aussi [[Architecture]] et [[Objets 3D]].

## Règles
- De 2 à 6 joueurs, chacun pour soi. Le premier pile à 1000 km gagne (500 km en partie rapide).
- À son tour, on reçoit une carte, puis on en pose une ou on en jette une. Attaques, parades, jokers, deux 200 km au plus.
- Contre-pied : poser le bon joker juste quand on est attaqué (7 secondes) annule l'attaque et donne le tour.
- Pioche vide : on remélange les cartes jouées sans les attaques, sinon des parties ne finissent jamais.
- 45 secondes par tour, puis l'ordinateur joue.

## Écrans
- TV : plateau en image calculée d'avance (`images/plateau.jpg`), voitures posées dessus par `plateau.js`. Marche donc sur les vieilles TV.
- Téléphone : couché, main de cartes côte à côte en bas. S'il reste debout, c'est la page qui tourne. Sans TV, le plateau est derrière la main.
- Les mains sont secrètes : envoyées seulement à leur joueur par l'hôte (`hote.js`).

## Essai
- `node source/outils/essai-pied-au-plancher.mjs` joue des parties entières et vérifie les règles.
- Le tracé au début de `plateau.js` vient de Blender : si le plateau change, le tracé doit être refait avec lui.
