// L'écran TV de « Chasse photo » : le défi, les photos en diaporama pendant le vote, les résultats et l'album. Écrit en ES5.
// Les photos ne sont pas dans l'état : la TV les demande une par une à l'hôte (message « veux ») et les garde en mémoire.
(function () {
  "use strict";
  var PHOTO = 5000; // durée de chaque photo du diaporama
  var CATEGORIES = ["La plus drôle", "La plus belle", "La plus gênante"];
  var racine = document.getElementById("tv"), t = null, carre = "", vue = null, cle = "", debut = 0, ici = -1;
  var photos = {}, morceaux = {}, voulue = "", demande = 0;

  function el(classe, texte, parent, nom) { var e = document.createElement(nom || "div"); if (classe) e.className = classe; if (texte != null) e.appendChild(document.createTextNode(texte)); if (parent) parent.appendChild(e); return e; }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function gens(id) { var i, l = t ? t.gens : []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; l = t && t.etat.gens || []; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return { pseudo: "?" }; }
  function noms(ids) { var l = [], i; for (i = 0; i < ids.length; i++) l.push(gens(ids[i]).pseudo); return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
  function pl(n, m) { return n + " " + m + (n > 1 && m !== "voix" ? "s" : ""); }
  function avatar(id, taille, parent) {
    var j = gens(id), e = el("rond", null, parent), c = j.style && j.style.contour, i;
    e.style.width = e.style.height = e.style.lineHeight = taille + "rem"; e.style.fontSize = taille * .46 + "rem"; if (/^[a-z0-9-]{1,30}$/.test(c || "")) e.className += " contour-" + c;
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(j.photo || "")) { i = el("", null, e, "img"); i.alt = ""; i.src = j.photo; } else e.appendChild(document.createTextNode((j.pseudo || "?").charAt(0).toUpperCase()));
    return e;
  }

  /* ---------- Photos ---------- */
  // Le même codage que dans images.js : 15 bits par caractère, à partir de U+3400.
  function decoder(texte) {
    var k = texte.indexOf(":"), n = Math.min(Number(texte.slice(0, k)) || 0, 200000), r = new Uint8Array(n), sac = 0, bits = 0, j = 0, i;
    for (i = k + 1; i < texte.length && j < n; i++) { sac = sac << 15 | texte.charCodeAt(i) - 0x3400 & 32767; bits += 15; while (bits >= 8 && j < n) { bits -= 8; r[j++] = sac >> bits & 255; } sac &= (1 << bits) - 1; }
    return URL.createObjectURL(new Blob([r], { type: "image/jpeg" }));
  }
  function recevoir(m) {
    var d = m.data, l, i; if (m.type !== "photo" || !d || photos[d.id] || !(d.n >= 1 && d.n <= 20)) return;
    l = morceaux[d.id] || (morceaux[d.id] = []); l[d.i] = d.d; for (i = 0; i < d.n; i++) if (typeof l[i] !== "string") return;
    delete morceaux[d.id]; try { photos[d.id] = decoder(l.join("")); } catch (e) { return; }
    voulue = ""; demander(); ici = -1; battre();
  }
  function utiles(e) {
    var l = [], i; if (e.phase === "vote") l = e.photos.slice();
    for (i = 0; i < (e.resultats || []).length; i++) if (e.phase === "resultat") l.push(e.resultats[i].photo);
    for (i = 0; i < (e.album || []).length; i++) l.push(e.album[i].photo);
    return l;
  }
  function demander() {
    if (!t || !t.etat || !t.etat.phase) return; var l = utiles(t.etat), i, x = +new Date();
    if (voulue && !photos[voulue] && x - demande < (t.lent ? 16000 : 5000)) return;
    // Celle qui n'est pas arrivée repasse après les autres.
    for (i = 0; i < l.length; i++) if (!photos[l[i]] && l[i] !== voulue) break; if (i === l.length) { if (!voulue || photos[voulue] || l.indexOf(voulue) < 0) { voulue = ""; return; } } else voulue = l[i];
    demande = x; t.envoyer("hote", "veux", { photo: voulue });
  }
  function oublier() { for (var k in photos) URL.revokeObjectURL(photos[k]); photos = {}; morceaux = {}; voulue = ""; }
  function poser(cadre, id) {
    vider(cadre); if (!photos[id]) return el("attente", "La photo arrive…", cadre);
    var i = el("entre", null, cadre, "img"); i.alt = ""; i.src = photos[id];
  }

  /* ---------- Les vues ---------- */
  function nouvelle(classe) { vider(racine); vue = el("vue " + (classe || ""), null, racine); ici = -1; debut = +new Date(); return vue; }
  function texteDefi(e) { return e.defi.charAt(0).toUpperCase() + e.defi.slice(1); }
  function salle() {
    var v = nouvelle(), i, l = t.gens, o = el("salle-objet", null, v), im = el("", null, o, "img"), g, taille = l.length > 9 ? 5 : 7; im.alt = ""; im.src = "../commun/objets/chasse-photo.png";
    el("salle-titre", "Chasse photo", v); el("salle-aide", "Scanne le carré, ou ouvre Chasse photo et entre ce code.", v); el("salle-code", t.code, v); el("salle-carre", null, v).innerHTML = carre;
    g = el("salle-gens", null, v); for (i = 0; i < l.length; i++) avatar(l[i].id, taille, g); el("salle-nombre", l.length ? pl(l.length, "joueur") : "En attente des joueurs", v);
  }
  function chasse(e) {
    var v = nouvelle(e.equipes ? "par-equipes" : ""), b, i, q; el("haut", "Défi " + e.numero + " sur " + e.total, v); el("sur", e.equipes ? "Par équipes, photographiez" : "Photographie", v);
    el("", e.defi, el("texte" + (e.defi.length > 48 ? " long" : ""), null, v)); v.temps = el("temps", "", v); b = el("barre", null, v); v.barre = el("", null, b); v.compte = el("compte", "", v);
    if (e.equipes) { q = el("equipes", null, v); for (i = 0; i < e.equipes.length; i++) el("", noms(e.equipes[i]), q, "span"); }
  }
  function vote(e) {
    var v = nouvelle(), c; v.cadre = el("cadre", null, v); c = el("cote", null, v); el("", "Défi " + e.numero + " sur " + e.total, c, "small"); el("", texteDefi(e), c, "b"); v.gros = el("gros", "", v); v.bas = el("bas", "", v);
  }
  function resultat(e) {
    var v = nouvelle(), c; if (!e.resultats.length) { el("sur", texteDefi(e), v); el("", "Personne n'a rendu de photo.", el("texte long", null, v)); return; }
    v.cadre = el("cadre", null, v); c = el("cote", null, v); el("", texteDefi(e), c, "small"); v.titre = el("", null, c, "b"); v.laurier = el("", "", c); v.auteurs = el("auteurs", null, v); v.bas = el("bas", "", v);
  }
  function fin(e) {
    var v = nouvelle(), l = e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }), g, i, r;
    el("bravo", !e.gagnants.length ? "Personne n'a marqué" : e.gagnants.length > 2 ? e.gagnants.length + " joueurs à égalité" : e.gagnants.length > 1 ? noms(e.gagnants) + " à égalité" : noms(e.gagnants) + " gagne la chasse", v).style.width = e.album.length ? "44rem" : "92rem";
    g = el("rangs", null, v); for (i = 0; i < l.length && i < 6; i++) { r = el("rang", null, g); avatar(l[i].id, 4.4, r); el("", pl(e.points[l[i].id], "point"), r, "em"); r.appendChild(document.createTextNode(gens(l[i].id).pseudo)); }
    if (e.album.length) { v.cadre = el("album", null, v); v.legende = el("album-texte", "", v); }
  }
  function lauriers(r) { var l = [], i; for (i = 0; r.titres && i < r.titres.length; i++) l.push(i ? CATEGORIES[r.titres[i]].toLowerCase() : CATEGORIES[r.titres[i]]); return l.join(", "); }

  // Appelé quatre fois par seconde : le temps et le diaporama se déduisent de l'état et de l'heure commune.
  function battre() {
    if (!t || !vue || !t.etat || !t.etat.phase || t.phase !== "jeu") return; var e = t.etat, n, k, r, i, l;
    if (e.pause) return;
    if (e.phase === "chasse" && vue.temps) {
      n = Math.max(0, Math.min(e.duree, Math.ceil((e.fin - t.maintenant()) / 1000)));
      vue.temps.firstChild.nodeValue = n ? Math.floor(n / 60) + ":" + (n % 60 < 10 ? "0" : "") + n % 60 : "Terminé !"; vue.barre.style.width = 100 * n / e.duree + "%";
      vue.className = "vue" + (e.equipes ? " par-equipes" : "") + (n <= 20 ? " vite" : ""); Sons.decompte(cle, n); if (!n && !vue.fini) { vue.fini = true; Sons.commun("cloche"); }
      if (e.equipes) { for (i = 0, r = 0; i < e.equipes.length; i++) if (e.faits.indexOf(e.equipes[i][0]) >= 0) r++; l = e.equipes.length; } else { r = e.faits.length; l = e.gens.length; }
      vue.compte.firstChild.nodeValue = r ? pl(r, "photo") + (r > 1 ? " rendues" : " rendue") + " sur " + l : ""; return;
    }
    if (e.phase === "vote" && vue.gros) {
      vue.bas.firstChild.nodeValue = e.faits.length ? e.faits.length + " sur " + e.gens.length + " ont voté" : "Votez sur vos téléphones"; k = Math.floor((+new Date() - debut) / PHOTO) % e.photos.length; if (k === ici) return; ici = k;
      poser(vue.cadre, e.photos[k]); vue.gros.firstChild.nodeValue = k + 1; return;
    }
    if (e.phase === "resultat" && vue.cadre) {
      l = e.resultats; k = Math.floor((+new Date() - debut) / (PHOTO + 1000)) % l.length; if (k === ici) return; ici = k; r = l[k];
      poser(vue.cadre, r.photo); vider(vue.titre); vue.titre.appendChild(document.createTextNode(l.length === 1 ? "La seule photo" : r.gagne && !r.titres ? "La préférée" : r.gagne ? "Élue" : "Photo de"));
      vider(vue.laurier); n = lauriers(r); if (n) el("titre-gagne", n, vue.laurier);
      vider(vue.auteurs); n = r.avec || [r.de]; for (i = 0; i < n.length; i++) avatar(n[i], n.length > 1 ? 6.4 : 9, vue.auteurs); el("", noms(n), vue.auteurs, "p");
      vue.bas.firstChild.nodeValue = pl(r.voix, "voix") + (r.points ? ", +" + pl(r.points, "point") : ""); return;
    }
    if (e.phase === "fin" && vue.legende) { k = Math.floor((+new Date() - debut) / PHOTO) % e.album.length; if (k === ici) return; ici = k; r = e.album[k]; poser(vue.cadre, r.photo); vue.legende.firstChild.nodeValue = texteDefi(r) + ", par " + noms(r.avec || [r.de]); }
  }

  // Le premier appel peut arriver avant que TeleTV.ouvrir ait rendu la main : on attend le tour suivant.
  function dessiner() { setTimeout(function () {
    if (!t) return; var e = t.etat, c, direct;
    if (t.phase !== "jeu" || !e || !e.phase) { if (cle && cle !== "salle") oublier(); cle = "salle"; return salle(); }
    c = [e.id, e.tour, e.phase, !!e.pause].join(); demander();
    if (c === cle) return battre();
    direct = cle !== "salle" && cle; cle = c;
    if (e.pause) { nouvelle(); el("pause", "Pause", vue); return; }
    if (e.phase === "fin") Sons.fin(e.id); else if (direct) Sons.commun({ chasse: "depart", vote: "papier", resultat: "revele" }[e.phase]);
    ({ chasse: chasse, vote: vote, resultat: resultat, fin: fin })[e.phase](e); battre();
  }, 0); }
  function dessinerCarre(code) {
    var q = qrcode(0, "M"), n, x, y, d = ""; q.addData(location.href.replace(/[^\/]*(\?.*)?(#.*)?$/, "") + "?code=" + code); q.make(); n = q.getModuleCount();
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + x + " " + y + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges"><path fill="#1a0d00" d="' + d + '"/></svg>';
  }
  t = TeleTV.ouvrir({ jeu: "chasse-photo", etat: dessiner, message: recevoir, lien: function (l) { document.getElementById("coupure").style.display = l === "coupe" ? "block" : "none"; demander(); },
    gens: function () { if (cle === "salle" || !cle) dessiner(); } });
  if (t) { try { carre = dessinerCarre(t.code); } catch (e) {} dessiner(); setInterval(battre, 250); setInterval(demander, 1000); }
})();
