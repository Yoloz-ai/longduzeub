---
tags: [jeux]
---
# Jeux d'extérieur

Ce qui a été ajouté à Fugitif, Tueur, Mission secrète et Chasse photo. Voir aussi [[Architecture]] et [[Soirée]].

## Fugitif
- « J'ai un problème » : la partie s'arrête pour tout le monde, la position est montrée aux autres. L'horloge du jeu ne compte pas les pauses : utiliser `maintenant()`, jamais l'heure du téléphone.
- Zones interdites dessinées au doigt, terrains gardés sur le téléphone, réglage de nuit, téléphone en poche.
- `film.js` : le film des trajets à la fin. Chacun peut ne pas y montrer le sien.

## Tueur
- Trêve, heures et lieux protégés, prime, finale. `article.js` écrit la gazette de fin.

## Mission secrète
- Histoires, duos, mission commune avec un traître, missions maison envoyées avec sa fiche.

## Chasse photo
- Équipes, votes par catégorie, album à enregistrer, écran TV (`tv.html`). La TV demande les photos une par une.

## À savoir
- Aucun son ne doit trahir un secret.
- Si l'état ou les actions changent, adapter `bots.js` (`entrainement.js` pour Fugitif).
- Essayé sur téléphones et TV simulés, pas encore sur de vrais iPhone.
