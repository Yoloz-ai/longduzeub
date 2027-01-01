---
tags: [jeu, tv]
---
# À fond sur la pédale

Dossier `a-fond/`, un téléphone chacun, 2 à 6 joueurs, ensemble ou à distance. Nom pour les statistiques : « À fond sur la pédale ». Le principe du Mille Bornes, mais avec notre nom et nos dessins : le site est public et « Mille Bornes » est une marque.

- Le premier qui fait pile la distance gagne. À son tour : une carte jouée ou jetée, la pioche est automatique.
- Attaque, parade, botte : accident, panne sèche, crevaison, feu rouge, limite à 50. Une botte protège toute la partie et fait rejouer.
- **Coup fourré** : après chaque attaque, 4,5 secondes de réplique (7,5 si quelqu'un passe par le réseau lent). Ce temps existe même quand la cible n'a pas la botte : sinon, on devinerait sa main.
- Équipes de deux à 4 ou 6 joueurs : une voiture pour deux, chacun sa main.

## Pourquoi deux sortes de règles

Mesuré avec les bots : en règles classiques, une partie à 4 chacun pour soi demandait près de 300 tours, et l'arrivée n'était presque jamais atteinte à 5 ou 6.

- **Rapides** (au départ) : on roule dès le début, une réparation suffit pour repartir.
- **Classiques** : feu vert pour démarrer, et encore un après chaque réparation.
- Dès 4 voitures, le paquet est plus gros (`CARTES[…].nb` dans `moteur.js`).
- Distance proposée : 1000 km à 2 ou en équipes, 700 à 3 ou 4, 500 à 5 ou 6. À 6 chacun pour soi, 1000 km reste possible mais le paquet finit souvent avant : le plus loin gagne.
- Les minutes affichées viennent de ces mesures (`TOURS` dans `jeu.js`, 8 secondes par tour) : à corriger après de vraies parties.

## Technique

- L'hôte garde la pioche et les mains (`canaux.arbitre`) ; chaque main ne part que chez son joueur. La TV ne reçoit que l'état public.
- `Moteur.conseil` sert aux bots et joue à la place de celui qui dépasse le temps.
- Images : `source/objets-3d/route.py` (`python petits.py route 320 64`), dans les trois styles. Les voitures viennent de `course/images`. La musique est celle de Course de fous.
- Pas encore de film d'accueil ni de tour complet au survol.

Voir [[Jeux d'action]], [[Objets 3D]], [[Formes simples]], [[Soirée]].
