# Un seul dessin (la base), éclairé avec les couleurs des autres images : les contours restent ceux de la base.
import cv2,numpy as np,sys
from gf import gf
def rd(f,s=None):
    i=cv2.imread(f).astype(np.float32)/255
    return i if s is None or i.shape[:2]==s else cv2.resize(i,s[::-1])
def g8(i,eq=True):
    g=(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY)*255).astype(np.uint8)
    return cv2.createCLAHE(4,(8,8)).apply(g) if eq else g
def aligner(base,src):
    # calage dense : chaque morceau de src est ramené sur la base (gradients, car les lumières diffèrent)
    gr=lambda i:cv2.normalize(cv2.magnitude(cv2.Sobel(g8(i),cv2.CV_32F,1,0),cv2.Sobel(g8(i),cv2.CV_32F,0,1)),None,0,255,cv2.NORM_MINMAX).astype(np.uint8)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setVariationalRefinementIterations(20)
    f=d.calc(gr(base),gr(src),None); f=cv2.GaussianBlur(f,(0,0),6); f=np.clip(f,-14,14)
    h,w=f.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32)
    return cv2.remap(src,x+f[...,0],y+f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def eclairer(base,src,r=10,eps=2e-5):
    return np.clip(gf(base,aligner(base,src),r,eps),0,1)
if __name__=="__main__":
    for k in("vt","vp"):
        D="/tmp/fx/out/"; I={"nuit":rd(D+k+"-simple.png")}; s=I["nuit"].shape[:2]
        for m in("rouge","jour"): I[m]=rd(D+k+f"-{m}-simple.png",s)
        for b in("nuit","jour"):
            for m in I: cv2.imwrite(f"o/{k}-base{b}-{m}.png",(I[m] if m==b else eclairer(I[b],I[m]))*255)
