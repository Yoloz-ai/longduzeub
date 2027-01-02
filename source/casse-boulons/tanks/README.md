# Casse-boulons · Tanks de combat

Ouvrir [la galerie](index.html) dans un navigateur depuis une copie du dépôt. Chaque fiche utilise la police Lilita One du jeu et ses images locales. Les vidéos permettent de retrouver le mouvement validé sans exécuter les scripts.

Les cinq silhouettes sont validées. Les quatre animations sont des prototypes de présentation. Le combat utilise les nouvelles planches dans `casse-boulons/tanks/`. La version de travail avec les canons ajustés porte le suffixe `-3d2`. Le menu au boulon cassé, le logo et le film d’accueil sont des sujets distincts.

## Choix à conserver

| Tank | Modèle retenu | Mouvement et détails |
|---|---|---|
| [Bourrin](bourrin/index.html) | Samouraï II-B | L’étendard et son emblème ondulent ensemble. Des pétales passent devant et derrière. Les narines sous la corne se dilatent et laissent échapper deux jets de fumée. [Vidéo](bourrin/reference.mp4) |
| [Crapule](crapule/index.html) | Sous-bois B, canon Volutes | Bois violet veiné, huit tubes sertis, embout évasé. Le sac vocal gonfle puis se relâche. Les champignons libèrent des spores, sans bulles fixes. [Vidéo](crapule/reference.mp4) |
| [Givral](givral/index.html) | Jötunn G | La rune du casque s’allume, les glyphes du canon suivent, puis la brume et les éclats de givre sortent du canon. [Vidéo](givral/reference.mp4) |
| [Néant](neant/index.html) | Débris célestes G2, canon Pulsar agrandi de 8 % | Trou noir intégré au corps. Les filaments et étoiles filantes passent derrière et devant le tank. [Vidéo](neant/reference.mp4) |
| [Fournaise](fournaise/index.html) | Géode de feu K, reflets adoucis | Roche sombre et cristaux translucides multicolores de tailles variées. Seul le modèle fixe est validé. La fiche compare les deux finitions, la version retenue est à droite sur grand écran. |

Pour une nouvelle proposition, montrer une seule animation sur un seul tank, puis attendre la validation. Le prochain effet à proposer est celui de Fournaise.

## Fichiers et retouches

- Chaque sous-dossier contient la scène éditable `modele.blend` et le rendu transparent `tank.png`. Les scènes ont été ouvertes sous Blender 5.3 avec leurs textures intégrées. Les deux fichiers `precedent.png` de Néant et Fournaise servent uniquement à la comparaison.
- `index.html` et `apercu.js` reproduisent les présentations. Les boucles durent 12 secondes. Le dessin des effets se fait dans un repère de 1 000 × 745. Les fonctions `sakura`, `souffle`, `spores`, `givre` et `filaments` sont dans les scripts des tanks correspondants. Les narines de Bourrin font partie du dessin du souffle. Elles ne sont pas sculptées dans le modèle.
- Les deux scènes animées utilisent des clés de forme Blender. Les autres effets sont calculés dans le navigateur. Les PNG de `poses/` sont des rendus partiels superposés au rendu de base. Les positions ci-dessous sont en pixels depuis le haut gauche.
- **Bourrin** — scène de 96 images à 24 i/s. Les 48 poses de l’étendard correspondent aux images impaires de 1 à 95. Sur 1 630 × 1 214, extraire le rectangle de 410 × 414 à partir de (24, 110). La fonction `vent` interpole les poses sur 4 secondes.
- **Crapule** — scène de 360 images à 30 i/s. Pour regénérer les 25 poses sur une copie de travail, désactiver la courbe de la clé `Coassement` de l’objet `Sac vocal`, puis faire varier sa valeur de 0 à 1 par pas de 1/24. Sur 1 800 × 1 341, extraire le rectangle de 738 × 360 à partir de (396, 900). La fonction `respire` pilote le rythme.

## Passage au combat

**Fait le 2027-01-01** avec les scripts de `../export/`. Les étapes ci-dessous restent la règle pour refaire un tank.

1. Lire [la note du jeu](../../../memoire/Casse-boulons.md) et [le rendu actuel](../../../casse-boulons/dessin.js), en particulier `NEUFS`. Les anciennes sources du combat restent à leur emplacement documenté. Les fichiers de ce dossier sont les références pour les nouvelles apparences.
2. Partir d’une copie des scènes. Séparer le corps, le bas, le canon et la tête mobile de Bourrin. Dégager l’emplacement de la photo du joueur et retirer le visage de démonstration. Exporter les planches aux dimensions du moteur, puis ajuster les pivots, la vitre et le contact au sol. Ne pas remplacer directement les fichiers de `casse-boulons/tanks/` par les rendus entiers.
3. Rattacher les effets à leur pièce mobile, y compris pour le tir incliné et la vue miroir. Conserver les mouvements existants et le repli en cas d’image manquante. Les choix portent uniquement sur l’apparence. Ne pas changer les compétences, les collisions ou les règles.
4. Conserver les scènes, poses HD, vidéos et pages de comparaison hors des ressources chargées en partie. Viser le budget actuel de 350 Ko par tank. Vérifier la lisibilité et les performances sur téléphone et TV. Tester en local avec `node source/outils/controle-local/verifier.mjs --jeu casse-boulons` ou `--tous` si le code commun ou la synchronisation sont touchés.
5. Avant toute publication, distinguer les fichiers de travail des exports du jeu et faire confirmer le dépôt et la branche de destination. Ce transfert est local.
