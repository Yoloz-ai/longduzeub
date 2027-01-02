# Casse-boulons

Combat de tanks au tour par tour, avec nos propres tanks, décors et textes. Voir aussi [[Jeux d'action]] et [[Architecture]].

## Reprise
- Menu, **validé le 2027-01-01** : un boulon cassé en deux, laque violette, acier et or, à la place des tanks (trop détaillés, jugés hors style). Photo, objet et tour à la souris ou au doigt. En ligne (commit `880589f` sur `main`).
- Forme dans `source/objets-3d/petits.py` (`boulon`). Laque et or seulement, voir [[Préférences]].
- `tour.py` écrase la photo de `out/` par une miniature : calculer la photo après le tour.
- L’ancien projet de menu avec Fournaise seul est abandonné, sa sauvegarde reste à part. Logo inchangé.
- Pour le film à l’ouverture du jeu, voir [[Scènes d'accueil#Reprise]].
- **Tanks de combat (2027-01-01)** : les cinq nouveaux modèles de [la galerie](../source/casse-boulons/tanks/README.md) remplacent les anciens dans le jeu. En ligne (commit `fd65fa2` sur `main`), sans les sources, restées en local. Règles, collisions et images de secours inchangées.
- Refaire un tank : `source/casse-boulons/export/rendre.py` (couches) puis `assembler.py` (images et mesures pour `NEUFS`).
- Le logo montre encore l’ancien tank. À essayer sur un vrai téléphone et une vraie TV. [Copie sur SSD à faire](../source/casse-boulons/TRANSFERT.md), y compris les sources locales et l’atelier Git.
- Arènes et interfaces en travail local sur `codex/optimisation-claude`. Six tracés dans `cartes.js`, fonds, planches et masques dans `decors/reliefs/`, lumière et raccords dans `dessin.js`. Manette horizontale avec noms et puissance dans `jeu.js` et `style.css`, cadrage dans `film.js`, TV dans `tv.js` et `tv.css`.
- Fjord, cinq canons, Forge avec enclume et Jardins suspendus validés. Minuit sur les toits à valider, huit plateformes fixes, aiguilles, engrenages et lanterne animés. Adapter chaque liquide au lieu, conserver le vide sur les cartes sèches. Sources et sauts simulés dans `source/casse-boulons/arenes/`. Matériel et réseau à vérifier.
- Brouillon public sur GitHub, branche `codex/optimisation-claude`, sans effet sur `main`. Les fichiers `.blend` et les images de `source/casse-boulons/tanks/` contenant un chemin personnel n’y sont pas : copie locale seulement, ne pas les ajouter sans les nettoyer.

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
- Tanks : sources dans `source/casse-boulons/`. Décors et anciens tanks : hors du dépôt, dans `casse-boulons-3d-sources`, à côté du jeu.

## Dans le code (`casse-boulons/`)
- `moteur.js` est déterministe : seulement + - * / et racine, et un hasard à graine. L'hôte publie l'état avant, les choix et l'état après ; chaque écran rejoue le tour (`film.js`). Ne jamais y mettre Math.random, sin ou cos, sinon les écrans ne montrent plus la même chose.
- `hote.js` arbitre. Les choix arrivent en privé ; l'état public ne dit que qui a choisi.
- `cartes`, `moteur`, `ia`, `dessin`, `film` et `tv.js` sont lus par la TV : ES5. `tv.css` : ni grid, ni gap, ni variables.
- L'eau réveille un tank endormi : sans cela, un combat pouvait ne jamais finir.
