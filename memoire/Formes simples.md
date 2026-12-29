# Formes simples

Habillage des écrans des 20 jeux, dans le même dessin que le village du [[Décor du Loup-garou|Loup-garou]]. Loup-garou validé le 2026-12-29 ; les 19 autres jeux sont faits le même jour sur la branche `formes-tous-jeux`, à valider sur captures avant la mise en ligne. Le menu n'a pas changé.

## Le dessin
- Couleurs unies avec un seul pan plus sombre coupé en biais. Couleur vive pour l'action principale, crème pour les titres et ce qui est choisi. Police Outfit. Coins de 16 px, 22 px pour les fenêtres.
- Pas de blanc pur, sauf le papier des dessins, les photos, les cartes à retourner et les carrés à scanner.
- La laque, le verre et le marbre restent refusés pour les écrans.

## Les fichiers
- Loup-garou : `loup-garou/formes.css` (téléphone) et `loup-garou/formes-tv.css` (TV). Sur la TV, chaque joueur est sur une plaque, pour lire son nom devant les maisons.
- Les autres, téléphone : `commun/formes.css`, chargé en dernier. Chaque jeu règle `--vif`, `--vif-ombre` et `--sur-vif` au début de son `style.css` ; les autres couleurs se calculent avec `--teinte` et `--carte`. Sous du texte blanc, `--vif` garde un contraste d'au moins 4,5.
- Les autres, TV : `tele/formes.css`, chargé en dernier. Les TV anciennes n'ont pas de variables : les couleurs de chaque jeu sont en dur, dans le bloc « Formes simples » à la fin de son `tv.css` ou `ecran.css`. Changer une couleur dans `style.css` ne change donc pas la TV.
- L'ancien nom de police « Host Grotesk » donne aussi Outfit dans ces pages : les textes dessinés par le code suivent.
- Nouveau jeu : charger ces deux feuilles en dernier, régler les trois couleurs, ajouter le bloc TV.
