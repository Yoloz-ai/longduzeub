# Décor du Loup-garou

Le fond de la partie est une place de village dessinée, sur téléphone et TV. Choix du 29/12 : « formes simples », les figurines des cartes restent en 3D, avec un contour de carte (écarté : la version aux contours encrés). Dessin original, à ne pas rapprocher d'un jeu existant.

## Il suit la partie
- **Nuit** : ciel indigo, fenêtres allumées, brume.
- **Loups et autres attaques** : lune rouge, yeux qui clignent dans le noir.
- **Matin** : lueur de l'aurore, puis plein jour, avec un vrai cri de coq (`commun/sons/bruits/coq.mp3`, CC0).
- **Vote et verdict** : lumière de fin d'après-midi.

## Fichiers
- `loup-garou/decor/` : `nuit`, `rouge`, `jour`, en version téléphone et `-tv`. Une seule série pour tous les styles d'images.
- Téléphone : `data-moment` et `data-scene` sur `<body>`, règles en haut de `style.css`. TV : classe `s-<étape>` sur `#ciel`, règles en haut de `tv.css`.
- Images refaites avec `source/decor-loup/` (modèle libre FLUX.2 klein 4B, calculé sur place, gratuit). Le rouge et le jour partent de l'image de nuit : les trois se superposent exactement, il faut donc les refaire ensemble.

Voir [[Style studio]] et [[Jeux de bluff]].

## Transitions

Demande : rien ne bouge, seules les lumières et le ciel changent, en dégradé et en douceur.

- Les trois images ont exactement le même dessin, celui de la nuit. `source/decor-loup/4-meme-dessin.py` reporte dessus les couleurs de l'attaque et du matin. Refaire une lumière : repasser par ce script, jamais une image dessinée à part.
- La lumière part de la lune ou du soleil (calque `.halo`), puis gagne tout le village, en 6 secondes environ.
- Sur la TV, `poser` (tv.js) efface l'ancienne scène pendant que la nouvelle arrive, et ne redessine rien si rien n'a changé. Sur le téléphone, `effacer` et `venir` (jeu.js) font pareil ; pas d'ancienne scène qui s'efface sur un téléphone partagé, pour ne rien montrer de secret.

## Le village vivant

Demande : faire vivre l'image, en style pion. `decor.js` et `decor.css` servent à la TV et au téléphone.

- Toujours : le moulin tourne. Le seau du puits, qui montait et descendait, a été enlevé (refusé). Les ailes ont été effacées des trois images (`5-moulin.py`) et redessinées à part.
- Jour : fermier, boulangère, forgeron, porteuse d'eau, enfant qui court après sa poule, moutons, oiseaux.
- Nuit : ombres de loups, veilleur à la lanterne, chat, hibou, chauves-souris, ombre à une fenêtre.
- Attaque : des loups arrivent des deux côtés, d'autres hurlent.
- Les habitants sont toujours les mêmes et ne dépendent jamais des rôles : le décor ne trahit personne. Seule exception : celui que la voix appelle, voir plus bas.
- Modèles : `source/objets-3d/vie.py`, puis `source/decor-loup/6-vie.py`. Les places sont en % de l'image, dans `PLANS`.
- 60 images par seconde sur TV et téléphone simulés ralentis 4 fois. Pas essayé sur un vrai appareil.

### Habitants fondus dans le dessin

Les premiers pions, brillants et dorés, ne se faisaient pas au décor : refusés. Règles pour tout nouvel habitant :

- Couleurs plates, deux tons par matière, sans reflet ni doré (`plat` dans `source/objets-3d/vie.py`, sortie `out/plat/`).
- La taille se déduit de la hauteur des pieds (`sol` et `taille` dans `decor.js`), jamais à la main. Une taille imposée seulement pour ce qui n'est pas au sol.
- Une ombre au sol, tournée à l'opposé de la lune ou du soleil, et un voile de la couleur du lointain, plus fort quand il est loin.
- Personne n'apparaît au milieu de l'image : on vient d'un bord, du bout du chemin ou d'une porte qui s'ouvre (`portes`).
- La nuit, bleu sombre comme les sapins ; à l'attaque, rouge sombre. Seuls les yeux et la lanterne brillent.

## Les appels de la nuit

Demande : plus de rond pour le rôle appelé, sa carte entière, et on le voit sortir dans la pénombre du village. La sorcière est la première.

