# Jeux d'action

Braquage, Mini-jeux en rafale, Bataille de tanks et Course de fous. Voir aussi [[Architecture]] et [[Style studio]].

## Dans les quatre
- La flèche en haut à gauche ouvre la feuille « La partie » : règles, pause, terminer, quitter.
- Trois formules toutes faites avec leur durée. Une phrase d'aide à la première partie. Un motif, une forme ou un mot en plus de chaque couleur.
- Les fichiers lus par la TV restent en vieux JavaScript (ES5).

## Braquage
- Un pouvoir par joueur, une seule fois : temps, indice gratuit, erreur couverte, écouter un autre, prendre la main.
- Au milieu, vote entre deux chemins. Le raccourci donne 45 s, mais les erreurs y coûtent double.
- Traître en option dès 4 joueurs. Il a deux sabotages anonymes, et l'équipe vote avant la finale. Son identité reste dans le canal « arbitre », jamais dans `etat` avant le vote.
- Campagne : les neuf univers à la suite, butin et matériel gardés sur le téléphone de l'hôte.
- Étoiles : réussir, garder un quart du temps, une erreur au plus sans aide.
- Étape « immobile » : un doigt posé et plus un geste. Le coffre peut se tourner avec le téléphone.

## Rafale
- Six mini-jeux de plus. Ceux qui se jouent en bougeant ne sortent que si tous les téléphones le permettent.
- Une manche surprise où le premier perd une vie. Duel final avec paris des éliminés. À plus de huit, deux joueurs perdent une vie par manche.
- Écartés : souffler dans le micro (une autorisation de plus) et la bombe à se passer.

## Tanks
- Modes : chacun pour soi, équipes, drapeau, base à défendre, un géant contre tous.
- Trois tanks avec un pouvoir chacun, neuf terrains, coup de pouce au dernier (désactivable), ralenti final.

## Course
- Sept circuits, dont trois avec raccourci et tremplins. Fantôme du record, photo d'arrivée, essai du volant de 10 secondes.

## Déroulé de jeu télé (deuxième tour, 2026-12-28)
Les quatre TV utilisent `tele/scene.js` : générique, présentation des joueurs, rideau entre les écrans, classement qui glisse, podium et prix de fin. Sur le téléphone, le résultat attend celui de la TV (Rafale, Tanks, Course).
- **Rafale** : trois mini-jeux de plus (ballon, paires, tempo), choix des mini-jeux par l'hôte, records personnels, roulette avant la surprise.
- **Tanks** : bonus « obus guidés », annonces (premier tank, doublé, triplé, vengeance), prix (précision, tanks détruits, tirs contre soi). Choix du tank en 6 s.
- **Course** : dérapage (frein et volant, on lâche quand c'est jaune), départ canon (toucher pile au « Partez ! », trop tôt le moteur cale), annonce du nouveau meneur, revanche directe sur d'autres circuits.
- **Braquage** : imprévus réglables (contre la montre, chuchoter, relais), une étape sur deux environ, jamais la première, la dernière ni un raccourci. Prix de fin.
- La TV du Braquage a sa propre page : flèches pour le clavier du code, Échap ou Retour pour quitter.
