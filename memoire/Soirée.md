# Soirée

Un seul salon sert toute la soirée : l'hôte change de jeu, les téléphones et la TV suivent avec le même code.

- `Partie.changerJeu` (`commun/salon.js`) écrit le nom du jeu dans le salon. Chaque téléphone le voit et ouvre `../jeu/?code=…&suite=1`, qui entre sans rien demander.
- Le nom donné à `Salon.ouvrir` doit donc être celui du dossier. Tueur reste à part (`soiree: false` dans `jeux.js`), car sa partie dure des jours.
- Un jeu doit s'ouvrir tout seul avec `?code=` dans l'adresse.
- Le lien d'invitation passe par le menu (`?code=`), qui cherche le jeu en cours : `commun/rejoindre.js`.
- Un retardataire attend et entre à la partie suivante (`Salon.guetter`).
- Compte : le code de secours est une copie du compte rangée comme un groupe d'une seule personne. Le code du groupe marche aussi, en choisissant qui on est.
- iPhone en silencieux : `navigator.audioSession` dans `commun/sons.js`, sauf dans les jeux où un bruit trahirait quelqu'un. À essayer sur un vrai iPhone.

Voir [[Architecture]].