- `APPELS` dans `decor.js` : le chemin, la porte où elle toque, les fenêtres de la maison. Elle sort quand la voix dit sa phrase (`debutAppel`), les passants disparaissent, la nuit se resserre autour d'elle, puis sa carte se lève. Même jeu sur ordinateur et TV que sur téléphone : elle sort de derrière la maison de gauche et toque à la porte de cette maison.
- Tout le monde voit la même sortie, chaque nuit, avec les deux fioles pleines : elle toque, qu'elle serve une potion ou non. La TV et les autres téléphones n'en montrent jamais plus.
- Sur son téléphone seulement : une fiole de chaque côté de sa carte. « Verser » : elle toque, la porte s'entrouvre, la fiole glisse dedans, la porte se referme, puis les fenêtres lancent des flashs verts ou rouges (`Village.verser`). On ne voit pas qui est derrière, pour le suspense. L'action part à la fin de l'animation, ou tout de suite s'il reste moins de 10 secondes ou si l'on quitte l'écran.
- La maison de gauche du téléphone n'avait pas de porte : elle est dessinée par `porteTel`.
- Images : `source/objets-3d/vie.py`, puis `source/decor-loup/7-appels.py`. Son des trois coups : `8-toc.py`. Son des flashs : `9-flash.py`, un flash d'appareil photo (le « pop » et le « bonus » d'avant ont été refusés), le même pour les deux potions.
- Dans sa carte, la sorcière remue son chaudron avec une cuillère en bois ; le tourbillon passe du vert au rouge. Film de 5 secondes qui boucle, téléphone et TV (`FILMS_CARTE` dans `dessins.js`, `FILMS` dans `tv.js`) ; l'image fixe reste dessous si le film ne se lit pas ou si les animations sont réduites. Modèle : `source/objets-3d/chaudron.py`, puis `chaudron_carte.py`. Ces films servent partout où la carte est montrée en grand : l'appel, « Ma carte », ce que voit la voyante, et la carte d'un mort (`carte()` dans `jeu.js`, `deces()` dans `tv.js`).
- Une fois sur deux, au hasard, personne n'ouvre : elle retoque, la lumière du bas s'éteint, elle s'énerve et jette la fiole dans la fenêtre du haut, qui se brise ; mêmes flashs ensuite. Son de la vitre : `10-verre.py`. Le hasard ne dépend ni de la potion ni de la victime.
- La voyante (`COLLINE` et `colline()` dans `decor.js`) sort sur la colline, sa boule de cristal flotte à côté d'elle. Une fois sur deux, la boule s'éteint, tombe, roule jusqu'au village et plonge dans le puits, d'où sort un flash violet. Le hasard vient de l'heure de l'étape : tous les écrans voient la même chose, et il ne dit rien de son choix. Le choix attend la fin de la scène (`Village.pret`). Dans sa carte, la boule lévite et brille : `source/objets-3d/boule.py`. Son : `11-boule.py`.
- Le chasseur (`TIREUR`, `chasse()` et `tirer()` dans `decor.js`) joue quand il meurt, en plein jour. Il arrive mordu et griffé, boite, laisse des gouttes de sang, s'affale contre le puits, le dessous du pion face à nous, dans une petite flaque, et tend son fusil vers l'écran. Les vivants (3 à 10) sont en demi-cercle devant lui, vus de dos, plus gros au premier plan. Chaque joueur a son villageois, le même toute la partie (`peupler`, `habit` : cinq modèles en trois couleurs, `source/decor-loup/14-villageois.py`), sans aucun nom affiché : le mort d'avant n'est plus là, et c'est le bon qui tombe. Le canon passe sur quatre d'entre eux, toujours dans le même ordre : il ne dit pas qui (la cible dessinée a été refusée). Après son choix : le coup part, son chapeau s'envole, un villageois est soufflé, sa tête tombe. Une fois sur deux (heure de l'étape), son fusil s'enraye : clic, tous soufflent, il le secoue, tape dessus et le coup part tout seul (essayés et refusés : une lanterne cassée, un corbeau raté). La carte de la victime attend la fin (`Village.pret`, étape `tir` de 7,5 s dans `moteur.js`) ; le panneau des morts aussi. Le titre et la phrase « Coup de feu » attendent le coup (`Village.retard`, `Village.silence`). Pas de fantôme : essayé, refusé. Mort la nuit, il n'est pas annoncé le matin (`tait` dans `aube()`, `moteur.js`) : on le voit arriver blessé ; s'il est le seul mort, l'écran du matin est sauté. Condamné au vote, l'annonce reste.
- Son corps est en vraie 3D : `source/objets-3d/vie.py` calcule 25 directions de fusil, de tête et de chapeau, `source/decor-loup/12-chasseur.py` les range en planches et affiche `FACE` et `TAILLE` à recopier. Les autres pions sont souples (`souple`, `plier`) : l'image est coupée en tranches qui penchent, surtout au cou. Dans sa carte, il casse son fusil vers le bas, éjecte, charge deux cartouches et épaule : `source/objets-3d/fusil.py`. Sons : `13-fusil.py`, montés avec de vrais enregistrements CC0 de bigsoundbank.com (`source/sons/bigsoundbank/`) ; les bruits fabriqués par calcul ont été refusés.
- Les loups (`MEUTE` et `meute()` dans `decor.js`), toujours dans le décor du village : une silhouette noire de villageois, sans visage ni chapeau, monte vers la forêt et se transforme en loup, puis hurle ; deux autres se transforment dans l'ombre des maisons ; des yeux s'allument dans la forêt ; ils reniflent les portes, puis se plantent face à nous pendant que la meute choisit ; à la fin ils repartent par le chemin, de plus en plus petits, dans la forêt. Toujours trois, tous pareils, aux couleurs de la carte du loup-garou, sur tous les écrans : ni le nombre de loups, ni leur victime, ni un loup spécial (le loup blanc surtout) ne doivent se deviner. Essayé, refusé : des loups rouges, on ne les reconnaissait pas ; un plan serré devant la lune ; des loups deux fois plus grands que les villageois. Ils gardent leur vraie tête de loup dans le village ; le pion déguisé reste sur les cartes. Corps, tête et queue séparés : `source/objets-3d/meute.py`, rangés par `source/decor-loup/15-meute.py`. Dans la carte, un villageois se transforme en loup : `source/objets-3d/transformation.py`. Les loups robots attendent 10 secondes de plus (`arbitre.js`). Hurlements : un vrai enregistrement du parc de Yellowstone (domaine public, `source/sons/nps/`), monté par `17-hurlement.py` : `hurlement` (un loup seul, puis la meute répond) dans leur scène, `hurle` (le loup seul) quand la nuit tombe.
- Les loups, une fois sur deux (`variante`, heure de l'étape) : deux loups sortent de la forêt, le troisième, encore silhouette, rate sa transformation deux fois, à l'écart contre la maison de gauche, avant d'y arriver.
- Le garde (`RONDE`, `ronde()`) : il arrive avec sa lanterne, éclaire une porte, toujours la même, puis se poste. Une fois sur deux, il jongle avec sa lanterne et la prend sur le casque. Rien ne dit qui il protège. Aucun bruit (refusés).
- Le puits est un obstacle (`PUITS`, `contourner()`) : loups, garde et Cupidon en font le tour, personne ne marche dedans.
- Cupidon (`AMOUR`, `amour()`) : le pion rose de sa carte, boucles blondes, petites ailes, sans bras, son arc flotte devant lui. L'arc est dessiné à part (`arc()`), il tourne vers la vitre visée avant de tirer, et la tête suit (cases 5 à 9). Soit il arrive sous l'arbre, tire ses deux flèches et repart ; soit il se tient sur le toit de droite, tire, saute de joie, perd l'équilibre, bat des ailes, reste un instant en l'air et tombe derrière la maison : tout tremble un petit coup, un peu de poussière monte, puis il ressort à pied par le coin gauche de la même maison (`mur`, `tour`), en fait le tour en boitant, la figure cassée, et vient vers nous. Refusé : réapparaître devant par le bord de l'écran (coupure). Il n'apparaît jamais d'un coup : dans les deux scènes, il sort petit à petit de derrière une maison, comme la sorcière (sous l'arbre : la maison de gauche ; après la chute : celle dont il est tombé). Il doit rester vivant : 30 poses (ailes, clignement, clin d'œil, rire, panique), le corps qui respire, se penche et rebondit (`calmer`, `jouer`, `corps`), des petits cœurs. Les flèches ne font aucun bruit ; la vitre fait un flash en forme de cœur, avec un seul bruit, `fouh` : le premier coup de celui des flashs de la sorcière. Les vitres qui flashent en rose sont toujours les mêmes : elles ne disent pas qui est amoureux. Refusé : un bébé en couche, un vieux bébé, assis dans l'arbre, tirer en volant, un trou et des tuiles devant le toit, des bras.
- Le loup noir (`FUMEE` et `fumer()` dans `decor.js`) : il sort petit à petit de derrière la maison de gauche, renifle la porte, souffle une fumée noire dessous, et deux yeux rouges s'ouvrent à la fenêtre. L'autre version : il avale sa fumée, hoquette, tousse, disparaît dans son nuage et recommence, vexé. Toujours la même scène et la même maison, qu'il transforme quelqu'un ou non. Images : `COULEUR=noir` avec `meute.py`, puis `15-meute.py noir` ; fumée : `18-fumee.py`. Dans sa carte (`fumee_noire.py`), le loup-garou normal est avalé par la fumée et en sort loup noir. Refusé : des yeux rouges seuls dans l'ombre au début, un voile sombre sur le village, une fumée violette ou en bulles, une fumée qui part des yeux, des yeux plus larges que la vitre, les loups rouges qui rôdaient dans la nuit rouge (retirés), la porte du téléphone trop claire dans la nuit rouge.
- Images du garde et de Cupidon : `source/objets-3d/nuit.py`, puis `source/decor-loup/16-nuit.py`, qui affiche `ACTEURS`. Carte du garde : `lanterne.py`. Carte de Cupidon : `coeur_perce.py`, la figurine d'origine ; la flèche, avec une pointe en forme de cœur, traverse le cœur, des petits cœurs s'envolent, une autre se plante et il bat des ailes. Refusé : un bébé doré en couche. Les robots attendent la fin de ces scènes (`Robot.SCENES` dans `arbitre.js`).
- Deux styles à ne jamais mélanger : dans le village, des pions mats en couleurs plates, aussi épurés que le chasseur (yeux noirs unis, peu de détails) ; sur les cartes, la figurine dorée et laquée, sans visage. Dans le village, le plus dessiné possible : le garde, Cupidon et la meute ont une seule ombre douce, et rien ne fait d'ombre sur le reste (`SIMPLE` dans `vie.py`).
