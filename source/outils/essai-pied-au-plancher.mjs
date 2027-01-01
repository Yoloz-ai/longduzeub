// Vérifie les règles de « Pied au plancher » : node source/outils/essai-pied-au-plancher.mjs
import fs from "node:fs"; import assert from "node:assert/strict";
const lire = f => fs.readFileSync(new URL("../../pied-au-plancher/" + f, import.meta.url), "utf8");
const { M, C } = new Function(lire("cartes.js") + lire("moteur.js") + ";return { M: Moteur, C: Cartes };")();
const table = (mains, j = {}) => { const t = M.creer(["a", "b"], 1000); Object.assign(t.mains, mains); for (const k in j) Object.assign(t.j[k], j[k]); return t; };
let t = table({ a: ["25", "vert", "200", "100"], b: [] }); assert.equal(M.jouer(t, "a", { carte: "25" }), false, "pas de départ sans feu vert"); assert.ok(M.jouer(t, "a", { carte: "vert" })); assert.ok(M.jouer(t, "a", { carte: "25" })); assert.equal(t.j.a.km, 25);
t.j.a.limite = true; assert.equal(M.jouer(t, "a", { carte: "100" }), false, "limite à 50"); t.j.a.limite = false; t.j.a.grands = 2; assert.equal(M.jouer(t, "a", { carte: "200" }), false, "deux 200 au plus"); t.j.a.km = 950; assert.equal(M.jouer(t, "a", { carte: "100" }), false, "arrivée pile");
t = table({ a: ["accident", "stop"], b: ["reparation", "vert"] }, { b: { etat: "ok" } }); assert.ok(M.jouer(t, "a", { carte: "accident", cible: "b" })); assert.equal(M.jouer(t, "a", { carte: "stop", cible: "b" }), false, "déjà arrêté"); M.jouer(t, "b", { carte: "reparation" }); assert.equal(t.j.b.etat, "stop"); M.jouer(t, "b", { carte: "vert" }); assert.equal(t.j.b.etat, "ok");
t = table({ a: ["limite", "stop"], b: ["sirene"] }, { b: { etat: "ok" } }); let ev = M.jouer(t, "a", { carte: "limite", cible: "b" }); assert.ok(M.peutContrer(t, ev)); assert.equal(M.contrer(t, ev).type, "contre"); assert.equal(t.j.b.limite, false); assert.equal(t.mains.b.length, 1); assert.equal(M.jouer(t, "a", { carte: "stop", cible: "b" }), false, "protégé");
t = table({ a: ["sirene", "reparation"], b: [] }, { a: { etat: "accident" } }); M.jouer(t, "a", { carte: "sirene" }); assert.equal(t.j.a.etat, "accident"); M.jouer(t, "a", { carte: "reparation" }); assert.equal(t.j.a.etat, "ok", "avec la sirène, pas besoin de feu vert");
for (const but of [500, 1000]) for (let n = 2; n <= 6; n++) {
  let coups = 0, max = 0; for (let p = 0; p < 300; p++) {
    const g = M.creer([..."abcdef"].slice(0, n), but); let qui = "a", k = 0; M.tirer(g, qui);
    for (;; k++) {
      assert.ok(k < 3000, "partie sans fin"); const ev = M.jouer(g, qui, M.choisir(g, qui, g.mains[qui])); assert.ok(ev, "l'ordinateur joue un coup interdit"); assert.ok(g.j[qui].km <= but); if (g.j[qui].km === but) break;
      if (M.peutContrer(g, ev) && Math.random() < .7) { M.contrer(g, ev); qui = ev.sur; } else if (ev.type !== "joker") qui = M.suivant(g, qui); M.tirer(g, qui);
      const l = [...g.pioche, ...g.defausse, ...Object.values(g.mains).flat(), ...Object.values(g.j).flatMap(j => j.jokers)]; assert.equal(l.filter(c => C[c].type !== "attaque").length, 88, "cartes perdues");
    } coups += k; max = Math.max(max, k);
  } console.log(`${but} km, ${n} joueurs : ${Math.round(coups / 300)} cartes en moyenne, ${max} au plus`);
}
console.log("Règles : tout est bon.");
