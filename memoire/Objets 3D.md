# Objets 3D

Calculer les images avec Blender sans frais. Chercher d’abord dans `source/objets-3d/`. Pour les sources externes et la carte AMD, voir `.claude/ressources-locales.md` si présent. Pour Fournaise, commencer par [[Casse-boulons#Reprise]].

```bash
uv venv -p 3.11 v && uv pip install -p v/bin/python bpy
export STYLE=laque                                # ou verre, ou matiere
v/bin/python styles.py photos 690 1495 48         # photo de menu de chaque jeu
v/bin/python styles.py objets 520 520 64          # le même objet, sans fond
SANS_FOND=1 v/bin/python styles.py loup-garou 600 780 48   # rôles, sans fond, en laque seulement
node assembler.js                                  # pose les rôles devant leurs décors, dans loup-garou/cartes
v/bin/python styles.py undercover 360 360 64
v/bin/python village.py nuit 690 1495 32 telephone   # nuit ou jour ; 1600 900 32 tv
v/bin/python petits.py fugitif 256 48             # course, rafale 300, themes 300, passe 420, contours 480, fonds 1200, jeux 520, tanks 180, autos 180
bash ranger.sh out/laque ../..                    # réduit et range tout
bash ranger.sh out/verre ../../styles/verre
```

- Un style complet demande environ 20 minutes de calcul (40 pour le verre), à lancer en plusieurs parties.
- `studio.py` : les formes de base et les objets des 15 premiers jeux. `personnages.py` : les rôles. `styles.py` : les matières et les lumières des trois styles. `petits.py` : tout le reste, dont La bombe et Le menteur.
- La tête de loup (loups, renard, chien, menu, passe) : forme « Low-Poly Wolf Head » de TlVl8, CC BY 4.0, sommets dans `loup.json`, crédit obligatoire dans `loup-garou/credits.html`. Les arêtes dorées (`aretes()`) ne suivent que les angles marqués.
- Les réactions des parties (`r-*.png`) : liste `reactions` de `petits.py`. Des masques de théâtre et des objets, pas des visages ronds : les émojis ne plaisent pas.
- Nouveau jeu : ajouter son objet dans `petits.py` (`JEUX` et `photos`), le calculer en laque et or seulement, voir [[Préférences]].
- L'objet d'une photo est dans la moitié haute ; le sol vide en bas laisse la place au texte.
- Garder les noms et les fonds transparents : `commun/objets/` et `undercover/personnages/` servent aussi de photos de profil et de médailles.

- Loup-garou : les images des rôles n'ont pas de contour. Il est posé par-dessus, dessiné par `node loup-garou/cartes/cadres.js`.

## Les circuits de Course de fous
Les sept circuits sont des scènes entières vues **pile du dessus**, comme les voitures, avec une seule lumière : les ombres tombent en bas à droite. Avant, maisons et arbres étaient vus de côté et les voitures 3D semblaient « pas à leur place ». Images dans `course/decors/` (les mêmes pour les trois styles) : sept fonds 1920 × 1080 et cinq objets de piste.

```bash
cd source/objets-3d/circuits
node donnees.js desert                                          # le tracé, lu dans course/moteur.js
blender -b --factory-startup -P circuit.py -- desert 1920 128   # rendus/circuit/desert.png, environ 1 min
blender -b --factory-startup -P objets_piste.py                 # cadeau, banane, huile, accel, tremplin
```

`circuit.py` fait la piste et la lumière, `decors.py` les six autres lieux. Les fonds vont en JPEG (qualité 84), les objets en PNG de 216. Si un tracé change dans `moteur.js`, refaire son image, sinon la piste dessinée ne correspond plus. Le cadre du tableau est dans l'image, le texte est écrit par la TV. Une image absente : `dessin.js` reprend l'ancien décor.

## La voiture de Course de fous
`voiture.py` : une vraie carrosserie, en vue de dessus au cadrage du jeu, 8 couleurs et trois styles, 256 × 256. Elle remplace la voiture de `petits.py autos` : ne plus lancer cette liste, elle remettrait l'ancienne. Elle tourne avec Blender installé (`blender -b`), sur carte AMD ou processeur. Mode d'emploi en tête du fichier.

## Le tour de l'objet, à la souris
Un film d'une seconde par jeu dans `commun/tours-laque/`, même cadrage que la photo : `<jeu>.webm` pour la souris, `<jeu>.mp4` en grand pour le téléphone, où l'objet tourne quand on glisse vers le jeu. `index.html` le pose sur la photo pendant le tour. Toucher l'objet ouvre le jeu.

```bash
python tour.py undercover            # 64 images (60 par seconde), 160 s par jeu ; sans nom : les 15 jeux, 40 min
bash film.sh /chemin/commun/tours undercover
```

Vérifier le périphérique réellement utilisé par `carte()` dans `studio.py` avant d’estimer la durée. Avec une carte graphique (`carte()` dans `studio.py` : NVIDIA ou AMD), 2 à 4 minutes par jeu. `tour.py` connaît aussi les six jeux récents. Le boulon de Casse-boulons est dans `petits.py` ; `fournaise.py` (l'ancien tank du menu) n'est plus appelé. Un film absent est ignoré : l'icône grossit seulement.

Nouvelle photo d'un jeu = refaire aussi son film, sinon l'image saute au début du tour.

## Les scènes d'accueil
À l'ouverture d'un jeu, l'objet joue une petite scène de jouet, passe au ralenti et **se fige en pleine action**. `Accueil.creer({ film: { src, bruits } })` dans `commun/accueil.js`. La première image est la photo du jeu.

```bash
python tank_tire.py 540 12            # le centre net (téléphone)
python tank_tire.py 300 10 large      # tout l'écran d'un ordinateur, en petit
python scene.py out/tank-tire out/tank-large ../../commun/photos/tanks.jpg ../../commun/scenes/tank
# les autres jeux : python scenes.py JEU 540 12, puis python scenes.py JEU 300 10 large (dossiers out/scene-JEU et out/large-JEU)
```

Liste et état des scènes : [[Scènes d'accueil]].

## Où vont les images
`commun/photos`, `commun/objets`, `undercover/personnages`, `loup-garou/cartes`, et `images/` dans `fugitif`, `course`, `rafale`, `plus-proche`, `tanks` et `classement`. Mêmes chemins dans `styles/verre/` et `styles/matiere/`.

Le choix du style est expliqué dans [[Style studio]].

## Icônes animées
- L’ancien essai d’animations d’icônes fabriquées par Claude a été refusé. Conserver le tour de l’objet décrit dans [[Préférences]] quand le film existe. Le support pour de futures animations fournies est dans `commun/anime.js`.
