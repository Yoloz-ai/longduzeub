# Le hurlement de la meute, tiré d'un vrai enregistrement : python 17-hurlement.py FFMPEG DOSSIER_BRUITS
# Source : source/sons/nps/ (parc de Yellowstone, National Park Service, domaine public ; prise de son : NPS & MSU Acoustic Atlas/Jennifer Jerrett).
# Un loup hurle seul, puis les autres lui répondent, de plus en plus loin.
import os, subprocess, sys
FF, S = sys.argv[1:3]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sons", "nps", "meute-yellowstone.mp3")
DEBUT = 41.85
# hurlement : la scène des loups. hurle : la nuit tombe, le premier loup tout seul.
for nom, duree, fin in ("hurlement", 7.4, 2.4), ("hurle", 2.7, .5):
    f = f"highpass=f=260,lowpass=f=3200,afftdn=nr=14:nf=-38,afade=t=in:d=0.08,volume='if(lt(t,2.7),1,max(0.42,1-(t-2.7)*0.35))':eval=frame,volume=10dB,acompressor=threshold=-20dB:ratio=3:attack=30:release=300:makeup=2,alimiter=limit=0.5:level=0,afade=t=out:st={duree - fin}:d={fin}"
    subprocess.run([FF, "-v", "error", "-y", "-ss", str(DEBUT), "-t", str(duree), "-i", D, "-af", f, "-ac", "1", "-ar", "44100", "-b:a", "80k", "-map_metadata", "-1", os.path.join(S, nom + ".mp3")], check=True)
