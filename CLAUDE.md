# Longduzeub

Des jeux entre amis : les téléphones servent de manettes, une TV peut servir d'écran. HTML, CSS et JavaScript simples, sans étape de construction. Les parties à plusieurs passent par Firestore. Réponds en français simple. Annonce brièvement la durée estimée de chaque tâche et préviens en cas de dépassement.

## Lire peu
- **La qualité passe avant l'économie** : lis tout ce qu'il faut pour bien faire, même un fichier entier si le changement le traverse, et teste comme d'habitude.
- Gros fichier : d'abord son plan, puis seulement le bloc utile :
  `node source/outils/plan.mjs fugitif/jeu.js` puis `node source/outils/plan.mjs fugitif/jeu.js montrer`
- N'ouvre pas `partage.js` (fabriqué depuis `source/partage.js`), `commun/jsqr.js`, `tele/qrcode.js`, `fugitif/leaflet/`, ni les crédits : `.ignore` les cache aux recherches.
- Lignes très longues : ajoute `| cut -c1-300` aux recherches dans le terminal.
- Captures : une planche plutôt que dix images, en grand dès qu'il faut juger un détail. Ne relis pas une image déjà vue.
- Notes : seulement celle de la demande (carte ci-dessous). `memoire/Journal.md` ne se lit pas en entier : on ajoute une ligne sous la date du jour, en haut (`head -5` suffit).

## Carte

Chaque jeu a son dossier : `jeu.js` (écrans du téléphone), `moteur.js` (règles), `style.css`, parfois `bots.js`. Pour les jeux avec TV : `tv.html`, `tv.js` ou `ecran.js`, `tv.css` ou `ecran.css`.

| Dossier | Note dans `memoire/` |
|---|---|
| `loup-garou` `undercover` `qui-de-nous` `menteur` | Jeux de bluff (+ Décor du Loup-garou) |
| `fugitif` `tueur` `mission-secrete` `chasse-photo` | Jeux d'extérieur |
| `braquage` `rafale` `tanks` `course` | Jeux d'action |
| `casse-boulons` `pied-au-plancher` | une note du même nom |
| `petit-bac` `bon-ordre` `plus-proche` `dessin` | Jeux de questions |
| `la-bombe` `longueur-onde` `dessin-telephone` `tournoi` | une note du même nom |
| `index.html` `jeux.js` `sw.js` `commun/` | Architecture (menu, hors ligne, sons) |
| `commun/salon.js` `commun/soiree.js` `compte.js` `classement/` | Soirée |
| `tv/` (code TV) `tele/` (commun aux écrans TV) | Formes simples |
| images 3D, `styles/`, `source/objets-3d` | Objets 3D, Style studio |
| `commun/scenes`, film d’accueil de Fournaise | Scènes d'accueil |

Pour le visuel, le son, les gestes ou un nouveau jeu, consulte `Préférences`. Sujet hors carte → `memoire/Accueil.md`.

## Règles
- Si un plugin, une compétence, un accès, une autorisation ou une précision manque pour obtenir le résultat demandé, demande-le à l’utilisateur dès que le besoin apparaît. Explique en quoi cela change le résultat.
- Vérifie branche et diff, protège les travaux en cours. Jamais sur main (production). Sans demande explicite, aucun commit, changement de branche, push, fusion ou déploiement.
- Dépôt public : ni données privées, noms, chemins personnels, clés ni codes de partie dans les notes.
- Reste dans la copie et le jeu visés. Priorité à `memoire/`. Pour retrouver une source Blender ou Fournaise, ou combler une lacune via Obsidian ou l’ancienne mémoire Claude, lire la rubrique utile de `.claude/ressources-locales.md` si disponible. Lecture externe ciblée si accès déjà permis, aucun import automatique. Vérifie les dépendances. Réutilise les preuves valides. Un responsable par tâche, sans double enquête.
- Travaille en direct sauf enquête lourde isolable → chercheur-rapide ou lot standard autonome → codeur-sonnet si utile. Agent absent ou transfert coûteux → en direct.
- Le principal garde architecture, synchronisation, bugs difficiles et arbitrages. Après délégation, vérifie le diff et les risques sans refaire les contrôles valides. Décide des détails techniques sans validation systématique.
- Après deux échecs similaires, revois l’hypothèse et change de méthode. Réponds brièvement, groupe les questions, précise erreurs, limites et tests manquants.
- Visuel : qualité demandée et validations priment sur Ponytail. Réutilise scripts et rendus valides. Vérifie les animations en mouvement. Petite retouche directe à montrer, aperçu tôt si important, trois esquisses comparables si création majeure.
- Attends le choix avant tout travail dépendant. Avance sur les tâches indépendantes demandées. Correction prioritaire, préserve le reste. Le principal consigne les goûts durables confirmés dans Préférences.
- Depuis la racine : `node source/outils/controle-local/verifier.mjs --jeu ID` (ID = dossier du jeu). Code commun ou synchronisation, même hors de commun/ : remplace `--jeu ID` par `--tous`. 1 = anomalie, 2 = incomplet ou cible invalide. Conserve les essais humains.
- Tests selon impact sur serveur local (Node si Python absent), mobile 390 × 844, TV, multijoueur, vues privées, reconnexion et départ de l’hôte. Bots seuls insuffisants. Après modification de commun/ ou de la synchronisation, ouvre tous les jeux du catalogue actuel.
- Jalon ou décision importante : le principal seul actualise Reprise (≤10 lignes) dans la note concernée de `memoire/` ([[liens]]) et le haut du Journal sans doublon. À la reprise, vérifie branche, diff, code et note. Sans bloc, lis la section utile et le haut du Journal.
