// Les décors des cartes, repris des toutes premières cartes dessinées (viewBox 0 0 200 260). Les figurines 3D sont posées devant par assembler.js.
const DECORS = (() => {
  const etoiles = (n, g) => { let s = "", x = g; const a = () => (x = (x * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) s += `<circle cx="${(a() * 200).toFixed(0)}" cy="${(a() * 130).toFixed(0)}" r="${(.5 + a() * .9).toFixed(1)}" fill="#fff" opacity="${(.3 + a() * .6).toFixed(1)}"/>`; return s; };
  const sapin = (x, y, h, c) => `<path d="M${x} ${y - h}l${h * .2} ${h * .34}h-${h * .08}l${h * .17} ${h * .3}h-${h * .09}l${h * .18} ${h * .36}h-${h * .76}l${h * .18}-${h * .36}h-${h * .09}l${h * .17}-${h * .3}h-${h * .08}Z" fill="${c}"/>`;
  const foret = (c, y = 200) => [[4, 78], [28, 100], [52, 70], [150, 74], [174, 104], [198, 84]].map(([x, h]) => sapin(x, y, h, c)).join("") + `<rect y="${y - 2}" width="200" height="${262 - y}" fill="${c}"/>`;
  const maison = (x, y, l, h, c, f) => `<path d="M${x} ${y}v-${h}l${l / 2}-${l * .55} ${l / 2} ${l * .55}v${h}Z" fill="${c}"/><rect x="${x + l * .36}" y="${y - h * .78}" width="${l * .28}" height="${h * .4}" rx="1.5" fill="${f}"/>`;
  const colline = (c, y = 214) => `<path d="M0 ${y}C50 ${y - 16} 110 ${y - 2} 200 ${y - 12}V262H0Z" fill="${c}"/>`;   // le sol tout simple : un seul pli de terrain
  const village = (c, f = "#ffc861") => maison(-6, 206, 44, 46, c, f) + maison(34, 206, 32, 30, c, f) + maison(136, 206, 34, 34, c, f) + maison(164, 206, 44, 52, c, f) + `<path d="M150 206v-70l8-20 8 20v70Z" fill="${c}"/>`;
  const lune = (x, y, r, c = "#fff3cf") => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${c}" opacity=".09"/><circle cx="${x}" cy="${y}" r="${r * 1.4}" fill="${c}" opacity=".13"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><g fill="#000" opacity=".07"><circle cx="${x - r * .35}" cy="${y - r * .25}" r="${r * .22}"/><circle cx="${x + r * .35}" cy="${y + r * .2}" r="${r * .28}"/><circle cx="${x - r * .1}" cy="${y + r * .55}" r="${r * .14}"/></g>`;
  const ciel = (id, h, b) => `<defs><linearGradient id="c${id}" x2="0" y2="1"><stop stop-color="${h}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="260" fill="url(#c${id})"/>`;
  return {
    villageois: i => ciel(i, "#27386f", "#e58a5f") + etoiles(12, 77) + lune(150, 48, 17) + colline("#23264f"),
    voyante: i => ciel(i, "#2a1257", "#8c2f8f") + etoiles(26, 41) + lune(44, 46, 15, "#ffe9ff") + `<path d="M0 0H34C30 80 40 170 10 262H0ZM200 0H166C170 80 160 170 190 262H200Z" fill="#4c1550"/><path d="M0 0H18C16 90 20 170 2 262H0ZM200 0H182C184 90 180 170 198 262H200Z" fill="#6f1f63"/>`,
    sorciere: i => ciel(i, "#0e2b2f", "#2f7d59") + etoiles(16, 19) + lune(152, 52, 24, "#e8ffc9") + foret("#0f3a34", 215),
    chasseur: i => ciel(i, "#1b2c3f", "#c2683a") + etoiles(12, 5) + lune(46, 56, 20) + foret("#17263a", 212),
    garde: i => ciel(i, "#14234f", "#3f6fb5") + etoiles(20, 23) + lune(154, 44, 16) + `<path d="M0 206V120H12V106H24V120H40V106H52V120H62V206ZM138 206V120H148V106H160V120H176V106H188V120H200V206Z" fill="#1c2c5c"/><rect y="200" width="200" height="60" fill="#16224a"/>`,
    cupidon: i => ciel(i, "#5a2a86", "#ff8fa8") + etoiles(16, 63) + `<g fill="#fff" opacity=".28"><circle cx="24" cy="206" r="30"/><circle cx="66" cy="216" r="26"/><circle cx="140" cy="214" r="28"/><circle cx="182" cy="202" r="32"/><rect y="214" width="200" height="50"/></g>`,
    fille: i => ciel(i, "#10193d", "#31508f") + etoiles(20, 87) + lune(48, 46, 15) + colline("#182350"),
    ancien: i => ciel(i, "#2b2140", "#a3563f") + etoiles(12, 9) + lune(152, 44, 15) + colline("#33213f"),
    idiot: i => ciel(i, "#3a1f6e", "#ff9d5c") + etoiles(12, 31) + lune(46, 46, 15) + colline("#3b2160"),
    corbeau: i => ciel(i, "#1a1f3a", "#6d5a8c") + etoiles(14, 31) + lune(100, 92, 56, "#ffe7c2") + colline("#2a1f33"),
    renard: i => ciel(i, "#1c3350", "#e0895a") + etoiles(14, 29) + lune(48, 48, 18) + colline("#1a2f47"),
    ours: i => ciel(i, "#25305e", "#d98a4c") + etoiles(14, 91) + lune(40, 40, 14) + foret("#20284d", 230),
    detective: i => ciel(i, "#1b2238", "#6f7f9c") + colline("#161c30") + `<path d="M7 262V30H12V262ZM7 36H31V40H7ZM12 54L25 40H20L12 48Z" fill="#3a2618"/><path d="M26 40V48" stroke="#0c1020" stroke-width="1.500"/><circle cx="26" cy="64" r="34" fill="#ffd98a" opacity=".22"/><path d="M18 56H34V76H18Z" fill="#ffd98a"/><path d="M16 56 26 47 36 56ZM16 76H36V79H16ZM17 56H19V76H17ZM33 56H35V76H33ZM25.400 56H26.600V76H25.400Z" fill="#0c1020"/>`,
    trappeur: i => ciel(i, "#16323a", "#7fa06b") + etoiles(12, 37) + lune(154, 46, 17) + colline("#143029"),
    pretre: i => ciel(i, "#3a2b6b", "#e6b25c") + `<path d="M100 14C150 40 172 90 172 262H28C28 90 50 40 100 14Z" fill="#ffd98a" opacity=".28"/><path d="M100 30C140 54 158 98 158 262H42C42 98 60 54 100 30Z" fill="#4b69c9"/><path d="M100 30V262M42 150H158M62 84H138" stroke="#2a2250" stroke-width="5"/><path d="M100 30C140 54 158 98 158 150H100Z" fill="#c8486a" opacity=".55"/><path d="M42 150H100V262H42Z" fill="#e0a53a" opacity=".5"/>`,
    chevalier: i => ciel(i, "#3b2a3f", "#c9703f") + etoiles(10, 83) + lune(46, 44, 16) + `<path d="M0 214C50 196 90 214 130 204S180 196 200 204V262H0Z" fill="#2a1d2b"/><g fill="#1d1420"><rect x="16" y="170" width="6" height="44"/><rect x="6" y="180" width="26" height="6"/><rect x="176" y="160" width="6" height="46"/><rect x="166" y="172" width="26" height="6"/></g>`,
    juge: i => ciel(i, "#3c1f2c", "#8f4a3a") + `<g stroke="#ffd35c" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"><path d="M100 26V64M64 40H136M64 40l-12 26h24ZM136 40l-12 26h24Z"/></g>` + colline("#4a2630"),
    dictateur: i => ciel(i, "#4a1220", "#c9492f") + colline("#3f1420"),
    bouc: i => ciel(i, "#2a2f57", "#c98a5c") + etoiles(12, 67) + lune(156, 44, 16) + colline("#23264a"),
    soeur: i => ciel(i, "#3a2a72", "#f08a8f") + etoiles(12, 51) + lune(100, 46, 17) + colline("#3a2a62"),
    frere: i => ciel(i, "#1d3a5c", "#d99a5a") + etoiles(12, 73) + lune(100, 40, 15) + colline("#1a3350"),
    sauvage: i => ciel(i, "#12332c", "#5f9c4c") + etoiles(8, 25) + lune(148, 44, 17, "#f2ffd0") + foret("#0f2f27", 230),
    chien: i => ciel(i, "#22305e", "#8a5f9c") + etoiles(14, 43) + `<path d="M0 0H100V262H0Z" fill="#ffb867" opacity=".28"/>` + lune(158, 46, 18) + colline("#1b1d3f"),
    loup: i => ciel(i, "#1a1030", "#8f2338") + etoiles(16, 55) + lune(100, 92, 62, "#ffd9a8") + foret("#1c0f28", 232),
    noir: i => ciel(i, "#0b0714", "#5a0f2c") + etoiles(12, 71) + lune(100, 90, 62, "#e8474d") + foret("#0b0612", 232),
    grand: i => ciel(i, "#26102b", "#b8452a") + etoiles(12, 21) + lune(100, 90, 62, "#ffb35c") + foret("#1f0d22", 232),
    louvoyant: i => ciel(i, "#160f3d", "#4f3aa8") + etoiles(26, 33) + lune(100, 90, 62, "#c9b8ff") + foret("#150f36", 232) + `<g fill="#6dffe0" opacity=".85"><path d="M28 60l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM172 122l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM168 34l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></g>`,
    louveteau: i => ciel(i, "#232a63", "#c86a8a") + etoiles(18, 59) + lune(150, 48, 22) + foret("#1c2150", 226),
    hurleur: i => ciel(i, "#0e1a3f", "#3f5fa8") + etoiles(24, 97) + lune(84, 88, 60, "#fff3cf") + foret("#152149", 236),
    blanc: i => ciel(i, "#12264f", "#7fb4dc") + etoiles(26, 13) + lune(100, 88, 62, "#eaf6ff") + foret("#1f3f70", 232),
    ange: i => ciel(i, "#33488f", "#ffd9a0") + etoiles(14, 61) + colline("#8d86ad"),
    flute: i => ciel(i, "#123a3f", "#e0b04a") + etoiles(12, 47) + lune(46, 50, 17) + colline("#1d4a42"),
    assassin: i => ciel(i, "#0f1424", "#46566f") + etoiles(10, 19) + lune(100, 44, 19) + colline("#141b2c"),
    pyromane: i => ciel(i, "#2a0f1f", "#e0602a") + etoiles(10, 23) + colline("#3a1420"),
    mercenaire: i => ciel(i, "#2a2438", "#b0713f") + etoiles(10, 15) + lune(50, 46, 17) + `<path d="M0 220C40 196 80 214 120 202S180 190 200 200V262H0Z" fill="#1f1a2c"/><g transform="translate(142 84)"><rect x="-26" y="-34" width="60" height="78" rx="3" fill="#ead3a0"/><rect x="-18" y="-26" width="44" height="7" fill="#8a4f2a"/><circle cx="4" cy="4" r="17" fill="none" stroke="#d8283a" stroke-width="4"/><circle cx="4" cy="4" r="7" fill="#d8283a"/><path d="M4-20V-8M4 16V28M-20 4H-8M16 4H28" stroke="#d8283a" stroke-width="4"/></g>`,
  };
})();
if (typeof module !== "undefined") module.exports = { DECORS };
