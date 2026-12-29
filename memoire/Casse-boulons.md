# Casse-boulons

Combat de robots ménagers au tour par tour, inspiré de Brawlbots (Plato), avec nos propres robots, décors et textes. Voir aussi [[Jeux d'action]] et [[Architecture]].

## Règles
- Tout le monde choisit en même temps (saut, missile, deux armes spéciales qui se rechargent), puis tout part d'un coup. Dernier debout : 3 points. Robot éliminé : 1 point.
- 8 robots, 6 décors, 6 bonus, téléporteurs, frappe aérienne annoncée un tour avant. Un joueur éliminé vise la prochaine frappe.
- Au tour 11, l'eau ou la lave monte, ou les frappes tombent à chaque tour. Les deux premiers tours poussent moins fort, pour ne pas perdre tout de suite.
- 1, 3 ou 5 combats ; 15, 25 ou 40 s pour viser ; des robots complètent jusqu'à 8.

## Avec ou sans TV
- TV reliée : le combat est sur la TV, le téléphone sert à viser. Sans TV : le combat s'affiche chez chacun, donc on peut jouer à distance.

## Dans le code (`casse-boulons/`)
- `moteur.js` est déterministe : seulement + - * / et racine, et un hasard à graine. L'hôte publie l'état avant, les choix et l'état après ; chaque écran rejoue le tour (`film.js`). Ne jamais y mettre Math.random, sin ou cos, sinon les écrans ne montrent plus la même chose.
- `hote.js` arbitre. Les choix arrivent en privé ; l'état public ne dit que qui a choisi.
- `cartes`, `moteur`, `ia`, `dessin`, `film` et `tv.js` sont lus par la TV : ES5.
- L'eau réveille un robot endormi : sans cela, un combat pouvait ne jamais finir.

## Vérifié
- En simulation : téléphone debout et couché, ordinateur, TV, 3 téléphones avec et sans TV, liaison lente, rechargement, coupure, départ de l'hôte. Pas encore sur un vrai iPhone ni une vraie TV.
