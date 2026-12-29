# Le garde et Cupidon du village, en aplats comme vie.py : python nuit.py 640 760 32 [noms]  -> out/plat/<nom>.png. Rangés en planches par source/decor-loup/16-nuit.py.
# garde0-12 : il tourne sur lui-même, de profil gauche (0) à face (6) à profil droit (12) ; 13 : la main levée, il regarde en l'air ; 14 : le casque sur les yeux.
# cupidon0-4 : de profil gauche, les ailes battent ; 5-9 : il vise, la tête droite, levée, très levée, baissée, très baissée (l'arc est à part, dans decor.js) ; 10 : il tombe ; 11-12 : blessé à la joue, il court vers nous ; 13 : sonné ; 14 : vexé, les ailes froissées.
# cupidon15 : il cligne des yeux ; 16 : il nous regarde ; 17 : clin d'oeil ; 18-19 : il rit, les ailes battent ; 20-21 : il panique ; 22 : il se tourne ; 23-24 : blessé, il boite de côté ; 25-26 : de trois quarts ; 27 : il secoue la tête ; 28 : en l'air, il comprend ; 29 : attendri.
import vie as V,styles as T,studio as A,personnages as P
from studio import *
V.SIMPLE=1;m=lambda c:V.plat(c)
uni=lambda c:V.plat(c,emit=2)   # une seule couleur, sans ombre
def tourne(f,yaw):
    def g():n=len(O);f();group((0,0,R(yaw)),(0,0,0),1,O[n:])
    return g
def bras(a,b,c,peau='#e0a67c',r=.085):
    k=((a[0]+b[0])/2*1.12,(a[1]+b[1])/2,(a[2]+b[2])/2-.08);tube([a,k,b],r,m(c));sph(r*1.35,b,m(peau))
def cou(rot,items):   # penche la tête autour du cou
    group((0,0,0),(0,0,-1.2),1,items);return group(rot,(0,0,1.2),1,O[-1:])
def yeux(z=1.6,x=.16,r=.07):[sph(r,(s*x,-.375,z),A.BK(),(1,.5,1.2)) for s in(1,-1)]   # noirs et unis, comme ceux du chasseur
# ---- Le garde
def casque(p=(0,0,0),rot=(0,0,0)):
    n=len(O);f=m('#7d8294');V_=[(.001,.46),(.2,.42),(.36,.29),(.45,.1),(.47,-.06),(.44,-.06),(.001,.2)];lathe(V_[::-1],(0,.03,1.78),f,sub=2);A.cyl(.55,.06,(0,.02,1.75),m('#c79a5c'),(R(-6),0,0),.025)
    tube([(0,-.1,2.12),(0,.16,2.42),(0,.55,2.2)],.11,m('#a33b32'));return group(rot,p,1,O[n:])
def garde(haut=0,sonne=0):
    B='#3d5488';PG='#c98d63';P.corps(B);P.col('#c79a5c');n=len(O);P.tete(PG);yeux();sph(.075,(0,-.43,1.53),m(PG));sph(.2,(0,-.33,1.42),m('#6b3a1e'),(1.25,.6,.5))
    casque((.0,-.05,-.17) if sonne else (0,0,0));cou((R(-16*haut),R(11*sonne),0),O[n:])
    k=len(O);Q=rnd([(-.36,.38),(.36,.38),(.34,-.1),(0,-.5),(-.34,-.1)],.1);ext(Q,.12,(0,0,0),m('#2b4377'),.03);ext([((.2 if i%2==0 else .085)*sin(pi*i/5),(.2 if i%2==0 else .085)*cos(pi*i/5)) for i in range(10)],.1,(0,-.05,0),m('#c79a5c'),.02);group((0,0,R(28)),(.5,-.42,.72),1,O[k:])
    bras((.24,-.05,1.12),(.45,-.32,.85),B,PG)
    if haut:bras((-.24,-.05,1.12),(-.6,-.3,1.72),B,PG)
    elif sonne:bras((-.24,-.05,1.12),(-.5,-.12,.62),B,PG)
    else:bras((-.24,-.05,1.12),(-.62,-.42,1.12),B,PG)
