// Les robots qui jouent tout seuls : ils essaient quelques coups dans leur tête (avec les vraies règles) et gardent le meilleur. ES5.
//   IA.choisir(E, id, force)   force : 0 facile, 1 normale, 2 difficile
var IA = (function () {
  "use strict";
  var ESSAIS = [5, 12, 30], FLOU = [26, 11, 3];
  function auHasard(a, b) { return a + Math.random() * (b - a); }
  function note(E, F, id) {
    var i, a, b, s = 0; for (i = 0; i < E.bots.length; i++) { a = E.bots[i]; b = F.bots[i]; if (!a.vif) continue; if (a.id === id) { s -= (a.pv - b.pv) * 1.1; if (!b.vif) s -= 260; else if (F.eau !== null && F.tour >= Moteur.SEC - 1 && Cartes[F.carte].monte && b.y > F.eau - 60) s -= 130; /* l'eau monte : partir à temps */ if (b.att[0] === 0 && a.att[0]) s += 6; if (b.punch > a.punch || b.armure > a.armure || b.fiole && !a.fiole) s += 14; } else { s += a.pv - b.pv; if (!b.vif) s += 90; if (b.poison > a.poison) s += 20; if (b.gel > a.gel) s += 6; } }
    return s;
  }
  function choisir(E, id, force) {
    var b = Moteur.trouver(E, id), l = Moteur.vivants(E), meilleur = null, max = -1e9, i, c, k, A, d, dx, dy, s, choix, f = FLOU[force], N = Math.round(ESSAIS[force] * (l.length > 5 ? .7 : 1)); if (!b || !b.vif) return null;
    l = l.filter(function (x) { return x !== b; }); if (!l.length) return { a: 0, x: 0, y: -40, o: 0 };
    for (i = 0; i < N; i++) {
      do { k = Math.random(); c = { a: k < .2 ? 0 : k < .5 ? 1 : k < .75 ? 2 : 3, x: 0, y: 0, o: Math.floor(Math.random() * 3) }; } while (!Moteur.dispo(b, c.a));
      A = Moteur.ARMES[Moteur.armeDe(b, c.a)]; if (A.reglages && c.o >= A.reglages.length) c.o = 0;
      // Viser quelqu'un : tout droit pour les tirs tendus, en cloche pour les autres.
      d = l[Math.floor(Math.random() * l.length)]; dx = d.x - b.x; dy = d.y - b.y; k = Math.sqrt(dx * dx + dy * dy) || 1;
      if (A.genre === "saut" || A.genre === "envol") { c.x = auHasard(-80, 80); c.y = auHasard(-98, -35); } else if (A.fixe || A.genre === "charge") { c.x = dx / k * 95; c.y = dy / k * 95; }
      else { s = auHasard(.35, 1.5); c.x = dx / k + 0; c.y = dy / k - s * Math.min(1, k / 700) - .05; k = Math.sqrt(c.x * c.x + c.y * c.y); s = auHasard(55, 100); c.x *= s / k; c.y *= s / k; }
      c.x = Math.round(c.x + auHasard(-f, f) * .5); c.y = Math.round(c.y + auHasard(-f, f) * .5); k = Math.sqrt(c.x * c.x + c.y * c.y); if (k > 100) { c.x = Math.round(c.x * 99 / k); c.y = Math.round(c.y * 99 / k); }
      choix = {}; choix[id] = c; s = note(E, Moteur.resoudre(E, choix).etat, id) + Math.random() * 4 - (c.a > 1 ? 3 : 0); if (s > max) { max = s; meilleur = c; }
    }
    return meilleur;
  }
  return { choisir: choisir };
})();
