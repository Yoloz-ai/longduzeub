# Assemble la version ordinateur d'une scène, nette aussi pendant le mouvement : python scene_nette.py out/tank-large SORTIE [CRF]
# Les images larges sont déjà calculées en 3289 x 1495 : rien n'est agrandi ni collé. Le téléphone n'est pas concerné (voir scene.py).
#   SORTIE.mp4 / .webm    le film ; SORTIE.jpg    la première image
import glob, os, subprocess, sys
from PIL import Image
grand, sortie = sys.argv[1:3]; crf = int(sys.argv[3]) if len(sys.argv) > 3 else 19
B = sorted(glob.glob(grand + "/*.png")); assert B, grand
assert [os.path.basename(b) for b in B] == [f"{k:03d}.png" for k in range(len(B))], "il manque des images"
l, h = (x // 2 * 2 for x in Image.open(B[0]).size)      # un film veut des tailles paires
os.makedirs(os.path.dirname(os.path.abspath(sortie)), exist_ok=True)
Image.open(B[0]).convert("RGB").crop((0, 0, l, h)).save(sortie + ".jpg", quality=88, optimize=True, progressive=True)
entree = ["ffmpeg", "-v", "error", "-y", "-framerate", "60", "-i", grand + "/%03d.png"]
coul = ["-vf", f"crop={l}:{h}:0:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-an"]
webm = ["-c:v", "libvpx-vp9", "-crf", str(crf + 8), "-b:v", "0", "-cpu-used", "2", "-row-mt", "1", "-tile-columns", "3"]
mp4 = ["-c:v", "libx264", "-crf", str(crf), "-preset", "slow", "-movflags", "+faststart"]
P = [subprocess.Popen(entree + coul + c + [sortie + e]) for c, e in ((webm, ".webm"), (mp4, ".mp4"))]
if any([p.wait() for p in P]): sys.exit(1)
print(os.path.basename(sortie), f"{l}x{h}", len(B), "images", *(f"{e} {os.path.getsize(sortie + e) // 1000} Ko" for e in (".webm", ".mp4", ".jpg")))
