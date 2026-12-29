// Plan d'un fichier, pour n'en lire que le morceau utile. Outil de travail : l'app ne le charge jamais.
//   node source/outils/plan.mjs fugitif/jeu.js            numéro de ligne, taille et nom de chaque bloc
//   node source/outils/plan.mjs fugitif/jeu.js afficher   le code des blocs qui portent ce nom
import { readFileSync } from "node:fs";
const [fichier, cherche] = process.argv.slice(2);
if (!fichier) { console.error("Usage : node source/outils/plan.mjs FICHIER [NOM]"); process.exit(1); }
const lignes = readFileSync(fichier, "utf8").split(/\r?\n/);
const JS = [
  /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?|class)\s+([\w$]+)/,
  /^(?:export\s+)?(?:const|let|var)\s+([\w$]+|\{[^}]*\})\s*=/,
  /^(?:async\s+)?([\w$]+)\s*\([^)]*\)\s*\{/, /^([\w$]+)\s*:\s*(?:async\s*)?(?:function|\(?[\w$, {}=]*\)?\s*=>)/,
];
const MOTS = new Set(["if", "for", "while", "switch", "catch", "function", "return", "with"]);
const css = /\.css$/.test(fichier);
let blocs = [];
lignes.forEach((ligne, i) => {
  const marge = ligne.length - ligne.trimStart().length, t = ligne.trim();
  if (!t || marge > 4) return;
  let nom;
  if (css) nom = t.match(/^\/\*\s*(.+?)\s*(?:\*\/|$)/)?.[1] ?? t.match(/^(@(?:media|keyframes)[^{]*)/)?.[1];
  else {
    nom = JS.map(r => t.match(r)?.[1]).find(Boolean) ?? t.match(/^<(?:script|style|section|main|dialog)\b[^>]*>/)?.[0];
    if (MOTS.has(nom)) nom = null;
    if (!nom && t.startsWith("//") && !lignes[i - 1]?.trim().startsWith("//")) nom = t;
  }
  if (nom) blocs.push({ nom: nom.slice(0, 70), debut: i, marge });
});
blocs.forEach((b, k) => {
  let fin = blocs.slice(k + 1).find(s => s.marge <= b.marge)?.debut ?? lignes.length;
  if (!css && b.nom.startsWith("//")) fin = b.debut + 1;
  b.fin = fin; b.taille = lignes.slice(b.debut, fin).join("\n").length;
});
// L'intérieur d'un bloc n'est détaillé que si ce bloc est gros.
if (!cherche) blocs = blocs.filter(b => !b.marge || !blocs.some(p => p.marge < b.marge && p.debut < b.debut && b.debut < p.fin && p.taille < 4000));
if (cherche) {
  const bons = blocs.filter(b => b.nom === cherche), trouves = bons.length ? bons : blocs.filter(b => b.nom.toLowerCase().includes(cherche.toLowerCase()));
  if (!trouves.length) { console.error(`Rien ne s'appelle « ${cherche} » dans ${fichier}.`); process.exit(1); }
  for (const b of trouves) console.log(lignes.slice(b.debut, b.fin).map((l, i) => `${b.debut + i + 1}\t${l}`).join("\n"));
} else {
  // Les petits blocs qui se suivent tiennent sur une seule ligne.
  let petits = [];
  const vider = () => { if (petits.length) console.log(`${petits[0].debut + 1}  ${petits.map(b => b.nom).join(", ")}`); petits = []; };
  for (const b of blocs) if (b.taille < 400) { petits.push(b); if (petits.length > 7) vider(); } else { vider(); console.log(`${b.debut + 1}-${b.fin}  ${b.nom}  (${b.taille})`); }
  vider();
}
