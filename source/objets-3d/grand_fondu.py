# Film pour grand écran : l'animation du téléphone au centre, le décor large calculé en plus petit autour, bords fondus.
# python grand_fondu.py JEU SORTIE      (out/scene-JEU + out/fond-JEU -> SORTIE.mp4/.webm)   avec un 3e argument : seulement ces images, en planche
import glob, subprocess, sys, os
from PIL import Image, ImageChops
jeu, sortie = sys.argv[1:3]; H, L = 960, 2112; BORD = 70
A, B = sorted(glob.glob(f"out/scene-{jeu}/*.png")), sorted(glob.glob(f"out/fond-{jeu}/*.png"))
l, ha = Image.open(A[0]).size; lc = round(H * 690 / 1495); hc = round(ha * lc / l)
m = Image.new("L", (lc, hc), 255); b = Image.new("L", (lc, hc), 255)
doux = lambda k: round(255 * (lambda x: x * x * (3 - 2 * x))(k / BORD))
for k in range(BORD): m.paste(doux(k), (0, hc - 1 - k, lc, hc - k)); b.paste(doux(k), (k, 0, k + 1, hc)); b.paste(doux(k), (lc - 1 - k, 0, lc - k, hc))
m = ImageChops.multiply(m, b)
def image(a, f):
    i = Image.open(f).convert("RGB").resize((L, H), Image.LANCZOS); i.paste(Image.open(a).convert("RGB").resize((lc, hc), Image.LANCZOS), ((L - lc) // 2, 0), m); return i
if len(sys.argv) > 3:
    n = {os.path.basename(x): x for x in A}; V = [int(x) for x in sys.argv[3].split(",")]; I = [image(n[os.path.basename(f)], f) for f in B if int(os.path.basename(f)[:3]) in V]; s = Image.new("RGB", (L // 2 * min(2, len(I)), H // 2 * ((len(I) + 1) // 2)))
    for k, i in enumerate(I): s.paste(i.resize((L // 2, H // 2), Image.LANCZOS), (k % 2 * L // 2, k // 2 * H // 2))
    s.save(sortie, quality=92); sys.exit()
assert len(A) == len(B), (len(A), len(B))
coul = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-an"]
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{L}x{H}", "-framerate", "60", "-i", "-"] + coul + ["-c:v", "libvpx-vp9", "-crf", "27", "-b:v", "0", "-cpu-used", "2", "-row-mt", "1", "-tile-columns", "2", sortie + ".webm"] + coul + ["-c:v", "libx264", "-crf", "19", "-preset", "slow", "-movflags", "+faststart", sortie + ".mp4"], stdin=subprocess.PIPE)
for a, f in zip(A, B): p.stdin.write(image(a, f).tobytes())
p.stdin.close(); sys.exit(p.wait())