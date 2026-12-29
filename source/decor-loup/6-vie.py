# Met les habitants en place : villageois rognés, habitants de la nuit en ombres (reflet léger, yeux et lanterne allumés).
import cv2,numpy as np,json,sys
E="/tmp/vie/out/laque/vie/";S="/home/user/travail/ens/loup-garou/decor/vie/";T={}
for n in "fermier boulangere forgeron porteuse enfant poule mouton loup hurle veilleur chat hibou".split():
    i=cv2.imread(E+n+".png",-1).astype(np.float32)/255;c,a=i[...,:3],i[...,3:]
    if n in("loup","hurle","veilleur","chat","hibou"):
        l=c.mean(2,keepdims=True);y=((c.max(2,keepdims=True)>.93)&(l>.7)&(a>.9)).astype(np.uint8)
        # seuls les gros points clairs restent : yeux, lanterne
        o=np.zeros_like(l);k,lab,st,ce=cv2.connectedComponentsWithStats(y[...,0]);H=i.shape[0]
        for q in range(1,k):
            x,yy,w,h,s=st[q];u=s/(w*h)
            ok={"veilleur":s>180 and ce[q][0]<90,"loup":60<ce[q][0]<200 and yy<115 and s>14 and w<26 and h<26 and w>4 and u>.6,"hurle":yy<115 and s>14 and w<26 and w>4 and h<26 and u>.6 and ce[q][0]>120,"chat":s>30 and h<30 and w<26,"hibou":s>60 and w<44 and h<44}[n]
            if ok:o[lab==q]=1
        if n in('loup','hurle'):o=cv2.dilate(o,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,7)))[...,None] if o.ndim==3 else o
        o=cv2.GaussianBlur(o.reshape(l.shape),(0,0),.8)[...,None];C=np.array({"veilleur":[.42,.76,1.],"chat":[.45,1.,.68]}.get(n,[.25,.82,1.]),np.float32)
        rouge=(np.array([.035,.012,.07],np.float32)+np.clip(l-.18,0,1)*np.array([.10,.07,.42],np.float32))*(1-o)+C*o
        base=np.array([.17,.07,.075],np.float32)+np.clip(l-.18,0,1)*np.array([.30,.17,.19],np.float32);c=base*(1-o)+C*o
    ys,xs=np.where(a[...,0]>.05);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    r=np.concatenate([c,a],2)[y0:y1,x0:x1];cv2.imwrite(S+n+".png",np.clip(r*255,0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
    if n in('loup','hurle'):cv2.imwrite(S+n+'-rouge.png',np.clip(np.concatenate([rouge,a],2)[y0:y1,x0:x1]*255,0,255).astype(np.uint8))
    T[n]=(round((x1-x0)/(y1-y0),3))
print(json.dumps(T))
A={"nuit":("#1c2049","#3a3763"),"rouge":("#140207","#3a060c"),"jour":("#55688a","#a9b7c9")}
for m,(f,t) in A.items():
    g="".join('<g transform="rotate(%d 100 100)"><path d="M97 100 96 12h15L103 100z" fill="%s" fill-opacity=".72"/><path d="M99 104V9M96 12h15M104 12v78M111 12l-6 80%s" stroke="%s" stroke-width="2.6" fill="none"/></g>'%(q,t,"".join("M97 %dh13"%y for y in range(20,88,9)),f) for q in(20,110,200,290))
    open(S+"ailes-%s.svg"%m,"w").write('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">%s<circle cx="100" cy="100" r="7" fill="%s"/></svg>'%(g,f))
open(S+"seau.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="200" viewBox="0 0 60 200"><path d="M30 0v150" stroke="#c9a877" stroke-width="3"/><path d="M12 162C12 142 48 142 48 162" stroke="#b9bfca" stroke-width="3" fill="none"/><path d="M10 160h40l-5 38H15z" fill="#9a5f33"/><path d="M34 160h16l-5 38H33z" fill="#7a4725"/><path d="M11 168h38M13 186h34" stroke="#c9ced8" stroke-width="4"/></svg>')
open(S+"oiseau.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="30" viewBox="0 0 60 30"><path d="M2 8C14 2 25 8 30 18 35 8 46 2 58 8 46 7 37 13 31 24h-2C23 13 14 7 2 8z" fill="#4a4f74"/></svg>')
open(S+"chauve-souris.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40"><path d="M40 12l3-6 2 7C56 4 68 4 79 10 72 13 69 18 68 25 62 20 57 21 54 28 50 24 45 26 40 35 35 26 30 24 26 28 23 21 18 20 12 25 11 18 8 13 1 10 12 4 24 4 35 13l2-7z" fill="#100c22"/></svg>')
from PIL import Image;import glob
for f in glob.glob(S+"*.png"):   # petites et légères : 144 Ko en tout
    i=Image.open(f).convert("RGBA");h=170 if f.split("/")[-1][:-4] in("poule","mouton","hibou","chat") else 220;i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS);i.quantize(255,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True)
