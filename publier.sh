#!/bin/sh
# Prépare le dossier « site », le seul mis en ligne : l'app, sans les notes (memoire/), les outils ni les sources.
# Lancé par l'hébergeur à chaque envoi sur GitHub. Dossier de sortie à indiquer chez lui : site
set -e
rm -rf site && mkdir site
for f in * ; do
  case "$f" in site|memoire|source|publier.sh|*.md|firestore.rules) ;; *) cp -R "$f" site/ ;; esac
done
# Les moteurs de recherche n'affichent pas l'app. La page 404 évite que l'hébergeur rende le menu à la place d'un fichier absent.
printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > site/_headers
printf '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Longduzeub</title><meta name="viewport" content="width=device-width"><body style="background:#0b0b0d;color:#fff;font:18px system-ui;padding:3em 1.5em"><p>Cette page n’existe pas.</p><p><a style="color:#fff" href="/">Ouvrir Longduzeub</a></p>' > site/404.html
