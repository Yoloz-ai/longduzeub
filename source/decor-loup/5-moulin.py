# Enlève les ailes du moulin des trois images (elles tournent, dessinées à part) et rebouche le ciel et la tour.
import cv2,numpy as np
D="/tmp/lum/o/"
def bouche(c,poly,mode):
    m=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(m,[np.array(poly,np.int32)],255);a=cv2.GaussianBlur(m,(0,0),1.2).astype(np.float32)[...,None]/255
    s=c.copy();h,w=m.shape;dur=cv2.dilate(m,np.ones((9,9),np.uint8))>0
    lis=cv2.GaussianBlur(c,(0,0),2)
    for y in np.where(m.max(1)>0)[0]:
        x=np.where(dur[y])[0];g,d=max(x[0]-2,0),min(x[-1]+2,w-1)
        if isinstance(mode,int):s[y,g:d]=lis[y,mode]
        else:
            t=np.linspace(0,1,d-g)[:,None] if mode=='lr' else (0. if mode=='l' else 1.)
            s[y,g:d]=lis[y,g]*(1-t)+lis[y,d]*t
    return c*(1-a)+s*a
def peint(c,poly,pt):
    m=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(m,[np.array(poly,np.int32)],255);a=cv2.GaussianBlur(m,(0,0),1.6).astype(np.float32)[...,None]/255
    x,y=pt;return c*(1-a)+c[y-4:y+5,x-4:x+5].mean((0,1))*a
def faire(k,boite,z,etapes):
    x,y,w,h=boite
    for m in("nuit","rouge","jour"):
        I=cv2.imread(D+f"{k}-basenuit-{m}.png");c=cv2.resize(I[y:y+h,x:x+w],None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC).astype(np.float32)
        for f,p,q in etapes:c=f(c,p,q)
        r=cv2.resize(np.clip(c,0,255).astype(np.uint8),(w,h),interpolation=cv2.INTER_AREA);n=I.copy();n[y:y+h,x:x+w]=r
        d=np.abs(I.astype(int)-n).max(2)>5;d=cv2.dilate(d.astype(np.uint8),np.ones((3,3)))[...,None];I=np.where(d>0,n,I);cv2.imwrite(f"/tmp/lum/m/{k}-{m}.png",I)
import os;os.makedirs("/tmp/lum/m",exist_ok=True)
B,P=bouche,peint
faire("vt",(815,305,180,180),5,[(B,[(322,170),(418,128),(520,415),(665,272),(726,338),(560,474),(425,474)],'lr'),(B,[(474,470),(566,470),(520,514),(490,503)],'r'),(B,[(425,470),(478,470),(486,500),(450,499),(436,492)],'l'),
 (B,[(98,614),(326,533),(338,562),(362,580),(360,600),(343,745),(255,622),(292,650),(136,700)],60),
 (B,[(556,632),(605,640),(640,790),(628,812),(600,815)],60),(P,[(520,590),(556,628),(600,815),(598,830),(560,720)],(545,770))])
faire("vp",(410,600,150,150),6,[(B,[(155,278),(250,195),(455,425),(640,185),(715,262),(775,452),(350,452)],'lr'),(B,[(722,448),(772,448),(785,552),(745,558),(722,540)],'r'),(B,[(355,448),(480,448),(480,486),(425,514),(400,500)],'l'),
 (B,[(183,700),(352,570),(400,617),(388,632),(240,785)],110),(B,[(740,570),(772,568),(772,650),(762,735),(748,735)],330),(B,[(698,582),(724,582),(724,735),(698,735)],330),
 (B,[(640,596),(700,640),(765,735),(752,840),(735,872),(690,765)],330),(P,[(512,592),(638,586),(645,640),(690,760),(727,870),(700,890),(560,700)],(560,760)),
 (P,[(425,517),(472,484),(548,592),(400,622),(346,603)],(420,560)),(P,[(472,484),(535,456),(665,571),(548,591)],(560,540))])
