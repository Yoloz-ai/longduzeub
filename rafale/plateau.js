// Le « plateau télé » : génériques, volets, annonces et podiums des écrans TV de la rafale, des tanks, de la course et du braquage.
//   var P = Plateau.creer({ teinte: "#ffc93c", fond: "#150f06" });
//   P.volet({ titre, petit, milieu: fn })       trois bandes traversent l'écran ; milieu() est appelé quand tout est caché
//   P.presenter({ titre, petit, gens, duree })  le générique : le titre, puis chaque joueur ; se retire tout seul
//                                             (reste: true : il attend un volet ou P.fermer())
//   P.podium({ titre, gens, pied })             troisième, deuxième, puis le gagnant ; reste jusqu'à P.fermer()
//   P.bande({ titre, detail, teinte })          une bande en bas de l'écran, 3 secondes
//   P.fermer(), P.occupe()
// gens : [{ nom, photo, teinte, image, detail }]. image : un dessin à la place de la photo. Tout texte passe par propre().
// Vieux JavaScript (ES5) : ni grid, ni gap, ni variables CSS. Seuls transform et opacity bougent, pour les TV lentes.
var Plateau = (function () {
  "use strict";
  function propre(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function retard(s) { return "-webkit-animation-delay:" + s.toFixed(2) + "s;animation-delay:" + s.toFixed(2) + "s;"; }
  function sobre() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function photo(g) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(g.photo || "") ? g.photo : ""; }
  function portrait(g, t) {
    var p = photo(g), im = g.image ? '<img alt="" class="objet" src="' + propre(g.image) + '">' : p ? '<img alt="" src="' + p + '">' : propre(String(g.nom || "?").charAt(0).toUpperCase());
    return '<span class="pl-tete" style="width:' + t + "px;height:" + t + "px;line-height:" + t + "px;font-size:" + Math.round(t * .52) + "px;background:" + (g.image ? "none" : g.teinte) + '">' + im + "</span>";
  }
  // Les projecteurs et les lames de lumière du fond.
  function lumieres(teinte) {
    var s = '<div class="pl-lumieres">', i; for (i = 0; i < 4; i++) s += '<i class="r' + i + '"></i>';
    s += '<div class="pl-sol" style="border-color:' + teinte + '">'; for (i = 0; i < 9; i++) s += '<u style="left:' + (i * 200 - 4) + "px;background:" + teinte + '"></u>'; return s + "</div></div>";
  }
  function confettis(C) { var s = "", i; for (i = 0; i < 34; i++) s += '<em class="pl-conf" style="left:' + (i * 47 + 8) + "px;background:" + C[i % C.length] + ";width:" + (10 + i % 3 * 5) + "px;" + retard(3.3 + i * 1.37 % 3.4) + '"></em>'; return s; }

  function creer(o) {
    var racine = document.createElement("div"), scene = document.createElement("div"), voile = document.createElement("div"), bas = document.createElement("div"), fin = 0, milieu = 0, finBande = 0, ouvert = false, calme = sobre();
    racine.className = "pl"; scene.className = "pl-scene"; voile.className = "pl-volet"; bas.className = "pl-bas"; scene.style.display = voile.style.display = bas.style.display = "none"; scene.style.background = o.fond;
    racine.appendChild(scene); racine.appendChild(bas); racine.appendChild(voile); (o.cadre || document.body).appendChild(racine);
    function taille() { var c = o.cadre, l = c ? c.clientWidth : window.innerWidth, h = c ? c.clientHeight : window.innerHeight, z = Math.min(l / 1600, h / 900); if (!z) return; racine.style.webkitTransform = racine.style.transform = "translate(" + (l - 1600 * z) / 2 + "px," + (h - 900 * z) / 2 + "px) scale(" + z + ")"; }
    window.addEventListener("resize", taille); taille();
    function fermer() { clearTimeout(fin); ouvert = false; scene.style.display = "none"; scene.innerHTML = ""; }
    function poser(html) { clearTimeout(fin); taille(); ouvert = true; scene.innerHTML = lumieres(o.teinte) + html; scene.style.display = "block"; }

    function volet(v) {
      v = v || {}; var t = v.teinte || o.teinte, f = v.milieu || function () {}; clearTimeout(milieu); if (volet.reste) { var r = volet.reste; volet.reste = null; r(); }
      if (calme) { f(); return; } taille(); volet.reste = f;
      voile.innerHTML = '<i style="background:' + (v.titre ? o.fond : t) + '"></i><i style="background:#fff"></i><i style="background:' + (v.titre ? t : o.fond) + '"></i><div class="pl-mot" style="color:' + (v.encre || "#14100a") + '">' + (v.petit ? "<small>" + propre(v.petit) + "</small>" : "") + "<b>" + propre(v.titre || "") + "</b></div>";
      voile.className = "pl-volet" + (v.titre ? " long" : ""); voile.style.display = "block";
      milieu = setTimeout(function () { volet.reste = null; f(); milieu = setTimeout(function () { voile.style.display = "none"; voile.innerHTML = ""; }, v.titre ? 1250 : 650); }, 480);
    }
    function presenter(v) {
      var g = v.gens || [], n = g.length, col = n > 8 ? 6 : Math.max(1, Math.min(n, n > 4 ? Math.ceil(n / 2) : 4)), l = Math.min(330, 1460 / col), lignes = Math.ceil(n / col), h = lignes > 1 ? 232 : 420, s = "", i, x, y, dans, duree = v.duree || 5000, pas = Math.min(.55, (duree / 1000 - 3) / Math.max(1, n));
      for (i = 0; i < n; i++) {
        y = Math.floor(i / col); dans = y === lignes - 1 ? n - y * col : col; x = 800 + (i % col - dans / 2) * l;
        s += '<div class="pl-carte' + (i % 2 ? " bas" : "") + '" style="left:' + (x + 10) + "px;top:" + (330 + y * (h + 24)) + "px;width:" + (l - 20) + "px;height:" + h + "px;" + retard(1.1 + i * pas) + '"><span class="pl-fond" style="border-color:' + g[i].teinte + '"></span>' + portrait(g[i], lignes > 1 ? 120 : 210) + "<b" + (lignes > 1 ? ' class="petit"' : "") + ">" + propre(g[i].nom) + "</b>" + (g[i].detail ? "<small>" + propre(g[i].detail) + "</small>" : "") + "</div>";
      }
      poser('<div class="pl-titre"><small>' + propre(v.petit || "") + "</small><b>" + propre(v.titre) + '</b><i style="background:' + o.teinte + '"></i></div>' + s);
      if (!v.reste) fin = setTimeout(function () { volet({ milieu: function () { fermer(); if (v.fini) v.fini(); } }); }, Math.max(800, duree - 480));
    }
    function podium(v) {
      var g = v.gens || [], s = "", i, X = [610, 190, 1030], H = [400, 300, 220], T = [2.5, 1.3, .4], R = [190, 150, 130], r = ""; if (g.length === 1) T[0] = .4; else if (g.length === 2) T[1] = .4;
      for (i = 2; i >= 0; i--) if (g[i]) s += '<div class="pl-marche m' + i + '" style="left:' + X[i] + "px;height:" + H[i] + "px;" + retard(T[i]) + '"><div class="pl-bloc" style="border-top-color:' + g[i].teinte + '">' + (i + 1) + '</div><div class="pl-qui" style="bottom:' + (H[i] + 12) + "px;" + retard(T[i] + .35) + '">' + portrait(g[i], R[i]) + "<b>" + propre(g[i].nom) + "</b>" + (g[i].detail ? "<small>" + propre(g[i].detail) + "</small>" : "") + "</div></div>";
      for (i = 3; i < g.length && i < 12; i++) r += "<span>" + (i + 1) + ". " + propre(g[i].nom) + "</span>";
      poser('<div class="pl-faisceau" style="' + retard(T[0]) + '"></div>' + s + '<div class="pl-gagne" style="' + retard(T[0] + .5) + '">' + propre(v.titre) + "</div>" + (r || v.pied ? '<div class="pl-reste" style="' + retard(T[0] + 1) + '">' + (r || propre(v.pied)) + "</div>" : "") + (calme ? "" : confettis([o.teinte, "#fff", g[0] ? g[0].teinte : "#fff"])));
    }
    function bande(v) { taille(); clearTimeout(finBande); bas.innerHTML = '<i style="background:' + (v.teinte || o.teinte) + '"></i><b>' + propre(v.titre) + "</b>" + (v.detail ? "<span>" + propre(v.detail) + "</span>" : ""); bas.style.display = "none"; void bas.offsetWidth; bas.style.display = "block"; finBande = setTimeout(function () { bas.style.display = "none"; }, v.duree || 3200); }
    return { volet: volet, presenter: presenter, podium: podium, bande: bande, fermer: fermer, occupe: function () { return ouvert; }, taille: taille };
  }
  // Un nombre qui monte jusqu'à sa valeur : Plateau.compter(element, 0, 1250, 900, function (n) { return n + " €"; })
  function compter(e, de, a, ms, dire) { var t0 = +new Date(); dire = dire || String; if (sobre()) { e.textContent = dire(a); return; } (function tour() { var q = Math.min(1, (+new Date() - t0) / ms); e.textContent = dire(Math.round(de + (a - de) * (1 - Math.pow(1 - q, 3)))); if (q < 1) setTimeout(tour, 33); })(); }
  return { creer: creer, compter: compter, propre: propre, lumieres: lumieres };
})();
