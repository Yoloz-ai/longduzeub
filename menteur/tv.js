// L'écran TV du « Menteur » : celui qui raconte sous le projecteur, les votes qui tombent, puis la vérité. ES5, pour les vieilles TV.
// Il ne reçoit que l'état public : ni la question avant le récit, ni les votes avant la fin.
(function () {
  "use strict";
  var t = null, coupe = false, vu = "", etape = "", depuis = 0, poses = -1, salle = false;
  var COULEURS = ["#c8414f", "#2f7de1", "#2f8f4e", "#8a4be0", "#c46a12", "#0f8a94", "#c2368a", "#6b7390"];
  var FAIT = '<i class="badge"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#2aa866"/><path d="M6 12.500l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function gens() { return t.phase === "jeu" && t.etat.gens || t.gens || []; }
  function trouver(l, id) { for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function nom(id) { var f = trouver(t.gens || [], id) || trouver(gens(), id); return f ? f.pseudo : "?"; }
  function photo(id) { var f = trouver(t.gens || [], id); return f && /^data:image\/|^https:\/\//.test(f.photo || "") ? f.photo : ""; }
  function couleur(id) { var i, l = gens(); for (i = 0; i < l.length - 1 && l[i].id !== id; i++) {} return COULEURS[i % COULEURS.length]; }
  function rond(id) { var f = photo(id); return f ? '<span class="rond" style="background-image:url(&quot;' + esc(f) + '&quot;)"></span>' : '<span class="rond" style="background-color:' + couleur(id) + '">' + esc(nom(id).charAt(0).toUpperCase()) + "</span>"; }
  function visages(l, faits) { var s = "", i, petit = l.length > 7; for (i = 0; i < l.length; i++) s += '<span class="tete">' + rond(l[i].id) + (faits && faits.indexOf(l[i].id) >= 0 ? FAIT : "") + '<span class="nom">' + esc(nom(l[i].id)) + "</span></span>"; return '<div class="gens' + (petit ? " petits" : "") + '">' + s + "</div>"; }
  function lui(e, mot) { return '<div class="lui">' + rond(e.menteur) + "<b>" + esc(nom(e.menteur)) + "</b>" + (mot ? "<p>" + mot + "</p>" : "") + "</div>"; }
  function votants(e) { var l = [], i; for (i = 0; i < e.gens.length; i++) if (e.gens[i].id !== e.menteur) l.push(e.gens[i]); return l; }
  function phrases(e) { var s = "", i; for (i = 0; i < 3; i++) s += '<div class="phrase"><i>' + (i + 1) + "</i>" + esc(e.phrases[i]) + "</div>"; return s; }
  function serre(e) { var i, n = 0; if (e.phrases) for (i = 0; i < 3; i++) n = Math.max(n, e.phrases[i].length); return n > 45 ? " serre" : ""; }

  /* ---------- Le verdict : les votes un par un, le suspense, la vérité ---------- */
  // Le même calcul est dans jeu.js (attenteTV) : les téléphones attendent la TV.
  function verdict(e, temps) {
    var l = [], k, i, pas, n, fini, trois = !!e.phrases, piles = trois ? ["", "", ""] : ["", ""], compte = trois ? [0, 0, 0] : [0, 0], s = "", bon = trois ? e.bluff : e.bluff ? 1 : 0, trompes = 0, c, bas;
    for (k in e.votes) l.push(k); l.sort(); pas = Math.min(500, 4000 / Math.max(1, l.length)); n = Math.min(l.length, Math.floor(temps / pas)); fini = temps >= l.length * pas + 1700;
    if (n !== poses && poses < 1000) { if (n > 0 && poses >= 0) Sons.jouer("pop", { vitesse: 1 + n * .04 }); poses = n; }
    if (n === l.length && poses < 1000 && temps >= l.length * pas + 200) { poses = 1000; Sons.jouer("suspense"); }
    if (fini && poses !== 2000) { poses = 2000; Sons.jouer("revele"); }
    for (i = 0; i < l.length; i++) { k = trois ? e.votes[l[i]] : e.votes[l[i]] ? 1 : 0; if (k !== bon) trompes++; if (i < n) { compte[k]++; piles[k] += '<span class="jeton"' + (i === n - 1 && !fini && poses < 1000 ? "" : ' style="animation:none"') + ">" + rond(l[i]) + (e.surs && e.surs.indexOf(l[i]) >= 0 ? "<u>sûr</u>" : "") + "</span>"; } }
    for (i = 0; i < piles.length; i++) {
      c = fini ? i === bon ? trois ? " fausse" : " juste" : trois ? " vraie" : " rate" : poses === 1000 ? " tremble" : "";
      s += trois ? '<div class="phrase' + c + '"><i>' + (i + 1) + "</i>" + esc(e.phrases[i]) + '<span class="jetons">' + piles[i] + "</span></div>" : '<div class="camp ' + (i ? "f" : "v") + c + '"><h2>' + (i ? "Bluff" : "Vérité") + "</h2><strong>" + (compte[i] || "") + "</strong>" + piles[i] + "</div>";
    }
    bas = !fini ? n < l.length ? "Les votes tombent…" : "Alors ?" : !l.length ? "Personne n'a voté" : !trompes ? "Personne ne s'est fait avoir" : trompes === l.length ? esc(nom(e.menteur)) + " a trompé tout le monde" : esc(nom(e.menteur)) + " a trompé " + trompes + (trompes > 1 ? " personnes sur " : " personne sur ") + l.length;
    return { cle: fini ? "r" : poses === 1000 ? "s" : "v" + n, titre: fini ? trois ? "Le mensonge, c'était la " + (bon + 1) : e.bluff ? "C'était du bluff !" : "C'était la vérité !" : "", bas: bas, html: '<div class="milieu' + serre(e) + '">' + s + "</div>" };
  }
  function bilan(e, id) { var n = 0, i, k, h; for (i = 0; i < e.histoire.length; i++) { h = e.histoire[i]; if (h.de === id) for (k in h.votes) if (h.votes[k] !== h.bluff) n++; } return n; }
  function rang(e) { return e.gens.slice().sort(function (a, b) { return e.points[b.id] - e.points[a.id]; }); }
  function contenu(e, temps) {
    var l, s = "", i, n;
    if (e.phase === "choix") return { question: "<small>Au tour de</small>" + esc(nom(e.menteur)), bas: e.mode === "trois" ? "Deux vérités, un mensonge" : "Personne d'autre ne voit sa question", html: '<div class="milieu grand">' + lui(e, e.mode === "trois" ? "écrit trois phrases, dont une fausse…" : "choisit : vérité ou bluff ?") + "</div>" };
    if (e.phase === "recit") return { bas: e.faits.length + (e.faits.length > 1 ? " votes" : " vote") + " sur " + votants(e).length, html: '<div class="milieu' + serre(e) + '">' + (e.phrases ? phrases(e) : (e.reponse && e.reponse.length > 60 ? "" : lui(e, e.reponse ? "" : "Vérité ou bluff ? Cuisinez-le, puis votez.")) + (e.reponse ? '<div class="reponse">« ' + esc(e.reponse) + " »</div>" : "")) + visages(votants(e), e.faits) + "</div>" };
    if (e.phase === "verdict") return verdict(e, temps);
    if (temps < 8000 && e.gagnants.length === 1) return { cle: "podium", bas: "", podium: true };
    for (i = 0, l = rang(e); i < l.length; i++) { n = bilan(e, l[i].id); s += '<div class="score' + (e.gagnants.indexOf(l[i].id) >= 0 ? " gagne" : "") + '">' + rond(l[i].id) + "<b>" + esc(nom(l[i].id)) + "</b><small>" + (n ? "A trompé " + n + (n > 1 ? " personnes" : " personne") : "N'a trompé personne") + "</small><i>" + e.points[l[i].id] + "</i></div>"; }
    return { cle: "liste", bas: "", entree: true, html: '<div class="milieu gens' + (l.length > 8 ? " court" : "") + '">' + s + "</div>" };
  }
  function attente() {
    return '<div class="milieu attente"><img class="logo" src="../commun/objets/menteur.png" alt=""><p>Sur ton téléphone, ouvre Le menteur et entre ce code</p><span class="code">' + esc(t.code) + "</span>" + visages(t.gens || []) + "</div>";
  }

  /* ---------- Le déroulé de jeu télé (voir ../tele/scene.js) ---------- */
  Scene.teinte = "#d9bdf5"; Scene.sons = { generique: "suspense", joueur: "pop", bande: "glisse", podium: "suspense" };
  // Rien n'est annoncé sur une TV rechargée en pleine partie : `avant` est alors vide, et la salle n'a pas été vue.
  function annoncer(e, avant) {
    var l = [], i, g, neuve = salle; salle = false; function tour() { Scene.bande("Au tour de " + nom(e.menteur), "Histoire " + (e.tour + 1) + " sur " + e.total); }
    if (e.phase !== "choix") return Scene.arreter();
    if (neuve) {
      for (i = 0; i < e.gens.length; i++) { g = e.gens[i]; l.push({ nom: nom(g.id), photo: photo(g.id), couleur: couleur(g.id) }); }
      return Scene.generique({ titre: "Le menteur", sous: e.mode === "trois" ? "Deux vérités, un mensonge" : "Une histoire. Vraie ou inventée ?", image: "../commun/photos/menteur.jpg" }, function () { Scene.joueurs(l, tour); });
    }
    if (avant) tour();
  }
  function podium(e) { var l = rang(e).slice(0, 3), r = [], i; for (i = 0; i < l.length; i++) r.push({ nom: nom(l[i].id), photo: photo(l[i].id), couleur: couleur(l[i].id), points: e.points[l[i].id] }); Scene.podium($("scene"), r); }

  function texte(id, x) { var e = $(id); if (e.innerHTML !== x) e.innerHTML = x; }
  function battre() {
    if (!t) return; var e = t.etat, c, cle, x, q, h = +new Date(), reste, m = $("minuteur");
    if (t.phase !== "jeu" || !e || !e.phase) { salle = true; cle = "attente" + JSON.stringify(t.gens); if (cle !== vu) { vu = cle; etape = ""; Scene.arreter(); document.body.className = "debut"; texte("numero", ""); texte("minuteur", ""); texte("question", ""); texte("bas", ""); $("scene").innerHTML = attente(); } return; }
    c = [e.id, e.tour, e.phase].join(".");
    if (c !== etape) { // une page rouverte pendant le verdict montre tout de suite la réponse
      annoncer(e, etape); depuis = etape ? h : 0; etape = c; poses = depuis ? -1 : 2000; if (e.phase === "choix") Sons.jouer("papier"); if (e.phase === "recit") Sons.jouer("carte"); if (e.phase === "fin") Sons.fin(e.id);
    }
    x = contenu(e, h - depuis); cle = c + (x.cle || e.faits.join()) + JSON.stringify(t.gens);
    if (cle !== vu) {
      vu = cle; document.body.className = e.phase === "fin" ? "fin" : ""; if (x.podium) podium(e); else $("scene").innerHTML = x.html; if (x.entree) { Scene.entree($("scene").firstChild, 70); if (e.gagnants.length > 1) Scene.confettis(); }
      texte("numero", e.phase === "fin" ? "" : e.tour + 1 + " / " + e.total);
      q = e.phase === "fin" ? "<small>Classement</small>" + (e.gagnants.length === 1 ? "Personne ne ment mieux que " + esc(nom(e.gagnants[0])) : e.gagnants.length ? "Égalité" : "Aucun point, aucun menteur") : x.question || "<small" + (x.titre ? ' class="une"' : "") + ">" + (x.titre && !e.phrases ? esc(e.question) : esc(nom(e.menteur)) + " raconte") + "</small>" + (x.titre || esc(e.question));
      texte("question", q.replace(/ ([?!:;])/g, "\u00a0$1").replace(/-/g, "-\u2060")); $("question").className = x.titre ? "" : (e.question || "").length > 90 ? "longue tres" : (e.question || "").length > 60 ? "longue" : "";
    }
    texte("bas", coupe ? "Plus de réseau. La TV réessaie…" : x.bas);
    reste = e.phase === "recit" && e.finA ? Math.max(0, Math.ceil((e.finA - t.maintenant()) / 1000)) : null;
    texte("minuteur", reste === null ? "" : Math.floor(reste / 60) + ":" + ("0" + reste % 60).slice(-2)); m.className = reste !== null && reste <= 10 ? "presse" : ""; if (reste !== null) Sons.decompte(c, reste);
  }
  t = TeleTV.ouvrir({ jeu: "menteur", etat: function () { setTimeout(battre, 0); }, gens: function () { setTimeout(battre, 0); }, message: function () {}, lien: function (l) { coupe = l === "coupe"; } });
  if (!t) return; battre(); setInterval(battre, 100);
})();
