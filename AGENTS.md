# Longduzeub

## Conduite du travail

- Qualité avant économie. Réponds brièvement en français. Estime la durée, signale tôt blocages et dépassements, puis résume résultat, preuves et limites.
- Décide des détails techniques dans le périmètre demandé. Intègre les corrections en priorité. Pose une question seulement si la réponse change la décision.
- Si un plugin, une compétence, un accès, une autorisation ou une précision manque pour obtenir le résultat demandé, demande-le à l’utilisateur dès que le besoin apparaît. Explique en quoi cela change le résultat.
- Avant édition, vérifie racine Git, branche, état (index et fichiers non suivis compris) et diff ciblé. Relis le diff après toute intervention possible d’un autre outil. Préserve le travail local. Ne modifie jamais `main`. Aucun commit, changement de branche, envoi distant, fusion ou déploiement sans accord explicite.

## Continuité avec Claude

- Lis la note du sujet dans `memoire/` (carte dans `memoire/Accueil.md` si besoin). Confronte son bloc Reprise au code et au diff. Sans bloc, lis la section utile et le haut de `memoire/Journal.md`. Pour Fournaise, distingue le menu (`Casse-boulons.md`) du film d’accueil à créer (`Scènes d'accueil.md`).
- Pour une source Blender, une archive Obsidian ou une ancienne mémoire, consulte au besoin `.claude/ressources-locales.md`. Lis uniquement la source autorisée, sans parcourir les autres copies ni charger les archives en entier. Signale les ressources inaccessibles.
- À un jalon important, si autorisé et nécessaire, actualise le même bloc Reprise en dix lignes maximum (objectif, branche, choix, fichiers, tests, limites, suite). Une ligne au Journal existant si utile, sans doublon ni données privées.
- Cible la recherche avec `rg` et `node source/outils/plan.mjs FICHIER [NOM]`. Pour `partage.js`, pars de `source/partage.js`. Élargis selon les dépendances et les risques.
- Réutilise les preuves de Claude ou Codex si version, entrées et périmètre concordent. Vérifie les points critiques. Évite les doubles enquêtes et la délégation systématique. Après deux échecs similaires, réexamine les preuves et change d’hypothèse. Ne répète rien à l’identique sans élément nouveau.

## Création

- Pour le visuel, le son, les gestes ou un nouveau jeu, consulte `memoire/Préférences.md`. Note uniquement les goûts durables confirmés si autorisé.
- Pour une retouche (fumée seule, par exemple), montre le détail et préserve tout le reste. Pour une direction artistique majeure ouverte, propose trois esquisses comparables et recommande-en une. En attendant le choix, avance sur les tâches indépendantes demandées.
- Dans Blender, préserve les originaux, les deux scripts Fournaise et les choix validés. Réutilise scripts et rendus valides. En cas de doute, crée une sortie distincte. Montre tôt l’aperçu, vérifie le mouvement réel et garde la qualité finale.

## Tests depuis la racine

- Jeu isolé hors synchronisation — `node source/outils/controle-local/verifier.mjs --jeu undercover` (remplace `undercover` par le dossier du jeu).
- Code commun ou synchronisation, même hors de `commun/` — `node source/outils/controle-local/verifier.mjs --tous`. Cette règle prime sur le test isolé.
- Lis aussitôt `$LASTEXITCODE` sous PowerShell. 0 indique la réussite des contrôles exécutés, 1 une anomalie, 2 une cible invalide ou un résultat incomplet. Résume les anomalies et garde les preuves locales.
- Teste les régressions selon l’impact sur téléphone, TV et multijoueur (vues privées, reconnexion, départ de l’hôte). Environnement de test autorisé uniquement, jamais la production. Une simulation ne valide ni le matériel ni une partie réseau réelle.
