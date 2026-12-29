---
tags: [jeu, tv]
---
# La bombe

Dossier `la-bombe/`, un téléphone chacun, 3 à 16 joueurs dans la même pièce. Nom pour les statistiques : « La bombe ».

- Un thème s'affiche. Celui qui a la bombe allume la mèche, dit une réponse à voix haute et touche un joueur pour la lui passer. Celui qui la tient quand elle explose perd une vie, le dernier en vie gagne.
- On ne peut pas la rendre à celui qui vient de la donner, sauf à deux.
- « Je refuse la réponse » : si plus de la moitié des autres refuse (éliminés compris), la bombe revient.
- Réglages : vies (1, 2, 3, 5), mèche (10 à 25, 20 à 50, 40 à 80 secondes), à qui tu veux ou au suivant, cinq genres de thèmes (« Syllabes » en option).
- L'heure de l'explosion est tirée au hasard et gardée par l'hôte seul. Le tic-tac sort du téléphone qui a la bombe et accélère avec le temps écoulé, sans la trahir. La musique se tait pendant la mèche.
- Une manche sur trois a une consigne pour la voix (« en colère », « sans bouger les lèvres »…, `CONTRAINTES` dans `themes.js`), réglage à part.
- Joker : une fois par partie, passer la bombe sans répondre ; on ne peut pas le refuser.
- Les éliminés peuvent souffler sur la mèche : 3 secondes de moins, une fois par manche.
- Pause, « Nos thèmes », nombre de réponses à la fin.
- Écran TV facultatif : les joueurs en cercle, la bombe vole de l'un à l'autre, la lumière rougit avec le temps écoulé (jamais avec le temps restant). Les places sont à égale distance le long de l'ovale (`ovale`), et la bombe se pose vers l'extérieur pour ne pas cacher la phrase du milieu ; vérifié de 3 à 16 joueurs.
- `isolation` sur `#scene` seulement pendant l'explosion (`:has(.eclats)`) : à l'accueil, elle faisait passer la photo par-dessus la flèche de retour.

Voir [[Jeux de questions]], [[Style studio]], [[Soirée]].
