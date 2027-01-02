// Les terrains de « Casse-boulons ». ES5 : lu aussi par la TV.
// Le monde fait 1600 x 900, y vers le bas. `sols` : { p: [x, y, x, y…] } dans le sens des aiguilles d'une montre ; casse : ses points de vie si on peut le détruire ; glisse : la glace.
// `nids` : où les robots et les bonus peuvent apparaître (les pieds). `eau` : la hauteur du liquide, ou null pour le vide. `portes` : [haut, bas] des passages verts sur les deux bords.
var Cartes = (function () {
  "use strict";
  // Le même morceau, vu dans un miroir au milieu du terrain.
  function miroir(p) { var r = [], i; for (i = p.length - 2; i >= 0; i -= 2) r.push(1600 - p[i], p[i + 1]); return r; }
  function caisse(x, y, c) { return { p: [x, y - c, x + c, y - c, x + c, y, x, y], casse: 30 }; }
  function sym(l) { var r = [], i; for (i = 0; i < l.length; i++) { r.push(l[i]); if (l[i][0] !== 800) r.push([1600 - l[i][0], l[i][1]]); } return r; }

  // Les coordonnées de chaque silhouette sont rapportées à son rectangle dans le monde.
  // Les corniches et les pieds des tanks se mesurent depuis la ligne de marche.
  function dalle(sprite, x, y, w, h, contour, glace) {
    var p = [], i;
    for (i = 0; i < contour.length; i += 2) p.push(Math.round(x + w * contour[i] / 100), Math.round(y + h * contour[i + 1] / 100));
    return { p: p, sprite: sprite, cadre: [x, y, w, h], glisse: !!glace };
  }
  function paire(a) {
    var b = a.cadre;
    return [a, { p: miroir(a.p), glisse: a.glisse, sprite: a.sprite, cadre: [1600 - b[0] - b[2], b[1], b[2], b[3]], inverse: true }];
  }
  var bloc = [0,0, 100,0, 100,100, 0,100];
  var ile = [4,0, 96,0, 100,10, 87,44, 63,79, 50,93, 34,78, 10,43, 0,12];
  var corniche = [3,0, 97,0, 100,17, 91,51, 57,89, 46,95, 10,58, 0,15];
  return {
    lac: { nom: "Les jardins suspendus", eau: 838, monte: 1, portes: null,
      sols: [
        dalle(0, 57, 424, 310, 161, [4,0,96,0,100,14,92,55,72,87,46,87,29,76,10,49,0,15]),
        dalle(4, 1172, 378, 373, 101, [2,0,98,0,100,13,80,97,72,78,67,48,61,44,55,56,45,95,39,69,34,46,28,42,23,56,19,88,10,63,0,13]),
        dalle(2, 314, 646, 283, 149, ile),
        dalle(5, 996, 612, 333, 167, ile),
        dalle(1, 433, 233, 239, 68, corniche),
        dalle(6, 904, 208, 267, 62, [1,0,99,0,100,14,89,52,61,67,50,94,34,65,11,52,0,14]),
        dalle(3, 644, 432, 327, 179, ile)],
      nids: [[138,424],[284,424],[1242,378],[1452,378],[379,646],[515,646],[1062,612],[1250,612],
        [483,233],[616,233],[974,208],[1101,208],[707,432],[887,432]] },

    canyon: { nom: "Le défilé des titans", eau: null, monte: 0, portes: [296, 490],
      sols: [].concat(
        paire(dalle(0, -200, 544, 576, 367, [0,0,99,0,98,22,99,62,99,100,0,100])),
        paire(dalle(1, 171, 299, 307, 83, corniche)),
        paire(dalle(2, 426, 685, 282, 352, [19,0,78,0,77,32,89,72,100,100,0,100,14,47])),
        dalle(3, 574, 423, 452, 117, [12,0,88,0,100,33,93,94,83,98,79,68,66,55,50,82,34,55,21,68,17,98,7,94,0,33])),
      nids: sym([[58, 544], [180, 544], [298, 544], [238, 299], [380, 299], [568, 685], [721, 423], [800, 423]]) },

    toits: { nom: "Minuit sur les toits", eau: null, monte: 0, portes: null,
      sols: [
        dalle(0, 40, 390, 238, 614, bloc),
        dalle(4, 1277, 362, 295, 626, [6,0,94,0,94,100,6,100]),
        dalle(1, 344, 559, 260, 399, [0,29,50,0,100,29,96,31,96,100,4,100,4,31]),
        dalle(5, 974, 540, 238, 470, [8,0,94,0,95,100,6,100]),
        dalle(2, 382, 328, 200, 39, bloc),
        dalle(7, 948, 299, 237, 40, bloc),
        dalle(3, 688, 460, 188, 522, bloc),
        dalle(6, 636, 199, 222, 34, bloc),
        caisse(66, 390, 54), caisse(1469, 362, 54), caisse(717, 199, 54)],
      nids: [[173,390],[238,390],[1342,362],[1419,362],[474,559],[1034,540],[1141,540],
        [433,328],[533,328],[1008,299],[1126,299],[734,460],[824,460],[675,199],[816,199]] },

    banquise: { nom: "Les gardiens du fjord", eau: 826, monte: 1, portes: null,
      sols: [
        dalle(0, 74, 354, 286, 84, corniche, true),
        dalle(5, 1167, 303, 363, 95, corniche, true),
        dalle(1, 121, 577, 411, 195, ile, true),
        dalle(4, 1018, 607, 446, 155, [3,0,97,0,100,16,92,50,72,64,52,98,27,64,9,48,0,13], true),
        dalle(2, 431, 404, 184, 124, ile, true),
        dalle(6, 953, 423, 167, 107, ile, true),
        dalle(3, 663, 554, 242, 222, [6,0,94,0,99,30,78,71,50,100,21,72,1,29], true),
        dalle(7, 602, 226, 300, 79, corniche, true)],
      nids: [[131,354],[273,354],[1254,303],[1449,303],[207,577],[416,577],[1130,607],[1372,607],
        [518,404],[1035,423],[722,554],[843,554],[671,226],[823,226]] },

    casse: { nom: "Le cimetière des géants", eau: 846, monte: 1, portes: [313, 566],
      sols: [].concat(
        paire(dalle(0, -200, 603, 492, 298, bloc)),
        paire(dalle(1, 167, 370, 230, 46, bloc)),
        paire(dalle(2, 462, 512, 188, 40, bloc)),
        dalle(3, 378, 732, 844, 268, bloc), dalle(1, 638, 305, 324, 58, bloc),
        caisse(388, 732, 58), caisse(446, 732, 58), caisse(417, 674, 58), caisse(1154, 732, 58), caisse(1096, 732, 58), caisse(1125, 674, 58),
        caisse(770, 305, 60), caisse(178, 370, 55), caisse(1367, 370, 55)),
      nids: sym([[59, 603], [198, 603], [277, 370], [358, 370], [550, 512], [674, 305], [615, 732], [800, 732]]) },

    volcan: { nom: "La forge abyssale", eau: 812, monte: 1, lave: 1, portes: null,
      sols: [
        dalle(0, 49, 609, 277, 139, ile),
        dalle(4, 1241, 601, 303, 156, ile),
        dalle(1, 230, 396, 222, 95, ile),
        dalle(5, 1082, 395, 251, 122, ile),
        dalle(6, 431, 234, 213, 97, ile),
        dalle(8, 820, 206, 325, 91, corniche),
        dalle(7, 411, 551, 185, 87, ile),
        dalle(2, 968, 631, 187, 61, corniche),
        dalle(3, 660, 417, 260, 218, [5,0,95,0,95,33,78,62,50,98,22,62,5,33])],
      nids: [[86,609],[246,609],[1311,601],[1469,601],[285,396],[393,396],[1135,395],[1251,395],
        [536,234],[914,206],[1066,206],[502,551],[1060,631],[735,417],[849,417]] }
  };
})();
