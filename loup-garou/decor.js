// Le village vivant du loup-garou, sur la TV et les téléphones : moulin, puits, villageois en pions le jour, ombres la nuit, loups pendant l'attaque.
// Écrit pour de vieux navigateurs de TV. Seuls transform et opacity bougent. Rien ici ne dépend des rôles : le décor ne trahit personne.
// Les places sont en % de l'image du village (pas de l'écran), pour rester collées au dessin quel que soit l'écran.
(function () {
  "use strict";
  var ciel = document.getElementById("ciel") || document.getElementById("decor"); if (!ciel) return;
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches, toile, ombres, L = 0, H = 0, plan = "", faits = [], attentes = [];
  var LARGE = { loup: .743, hurle: .712, "loup-rouge": .743, "hurle-rouge": .712, veilleur: .77, chat: .8, hibou: .545, fermier: .632, boulangere: .615, forgeron: .58, porteuse: .858, enfant: .567, poule: .988, mouton: 1.118 };

  // Marcheurs : h = hauteur en % de l'image, puis un chemin [x, y, taille]. Fixes : x, y, h et un petit geste.
  var PLANS = {
    tv: { image: [1600, 900], moulin: [56.8, 45, 9], puits: [62.5, 62.6, 3, 11.4], lune: [50.3, 20], lueurs: [[80.6, 64.3, 9], [31.7, 65.6, 6], [68.6, 62.6, 5]], fenetre: [86.9, 64.6, 5.6, 10.4],
      jour: {
        marche: [
          ["fermier", 15, 5200, [[31.5, 73.6, .42], [39, 73.4, .5], [42.5, 75.4, .6], [39, 81, .78], [30, 88, .95], [20, 97, 1.15]]],
          ["boulangere", 14.5, 4800, [[80.6, 82, .82], [75.5, 85.6, .92], [60, 90, 1.02], [48, 85, .85], [42.5, 77, .65], [34, 73.5, .45]]],
          ["enfant", 11.5, 2600, [[77, 90, .95], [66, 93, 1], [53, 92, .98], [47, 87, .88], [55, 90, .95], [70, 93, 1]]],
          ["poule", 7, 2300, [[73, 90.6, .95], [61, 93.6, 1], [50, 91, .98], [44, 86, .85], [52, 90, .95], [66, 93.6, 1]]],
          ["mouton", 6.4, 9000, [[50.5, 72.8, .62], [53, 72.2, .62], [55.5, 72.8, .66]]]],
        fixe: [["porteuse", 14, 57.4, 85, "salue"], ["forgeron", 12.5, 27.8, 80.6, "tape"], ["poule", 6, 16.5, 91.5, "picore"], ["mouton", 5, 48, 71.9, "picore"]] },
      nuit: {
        marche: [
          ["loup", 14, 7000, [[34, 73.4, .36], [43, 72.8, .4], [51, 72.4, .42], [58, 73, .45]]],
          ["veilleur", 15, 7600, [[31.5, 73.6, .42], [41.5, 74.6, .58], [40, 80, .76], [31, 87, .94], [20, 97, 1.15]]],
          ["loup", 17, 6400, [[-6, 99, 1.1], [18, 98, 1.05], [40, 95, 1], [58, 94, 1]]]],
        fixe: [["hurle", 5.4, 51.5, 57.6, "hurle"], ["hibou", 4.6, 64.4, 55.9, "guette"], ["chat", 6.4, 15.4, 82.2, "guette"]] },
      sang: {
        marche: [["loup-rouge", 17, 3600, [[108, 96, 1.1], [90, 95, 1.05], [76, 92, 1], [64, 92, .95]]], ["loup-rouge", 16, 3800, [[-7, 95, 1.1], [10, 94, 1.05], [28, 89, .9], [40, 80, .72]]], ["loup-rouge", 13, 3400, [[36, 73, .4], [44, 74, .5], [43, 79, .7], [48, 86, .9]]]],
        fixe: [["hurle-rouge", 5.4, 51.5, 57.6, "hurle"], ["hurle-rouge", 11, 84, 88, "hurle"]] } },
    tel: { image: [832, 1766], moulin: [61.6, 40.9, 16.4], puits: [48.6, 79.6, 5, 4.7], lune: [51, 12.4], lueurs: [[18.4, 67.6, 17], [85.7, 69.2, 17]], fenetre: null,
      jour: {
        marche: [
          ["fermier", 10, 5200, [[57, 47.8, .13], [47.5, 51.8, .18], [57, 56, .24], [47, 61.5, .34], [56, 67.4, .46], [46, 73, .6], [32, 82, .84], [24, 92, 1.08]]],
          ["boulangere", 10, 4400, [[-12, 97, 1.1], [20, 95.5, 1.05], [48, 96.5, 1.08], [78, 94, 1.02], [112, 96, 1.1]]],
          ["enfant", 7.6, 2500, [[92, 96.4, 1], [70, 98, 1.05], [40, 97.6, 1.04], [16, 95, 1], [38, 97.8, 1.04], [66, 98, 1.05]]],
          ["poule", 4.6, 2300, [[84, 97, 1], [60, 98.2, 1.05], [30, 97.2, 1.04], [8, 95.4, 1], [30, 98, 1.04], [58, 98.2, 1.05]]]],
        fixe: [["porteuse", 8.6, 26, 90.2, "salue"], ["mouton", 3.4, 76, 70.6, "picore"], ["mouton", 2.7, 70.5, 65.4, "picore"], ["poule", 3.6, 84, 90, "picore"]] },
      nuit: {
        marche: [
          ["loup", 10, 6400, [[57, 47.8, .13], [47.5, 51.8, .18], [57, 56, .24], [47, 61.5, .34], [56, 67.4, .46], [46, 73, .6], [32, 82, .84]]],
          ["loup", 11, 6000, [[116, 97, 1.1], [80, 96, 1.05], [48, 97.6, 1.08], [14, 95.6, 1.04], [-16, 97, 1.1]]],
          ["veilleur", 10, 7000, [[-14, 94, 1], [16, 92.6, .96], [30, 95, 1.02], [70, 95.6, 1.03], [114, 95, 1.02]]]],
        fixe: [["hurle", 2.7, 48.5, 49.4, "hurle"], ["hibou", 3.4, 51, 76.6, "guette"], ["chat", 4.2, 82, 84.4, "guette"]] },
      sang: {
        marche: [["loup-rouge", 12, 3400, [[116, 95, 1.05], [84, 94, 1], [68, 96, 1.05]]], ["loup-rouge", 12, 3700, [[-16, 96, 1.1], [14, 95, 1.05], [30, 97, 1.08]]], ["loup-rouge", 10, 2900, [[47, 61.5, .34], [56, 67.4, .46], [46, 73, .6], [36, 80, .78]]]],
        fixe: [["hurle-rouge", 2.7, 48.5, 49.4, "hurle"], ["hurle-rouge", 6, 74, 72, "hurle"]] } }
  };

  function boite(classe, parent) { var d = document.createElement("div"); d.className = classe; parent.appendChild(d); return d; }
  function image(nom, parent, classe) { var i = document.createElement("img"); i.alt = ""; i.src = "decor/vie/" + nom; if (classe) i.className = classe; parent.appendChild(i); return i; }
  function placer(d, x, y, l, h) { var s = d.style; s.left = x + "%"; s.top = y + "%"; if (l) s.width = l + "%"; if (h) s.height = h + "%"; }
  function bouger(d, t) { d.style.webkitTransform = t; d.style.transform = t; }
  function duree(d, ms) { d.style.webkitTransition = "-webkit-transform " + ms + "ms linear,opacity 1.2s"; d.style.transition = "transform " + ms + "ms linear,opacity 1.2s"; }
  function plustard(f, ms) { attentes.push(setTimeout(f, ms)); }
  function moment() { return ciel.id === "ciel" ? document.body.className || "nuit" : document.body.getAttribute("data-moment") || "nuit"; }

  // Un pion : le cadre porte la place et la taille, « sens » le retourne, l'image fait le geste.
  function pion(nom, h, parent, geste) {
    var d = boite("pion", parent), s = boite("sens", d), i = image(nom + ".png", s, geste); d.style.height = h * H / 100 + "px"; d.style.width = h * H / 100 * LARGE[nom] + "px";
    d.style.marginLeft = -h * H / 200 * LARGE[nom] + "px"; d.style.marginTop = -h * H / 100 + "px"; return { d: d, s: s, i: i };
  }
  function poser(p, c) { bouger(p.d, "translate3d(" + c[0] * L / 100 + "px," + c[1] * H / 100 + "px,0) scale(" + c[2] + ")"); }
  // Il avance de case en case comme un pion qu'on déplace, s'arrête parfois, puis repart dans l'autre sens.
  function marcher(def, groupe, quand, rang) {
    var p = pion(def[0], def[1], groupe, ""), chemin = def[3], i = 0, sens = 1;
    p.d.style.opacity = 0; poser(p, chemin[0]);
    function partir() {
      if (moment() !== quand) return plustard(partir, 1500);
      var a = chemin[i], b = chemin[i + sens], dx, dy, t;
      if (!b) { p.i.className = "repos"; p.d.style.opacity = 0; sens = -sens; return plustard(partir, 3000 + Math.random() * 5000); }
      dx = (b[0] - a[0]) * L / 100; dy = (b[1] - a[1]) * H / 100; t = def[2] * (.35 + Math.sqrt(dx * dx + dy * dy) / (L * .16) * .75 / Math.max(.45, (a[2] + b[2]) / 2));
      t = Math.min(t, def[2] * 2.4); duree(p.d, t); p.d.style.opacity = 1; bouger(p.s, dx > 0 ? "scaleX(-1)" : "none"); p.i.className = "saute"; p.d.style.zIndex = Math.round(b[1]); poser(p, b); i += sens;
      plustard(function () { if (chemin[i + sens] && Math.random() < .25) { p.i.className = "repos"; plustard(partir, 900 + Math.random() * 1800); } else partir(); }, t);
    }
    plustard(partir, 300 + rang * (quand === "sang" ? 500 : 1400));
  }
  function groupe(quand, def) {
    var g = boite("vie vie-" + quand, quand === "jour" ? toile : ombres), k, f, p; faits.push(g);
    for (k = 0; k < def.fixe.length; k++) { f = def.fixe[k]; p = pion(f[0], f[1], g, f[4]); p.d.style.zIndex = Math.round(f[3]); p.i.style.webkitAnimationDelay = p.i.style.animationDelay = -k * 1.7 + "s"; poser(p, [f[2], f[3], 1]); if (f[0] === "forgeron" || f[2] < 40 && f[0] === "chat" || f[0] === "porteuse") bouger(p.s, "scaleX(-1)"); }
    if (!calme) for (k = 0; k < def.marche.length; k++) marcher(def.marche[k], g, quand, k);
    return g;
  }
  function volee(nom, classe, n, parent) { for (var k = 0, v; k < n; k++) { v = boite("vol " + classe + " v" + (k + 1), parent); image(nom, v, "bat"); } }

  function dresser() {
    var l = ciel.clientWidth, h = ciel.clientHeight, nom = l >= h ? "tv" : "tel", P = PLANS[nom], k, r, d, g; if (!l || !h) return;
    r = Math.max(l / P.image[0], h / P.image[1]); if (nom === plan && Math.abs(P.image[0] * r - L) < 2) return; // le clavier ou la barre du navigateur ne doivent pas tout refaire
    plan = nom; L = P.image[0] * r; H = P.image[1] * r;
    while (attentes.length) clearTimeout(attentes.pop()); while (faits.length) { d = faits.pop(); if (d.parentNode) d.parentNode.removeChild(d); }
    for (k = 0; k < 2; k++) { d = [toile, ombres][k].style; d.width = L + "px"; d.height = H + "px"; d.left = (l - L) / 2 + "px"; d.top = (nom === "tv" ? (h - H) / 2 : h - H) + "px"; }
    d = boite("moulin", toile); faits.push(d); placer(d, P.moulin[0], P.moulin[1]); d.style.width = d.style.height = P.moulin[2] * L / 100 + "px"; d.style.marginLeft = d.style.marginTop = -P.moulin[2] * L / 200 + "px"; g = boite("ailes", d); image("ailes-nuit.svg", g, "a-nuit"); image("ailes-rouge.svg", g, "a-sang"); image("ailes-jour.svg", g, "a-jour");
    d = boite("puits", toile); faits.push(d); placer(d, P.puits[0], P.puits[1], P.puits[2], P.puits[3]); image("seau.svg", d, "seau");
    for (k = 0; k < P.lueurs.length; k++) { d = boite("lueur l" + (k + 1), toile); faits.push(d); placer(d, P.lueurs[k][0], P.lueurs[k][1]); d.style.width = d.style.height = P.lueurs[k][2] * L / 100 + "px"; d.style.marginLeft = d.style.marginTop = -P.lueurs[k][2] * L / 200 + "px"; }
    if (P.fenetre) { d = boite("fenetre", toile); faits.push(d); placer(d, P.fenetre[0], P.fenetre[1], P.fenetre[2], P.fenetre[3]); image("veilleur.png", d, "ombre"); }
    g = groupe("jour", P.jour); volee("oiseau.svg", "oiseau", 3, g);
    g = groupe("nuit", P.nuit); volee("chauve-souris.svg", "souris", 3, g);
    groupe("sang", P.sang);
  }

  toile = document.createElement("div"); toile.id = "vivant"; ciel.insertBefore(toile, ciel.querySelector(".soir")); ombres = document.createElement("div"); ombres.id = "ombres"; ciel.appendChild(ombres); dresser();
  var bientot = 0; window.addEventListener("resize", function () { clearTimeout(bientot); bientot = setTimeout(dresser, 250); });
})();