def lanterne():
    f=m('#4a3a34');tor(.1,.02,(0,0,1.62),f,(pi/2,0,0));A.cyl(.05,.08,(0,0,1.52),f,bev=.01);lathe([(.001,.14),(.1,.12),(.27,0),(.27,-.03),(.001,-.03)],(0,0,1.38),m('#c79a5c'));A.cyl(.2,.4,(0,0,1.14),V.plat('#ffc65a',emit=6),bev=.03);sph(.1,(0,-.17,1.12),V.plat('#fff0b0',emit=6),(1,.5,1.5))
    [A.cyl(.02,.44,(.21*cos(a),.21*sin(a),1.14),f,bev=0) for a in(.6,2.5,3.9,5.5)];A.cyl(.27,.07,(0,0,.9),m('#c79a5c'),bev=.02)
# ---- Cupidon
W='#d9d2cb';RO='#c2557a';PE='#dcb08c'
def aile(s,bat,froisse=0):
    n=len(O);Q=rnd([(.0,.0),(.35,.5),(.95,.78),(.98,.45),(.84,.36),(.84,.12),(.66,.05),(.6,-.18),(.4,-.16),(.22,-.26)],.08)
    ext([(s*x,y) for x,y in Q][::s],.08,(0,0,0),uni(W),.03)
    return group((0,R(s*(-bat+(38 if froisse else 0))),R(s*(14+(26 if froisse and s>0 else 0)))),(s*.14,.42,1.02),.62-.06*froisse,O[n:])
def fleche(y):
    A.cyl(.02,.82,(0,y-.41,0),m('#c98a4a'),(pi/2,0,0),0);P.coeur(.17,(0,y-.89,0),'#d1405f',.09,(0,R(90),0));[ext(rnd([(0,0),(.16,.05),(.2,.13),(.04,.09)],.01),.015,(0,y-.02,0),m(W),.003,(R(90),R(a),R(90))) for a in(0,180)]
# Le pion rose de sa carte : robe rose, boucles blondes, et pas de bras, son arc flotte devant lui. En mat, avec le visage simple du garde.
RB='#c9778c'
def tetec(air='rond',blesse=0,penche=0,leve=0):
    n=len(O);p=m(PE);h=uni('#cf9a45');P.tete(PE)
    sph(.42,(0,.1,1.68),h);[sph(.165,(.4*cos(R(a)),-.05+.1*sin(R(a*3)),1.69+.36*sin(R(a))),h) for a in range(-10,191,25)]
    [sph(.17,(.34*cos(R(a)),.12+.3*sin(R(a)),z),h) for z,l in((1.5,(5,50,90,130,175)),(1.8,(25,65,115,155))) for a in l]
    sph(.06,(0,-.4,1.53),p);fa=air=='fache';b=m('#5c1f2a')
    def trait(s,l,c=None,r=.024):tube([(s*x,-.335-.06*(1-min(1,abs(x)/.3)),z) for x,z in l],r,c or A.BK())   # un trait posé sur le visage
    if not blesse:[sph(.075,(s*.235,-.3,1.5),uni('#e58a86'),(1,.45,.75)) for s in(1,-1)]   # les joues roses
    def oeil(s,g=1):sph(.066*g,(s*.15,-.372,1.63),A.BK(),(1,.5,1.25));sph(.024*g,(s*.15-.018,-.41,1.66),uni('#ffffff'))
    def ferme(s,h=.05):trait(s,((.23,1.6),(.15,1.6+h),(.07,1.6)))
    if air=='mal':
        for s in(1,-1):tube([(s*.23,-.35,1.66),(s*.11,-.4,1.61),(s*.23,-.35,1.56)],.026,A.BK())
        sph(.08,(0,-.35,1.4),b,(1.1,.5,1))
    elif air=='peur':
        for s in(1,-1):sph(.115,(s*.15,-.335,1.65),uni('#f4efe8'),(1,.5,1.2));sph(.045,(s*.15,-.4,1.64),A.BK());trait(s,((.25,1.86),(.15,1.9),(.06,1.93)),h,.026)
        sph(.075,(0,-.36,1.38),b,(.9,.5,1.25))
    else:
        if air=='clos':[ferme(s,-.04) for s in(1,-1)]
        elif air=='rire':[ferme(s,.06) for s in(1,-1)]
        elif air=='clin':oeil(1);ferme(-1,.05)
        elif air=='vise':oeil(-1);ferme(1,-.02);trait(-1,((.25,1.76),(.08,1.74)),h,.028);trait(1,((.25,1.74),(.08,1.7)),h,.028)
        else:[oeil(s) for s in(1,-1)]
        if air in('rire','clin'):sph(.1,(0,-.335,1.4),b,(1.15,.5,.8));sph(.05,(0,-.375,1.365),uni('#e0697a'),(1.1,.5,.6))
        elif air=='vise':tube([(-.07,-.36,1.4),(0,-.385,1.395),(.07,-.36,1.41)],.018,b);sph(.035,(-.05,-.385,1.375),uni('#e0697a'))
        else:tube([(-.1,-.35,1.43 if not fa else 1.38),(0,-.385,1.375 if not fa else 1.42),(.1,-.35,1.43 if not fa else 1.38)],.02,b)
    if fa:[tube([(s*.25,-.35,1.8),(s*.08,-.4,1.73)],.028,h) for s in(1,-1)]
    if blesse:   # la gueule cassée : trois griffures, un oeil au beurre noir, une bosse, un pansement
        v=m('#b3202f');[tube([(-.31+.07*i,-.27-.035*i,1.53),(-.28+.07*i,-.29-.035*i,1.45),(-.26+.07*i,-.28-.035*i,1.37)],.02,v) for i in range(3)]
        sph(.12,(.15,-.315,1.61),m('#7a5a86'),(1.05,.5,1.15));sph(.12,(.16,-.2,2.05),m('#c96a6a'),(1,1,1.15))
        for a in(38,-38):n2=len(O);tube([(-.1,0,0),(.1,0,0)],.03,m('#e8ddcc'));group((0,R(a),0),(.2,-.33,1.42),1,O[n2:])
    return cou((R(-leve),R(penche),0),O[n:])
