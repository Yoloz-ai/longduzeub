# Arènes de Casse-boulons

Les originaux PNG des six fonds et des premières plateformes sont dans `originaux/fonds/` et `originaux/atlas/`. Les compléments sont dans `textures/`. Les aperçus du [Fjord](apercus/fjord-final.jpg), de la [Forge](apercus/forge.mp4), des [Jardins](apercus/jardins.mp4), de [Minuit](apercus/minuit.mp4) et des [canons](apercus/canons.png) sont indépendants du jeu.

Pour refaire une vidéo, lancer depuis un dossier temporaire vide hors synchronisation `node "$projet/source/casse-boulons/arenes/apercus/minuit.mjs" "$projet" ffmpeg` avec la racine absolue dans `$projet`. Même principe pour `forge.mjs` et `jardins.mjs`. Chrome et FFmpeg sont nécessaires.

## Jardins suspendus

Le moulin et la fontaine alimentent trois cascades animées dans `dessin.js`. Les remous suivent la hauteur du lac et ses reflets reprennent le fond peint. La planche ajoute aux quatre îles d’origine un aqueduc, un refuge et un lotus issus de `textures/jardins.png`, dessinés avec ImageGen. Pour reconstruire dans un dossier existant et tester les sauts depuis la racine du projet, exécuter ces commandes.

```powershell
node source/casse-boulons/arenes/jardins.mjs ffmpeg $sortie
node source/casse-boulons/arenes/sauts.mjs lac
```

## Forge abyssale

Le fond reste inchangé. La planche rassemble quatre anciens motifs et cinq nouveaux reliefs illustrés avec ImageGen dans `textures/forge.png`. Les plaques de basalte sont calculées hors jeu. Dans `dessin.js`, la lave suit le niveau du moteur. La goutte du creuset, les braises et les lueurs ne font aucun dégât. Pour reconstruire dans un dossier existant et tester les sauts depuis la racine du projet, exécuter ces commandes.

```powershell
node source/casse-boulons/arenes/forge.mjs ffmpeg $sortie
node source/casse-boulons/arenes/basalte.mjs ffmpeg "$sortie/volcan-lave.jpg"
node source/casse-boulons/arenes/sauts.mjs volcan
```

## Corniches du fjord

Ouvrir `Corniches.blend` dans Blender 5.3 et afficher la caméra de face. Les textures sont intégrées. Les quatre bas-reliefs reprennent les illustrations de `textures/`. Les défenses, la rune, les montures, les pierres et les anneaux ont leurs propres géométries. Le jeu utilise le rendu précalculé, le masque existant et les reflets animés de `dessin.js`.

Pour reconstruire la scène depuis la racine, choisir un dossier de sortie distinct. Le script régénère le fichier Blender et le rendu dans ce dossier.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' -b --factory-startup --python-exit-code 1 -P source/casse-boulons/arenes/corniches.py -- $sortie 1.5 24
ffmpeg -i "$sortie/corniches.png" -vf scale=1536:1024:flags=lanczos -q:v 2 "$sortie/banquise-sol.jpg"
```

Le fond du jeu est identique à `textures/banquise-fond.jpg`. La fonction `mer` de `dessin.js` échantillonne directement ce lac peint et anime ses reflets au niveau fixé par le moteur. La bande réaliste de `fjord.py` a été écartée.

Le JPEG des quatre premières plateformes est conservé sous `textures/corniches.jpg`. Les quatre motifs suivants sont des illustrations ImageGen réalisées avec cette famille de plateformes comme référence. Fenrir, le drakkar, le bouclier et le corbeau occupent chacun une entrée distincte de la planche. Pour reconstruire la planche de huit plateformes et vérifier les sauts depuis les nids, exécuter depuis la racine avec un dossier de sortie distinct.

```powershell
node source/casse-boulons/arenes/fjord.mjs ffmpeg $sortie
node source/casse-boulons/arenes/sauts.mjs
```

Pour Minuit sur les toits, reconstruire la planche avec `node source/casse-boulons/arenes/minuit.mjs ffmpeg $sortie` puis vérifier les trajets avec `node source/casse-boulons/arenes/sauts.mjs toits`. Les animations de `horlogerie` dans `dessin.js` utilisent les coordonnées locales de chaque bâtiment.

Le test relie les plateformes permanentes à partir de sauts isolés avec les cinq tanks. Il ne garantit pas la réussite de sauts enchaînés, ni l'équilibre en multijoueur.

Les supports de `essais/`, `architecture.py` et `export.mjs` appartiennent à une proposition écartée. Ne pas exporter ces essais vers le jeu.
