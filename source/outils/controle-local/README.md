# Contrôle local de Longduzeub

PowerShell, Node 22 ou plus récent, Chrome installé. Depuis la racine de la copie `longduzeub-structure` du dossier utilisateur, hors OneDrive, branche `codex/optimisation-claude` :

```powershell
node source/outils/controle-local/verifier.mjs --jeu undercover
node source/outils/controle-local/verifier.mjs --tous
node source/outils/controle-local/verifier.mjs --autotest
node source/outils/controle-local/verifier.mjs --comparer "avant.png" "apres.png"
```

- Remplacer `undercover` par le dossier du jeu. Depuis ailleurs, passer le chemin absolu de `verifier.mjs`. Pour le code commun ou la synchronisation, toujours lancer `--tous`.
- Le ciblé capture l’accueil et la TV disponible. Le passage complet garde les anomalies. Le mode Essai vérifie le passage en jeu. Une TV fictive ne vérifie que l’attente.
- Les autotests créent leurs propres témoins. La comparaison accepte deux PNG RVB/RVBA 8 bits non entrelacés de mêmes dimensions, avec métadonnées colorimétriques concordantes. Elle contrôle chaque pixel, alpha compris, après relecture.
- Lire `$LASTEXITCODE` immédiatement. 0 signifie que les contrôles applicables ont réussi, 1 signale une anomalie, 2 une cible invalide ou un résultat incomplet. Une anomalie prime. Le résumé indique le chemin du rapport JSON, dans un nouveau dossier sous `%LOCALAPPDATA%\Longduzeub\controles`, avec les éventuelles captures et le profil isolé.
- Garder les essais humains pour le mouvement, les parties complètes, le matériel et le réseau réel, notamment les vues privées, la reconnexion et le départ de l’hôte. Aucun test de production.