def base():P.corps(RB);P.col('#c79a5c')
def penche(f,x=0,y=0):   # tout le pion s'incline sur son socle
    def g():n=len(O);f();group((R(x),R(y),0),(0,0,0),1,O[n:])
    return g
def vol(bat):
    def g():base();tetec();[aile(s,bat) for s in(1,-1)]
    return tourne(g,-58)
def vise(leve):   # la tête suit la flèche ; l'arc est dessiné à part, par arc() dans decor.js, pour viser n'importe où
    def g():base();tetec('vise',leve=leve);[aile(s,24) for s in(1,-1)]
    return tourne(g,-66)
def mime(air,bat,yaw,penche_=0,blesse=0,froisse=0):
    def g():base();tetec(air,blesse,penche_);[aile(s,bat*(s if froisse else 1),froisse) for s in(1,-1)]
    return tourne(g,yaw)
def chute():base();tetec('mal');[aile(s,40) for s in(1,-1)]
def court(s0):
    def g():base();tetec('mal',1,s0*6);[aile(s,-10+s0*s*14,1) for s in(1,-1)]
    return penche(g,6,-4*s0)
def sonne():base();tetec('mal',1,-14);[aile(s,-26,1) for s in(1,-1)]
def vexe():base();tetec('fache',1);[aile(s,-14,1) for s in(1,-1)]
def seule():n=len(O);fleche(0);group((0,0,-pi/2),(.5,0,1.2),1,O[n:])
J={'garde%d'%i:tourne(garde,-90+15*i) for i in range(13)}
J.update(garde13=lambda:garde(1),garde14=lambda:garde(0,1),lanterne=lanterne,fleche=seule)
J.update({'cupidon%d'%i:vol(b) for i,b in enumerate((34,16,-4,-24,-38))});J.update({'cupidon%d'%(5+i):vise(t) for i,t in enumerate((0,15,30,-12,-24))})
J.update(cupidon10=chute,cupidon11=court(1),cupidon12=court(-1),cupidon13=sonne,cupidon14=vexe)
J.update({'cupidon%d'%(15+i):f for i,f in enumerate((mime('clos',-4,-58),mime('rond',30,-20),mime('clin',-10,-20,-8),mime('rire',36,-25,6),mime('rire',-24,-25,-6),mime('peur',44,-15),mime('peur',-34,-15),mime('rond',5,-38),
 penche(mime('mal',14,-50,7,1,1),5,-5),penche(mime('mal',-14,-50,-7,1,1),5,5),penche(mime('mal',14,-22,7,1,1),5,-5),penche(mime('mal',-14,-22,-7,1,1),5,5),mime('mal',-26,0,16,1,1),mime('peur',-50,0),mime('rire',10,-10,13)))})
T.JEUX['vie'].update({k:(f,None) for k,f in J.items()})
if __name__=='__main__':
    import sys;w,h,sp=map(int,sys.argv[1:4])
    for s in sys.argv[4:] or J:V.rendre(s,w,h,sp)
