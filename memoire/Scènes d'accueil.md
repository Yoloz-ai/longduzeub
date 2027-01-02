# Scènes d'accueil

## Reprise
- Scène d’accueil de Casse-boulons, à faire avec le boulon cassé du menu (et non plus Fournaise), `codex/optimisation-claude`. Prévue, scénario à choisir. Aucun film associé dans le projet.
- Partir de la photo retenue et du modèle **menu** de [[Casse-boulons#Reprise]]. La rotation du menu et `casse-boulons/film.js` (combat) sont indépendants de cette scène.
- Sur demande, montrer des esquisses légères avant le rendu final. Respecter [[Préférences]], le raccord avec la photo et l’arrêt en pleine action.
- Repères techniques dans [[Objets 3D]], `source/objets-3d/scenes_nouveaux.py`, `casse-boulons/jeu.js` (appel à `Accueil.creer`), `commun/accueil.js` et `commun/scenes/`.
- À vérifier en mouvement sur téléphone et grand écran, avec boutons visibles et photo de repli quand les animations sont réduites.

## Scènes existantes

> Au 2026-12-29, les 20 jeux ci-dessous ont leur film en laque et or sur téléphone, sous le nom `<jeu>-laque` (`dessin-laque3` et `qui-de-nous-laque2` : films changés après leur mise en ligne, donc nouveau nom). Les anciens ont été retirés. Sur grand écran aussi (`net: true`) : Tanks et Loup-garou sont nets du début à la fin ; les 18 autres reprennent le film du téléphone, fondu dans un décor large calculé en petit, avec seulement la première et la dernière image nettes (choix de l'utilisateur, pour aller plus vite). Méthode : `FOND=1 scenes.py JEU 640 48 large`, puis `scenes.py JEU 1495 256 0,-1 large`, puis `grand_fondu.py JEU SORTIE` (`scenes_nouveaux.py` pour les cinq derniers jeux).

Demande du 2026-12-28 : au clic sur un jeu, son objet joue une petite scène de jouet, puis **arrêt sur image en pleine action**. Technique : [[Objets 3D]].

| Jeu | Scène demandée | État |
|---|---|---|
| Tanks | cible qui bouge, tir, tremblement, trappe dorée et vapeur, obus et fumée, ralenti | fait |
| Undercover | les lunettes baissent, ombre d'un personnage malicieux, on ne voit que les yeux, clin d'œil | fait |
| Chasse photo | l'appareil prend une photo : clic, flash | fait |
| Braquage | le coffre s'entrouvre sur des pièces d'or | fait |
| Loup-garou | ouvre la gueule, grandes dents pointues caricaturales, yeux acérés avec une fente, prêt à mordre | fait |
| Mission secrète | la lettre s'ouvre, contenu illisible dans une lumière | fait |
| Tueur | la dague tombe du ciel et se plante dans le sol | fait |
| Rafale | l'éclair frétille, mini-éclairs bleus | fait |
| Le plus proche gagne | la cible recule, 3 fléchettes : une loin, une plus près, une au centre sur l'or, avec un « ting » | fait |
| Qui de nous | le pion en or a l'air coupable, les autres se penchent pour l'observer ; l'or passe en cachette sur un de ceux qui cherchaient ; les deux autres sursautent ; ralenti comme le tank | fait |
| Dessin | le crayon dessine deux gros cercles fermés avec un simple point décentré vers le bas dans chacun, sans sourire ; contour beige peau, points rose foncé | fait |
| Petit bac | la vue recule ; les cubes roulent sur le côté, face par face ; A et B servent, C s'en va ; d'autres arrivent et écrivent LONG DU ZEUB, comme le nom de l'appli | fait |
| Course | coup de volant à gauche, à droite, pneus qui crissent, puis gros choc : le volant part en arrière (vers le joueur) | fait |
| Fugitif | la planque : une lumière cherche, l'épingle se cache dans le sol, ressort regarder, et la lumière revient sur elle ; gyrophares rouge et bleu en haut, sirène | fait |
| Bon ordre | les anneaux sautent, retombent dans le désordre, puis se rangent du plus grand au plus petit | fait |
| Le menteur | il fait oui de la tête, et son nez grandit d'un seul coup ; **pas de texte** | fait |
| Dessin téléphoné | il sonne debout ; la partie noire est son visage ; son câble s'étend et il colle le crayon contre le côté de sa tête, tourné à 45° ; puis il se met de face, baisse le crayon et nous regarde | fait |
| Longueur d'onde | le volet cache les zones, l'aiguille part à l'opposé, le volet s'ouvre : 0, et l'appareil s'affaisse, déçu | fait |
| Tournoi | la coupe brille, l'étoile devient dorée et brille, des confettis sortent de la coupe | fait |
| La bombe | la mèche raccourcit avec la flamme, « TIC TAC » trois fois derrière elle, façon dessin animé, puis ralenti | fait |

**Sur iPhone** (signalé le 2026-12-28 : « elle marche pas sur téléphone ») : une vidéo n'est pas chargée avant `play()`, donc ne jamais attendre `loadeddata` pour la lancer. En économie d'énergie, elle part au premier toucher. Avec « Réduire les animations », seule la photo s'affiche. Correction testée en imitant l'iPhone, pas encore confirmée sur un vrai.

**Sons** : `pneus.mp3` et `choc.mp3` sont faits par `source/sons/accident.py`. Un bruit de scène doit être dans la liste `BRUITS` de `commun/sons.js`, au début : sinon il se charge trop tard et reste muet la première fois.

**Netteté** (demandé le 2026-12-28 : flou, surtout sur ordinateur) : la première et la dernière image de chaque scène sont refaites pour l'ordinateur à la qualité de la photo du jeu, pas en 4K. Le téléphone reste comme il est : l'utilisateur le trouve bien. `source/objets-3d/nettes.sh` puis `nettes.py`, et `net: true` dans `film` du jeu. Le mouvement reste en plus petite qualité.

**Fugitif** (choisi le 2026-12-28) : la planque. Une lumière cherche, l'épingle s'enfonce dans le sol, ressort pour regarder, et la lumière revient d'un coup sur elle. **Le bon ordre** : les anneaux sautent, retombent dans le désordre, puis se rangent du plus grand au plus petit ; arrêt quand la boule se pose.

**Historique du 28/12** — Les deux paragraphes suivants précèdent les rendus du 29/12. Ne pas en déduire une liste de travaux à relancer.

**Haute résolution : plus tard, sur un PC avec une bonne carte graphique** (décidé le 2026-12-28). À faire là-bas : les images nettes (`nettes.sh`) et, si possible, tout le mouvement en net. Si le PC ne suffit pas, le faire dans le cloud. En attendant, les scènes sortent en qualité normale.

**Nouveau style laque et or** (2026-12-28) : les photos des jeux ont changé de matière et de lumière. `scenes.py` et `tank_tire.py` passent maintenant par `styles.py` et donnent ce style. Essayé en petit : 14 scènes sur 15 tombent juste. Le loup est à refaire, sa tête a une autre forme et la gueule de la scène est faite pour l'ancienne. Tous les films sont à recalculer, avec un nouveau nom (`NOM-laque`). En attendant, à l'ouverture d'un jeu, on passe de la photo laque à un film de l'ancien style. Avec les styles verre ou marbre, pas de scène : la photo seule.

**Les cinq derniers jeux** : `source/objets-3d/scenes_nouveaux.py`. `ESSAI=1` calcule quelques images dans `out/essai-JEU` sans toucher au film.

**À vérifier avant de publier** : la première image doit être identique à la photo du jeu (les pions de Qui de nous étaient plus clairs, leur matière était refaite à la main), et rien d'important ne doit passer sous les boutons du haut : la page agrandit l'image de 7 % et la remonte un peu.
