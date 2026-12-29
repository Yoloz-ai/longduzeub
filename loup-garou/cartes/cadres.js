// Dessine les contours des cartes : node loup-garou/cartes/cadres.js
//   cadre-<camp>.svg (200 x 280, avec la place du nom), cadre-<camp>-tv.svg (200 x 260, sans nom), cadre-dos.svg.
// Le milieu est transparent : l'image du rôle se pose dessous, à partir de (8, 8), large de 184.
const fs = require("fs"), path = require("path");
const CAMPS = {
  village: { ton: "#2f5bb0", signe: '<path d="M-6 6V-1L0-6.500 6-1V6H1.800V1.500H-1.800V6Z"/>' },
  loups: { ton: "#b3202e", signe: '<path d="M-5.500-6.500Q-5.500 1-3 6.500-2.200 0-3-6.500ZM-1.300-7Q-1.300 2 .8 7.500 1.800 0 1.200-7ZM3-6.500Q3 1 5 6.500 6 0 5.500-6.500Z"/>' },
  seul: { ton: "#a8630a", signe: '<path d="M0-7 1.900-2.200 7-2 3 1.200 4.400 6.200 0 3.300-4.400 6.200-3 1.200-7-2-1.900-2.200Z"/>' },
  dos: { ton: "#3a3370", signe: '<path d="M2.500-6.800A7 7 0 1 0 6.600 3 6 6 0 0 1 2.500-6.800Z"/>' },
};
// La fenêtre : coins rentrés, et une pointe au milieu du haut (et du bas quand la carte n'a pas de nom).
function fenetre(x, y, l, b, r, pointe, bas) {
  const X = 200 - x, m = 100;
  return `M${x + r} ${y}H${m - 16}Q${m - 5} ${y} ${m} ${y - pointe}Q${m + 5} ${y} ${m + 16} ${y}H${X - r}A${r} ${r} 0 0 0 ${X} ${y + r}V${b - r}A${r} ${r} 0 0 0 ${X - r} ${b}` +
    (bas ? `H${m + 16}Q${m + 5} ${b} ${m} ${b + pointe}Q${m - 5} ${b} ${m - 16} ${b}` : "") + `H${x + r}A${r} ${r} 0 0 0 ${x} ${b - r}V${y + r}A${r} ${r} 0 0 0 ${x + r} ${y}Z`;
}
function cadre({ ton, signe }, h, nom) {
  const b = nom ? h - 48 : h - 13, losange = (x, y, t = 3) => `<path d="M${x} ${y - t}l${t * .75} ${t}-${t * .75} ${t}-${t * .75}-${t}Z"/>`;
  const coin = (x, y, tour = 0) => `<g transform="translate(${x} ${y})rotate(${tour})scale(.92)">${signe}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 ${h}" width="600" height="${h * 3}"><defs><linearGradient id="p" x2=".5" y2="1"><stop stop-color="#fff6e3"/><stop offset=".55" stop-color="#f4e4c6"/><stop offset="1" stop-color="#e3cba3"/></linearGradient></defs>` +
    `<path fill="url(#p)" fill-rule="evenodd" d="M16 0H184A16 16 0 0 1 200 16V${h - 16}A16 16 0 0 1 184 ${h}H16A16 16 0 0 1 0 ${h - 16}V16A16 16 0 0 1 16 0Z${fenetre(13, 13, 0, b, 17, 5, !nom)}"/>` +
    `<path fill="none" stroke="#1a1430" stroke-opacity=".35" stroke-width="3" d="${fenetre(14.500, 14.500, 0, b - 1.500, 17, 5, !nom)}"/><path fill="none" stroke="${ton}" stroke-width="2" d="${fenetre(13, 13, 0, b, 17, 5, !nom)}"/>` +
    `<rect x="4.500" y="4.500" width="191" height="${h - 9}" rx="12" fill="none" stroke="${ton}" stroke-width="1.200"/>` +
    `<g fill="${ton}">${coin(17.500, 18)}${coin(182.500, 18)}${nom ? "" : coin(17.500, h - 18, 180) + coin(182.500, h - 18, 180)}` +
    `${losange(8.800, (13 + b) / 2, 5)}${losange(191.200, (13 + b) / 2, 5)}` +
    (nom ? `${losange(20, b + 23, 5)}${losange(180, b + 23, 5)}${losange(12, b + 23, 3)}${losange(188, b + 23, 3)}` : "") + `</g></svg>`;
}
for (const [nom, c] of Object.entries(CAMPS)) {
  if (nom !== "dos") fs.writeFileSync(path.join(__dirname, `cadre-${nom}.svg`), cadre(c, 280, true));
  fs.writeFileSync(path.join(__dirname, nom === "dos" ? "cadre-dos.svg" : `cadre-${nom}-tv.svg`), cadre(c, nom === "dos" ? 280 : 260, false));
}
