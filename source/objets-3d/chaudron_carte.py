# Pose les images de chaudron.py devant le décor de la carte et en fait le film qui boucle : python chaudron_carte.py DECOR.png IMAGES/ VERS/ [NOM]
# DECOR.png : le décor de la sorcière et son ombre, sans la figurine (600 x 780), pris comme dans assembler.js. Donne sorciere-chaudron.mp4 et .jpg (première image).
import glob, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
b = Image.open(sys.argv[1]).convert("RGBA"); l = sorted(glob.glob(sys.argv[2] + "/*.png")); s = sys.argv[3] + "/" + (sys.argv[4] if len(sys.argv) > 4 else "sorciere-chaudron")
def une(f): return Image.alpha_composite(b, Image.open(f).convert("RGBA")).convert("RGB")
une(l[0]).save(s + ".jpg", quality=86)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "600x780", "-r", "60", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-profile:v", "high", "-crf", "23", "-preset", "veryslow", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", s + ".mp4"], stdin=subprocess.PIPE)
with ThreadPoolExecutor(6) as e:
    for k in range(0, len(l), 24):
        for i in e.map(une, l[k:k + 24]): p.stdin.write(i.tobytes())
p.stdin.close(); p.wait(); print(len(l), "images", os.path.getsize(s + ".mp4"), "octets")