# Longduzeub

Des jeux entre amis : les téléphones servent de manettes, une TV peut servir d'écran. HTML, CSS et JavaScript simples, sans étape de construction. Les parties à plusieurs passent par Firestore. Réponds en français, avec des mots simples.

## Lire peu

- **La qualité passe avant l'économie** : lis tout ce qu'il faut pour bien faire, même un fichier entier si le changement le traverse, et teste comme d'habitude.
- Gros fichier : d'abord son plan, puis seulement le bloc utile :
  `node source/outils/plan.mjs fugitif/jeu.js` puis `node source/outils/plan.mjs fugitif/jeu.js afficher`
- N'ouvre pas `partage.js` (fabriqué depuis `source/partage.js`), `commun/jsqr.js`, `tele/qrcode.js`, `fugitif/leaflet/`, ni les crédits : `.ignore` les cache aux recherches.
- Lignes très longues : ajoute `| cut -c1-300` aux recherches dans le terminal.
- Captures : une planche plutôt que dix images, en grand dès qu'il faut juger un détail. Ne relis pas une image déjà vue.
- Notes : seulement celle de la demande (carte ci-dessous). `memoire/Journal.md` ne se lit pas en entier : on ajoute une ligne sous la date du jour, en haut (`head -5` suffit).

## Carte

Chaque jeu a son dossier : `jeu.js` (écrans du téléphone), `moteur.js` (règles), `style.css`, `bots.js`, et pour la TV `tv.html`, `tv.js` ou `ecran.js`, `tv.css` ou `ecran.css`.

| Dossier | Note dans `memoire/` |
|---|---|
| `loup-garou` `undercover` `qui-de-nous` `menteur` | Jeux de bluff (+ Décor du Loup-garou) |
| `fugitif` `tueur` `mission-secrete` `chasse-photo` | Jeux d'extérieur |
| `braquage` `rafale` `tanks` `course` | Jeux d'action |
| `casse-boulons` | Casse-boulons |
| `petit-bac` `bon-ordre` `plus-proche` `dessin` | Jeux de questions |
| `a-fond` | À fond sur la pédale |
| `la-bombe` `longueur-onde` `dessin-telephone` `tournoi` | une note du même nom |
| `index.html` `jeux.js` `sw.js` `commun/` | Architecture (menu, hors ligne, sons) |
| `commun/salon.js` `commun/soiree.js` `compte.js` `classement/` | Soirée |
| `tv/` (code TV) `tele/` (commun aux écrans TV) | Formes simples |
| images 3D, `styles/`, `source/objets-3d` | Objets 3D, Style studio |
| `commun/scenes` | Scènes d'accueil |

Avant un changement d'apparence : `Préférences`. Autre sujet : `memoire/Accueil.md`.

## Règles

- Travaille sur une branche. `main` est la version en ligne : n'y fusionne qu'avec un accord clair.
- `commun/` sert à tous les jeux : après y avoir touché, ouvre tous les jeux.
- Après un changement important ou une décision : mets à jour la note concernée (format Obsidian, `[[liens]]`) et le Journal.
- Le dépôt est public : jamais de nom, d'adresse, de clé ni de code de partie dans les notes.
- Pour voir l'app : un petit serveur local (Node ; Python n'est pas toujours installé), puis une page de 390 × 844.
