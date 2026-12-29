# Jeux de bluff

Loup-garou, Undercover, Qui de nous ? et Le menteur. Retour à l'[[Accueil]].

## Loup-garou

- **Rôles et nombre de joueurs** : `DES` dans `loup-garou/roles.js` dit à partir de combien de joueurs chaque rôle va. « Au choix » grise les autres (« Dès 8 joueurs »), « Surprise » les évite. Un loup au plus jusqu'à 5 joueurs, ensuite un de plus que conseillé.
- **Un joueur s'en va** : un bot prend sa carte (« (bot) » après son nom). L'app fermée puis rouverte la lui rend ; « Quitter » est définitif jusqu'à la partie suivante.
- **L'hôte ne répond plus** : l'arbitre est sur son téléphone, donc la partie s'arrête s'il s'éteint. Un autre téléphone allumé prend le relais après une minute environ. La TV affiche alors quel téléphone rallumer, et revient à son accueil après 5 minutes (`surveiller` dans `loup-garou/tv.js`).
- **TV à 18 joueurs** : neuf joueurs par ligne au-delà de 16 (`foule`), et plusieurs morts d'un coup restent sur une ligne (`duo`, `serre s3` à `s5` dans `loup-garou/tv.css`).

## Undercover

- **Un joueur s'en va** : un bot prend sa place, même pendant la lecture des mots, et la rend s'il revient (`remplacer` dans `undercover/jeu.js`).
- **Nombre secret** : un réglage cache combien il y a d'infiltrés jusqu'à la fin (`options.cache`).

## Qui de nous ?

- **Proposer une question** : chacun peut en écrire une pendant la partie, elle passe à une des questions suivantes. La fenêtre reste ouverte quand l'étape change.

## Le menteur

- **Deux façons de jouer** : « Vérité ou bluff », ou « Deux vérités, un mensonge » (`mode: "trois"`, à plusieurs téléphones seulement).
- **« Je suis sûr »** : 2 points si on a raison, 2 points pour le menteur sinon.
- **Nos questions** : les questions écrites par le groupe se mélangent aux autres.
- **TV** : `menteur/tv.html`. Les votes tombent un par un, puis la vérité. Le calcul du temps est à la fois dans `verdict` (tv.js) et `attenteTV` (jeu.js) : changer les deux ensemble, sinon le téléphone dévoile la réponse avant la TV.

## Le déroulé de jeu télé

Les TV d'Undercover, Qui de nous ? et Le menteur suivent le même ordre avec `tele/scene.js` : générique, présentation des joueurs, bandeau à chaque étape, puis podium ou rideau. Une TV rechargée en pleine partie ne rejoue pas le générique.
