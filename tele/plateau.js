// Le plateau de jeu télé, commun aux écrans TV des jeux de questions : lumières, cartons entre deux étapes, projecteur, confettis, compteurs.
// ES5, sans grid ni variables CSS, pour les vieux navigateurs de TV. Seuls transform et opacity bougent.
//   Plateau.monter(scene, { fond: "#12060f", teinte: "#74205f", vif: "#efc36a" })   une fois ; scene : la boîte de 1600 x 900
//   Plateau.carton(cle, titre, sous, { vite: true })   un carton plein écran, une seule fois par clé. Rend sa durée en ms (0 s'il a déjà été vu).
//   Plateau.candidats(cle, titre, joueurs, tete)       l'ouverture : le nom du jeu, puis les joueurs un par un. tete(parent, joueur, x, y, taille)
//   Plateau.projecteur(x, y, taille)  éclaire un endroit ; sans argument, l'éteint.     Plateau.ambiance("calme" | "tendu" | "fete")
//   Plateau.eclair(couleur)   Plateau.confettis()   Plateau.trembler()   Plateau.compter(element, depart, arrivee, ms, ecrire)
var Plateau = (function () {
  "use strict";
  var scene, fond, avant, rond, couleurs, vus = {}, premier = true, calme = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  function boite(classe, parent, style, texte) { var e = document.createElement("div"); e.className = classe; if (style) e.style.cssText = style; if (texte != null) e.appendChild(document.createTextNode(texte)); if (parent) parent.appendChild(e); return e; }
  function retard(e, s) { e.style.webkitAnimationDelay = e.style.animationDelay = s + "s"; return e; }
  function bouger(e, t) { e.style.webkitTransform = t; e.style.transform = t; }
  function apres(e, ms) { setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, ms); }

  function monter(s, c) {
    if (fond) return; scene = s; couleurs = c; var i, e, p = scene.parentNode;
    fond = boite("pl pl-fond", null, "background:" + c.fond); p.insertBefore(fond, scene); boite("pl-lueur", fond, "background:radial-gradient(closest-side," + c.teinte + ",transparent)");
    for (i = 0; i < 5; i++) { e = boite("pl-faisceau f" + i, fond, "left:" + (10 + i * 20) + "%"); boite("", e, "background:linear-gradient(" + c.vif + ",transparent 78%)"); }
    boite("pl-sol", fond, "background:radial-gradient(closest-side," + c.teinte + ",transparent)");
    for (i = 0; i < 16; i++) { e = boite("pl-poussiere", fond, "left:" + (i * 37 % 100) + "%;background:" + c.vif); retard(e, -i * 1.7); }
    rond = boite("pl-rond", fond, "background:radial-gradient(closest-side,rgba(255,255,255,.3),rgba(255,255,255,.08) 70%,transparent)");
    avant = boite("pl pl-avant", p); // par-dessus la scène, sans gêner les mises à jour de l'écran du jeu
  }
  function ambiance(a) { if (fond && fond.getAttribute("data-a") !== a) fond.setAttribute("data-a", a); }
  // x et y dans la scène de 1600 x 900.
  function projecteur(x, y, t) {
    if (!rond) return; if (x == null) { rond.style.opacity = 0; return; } var r = scene.getBoundingClientRect(), k = r.width / 1600, l = (t || 400) * k;
    rond.style.width = rond.style.height = "200px"; rond.style.opacity = 1; bouger(rond, "translate(" + (r.left + x * k - 100) + "px," + (r.top + y * k - 100) + "px) scale(" + l / 200 + ")");
  }
  // Une TV allumée en cours de partie ne rejoue pas ce qu'elle a manqué : le premier carton est sauté si le jeu le demande.
  function deja(cle) { if (vus[cle]) return true; vus[cle] = 1; return calme; }
  function carton(cle, titre, sous, o) {
    if (!avant || deja(cle)) return 0; o = o || {}; var duree = o.vite ? 1500 : 2300, c = boite("pl-carton" + (o.vite ? " vite" : ""), avant), i, m, b, l, k = 0;
    for (i = 0; i < 4; i++) { b = boite("pl-bande b" + i, c, "background:" + (i % 2 ? couleurs.fond : couleurs.teinte)); }
    b = boite("pl-titre", c); l = String(titre).split(" "); b.style.fontSize = Math.min(13, 118 / Math.max(6, titre.length)) + "em";
    for (i = 0; i < l.length; i++) { if (i) b.appendChild(document.createTextNode(" ")); m = boite("pl-mot", b, null, l[i]); retard(m, .32 + k++ * .07); }
    if (sous) retard(boite("pl-sous", c, "color:" + couleurs.vif, sous), .55); boite("pl-trait", c, "background:" + couleurs.vif);
    apres(c, duree); return duree;
  }
  function candidats(cle, titre, joueurs, tete) {
    if (!avant || deja(cle)) return 0; var c = boite("pl-carton pl-candidats", avant), i, n = joueurs.length, pas = Math.min(230, 1480 / Math.max(1, n)), t = Math.min(170, pas - 24), z, b, duree = 2600 + n * 130;
    for (i = 0; i < 4; i++) boite("pl-bande b" + i, c, "background:" + (i % 2 ? couleurs.fond : couleurs.teinte));
    z = boite("pl-zone", c); bouger(z, "scale(" + scene.getBoundingClientRect().width / 1600 + ")"); b = boite("pl-nom", z, null, titre); b.style.fontSize = Math.min(130, 2500 / titre.length) + "px";
    for (i = 0; i < n; i++) { b = retard(boite("pl-candidat", z, "left:" + (800 + (i - (n - 1) / 2) * pas - pas / 2) + "px;width:" + pas + "px"), .5 + i * .13); tete(b, joueurs[i], (pas - t) / 2, 0, t); boite("pl-pseudo", b, "top:" + (t + 14) + "px", joueurs[i].pseudo); }
    c.style.webkitAnimationDelay = c.style.animationDelay = (duree - 450) / 1000 + "s"; apres(c, duree); return duree;
  }
  function eclair(c) { if (!avant || calme) return; apres(boite("pl-eclair", avant, "background:" + (c || "#fff")), 700); }
  function trembler() { if (calme || !scene) return; var p = scene.parentNode; p.className = p.className.replace(/ ?pl-tremble/g, ""); p.offsetWidth; p.className += " pl-tremble"; setTimeout(function () { p.className = p.className.replace(/ ?pl-tremble/g, ""); }, 700); }
  function confettis() {
    if (!avant || calme) return; var z = boite("pl-confettis", avant), i, e, l = [couleurs.vif, "#ffffff", couleurs.clair || couleurs.vif, "#5fd0c5", "#f2647c"], cote;
    for (i = 0; i < 70; i++) { cote = i % 2; e = boite("pl-papier " + (cote ? "d" : "g"), z, "background:" + l[i % 5] + ";top:" + (55 + Math.random() * 35) + "%;" + (cote ? "right" : "left") + ":" + Math.random() * 8 + "%;width:" + (8 + Math.random() * 12) + "px"); e.style.webkitAnimationDuration = e.style.animationDuration = 2.4 + Math.random() * 2.6 + "s"; retard(e, Math.random() * 1.1); bouger(e, "rotate(" + Math.random() * 360 + "deg)"); if (i % 3 === 0) e.className += " haut"; }
    apres(z, 7000);
  }
  function compter(e, a, b, ms, dire) {
    var t0 = +new Date(); dire = dire || String; if (calme || a === b) { ecrire(dire(b)); return; }
    function ecrire(t) { if (!e.firstChild) e.appendChild(document.createTextNode(t)); else if (e.firstChild.nodeValue !== t) e.firstChild.nodeValue = t; }
    (function pas() { var p = Math.min(1, (new Date() - t0) / ms); ecrire(dire(Math.round(a + (b - a) * (1 - Math.pow(1 - p, 3))))); if (p < 1 && e.parentNode) setTimeout(pas, 33); })();
  }

  /* ---- Petits outils pour dessiner un écran, repris par les jeux qui le veulent */
  var O = {
    d: function (parent, classe, x, y, l, h, texte, taille) { var e = boite(classe || "", parent, null, texte), s = e.style; if (x != null) s.left = x + "px"; if (y != null) s.top = y + "px"; if (l != null) s.width = l + "px"; if (h != null) s.height = h + "px"; if (taille) s.fontSize = taille + "px"; return e; },
    texte: function (p, classe, x, y, l, t, taille) { return O.d(p, "t " + classe, x, y, l, Math.ceil(taille * 1.25), t, taille); },
    // Un texte centré, à la plus grande taille qui tient dans n lignes.
    mots: function (p, c, x, y, l, h, t, n, max) { var e = O.d(p, "mots " + c, x, y, l, h), s = document.createElement("span"); s.appendChild(document.createTextNode(t)); s.style.fontSize = Math.max(26, Math.min(max, Math.floor(l * n / ((t.length + 6 * (n - 1)) * .56)))) + "px"; e.appendChild(s); return e; },
    tete: function (p, j, x, y, l) { var e = O.d(p, "tete", x, y, l, l), i; e.style.lineHeight = l + "px"; e.style.fontSize = l * .46 + "px"; if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = document.createElement("img"); i.alt = ""; i.src = j.photo; e.appendChild(i); } else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase())); return e; },
    classe: function (e, c, oui) { var a = " " + e.className + " ", y = a.indexOf(" " + c + " ") >= 0; if (oui && !y) e.className += " " + c; else if (!oui && y) e.className = a.replace(" " + c + " ", " ").replace(/^ +| +$/g, ""); },
    ecrire: function (e, t) { t = String(t); if (!e.firstChild) e.appendChild(document.createTextNode(t)); else if (e.firstChild.nodeValue !== t) e.firstChild.nodeValue = t; },
    bouger: bouger,
    liste: function (l) { return l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || ""; }
  };

  var k, regles = [
    ".pl{position:fixed;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none}.pl-avant{z-index:50}.pl div{position:absolute}",
    ".pl-lueur{left:-10%;top:-60%;width:120%;height:150%;opacity:.55}.pl-sol{left:-15%;bottom:-34%;width:130%;height:62%;opacity:.5}",
    ".pl-faisceau{top:-12%;width:26vw;height:125%;margin-left:-13vw;@-transform-origin:50% 0;opacity:.13;@-transition:opacity 1s;@-animation:pl-balaie 13s ease-in-out infinite alternate}.pl-faisceau div{left:0;top:0;right:0;bottom:0;-webkit-clip-path:polygon(47% 0,53% 0,100% 100%,0 100%);clip-path:polygon(47% 0,53% 0,100% 100%,0 100%)}",
    ".f1{@-animation-duration:17s;@-animation-delay:-6s}.f2{@-animation-duration:11s;@-animation-delay:-3s}.f3{@-animation-duration:19s;@-animation-delay:-9s}.f4{@-animation-duration:15s;@-animation-delay:-12s}",
    "[data-a=tendu] .pl-faisceau{opacity:.05}[data-a=fete] .pl-faisceau{opacity:.3;@-animation-duration:3.2s}[data-a=tendu] .pl-lueur{@-animation:pl-pouls 1.1s ease-in-out infinite alternate}",
    ".pl-poussiere{bottom:-4%;width:5px;height:5px;border-radius:50%;opacity:0;@-animation:pl-monte 27s linear infinite}",
    ".pl-rond{left:0;top:0;border-radius:50%;opacity:0;@-transition:-webkit-transform .9s cubic-bezier(.3,1.2,.4,1),transform .9s cubic-bezier(.3,1.2,.4,1),opacity .5s}",
    ".pl-carton{left:0;top:0;right:0;bottom:0;font-size:1vw;color:#fff;text-align:center}.pl-bande{top:-5%;height:110%;width:34%;@-transform:translateX(-160vw) skewX(-14deg);@-animation:pl-bande 2.3s cubic-bezier(.7,0,.2,1) both}.vite .pl-bande{@-animation-duration:1.5s}",
    ".b0{left:-9%}.b1{left:18%;@-animation-delay:.05s}.b2{left:45%;@-animation-delay:.1s}.b3{left:72%;width:42%;@-animation-delay:.15s}",
    ".pl-titre{left:4%;right:4%;top:50%;@-transform:translateY(-60%);font-weight:700;letter-spacing:-.04em;line-height:1;white-space:nowrap;@-animation:pl-sort .3s 1.95s both}.vite .pl-titre{@-animation-delay:1.15s}.pl .pl-mot{position:relative;display:inline-block;@-animation:pl-tombe .5s cubic-bezier(.2,1.4,.4,1) both}",
    ".pl-sous{left:0;right:0;top:63%;font-size:3.1em;font-weight:600;@-animation:pl-passe 1.6s both}.vite .pl-sous{@-animation-duration:.85s}.pl-trait{left:35%;width:30%;top:60.500%;height:.45em;border-radius:1em;@-animation:pl-trait 2.1s cubic-bezier(.3,1,.3,1) both}.vite .pl-trait{@-animation-duration:1.35s}",
    ".pl-candidats{@-animation:pl-fond .45s both}.pl-candidats .pl-bande{@-animation:pl-ouvre .7s cubic-bezier(.3,1,.3,1) both}.pl-zone{left:50%;top:50%;width:1600px;height:900px;margin:-450px 0 0 -800px}.pl-nom{left:0;width:1600px;top:190px;font-weight:700;letter-spacing:-.045em;line-height:1.1;@-animation:pl-tombe .6s .25s cubic-bezier(.2,1.4,.4,1) both}",
    ".pl-candidat{top:450px;height:240px;@-animation:pl-entre .6s cubic-bezier(.2,1.4,.4,1) both}.pl-candidat>:first-child{border-radius:50%;box-shadow:0 0 0 6px #fff,0 18px 40px rgba(0,0,0,.5)}.pl-pseudo{left:2px;right:2px;font-size:32px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".pl-eclair{left:0;top:0;right:0;bottom:0;opacity:0;@-animation:pl-eclair .6s ease-out}.pl-confettis{left:0;top:0;right:0;bottom:0}.pl-papier{height:22px;border-radius:3px;opacity:0;@-animation:pl-jet 3s cubic-bezier(.15,.7,.5,1) both}.pl-papier.d{@-animation-name:pl-jetd}.pl-papier.haut{height:12px;@-animation-timing-function:cubic-bezier(.1,.9,.5,1)}",
    ".pl-tremble{@-animation:pl-tremble .6s linear}",
    "@K pl-balaie{from{@-transform:rotate(-24deg)}to{@-transform:rotate(24deg)}}", "@K pl-pouls{to{opacity:.9}}",
    "@K pl-monte{0%{opacity:0;@-transform:none}15%{opacity:.5}85%{opacity:.35}100%{opacity:0;@-transform:translate(6vw,-108vh)}}",
    "@K pl-bande{0%{@-transform:translateX(-160vw) skewX(-14deg)}22%,76%{@-transform:translateX(0) skewX(-14deg)}100%{@-transform:translateX(170vw) skewX(-14deg)}}",
    "@K pl-ouvre{0%{@-transform:translateX(-160vw) skewX(-14deg)}100%{@-transform:translateX(0) skewX(-14deg)}}", "@K pl-fond{from{opacity:1}to{opacity:0}}",
    "@K pl-tombe{from{@-transform:translateY(-70px) scale(1.5);opacity:0}}", "@K pl-entre{from{@-transform:translateY(120px) scale(.3);opacity:0}}", "@K pl-sort{from{opacity:1}to{opacity:0}}",
    "@K pl-passe{0%,100%{opacity:0}20%,80%{opacity:1}}", "@K pl-trait{0%{@-transform:scaleX(0)}30%,82%{@-transform:scaleX(1);opacity:1}100%{@-transform:scaleX(1);opacity:0}}",
    "@K pl-eclair{0%{opacity:.85}100%{opacity:0}}",
    "@K pl-jet{0%{opacity:1;@-transform:translate(0,0) rotate(0)}45%{opacity:1;@-transform:translate(32vw,-62vh) rotate(520deg)}100%{opacity:0;@-transform:translate(46vw,55vh) rotate(1300deg)}}",
    "@K pl-jetd{0%{opacity:1;@-transform:translate(0,0) rotate(0)}45%{opacity:1;@-transform:translate(-32vw,-70vh) rotate(-520deg)}100%{opacity:0;@-transform:translate(-44vw,50vh) rotate(-1300deg)}}",
    "@K pl-tremble{10%,50%,90%{@-transform:translate(-14px,8px) rotate(-.4deg)}30%,70%{@-transform:translate(14px,-8px) rotate(.4deg)}}",
    "@media(prefers-reduced-motion:reduce){.pl *,.pl-tremble{-webkit-animation:none!important;animation:none!important}}"
  ], css = "";
  // Chaque règle est écrite pour les navigateurs récents et pour ceux qui demandent encore -webkit-.
  function nette(r) { return r.replace(/@-([a-z-]+):([^;}]+)/g, "-webkit-$1:$2;$1:$2"); }
  for (k = 0; k < regles.length; k++) css += regles[k].indexOf("@K") === 0 ? nette(regles[k]).replace("@K", "@-webkit-keyframes") + nette(regles[k]).replace("@K", "@keyframes") : nette(regles[k]);
  var feuille = document.createElement("style"); feuille.appendChild(document.createTextNode(css)); document.head.appendChild(feuille);
  return { monter: monter, ambiance: ambiance, projecteur: projecteur, carton: carton, candidats: candidats, eclair: eclair, trembler: trembler, confettis: confettis, compter: compter, outils: O };
})();
