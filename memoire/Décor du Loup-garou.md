# Décor du Loup-garou

Le fond de la partie est une place de village dessinée, sur téléphone et TV. Choix du 29/12 : « formes simples », les figurines des cartes restent en 3D, avec un contour de carte (écarté : la version aux contours encrés). Dessin original, à ne pas rapprocher d'un jeu existant.

## Il suit la partie
- **Nuit** : ciel indigo, fenêtres allumées, brume.
- **Loups et autres attaques** : lune rouge, yeux qui clignent dans le noir.
- **Matin** : lueur de l'aurore, puis plein jour, avec un vrai cri de coq (`commun/sons/bruits/coq.mp3`, CC0).
- **Vote et verdict** : lumière de fin d'après-midi.

## Fichiers
- `loup-garou/decor/` : `nuit`, `rouge`, `jour`, en version téléphone et `-tv`. Une seule série pour tous les styles d'images.
- Téléphone : `data-moment` et `data-scene` sur `<body>`, règles en haut de `style.css`. TV : classe `s-<étape>` sur `#ciel`, règles en haut de `tv.css`.
- Images refaites avec `source/decor-loup/` (modèle libre FLUX.2 klein 4B, calculé sur place, gratuit). Le rouge et le jour partent de l'image de nuit : les trois se superposent exactement, il faut donc les refaire ensemble.

Voir [[Style studio]] et [[Jeux de bluff]].

## Transitions

Demande : rien ne bouge, seules les lumières et le ciel changent, en dégradé et en douceur.

- Les trois images ont exactement le même dessin, celui de la nuit. `source/decor-loup/4-meme-dessin.py` reporte dessus les couleurs de l'attaque et du matin. Refaire une lumière : repasser par ce script, jamais une image dessinée à part.
- La lumière part de la lune ou du soleil (calque `.halo`), puis gagne tout le village, en 6 secondes environ.
- Sur la TV, `poser` (tv.js) efface l'ancienne scène pendant que la nouvelle arrive, et ne redessine rien si rien n'a changé. Sur le téléphone, `effacer` et `venir` (jeu.js) font pareil ; pas d'ancienne scène qui s'efface sur un téléphone partagé, pour ne rien montrer de secret.
