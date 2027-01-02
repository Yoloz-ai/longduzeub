# Copie sur SSD du 2 janvier 2027

La racine à copier est `longduzeub-structure`. La branche de travail est `codex/optimisation-claude`. Les fichiers locaux, y compris les sources Blender, les illustrations et les modifications non validées dans Git, font partie du travail à conserver.

1. Fermer les éditeurs et attendre la fin de la synchronisation. Vérifier la disponibilité des fichiers OneDrive et l’espace du SSD. Copier toute la racine vers un dossier vide hors OneDrive avec les fichiers cachés, `.git`, les fichiers ignorés, les fichiers non suivis et `atelier/`. Garder la source intacte. Un clone Git seul perdrait les changements locaux.
2. Comparer les fichiers et leurs empreintes entre les deux dossiers avant de modifier la copie. Le fichier `empreintes.json` fournit en complément un état du jeu et de ses sources à la date de préparation. Depuis la racine de la copie, sous PowerShell, exécuter le contrôle suivant.

```powershell
$liste = Get-Content -Raw -Encoding utf8 source/casse-boulons/empreintes.json | ConvertFrom-Json
foreach ($f in $liste) {
    if ((Get-FileHash -LiteralPath $f.chemin -Algorithm SHA256 -ErrorAction Stop).Hash -ne $f.sha256) { throw $f.chemin }
}
"$($liste.Count) fichiers vérifiés"
```

3. Le dossier de travail secondaire `atelier/casse-boulons` est sur `claude/pied-au-plancher`. Ses liens Git sont absolus. Dans la copie uniquement, vérifier les deux pointeurs `atelier/casse-boulons/.git` et `.git/worktrees/casse-boulons/gitdir` et les raccorder à leurs équivalents SSD avant de travailler dans cet atelier. Vérifier avec `git worktree list`, `git status --short --branch` et `git -C atelier/casse-boulons status --short --branch`. Aucun lien de la copie ne doit dépendre de OneDrive.
4. Vérifier les cinq scènes Blender et les aperçus, puis exécuter `node source/outils/controle-local/verifier.mjs --tous` et lire immédiatement `$LASTEXITCODE`. Garder la source OneDrive jusqu’à validation explicite de la copie. Aucun envoi distant prévu.
