// Les icônes animées : un calque (commun/anime/<jeu>.webp, transparent hors de l'objet) posé sur la photo du jeu, avec le même CSS qu'elle.
//   Anime.jouer(img)     -> anime cette photo de commun/photos/ ; sans effet si le jeu n'a pas d'animation ou si la personne veut du calme
//   Anime.arreter(img)   -> revient à la photo
//   Anime.promener(liste, n) -> dans une grille, anime n photos visibles à la fois, au hasard ; renvoie { stop() }
// Pour ajouter un jeu : calculer son calque (source/objets-3d/animer.py), puis écrire son nom dans PRETS.
// Les calques sont calculés dans le style d'images de départ : dans un autre style, la photo reste fixe.
const Anime = (() => {
  const PRETS = new Set("undercover fugitif mission-secrete qui-de-nous braquage chasse-photo tueur petit-bac bon-ordre dessin rafale plus-proche tanks course la-bombe menteur longueur-onde dessin-telephone tournoi".split(" "));
  const ICI = document.currentScript.src, calques = new WeakMap(), calme = matchMedia("(prefers-reduced-motion:reduce)");
  const css = document.createElement("style"); css.textContent = "img.anime{animation:none!important;opacity:0;transition:opacity .45s}img.anime.vu{opacity:1}"; document.head.append(css);
  const permis = () => {
    if (calme.matches || document.documentElement.classList.contains("calme") || document.body?.classList.contains("calme") || navigator.connection?.saveData) return false;
    try { return (localStorage.getItem("longduzeub.style3d") || "laque") === "laque"; } catch { return true; }
  };
  const nomDe = img => img?.getAttribute("src")?.match(/commun\/photos\/([\w-]+)\.jpg/)?.[1];
  function jouer(img) {
    const nom = nomDe(img); if (!nom || !PRETS.has(nom) || !permis() || calques.has(img)) return;
    const c = new Image(); calques.set(img, c);
    c.alt = ""; c.draggable = false; c.className = "anime"; c.src = new URL(`anime/${nom}.webp`, ICI);
    c.decode().then(() => { if (calques.get(img) !== c || !img.isConnected) return; c.style.transform = img.style.transform; img.after(c); void c.offsetWidth; c.classList.add("vu"); }).catch(() => { if (calques.get(img) === c) calques.delete(img); });
  }
  function arreter(img) {
    const c = calques.get(img); if (!c) return; calques.delete(img);
    c.classList.remove("vu"); setTimeout(() => c.remove(), 500);
  }
  function promener(liste, n = 1) {
    let actifs = [], minuteur = 0;
    const visible = i => { const r = i.getBoundingClientRect(); return i.checkVisibility?.({ visibilityProperty: true }) !== false && r.width && r.top > -r.height * .3 && r.top + Math.min(r.height, i.parentElement.clientHeight) < innerHeight * 1.1; };
    const tour = () => {
      minuteur = setTimeout(tour, 4600); if (document.hidden) return;
      const v = liste().filter(i => PRETS.has(nomDe(i)) && !actifs.includes(i) && visible(i));
      actifs.forEach(arreter); actifs = [];
      while (actifs.length < n && v.length) { const i = v.splice(Math.floor(Math.random() * v.length), 1)[0]; actifs.push(i); jouer(i); }
    };
    tour(); return { stop() { clearTimeout(minuteur); actifs.forEach(arreter); actifs = []; } };
  }
  return { jouer, arreter, promener, calque: img => calques.get(img) };
})();
