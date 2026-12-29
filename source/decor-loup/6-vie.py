# Met les habitants en place : rognés, accordés à la lumière du moment, plus un « voile » (la même forme, d'une seule couleur) qui les fond dans le lointain.
# Entrée : out/plat/*.png de source/objets-3d/vie.py. Affiche la table TAILLE à recopier dans loup-garou/decor.js : largeur / hauteur, puis place du pied.
import numpy as np,json
from PIL import Image
E="/tmp/vie/out/plat/";S="/home/user/travail/ens/loup-garou/decor/vie/";T={}
VOILE={"jour":(150,178,150),"nuit":(38,54,92),"rouge":(58,8,22)}
def ecrire(a,f,h,n=255):
    i=Image.fromarray(np.clip(a*255,0,255).astype(np.uint8));i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS)
    if n<255:v=Image.new('RGBA',i.size,tuple(int(x*255) for x in a[0,0,:3])+(255,));v.putalpha(i.getchannel('A').point(lambda x:0 if x<12 else x));i=v
    (i if n<255 else i.quantize(n,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)).save(S+f+".png",optimize=True)
for n in "fermier boulangere forgeron porteuse enfant poule mouton loup hurle veilleur chat hibou".split():
    r=np.asarray(Image.open(E+n+".png").convert("RGBA")).astype(np.float32)/255;ys,xs=np.where(r[...,3]>.05);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1];c,a=r[...,:3],r[...,3:]
    H,L=a.shape[:2];bas=np.where(a[int(H*.95),:,0]>.5)[0]
    if n in("veilleur","fermier"):bas=np.where(a[int(H*.9),:,0]>.5)[0];bas=bas[bas>L*.2] if n=="veilleur" else bas
    T[n]=[round(L/H,3),round(float(bas.min()+bas.max())/2/L,3)]
    h=170 if n in("poule","mouton","hibou","chat") else 220
    nuit=n in("loup","hurle","veilleur","chat","hibou");mx=c.max(2,keepdims=True);mn=c.min(2,keepdims=True);l=c.mean(2,keepdims=True)
    vif=((mx>.85)&(mx-mn>.35)).astype(np.float32)                 # yeux et lanterne gardent leur éclat
    if nuit:
        ecrire(np.concatenate([((c*.35+l*.65)*np.array([.38,.42,.57])+np.array([.035,.045,.10]))*(1-vif)+c*vif,a],2),n,h)
        if n in("loup","hurle"):ecrire(np.concatenate([(np.array([.07,.008,.04])+np.clip(l-.12,0,1)*np.array([.95,.08,.2]))*(1-vif)+np.array([1,.8,.25])*vif,a],2),n+"-rouge",h)
    else:ecrire(np.concatenate([c*np.array([.97,.95,.95])+.015,a],2),n,h)
    for m in(["nuit"]+(["rouge"] if n in("loup","hurle") else []) if nuit else ["jour"]):
        ecrire(np.concatenate([np.ones_like(c)*np.array(VOILE[m])/255,a],2),"voile-"+n+("-rouge" if m=="rouge" else ""),h//2,24)
print(json.dumps(T))
A={"nuit":("#1c2049","#3a3763"),"rouge":("#140207","#3a060c"),"jour":("#55688a","#a9b7c9")}
for m,(f,t) in A.items():
    g="".join('<g transform="rotate(%d 100 100)"><path d="M97 100 96 12h15L103 100z" fill="%s" fill-opacity=".72"/><path d="M99 104V9M96 12h15M104 12v78M111 12l-6 80%s" stroke="%s" stroke-width="2.6" fill="none"/></g>'%(q,t,"".join("M97 %dh13"%y for y in range(20,88,9)),f) for q in(20,110,200,290))
    open(S+"ailes-%s.svg"%m,"w").write('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">%s<circle cx="100" cy="100" r="7" fill="%s"/></svg>'%(g,f))
open(S+"seau.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="200" viewBox="0 0 60 200"><path d="M30 0v150" stroke="#c9a877" stroke-width="3"/><path d="M12 162C12 142 48 142 48 162" stroke="#b9bfca" stroke-width="3" fill="none"/><path d="M10 160h40l-5 38H15z" fill="#9a5f33"/><path d="M34 160h16l-5 38H33z" fill="#7a4725"/><path d="M11 168h38M13 186h34" stroke="#c9ced8" stroke-width="4"/></svg>')
open(S+"oiseau.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="30" viewBox="0 0 60 30"><path d="M2 8C14 2 25 8 30 18 35 8 46 2 58 8 46 7 37 13 31 24h-2C23 13 14 7 2 8z" fill="#4a4f74"/></svg>')
open(S+"chauve-souris.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40"><path d="M40 12l3-6 2 7C56 4 68 4 79 10 72 13 69 18 68 25 62 20 57 21 54 28 50 24 45 26 40 35 35 26 30 24 26 28 23 21 18 20 12 25 11 18 8 13 1 10 12 4 24 4 35 13l2-7z" fill="#100c22"/></svg>')
# L'ombre d'un pion, couchée vers nous : la lune et le soleil sont derrière le village
for n,c in(("ombre","#33265a"),("ombre-nuit","#0b0a22")):
    open(S+n+".svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="120" viewBox="0 0 100 120" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity=".58"/><stop offset=".4" stop-color="%s" stop-opacity=".3"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient></defs><path d="M0 8C2-3 98-3 100 8 99 40 90 84 80 104 70 118 30 118 20 104 10 84 1 40 0 8z" fill="url(#g)"/></svg>'%(c,c,c))
