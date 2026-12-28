// Le style choisi dans le Profil (« Style des images ») habille aussi l'interface : boutons, panneaux et fonds. À charger dans <head>, avant matieres.css. ES5 : sert aussi à la TV.
(function () {
  var s = null; try { s = localStorage.getItem("longduzeub.style3d"); } catch (e) { /* stockage fermé */ }
  var m = /[?&]style=(\w+)/.exec(location.search); if (m) s = m[1];
  document.documentElement.setAttribute("data-style", s === "verre" || s === "matiere" ? s : "laque");
})();
