// Les dessins de « Casse-boulons », tanks peints (images du dossier tanks/), décors et effets dessinés ici. ES5 : lu par la TV et les téléphones.
// Les décors et les tanks sont faits avec Blender (NEUFS et DECORS). On ne charge que ceux qui servent ; si une de leurs images manque, l'ancien dessin revient.
//   var d = Dessin.creer(canvas)        d.peindre({ … })  une image ; d.reagir(ev, coul)  les éclats d'un évènement du moteur ; d.vider()
//   Dessin.robot(ctx, type, couleur, x, y, taille, { s, vx, vy, t, ko, gel, angle, recul, sansbras })     Dessin.icone(ctx, nom, x, y, taille)     Dessin.bonus(ctx, sorte, x, y, taille)
var Dessin = (function () {
  "use strict";
  var W = 1600, H = 900, PI = Math.PI, CREME = "#fff3dc", SOMBRE = "#1b1838";
  // ciel : du haut vers l'horizon. loin et pres : les reliefs, [clair, foncé]. sol : [base, facette claire, facette foncée, dessus, reflet du dessus]. eau : [arrière, avant, écume].
  var TONS = {
    lac: { ciel: ["#231a52", "#4c2a72", "#a84a78", "#f58f70"], astre: ["#ffe6c4", 1150, 330, 92], nuage: "#e0697a", loin: ["#7b3a78", "#64306b"], pres: ["#41255f", "#341d50"], arbre: ["#2a2459", "#201b48"], sol: ["#6d3b5e", "#824a68", "#572e52", "#43b087", "#7fdda5"], eau: ["#3a4fa0", "#2c3c86", "#a9c8ff"] },
    canyon: { ciel: ["#3b1c58", "#8f2f66", "#e5654f", "#ffbf78"], astre: ["#fff0cf", 420, 380, 120], nuage: "#ff9d77", loin: ["#c04b55", "#a23c50"], pres: ["#8a2f4d", "#702544"], arbre: ["#4f2146", "#401a3b"], sol: ["#b9512f", "#d0663a", "#953d2b", "#f6ad5c", "#ffd48f"], eau: null },
    toits: { ciel: ["#0f1140", "#1f1d63", "#43308a", "#8a4a9c"], astre: ["#fdf3dd", 1230, 200, 78], nuage: "#5a3f95", loin: ["#2f2a78", "#27236a"], pres: ["#221e5c", "#1b184c"], arbre: ["#1b184c", "#151240"], sol: ["#4a4699", "#5752ab", "#3d3a85", "#ff6f86", "#ffa3a8"], eau: null },
    banquise: { ciel: ["#0c2350", "#14507a", "#2f8f9b", "#a9e2cc"], astre: ["#f4fff4", 330, 220, 60], nuage: "#5fb9b6", loin: ["#5fa9c4", "#4a8fb2"], pres: ["#3a78a3", "#2f6590"], arbre: ["#2f6590", "#28577f"], sol: ["#8cc7e6", "#a8d9f0", "#6fafd6", "#ffffff", "#ffffff"], eau: ["#1d5a90", "#154677", "#c9f0ff"] },
    casse: { ciel: ["#25213f", "#4b3857", "#a8674f", "#f5c063"], astre: ["#fff2c9", 800, 420, 130], nuage: "#c98458", loin: ["#7a5058", "#69444f"], pres: ["#473349", "#3a2a3f"], arbre: ["#3a2a3f", "#2f2236"], sol: ["#5a5878", "#6a6889", "#4a4866", "#f2b43c", "#ffdc8a"], eau: ["#6da63c", "#578c2f", "#d6f58a"] },
    volcan: { ciel: ["#190d2a", "#451538", "#982a3c", "#f0633a"], astre: null, nuage: "#6b2340", loin: ["#5c1f3f", "#4b1836"], pres: ["#36122e", "#2b0e26"], arbre: ["#2b0e26", "#220a1f"], sol: ["#4a2f52", "#5a3b61", "#3b2544", "#8d6a92", "#c49ac0"], eau: ["#ff8a34", "#f4552a", "#ffe08a"] }
  };
  function bruit(n) { var g = n * 7919 % 2147483646 + 1; return function () { g = g * 16807 % 2147483647; return g / 2147483647; }; }
  // Le gros contour foncé : cerne() peint deux fois la même chose, d'abord élargie et foncée (N : l'épaisseur), puis pour de vrai.
  var N = 0;
  function cerne(n, f) { N = n; f(); N = 0; f(); }
  function plein(x, c) { if (N) { x.fillStyle = x.strokeStyle = SOMBRE; x.lineWidth = N * 2; x.lineJoin = "round"; x.stroke(); } else x.fillStyle = c; x.fill(); }
  function poly(x, p, c) { var i; x.beginPath(); x.moveTo(p[0], p[1]); for (i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); if (c) plein(x, c); }
  function rond(x, a, b, r, c) { x.beginPath(); x.arc(a, b, r, 0, 2 * PI); if (c) plein(x, c); }
  function boite(x, a, b, l, h, r, c) { r = Math.min(r, l / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + l, b, a + l, b + h, r); x.arcTo(a + l, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + l, b, r); x.closePath(); if (c) plein(x, c); }
  function trait(x, p, c, l) { var i; x.beginPath(); x.moveTo(p[0], p[1]); for (i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.strokeStyle = N ? SOMBRE : c; x.lineWidth = l + N * 2; x.lineCap = x.lineJoin = "round"; x.stroke(); }
  function teinte(c, k) { var n = parseInt(c.slice(1), 16), v = k > 0 ? 255 : 0, a = Math.abs(k), r = n >> 16, g = n >> 8 & 255, b = n & 255; return "rgb(" + Math.round(r + (v - r) * a) + "," + Math.round(g + (v - g) * a) + "," + Math.round(b + (v - b) * a) + ")"; }

  /* ---------- Les décors, dessinés une seule fois ---------- */
  function mont(x, a, base, l, h, c, h2) { var s = a + (h2 - .5) * l * .3; poly(x, [a - l / 2, base, a - l * .22, base - h * .55, s, base - h, a + l * .2, base - h * .6, a + l / 2, base], c[0]); poly(x, [s, base - h, a + l * .2, base - h * .6, a + l / 2, base, s + l * .08, base, s - l * .04, base - h * .45], c[1]); }
  function sapin(x, a, base, h, c) { var i, l, y; for (i = 0; i < 3; i++) { l = h * (.36 - i * .08); y = base - h * (.1 + i * .27); poly(x, [a - l, y, a, y - h * .42, a + l, y], c[0]); poly(x, [a, y - h * .42, a + l, y, a + l * .1, y], c[1]); } x.fillStyle = c[1]; x.fillRect(a - h * .03, base - h * .12, h * .06, h * .14); }
  function nuage(x, a, b, l, c) { x.fillStyle = c; x.beginPath(); x.moveTo(a - l, b); x.bezierCurveTo(a - l * .9, b - l * .2, a - l * .55, b - l * .1, a - l * .5, b - l * .2); x.bezierCurveTo(a - l * .35, b - l * .46, a + l * .05, b - l * .42, a + l * .1, b - l * .2); x.bezierCurveTo(a + l * .3, b - l * .34, a + l * .55, b - l * .22, a + l * .55, b - l * .1); x.bezierCurveTo(a + l * .8, b - l * .14, a + l, b - l * .04, a + l, b); x.closePath(); x.fill(); }
  function immeuble(x, a, base, l, h, c, al) { var i, j; x.fillStyle = c[0]; x.fillRect(a, base - h, l, h); x.fillStyle = c[1]; x.fillRect(a + l * .68, base - h, l * .32, h); for (j = 0; j < h / 34 - 1; j++) for (i = 0; i < 3; i++) if (al() < .3) { x.fillStyle = al() < .5 ? "#ffcf7a" : "#ff9d77"; x.fillRect(a + l * (.12 + i * .28), base - h + 16 + j * 34, l * .15, 15); } }
  function fond(x, nom) {
    var T = TONS[nom], al = bruit(nom.length * 31 + nom.charCodeAt(1)), g = x.createLinearGradient(0, -300, 0, 760), i, a, b; for (i = 0; i < 4; i++) g.addColorStop([0, .38, .72, 1][i], T.ciel[i]); x.fillStyle = g; x.fillRect(-300, -400, 2200, 1500);
    for (i = 0; i < 46; i++) { x.globalAlpha = .25 + al() * .5; rond(x, al() * 2000 - 200, al() * 520 - 280, 1 + al() * 1.8, "#fff"); } x.globalAlpha = 1;
    if (T.astre) { a = T.astre; for (i = 3; i > 0; i--) { x.globalAlpha = .1; rond(x, a[1], a[2], a[3] * (1 + i * .32), a[0]); } x.globalAlpha = 1; rond(x, a[1], a[2], a[3], a[0]); x.globalAlpha = .1; rond(x, a[1] - a[3] * .3, a[2] - a[3] * .2, a[3] * .24, T.ciel[2]); rond(x, a[1] + a[3] * .34, a[2] + a[3] * .3, a[3] * .15, T.ciel[2]); rond(x, a[1] + a[3] * .2, a[2] - a[3] * .42, a[3] * .1, T.ciel[2]); x.globalAlpha = 1; }
    if (nom === "banquise") for (i = 0; i < 3; i++) { x.globalAlpha = .2; poly(x, [-300, 60 + i * 70, 300, -30 + i * 60, 800, 90 + i * 55, 1350, -40 + i * 70, 1900, 60 + i * 60, 1900, 130 + i * 60, 1350, 40 + i * 70, 800, 190 + i * 55, 300, 60 + i * 60, -300, 160 + i * 70], ["#8dffd0", "#6be8e0", "#b7a7ff"][i]); } x.globalAlpha = 1;
    for (i = 0; i < 6; i++) { x.globalAlpha = .55 + al() * .4; nuage(x, i * 330 - 60 + al() * 180, 60 + al() * 330, 110 + al() * 130, T.nuage); } x.globalAlpha = 1;
    if (nom === "toits") { for (i = 0; i < 19; i++) immeuble(x, i * 112 - 200, 1000, 84 + al() * 36, 380 + al() * 270, T.loin, al); g = x.createLinearGradient(0, 430, 0, 900); g.addColorStop(0, "rgba(138,74,156,0)"); g.addColorStop(1, "rgba(138,74,156,.75)"); x.fillStyle = g; x.fillRect(-300, 430, 2200, 700); for (i = 0; i < 14; i++) immeuble(x, i * 155 - 220, 1000, 120 + al() * 40, 190 + al() * 220, T.pres, al); }
    else if (nom === "canyon") { for (i = 0; i < 8; i++) { a = i * 270 - 180 + al() * 90; b = 190 + al() * 210; poly(x, [a - 110, 760, a - 84, 760 - b, a + 74, 760 - b - 14, a + 120, 760], T.loin[0]); poly(x, [a + 30, 760 - b - 10, a + 74, 760 - b - 14, a + 120, 760, a + 44, 760], T.loin[1]); } for (i = 0; i < 6; i++) { a = i * 380 - 90 + al() * 120; b = 90 + al() * 120; poly(x, [a - 190, 900, a - 140, 860 - b, a + 120, 846 - b, a + 200, 900], T.pres[0]); poly(x, [a + 50, 850 - b, a + 120, 846 - b, a + 200, 900, a + 80, 900], T.pres[1]); } x.fillStyle = T.pres[1]; x.fillRect(-300, 880, 2200, 300); }
    else if (nom === "casse") { for (i = 0; i < 9; i++) mont(x, i * 230 - 100 + al() * 80, 800, 420, 190 + al() * 170, T.loin, al()); grue(x, 270, 800, 520, T.pres[0]); for (i = 0; i < 34; i++) { a = al() * 2000 - 200; b = 700 + al() * 150; x.save(); x.translate(a, b); x.rotate(al() * 1.4 - .7); x.fillStyle = al() < .5 ? T.pres[0] : T.pres[1]; x.fillRect(-60, -28, 60 + al() * 70, 30 + al() * 60); x.restore(); } x.fillStyle = T.pres[1]; x.fillRect(-300, 790, 2200, 400); }
    else {
      if (nom === "volcan") { poly(x, [330, 860, 660, 330, 740, 300, 880, 300, 950, 335, 1290, 860], T.loin[0]); poly(x, [880, 300, 950, 335, 1290, 860, 930, 860, 850, 520], T.loin[1]); poly(x, [738, 302, 882, 302, 850, 380, 884, 520, 840, 470, 800, 620, 786, 450, 744, 400], "#ff7a34"); poly(x, [766, 302, 856, 302, 822, 370, 810, 470, 794, 390], "#ffd56a"); for (i = 0; i < 4; i++) { x.globalAlpha = .5; nuage(x, 810 + (i - 1.5) * 70, 270 - i * 62, 130 + i * 40, "#4b1836"); } x.globalAlpha = 1; }
      for (i = 0; i < 9; i++) mont(x, i * 240 - 120 + al() * 90, 800, 460, (nom === "volcan" ? 130 : 230) + al() * 190, T.loin, al()); for (i = 0; i < 9; i++) mont(x, i * 250 - 160 + al() * 90, 860, 430, 110 + al() * 150, T.pres, al());
      if (nom === "lac") for (i = 0; i < 44; i++) sapin(x, i * 50 - 260 + al() * 26, 850, 90 + al() * 120, T.arbre);
      x.fillStyle = T.arbre[1]; x.fillRect(-300, 845, 2200, 400);
    }
  }
  // Le décor du fond est dessiné en petit puis agrandi : il devient doux, et les tanks ressortent. Puis de la lumière, de la brume et des poussières.
  function lointain(x, nom) {
    var T = TONS[nom], c = document.createElement("canvas"), y, i, al = bruit(77), a = T.astre || ["#ff8a3c", 810, 300, 150], g; c.width = 520; c.height = 338; y = c.getContext("2d"); y.scale(.26, .26); y.translate(200, 300); fond(y, nom); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(c, -200, -300, 2000, 1300);
    x.globalCompositeOperation = "lighter"; halo(x, a[1], a[2], a[3] * 5.5, a[0], .2); x.save(); x.translate(a[1], a[2]); for (i = 0; i < 9; i++) { x.rotate(.7 + al() * .2); g = x.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, "rgba(255,230,190,.1)"); g.addColorStop(1, "rgba(255,230,190,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(900, -70 - al() * 60); x.lineTo(900, 60 + al() * 60); x.closePath(); x.fill(); } x.restore();
    g = x.createLinearGradient(0, 480, 0, 900); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, T.ciel[2]); x.globalAlpha = .3; x.fillStyle = g; x.fillRect(-300, 480, 2300, 600); x.globalAlpha = 1; for (i = 0; i < 40; i++) halo(x, al() * 2000 - 200, al() * 1100 - 150, 5 + al() * 13, T.ciel[3], .25 + al() * .4); x.globalCompositeOperation = "source-over";
    g = x.createRadialGradient(800, 420, 520, 800, 420, 1250); g.addColorStop(0, "rgba(8,5,24,0)"); g.addColorStop(1, "rgba(8,5,24,.6)"); x.fillStyle = g; x.fillRect(-300, -400, 2300, 1500);
  }
  // Le paysage et le terrain faits avec Blender. Le terrain est un JPG découpé par un masque : plus léger qu'un grand PNG.
  // Les trois filets sortent des motifs peints sur le moulin et la fontaine.
  function sources(x, niveau, t, remous) {
    var sols = Cartes.lac.sols, i, cadre;
    function chute(u, v, r) {
      var a = cadre[0] + cadre[2] * u, haut = cadre[1] + cadre[3] * v, h = niveau - haut, al = bruit(239), j, k, dx, dy, p, g;
      if (h < 0) return;
      x.save(); x.translate(a, haut);
      if (remous) {
        x.translate(0, h + 4);
        x.save(); x.scale(1, .41); halo(x, 0, -6, 6 * r, "#d5fff3", .28); x.restore();
        for (j = 0; j < 3; j++) {
          p = (t * .65 + j / 3) % 1;
          x.save(); x.translate(0, 13 * p); x.scale(1, .14);
          x.globalAlpha = (1 - p) * .63; x.strokeStyle = "#d1fff4"; x.lineWidth = 3;
          x.beginPath(); x.arc(0, 0, r * (1.3 + 5.2 * p), 0, PI * 2); x.stroke(); x.restore();
        }
        for (j = 0; j < 17; j++) {
          p = (t * (1.2 + al()) + al()) % 1;
          dx = (al() - .5) * r * (2 + 5 * p);
          dy = -p * (1 - p) * r * (2 + al() * 5);
          x.globalAlpha = .68 * (1 - p); rond(x, dx, dy, (1 - p) * r * .38, "#e1fff7");
        }
      } else {
        x.beginPath(); x.rect(-4*r, 0, 8*r, h + 3); x.clip();
        g = x.createLinearGradient(-2.2*r, 0, 2.2*r, 0);
        g.addColorStop(0, "rgba(91,179,187,0)"); g.addColorStop(.28, "rgba(137,186,202,.29)");
        g.addColorStop(.52, "rgba(222,238,244,.46)"); g.addColorStop(.8, "rgba(155,195,211,.23)");
        g.addColorStop(1, "rgba(126,174,197,0)");
        x.beginPath(); x.moveTo(-r,0); x.quadraticCurveTo(-.64*r,h*.31,-2.2*r,h); x.lineTo(2.2*r,h); x.quadraticCurveTo(.59*r,h*.29,r,0); x.fillStyle = g; x.fill();
        for (j = 0; j < 24; j++) {
          k = (t * (.75 + al() * .5) + al()) % 1;
          dx = r * (al() - .5) * (1.43 + k * 1.74);
          dy = k * (.58 + .42*k) * (h + 60) - 60;
          x.globalAlpha = .08 + al() * .22;
          trait(x, [dx,dy,dx + Math.sin(j + 3*k)*2.1,dy + 10 + al()*38], "#f2fbff", .65 + al() * 1.42);
        }
      }
      x.restore();
    }
    for (i = 0; i < sols.length; i++) {
      cadre = sols[i].cadre;
      if (sols[i].sprite === 0) { chute(.292,.776,4); chute(.638,.807,8); }
      if (sols[i].sprite === 3) chute(.503,.872,8);
    }
  }

  function lac(x, y, t) {
    var im = IMAGES["lac-fond"], i, p, a, b, r, al = bruit(812), h = Math.max(175, 1020-y), g;
    function ligne(u) { return y + 1.5*Math.sin(.017*u + t*.87) + .75*Math.sin(.044*u - t); }
    x.save(); x.beginPath(); x.moveTo(-240,1100);
    for (i = -240; i <= 1840; i += 6) x.lineTo(i, ligne(i));
    x.lineTo(1840,1100); x.clip();
    // À la tombée du jour le soleil se reflète à droite, dans l'axe du ciel peint.
    x.globalAlpha = .86; x.drawImage(im, 0, .842 * im.height, im.width, .156 * im.height, -241, y - 4, 2082, h);
    x.globalAlpha = 1; g = x.createLinearGradient(0,y,0,y+167);
    g.addColorStop(0,"rgba(255,235,192,.43)"); g.addColorStop(.036,"rgba(81,164,168,.47)");
    g.addColorStop(.31,"rgba(28,102,125,.63)"); g.addColorStop(1,"rgba(16,54,80,.92)");
    x.fillStyle = g; x.fillRect(-240,y-4,2080,h);
    for (i = 0; i < 53; i++) {
      p = al(); a = (i < 25 ? 1160 + (al()-.5)*(90+155*p) : al()*W) + 10*Math.sin(i+ t*.8);
      b = ligne(a)+p*84; r = (7 + al()*34)*(.74+.22*Math.sin(i*12+t*1.6));
      x.globalAlpha = (.22+.19*Math.sin(i*3+t*1.7))*(1-p*.71);
      poly(x,[a-r,b,a,b-1.6,a+r,b,a+.24*r,b+1.4],i<25?"#fff0a1":"#b3ffea");
    }
    x.restore();
    sources(x,y,t,true);
  }

  function veilleuses(x, s, t) {
    var w = s.cadre[2], h = s.cadre[3], f = .27 + .08 * Math.sin(s.sprite + t * 1.7);
    function lueur(a,b,r,c) { halo(x,w*a,h*b,r,c||"#ffb344",f); }
    switch (s.sprite) {
    case 0: lueur(.205,.40,18); lueur(.30,.40,18); break;
    case 2: lueur(.52,.46,35,"#54ffc1"); break;
    case 3: lueur(.51,.13,24); lueur(.20,.33,17); lueur(.81,.33,17); break;
    case 5: lueur(.283,.31,18); lueur(.66,.30,14); lueur(.735,.435,18); break;
    case 6: lueur(.50,.28,24,"#ff9b80"); break;
    }
  }

  function mer(x, y, t) {
    var i, h = Math.max(175, 1030 - y), g, u, v, r, al = bruit(37), im = IMAGES["banquise-fond"];
    function bord(a) { return y + 2.4 * Math.sin(a * .018 + t) + 1.2 * Math.sin(a * .042 - t * .75); }
    x.save(); x.beginPath(); x.moveTo(-200, 1050);
    for (i = -200; i <= 1800; i += 5) x.lineTo(i, bord(i));
    x.lineTo(1800, 1050); x.clip();
    x.drawImage(im, 0, im.height * .736, im.width, im.height * .075, -200, y - 6, 2000, h);
    g = x.createLinearGradient(0, y, 0, y + 140);
    g.addColorStop(0, "rgba(102,186,212,.59)"); g.addColorStop(.15, "rgba(44,118,162,.62)");
    g.addColorStop(.58, "rgba(21,74,121,.73)"); g.addColorStop(1, "rgba(19,47,89,.94)");
    x.fillStyle = g; x.fillRect(-200, y - 6, 2000, h);
    // Reflets effilés regroupés autour des deux feux et du passage central.
    for (i = 0; i < 58; i++) {
      u = 800 + (al() - .5) * 1560 + 13 * Math.sin(i + t * .63);
      v = bord(u) + 2 + al() * 74; r = 9 + al() * 43;
      x.globalAlpha = .09 + .12 * (.5 + .5 * Math.sin(i * 5 + t));
      poly(x, [u-r,v,u,v-1.6,u+r,v,u+r*.19,v+1.5], Math.abs(Math.abs(u-800)-465) < 70 ? "#ffcc94" : "#b9edff");
    }
    x.restore();
  }
  // Le bain suit le niveau du moteur. La croûte dérive sous le bord incandescent.
  function lave(x, y, t) {
    var im = IMAGES["volcan-lave"], i, a, b, d, g, r, al = bruit(196), h = Math.max(352, 1030 - y);
    function bord(v) { return y + 1.8 * Math.sin(v * .022 + t * .91) + 1.1 * Math.cos(v * .056 - t * 1.2); }
    x.save(); x.fillStyle = deg(x, y - 53, y + 4, "rgba(255,66,5,0)", "rgba(255,93,12,.46)");
    x.fillRect(-240, y - 53, 2080, 60);
    x.beginPath(); x.moveTo(-240, 1100);
    for (i = -240; i <= 1840; i += 5) x.lineTo(i, bord(i));
    x.lineTo(1840, 1100); x.closePath(); x.clip();
    x.fillStyle = deg(x, y, y + 79, "#ffae25", "#791726"); x.fill();
    if (bonne(im)) {
      d = 13 * Math.sin(t * .28);
      x.drawImage(im, -254 + d, y - 4, 2108, 356);
    }
    g = x.createLinearGradient(0, y, 0, y + 240);
    g.addColorStop(0, "rgba(255,237,137,.94)"); g.addColorStop(.025, "rgba(255,155,25,.75)");
    g.addColorStop(.14, "rgba(255,77,5,.31)"); g.addColorStop(.45, "rgba(97,16,43,.23)");
    g.addColorStop(1, "#240c20"); x.fillStyle = g; x.fillRect(-240, y - 4, 2080, h);
    for (i = 0; i < 16; i++) {
      a = al() * W; b = bord(a) + 4 + 39 * al();
      r = .5 + .5 * Math.sin(t * 1.43 + 4 * i);
      halo(x, a, b, 11 + 31 * r, "#ff660a", r * .46);
    }
    x.restore();
    // Escarbilles derrière la ligne de jeu, sans incidence sur les tirs.
    x.save(); x.globalCompositeOperation = "lighter";
    for (i = 0; i < 36; i++) {
      d = (al() + t * (.21 + al() * .23)) % 1;
      a = al() * W + 14 * Math.sin(i + d * 4); b = bord(a) - d * (26 + al() * 64);
      x.globalAlpha = Math.sin(d * PI) * .81;
      trait(x, [a, b, a - 1, b + al() * 3], "#ff8523", 1 + al() * 1.9);
    }
    x.restore();
  }

  function braises(x, s, t) {
    var w = s.cadre[2], h = s.cadre[3], f = .34 + .11 * Math.sin(t * 2.4 + s.sprite) + .05 * Math.sin(t * 6.7);
    function feu(u, v, r) { halo(x, w * u, h * v, r, "#ff670c", f); }
    switch (s.sprite) {
    case 0: feu(.5, .47, 49); break;
    case 1: feu(.52, .48, 25); break;
    case 2: feu(.67, .34, 17); break;
    case 3: feu(.40, .245, 16); feu(.60, .245, 16); feu(.50, .53, 39); break;
    case 4: feu(.36, .18, 24); feu(.48, .18, 18); break;
    case 5: feu(.515, .32, 38); break;
    case 6: feu(.48, .56, 23); break;
    case 7: feu(.51, .44, 28); break;
    case 8: feu(.5, .44, 23); feu(.16, .37, 26); feu(.83, .37, 26); break;
    }
  }
  function coulee(x, sols, niveau, t) {
    var i, c, a, haut, fin, p, y;
    for (i = 0; i < sols.length; i++) if (sols[i].sprite === 5) {
      c = sols[i].cadre; a = c[0] + .518 * c[2]; haut = c[1] + .92 * c[3]; fin = niveau - haut;
      if (fin <= 0) return;
      p = (t % 2.7) / 2.7;
      y = haut + fin * Math.pow(Math.min(1, p * 1.38), 2);
      if (p < .725) {
        halo(x, a, y, 15, "#ff5800", .48);
        trait(x, [a, y - 14 * p, a, y], "#ff6711", 5);
        trait(x, [a, y - 11 * p, a, y], "#ffdf63", 2);
      } else halo(x, a, niveau, 50, "#ff750a", (1 - p) * 2.5);
    }
  }
  function paysage(x, nom) { x.drawImage(IMAGES[nom + "-fond"], -200, -300, 2000, 1300); }
  // Brume à l'horizon et ombres des surplombs propres à chaque lieu.
  var AIR = {
    canyon: ["#453451", "#f0ac75", "#342039"],
    casse: ["#382841", "#ce895c", "#202336"],
    lac: ["#263858", "#a4dbcf", "#203643"],
    banquise: ["#142654", "#90cfe7", "#252456"],
    volcan: ["#301936", "#eb6037", "#470f27"],
    toits: ["#151940", "#ac7794", "#1a183c"]
  };
  function brume(x, nom, l, h) {
    var air = AIR[nom], g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, air[0]); g.addColorStop(.72, air[1]); g.addColorStop(1, air[0]);
    x.save(); x.globalAlpha = .26; x.fillStyle = g; x.fillRect(0, 0, l, h);
    x.globalAlpha = .23; x.fillStyle = "#191932"; x.fillRect(0, 0, l, h); x.restore();
  }
  // Détails dessinés aux coordonnées de la planche, avant ses réductions.
  function mine(x) {
    var i, g;
    function laiton(r) {
      var m = x.createLinearGradient(0, -r, 0, r);
      m.addColorStop(0, "#ffe8a3"); m.addColorStop(.24, "#d99140");
      m.addColorStop(.72, "#663117"); m.addColorStop(1, "#e29c5a");
      rond(x, 0, 0, r, m);
    }
    x.save(); x.translate(1220, 1170);
    // Bride noyée dans le grès. Laisser passer le coude en bas.
    x.save(); x.beginPath(); x.rect(-58, -54, 116, 55); x.rect(-58, 1, 33, 50); x.rect(25, 1, 33, 50); x.clip();
    rond(x, 0, 0, 51, "#472319"); laiton(46); rond(x, 0, 0, 41, "#76472c");
    laiton(33); rond(x, 0, 0, 28, "#341a17"); laiton(23);
    for (i = 0; i < 6; i++) {
      rond(x, 0, -38, 5, "#4a2316"); rond(x, -1, -39, 3, "#fbcd7e"); x.rotate(PI / 3);
    }
    x.restore(); x.restore();
    // Manomètre de la chaudière, avec secteur de surpression.
    x.save(); x.translate(1312, 1294);
    rond(x, 0, 4, 57, "#3c1a14"); laiton(54); rond(x, 0, 0, 46, "#321c21");
    g = deg(x, -42, 42, "#ab804a", "#ffe4ac"); rond(x, 0, 0, 41, g);
    x.save(); x.rotate(-2.2);
    for (i = 0; i <= 16; i++) {
      trait(x, [0,-36,0,i % 4 ? -32 : -26], i > 12 ? "#bb3014" : "#46232a", i % 4 ? 2 : 4);
      x.rotate(.275);
    }
    x.restore();
    poly(x, [-9,6,16,-26,0,10], "#a32e14"); rond(x, 0, 0, 6, "#342028");
    rond(x, -1, -1, 3, "#f5b556"); x.restore();
  }

  function decouper(nom) { var c = document.createElement("canvas"), y = c.getContext("2d"), i = IMAGES[nom + "-sol"]; c.width = i.naturalWidth; c.height = i.naturalHeight; y.drawImage(IMAGES[nom + "-masque"], 0, 0); y.globalCompositeOperation = "source-in"; y.drawImage(i, 0, 0);
    // Peinture dans le masque, une seule fois avant la réduction des textures.
    var pieces = DECORS[nom].pieces, j, a, g;
    y.globalCompositeOperation = "source-atop";
    if (nom === "canyon") {
      mine(y);
      y.fillStyle = "rgba(42,36,64,.18)"; y.fillRect(0, 1024, c.width, 900);
    }
    for (j = 0; j < pieces.length; j++) {
      a = pieces[j]; g = y.createLinearGradient(0, a[1], 0, a[1] + a[3]);
      g.addColorStop(0, "rgba(255,230,174,.07)");
      g.addColorStop(.12, "rgba(23,16,42,0)");
      g.addColorStop(.76, AIR[nom][2]); g.addColorStop(1, AIR[nom][0]);
      y.globalAlpha = .39; y.fillStyle = g; y.fillRect(a[0], a[1], a[2], a[3]);
    }
    return c;
  }
  // Réutiliser la même texture sur les deux rives. Le masque conserve les découpes fines.
  // Les deux immeubles ne se couchent pas à la même heure.
  function volets(x, droite) {
    var eteintes = droite ? [0, 2, 4, 6, 7] : [1, 3, 5, 8], j, n;
    for (j = 0; j < eteintes.length; j++) {
      n = eteintes[j]; x.save(); x.translate(57 + n % 3 * 62, 116 + Math.floor(n / 3) * 126);
      x.beginPath(); x.arc(0, 0, 18, PI, 2 * PI); x.lineTo(18, 43); x.lineTo(-18, 43); x.closePath();
      x.fillStyle = deg(x, -18, 43, "rgba(25,20,48,.94)", "rgba(30,37,72,.80)"); x.fill();
      trait(x, [0,-16,0,41], "#211d31", 3); trait(x, [-17,3,17,3], "#211d31", 3); x.restore();
    }
  }
  function opale(x, w, h, sprite, temps) {
    var v = .5 + .5 * Math.sin(temps * 1.15 + sprite * 1.8);
    function reflet(px, py, largeur, force) {
      var g = x.createRadialGradient(px, py, 0, px, py, largeur);
      g.addColorStop(0, "rgba(147,250,255," + force + ")");
      g.addColorStop(.34, "rgba(32,190,255," + force * .46 + ")");
      g.addColorStop(1, "rgba(0,97,225,0)");
      x.fillStyle = g; x.fillRect(px - largeur, py - largeur, largeur * 2, largeur * 2);
    }
    x.save(); x.globalCompositeOperation = "lighter";
    if (sprite === 4) {
      reflet(w * .351, h * .22, 12, .23 + .28 * v);
      reflet(w * .89, h * .26, 19, .13 + .22 * v);
    } else if (sprite === 7) reflet(w * .535, h * .134, 9, .18 + .26 * v);
    else if (sprite === 5 || sprite === 6) reflet(w * .50, h * (sprite === 5 ? .55 : .4), 16, .15 + .22 * v);
    else if (sprite === 3) {
      reflet(w * .43, h * .287, 12, .28 + .36 * v);
      reflet(w * .61, h * .287, 12, .28 + .36 * v);
      reflet(w * .521, h * .125, 22, .21 + .26 * v);
    } else if (sprite === 1) {
      reflet(w * .101, h * .302, 22, .15 + .27 * v);
      reflet(w * .882, h * .302, 22, .15 + .27 * v);
    } else reflet(w * .503, h * (sprite === 2 ? .33 : .404), h * .29, .21 + .26 * v);
    x.restore();
  }
  function rouage(x, centre, dents, angle) {
    var i, a, r, rayon = dents * 1.8, pas = 2 * PI / dents;
    x.save(); x.translate(centre, 0);
    var or = deg(x, -rayon, rayon, "#fff0a8", "#ad592a");
    x.rotate(angle);
    x.beginPath();
    for (i = 0; i < dents * 4; i++) {
      a = (Math.floor(i / 4) + [-.36,-.19,.19,.36][i % 4]) * pas;
      r = rayon + (i % 4 === 1 || i % 4 === 2 ? 3 : -3);
      x.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    x.closePath(); x.moveTo(rayon - 9, 0);
    x.arc(0, 0, rayon - 9, 0, -2 * PI, true);
    x.fillStyle = or; x.fill(); x.strokeStyle = "#783618"; x.lineWidth = 1; x.stroke();
    for (i = 0; i < 6; i++) {
      x.rotate(PI / 3);
      trait(x, [0,0,rayon-7,0], or, 4);
      rond(x, rayon-6, 0, 1.4, "#713d2d");
    }
    rond(x, 0, 0, 9, "#713422"); rond(x, 0, 0, 7, or); rond(x, 0, 0, 4, "#332035");
    x.restore();
  }

  function horlogerie(x, sprite, t) {
    var i, g;
    if (sprite === 5) {
      x.translate(123, 124);
      rond(x, 0, 0, 66); x.clip();
      x.rotate(-.588);
      rouage(x, -23, 20, t * .45);
      rouage(x, 38.2, 14, PI / 14 - t * .45 * 20 / 14);
    } else if (sprite === 3) {
      x.translate(93, 145); x.scale(1, 1.22);
      g = x.createRadialGradient(0, 0, 10, 0, 0, 50);
      g.addColorStop(0, "#ffe4a0"); g.addColorStop(.8, "#ffda84"); g.addColorStop(1, "#b36932");
      rond(x, 0, 0, 50, g);
      rond(x, 0, 0, 31, "#92441f"); rond(x, 0, 0, 30, "#edac53");
      rond(x, 0, 0, 28, g);
      for (i = 0; i < 60; i++) {
        x.rotate(PI / 30);
        if (i % 5) trait(x, [0,-47,0,-45], "#905125", 1);
        else poly(x, [0,-48,3,-40,0,-33,-3,-40], "#68321e");
      }
      for (i = 0; i < 2; i++) {
        x.save(); x.rotate(i ? .78 + t * .32 : -.55 + t * .32 / 12);
        if (!i) x.scale(1.2,.72);
        poly(x, [0,8,-2,-18,-4,-27,0,-43,4,-27,2,-18], "#331831");
        poly(x, [0,-22,-1.7,-27,0,-36,1.7,-27], "#fcb351");
        x.restore();
      }
      rond(x, 0, 0, 6, "#622523"); rond(x, 0, 0, 3, "#ffce67");
    } else if (sprite === 7) {
      x.translate(118, 34); x.rotate(.16 * Math.sin(t * 2));
      trait(x, [0,0,0,25], "#532739", 3);
      trait(x, [0,0,0,25], "#f8b457", 1);
      poly(x, [0,20,10,29,6,43,0,50,-6,43,-10,29], "#492135");
      poly(x, [0,24,7,30,4,42,0,45,-4,42,-7,30], "#ffae32");
      poly(x, [0,26,3,31,0,43,-3,31], "#fffbd0");
      halo(x, 0, 35, 36, "#ff9f31", .55);
    }
  }

  function ilots(x, nom, image, zoom, temps) {
    var carte = Cartes[nom].sols, i, s, a, r, k, c, y, source;
    for (i = 0; i < carte.length; i++) {
      s = carte[i]; if (s.casse) continue;
      a = DECORS[nom].pieces[s.sprite]; r = s.cadre;
      source = image; k = 1;
      while (a[2] * k > zoom * r[2] * 2 && k > .25) {
        if (!source.reduction) {
          c = document.createElement("canvas");
          c.width = source.width / 2; c.height = source.height / 2;
          y = c.getContext("2d"); y.imageSmoothingQuality = "high";
          y.drawImage(source, 0, 0, c.width, c.height); source.reduction = c;
        }
        source = source.reduction; k /= 2;
      }
      // La mine et le ventilateur ne se répètent pas sur la rive opposée.
      var retour = s.inverse && !(s.sprite === 0 && (nom === "canyon" || nom === "casse"));
      x.save(); x.translate(r[0] + (retour ? r[2] : 0), r[1]);
      if (retour) x.scale(-1, 1);
      x.drawImage(source, a[0]*k, a[1]*k, a[2]*k, a[3]*k, 0, -a[4], r[2], r[3] + a[4]);
      if (nom === "lac") veilleuses(x, s, temps || 0);
      if (nom === "volcan") braises(x, s, temps || 0);
      if (nom === "banquise") opale(x, r[2], r[3], s.sprite, temps || 0);
      if (nom === "toits" && s.sprite === 0) volets(x, s.inverse);
      if (nom === "toits") horlogerie(x, s.sprite, temps || 0);
      x.restore();
    }
  }


  function ebauche(x, nom, sols) { var T = TONS[nom], i, s = Cartes[nom].sols; if (!sols) { x.fillStyle = deg(x, -300, 760, T.ciel[1], T.ciel[3]); x.fillRect(-300, -400, 2300, 1500); return; } for (i = 0; i < s.length; i++) if (!s[i].casse) poly(x, s[i].p, SOMBRE); }
  function grue(x, a, base, h, c) { trait(x, [a, base, a, base - h, a - 90, base - h + 50, a + 360, base - h + 50], c, 16); trait(x, [a, base - h, a + 340, base - h + 50], c, 7); trait(x, [a + 290, base - h + 50, a + 290, base - h + 180], c, 6); poly(x, [a + 262, base - h + 180, a + 318, base - h + 180, a + 334, base - h + 226, a + 246, base - h + 226], c); }

  function contour(x, p) { poly(x, p); }
  function deg(x, y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  // Un morceau de terrain peint : des pierres bombées (ou des plaques, ou un immeuble), éclairées d'en haut, un gros contour et un dessus épais.
  function morceau(x, p, T, nom, n) {
    var i, j, al = bruit(n + 3), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, m = p.length, a, b, c, d, k, l, pts, u, v, g, h, q, w, s = T.sol; for (i = 0; i < m; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
    contour(x, p); x.strokeStyle = SOMBRE; x.lineWidth = 13; x.lineJoin = "round"; x.stroke();
    x.save(); contour(x, p); x.fillStyle = nom === "volcan" ? deg(x, y0, y1, "#ff9a3c", "#c22f1c") : teinte(s[2], -.5); x.fill(); x.clip(); h = y1 - y0;
    if (nom === "toits") {
      x.fillStyle = deg(x, y0, y1, teinte(s[1], .08), teinte(s[2], -.35)); x.fillRect(x0, y0, x1 - x0, h); x.fillStyle = "rgba(12,8,40,.28)"; x.fillRect(x1 - (x1 - x0) * .28, y0, x1 - x0, h);
      for (j = y0 + 34; j < y1; j += 15) for (i = x0 + ((j - y0) / 15 % 2 | 0) * 17; i < x1; i += 34) if (al() < .32) { x.fillStyle = al() < .5 ? "rgba(255,255,255,.09)" : "rgba(12,8,40,.2)"; x.fillRect(i, j, 31, 12); }
      if (h > 200) for (j = y0 + 105; j < y1; j += 78) for (i = 0; i < Math.floor((x1 - x0) / 62); i++) { u = x0 + ((x1 - x0) - Math.floor((x1 - x0) / 62) * 62) / 2 + i * 62 + 14; k = al() < .55; if (k) halo(x, u + 17, j + 21, 46, "#ffb84d", .5); boite(x, u - 5, j - 5, 44, 54, 6, SOMBRE); boite(x, u, j, 34, 43, 3, k ? deg(x, j, j + 43, "#fff0b0", "#ff9d3c") : deg(x, j, j + 43, "#4a4794", "#25225c")); x.fillStyle = SOMBRE; x.fillRect(u + 15, j, 4, 43); x.fillRect(u, j + 19, 34, 4); boite(x, u - 8, j + 46, 50, 8, 3, teinte(s[1], .25)); }
    } else if (nom === "casse") {
      for (j = y0 - 10; j < y1; j += 66) for (i = x0 - 40 * al(); i < x1; i += w + 4) { w = 70 + al() * 80; k = al() * .22 - .08; boite(x, i, j, w, 62, 7, deg(x, j, j + 62, teinte(al() < .25 ? "#a4603a" : s[1], .16 + k), teinte(al() < .2 ? "#7a4630" : s[2], -.18))); x.fillStyle = "rgba(255,255,255,.2)"; x.fillRect(i + 7, j + 3, w - 14, 3); for (q = 0; q < 4; q++) { a = i + (q % 2 ? w - 10 : 10); b = j + (q > 1 ? 52 : 11); rond(x, a, b, 4.5, "rgba(20,16,40,.6)"); rond(x, a - 1, b - 1, 3, teinte(s[1], .4)); } if (al() < .3) trait(x, [i + 20, j + 16, i + 36, j + 40, i + 32, j + 56], "rgba(20,16,40,.4)", 3); }
    } else {
      l = 58; for (j = Math.ceil(h / 44) + 1; j >= -1; j--) for (i = -1; x0 + i * l < x1 + l; i++) {
        a = x0 + i * l + (j & 1) * l / 2 + (al() - .5) * 18; b = y0 + j * 44 + (al() - .5) * 14; w = l * (.5 + al() * .14); q = 7; v = al() * 6; k = al(); pts = []; for (u = 0; u < q; u++) { g = v + u / q * 2 * PI; c = w * (.86 + al() * .26); pts.push([a + Math.cos(g) * c, b + Math.sin(g) * c * .8]); }
        x.beginPath(); for (u = 0; u < q; u++) { c = pts[u]; d = pts[(u + 1) % q]; g = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]; if (!u) x.moveTo(g[0], g[1]); else x.quadraticCurveTo(c[0], c[1], g[0], g[1]); } c = pts[0]; d = pts[1]; x.quadraticCurveTo(c[0], c[1], (c[0] + d[0]) / 2, (c[1] + d[1]) / 2); x.closePath();
        d = Math.max(0, Math.min(1, (b - y0) / Math.max(150, h))); g = x.createRadialGradient(a - w * .35, b - w * .45, w * .08, a, b, w * 1.15); c = k < .3 ? s[1] : k < .75 ? s[0] : s[2]; g.addColorStop(0, teinte(c, .3 - d * .2)); g.addColorStop(.5, teinte(c, -.02 - d * .3)); g.addColorStop(1, teinte(c, -.42 - d * .3)); x.fillStyle = g; x.fill(); x.strokeStyle = nom === "volcan" ? "rgba(255,120,40,.5)" : "rgba(20,14,40,.55)"; x.lineWidth = nom === "volcan" ? 2 : 3.5; x.stroke();
        if (al() < .5) { x.globalAlpha = .3 - d * .2; x.beginPath(); x.arc(a, b, w * .68, 3.6, 4.7); x.strokeStyle = "#fff"; x.lineWidth = nom === "banquise" ? 5 : 3; x.lineCap = "round"; x.stroke(); x.globalAlpha = 1; } if (al() < .22) trait(x, [a - 4, b - 6, a + 5, b + 3, a + 2, b + 12], "rgba(20,14,40,.4)", 2.5);
      }
    }
    // L'ombre du dessus, puis celle des bords et du bas.
    contour(x, p); x.strokeStyle = "rgba(14,8,34,.22)"; x.lineWidth = 46; x.stroke(); x.lineWidth = 22; x.stroke(); x.fillStyle = deg(x, y0 + h * .35, y1, "rgba(14,8,34,0)", nom === "volcan" ? "rgba(70,6,10,.45)" : "rgba(14,8,34,.5)"); x.fillRect(x0, y0, x1 - x0, h); x.restore();
    // Le dessus : herbe, sable, neige, tuiles ou tôle jaune et noire.
    for (i = 0; i < m; i += 2) { a = p[i]; b = p[i + 1]; u = p[(i + 2) % m] - a; v = p[(i + 3) % m] - b; k = Math.sqrt(u * u + v * v); if (u / k < .55) continue; dessus(x, a, b, u, v, k, s, nom, al); }
  }
  function dessus(x, a, b, u, v, k, s, nom, al) {
    var j, l = Math.max(2, Math.round(k / 17)), haut = [], bas = [], e, q, dur = nom === "toits" || nom === "casse", f = nom === "banquise" || nom === "canyon", d = [];
    for (j = 0; j <= l; j++) { q = j / l; d.push(dur ? 17 : f ? 15 + al() * 13 : 13 + al() * 19); }
    function bande() { var j, q, m; x.beginPath(); x.moveTo(a - 4, b - 5); x.lineTo(a + u + 4, b + v - 5); if (dur) { x.lineTo(a + u + 4, b + v + 17); x.lineTo(a - 4, b + 17); } else for (j = l; j > 0; j--) { q = (j - .5) / l; m = (j - 1) / l; if (j === l) x.lineTo(a + u + 4, b + v + 9); if (f) x.quadraticCurveTo(a + u * q, b + v * q + d[j] * 1.5, a + u * m - (j === 1 ? 3 : 0), b + v * m + 8); else { x.lineTo(a + u * (q + .12 / l), b + v * q + d[j]); x.lineTo(a + u * m - (j === 1 ? 3 : 0), b + v * m + 7); } } x.closePath(); }
    bande(); x.strokeStyle = SOMBRE; x.lineWidth = 7; x.lineJoin = "round"; x.stroke(); e = Math.min(b, b + v); x.fillStyle = deg(x, e - 5, Math.max(b, b + v) + 26, s[4], teinte(s[3], nom === "banquise" ? -.18 : -.3)); if (nom === "banquise") x.fillStyle = deg(x, e, Math.max(b, b + v) + 28, "#ffffff", "#8fd0ee"); x.fill();
    x.save(); bande(); x.clip(); if (nom === "casse") for (j = -20; j < k; j += 34) { q = j / k; poly(x, [a + u * q, b + v * q + 24, a + u * q + 17, b + v * q + 24, a + u * q + 31, b + v * q - 8, a + u * q + 14, b + v * q - 8], "rgba(27,24,56,.85)"); } if (nom === "toits") for (j = 0; j < k; j += 22) { q = j / k; x.beginPath(); x.arc(a + u * q + 11, b + v * q + 5, 11, 0, PI); x.strokeStyle = "rgba(90,14,50,.55)"; x.lineWidth = 3; x.stroke(); } x.restore();
    trait(x, [a - 1, b - 2, a + u + 1, b + v - 2], "rgba(255,255,255,.55)", 3.5);
    if (nom === "lac") for (j = 0; j < k / 15; j++) { q = al(); e = 6 + al() * 9; poly(x, [a + u * q - 4, b + v * q - 2, a + u * q + (al() - .5) * 10, b + v * q - 4 - e, a + u * q + 4, b + v * q - 2], al() < .5 ? s[4] : s[3]); }
  }
  function decorer(x, nom, T) { // quelques plantes et objets posés sur le terrain
    var i, n = Cartes[nom].sols, al = bruit(nom.charCodeAt(2) * 13), k, k_, p, a, b, u, v, t; for (i = 0; i < n.length; i++) {
      p = n[i].p; if (n[i].casse) continue; for (k = 0; k < p.length; k += 2) {
        u = p[(k + 2) % p.length] - p[k]; v = p[(k + 3) % p.length] - p[k + 1]; if (u < 70 || Math.abs(v) > u * .7) continue; for (t = .12; t < .95; t += 90 / u) { if (al() < .45) continue; a = p[k] + u * (t + al() * .06); b = p[k + 1] + v * (t + .03) + 4; if (a < 0 || a > W) continue;
          if (nom === "lac") al() < .3 ? (k_ = 60 + al() * 34, cerne(3, function () { sapin(x, a, b, k_, ["#3fae84", "#23705f"]); })) : touffe(x, a, b, "#7fdda5"); else if (nom === "canyon") al() < .4 ? (k_ = 34 + al() * 20, cerne(3, function () { cactus(x, a, b, k_); })) : touffe(x, a, b, "#d9803f"); else if (nom === "banquise") (k_ = al() * 16, cerne(2.5, function () { poly(x, [a - 13, b, a - 5, b - 20 - k_, a + 4, b - 8, a + 12, b], "#d8f4ff"); })); else if (nom === "volcan") cerne(2.5, function () { poly(x, [a - 15, b, a - 6, b - 16, a + 7, b - 20, a + 16, b], T.sol[1]); }); else if (nom === "toits" && al() < .6) { boite(x, a, b - 30, 20, 28, 2, "#5752ab"); x.fillStyle = "#ffa3a8"; x.fillRect(a - 3, b - 34, 26, 7); } } }
    }
  }
  function touffe(x, a, b, c) { poly(x, [a - 10, b, a - 13, b - 12, a - 4, b - 4, a, b - 17, a + 4, b - 4, a + 12, b - 11, a + 10, b], c); }
  function cactus(x, a, b, h) { trait(x, [a, b, a, b - h], "#3f8a63", 11); trait(x, [a, b - h * .35, a + 14, b - h * .4, a + 14, b - h * .75], "#3f8a63", 8); trait(x, [a, b - h * .5, a - 13, b - h * .55, a - 13, b - h * .85], "#357553", 8); }
  // Les deux extrémités d'un passage utilisent les mêmes bornes que le moteur.
  function passage(x, p, droite, temps) {
    var h = (p[1] - p[0]) / 2, i, a, g;
    x.save(); x.translate(droite ? W : 0, p[0] + h); x.scale(droite ? -1 : 1, 1);
    g = x.createRadialGradient(0, 0, 0, 0, 0, h);
    g.addColorStop(0, "rgba(110,255,209,.58)"); g.addColorStop(1, "rgba(53,255,168,0)");
    x.save(); x.scale(.43, 1); rond(x, 0, 0, h, g); x.restore();
    x.save(); x.scale(.18, 1);
    x.beginPath(); x.arc(0, 0, h - 5, 0, 2 * PI);
    x.lineWidth = 5; x.strokeStyle = "#34e9a1"; x.stroke();
    x.lineWidth = 1.8; x.strokeStyle = "#ceffdb"; x.stroke(); x.restore();
    for (i = -1; i <= 1; i += 2) {
      x.save(); x.translate(0, i * (h - 3)); x.scale(1, i);
      poly(x, [-16,-3,-9,-9,9,-9,16,-3,9,7,-9,7], "#332439");
      poly(x, [-13,-3,-8,-7,8,-7,13,-3,8,4,-8,4], "#cf8044");
      trait(x, [-10,-3,10,-3], "#ffe3a2", 2);
      rond(x, 0, 0, 6, "#192638"); rond(x, 0, 0, 4, "#77ffbc"); x.restore();
    }
    for (i = 0; i < 3; i++) {
      a = i * 10 + 3; x.globalAlpha = .5 + .4 * Math.cos(temps * 4 + i);
      trait(x, [a + 6,-10,a - 2,0,a + 6,10], "#c8ffe1", 3);
    }
    x.restore();
  }
  function caisse(x, b, pv, max) {
    var n = IMAGES.caisse, z; if (bonne(n)) { z = (b[2] - b[0]) / 132.9; x.drawImage(n, pv < max ? 144 : 0, 0, 144, 144, b[0] - 5.56 * z, b[1] - 5.56 * z, 144 * z, 144 * z); return; }
    var l = b[2] - b[0], h = b[3] - b[1], a = b[0], y = b[1]; boite(x, a - 5, y - 5, l + 10, h + 10, 8, SOMBRE); boite(x, a, y, l, h, 5, deg(x, y, y + h, "#d9945a", "#9a5a2c")); poly(x, [a + l * .62, y, a + l, y, a + l, y + h, a + l * .4, y + h], "#a86636"); trait(x, [a + 10, y + 10, a + l - 10, y + h - 10], "#e0a05c", 7); trait(x, [a + l - 10, y + 10, a + 10, y + h - 10], "#e0a05c", 7); x.strokeStyle = "#e9b06c"; x.lineWidth = 7; x.strokeRect(a + 4, y + 4, l - 8, h - 8); if (pv < max) trait(x, [a + l * .3, y, a + l * .42, y + h * .3, a + l * .3, y + h * .5, a + l * .5, y + h * .8], SOMBRE, 3);
  }

  /* ---------- Les tanks : des images peintes (tanks/), un corps et un canon qui tourne ---------- */
  // corps : [largeur à l'écran pour un tank de taille 60, axe horizontal dans l'image], vitre : [x, y, l, h] dans l'image, canon : [longueur à l'écran, axe x, axe y dans l'image], axe : où le canon s'accroche.
  var TANKS = {
    fournaise: { corps: [90, 212], vitre: [178, 93, 93, 74], canon: [80, 62, 95], axe: -12, lueur: "#ff7a2a", feu: ["#fff3c4", "#ffb12e", "#ff5a1f"] },
    givral: { corps: [94, 215], vitre: [178, 94, 100, 75], canon: [80, 62, 144], axe: -12, lueur: "#8fe3ff", feu: ["#ffffff", "#a9ecff", "#3fa9f5"] },
    neant: { corps: [100, 290], vitre: [242, 153, 132, 119], canon: [80, 62, 126], axe: -14, lueur: "#a45bff", feu: ["#ffffff", "#d9a6ff", "#8a3dff"] },
    crapule: { corps: [90, 218], vitre: [190, 125, 142, 88], canon: [80, 62, 112], axe: -10, lueur: "#b6f23c", feu: ["#fbffd6", "#cdf64a", "#6fb31a"] },
    bourrin: { corps: [102, 200], vitre: [166, 53, 93, 80], canon: [74, 48, 160], axe: -10, lueur: "#ffc93c", feu: ["#fff3c4", "#ffc93c", "#f0452e"] }
  };
  // La version Blender (source/casse-boulons/export) : le corps, puis 8 images des chenilles ou des pattes, 4 par ligne, puis 4 de la tête de Bourrin.
  // cel : [largeur, hauteur du corps, du bas, de la tête], bas : où commencent le bas et la tête, sol : où le tank touche terre, rond : la vitre est ronde.
  // anim : l'étendard de Bourrin ou le sac vocal de Crapule, à droite du corps : [images, par ligne, x et y sur le corps, largeur, hauteur].
  // pas : ce qu'avance un maillon à l'écran. plie : pour Crapule, de combien le corps monte sur chaque image des pattes. Le reste comme TANKS.
  var TOUR = { fournaise: .15, givral: .08, neant: .12, crapule: .75, bourrin: .45 }; // ce qu’il tourne en l’air
  var NEUFS = {
    fournaise: { cel: [485, 371, 158], corps: [108.6, 260.3], bas: [283], sol: 435, vitre: [182.3, 230.7, 101.2, 82], canon: [80, 117.6, 89], axe: -12, pas: 5.69, lueur: "#ff7a2a", feu: ["#fff3c4", "#ffb12e", "#ff5a1f"] },
    givral: { cel: [508, 346, 159], corps: [112.6, 282.2], bas: [257], sol: 410, vitre: [203.3, 204.3, 100.7, 83.1], canon: [84, 87.7, 113], axe: -12, pas: 5.63, lueur: "#8fe3ff", feu: ["#ffffff", "#a9ecff", "#3fa9f5"] },
    neant: { cel: [519, 320, 170], corps: [112.8, 266.2], bas: [191], sol: 349, vitre: [176.8, 156.8, 108.6, 110.2], canon: [82, 50.7, 54], axe: -14, rond: 1, lueur: "#a45bff", feu: ["#ffffff", "#d9a6ff", "#8a3dff"] },
    crapule: { cel: [495, 368, 180], anim: [8, 6, 108, 239, 237, 129], corps: [101.2, 248.2], bas: [195], sol: 369, vitre: [169.3, 165.3, 100.7, 83.1], canon: [80, 72.9, 83.2], axe: -10, plie: [5.6, 3.8, 1.9, 0, -1.9, -3.8, -5.6, -7.5], lueur: "#b6f23c", feu: ["#fbffd6", "#cdf64a", "#6fb31a"] },
    bourrin: { cel: [482, 334, 115, 193], anim: [16, 12, 0, 0, 119, 157], corps: [119.2, 238], bas: [273, 133], sol: 383, vitre: [172.8, 213, 83.2, 68.7], canon: [78, 79.3, 64], axe: -10, pas: 5.19, lueur: "#ffc93c", feu: ["#fff3c4", "#ffc93c", "#f0452e"] }
  };
  // sol : [x, y, largeur, hauteur] dans le monde. Les rochers suivent les contours de cartes.js.
  // eau : [haut, milieu, fond], plein : ce qu'elle cache.
  // Dans chaque planche, x, y, largeur, hauteur en pixels puis marge haute dans le monde.
  var DECORS = {
    lac: { pieces: [[10,74,745,408,5],[778,180,751,229,4],[32,590,708,382,5],[779,564,752,434,5],[8,1032,1140,316,5],[8,1352,864,440,5],[8,1792,1146,256,4]], eau: ["#5eb6bf", "#205c83", "#16284d"], plein: .84 },
    canyon: { pieces: [[15,1068,1373,843,8],[772,184,761,182,5],[170,516,424,495,9],[772,662,762,199,8]] },
    toits: { pieces: [[254,17,263,495,5],[989,16,329,496,3],[12,709,741,111,3],[1053,530,201,479,6],
      [8,1032,380,770,6],[402,1032,390,770,6],[8,1810,1254,152,3],[8,1976,1254,168,4]] },
    banquise: { fjord: true, pieces: [[11,152,746,212,7],[772,55,753,382,7],[77,516,614,452,6],[842,457,588,556,7],[8,1032,1180,396,4],[8,1440,952,236,4],[976,1440,552,358,5],[8,1800,952,238,4]], eau: ["#5fd0e8", "#1c6ea8", "#0e2f66"], plein: .8 },
    casse: { pieces: [[17,1040,1370,823,6],[782,236,745,83,4],[9,715,749,122,4],[777,620,752,288,6]], eau: ["#c8f04a", "#6fae2a", "#2c5a1c"], plein: .9 },
    volcan: { pieces: [[6,85,758,365,4],[778,98,758,300,4],[7,675,756,199,4],[780,509,736,506,13],[8,1032,592,326,16],[630,1032,592,300,5],[8,1364,592,288,5],[630,1364,600,288,5],[8,1660,1224,366,4]], eau: ["#ffb03c", "#f4521c", "#8a1410"], plein: .95 }
  };


  var IMAGES = {}, DEMANDES = {}, SORTES = [["-masque", ".png"], ["-sol", ".jpg"], ["-fond", ".jpg"]], attente = [], reste = 0, arrivees = 0, ici = "", ETAT = 0, PETIT = null;
  function image(f, bien, rate) { var i = new Image(); i.onload = bien; i.onerror = rate; i.src = f; return i; }
  // Demande les images d'un tank, une seule fois.
  function demander(type) {
    var q = DEMANDES; if (q[type] || !TANKS[type]) return; q[type] = 1; if (NEUFS[type]) { une(type + "-3d2", true); une(type + "-3d2-canon", true); } else peint();
    function peint() { if (q[type] === 1) { q[type] = 2; une(type + "-corps"); une(type + "-canon"); } }
    function une(n, secours) { function fin() { var l; if (--reste) return; l = attente; attente = []; while (l.length) l.shift()(); } reste++; IMAGES[n] = image("tanks/" + n + ".png", fin, function () { if (secours) peint(); fin(); }); }
  }
  // Charge un décor et oublie le précédent. ETAT : 0 en route, 1 prêt, 2 impossible (l'ancien dessin revient).
  function decor(nom) {
    var k, n = 3; if (nom === ici || !DECORS[nom]) return; if (ici) {
      for (k = 0; k < 3; k++) delete IMAGES[ici + SORTES[k][0]];
    }
    delete IMAGES["volcan-lave"];
    ici = nom; ETAT = 0;
    if (Cartes[nom].lave) IMAGES["volcan-lave"] = image("decors/reliefs/volcan-lave.jpg", function () { if (ici === nom) arrivees++; }, function () {});
    function bien() { if (ici === nom && !--n && !ETAT) { ETAT = 1; arrivees++; } } function rate() { if (ici === nom && !ETAT) { ETAT = 2; arrivees++; } }
    for (k = 0; k < 3; k++) IMAGES[nom + SORTES[k][0]] = image("decors/reliefs/" + nom + SORTES[k][0] + SORTES[k][1], bien, rate); setTimeout(rate, 12000);
    if (!IMAGES.caisse && (nom === "toits" || nom === "casse")) IMAGES.caisse = image("decors/caisse.png", function () { arrivees++; });
  }
  // Appelle f dès que les images des tanks sont là (tout de suite si c'est déjà fait). types : lesquels, sinon tous.
  function pret(f, types) { var k; if (types) for (k = 0; k < types.length; k++) demander(types[k]); else for (k in TANKS) demander(k); if (reste) attente.push(f); else f(); }
  function bonne(i) { return i && i.complete && i.naturalWidth; }
  function neuf(type) { return NEUFS[type] && bonne(IMAGES[type + "-3d2"]) && bonne(IMAGES[type + "-3d2-canon"]) ? NEUFS[type] : null; }
  function decorNeuf(nom) { return nom === ici && ETAT === 1 ? DECORS[nom] : null; }
  // Le corps du tank, posé en (0, 0), tourné vers la droite. Rend faux si aucune image n'est là.
  function corpsDuTank(x, type, o) {
    var T = neuf(type), im, z, l, c, i, f, a, y = 0; if (!T) { T = TANKS[type]; im = IMAGES[type + "-corps"]; if (!bonne(im)) return false; z = T.corps[0] / im.naturalWidth; x.drawImage(im, -T.corps[1] * z, -im.naturalHeight * z, im.naturalWidth * z, im.naturalHeight * z); return true; }
    c = T.cel; l = c[0]; z = T.corps[0] / l; im = feuille(type + "-3d2", x === PETIT); a = T.anim;
    function vue(n, y, h, b) { x.drawImage(im, n % 4 * l * im.k, (y + (n > 3 ? h : 0)) * im.k, l * im.k, h * im.k, -T.corps[1] * z, (b - T.sol) * z, l * z, h * z); }
    function bouge(n) { x.drawImage(im, (l + n % a[1] * a[4]) * im.k, Math.floor(n / a[1]) * a[5] * im.k, a[4] * im.k, a[5] * im.k, (a[2] - T.corps[1]) * z, (a[3] - T.sol) * z - y, a[4] * z, a[5] * z); }
    y = o.monte || 0; if (y) x.translate(0, -y); vue(0, 0, c[1], 0); if (y) x.translate(0, y); if (type === "bourrin") bouge(Math.floor(((o.t || 0) + (o.d || 0)) * (o.vite || o.charge ? 10 : 5)) % a[0]);
    if (T.pas) { f = ((o.route || 0) / T.pas - (o.recul || 0) * 2) % 1; i = Math.floor((f < 0 ? f + 1 : f) * 8) % 8; } else i = T.plie ? pattes(o) : Math.floor(((o.t || 0) + (o.d || 0)) * (o.vite || o.joie ? 11 : 5.5)) % 8;
    vue(i, c[1], c[2], T.bas[0]); if (c[3]) vue(o.charge ? 3 : o.fache || o.recul > .3 ? 2 : ((o.t || 0) + (o.d || 0) * 1.7) % 4 > 2.9 ? 1 : 0, c[1] + 2 * c[2], c[3], T.bas[1]); if (type === "crapule") bouge(gorge(o)); return true;
  }
  // Le sac vocal de Crapule : 0 vide, 7 plein. Il coasse entre deux sauts, et quand il est content.
  function gorge(o) { var t = (o.t || 0) + (o.d || 0) * 1.7, c = (t % 4.4 - 1.5) / 2.2, k = o.joie ? Math.abs(Math.sin(t * 5)) : c > 0 && c < 1 && !o.vite ? Math.sin(c * PI) * (.8 + .2 * Math.cos(c * PI * 6)) : 0; return o.ko || o.ecrase > .05 || o.recul > .15 ? 0 : Math.round(k * (o.monte < 0 ? 5 : 7)); }
  // Les pattes de Crapule : 0 tendues en l'air, 3 au repos, 7 écrasées.
  function pattes(o) {
    var t = o.t + (o.d || 0) * 1.7, c = t % 4.4 / .5, v = o.vy || 0, r = o.recul || 0; if (o.ko) return 6; if (o.ecrase > .05) return 7; if (r > .15) return 3 + Math.round(4 * r); if (o.vite) return v < -4 ? 0 : v < 3 ? 1 : 2; if (o.joie) { c = Math.abs(Math.sin(t * 5)); return c > .5 ? 0 : c > .25 ? 2 : 5; } if (c < 1) return c < .15 || c > .88 ? 6 : c < .7 ? 0 : 1; return Math.sin(t * 3.2) < -.5 ? 4 : 3;
  }
  // En petit, on part d'une feuille deux fois plus petite : réduire quatre fois d'un coup rendrait le tank flou et scintillant.
  function feuille(n, petit) {
    var im = IMAGES[n], c; if (!petit) { im.k = 1; return im; } if (im.demi) return im.demi;
    c = document.createElement("canvas"); c.width = im.naturalWidth >> 1; c.height = im.naturalHeight >> 1; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); c.k = .5; return im.demi = c;
  }
  // Le tank entier dans une image, pour le casser en morceaux.
  function entier(type) {
    var T = neuf(type), im = IMAGES[type + "-corps"], c, y; if (!T) return bonne(im) ? { im: im, T: TANKS[type], l: im.naturalWidth, h: im.naturalHeight } : null; im = IMAGES[type + "-3d2"];
    if (!im.entier) { c = document.createElement("canvas"); c.width = T.cel[0]; c.height = T.sol; y = c.getContext("2d"); y.translate(T.corps[1], T.sol); y.scale(T.cel[0] / T.corps[0], T.cel[0] / T.corps[0]); corpsDuTank(y, type, { t: .33 }); im.entier = c; } return { im: im.entier, T: T, l: T.cel[0], h: T.sol };
  }
  function halo(x, a, b, r, c, k) { var g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha *= k; x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); }
  function bille(x, a, b, r, c) { var g = x.createRadialGradient(a - r * .35, b - r * .4, r * .1, a, b, r); g.addColorStop(0, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[2]); if (N) rond(x, a, b, r, c[1]); else { rond(x, a, b, r); x.fillStyle = g; x.fill(); } }
  // Le pilote dans la vitre : sa photo s'il en a une, sinon deux yeux qui suivent la visée.
  function pilote(x, a, b, l, h, coul, o, rond_) {
    var g = x.createLinearGradient(a, b, a, b + h), m = Math.min(l, h), f = (o.t + (o.d || 0)) % 3.7 < .13 ? .12 : 1, i, e, y = b + h * .5, r = m * .19; g.addColorStop(0, teinte(coul, .28)); g.addColorStop(1, teinte(coul, -.45)); x.save(); boite(x, a, b, l, h, m * (rond_ ? .5 : .16)); x.clip(); x.fillStyle = g; x.fillRect(a, b, l, h);
    if (bonne(o.photo) && !o.ko) { e = Math.max(l / o.photo.naturalWidth, h / o.photo.naturalHeight); x.drawImage(o.photo, a + l / 2 - o.photo.naturalWidth * e / 2, b + h / 2 - o.photo.naturalHeight * e / 2, o.photo.naturalWidth * e, o.photo.naturalHeight * e); }
    else for (i = -1; i < 2; i += 2) { e = a + l / 2 + i * m * .27; if (o.ko || o.aie) { trait(x, o.ko ? [e - r * .7, y - r * .7, e + r * .7, y + r * .7] : [e + i * r * .7, y - r * .7, e - i * r * .6, y, e + i * r * .7, y + r * .7], "#fff", r * .5); if (o.ko) trait(x, [e + r * .7, y - r * .7, e - r * .7, y + r * .7], "#fff", r * .5); continue; } x.save(); x.translate(e, y); x.scale(1, f); rond(x, 0, 0, r, "#fff"); rond(x, (o.rx || 0) * r * .4, (o.ry || 0) * r * .4, r * .55, "#17132e"); x.restore(); if (o.fache) poly(x, [e - r * 1.2, y - r * (i > 0 ? .3 : 1.1), e + r * 1.2, y - r * (i > 0 ? 1.1 : .3), e + r * 1.2, y - r * 1.6, e - r * 1.2, y - r * 1.6], teinte(coul, -.3)); }
    x.globalAlpha = .26; poly(x, [a, b, a + l * .5, b, a + l * .22, b + h, a, b + h], "#fff"); x.globalAlpha = .16; poly(x, [a + l * .6, b, a + l * .74, b, a + l * .46, b + h, a + l * .32, b + h], "#fff"); x.restore();
  }
  // Décalage le long du tube, en unités du monde. Le pivot reste dans le châssis.
  var AVANCE = { fournaise: 15, givral: 14, neant: 12, crapule: 14, bourrin: 16 };
  function canon(x, type, a, o) {
    var modele = neuf(type), T = modele || TANKS[type], i = IMAGES[type + (modele ? "-3d2-canon" : "-canon")], r = o.recul || 0, k, j, p = [], q = []; x.save(); x.translate(0, T.axe - (o.monte || 0)); x.rotate(a); if (Math.cos(a) < 0) x.scale(1, -1);
    if (modele) {
      x.translate(AVANCE[type], 0);
      if (type === "fournaise") x.scale(.94, .94);
    }
    x.translate(-13 * r, 0);
    if (r > .4) { halo(x, T.canon[0] + 16, 0, 62, T.feu[1], .9); for (j = 0; j < 16; j++) { k = j * PI / 8; p.push(T.canon[0] + 14 + Math.cos(k) * (j % 2 ? 13 : 34 + j % 3 * 5) * (Math.cos(k) > 0 ? 1.25 : .5), Math.sin(k) * (j % 2 ? 10 : 24)); q.push(T.canon[0] + 13 + Math.cos(k) * (j % 2 ? 8 : 19) * (Math.cos(k) > 0 ? 1.2 : .5), Math.sin(k) * (j % 2 ? 6 : 13)); } poly(x, p, T.feu[2]); poly(x, q, T.feu[1]); rond(x, T.canon[0] + 13, 0, 8, T.feu[0]); }
    if (bonne(i)) { k = T.canon[0] / (i.naturalWidth - T.canon[1]); x.drawImage(modele ? feuille(type + "-3d2-canon", x === PETIT) : i, -T.canon[1] * k, -T.canon[2] * k, i.naturalWidth * k, i.naturalHeight * k); } if (type === "givral" && modele) halo(x, 44, 0, 24, T.lueur, .22 + .2 * Math.sin((o.t || 0) * 2.4)); x.restore();
  }
  // À chacun ses mouvements. Rend [dx, dy, rotation, largeur, hauteur] autour du sol, selon ce que fait le tank :
  //   au repos, en l'air (o.vite), en tirant (o.recul de 1 à 0), touché (o.aie), content (o.joie).
  function pose(type, o) {
    var t = o.t + (o.d || 0) * 1.7, r = o.recul || 0, v = o.vy || 0, h = o.vx || 0, air = o.vite ? 1 : 0, calme = air || o.ko ? 0 : 1, p = [0, 0, 0, 1, 1], g = o.rx < 0 ? -1 : 1, c, k, j = o.joie ? 1 : 0;
    if (o.ko) return [0, 0, .12, 1.03, .94];
    if (type === "fournaise") { // un soufflet de forge : il se gonfle d'un coup, puis se vide lentement
      c = t % 1.5 / 1.5; k = c < .22 ? c / .22 : 1 - (c - .22) / .78; p[4] += (calme * .045 + j * .05) * k; p[3] -= calme * .02 * k; p[0] = calme * Math.sin(t * 41) * .35 - g * 7 * r; p[1] = -j * Math.abs(Math.sin(t * 6)) * 9; p[4] += air * Math.min(.12, Math.abs(v) * .008); if (o.aie) p[0] += Math.sin(t * 90) * 3;
    } else if (type === "givral") { // lourd : il se balance, et s'ébroue de temps en temps
      c = t % 5.2; k = calme && c < .7 ? Math.sin(c / .7 * PI) : 0; p[2] = calme * Math.sin(t * 1.5) * .025 + Math.sin(t * 38) * .06 * k; p[0] = Math.sin(t * 38) * 2.4 * k - g * 5 * r; p[4] += calme * Math.sin(t * 1.5) * .014; if (o.saut) { p[2] = g * .1; p[4] = .95; p[3] = 1.04; } if (o.aie) p[2] -= g * .09; p[2] += j * Math.sin(t * 7) * .12;
    } else if (type === "neant") { // il flotte, et se dédouble quand il est touché
      p[1] = -8 - Math.sin(t * 2) * 5 - j * 16; p[2] = Math.sin(t * 1.3) * .05 + h * .012 - g * .2 * r ; p[0] = -g * 9 * r; if (j) { c = t * 5 % (2 * PI); p[2] += c; p[0] -= 26 * Math.sin(c); p[1] -= 26 * (1 - Math.cos(c)); /* content : il tourne sur lui-même, autour de son centre */ } if (o.aie) p[0] += Math.sin(t * 60) * 5;
    } else if (type === "crapule") { // il respire comme un crapaud, saute sur place, et tremble comme de la gelée
      c = t % 4.4; k = calme && c < .5 ? c / .5 : -1; p[4] = 1 + calme * Math.sin(t * 3.2) * .05; if (k >= 0) { p[1] = -Math.sin(k * PI) * 15; p[4] += k < .15 || k > .88 ? -.14 : .09; } p[4] += air * Math.min(.3, Math.abs(v) * .018) - r * .2 * Math.cos(r * 14); if (o.aie) p[4] += Math.sin(t * 34) * .13; if (j) { p[1] = -Math.abs(Math.sin(t * 5)) * 22; p[4] += .1 * Math.cos(t * 10); } p[3] = 2 - p[4];
    } else { // bourrin : le moteur vibre, il gratte le sol, se cabre en tirant et baisse la corne pour charger
      c = t % 4; k = calme && c > 2.9 ? Math.sin((c - 2.9) / 1.1 * PI * 3) : 0; p[0] = calme * Math.sin(t * 47) * .7 + k * 5; p[1] = calme * Math.cos(t * 53) * .5; p[2] = g * (Math.abs(k) * .05 - .3 * r + (o.charge ? .22 : 0)) + (o.aie ? -g * .12 : 0) - j * g * Math.abs(Math.sin(t * 5)) * .3; if (o.fache) p[0] += Math.sin(t * 70) * 1.2;
    }
    return p;
  }
  // Ce qui vit autour du tank : derrière lui (avant = false) ou devant lui.
  function autour(x, type, g, o, avant) {
    var t = o.t + (o.d || 0), i, v, k, a, b, r = o.recul || 0, air = o.vite; if (o.ko) return;
    if (type === "fournaise") {
      if (!avant) { if (o.saut) for (i = -1; i < 2; i += 2) { k = 34 + Math.sin(t * 60 + i) * 8; halo(x, i * 22, 40, 42, "#ff7a2a", .8); poly(x, [i * 22 - 11, 26, i * 22, 30 + k, i * 22 + 11, 26], "#ff6a1f"); poly(x, [i * 22 - 6, 26, i * 22, 26 + k * .6, i * 22 + 6, 26], "#fff0a0"); } return; }
      k = o.joie ? 7 : r > .1 ? 6 : 4; for (i = 0; i < k; i++) { v = (t * (.55 + r * .8) + i / k) % 1; x.globalAlpha = (1 - v) * .5; rond(x, g * ((neuf(type) ? -26 : -21) - v * 7), -36 - v * (26 + r * 20), 2.5 + v * 7, "#4a4452"); } x.globalAlpha = 1; for (i = 0; i < 5; i++) { v = (t * .7 + i * .23) % 1; x.globalAlpha = 1 - v; rond(x, Math.sin(i * 9 + t * 2) * 34, 10 - v * 62, 2.4 * (1 - v) + .8, i % 2 ? "#ffd56a" : "#ff7a2a"); } x.globalAlpha = 1;
    } else if (type === "givral") {
      if (!avant) { halo(x, 0, 30, 60, "#8fe3ff", .22); return; }
      for (i = 0; i < 6; i++) { v = (t * .32 + i / 6) % 1; a = Math.sin(i * 7.3) * 46 + Math.sin(t * 1.4 + i) * 6; b = -48 + v * 80; x.globalAlpha = Math.sin(v * PI) * .95; x.save(); x.translate(a, b); x.rotate(t + i); for (k = 0; k < 3; k++) { x.rotate(PI / 3); trait(x, [-3.6, 0, 3.6, 0], "#fff", 1.4); } x.restore(); } for (i = 0; i < 3; i++) { v = t % 2.6 / 1.1 - i * .12; if (v > 0 && v < 1) { x.globalAlpha = (1 - v) * .55; rond(x, g * (26 + v * 30), -2 + i * 2 - v * 6, 4 + v * 9, "#dff6ff"); } } x.globalAlpha = 1; if (o.saut) { x.globalAlpha = .8; for (i = 0; i < 4; i++) poly(x, [-g * (30 + i * 13), 30, -g * (36 + i * 13), 18 + i * 3, -g * (42 + i * 13), 31], "#bdefff"); x.globalAlpha = 1; }
    } else if (type === "neant") {
      if (!avant) { halo(x, 0, 30, 54, "#8a3dff", .55); x.save(); x.scale(1, .28); x.lineWidth = 3; x.strokeStyle = "#b98aff"; for (i = 0; i < 2; i++) { v = (t * .8 + i / 2) % 1; x.globalAlpha = 1 - v; rond(x, 0, 118, 12 + v * 42); x.stroke(); } x.restore(); x.globalAlpha = 1; }
      // Des filaments et des étoiles filantes tournent autour du corps et du trou noir : une moitié derrière, une moitié devant.
      for (i = 0; i < 6; i++) { v = i > 3; a = t * (v ? 2.6 : 1.3 + (o.joie ? 2 : r * 4)) + i * (v ? PI : PI / 2); for (k = 9; k >= 0; k--) { b = a - k * (v ? .13 : .085); if (Math.sin(b) > 0 !== avant) continue; x.globalAlpha = (1 - k / 10) * .85; rond(x, (v ? -g * 25 : 0) + Math.cos(b) * (v ? 24 : 60), (v ? -27 : -6) + Math.sin(b) * (v ? 6 : 15) - g * Math.cos(b) * (v ? 5 : 8), (v ? 1.7 : 2.5) * (1 - k / 11), k ? i % 2 ? "#ff9d8a" : "#b98aff" : "#fff6ea"); } } x.globalAlpha = 1;
      if (o.saut && !avant) for (i = 1; i < 4; i++) { x.globalAlpha = .35 - i * .08; rond(x, -(o.vx || 0) * i * 3, -8 - (o.vy || 0) * i * 3, 34 - i * 4, "#8a3dff"); } x.globalAlpha = 1;
    } else if (type === "crapule") {
      if (!avant) return; for (i = 0; i < 9; i++) { v = (t * .2 + i / 9) % 1; a = -g * 22 + Math.sin(i * 5) * 26 + Math.sin(t * 1.3 + i * 2) * 7; b = -30 - v * 42; k = i % 3 ? "#b9f5d0" : "#d9a6ff"; x.globalAlpha = Math.sin(v * PI); halo(x, a, b, 7, k, .7); rond(x, a, b, 1.3 + i % 3 * .5, k); } x.globalAlpha = 1;
    } else {
      if (!avant) { if (o.charge) for (i = 0; i < 5; i++) { x.globalAlpha = .7 - i * .12; trait(x, [-g * (50 + i * 9), -24 + i * 12, -g * (92 + i * 7 + Math.sin(t * 40 + i) * 12), -24 + i * 12], "#ffc93c", 5); } x.globalAlpha = 1; return; }
      for (i = 0; i < 6; i++) { v = (t * .22 + i / 6) % 1; x.globalAlpha = Math.sin(v * PI) * .95; x.save(); x.translate(-g * (62 - v * 105) + Math.sin(i * 7) * 12, -58 + v * 78 + Math.sin(t * 2 + i) * 5); x.rotate(t * 1.5 + i * 2); x.scale(1, .45 + .3 * Math.sin(t * 3 + i)); poly(x, [-4, 0, -1, -2.6, 4, -1, 3, 0, 4, 1, -1, 2.6], i % 2 ? "#ffc4d6" : "#ff9dbb"); x.restore(); } // des pétales de cerisier
      k = o.fache || o.charge || o.joie; for (i = 0; i < 2; i++) { v = t * (k ? 2.4 : 1) % 1.6 - i * .14; if (v > 0 && v < 1) { x.globalAlpha = (1 - v) * .75; rond(x, g * ((neuf(type) ? 44 : 34) + v * 26), 4 + i * 3 - v * 7, 3 + v * 8, k ? "#ff9a7a" : "#f4efe6"); } } for (i = 0; i < 3; i++) { v = (t * 1.3 + i / 3) % 1; x.globalAlpha = (1 - v) * .5; rond(x, -g * ((neuf(type) ? 45 : 40) + v * 14), (neuf(type) ? -26 : -18) - v * 22, 3 + v * 6, "#3c3638"); } v = t % 4; if (!air && v > 2.9) for (i = 0; i < 4; i++) { k = (t * 3 + i / 4) % 1; x.globalAlpha = (1 - k) * .7; rond(x, -g * (24 + k * 34), 29 - k * 12, 3 + k * 6, "#c9a57a"); } if (o.fache) halo(x, 0, -4, 66, "#ff2a1a", .35 + .2 * Math.sin(t * 9)); x.globalAlpha = 1;
    }
  }
  // o : { angle, s, vx, vy, t, ko, aie, gel, poison, feu, bouclier, punch, recul, saut, charge, joie, photo, sanscanon }
  function robot(x, type, coul, a, b, taille, o) {
    o = o || {}; demander(type); var N3 = neuf(type), T = N3 || TANKS[type], k = taille / 60, i, v = o.vy || 0, h = o.vx || 0, ang, im = IMAGES[type + "-corps"], z, g, p, n; if (!T) return; o.t = o.t || 0; o.vite = Math.abs(v) + Math.abs(h) > 2.5;
    ang = o.angle; if (ang === undefined) ang = o.s < 0 ? PI + .35 : -.35; g = Math.cos(ang) < 0 ? -1 : 1; o.rx = Math.cos(ang); o.ry = Math.sin(ang); if (o.gel) { o = copie(o); o.t = 2; } p = pose(type, o); if (N3 && N3.plie) o.monte = N3.plie[pattes(o)];
    x.save(); x.translate(a, b); x.scale(k, k); if (o.tourne) x.rotate(o.tourne); if (o.ecrase) { z = type === "crapule" ? 1.8 : type === "neant" ? .4 : 1; x.translate(0, 30); x.scale(1 + o.ecrase * z, 1 - o.ecrase * z); x.translate(0, -30); }
    if (!o.sanscanon) autour(x, type, g, o, false);
    for (n = type === "neant" && o.aie ? 2 : 0; n >= 0; n--) { // Néant touché : deux doubles violets décalés
      x.save(); if (n) { x.globalAlpha = .35; x.translate((n - 1.5) * 34, 0); } x.translate(p[0], 31 + p[1]); x.rotate(p[2]); x.scale(p[3], p[4]); x.translate(0, -31); if (!o.sanscanon) canon(x, type, ang - p[2], o); x.translate(0, 31);
      if (N3 || bonne(im)) {
        z = T.corps[0] / (N3 ? T.cel[0] : im.naturalWidth); x.save(); x.scale(g, 1); corpsDuTank(x, type, o); x.restore();
        pilote(x, (g > 0 ? T.vitre[0] - T.corps[1] : T.corps[1] - T.vitre[0] - T.vitre[2]) * z, (T.vitre[1] - (N3 ? T.sol : im.naturalHeight)) * z - (o.monte || 0), T.vitre[2] * z, T.vitre[3] * z, coul, o, T.rond); halo(x, 0, -26, 46, T.lueur, .12 + .1 * Math.sin(o.t * 3 + (o.d || 0)) + (o.recul || 0) * .4);
      } x.restore();
    }
    if (!o.sanscanon) autour(x, type, g, o, true);
    if (o.feu) { halo(x, 0, 10, 60, "#ff6a1f", .6); for (i = 0; i < 6; i++) { v = 15 + Math.sin(o.t * 17 + i * 2) * 8; z = -34 + i * 13.5; poly(x, [z - 7, 31, z - 4, 31 - v * .6, z, 31 - v * 1.7, z + 5, 31 - v * .5, z + 7, 31], "#ff6a1f"); poly(x, [z - 4, 31, z, 31 - v, z + 4, 31], "#ffe08a"); } }
    if (o.gel) { x.globalAlpha = .5; poly(x, [-44, 30, -48, 4, -34, -30, -8, -46, 24, -42, 44, -18, 48, 12, 40, 31], "#a9e8ff"); x.globalAlpha = .85; poly(x, [-26, -24, -8, -38, -4, -34, -22, -16], "#fff"); poly(x, [14, 10, 28, -8, 31, -4, 20, 14], "#fff"); x.globalAlpha = 1; }
    if (o.poison) for (i = 0; i < 4; i++) { v = (o.t * .8 + i / 4) % 1; x.globalAlpha = 1 - v; bille(x, -24 + i * 16, -14 - v * 40, 6 - v * 2, ["#f2ffc0", "#b6f23c", "#5c9a1a"]); } x.globalAlpha = 1;
    if (o.bouclier) { halo(x, 0, -6, 70, "#6fd0ff", .6); rond(x, 0, -6, 56); x.strokeStyle = "#dff4ff"; x.lineWidth = 4; x.stroke(); }
    if (o.punch) { x.globalAlpha = .75 + Math.sin(o.t * 8) * .25; cerne(2.5, function () { poly(x, [-4, -76, 9, -76, 3, -66, 12, -66, -6, -48, -1, -61, -9, -61], "#ffcf5a"); }); x.globalAlpha = 1; } x.restore();
  }
  function copie(o) { var r = {}, k; for (k in o) r[k] = o[k]; return r; }
  // La fin de chaque tank, v de 0 à 1 : il fond en geyser, se brise en glaçons, s'aspire lui-même, gonfle et éclate, ou part en morceaux.
  function mort(x, m, taille) {
    var en = entier(m.type), im, ca, T, v = m.v, z, i, j, k, l, h, a, al = bruit(Math.round(m.x) + 7), g = m.g; if (!en) return; T = en.T; im = en.im; l = en.l; h = en.h; z = T.corps[0] / l; ca = IMAGES[m.type + (neuf(m.type) ? "-3d2-canon" : "-canon")]; x.save(); x.translate(m.x, m.y); x.scale(taille / 60, taille / 60);
    if (m.type === "fournaise") { k = v < .35 ? 1 : Math.max(0, 1 - (v - .35) / .5); x.save(); x.translate(Math.sin(v * 160) * 3, 31); x.scale(g * (1 + (1 - k) * .5), Math.max(.02, k)); corpsDuTank(x, m.type, { t: .33 }); x.restore(); halo(x, 0, 0, 150, "#ff6a1f", 1 - v); k = Math.sin(Math.min(1, v * 1.15) * PI); poly(x, [-24 * k, 31, -12 * k, 31 - 190 * k, 0, 31 - 260 * k, 13 * k, 31 - 180 * k, 25 * k, 31], "#ff6a1f"); poly(x, [-13 * k, 31, -5 * k, 31 - 130 * k, 0, 31 - 200 * k, 6 * k, 31 - 125 * k, 14 * k, 31], "#ffe08a"); for (i = 0; i < 14; i++) { a = (al() - .5) * 260 * v; bille(x, a, -90 - al() * 160 * v + 480 * v * v, 9 * (1 - v * .6), ["#fff3a8", "#ff9a2a", "#c22a10"]); } }
    else if (m.type === "givral") { if (v < .22) { x.translate(Math.sin(v * 200) * 2, 31); x.scale(g, 1); x.drawImage(im, -T.corps[1] * z, -h * z, l * z, h * z); x.globalAlpha = v * 3.4; poly(x, [-50, 0, -54, -40, -30, -76, 24, -80, 50, -46, 50, 0], "#dff8ff"); } else { k = (v - .22) / .78; for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { x.save(); a = (i - 1.5) * 1.3 + (al() - .5); x.globalAlpha = Math.min(1, (1 - k) * 2); x.translate(((i + .5) / 4 * l - T.corps[1]) * z + a * 95 * k, 31 - (1 - (j + .5) / 3) * h * z - (60 + al() * 130) * k + 330 * k * k); x.rotate((al() - .5) * 9 * k); x.drawImage(im, i * l / 4, j * h / 3, l / 4, h / 3, -l * z / 8, -h * z / 6, l * z / 4, h * z / 3); x.globalAlpha *= .5; poly(x, [-13, -11, 7, -15, 15, 4, 2, 14, -13, 9], "#c9f4ff"); x.restore(); } } }
    else if (m.type === "neant") { k = Math.max(0, 1 - v * 1.35); halo(x, 0, 0, 40 + 110 * Math.sin(v * PI), "#a45bff", .9); x.save(); x.rotate(v * v * 16 * g); for (i = 0; i < 7; i++) { x.rotate(PI * 2 / 7); x.globalAlpha = .6 * (1 - v); poly(x, [14, -4, 150 * (1 - v) + 20, 26, 120 * (1 - v) + 16, 44, 12, 8], i % 2 ? "#8f5bff" : "#5a35b8"); } x.globalAlpha = 1; x.scale(k * g, k * (1 + v)); if (k > .02) x.drawImage(im, -T.corps[1] * z, 31 - h * z, l * z, h * z); x.restore(); rond(x, 0, 0, 26 * Math.sin(v * PI), "#0c0620"); if (v > .78) { x.globalAlpha = 1 - v; rond(x, 0, 0, (v - .78) * 700); x.strokeStyle = "#d9a6ff"; x.lineWidth = 10; x.stroke(); } }
    else if (m.type === "crapule") { if (v < .5) { k = v / .5; x.translate(0, 31); x.scale(g * (1 + k * .75 + Math.sin(v * 70) * .06), 1 + k * .55 - Math.sin(v * 70) * .06); x.drawImage(im, -T.corps[1] * z, -h * z, l * z, h * z); halo(x, 0, -36, 70, "#b6f23c", k); } else { k = (v - .5) / .5; for (i = 0; i < 22; i++) { a = al() * 2 * PI; j = (60 + al() * 150) * Math.sqrt(k); x.globalAlpha = Math.min(1, (1 - k) * 2.4); bille(x, Math.cos(a) * j, Math.sin(a) * j * .9 + 170 * k * k, (6 + al() * 15) * (1 - k * .5), ["#fbffd6", "#a8e02a", "#4a8a12"]); } } }
    else { k = v; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { x.save(); x.globalAlpha = Math.min(1, (1 - k) * 2.6); x.translate((i ? 1 : -1) * (20 + 130 * k), 6 - (1 - j) * 34 - (150 + j * 60) * k + 430 * k * k); x.rotate((i ? 1 : -1) * k * (5 + j * 4)); x.drawImage(im, i * l / 2, j * h / 2, l / 2, h / 2, -l * z / 4, -h * z / 4, l * z / 2, h * z / 2); x.restore(); } if (bonne(ca)) { x.save(); x.globalAlpha = Math.min(1, (1 - k) * 2.6); x.translate(g * 20 * k, -20 - 330 * k + 430 * k * k); x.rotate(k * 14); j = T.canon[0] / ca.naturalWidth; x.drawImage(ca, -40, -ca.naturalHeight * j / 2, 80, ca.naturalHeight * j); x.restore(); } halo(x, 0, 0, 120, "#ffb12e", Math.max(0, 1 - k * 2)); for (i = 0; i < 7; i++) { a = i * .9; x.globalAlpha = (1 - k) * .6; rond(x, Math.cos(a) * 80 * k, -Math.sin(a) * 60 * k - 40 * k, 12 + 26 * k, "#4a4048"); } }
    x.restore();
  }

  /* ---------- Les tirs, les bonus et les dessins des boutons ---------- */
  function flamme(x, l, t) { l += Math.sin(t * 50) * 4; halo(x, -14, 0, l * 1.3, "#ff8a2a", .7); poly(x, [-9, -7, -14 - l * .4, -8, -10 - l, 0, -14 - l * .4, 8, -9, 7], "#ff6a1f"); poly(x, [-9, -4, -8 - l * .62, 0, -9, 4], "#ffe08a"); }
  function tir(x, nom, a, b, ang, t, k) { cerne(2.2, function () { tir_(x, nom, a, b, ang, t, k); }); }
  function obus(x, c, c2) { var g; poly(x, [-13, -12, -4, -7, -4, 7, -13, 12], c2); if (N) boite(x, -11, -8, 23, 16, 5, c); else { g = x.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, teinte(c, .5)); g.addColorStop(.35, c); g.addColorStop(1, teinte(c, -.5)); boite(x, -11, -8, 23, 16, 5); x.fillStyle = g; x.fill(); } x.beginPath(); x.moveTo(9, -8); x.quadraticCurveTo(23, 0, 9, 8); x.closePath(); plein(x, c2); if (!N) { x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(-7, -5.5, 14, 2.4); x.fillStyle = "#ffc93c"; x.fillRect(4, -8, 3, 16); } }
  function tir_(x, nom, a, b, ang, t, k) {
    var i, r; x.save(); x.translate(a, b); x.scale(k || 1, k || 1);
    if (nom === "missile" || nom === "rafale" || nom === "tetu" || nom === "bombe") { x.rotate(ang); if (nom === "rafale") x.scale(.75, .75); if (nom === "bombe") x.scale(1.3, 1.3); else if (!N) flamme(x, 24, t); obus(x, nom === "bombe" ? "#5d6a4a" : nom === "tetu" ? "#e0a020" : "#8d93a8", nom === "bombe" ? "#e0a020" : "#d8392f"); }
    else if (nom === "braises" || nom === "meteore") { r = nom === "meteore" ? 18 : 12; if (!N) halo(x, 0, 0, r * 2.6, "#ff6a1f", .9); x.rotate(t * 5); bille(x, 0, 0, r, ["#fff3a8", "#ff9a2a", "#c22a10"]); if (!N) { for (i = 0; i < 5; i++) { x.rotate(PI * .4); poly(x, [r * .35, -r * .34, r * .9, -r * .3, r * .95, r * .22, r * .5, r * .34], "#3a1c1e"); } rond(x, 0, 0, r * .28, "#ffe08a"); } }
    else if (nom === "lave") { r = 13; if (!N) { halo(x, 0, 0, 34, "#ff6a1f", .9); x.save(); x.rotate(ang); poly(x, [0, -11, -34 - Math.sin(t * 40) * 6, 0, 0, 11], "#ff6a1f"); poly(x, [0, -6, -20, 0, 0, 6], "#ffe08a"); x.restore(); } x.rotate(t * 7); bille(x, 0, 0, r, ["#ffe08a", "#ff6a1f", "#8a1a08"]); if (!N) { poly(x, [-11, -4, -3, -11, 3, -5, -2, 1], "#3a1c1e"); poly(x, [2, 2, 10, -2, 9, 8, 3, 10], "#3a1c1e"); } }
    else if (nom === "pic") { if (!N) halo(x, 0, 0, 28, "#6fd0ff", .7); x.rotate(ang); poly(x, [28, 0, 2, -9, -16, -6, -9, 0, -16, 6, 2, 9], "#8fdcfa"); if (!N) { poly(x, [28, 0, 2, -9, -16, -6, -9, 0], "#eafcff"); poly(x, [20, 1, 2, 5, -9, 1], "#4aa9e0"); } }
    else if (nom === "rayon") { x.rotate(ang); if (!N) halo(x, 0, 0, 36, "#a45bff", 1); poly(x, [22, 0, 4, -8, -52, 0, 4, 8], "#a45bff"); if (!N) { poly(x, [18, 0, 4, -4, -34, 0, 4, 4], "#fff"); x.strokeStyle = "#d9a6ff"; x.lineWidth = 2.5; for (i = 0; i < 3; i++) { x.beginPath(); x.ellipse ? x.ellipse(-8 - i * 14, 0, 4, 13 - i * 3 + Math.sin(t * 30 + i) * 2, 0, 0, 2 * PI) : x.arc(-8 - i * 14, 0, 8, 0, 2 * PI); x.stroke(); } } }
    else if (nom === "glaire") { r = Math.sin(t * 22) * .16; x.scale(1 + r, 1 - r); if (!N) halo(x, 0, 0, 28, "#a8f02a", .5); bille(x, 0, 0, 14, ["#fbffd6", "#8fd41f", "#3f7a10"]); if (!N) { rond(x, -4, -5, 3.4, "rgba(255,255,255,.75)"); rond(x, 4, 4, 2.6, "#d8ff6a"); rond(x, -3, 7, 1.8, "#d8ff6a"); } }
    else if (nom === "fonte") { x.rotate(t * 6); bille(x, 0, 0, 15, ["#e9e6f2", "#6a6780", "#1f1c30"]); if (!N) { x.strokeStyle = "#ffc93c"; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 11, .4, 2.7); x.stroke(); for (i = 0; i < 3; i++) rond(x, Math.cos(i * 2.1) * 10, Math.sin(i * 2.1) * 10, 2, "#1f1c30"); } }
    else if (nom === "bloc") { if (!N) halo(x, 0, 0, 30, "#6fd0ff", .7); x.rotate(t * 5); poly(x, [-13, -7, -4, -15, 9, -12, 15, 0, 9, 13, -6, 14, -15, 5], "#7fd4f7"); if (!N) { poly(x, [-13, -7, -4, -15, 9, -12, 1, -3], "#e4faff"); poly(x, [15, 0, 9, 13, -6, 14, 1, -3], "#3f9fdc"); poly(x, [-13, -7, 1, -3, -6, 14, -15, 5], "#a9e8ff"); } }
    else if (nom === "trou" || nom === "faille") { i = nom === "faille" ? ["#fff", "#5ff0e0", "#1a8a9a"] : ["#fff", "#b06bff", "#4a1a9a"]; if (!N) halo(x, 0, 0, 34, i[1], .9); bille(x, 0, 0, 15 + Math.sin(t * 12), i); if (!N) { rond(x, 0, 0, 9, "#0c0620"); x.rotate(t * 9); x.lineWidth = 3; x.lineCap = "round"; x.strokeStyle = i[1]; for (r = 0; r < 3; r++) { x.rotate(PI * 2 / 3); x.beginPath(); x.arc(0, 0, 19, 0, 1.2); x.stroke(); } } }
    else if (nom === "jet") { x.rotate(ang); poly(x, [-44, 0, 4, -9, 12, 0, 4, 9], "#9fe8ff"); bille(x, 4, 0, 9, ["#fff", "#c9f4ff", "#4ab8f0"]); }
    else if (nom === "venin") { if (!N) halo(x, 0, 0, 30, "#a8f02a", .6); for (i = 3; i > 0; i--) bille(x, -Math.cos(ang) * i * 8, -Math.sin(ang) * i * 8 + Math.sin(t * 14 + i) * 2, 10 - i * 2, ["#f2ffc0", "#a8e02a", "#4a8a12"]); bille(x, 0, 0, 13, ["#fbffd6", "#a8e02a", "#4a8a12"]); if (!N) { rond(x, 4, 3, 2.4, "#eaffa0"); rond(x, -5, 5, 1.8, "#eaffa0"); } }
    else if (nom === "chaussettes") bille(x, 0, 0, 10, ["#fff", "#ffc93c", "#b06a10"]);
    else if (nom === "rugit") { if (N) { x.restore(); return; } x.rotate(ang); halo(x, -8, 0, 34, "#ffb12e", .6); x.lineCap = "round"; for (i = 0; i < 3; i++) { x.globalAlpha = 1 - i * .28; x.beginPath(); x.arc(-10 - i * 12, 0, 23 - i * 3, -1, 1); x.strokeStyle = SOMBRE; x.lineWidth = 11; x.stroke(); x.strokeStyle = i % 2 ? "#ff5a3c" : "#ffc93c"; x.lineWidth = 6; x.stroke(); } x.globalAlpha = 1; }
    else if (nom === "popcorn" || nom === "eclat") bille(x, 0, 0, nom === "eclat" ? 7 : 12, ["#fff", "#7fd4ff", "#2a5ad0"]);
    else if (nom === "mine") { bille(x, 0, 0, 13, ["#c9c6da", "#5d5a78", "#25223f"]); rond(x, 0, -3, 4, "#ff4d5e"); }
    x.restore();
  }
  function icone(x, nom, a, b, t) {
    var k = t / 34, i; x.save(); x.translate(a, b); x.scale(k, k); x.lineCap = x.lineJoin = "round";
    if (nom === "reacteur") { halo(x, 0, 10, 24, "#ff7a2a", .9); cerne(2, function () { poly(x, [0, -16, 13, -3, 6, -3, 6, 3, -6, 3, -6, -3, -13, -3], "#fff"); poly(x, [-9, 5, -5, 17, -1, 5], "#ff7a2a"); poly(x, [1, 5, 5, 17, 9, 5], "#ffc93c"); }); }
    else if (nom === "patin") { halo(x, 0, 0, 24, "#6fd0ff", .8); cerne(2, function () { poly(x, [-14, -8, 2, -8, 2, -15, 16, -3, 2, 8, 2, 2, -14, 2], "#fff"); trait(x, [-14, 12, 12, 12], "#8fe3ff", 4); }); }
    else if (nom === "levite") { halo(x, 0, 0, 24, "#a45bff", .9); cerne(2, function () { poly(x, [0, -16, 12, -4, 5, -4, 5, 2, -5, 2, -5, -4, -12, -4], "#fff"); trait(x, [-11, 8, 11, 8], "#d9a6ff", 3); trait(x, [-7, 14, 7, 14], "#a45bff", 3); }); }
    else if (nom === "bond") cerne(2, function () { trait(x, [-15, 10, -8, -6, -2, 10], "#cdf64a", 4); trait(x, [-2, 10, 6, -10, 12, -4], "#cdf64a", 4); poly(x, [6, -14, 17, -10, 11, 0], "#cdf64a"); trait(x, [-15, 15, 12, 15], "#fff", 3); });
    else if (nom === "ruade") { halo(x, 0, 6, 24, "#ff5a3c", .7); cerne(2, function () { poly(x, [0, 8, 13, -5, 6, -5, 6, -15, -6, -15, -6, -5, -13, -5], "#fff"); trait(x, [-14, 13, -8, 10], "#ffc93c", 3); trait(x, [14, 13, 8, 10], "#ffc93c", 3); trait(x, [-7, 15, 7, 15], "#ffc93c", 4); }); }
    else if (nom === "envol") { halo(x, 0, 8, 26, "#b6f23c", .8); cerne(2, function () { poly(x, [0, -16, 14, -2, 6, -2, 6, 4, -6, 4, -6, -2, -14, -2], "#cdf64a"); poly(x, [-16, 14, -11, 7, -7, 12, 0, 6, 7, 12, 11, 7, 16, 14], "#6fb31a"); }); }
    else if (nom === "egide") cerne(2, function () { poly(x, [0, -15, 12, -10, 12, 2, 0, 15, -12, 2, -12, -10], "#8fd3ff"); });
    else if (nom === "blizzard") { halo(x, 0, 0, 26, "#6fd0ff", .9); cerne(1.8, function () { for (i = 0; i < 6; i++) { x.save(); x.rotate(i * PI / 3); trait(x, [0, 0, 0, -14], "#fff", 3); trait(x, [-4, -12, 0, -8, 4, -12], "#a9ecff", 2.6); x.restore(); } }); }
    else if (nom === "belier") { halo(x, 4, 0, 26, "#ffc93c", .7); cerne(2, function () { trait(x, [-16, -7, -8, -7], "#ffc93c", 3); trait(x, [-17, 0, -8, 0], "#ffc93c", 3); trait(x, [-16, 7, -8, 7], "#ffc93c", 3); poly(x, [-5, 9, -4, -5, 3, -9, 16, -13, 11, 0, 4, 8], "#8d93a8"); }); poly(x, [-1, -4, 3, -7, 13, -11, 4, -3], "#d5d8e6"); }
    // Les pouvoirs permanents.
    else if (nom === "eruption") { halo(x, 0, 2, 26, "#ff6a1f", .9); cerne(2, function () { poly(x, [-16, 15, -6, -3, 6, -3, 16, 15], "#7a4a4a"); poly(x, [-7, -4, -11, -15, -3, -9, 0, -17, 3, -9, 11, -15, 7, -4], "#ff8a2a"); poly(x, [-5, -3, 5, -3, 3, 8, 0, 3, -3, 10], "#ffd56a"); }); }
    else if (nom === "fourrure") { halo(x, 0, 0, 25, "#6fd0ff", .7); cerne(2, function () { poly(x, [0, -16, 13, -11, 13, 2, 8, 6, 6, 14, 1, 9, -4, 16, -6, 8, -13, 9, -13, -11], "#a9ecff"); }); trait(x, [-6, -5, -6, 2], "#fff", 2.6); trait(x, [0, -7, 0, 3], "#fff", 2.6); trait(x, [6, -5, 6, 2], "#fff", 2.6); }
    else if (nom === "retour") { halo(x, 0, 0, 26, "#a45bff", .9); cerne(2, function () { x.beginPath(); x.arc(0, 1, 11, -2.4, 2.2); x.strokeStyle = N ? SOMBRE : "#d9a6ff"; x.lineWidth = 5 + N * 2; x.stroke(); poly(x, [-16, -3, -10, -16, -2, -5], "#fff"); }); rond(x, 0, 1, 4, "#a45bff"); }
    else if (nom === "pustules") { halo(x, 0, 0, 24, "#a8f02a", .6); cerne(2, function () { bille(x, -4, 4, 11, ["#fbffd6", "#a8e02a", "#4a8a12"]); bille(x, 9, -7, 6, ["#fbffd6", "#a8e02a", "#4a8a12"]); bille(x, -8, -11, 4, ["#fbffd6", "#a8e02a", "#4a8a12"]); }); }
    else if (nom === "rage") { halo(x, 0, 0, 26, "#ff2a1a", .8); cerne(2, function () { poly(x, [-15, -9, -3, -3, -4, 3, -13, 0], "#ff5a3c"); poly(x, [15, -9, 3, -3, 4, 3, 13, 0], "#ff5a3c"); trait(x, [-8, 13, -4, 9, 0, 13, 4, 9, 8, 13], "#fff", 3); }); }
    else if (nom === "rafale") { tir(x, nom, 5, -8, 0, 0, .7); tir(x, nom, 9, 0, 0, 0, .7); tir(x, nom, 5, 8, 0, 0, .7); }
    else if (nom === "braises") { tir(x, nom, -6, 4, 0, .1, .75); tir(x, nom, 7, -5, 0, .5, .75); } else tir(x, nom, nom === "rugit" || nom === "rayon" ? 10 : nom === "pic" ? -2 : nom === "lave" ? 4 : nom === "missile" || nom === "tetu" ? 5 : nom === "venin" ? 4 : 0, nom === "missile" ? -3 : nom === "venin" ? -3 : 0, -.6, 0, nom === "meteore" ? .82 : nom === "missile" ? .9 : .95); x.restore();
  }
  function bonus(x, s, a, b, t) {
    var k = t / 40, c = { soin: "#ff7d8c", recharge: "#7fdda5", punch: "#ffcf5a", armure: "#8fd3ff", poison: "#9be04f", glace: "#a9e8ff" }[s]; x.save(); x.translate(a, b); x.scale(k, k); rond(x, 0, 0, 20, SOMBRE); rond(x, 0, 0, 17, c); x.save(); rond(x, 0, 0, 17); x.clip(); poly(x, [4, -20, 20, -20, 20, 20, -4, 20], "rgba(27,24,56,.14)"); x.restore();
    if (s === "soin") { boite(x, -3.5, -10, 7, 20, 2, "#fff"); boite(x, -10, -3.5, 20, 7, 2, "#fff"); } else if (s === "recharge") { x.beginPath(); x.arc(0, 0, 8, .6, 5.4); x.strokeStyle = SOMBRE; x.lineWidth = 4; x.stroke(); poly(x, [3, -9, 12, -8, 8, 0], SOMBRE); } else if (s === "punch") poly(x, [1, -13, -8, 2, -1, 2, -3, 13, 8, -3, 1, -3], SOMBRE); else if (s === "armure") poly(x, [0, -11, 9, -7, 9, 2, 0, 12, -9, 2, -9, -7], SOMBRE);
    else { poly(x, [-3, -11, 3, -11, 3, -3, 9, 7, 6, 11, -6, 11, -9, 7, -3, -3], "#fff"); poly(x, [-5, 2, 5, 2, 8, 8, 6, 11, -6, 11, -8, 8], s === "poison" ? "#4f8f1f" : "#3f9fd8"); } x.restore();
  }

  /* ---------- La scène ---------- */
  // Chaque arme a son élément, qui donne la forme et les couleurs de ses explosions.
  var ELEMENT = { lave: "feu", braises: "feu", meteore: "feu", flamme: "feu", eruption: "feu", pic: "glace", bloc: "glace", blizzard: "glace", rayon: "vide", trou: "vide", faille: "vide", glaire: "acide", venin: "acide", envol: "acide", fonte: "choc", rugit: "choc", belier: "choc", ruade: "choc" };
  var COULEURS = { feu: ["#fff3a8", "#ffa52e", "#f0451a", "#5a1a1a"], glace: ["#ffffff", "#b5efff", "#4fb4f0", "#2a6fb8"], vide: ["#ffffff", "#c79bff", "#8a3dff", "#2a0f5c"], acide: ["#fbffd6", "#b6f23c", "#5c9a1a", "#2f5a0c"], choc: ["#ffffff", "#ffd56a", "#c98a4a", "#5a4438"], poudre: ["#fff3dc", "#ffcf5a", "#ff7a34", "#5b4a78"] };
  function souffle(x, b) {
    var k = 1 - Math.pow(1 - b.t, 3), r = b.r * k, i, a, q, p, c = b.c, f = 1 - b.t, al = bruit(Math.round(b.x + b.y) + 3); x.save(); x.translate(b.x, b.y); halo(x, 0, 0, b.r * 1.5, c[1], f * .8);
    if (b.e === "glace") { for (q = 0; q < 2; q++) { p = []; for (i = 0; i < 22; i++) { a = i * PI / 11; k = i % 2 ? .42 : .8 + al() * .4; p.push(Math.cos(a) * r * k * (q ? .62 : 1), Math.sin(a) * r * k * (q ? .62 : 1)); } x.globalAlpha = Math.min(1, f * 1.6); poly(x, p, q ? c[0] : c[1]); if (!q) { x.strokeStyle = c[2]; x.lineWidth = 4; x.stroke(); } } }
    else if (b.e === "vide") { k = b.t < .55 ? 1 - b.t / .55 : 0; x.globalAlpha = .85; for (i = 0; i < 3; i++) { rond(x, 0, 0, b.r * Math.max(0, k * (1 + i * .22) - i * .1)); x.strokeStyle = c[i]; x.lineWidth = 9 - i * 2; x.stroke(); } x.rotate(b.t * 8); for (i = 0; i < 8 && k; i++) { x.rotate(PI / 4); poly(x, [b.r * k * 1.15, 0, b.r * k * .5, 9, b.r * k * .5, -9], c[1]); } x.globalAlpha = 1; rond(x, 0, 0, b.r * .4 * Math.sin(b.t * PI), c[3]); if (b.t > .5) { x.globalAlpha = f * 2; rond(x, 0, 0, b.r * (b.t - .5) * 2.3); x.strokeStyle = c[1]; x.lineWidth = 16 * f; x.stroke(); } }
    else if (b.e === "acide") { for (i = 0; i < 13; i++) { a = i * PI * 2 / 13 + al() * .4; q = r * (.55 + al() * .5); x.globalAlpha = Math.min(1, f * 1.8); p = b.r * (.09 + al() * .1) * (1 - b.t * .5); poly(x, [Math.cos(a + .16) * r * .4, Math.sin(a + .16) * r * .4, Math.cos(a) * q, Math.sin(a) * q + 60 * b.t * b.t, Math.cos(a - .16) * r * .4, Math.sin(a - .16) * r * .4], c[1]); bille(x, Math.cos(a) * q, Math.sin(a) * q + 60 * b.t * b.t, p, [c[0], c[1], c[2]]); } if (b.t < .6) bille(x, 0, 0, r * .55 * (1 - b.t), [c[0], c[1], c[2]]); }
    else if (b.e === "choc") { for (i = 0; i < 12; i++) { a = i * PI / 6 + .2; q = b.r * (.35 + b.t * .9); x.globalAlpha = f; trait(x, [Math.cos(a) * q, Math.sin(a) * q, Math.cos(a) * (q + b.r * .35 * f), Math.sin(a) * (q + b.r * .35 * f)], c[i % 2 ? 0 : 1], 8 * f + 1); } for (i = 0; i < 9; i++) { a = i * .7; x.globalAlpha = f * .65; rond(x, Math.cos(a) * r * .75, Math.sin(a) * r * .55, b.r * (.14 + b.t * .12), c[2]); } x.globalAlpha = 1; if (b.t < .3) { p = []; for (i = 0; i < 16; i++) { a = i * PI / 8; q = b.r * (i % 2 ? .28 : .62) * (.5 + b.t * 2); p.push(Math.cos(a) * q, Math.sin(a) * q); } poly(x, p, c[0]); } }
    else { for (q = 0; q < 3; q++) for (i = 0; i < 9; i++) { a = i * PI * 2 / 9 + q * .3; k = r * (.62 - q * .2); p = b.r * (.34 - q * .07) * (b.t < .2 ? b.t * 5 : 1) * Math.max(0, 1 - Math.pow(b.t, 3 - q * .7)); x.globalAlpha = Math.min(1, f * 2); rond(x, Math.cos(a) * k, Math.sin(a) * k - b.r * .3 * b.t * b.t, p, c[2 - q]); } }
    x.globalAlpha = f; rond(x, 0, 0, b.r * (.4 + (1 - Math.pow(1 - b.t, 3)) * .75)); x.strokeStyle = c[0]; x.lineWidth = 12 * f; if (b.e !== "vide") x.stroke(); x.restore(); x.globalAlpha = 1;
  }
  function creer(toile) {
    var morts = [], x = toile.getContext("2d"), image = null, sols = null, vues = 0, dite = "", cle = "", P = [], textes = [], secousse = 0, corps = {}, t = 0, ondes = [], calme = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
    function preparer(E) {
      var c = E.sols.join(), y, i, T = TONS[E.carte], ech = 1, D; decor(E.carte); D = decorNeuf(E.carte);
      if (E.carte !== cle || vues !== arrivees) {
        cle = E.carte; vues = arrivees; dite = ""; if (D) { image = IMAGES[cle + "-fond"]; sols = decouper(cle); return; }
        image = document.createElement("canvas"); image.width = 2000 * ech; image.height = 1300 * ech; y = image.getContext("2d"); y.scale(ech, ech); y.translate(200, 300);
        if (ETAT === 0) ebauche(y, cle, false); else lointain(y, cle); sols = document.createElement("canvas");
      }
      if (D || c === dite) return; dite = c; sols.width = 1840; sols.height = 1130; y = sols.getContext("2d"); y.translate(120, 120); if (ETAT === 0) { ebauche(y, cle, true); return; }
      for (i = 0; i < E.sols.length; i++) if (!Cartes[cle].sols[i].casse) morceau(y, Cartes[cle].sols[i].p, T, cle, i * 17); decorer(y, cle, T);
    }
    function caisses(E) { var i, c; for (i = 0; i < E.sols.length; i++) { c = Cartes[cle].sols[i]; if (c.casse && E.sols[i] > 0) caisse(x, [c.p[0], c.p[1], c.p[4], c.p[5]], E.sols[i], c.casse); } }
    function eclat(a, b, n, v, c, o) { var i, g, k; o = o || {}; if (calme) n = Math.ceil(n / 3); for (i = 0; i < n && P.length < 420; i++) { g = Math.random() * 2 * PI; k = v * (.35 + Math.random() * .65); P.push({ x: a, y: b, vx: Math.cos(g) * k * (o.plat || 1), vy: Math.sin(g) * k - (o.haut || 0), r: (o.r || 7) * (.5 + Math.random()), c: c[i % c.length], g: o.g === undefined ? 700 : o.g, v: o.vie || .7, t: 0, a: Math.random() * 6, f: o.fumee, d: o.dur }); } }
    function dire(a, b, m, c, k) { textes.push({ x: a, y: b, m: m, c: c, t: 0, k: k || 1 }); if (textes.length > 14) textes.shift(); }
    function corpsDe(id) { return corps[id] || (corps[id] = { e: 0, aie: 0, tour: 0 }); }
    function reagir(e, coul) {
      var T = TONS[cle] || TONS.lac, c, b;
      if (e.t === "boum") { b = ELEMENT[e.arme] || "poudre"; if (e.effet === "glace") b = "glace"; if (e.effet === "poison") b = "acide"; c = COULEURS[b]; ondes.push({ x: e.x, y: e.y, r: e.ray, t: 0, c: c, e: b }); eclat(e.x, e.y, Math.round(e.ray / (b === "acide" ? 6 : 8)), 300 + e.ray, c, { r: e.ray / 14, g: b === "feu" ? 250 : b === "vide" ? 0 : 750, dur: b === "glace" || b === "choc", vie: b === "feu" ? .95 : .75 }); if (b === "feu" || b === "choc" || b === "poudre") eclat(e.x, e.y, 9, 90, [c[3], "#7a6796"], { r: e.ray / 6, g: -60, vie: 1.1, fumee: 1 }); secousse = Math.max(secousse, Math.min(20, e.ray / 9)); }
      else if (e.t === "aie") { corpsDe(e.id).aie = .6; dire(e.x, e.y - 50, "-" + e.deg, "#ff8a8a", 1 + Math.min(.6, e.deg / 60)); } else if (e.t === "choc") { corpsDe(e.id).e = Math.min(.34, e.f / 34); if (e.f > 6) eclat(e.x, e.y, 7, 110, [T.sol[3], T.sol[1]], { r: 5, haut: 60 }); if (e.f > 13) secousse = Math.max(secousse, 5); }
      else if (e.t === "ko") { b = corps[e.id] || {}; delete corps[e.id]; if (e.comment === "casse") { morts.push({ type: b.type, x: e.x, y: e.y, v: 0, g: Math.cos(b.ang || 0) < 0 ? -1 : 1 }); eclat(e.x, e.y, 26, 520, [coul && coul[e.id] || "#fff", "#8c89b8", "#ffcf5a", CREME], { r: 9, vie: 1.2, haut: 160, dur: 1 }); } else { eclat(e.x, Math.min(e.y, 890), 34, 520, e.comment === "vide" ? ["#fff", "#b9b6dc"] : T.eau, { r: 9, haut: 330, plat: .5, vie: 1.1 }); secousse = Math.max(secousse, 8); } }
      else if (e.t === "plouf") eclat(e.x, e.y, 12, 260, T.eau || ["#fff"], { r: 6, haut: 190, plat: .4 }); else if (e.t === "caisse") eclat(e.x, e.y, 16, 380, ["#c07a42", "#e0a05c", "#a86636"], { r: 10, haut: 120, vie: 1, dur: 1 });
      else if (e.t === "bonus") { eclat(e.x, e.y, 14, 240, ["#fff", "#ffcf5a", "#7fdda5"], { r: 5, haut: 60 }); dire(e.x, e.y - 46, Moteur.BONUS[e.quoi], "#fff3dc", .9); } else if (e.t === "porte") eclat(e.x, e.y, 14, 200, ["#7dffb0", "#d9ffe8"], { r: 5, g: 0 }); else if (e.t === "percute") { eclat(e.x, e.y, 14, 420, ["#fff", "#ffcf5a"], { r: 6 }); secousse = Math.max(secousse, 9); }
      else if (e.t === "rebond" || e.t === "pose") eclat(e.x, e.y, 4, 100, ["#fff3dc"], { r: 3 }); else if (e.t === "tir") { c = corpsDe(e.id); c.recul = 1; c.ang = c.vise = Math.atan2(e.vy, e.vx); eclat(e.x + Math.cos(c.ang) * 84, e.y - 10 + Math.sin(c.ang) * 84, 9, 170, COULEURS[ELEMENT[e.arme]] || COULEURS.poudre, { r: 7, g: 0, vie: .4 }); secousse = Math.max(secousse, 3); } else if (e.t === "feu") eclat(e.x, e.y, 14, 150, COULEURS.feu, { r: 6, g: -260, vie: .8 }); else if (e.t === "retour") { ondes.push({ x: e.x, y: e.y, r: 120, t: 0, c: COULEURS.vide, e: "vide" }, { x: e.x2, y: e.y2, r: 140, t: 0, c: COULEURS.vide, e: "vide" }); eclat(e.x2, e.y2, 24, 300, COULEURS.vide, { r: 7, g: 0 }); dire(e.x2, e.y2 - 70, "Retour du vide !", "#d9a6ff", 1.1); } else if (e.t === "poison") eclat(e.x, e.y, 9, 90, ["#9be04f", "#d6f58a"], { r: 5, g: -120, vie: .9 });
    }
    function etiquette(b, o, z) {
      var n = o.noms[b.id] || "", moi = b.id === o.moi, l = 84, a = b.x, y = b.y - 96, max = Moteur.ROBOTS[b.type].pv, k = b.pv / max, f = Math.max(19, 16 / z), g; if (o.gros) f = 27;
      x.font = f + "px 'Lilita One','Host Grotesk',Outfit,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineWidth = f * .34; x.strokeStyle = SOMBRE; x.strokeText(n, a, y); x.fillStyle = moi ? "#ffcf5a" : "#fff"; x.fillText(n, a, y);
      y += 1; boite(x, a - l / 2 - 3, y + 4, l + 6, 18, 9, SOMBRE); boite(x, a - l / 2, y + 7, l, 12, 6, "#4a4582"); if (k > 0) { g = Math.max(12, l * k); boite(x, a - l / 2, y + 7, g, 12, 6, k > .55 ? "#56c98a" : k > .28 ? "#ffb52e" : "#ff5b5b"); boite(x, a - l / 2 + 4, y + 9, g - 8, 3.5, 1.7, "rgba(255,255,255,.55)"); }
      if (o.faits && o.faits[b.id]) { rond(x, a + l / 2 + 14, y + 11, 10, "#7fdda5"); trait(x, [a + l / 2 + 9.5, y + 11, a + l / 2 + 13, y + 15, a + l / 2 + 19, y + 7], SOMBRE, 3); }
    }
    // o : { E, tirs, trous, cam: { x, y, l }, coul, noms, moi, faits, visee: { id, x, y, pts, genre, couleur }, zone (viser la frappe), dt, etiquettes }
    function peindre(o) {
      var E = o.E, D, L = toile.width, A = toile.height, c = o.cam || { x: W / 2, y: H / 2, l: W }, z = L / c.l, i, k, b, T, p, u, v, s, dt = o.dt || 0; if (!E) return; t += dt; preparer(E); T = TONS[cle]; D = decorNeuf(cle);
      secousse *= Math.pow(.02, dt); if (secousse < .3 || calme) secousse = 0; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = T.ciel[0]; x.fillRect(0, 0, L, A);
      u = L / 2 - c.x * z + Math.sin(t * 71) * secousse * z; v = A / 2 - c.y * z + Math.cos(t * 83) * secousse * z; 
      // Le fond bouge un peu moins vite que le terrain ; sous l'image, on prolonge sa dernière couleur.
      s = Math.max(z * (1 + (W / c.l - 1) * -.12), L / 1990, (A) / 1290); p = [L / 2 - (W / 2 + (c.x - W / 2) * .6) * s, A / 2 - (H / 2 + (c.y - H / 2) * .6) * s]; p[0] = Math.min(200 * s, Math.max(L - 1800 * s, p[0])); p[1] = Math.min(300 * s, Math.max(A - 1000 * s, p[1])); x.drawImage(image, p[0] - 200 * s, p[1] - 300 * s, 2000 * s, 1300 * s);
      if (D) brume(x, cle, L, A);
      x.setTransform(z, 0, 0, z, u, v); p = Cartes[cle].portes; PETIT = z < 2.3 ? x : null;
      if (D && Cartes[cle].lave && !calme) coulee(x, Cartes[cle].sols, E.eau, t);
      if (D && cle === "lac") sources(x, E.eau, calme ? 0 : t, false);
      else if (E.eau !== null && !(D && (D.fjord || Cartes[cle].lave))) vague(T.eau[0], E.eau - 9, 1.1, 0);
      if (p) for (i = 0; i < 2; i++) passage(x, p, i, calme ? 0 : t);
      if (E.frappe && !o.sansFrappe) zone(E.frappe.x, "#ff4d5e", 1); if (o.zone) zone(o.zone, "#ffcf5a", 1);
      if (!D) x.drawImage(sols, -120, -120); else ilots(x, cle, sols, z, calme ? 0 : t); caisses(E);
      for (i = 0; i < E.bonus.length; i++) { b = E.bonus[i]; x.globalAlpha = .3; rond(x, b.x, b.y - 4 + Math.sin(t * 3 + i) * 4, 27 + Math.sin(t * 4) * 2, "#fff"); x.globalAlpha = 1; bonus(x, b.t, b.x, b.y - 4 + Math.sin(t * 3 + i) * 4, 40); }
      for (i = 0; i < E.mines.length; i++) { b = E.mines[i]; tir(x, "mine", b.x + (b.sonne ? Math.sin(t * 90) * 4 : 0), b.y, 0, t, b.sonne ? 1.25 : 1.05); if (!b.sonne && Math.sin(t * 5) > .6) rond(x, b.x, b.y - 20, 3.5, "#ff4d5e"); }
      if (o.trous) for (i = 0; i < o.trous.length; i++) { b = o.trous[i]; k = Math.min(1, (66 - b.n) / 12); x.save(); x.translate(b.x, b.y); x.rotate(t * 5); for (s = 0; s < 6; s++) { x.rotate(PI / 3); x.globalAlpha = .45; poly(x, [20, -6, 190 * k, 34, 150 * k, 56, 18, 10], s % 2 ? "#8f5bff" : "#5a35b8"); } x.globalAlpha = 1; rond(x, 0, 0, 44 * k, "#1a0f3a"); x.restore(); }
      tirs(true);
      for (i = 0; i < E.bots.length; i++) {
        b = E.bots[i]; if (!b.vif) continue; k = corpsDe(b.id); k.type = b.type; k.e *= Math.pow(.002, dt); k.aie = Math.max(0, k.aie - dt); v = b.vx || 0; s = b.vy || 0; if (!b.sol && Math.abs(v) + Math.abs(s) > 9 && !b.charge) k.tour += v * dt * TOUR[b.type]; else k.tour *= Math.pow(.0005, dt); if (!b.dort) k.route = (k.route || 0) + v * dt * 60 / 1.1;
        u = { t: t + i * .7, d: i, s: b.s, vx: v, vy: s, ecrase: k.e, tourne: k.tour, aie: k.aie > 0, gel: b.gel, poison: b.poison, punch: b.punch, bouclier: b.bouclier, fache: b.pv < (b.type === "bourrin" ? 45 : 30), feu: b.feu, saut: b.saut && !b.sol, charge: b.charge > 0, route: 0, joie: o.joie && o.joie === b.id, photo: o.photos && o.photos[b.id] }; p = o.visee && o.visee.id === b.id && (o.visee.x || o.visee.y) ? k.vise = Math.atan2(o.visee.y, o.visee.x) : k.vise === undefined ? b.s < 0 ? PI + .35 : -.35 : k.vise;
        if (k.ang === undefined) k.ang = p; k.ang += Math.atan2(Math.sin(p - k.ang), Math.cos(p - k.ang)) * (1 - Math.pow(1e-6, dt)); k.recul = (k.recul || 0) * Math.pow(.006, dt); u.angle = k.ang; u.recul = k.recul; u.route = k.route * (Math.cos(k.ang) < 0 ? -1 : 1);
        if (b.id === o.moi && o.repere) { x.globalAlpha = .75; poly(x, [b.x - 14, b.y - 148 + Math.sin(t * 5) * 5, b.x + 14, b.y - 148 + Math.sin(t * 5) * 5, b.x, b.y - 130 + Math.sin(t * 5) * 5], "#ffcf5a"); x.globalAlpha = 1; } robot(x, b.type, o.coul[b.id] || "#888888", b.x, b.y - 3, 66, u);
        if (b.armure) { x.globalAlpha = .75; rond(x, b.x, b.y - 4, 42); x.strokeStyle = "#8fd3ff"; x.lineWidth = 3; x.setLineDash && x.setLineDash([14, 9]); x.stroke(); x.setLineDash && x.setLineDash([]); x.globalAlpha = 1; }
      }
      tirs(false);
      for (i = morts.length - 1; i >= 0; i--) { b = morts[i]; b.v += dt / 1.25; if (b.v >= 1) morts.splice(i, 1); else mort(x, b, 66); }
      for (i = ondes.length - 1; i >= 0; i--) { b = ondes[i]; b.t += dt * 2.1; if (b.t >= 1) ondes.splice(i, 1); else souffle(x, b); }
      for (i = P.length - 1; i >= 0; i--) { b = P[i]; b.t += dt / b.v; if (b.t >= 1) { P.splice(i, 1); continue; } b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 6; k = 1 - b.t; if (b.f) { x.globalAlpha = k * .5; rond(x, b.x, b.y, b.r * (1 + b.t), b.c); x.globalAlpha = 1; } else { x.save(); x.translate(b.x, b.y); x.rotate(b.a); k *= b.r; poly(x, b.d ? [-k, -k * .6, k, -k * .7, k * .8, k * .7, -k * .7, k * .5] : [-k, k * .7, 0, -k, k, k * .7], b.c); x.restore(); } }
      if (D && Cartes[cle].lave) lave(x, E.eau, calme ? 0 : t);
      else if (D && cle === "lac") lac(x, E.eau, calme ? 0 : t);
      else if (D && D.fjord) mer(x, E.eau, calme ? 0 : t);
      else if (E.eau !== null) { x.globalAlpha = D ? 1 : .86; vague(T.eau[1], E.eau + 4, 1.7, 2); x.globalAlpha = 1; }
      if (o.visee) viser(o.visee, z); if (o.etiquettes !== false) for (i = 0; i < E.bots.length; i++) if (E.bots[i].vif) etiquette(E.bots[i], o, z);
      for (i = textes.length - 1; i >= 0; i--) { b = textes[i]; b.t += dt / 1.1; if (b.t >= 1) { textes.splice(i, 1); continue; } k = Math.max(26, 20 / z) * b.k * (b.t < .12 ? .5 + b.t * 5 : 1); x.font = k + "px 'Lilita One','Host Grotesk',Outfit,Arial,sans-serif"; x.textAlign = "center"; x.globalAlpha = Math.min(1, (1 - b.t) * 3); x.lineWidth = k * .2; x.lineJoin = "round"; x.strokeStyle = SOMBRE; x.strokeText(b.m, b.x, b.y - b.t * 46); x.fillStyle = b.c; x.fillText(b.m, b.x, b.y - b.t * 46); x.globalAlpha = 1; }
      x.setTransform(1, 0, 0, 1, 0, 0);
      // Un tir tout neuf passe derrière le canon : il sort de sa bouche.
      function tirs(dans) { var i, b; if (o.tirs) for (i = 0; i < o.tirs.length; i++) { b = o.tirs[i]; if (dans !== (b.age < 4 && b.arme !== "eclat")) continue; tir(x, b.arme, b.x, b.y, Math.atan2(b.vy, b.vx), t, 1.15); if (dt && P.length < 300 && b.arme !== "eclat" && Math.random() < .6) P.push({ x: b.x, y: b.y, vx: 0, vy: 0, r: 5, c: (COULEURS[ELEMENT[b.arme]] || COULEURS.poudre)[Math.random() < .5 ? 1 : 2], g: { feu: -140, acide: 500, choc: 60 }[ELEMENT[b.arme]] || 0, f: ELEMENT[b.arme] === "choc", v: .5, t: 0, a: Math.random() * 6 }); } }
      function vague(c, y, vit, d) { var g; x.beginPath(); x.moveTo(-700, 2400); for (g = -700; g <= 2300; g += 50) x.lineTo(g, y + Math.sin(g * .013 + t * vit + d) * 7 + (g / 50 % 2 ? 4 : 0)); x.lineTo(2300, 2400); x.closePath(); x.fillStyle = c; if (D) { x.fillStyle = deg(x, y - 8, y + 90, D.eau[d ? 1 : 0], D.eau[d ? 2 : 1]); x.globalAlpha *= d ? D.plein : .5; } x.fill(); if (D) x.globalAlpha = 1; x.beginPath(); for (g = -700; g <= 2300; g += 50) x.lineTo(g, y + Math.sin(g * .013 + t * vit + d) * 7 + (g / 50 % 2 ? 4 : 0)); x.strokeStyle = T.eau[2]; x.lineWidth = 4; x.globalAlpha *= .6; x.stroke(); x.globalAlpha = 1; }
      function zone(a, c, f) { var g; x.save(); x.beginPath(); x.rect(a - 150, -500, 300, 1900); x.clip(); x.globalAlpha = .13 + .07 * Math.sin(t * 6); x.fillStyle = c; x.fillRect(a - 150, -500, 300, 1900); x.globalAlpha = .75; for (g = 0; g < 3; g++) { var y = 60 + (t * 130 + g * 90) % 270; poly(x, [a - 34, y, a, y + 26, a + 34, y, a + 34, y + 16, a, y + 42, a - 34, y + 16], c); } x.restore(); x.globalAlpha = .8; x.fillStyle = c; x.fillRect(a - 152, -500, 4, 1900); x.fillRect(a + 148, -500, 4, 1900); x.globalAlpha = 1; }
    }
    function viser(v, z) {
      var i, a, p = v.pts, n = p.length / 2, A = v.arme, b; if (A.genre === "onde" || A.genre === "bouclier") { x.globalAlpha = .22; rond(x, v.bx, v.by, A.ray || 56, "#8fd3ff"); x.globalAlpha = 1; rond(x, v.bx, v.by, A.ray || 56); x.strokeStyle = CREME; x.lineWidth = 3 / z; x.setLineDash && x.setLineDash([12 / z, 9 / z]); x.stroke(); x.setLineDash && x.setLineDash([]); return; }
      b = Math.min(1, Math.sqrt(v.x * v.x + v.y * v.y) / 100); if (b > .05) { a = Math.atan2(v.y, v.x) + PI; x.lineCap = "butt"; x.beginPath(); x.arc(v.bx, v.by - 6, 82, a - .86, a + .86); x.strokeStyle = SOMBRE; x.lineWidth = 21; x.stroke(); for (i = 0; i < 10; i++) { x.beginPath(); x.arc(v.bx, v.by - 6, 82, a - .8 + i * .16 + .015, a - .8 + i * .16 + .145); x.strokeStyle = i < b * 10 ? i < 4 ? "#7fdda5" : i < 7 ? "#ffcf5a" : "#ff5b5b" : "#4a4582"; x.lineWidth = 12; x.stroke(); } }
      for (i = 1; i < n; i += 2) { if (Math.abs(p[i * 2] - v.bx) + Math.abs(p[i * 2 + 1] - v.by) < 66) continue; x.globalAlpha = 1 - i / n * .55; rond(x, p[i * 2], p[i * 2 + 1], (1 - i / n * .5) * Math.max(6, 4.6 / z) + 2 / z, SOMBRE); rond(x, p[i * 2], p[i * 2 + 1], (1 - i / n * .5) * Math.max(6, 4.6 / z), v.couleur || CREME); } x.globalAlpha = 1;
    }
    return { peindre: peindre, reagir: reagir, vider: function () { P = []; textes = []; ondes = []; morts = []; corps = {}; secousse = 0; } };
  }
  // Un terrain entier en petit, pour les annonces.
  function carte(toile, nom) { var x = toile.getContext("2d"), i, k = toile.width / W, T = TONS[nom]; x.setTransform(k, 0, 0, k, 0, 0); if (decorNeuf(nom)) { paysage(x, nom); brume(x, nom, W, H); if (nom === "lac") sources(x, Cartes[nom].eau, 0, false); ilots(x, nom, decouper(nom), k); if (Cartes[nom].lave) lave(x, Cartes[nom].eau, 0); else if (nom === "lac") lac(x, Cartes[nom].eau, 0); else if (DECORS[nom].fjord) mer(x, Cartes[nom].eau, 0); else if (T.eau) { x.fillStyle = DECORS[nom].eau[1]; x.globalAlpha = .8; x.fillRect(0, Cartes[nom].eau, W, 200); x.globalAlpha = 1; } return; } lointain(x, nom); if (T.eau) { x.fillStyle = T.eau[1]; x.fillRect(0, Cartes[nom].eau, W, 200); } for (i = 0; i < Cartes[nom].sols.length; i++) { var c = Cartes[nom].sols[i]; if (c.casse) caisse(x, [c.p[0], c.p[1], c.p[4], c.p[5]], 1, 1); else morceau(x, c.p, T, nom, i * 17); } decorer(x, nom, T); }
  return { creer: creer, robot: robot, icone: icone, mort: mort, pret: pret, decor: decor, TANKS: TANKS, bonus: bonus, tir: tir, carte: carte, fond: lointain, TONS: TONS, CREME: CREME, SOMBRE: SOMBRE };
})();
