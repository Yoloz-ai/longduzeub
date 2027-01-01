// Le plateau de « Pied au plancher » : l'image calculée avec Blender, et les voitures dessinées par-dessus. Lu par la TV et les téléphones (ES5).
//   var p = Plateau.creer(boite, { petit: true, zoom: 1.5, haut: 60, bas: 170 })   haut et bas : ce qui est caché par autre chose, en points, ou en part de la hauteur si c'est moins de 1
//   p.etat(e)   p.taille()   p.suivre(id)   p.arreter()
// Le tracé et l'inclinaison viennent du script Blender plateau.py : si l'un change, refaire l'image ET la ligne C.
var Plateau = (function () {
  "use strict";
  var C = {"p":[[-29.0,-11.0],[-28.45,-11.0],[-27.9,-11.0],[-27.36,-11.0],[-26.81,-11.0],[-26.26,-11.0],[-25.71,-11.0],[-25.17,-11.0],[-24.62,-11.0],[-24.07,-11.0],[-23.52,-11.0],[-22.98,-11.0],[-22.43,-11.0],[-21.88,-11.0],[-21.33,-11.0],[-20.79,-11.0],[-20.24,-11.0],[-19.69,-11.0],[-19.14,-11.0],[-18.6,-10.95],[-18.06,-10.89],[-17.51,-10.82],[-16.97,-10.77],[-16.42,-10.73],[-15.87,-10.7],[-15.33,-10.7],[-14.78,-10.73],[-14.23,-10.78],[-13.69,-10.86],[-13.16,-10.97],[-12.62,-11.09],[-12.09,-11.24],[-11.56,-11.37],[-11.03,-11.49],[-10.49,-11.6],[-9.95,-11.69],[-9.41,-11.77],[-8.87,-11.82],[-8.32,-11.85],[-7.77,-11.85],[-7.22,-11.82],[-6.68,-11.78],[-6.14,-11.71],[-5.6,-11.62],[-5.06,-11.51],[-4.52,-11.39],[-3.99,-11.26],[-3.46,-11.12],[-2.93,-10.98],[-2.4,-10.84],[-1.87,-10.71],[-1.34,-10.58],[-0.81,-10.46],[-0.27,-10.36],[0.27,-10.27],[0.82,-10.21],[1.36,-10.17],[1.91,-10.15],[2.46,-10.16],[3.0,-10.19],[3.55,-10.25],[4.09,-10.33],[4.63,-10.42],[5.16,-10.54],[5.7,-10.66],[6.23,-10.8],[6.76,-10.94],[7.29,-11.08],[7.82,-11.22],[8.35,-11.35],[8.88,-11.47],[9.42,-11.58],[9.96,-11.68],[10.5,-11.76],[11.04,-11.81],[11.59,-11.84],[12.14,-11.83],[12.68,-11.75],[13.22,-11.65],[13.75,-11.54],[14.29,-11.43],[14.82,-11.32],[15.36,-11.22],[15.9,-11.13],[16.44,-11.05],[16.99,-11.0],[17.54,-10.97],[18.08,-10.96],[18.63,-10.98],[19.18,-11.0],[19.73,-11.0],[20.27,-11.0],[20.82,-11.0],[21.37,-10.99],[21.91,-10.92],[22.45,-10.81],[22.97,-10.64],[23.47,-10.41],[23.94,-10.14],[24.39,-9.83],[24.8,-9.47],[25.18,-9.07],[25.51,-8.64],[25.8,-8.18],[26.05,-7.69],[26.24,-7.17],[26.38,-6.64],[26.47,-6.1],[26.5,-5.56],[26.48,-5.01],[26.4,-4.47],[26.27,-3.94],[26.09,-3.42],[25.86,-2.92],[25.58,-2.45],[25.25,-2.01],[24.89,-1.61],[24.48,-1.24],[24.04,-0.92],[23.57,-0.64],[23.07,-0.41],[22.56,-0.23],[22.02,-0.1],[21.48,-0.02],[20.93,0.0],[20.39,0.0],[19.84,0.0],[19.29,0.0],[18.74,0.02],[18.2,0.07],[17.66,0.13],[17.11,0.2],[16.57,0.28],[16.03,0.36],[15.49,0.43],[14.94,0.48],[14.39,0.52],[13.85,0.53],[13.3,0.51],[12.75,0.47],[12.21,0.39],[11.68,0.27],[11.15,0.14],[10.62,-0.0],[10.09,-0.14],[9.56,-0.28],[9.03,-0.41],[8.49,-0.53],[7.95,-0.63],[7.41,-0.72],[6.87,-0.79],[6.32,-0.83],[5.78,-0.85],[5.23,-0.84],[4.68,-0.81],[4.14,-0.76],[3.6,-0.68],[3.06,-0.59],[2.52,-0.47],[1.99,-0.35],[1.46,-0.22],[0.93,-0.08],[0.4,0.06],[-0.13,0.2],[-0.66,0.34],[-1.2,0.46],[-1.73,0.57],[-2.27,0.67],[-2.81,0.75],[-3.36,0.81],[-3.9,0.84],[-4.45,0.85],[-5.0,0.83],[-5.54,0.79],[-6.09,0.73],[-6.63,0.64],[-7.17,0.54],[-7.7,0.42],[-8.23,0.3],[-8.76,0.16],[-9.29,0.02],[-9.82,-0.12],[-10.35,-0.26],[-10.88,-0.39],[-11.42,-0.51],[-11.95,-0.62],[-12.5,-0.66],[-13.05,-0.66],[-13.59,-0.64],[-14.14,-0.59],[-14.68,-0.52],[-15.23,-0.44],[-15.77,-0.36],[-16.31,-0.27],[-16.85,-0.19],[-17.39,-0.11],[-17.94,-0.06],[-18.48,-0.02],[-19.03,0.0],[-19.58,0.0],[-20.12,0.0],[-20.67,0.0],[-21.22,0.0],[-21.76,0.05],[-22.3,0.16],[-22.83,0.31],[-23.33,0.52],[-23.82,0.78],[-24.27,1.08],[-24.69,1.43],[-25.08,1.81],[-25.43,2.24],[-25.73,2.69],[-25.99,3.18],[-26.19,3.69],[-26.35,4.21],[-26.45,4.75],[-26.5,5.29],[-26.49,5.84],[-26.43,6.39],[-26.31,6.92],[-26.15,7.44],[-25.93,7.94],[-25.66,8.42],[-25.35,8.87],[-24.99,9.28],[-24.59,9.66],[-24.16,10.0],[-23.7,10.29],[-23.21,10.54],[-22.7,10.73],[-22.17,10.87],[-21.63,10.96],[-21.08,11.0],[-20.54,11.0],[-19.99,11.0],[-19.44,11.0],[-18.89,10.99],[-18.35,10.94],[-17.8,10.91],[-17.25,10.9],[-16.71,10.92],[-16.16,10.95],[-15.62,11.02],[-15.08,11.1],[-14.54,11.2],[-14.0,11.31],[-13.47,11.44],[-12.94,11.57],[-12.4,11.69],[-11.87,11.8],[-11.32,11.84],[-10.77,11.85],[-10.23,11.84],[-9.68,11.8],[-9.14,11.74],[-8.59,11.66],[-8.05,11.57],[-7.52,11.45],[-6.99,11.33],[-6.46,11.19],[-5.93,11.05],[-5.4,10.91],[-4.87,10.77],[-4.34,10.64],[-3.8,10.52],[-3.27,10.41],[-2.73,10.31],[-2.18,10.24],[-1.64,10.18],[-1.09,10.16],[-0.55,10.15],[0.0,10.17],[0.55,10.22],[1.09,10.29],[1.63,10.37],[2.17,10.48],[2.7,10.6],[3.23,10.73],[3.76,10.87],[4.29,11.01],[4.82,11.15],[5.35,11.28],[5.89,11.41],[6.42,11.53],[6.96,11.64],[7.5,11.72],[8.04,11.79],[8.59,11.83],[9.13,11.85],[9.68,11.84],[10.23,11.81],[10.77,11.76],[11.32,11.68],[11.86,11.58],[12.39,11.45],[12.91,11.31],[13.44,11.17],[13.98,11.06],[14.52,10.96],[15.06,10.88],[15.61,10.83],[16.15,10.81],[16.7,10.81],[17.25,10.83],[17.79,10.87],[18.34,10.92],[18.88,10.99],[19.43,11.0],[19.98,11.0],[20.52,11.0],[21.07,11.0],[21.62,11.0],[22.17,11.0],[22.71,11.0],[23.26,11.0],[23.81,11.0],[24.36,11.0],[24.9,11.0],[25.45,11.0],[26.0,11.0]],"s0":-7.5,"s1":167.721,"l":162.721,"bornes":[[-6.15,-8.02],[11.02,-8.16],[22.24,-6.67],[16.82,3.92],[1.27,3.6],[-15.13,3.22],[-22.31,5.71],[-11.22,15.47],[3.88,14.67],[21.0,14.63]]};
  var L = 1600, H = 900, U = 25, CASE = [148, 125], calme = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches), image = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function ecran(x, y, z) { return [L / 2 + x * U, H / 2 - (y * .8 + (z || 0) * .6 + .9) * U]; }
  function sur(s, ecart) {
    var k = Math.max(0, Math.min(1, (s - C.s0) / (C.s1 - C.s0))) * (C.p.length - 1), i = Math.min(C.p.length - 2, Math.floor(k)), t = k - i, p = C.p[i], q = C.p[i + 1], a = C.p[Math.max(0, i - 1)], b = C.p[Math.min(C.p.length - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: p[0] + (q[0] - p[0]) * t - dy / n * ecart, y: p[1] + (q[1] - p[1]) * t + dx / n * ecart, a: Math.atan2(dy, dx) };
  }
  function creer(boite, o) {
    var monde = document.createElement("div"), fond = document.createElement("img"), toile = document.createElement("canvas"), x = toile.getContext("2d"), autos = {}, IMG = {}, e = null, vise = "", fini = false, sale = true, dernier = 0, cadre = "";
    monde.style.cssText = "position:absolute;left:0;top:0;width:" + L + "px;height:" + H + "px;-webkit-transform-origin:0 0;transform-origin:0 0"; fond.alt = ""; fond.draggable = false; fond.src = "images/plateau" + (o.petit ? "-petit" : "") + ".jpg"; fond.style.cssText = toile.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%"; toile.width = L; toile.height = H; monde.appendChild(fond); monde.appendChild(toile); boite.appendChild(monde);
    function charge(n) { if (!IMG[n]) { IMG[n] = new Image(); IMG[n].onload = function () { sale = true; }; IMG[n].src = "images/" + n + ".png"; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }

    // Trois files. Deux voitures au même endroit dans la même file : la seconde attend juste derrière.
    function placer() {
      var l = e.gens.slice(), n = l.length, files = n < 3 ? [-1, 1] : [-1.8, 0, 1.8], dernierS = {}, i, g, v, f, s, k, t = +new Date();
      for (i = 0; i < n; i++) l[i].rang = i; l.sort(function (a, b) { return e.j[b.id].km - e.j[a.id].km || a.rang - b.rang; });
      for (i = 0; i < n; i++) {
        g = l[i]; f = g.rang % files.length; k = e.j[g.id].km / e.but; s = C.l * k - 2.2 * (1 - k) + (k >= 1 ? 2.8 : 0); if (dernierS[f] !== undefined && s > dernierS[f] - 4) s = dernierS[f] - 4; dernierS[f] = s;
        v = autos[g.id]; if (!v) v = autos[g.id] = { s: s, de: s, a: s, t0: 0, ms: 1, choc: 0 }; v.file = files[f]; v.coul = g.coul; if (Math.abs(v.a - s) > .01) { v.de = v.s; v.a = s; v.t0 = t; v.ms = calme ? 1 : 700 + Math.abs(s - v.s) * 55; }
      }
      for (k in autos) { for (i = 0, v = false; i < n; i++) if (l[i].id === k) v = true; if (!v) delete autos[k]; }
    }
    function etat(n) { var ev = n.ev, neuf = e && e.n === n.n && e.coup !== n.coup; if (e && e.n !== n.n) autos = {}; e = n; placer(); if (neuf && ev && ev.type === "attaque" && autos[ev.sur]) autos[ev.sur].choc = +new Date(); sale = true; cadrer(); }
    function bouge(t) { for (var k in autos) if (t < autos[k].t0 + autos[k].ms || t - autos[k].choc < 700) return true; return false; }

    function peindre(t) {
      var k, v, p, q, l = [], i, r, im, j, c, n, d; x.clearRect(0, 0, L, H); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#1c2a3e";
      for (i = 0; i < C.bornes.length; i++) { q = ecran(C.bornes[i][0], C.bornes[i][1], 1.08); n = String(e.but * (i + 1) / 10); x.font = "800 " + (n.length > 3 ? 19 : 23) + "px Outfit,Arial,sans-serif"; x.fillText(n, q[0], q[1]); }
      for (k in autos) { v = autos[k]; r = Math.max(0, Math.min(1, (t - v.t0) / v.ms)); r = r < .5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2; v.s = v.de + (v.a - v.de) * r; p = sur(v.s, v.file); q = ecran(p.x, p.y); l.push({ id: k, v: v, x: q[0], y: q[1], a: p.a }); }
      l.sort(function (a, b) { return a.y - b.y; });
      for (i = 0; i < l.length; i++) { p = l[i]; if (e.phase !== "jeu" || p.id !== e.tour) continue; x.strokeStyle = "#fdf0d5"; x.lineWidth = 5; x.beginPath(); x.save(); x.translate(p.x, p.y); x.scale(1, .72); x.arc(0, 0, 61, 0, 7); x.restore(); x.stroke(); }
      for (i = 0; i < l.length; i++) {
        p = l[i]; c = ((Math.round(p.a / Math.PI * 18) % 36) + 36) % 36; d = t - p.v.choc; d = d < 600 ? Math.sin(d / 28) * 7 * (1 - d / 600) : 0; im = charge("auto-" + p.v.coul.slice(1));
        if (im) x.drawImage(im, c % 6 * CASE[0], Math.floor(c / 6) * CASE[1], CASE[0], CASE[1], p.x - 57.8 + d, p.y - 55.8, 115.6, 97.7);
      }
      for (i = 0; i < l.length; i++) { // au-dessus de chaque voiture : ce qui l'arrête
        p = l[i]; j = e.j[p.id]; if (!j || e.phase !== "jeu") continue;
        if (!calme && (j.etat === "accident" || j.etat === "panne")) for (k = 0; k < 3; k++) { r = (t / 1500 + k / 3) % 1; x.globalAlpha = .5 * (1 - r); x.fillStyle = "#e6ebf3"; x.beginPath(); x.arc(p.x + 20 + Math.sin(k * 2 + r * 4) * 7, p.y - 24 - r * 38, 6 + r * 12, 0, 7); x.fill(); } x.globalAlpha = 1;
        n = []; if (j.etat !== "ok" && (j.km || j.etat !== "stop")) n.push(j.etat); if (j.limite) n.push("limite");
        for (k = 0; k < n.length; k++) { q = p.x + (k - (n.length - 1) / 2) * 52; x.fillStyle = "#fdf0d5"; x.beginPath(); x.arc(q, p.y - 72, 25, 0, 7); x.moveTo(q - 9, p.y - 51); x.lineTo(q, p.y - 38); x.lineTo(q + 9, p.y - 51); x.fill(); im = charge("carte-" + n[k]); if (im) x.drawImage(im, q - 20, p.y - 92, 40, 40); }
      }
    }
    // La caméra : tout le plateau, ou de près sur une voiture (suivre).
    function cadrer() {
      var l = boite.clientWidth, h = boite.clientHeight, haut = o.haut || 0, bas = h - (o.bas < 1 ? o.bas * h : o.bas || 0), v = autos[vise], z = vise && v ? o.zoom || 1 : 1, k = (o.petit ? Math.max(l / L, (bas - haut) / 760) : Math.max(l / L, h / H)) * z, p = v ? sur(v.a, v.file) : null, q = p ? ecran(p.x, p.y) : [L / 2, 380], tx, ty, c; if (!l) return;
      tx = Math.min(0, Math.max(l - L * k, l / 2 - q[0] * k)); ty = (haut + bas) / 2 - q[1] * k; ty = z === 1 && !o.petit ? 0 : Math.min(haut, Math.max(bas - 765 * k, ty)); c = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + k.toFixed(4) + ")"; if (c === cadre) return;
      monde.style.webkitTransition = monde.style.transition = cadre && !calme ? "transform 1.1s cubic-bezier(.45,0,.2,1)" : "none"; cadre = c; monde.style.webkitTransform = monde.style.transform = c;
    }
    function boucle() {
      if (fini) return; image(boucle); if (!e) return; var t = +new Date(), b = bouge(t), fume = false, k; if (!calme && e.phase === "jeu") for (k in e.j) if (e.j[k].etat === "accident" || e.j[k].etat === "panne") fume = true;
      if (b || sale || fume && t - dernier > 60) { sale = b; dernier = t; peindre(t); }
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sale = true; }); boucle();
    return { etat: etat, taille: function () { cadre = ""; cadrer(); }, suivre: function (id) { vise = id || ""; cadrer(); }, arreter: function () { fini = true; if (monde.parentNode) monde.parentNode.removeChild(monde); } };
  }
  return { creer: creer };
})();
