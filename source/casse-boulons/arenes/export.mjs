// node export.mjs RENDUS FFMPEG DESTINATION CARTE...
import {execFileSync} from "node:child_process";
import {join} from "node:path";
import {mkdirSync, copyFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const [src, ffmpeg, dest, ...cartes] = process.argv.slice(2);
mkdirSync(dest, {recursive:true});
for (const nom of cartes) {
  function convertir(entree, options, fichier) {
    execFileSync(ffmpeg, ["-loglevel","error","-y","-i",join(src,nom+entree+".png"),...options,join(dest,nom+fichier)]);
  }
  convertir("-fond", ["-q:v","3"], "-fond.jpg");
  convertir("-sol", ["-q:v","2"], "-sol.jpg");
  convertir("", ["-c:v","libwebp","-quality","90"], "-structure.webp");
  copyFileSync(fileURLToPath(new URL("./textures/"+nom+"-masque.png",import.meta.url)),join(dest,nom+"-masque.png"));
}