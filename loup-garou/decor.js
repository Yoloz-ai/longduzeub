// Le village vivant du loup-garou, sur la TV et les téléphones : moulin, puits, villageois en pions le jour, ombres la nuit, loups pendant l'attaque.
// Écrit pour de vieux navigateurs de TV. Seuls transform et opacity bougent. Rien ici ne dépend des rôles : le décor ne trahit personne.
// Les places sont en % de l'image du village (pas de l'écran), pour rester collées au dessin quel que soit l'écran.
(function () {
  "use strict";
  var ciel = document.getElementById("ciel") || document.getElementById("decor"); if (!ciel) return;
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches, toile, ombres, L = 0, H = 0, plan = "", faits = [], attentes = [];
  // Chaque image : largeur / hauteur, puis place du pied dans la largeur (table donnée par source/decor-loup/6-vie.py).
  var TAILLE = { fermier: [.625, .497], boulangere: [.606, .559], forgeron: [.571, .496], porteuse: [.843, .502], enfant: [.56, .496], poule: [.994, .47], mouton: [1.119, .519], loup: [.736, .441], hurle: [.707, .38], veilleur: [.762, .633], chat: [.798, .313], hibou: [.543, .494] };

  // h = hauteur en % de l'image pour quelqu'un tout devant. La taille se déduit de la hauteur des pieds (sol), comme une vraie perspective.
  // Marcheurs : un chemin [x, y]. "porte" en 3e : il entre et sort par la porte de ce rang. Fixes : x, y, un petit geste, et une taille imposée quand il n'est pas au sol.
  var PLANS = {
    tv: { image: [1600, 900], sol: [40.3, 97], moulin: [56.8, 45, 9], puits: [62.5, 62.6, 3, 11.4], soleil: 50.3, lueurs: [[80.6, 64.3, 9], [31.7, 65.6, 6], [68.9, 65.4, 5]], fenetre: [86.9, 64.6, 5.6, 10.4],
      portes: [[[28.9, 63.9], [30.8, 64.7], [30.4, 76.9], [28.4, 77.8]], [[77.4, 65.6], [80.3, 64.6], [80.1, 79.1], [77.8, 78.3]]],
      jour: {
        marche: [
          ["fermier", 16.4, 5200, [[29.6, 77.6, 0], [32.4, 78.6], [39.5, 78.4], [36, 83.5], [29, 90], [20, 99], [13, 118]]],
          ["boulangere", 16, 4800, [[78.9, 79, 1], [77.6, 80.6], [76, 85.4], [66, 91], [52, 88], [43, 80.6], [38.5, 78], [32.4, 78.6], [29.6, 77.6, 0]]],
          ["enfant", 12.4, 2600, [[107, 95], [77, 92], [64, 93.4], [50, 91], [46, 85.6], [55, 90], [70, 93], [107, 97]]],
          ["poule", 5.6, 2300, [[104, 95.6], [72, 92.6], [59, 94], [47, 90], [43.4, 85], [52, 90.6], [66, 93.6], [104, 97.6]]]],
        fixe: [["porteuse", 15.6, 57.2, 85.2, "salue"], ["forgeron", 15.4, 87.5, 90, "tape"], ["poule", 5.4, 17.4, 92.4, "picore"], ["mouton", 6.4, 48.4, 72.6, "picore"], ["mouton", 6.4, 54.2, 71.8, "picore"]] },
      nuit: {
        marche: [
          ["loup", 13, 7000, [[48.4, 73.8], [52.6, 73], [58, 71.8]]],
          ["veilleur", 16.4, 7600, [[29.6, 77.6, 0], [32.4, 78.6], [40.5, 78], [38, 82], [31, 88], [20, 99], [13, 118]]],
          ["loup", 15.6, 6400, [[-8, 99], [18, 97], [40, 94], [62, 93], [84, 95], [108, 98]]]],
        fixe: [["hurle", 3.2, 51.5, 57.4, "hurle", 1], ["hibou", 3.4, 64.4, 55.9, "guette", 1], ["chat", 4.6, 15.4, 82.2, "guette", 1]] },
      sang: {
        marche: [["loup-rouge", 16, 3600, [[108, 97], [90, 95.4], [76, 92], [64, 92]]], ["loup-rouge", 16, 3800, [[-8, 96], [10, 94], [28, 89], [38, 82]]], ["loup-rouge", 15, 3400, [[47, 74], [44, 78], [46, 83], [50, 88]]]],
        fixe: [["hurle-rouge", 3.2, 51.5, 57.4, "hurle", 1], ["hurle-rouge", 15, 86, 90, "hurle"]] } },
    tel: { image: [832, 1766], sol: [45, 97], moulin: [61.6, 40.9, 16.4], puits: [48.6, 79.6, 5, 4.7], soleil: 51, lueurs: [[18.4, 67.6, 17], [85.7, 69.2, 17]], fenetre: null, portes: [],
      jour: {
        marche: [
          ["fermier", 10.6, 5200, [[54.7, 47.5], [56.4, 49], [49, 52], [57.2, 54.7], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 72.6], [44, 75.4], [34, 78], [29, 84], [22, 96], [14, 114]]],
          ["boulangere", 10.4, 4400, [[-14, 97], [20, 95.5], [48, 96.5], [78, 94], [114, 96]]],
          ["enfant", 8, 2500, [[112, 96.4], [70, 98], [40, 97.6], [16, 95], [38, 97.8], [66, 98], [112, 97.4]]],
          ["poule", 3.8, 2300, [[108, 97], [60, 98.2], [30, 97.2], [8, 95.4], [30, 98], [58, 98.2], [108, 98]]]],
        fixe: [["porteuse", 10.2, 26, 89.6, "salue"], ["mouton", 4.6, 76, 70.6, "picore"], ["mouton", 4.6, 70.5, 65.4, "picore"], ["poule", 3.8, 80, 90, "picore"]] },
      nuit: {
        marche: [
          ["loup", 10.4, 6400, [[54.7, 47.5], [56.4, 49], [49, 52], [57.2, 54.7], [48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 72.6], [44, 75.4], [34, 78], [29, 84]]],
          ["loup", 10.4, 6000, [[116, 97], [80, 96], [48, 97.6], [14, 95.6], [-16, 97]]],
          ["veilleur", 10.8, 7000, [[-18, 94], [16, 92.6], [30, 95], [70, 95.6], [118, 95]]]],
        fixe: [["hurle", 1.7, 48.5, 49.2, "hurle", 1], ["hibou", 2.4, 51, 76.6, "guette", 1], ["chat", 2.8, 81.4, 83.3, "guette", 1]] },
      sang: {
        marche: [["loup-rouge", 10.6, 3400, [[118, 96], [84, 94], [68, 96]]], ["loup-rouge", 10.6, 3700, [[-18, 97], [14, 95], [30, 97]]], ["loup-rouge", 10.4, 2900, [[48.8, 57.9], [54.2, 60.8], [48, 64.4], [54.4, 68], [53.6, 72.6], [44, 75.4], [34, 78], [29, 84]]]],
        fixe: [["hurle-rouge", 1.7, 48.5, 49.2, "hurle", 1], ["hurle-rouge", 10, 73, 80.5, "hurle"]] } }
  };

  function boite(classe, parent) { var d = document.createElement("div"); d.className = classe; parent.appendChild(d); return d; }
  function image(nom, parent, classe) { var i = document.createElement("img"); i.alt = ""; i.src = "decor/vie/" + nom; if (classe) i.className = classe; parent.appendChild(i); return i; }
  function placer(d, x, y, l, h) { var s = d.style; s.left = x + "%"; s.top = y + "%"; if (l) s.width = l + "%"; if (h) s.height = h + "%"; }
  function bouger(d, t) { d.style.webkitTransform = t; d.style.transform = t; }
  function duree(d, ms) { d.style.webkitTransition = "-webkit-transform " + ms + "ms linear,opacity .35s"; d.style.transition = "transform " + ms + "ms linear,opacity .35s"; }
  function plustard(f, ms) { attentes.push(setTimeout(f, ms)); }
  function moment() { return ciel.id === "ciel" ? document.body.className || "nuit" : document.body.getAttribute("data-moment") || "nuit"; }

  // Un pion : le cadre porte la place et la taille, « sens » le retourne, l'image fait le geste. Dessous son ombre, dessus le voile du lointain.
  function pion(nom, h, parent, geste, nuit) {
    var T = TAILLE[nom.replace("-rouge", "")], d = boite("pion", parent), o = image(nuit ? "ombre-nuit.svg" : "ombre.svg", d, "au-sol"), s = boite("sens", d), g = boite("geste " + geste, s), px = h * H / 100, l = px * T[0], large = nom === "poule" ? px * .42 : Math.min(l, px * .56);
    image(nom + ".png", g); var v = image("voile-" + nom + ".png", g, "voile");
    d.style.height = px + "px"; d.style.width = l + "px"; d.style.marginLeft = -l * T[1] + "px"; d.style.marginTop = -px + "px"; d.style.webkitTransformOrigin = d.style.transformOrigin = s.style.webkitTransformOrigin = s.style.transformOrigin = g.style.webkitTransformOrigin = g.style.transformOrigin = T[1] * 100 + "% 100%";
    o.style.width = large + "px"; o.style.height = px * .5 + "px"; o.style.left = l * T[1] - large / 2 + "px"; o.style.top = px * .92 + "px"; return { d: d, s: s, i: g, o: o, v: v, geste: geste };
  }
  function taille(y) { var s = PLANS[plan].sol; return Math.max(.05, (y - s[0]) / (s[1] - s[0])); }
  // La taille suit la distance, le voile aussi, et l'ombre s'écarte de la lune ou du soleil.
  function poser(p, x, y, k) {
    k = k || taille(y); bouger(p.d, "translate3d(" + x * L / 100 + "px," + y * H / 100 + "px,0) scale(" + k + ")");
    bouger(p.o, "skewX(" + Math.max(-48, Math.min(48, (x - PLANS[plan].soleil) * 1.25)) + "deg)"); p.v.style.opacity = Math.max(0, Math.min(.62, (.86 - k) * .8));
  }
  // Il avance de case en case comme un pion qu'on déplace, s'arrête parfois, puis repart dans l'autre sens. Il n'apparaît jamais au milieu de l'image : il vient d'un bord, du lointain ou d'une porte.
  function marcher(def, groupe, quand, rang, portes) {
    var p = pion(def[0], def[1], groupe, "", quand !== "jour"), chemin = def[3], i = 0, sens = 1, dedans = chemin[0][2] !== undefined;
    p.d.style.opacity = dedans ? 0 : 1; poser(p, chemin[0][0], chemin[0][1]);
    function ouvrir(n, oui) { if (portes[n]) portes[n].setAttribute("class", oui ? "porte ouverte" : "porte"); }
    function partir() {
      if (moment() !== quand) return plustard(partir, 1500);
      var a = chemin[i], b = chemin[i + sens], dx, dy, t;
      if (!b) { sens = -sens; p.i.className = "geste repos"; if (a[2] !== undefined) { p.d.style.opacity = 0; dedans = true; plustard(function () { ouvrir(a[2], false); }, 900); } return plustard(partir, 3500 + Math.random() * 5000); }
      if (dedans) { dedans = false; ouvrir(a[2], true); plustard(function () { p.d.style.opacity = 1; }, 500); plustard(function () { ouvrir(a[2], false); }, 4200); return plustard(partir, 1500); }
      if (b[2] !== undefined) ouvrir(b[2], true);
      dx = (b[0] - a[0]) * L / 100; dy = (b[1] - a[1]) * H / 100; t = def[2] * (.2 + Math.sqrt(dx * dx + dy * dy) / (L * .16) * .75 / Math.max(.3, (taille(a[1]) + taille(b[1])) / 2));
      t = Math.min(t, def[2] * 2.4); duree(p.d, t); duree(p.o, t); p.v.style.webkitTransition = p.v.style.transition = "opacity " + t + "ms linear"; bouger(p.s, dx > 0 ? "scaleX(-1)" : "none"); p.i.className = "geste saute"; p.d.style.zIndex = Math.round(b[1]); poser(p, b[0], b[1]); i += sens;
      plustard(function () { if (chemin[i + sens] && Math.random() < .2) { p.i.className = "geste repos"; plustard(partir, 900 + Math.random() * 1800); } else partir(); }, t);
    }
    plustard(partir, 300 + rang * (quand === "sang" ? 500 : 1400));
  }
  // Les portes ouvertes : l'intérieur de la maison, dessiné par-dessus la porte fermée.
  function ouvertures(parent, liste) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), k, i, g, q, pts, fin, faites = []; s.setAttribute("viewBox", "0 0 " + L + " " + H); s.setAttribute("class", "portes"); s.style.width = L + "px"; s.style.height = H + "px";
    for (k = 0; k < liste.length; k++) {
      q = liste[k]; g = document.createElementNS(ns, "g"); g.setAttribute("class", "porte"); pts = []; for (i = 0; i < 4; i++) pts.push(q[i][0] * L / 100 + "," + q[i][1] * H / 100);
      fin = document.createElementNS(ns, "polygon"); fin.setAttribute("class", "dedans"); fin.setAttribute("points", pts.join(" ")); g.appendChild(fin);
      // le battant, rabattu vers l'intérieur du côté droit
      fin = document.createElementNS(ns, "polygon"); fin.setAttribute("class", "battant"); fin.setAttribute("points", [pts[1], pts[2], (q[2][0] * .72 + q[3][0] * .28) * L / 100 + "," + (q[2][1] - 1.1) * H / 100, (q[1][0] * .72 + q[0][0] * .28) * L / 100 + "," + (q[1][1] + 1.1) * H / 100].join(" ")); g.appendChild(fin);
      s.appendChild(g); faites.push(g);
    }
    parent.appendChild(s); return faites;
  }
  function groupe(quand, def) {
    var g = boite("vie vie-" + quand, quand === "jour" ? toile : ombres), portes = ouvertures(g, PLANS[plan].portes), k, f, p; faits.push(g);
    for (k = 0; k < def.fixe.length; k++) {
      f = def.fixe[k]; p = pion(f[0], f[1], g, f[4], quand !== "jour"); p.d.style.zIndex = Math.round(f[3]); p.i.style.webkitAnimationDelay = p.i.style.animationDelay = -k * 1.7 + "s"; poser(p, f[2], f[3], f[5]);
      if (f[5]) { p.o.style.display = "none"; p.v.style.opacity = f[0].indexOf("hurle") ? 0 : .5; }
      if (f[2] < 40 && f[0] === "chat" || f[0] === "porteuse") bouger(p.s, "scaleX(-1)");
    }
    if (!calme) for (k = 0; k < def.marche.length; k++) marcher(def.marche[k], g, quand, k, portes);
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
