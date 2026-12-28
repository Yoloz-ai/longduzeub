# Interface : les matières

L'interface suit le « Style des images » du Profil : laque et or, verre coloré, marbre et bois. Demande : des écrans plus travaillés, moins « pâte à modeler », et une TV dynamique comme un jeu télé. **Essai sur le menu et le Loup-garou, accord attendu avant de l'étendre.**

## Fichiers
- `commun/matieres.js` (dans `<head>`, avant la feuille) : met `data-style` = `laque`, `verre` ou `matiere` sur `<html>`. ES5, sert aussi à la TV. `?style=verre` force un style pour essayer.
- `commun/matieres.css` : à charger **en dernier** sur les pages de téléphone. La couleur vient toujours de `--teinte` du jeu.
- `commun/matieres/` : textures sans raccord, faites par `source/matieres/matieres.py`. `commun/polices/` : Gloock, Unbounded, Marcellus (licences à côté).
- `loup-garou/tv-scene.css` : l'habillage et la mise en scène de la TV, après `tv.css`.

## Règles
| | Laque et or | Verre coloré | Marbre et bois |
|---|---|---|---|
| Bouton principal | or brossé, texte gravé | verre clair | dalle de marbre |
| Autres boutons, cases | laque noire, filet d'or | verre teinté | noyer, jonc de laiton |
| Titres | Gloock | Unbounded | Marcellus |
| Coins | 14 px | 26 px | 5 px |

- Le texte courant reste en Host Grotesk. Rien d'écrit sur la poudre d'or ni sur les reflets.
- TV : titre en plaque en haut, joueurs en plaques, phrase dans un bandeau en bas. Un rideau de la matière choisie se ferme entre les grands moments seulement (nuit, jour, vote, fin). Les entrées ne rejouent pas quand un détail change.

Voir [[Style studio]] et [[Objets 3D]].
