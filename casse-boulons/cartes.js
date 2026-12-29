// Les terrains de « Casse-boulons ». ES5 : lu aussi par la TV.
// Le monde fait 1600 x 900, y vers le bas. `sols` : { p: [x, y, x, y…] } dans le sens des aiguilles d'une montre ; casse : ses points de vie si on peut le détruire ; glisse : la glace.
// `nids` : où les robots et les bonus peuvent apparaître (les pieds). `eau` : la hauteur du liquide, ou null pour le vide. `portes` : [haut, bas] des passages verts sur les deux bords.
var Cartes = (function () {
  "use strict";
  // Le même morceau, vu dans un miroir au milieu du terrain.
  function miroir(p) { var r = [], i; for (i = p.length - 2; i >= 0; i -= 2) r.push(1600 - p[i], p[i + 1]); return r; }
  function deux(p, o) { var a = { p: p }, b = { p: miroir(p) }, k; for (k in o) a[k] = b[k] = o[k]; return [a, b]; }
  function caisse(x, y, c) { return { p: [x, y - c, x + c, y - c, x + c, y, x, y], casse: 30 }; }
  function sym(l) { var r = [], i; for (i = 0; i < l.length; i++) { r.push(l[i]); if (l[i][0] !== 800) r.push([1600 - l[i][0], l[i][1]]); } return r; }

  return {
    lac: { nom: "Les îlots", eau: 838, monte: 1, portes: null,
      sols: [].concat(deux([70, 600, 210, 565, 420, 572, 486, 622, 440, 700, 330, 790, 215, 770, 110, 690]), deux([400, 372, 560, 372, 572, 398, 530, 424, 440, 420]),
        [{ p: [640, 300, 800, 276, 960, 300, 992, 340, 910, 398, 800, 452, 690, 398, 608, 340] }, { p: [612, 690, 988, 690, 1022, 726, 900, 800, 700, 800, 578, 726] }]),
      nids: sym([[140, 582], [270, 566], [390, 571], [470, 372], [700, 291], [800, 276], [660, 690], [800, 690]]) },

    canyon: { nom: "Le canyon", eau: null, monte: 0, portes: [250, 520],
      sols: [].concat(deux([-120, 610, 130, 610, 250, 652, 420, 664, 470, 720, 430, 1000, -120, 1000]), deux([-120, 230, 150, 230, 228, 262, 190, 300, 60, 330, -120, 330]),
        [{ p: [690, 560, 910, 560, 950, 620, 900, 1000, 700, 1000, 650, 620] }, { p: [560, 330, 650, 312, 950, 312, 1040, 330, 1010, 372, 800, 392, 590, 372] }]),
      nids: sym([[50, 610], [180, 627], [340, 658], [80, 230], [730, 560], [800, 560], [680, 312], [800, 312]]) },

    toits: { nom: "Les toits", eau: null, monte: 0, portes: null,
      sols: [].concat(deux([50, 470, 300, 470, 300, 1000, 50, 1000]), deux([370, 620, 500, 540, 630, 620, 630, 1000, 370, 1000]), deux([330, 280, 520, 280, 520, 304, 330, 304]),
        [{ p: [700, 430, 900, 430, 900, 1000, 700, 1000] }, caisse(120, 470, 56), caisse(1424, 470, 56), caisse(772, 430, 56)]),
      nids: sym([[90, 470], [230, 470], [425, 280], [380, 280], [500, 540], [740, 430], [880, 430], [270, 470]]) },

    banquise: { nom: "La banquise", eau: 826, monte: 1, portes: null,
      sols: [].concat(deux([110, 560, 250, 600, 500, 640, 640, 640, 660, 690, 560, 780, 250, 790, 120, 700], { glisse: 1 }), deux([210, 330, 430, 350, 450, 380, 350, 420, 230, 390], { glisse: 1 }),
        [{ p: [620, 430, 700, 400, 900, 400, 980, 430, 940, 500, 800, 540, 660, 500], glisse: 1 }, { p: [735, 660, 865, 660, 885, 720, 800, 800, 715, 720], glisse: 1 }]),
      nids: sym([[200, 585], [340, 614], [540, 640], [300, 338], [400, 347], [720, 400], [800, 400], [800, 660]]) },

    casse: { nom: "La casse", eau: 846, monte: 1, portes: [380, 640],
      sols: [].concat(deux([-120, 660, 330, 660, 370, 700, 340, 1000, -120, 1000]), deux([210, 420, 440, 420, 440, 450, 210, 450]), [{ p: [520, 700, 1080, 700, 1110, 740, 1060, 1000, 540, 1000, 490, 740] }, { p: [640, 330, 960, 330, 960, 362, 640, 362] },
        caisse(560, 700, 62), caisse(622, 700, 62), caisse(591, 638, 62), caisse(978, 700, 62), caisse(916, 700, 62), caisse(947, 638, 62), caisse(769, 330, 62), caisse(294, 420, 58), caisse(1248, 420, 58)]),
      nids: sym([[70, 660], [190, 660], [290, 660], [250, 420], [400, 420], [720, 330], [800, 700], [720, 700]]) },

    volcan: { nom: "Le volcan", eau: 812, monte: 1, lave: 1, portes: null,
      sols: [].concat(deux([90, 500, 260, 500, 330, 560, 300, 680, 220, 740, 130, 680, 70, 560]), deux([400, 660, 560, 640, 640, 680, 600, 740, 480, 760, 400, 720]), deux([380, 330, 540, 330, 556, 352, 470, 392, 366, 352]),
        [{ p: [690, 520, 760, 450, 840, 450, 910, 520, 930, 590, 800, 660, 670, 590] }, { p: [700, 220, 900, 220, 880, 254, 800, 280, 720, 254] }]),
      nids: sym([[140, 500], [220, 500], [440, 330], [500, 330], [470, 651], [560, 640], [800, 450], [760, 220]]) }
  };
})();
