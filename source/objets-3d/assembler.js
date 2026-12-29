// Cartes du loup-garou : pose chaque figurine sans fond devant son décor (loup-garou/cartes/decors.js). Demande Playwright.
//   SANS_FOND=1 python styles.py loup-garou 600 780 48 && node assembler.js [rôles]   -> loup-garou/cartes/<rôle>.jpg
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ICI = path.join(__dirname, "out/laque/loup-garou"), VERS = path.join(__dirname, "../../loup-garou/cartes"), { DECORS } = require(path.join(VERS, "decors.js"));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 780 } }), voulus = process.argv.slice(2);
  for (const r of voulus.length ? voulus : Object.keys(DECORS)) {
    const img = fs.readFileSync(path.join(ICI, r + ".png")).toString("base64");
    await p.setContent(`<style>*{margin:0;position:absolute}svg,img{inset:0;width:600px;height:780px}.o{left:95px;width:410px;top:664px;height:84px;border-radius:50%;background:#0a0618;opacity:.6;filter:blur(13px)}</style><svg viewBox="0 0 200 260">${DECORS[r](0)}</svg><div class="o"></div><img src="data:image/png;base64,${img}">`);
    await p.evaluate(() => document.querySelector("img").decode());
    await p.screenshot({ path: path.join(VERS, r + ".jpg"), type: "jpeg", quality: 86 });
  }
  await b.close();
})();
