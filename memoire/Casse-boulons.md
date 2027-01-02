# Casse-boulons

Combat de tanks au tour par tour, avec nos propres tanks, décors et textes. Voir aussi [[Jeux d'action]] et [[Architecture]].

## Reprise
- Fournaise au menu de Casse-boulons à reprendre depuis `codex/optimisation-claude`. La photo actuelle montre encore plusieurs tanks.
- Version locale séparée, non intégrée et non publiée. Fournaise seul en laque et or sur violet, variantes verre et matière, rotation souris et tactile. Garder le logo et le combat tels quels.
- Voir la rubrique Fournaise de `.claude/ressources-locales.md` pour le modèle du menu, les captures et la sauvegarde. Le modèle du combat est différent.
- Sauvegarde vérifiée à l’octet près (14 fichiers). Validation visuelle finale non établie.
- À la demande, comparer photo et objet dans les trois styles, puis le tour en mouvement (WebM et MP4). Vérifier le raccord avant toute intégration autorisée.
- Pour le film à l’ouverture du jeu, voir [[Scènes d'accueil#Reprise]].

## Règles
- Tout le monde choisit en même temps (saut, tir de base, deux armes spéciales qui se rechargent), puis tout part d'un coup. Dernier debout : 3 points. Tank éliminé : 1 point.
- 5 tanks : Fournaise, Givral, Néant, Crapule, Bourrin. Chacun a son tir de base, son saut, ses deux armes, un pouvoir permanent, ses mouvements et sa façon d'exploser.
- 6 décors, 6 bonus, téléporteurs, frappe aérienne annoncée un tour avant. Un joueur éliminé vise la prochaine frappe.
- Au tour 11, l'eau ou la lave monte, ou les frappes tombent à chaque tour. Les deux premiers tours poussent moins fort, pour ne pas perdre tout de suite.
- 1, 3 ou 5 combats ; 15, 25 ou 40 s pour viser ; des tanks joués par l'ordinateur complètent jusqu'à 8.

## Avec ou sans TV
- TV reliée : le combat est sur la TV, le téléphone sert à viser. Sans TV : le combat s'affiche chez chacun, donc on peut jouer à distance.
- La manette se tient couchée. Si le téléphone reste debout, c'est la page qui tourne.

## Style
- Métal sombre, contours épais, jaune et rouge, police Lilita One (licence OFL, dans `lilita-LICENSE.txt`). Le même sur la manette (`style.css`) et sur la TV (`tv.css`). C'est voulu différent du [[Style studio]] : ni laque, ni verre, ni marbre.
- Les tanks sont des images (`tanks/`), animées par `dessin.js`. La photo du joueur se met dans la vitre.
- L'image de menu et d'accueil et l'objet montrent un boulon cassé en deux, en laque violette, acier et or. Il fait un tour complet au menu (`commun/tours-laque/casse-boulons`). Forme : `boulon` dans `source/objets-3d/petits.py`, voir [[Objets 3D]]. Le tank Fournaise (`fournaise.py`), trop détaillé à côté des autres jeux, n'y sert plus. Le logo garde les tanks du jeu.
- Pas encore de scène d'accueil animée : prévue plus tard.

## Version 3D (en ligne depuis le 2026-12-29)
- Les six décors, les caisses et les cinq tanks sont refaits avec Blender. Logo aussi.
- Nouveaux tanks le 2027-01-01 : Bourrin samouraï, Crapule aux champignons, Givral à rune, Néant au trou noir, Fournaise en géode. Le logo montre encore l’ancien tank.
- Mouvements : chenilles qui tournent, étendard et tête de Bourrin, sac vocal et pattes de Crapule, pattes de Néant. Pétales, spores, filaments et flocons sont dessinés par `autour` dans `dessin.js`.
- Un tank : `tanks/NOM-3d2.png` (le corps avec l’étendard ou le sac vocal à sa droite, 8 images du bas, 4 de la tête pour Bourrin) et `tanks/NOM-3d2-canon.png`, 350 Ko au plus. Si la disposition de la feuille change, changer aussi le nom : un téléphone peut garder l’ancien code. Un décor : `decors/NOM-sol.jpg`, `-masque.png` et `-fond.jpg`, 500 Ko au plus.
- `dessin.js` : les tables `NEUFS` et `DECORS` donnent les mesures. Seuls le décor en cours et les tanks affichés sont chargés ; le décor d'avant est oublié. Si une image manque, l'ancien dessin revient tout seul : garder les images peintes.
- En petit, le jeu part d'une copie deux fois plus petite de l'image, sinon le tank devient flou sur la TV.
- Le terrain suit les contours de `cartes.js` : si un contour change, il faut refaire le rendu.
- Les scripts et les fichiers Blender sont hors du dépôt, dans `casse-boulons-3d-sources`, à côté du jeu.

## Dans le code (`casse-boulons/`)
- `moteur.js` est déterministe : seulement + - * / et racine, et un hasard à graine. L'hôte publie l'état avant, les choix et l'état après ; chaque écran rejoue le tour (`film.js`). Ne jamais y mettre Math.random, sin ou cos, sinon les écrans ne montrent plus la même chose.
- `hote.js` arbitre. Les choix arrivent en privé ; l'état public ne dit que qui a choisi.
- `cartes`, `moteur`, `ia`, `dessin`, `film` et `tv.js` sont lus par la TV : ES5. `tv.css` : ni grid, ni gap, ni variables.
- L'eau réveille un tank endormi : sans cela, un combat pouvait ne jamais finir.
