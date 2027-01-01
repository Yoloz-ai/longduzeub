// Les cartes de « Pied au plancher » : 106 en tout, lues par les téléphones et par la TV (ES5). Leurs images : images/carte-NOM.jpg ; les objets détourés, pour la TV et la map : images/objet-NOM.png.
var Cartes = {
  "25": { nom: "25 km", type: "km", km: 25, n: 10 },
  "50": { nom: "50 km", type: "km", km: 50, n: 10 },
  "75": { nom: "75 km", type: "km", km: 75, n: 10 },
  "100": { nom: "100 km", type: "km", km: 100, n: 12 },
  "200": { nom: "200 km", type: "km", km: 200, n: 4 },
  accident: { nom: "Accident", type: "attaque", n: 3, aide: "Il faudra des réparations, puis un feu vert." },
  panne: { nom: "Panne sèche", type: "attaque", n: 3, aide: "Il faudra de l'essence, puis un feu vert." },
  crevaison: { nom: "Crevaison", type: "attaque", n: 3, aide: "Il faudra une roue, puis un feu vert." },
  limite: { nom: "Limite 50", type: "attaque", n: 4, aide: "Plus rien au-dessus de 50 km." },
  stop: { nom: "Feu rouge", type: "attaque", n: 5, aide: "Il faudra un feu vert pour repartir." },
  reparation: { nom: "Réparations", type: "parade", n: 6, aide: "Répare un accident." },
  essence: { nom: "Essence", type: "parade", n: 6, aide: "Fait le plein après une panne sèche." },
  roue: { nom: "Roue de secours", type: "parade", n: 6, aide: "Remplace un pneu crevé." },
  libre: { nom: "Fin de limite", type: "parade", n: 6, aide: "Enlève la limite à 50." },
  vert: { nom: "Feu vert", type: "parade", n: 14, aide: "Pour démarrer, ou repartir." },
  as: { nom: "Pilote d'élite", type: "joker", n: 1, contre: ["accident"], aide: "Plus jamais d'accident." },
  citerne: { nom: "Citerne", type: "joker", n: 1, contre: ["panne"], aide: "Plus jamais de panne sèche." },
  blinde: { nom: "Pneus blindés", type: "joker", n: 1, contre: ["crevaison"], aide: "Plus jamais de crevaison." },
  sirene: { nom: "Sirène", type: "joker", n: 1, contre: ["stop", "limite"], aide: "Plus jamais de feu rouge ni de limite." }
};
// La carte dessinée (carte.css), pour le téléphone et la TV. Sa taille suit la taille du texte : 10em sur 14em.
function dessinCarte(c, classe) {
  var x = Cartes[c], coin = x.km ? x.km : '<img src="' + imageObjet(c) + '" alt="">'; return '<span class="c c-' + x.type + " " + (classe || "") + '"><img src="images/carte-' + c + '.jpg" alt="">' + (x.km ? "<i" + (x.km === 200 ? ' class="loin"' : "") + ">" + x.km + "</i>" : "") + "<b>" + (x.km ? "<u>" + x.km + "</u> km" : x.nom) + "</b>" + '<span class="coin">' + coin + '</span></span>';
}
// Le petit objet qui montre un ennui ou un joker.
function imageObjet(c) { return "images/objet-" + ({ accident: "choc", panne: "bidon", crevaison: "plat" }[c] || c) + ".png"; }
// Vrai si cet état annonce une nouvelle carte : une attaque encaissée revient une seconde fois, sans suspens.
function coupNeuf(e) { return !!e.ev && (e.ev.type !== "attaque" || !!e.suspens); }
// Ce qui vient de se passer, en deux lignes. nom(id) rend le pseudo ; moi : mon identifiant, ou rien sur la TV.
function phraseCoup(ev, nom, moi) {
  var a = nom(ev.de), b = ev.sur ? nom(ev.sur) : "", x = Cartes[ev.carte], je = ev.de === moi;
  if (ev.type === "km") return ["+ " + x.km + " km", je ? "Tu avances" : a + " avance"];
  if (ev.type === "attaque") return [x.nom + " !", je ? "Tu attaques " + b : ev.sur === moi ? a + " t'attaque" : a + " attaque " + b];
  if (ev.type === "contre") return ["Contre-pied !", (je ? "Ton joker annule" : "Le joker de " + a + " annule") + " l'attaque"];
  if (ev.type === "joker") return [x.nom, je ? "Joker posé, tu rejoues" : a + " pose un joker et rejoue"];
  if (ev.type === "jete") return ["À la poubelle", je ? "Tu jettes une carte" : a + " jette une carte"];
  return [x.nom, ev.carte === "vert" ? je ? "Tu repars" : a + " démarre" : je ? "Tu poses ta parade" : a + " pose une parade"];
}
function sonCoup(ev) { return { km: "elan", joker: "bonus", contre: "revele", jete: "papier", parade: ev.carte === "vert" ? "depart" : "bon" }[ev.type] || { accident: "choc", crevaison: "pneus", panne: "enraye" }[ev.carte] || "klaxon"; }
