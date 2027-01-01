# Pose les images de vivant.py devant le décor de la carte et en fait le film qui boucle : python carte_film.py NOM DOSSIER_IMAGES VERS EDGE.exe
# L'ombre suit le pion (IMAGES/../NOM.json, fait par vivant.py avec OMBRES=1). Le décor change pour le détective (le lampadaire éclate) et le chien-loup (la moitié claire suit la couture) ; derrière le mercenaire, l'avis est barré de rouge.
import glob, json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageDraw, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__)) + "/"; NOM, IMAGES, VERS, EDGE = sys.argv[1:5]
ROLE = re.search(r"CARTES\['%s'\] = \('(\w+)'" % NOM, "".join(open(f, encoding="utf-8").read() for f in glob.glob(ICI + "cartes_*.py"))).group(1)
JS = open(ICI + "../../loup-garou/cartes/decors.js", encoding="utf8").read(); TMP = tempfile.mkdtemp(prefix="film-")
def decor(n, *change):   # une photo du décor dessiné, sans ombre
    js = JS
    for a, b in change: assert a in js, a; js = js.replace(a, b)
    f = TMP + "/%d.html" % n; s = TMP + "/%d.png" % n
    open(f, "w", encoding="utf8").write('<!doctype html><meta charset=utf-8><style>*{margin:0}body{width:600px;height:780px;overflow:hidden}svg{position:absolute;inset:0;width:600px;height:780px}</style><svg id=s viewBox="0 0 200 260"></svg><script>var module={exports:{}},exports=module.exports;</script><script>' + js + ';window.DD=(module.exports&&module.exports.DECORS)||DECORS;document.getElementById("s").innerHTML=DD.' + ROLE + '(0)</script>')
    subprocess.run([EDGE, "--headless=new", "--user-data-dir=" + TMP + "/p%d" % n, "--no-first-run", "--hide-scrollbars", "--window-size=600,780", "--force-device-scale-factor=1", "--screenshot=" + s, "file:///" + f.replace("\\", "/")], timeout=40, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL); return Image.open(s).convert("RGB").copy()
if ROLE == "detective":
    A = decor(0); B = decor(1, ('<path d="M18 56H34V76H18Z" fill="#ffd98a"/>', '<path d="M18 76H34V69L31 73 28 66 24 72 21 67 18 71Z" fill="#5d6a86"/>'), ('<circle cx="26" cy="64" r="34" fill="#ffd98a" opacity=".22"/>', "")); B = Image.blend(B, Image.new("RGB", B.size, "#070a16"), .42)
elif ROLE == "chien": m = '<path d="M0 0H100V262H0Z" fill="#ffb867" opacity=".28"/>'; A = decor(0, (m, m.replace("H100V", "H200V"))); B = decor(1, (m, ""))
else: A = B = decor(0)
shutil.rmtree(TMP, ignore_errors=True); I = json.load(open(IMAGES.rstrip("/\\") + ".json")); L = sorted(glob.glob(IMAGES + "/*.png")); assert len(L) == len(I), (len(L), len(I))
g = Image.new("L", (980, 620), 0); ImageDraw.Draw(g).ellipse((80, 226, 900, 394), fill=255); OMBRE = g.filter(ImageFilter.GaussianBlur(26))   # deux fois la taille d'une ombre
CADRE = {"juge": (.93, 40), "trappeur": (.93, 40)}.get(ROLE)   # le bas du cadre cache ce qui est posé devant le pion : on recule un peu et on remonte
def une(k):
    i = I[k]
    if "nuit" in i: b = Image.blend(A, B, i["nuit"])
    elif "couture" in i: x = i["couture"]; x = round(300 + 251 * x * (1 + .06 * abs(x))); b = B.copy(); x > 0 and b.paste(A.crop((0, 0, min(600, x), 780)), (0, 0))
    else: b = A.copy()
    if "raye" in i:   # deux traits de peinture, l'un après l'autre, sur l'avis cloué au mur
        q = Image.new("L", (1200, 1560), 0); d = ImageDraw.Draw(q)
        for k_, (x0, y0, x1, y1) in zip(i["raye"], ((862, 318, 1106, 688), (1104, 330, 866, 676))):
            n = round(40 * k_)
            for j in range(n + 1 if k_ > 0 else 0): u = j / 40; x, y, r = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 15 - 6 * u; d.ellipse((x - r, y - r, x + r, y + r), fill=round(255 * i["raye"][2]))
        b.paste((168, 24, 28), (0, 0), q.resize(b.size, Image.LANCZOS))
    o = Image.new("L", b.size, 0)
    for x, y, e, z in ([(300 + (x - 300) * CADRE[0], y - CADRE[1], e * CADRE[0], z) for x, y, e, z in i["ombres"]] if CADRE else i["ombres"]):   # plus le pion est haut, plus son ombre est petite et pâle
        h = max(0, 1 - z / 1.9); e *= .55 + .45 * h
        if h < .02 or e < .02 or e > 6: continue
        s = OMBRE.resize((max(2, round(490 * e)), max(2, round(310 * e)))).point(lambda v: v * .6 * h ** 1.5); q = Image.new("L", b.size, 0); q.paste(s, (round(x - s.width / 2), round(y - s.height / 2))); o = ImageChops.lighter(o, q)
    b.paste((10, 6, 24), (0, 0), o); f = Image.open(L[k]).convert("RGBA")
    if CADRE: c, h = CADRE; g = f.resize((round(600 * c), round(780 * c)), Image.LANCZOS); f = Image.new("RGBA", (600, 780)); f.paste(g, (round(300 * (1 - c)), round(706 * (1 - c)) - h))
    return Image.alpha_composite(b.convert("RGBA"), f).convert("RGB")
une(0).save(VERS + "/" + NOM + ".jpg", quality=86); v = VERS + "/" + NOM + ".mp4"
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "600x780", "-r", "60", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-profile:v", "high", "-crf", "23", "-preset", "veryslow", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", v], stdin=subprocess.PIPE)
with ThreadPoolExecutor(6) as e:
    for k in range(0, len(L), 24):
        for i in e.map(une, range(k, min(k + 24, len(L)))): p.stdin.write(i.tobytes())
p.stdin.close(); p.wait(); print(NOM, len(L), "images", os.path.getsize(v), "octets")
