# Le garde et Cupidon du village, en aplats comme vie.py : python nuit.py 640 760 32 [noms]  -> out/plat/<nom>.png. Rangés en planches par source/decor-loup/16-nuit.py.
# garde0-12 : il tourne sur lui-même, de profil gauche (0) à face (6) à profil droit (12) ; 13 : la main levée, il regarde en l'air ; 14 : le casque sur les yeux.
# cupidon0-4 : de profil gauche, les ailes battent ; 5-8 : il bande son arc vers le bas ; 9 : la flèche est partie ; 10 : il tombe ; 11-12 : blessé à la joue, il court vers nous ; 13 : sonné ; 14 : vexé, les ailes froissées.
import vie as V,styles as T,studio as A,personnages as P
from studio import *
m=lambda c:V.plat(c)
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
    ext([(s*x,y) for x,y in Q][::s],.08,(0,0,0),m(W),.03)
    return group((0,R(s*(-bat+(38 if froisse else 0))),R(s*(14+(26 if froisse and s>0 else 0)))),(s*.14,.42,1.02),.62-.06*froisse,O[n:])
def arc(t,haut):   # t : corde tirée de 0 à 1 ; tenu devant lui (-y)
    n=len(O);g=m('#8a5a30');tube([(0,.18,.62),(0,-.02,.5),(0,-.16,.22),(0,-.2,0),(0,-.16,-.22),(0,-.02,-.5),(0,.18,-.62)],.035,g);y=.18+.52*t;tube([(0,.18,.6),(0,y-.004,.005),(0,y,0)],.012,m(W));tube([(0,y,0),(0,y-.004,-.005),(0,.18,-.6)],.012,m(W))
    if haut and t>.2:fleche(y)
    return O[n:],y
def fleche(y):
    A.cyl(.02,.95,(0,y-.475,0),m('#c98a4a'),(pi/2,0,0),0);P.coeur(.13,(0,y-1.0,0),'#d1405f',.09,(R(90),0,R(90)));[ext(rnd([(0,0),(.16,.05),(.2,.13),(.04,.09)],.01),.015,(0,y-.02,0),m(W),.003,(R(90),R(a),R(90))) for a in(0,180)]
# Un bébé : grosse tête, une seule mèche, une tétine.
def tetec(air='rond',blesse=0,penche=0,leve=0):   # un vieux resté bébé : chauve, touffes, sourcils et moustache blancs, trois rides, et sa tétine
    n=len(O);p=m(PE);h=m('#e4e0dc');rid=m('#b98a68');sph(.5,(0,0,1.62),p,(1.04,.97,1));[sph(.11,(s*.53,-.02,1.56),p,(.6,.8,1.15)) for s in(1,-1)]
    for s in(1,-1):[sph(r,(s*x,y,z),h) for r,x,y,z in((.15,.45,.14,1.74),(.17,.46,.2,1.56),(.13,.4,.24,1.4))]
    sph(.17,(0,.4,1.5),h,(1.7,.7,1.1))
    o=tube([(0,-.02,2.06),(.03,-.1,2.25),(.14,-.18,2.33),(.2,-.22,2.22)],1,h)
    for q,k in zip(o.data.splines[0].bezier_points,(.07,.06,.045,.015)):q.radius=k
    mal=air=='mal';fa=air=='fache'
    for s in(1,-1):
        tube([(s*.31,-.42,1.79+(.05 if fa else -.03 if mal else 0)),(s*.2,-.475,1.83),(s*.07,-.5,1.79-(.05 if fa else -.05 if mal else 0))],.052,h)
        tube([(s*.02,-.515,1.48),(s*.14,-.5,1.45),(s*.27,-.43,1.37)],.07,h)
    sph(.085,(0,-.52,1.56),p,(1.1,1,1))
    [tube([(-.16+.03*i,-.415+.045*i,1.95+.055*i),(0,-.44+.05*i,1.965+.055*i),(.16-.03*i,-.415+.045*i,1.95+.055*i)],.013,rid) for i in range(2)]
    if mal:
        for s in(1,-1):tube([(s*.29,-.45,1.7),(s*.14,-.5,1.645),(s*.29,-.45,1.59)],.028,A.BK())
        sph(.1,(0,-.455,1.33),m('#5c1f2a'),(1.1,.4,.95))
    else:
        for s in(1,-1):sph(.08,(s*.19,-.45,1.65),A.BK(),(.9,.45,1.15))
    if air=='rond':A.cyl(.11,.05,(0,-.51,1.33),m('#5f86b5'),(pi/2,0,0),.02)
    if fa:tube([(-.1,-.46,1.3),(0,-.49,1.34),(.1,-.46,1.3)],.024,m('#5c1f2a'))
    if blesse:
        v=V.plat('#c9182f') if hasattr(V,'plat') else m('#c9182f');[tube([(-.4+.085*i,-.38-.035*i,1.56-.02*i),(-.36+.085*i,-.4-.035*i,1.46-.02*i),(-.34+.085*i,-.39-.035*i,1.34-.02*i)],.025,v) for i in range(3)]
        sph(.12,(.26,-.12,2.02),m('#c96a6a'),(1,1,1.1))
    return cou((R(-leve),R(penche),0),O[n:])
# Rondouillard, avec de toutes petites ailes : c'est pour ça qu'il ne vole pas. Torse nu, une couche tout simple, deux petites jambes sous son socle (pas : l'une avance, l'autre recule).
def base(pas=0,plie=0):
    k=m(W);lathe([(.001,0),(.5,0),(.6,.03),(.62,.1),(.62,.34),(.62,.5),(.56,.6),(.001,.56)],(0,-.02,0),k,sub=2);sph(.52,(0,-.02,.74),m(PE),(1.06,1,1));tor(.585,.04,(0,-.02,.59),k)
    for s in(1,-1):
        n=len(O);tube([(0,0,.12),(0,-.03,-.12),(0,-.02,-.34)],.125,m(PE));sph(.135,(0,-.09,-.4),m(PE),(.95,1.45,.75));group((R(-34*pas*s-38*plie),0,0),(s*.23,-.05,0),1,O[n:])
def vol(bat):
    def g():base(bat/38);tetec();[aile(s,bat) for s in(1,-1)];k,_=arc(0,0);group((R(-20),0,0),(-.16,-.8,.9),.8,k);bras((-.23,-.05,1.1),(-.16,-.95,.88),PE,PE,.11);bras((.23,-.05,1.1),(.56,-.42,.8),PE,PE,.11)
    return tourne(g,-58)
def tire(t,part=0):
    def g():
        base();tetec();[aile(s,18+14*t) for s in(1,-1)];n=len(O);k,y=arc(t,not part);group((0,0,0),(-.06,-.56,1.32),.8,k);b=(-.06,-.72,1.32);c=(-.06,-.56+.8*y+.02,1.32);bras((-.23,-.05,1.1),b,PE,PE,.11);bras((.23,-.05,1.1),c,PE,PE,.11);group((R(16),0,0),(0,.02,.3),1,O[n:])
    return tourne(g,-66)
def chute():
    base(.8);tetec('mal');[aile(s,40) for s in(1,-1)];[bras((s*.23,-.05,1.1),(s*.78,-.3,1.42),PE,PE,.11) for s in(1,-1)]
def court(s0):
    def g():base(s0*1.2);tetec('mal',1,s0*5);[aile(s,-10+s0*s*14,1) for s in(1,-1)];[bras((s*.23,-.05,1.1),(s*.66,-.62 if s==s0 else -.1,1.2 if s==s0 else .8),PE,PE,.11) for s in(1,-1)]
    return g
def sonne():base();tetec('mal',1,-14);[aile(s,-26,1) for s in(1,-1)];[bras((s*.23,-.05,1.1),(s*.72,-.2,.74),PE,PE,.11) for s in(1,-1)]
def vexe():base();tetec('fache',1);[aile(s,-14,1) for s in(1,-1)];bras((-.23,-.05,1.1),(-.36,-.42,1.42),PE,PE);bras((.23,-.05,1.1),(.72,-.25,.76),PE,PE,.11)
# il tombe à l'horizontale, la tête à droite, en tournant sur lui-même (0-7) ; 8 : le nez par terre ; 9 : il relève la tête
def culbute(i):
    def g():
        a=45*i if i<8 else 90;n=len(O);base(.5 if i%2 else -.5);tetec('mal',1 if i>7 else 0,0,0 if i<9 else 40);[aile(s,40 if i%2 else -10,i>7) for s in(1,-1)];[bras((s*.23,-.05,1.1),(s*.62,-.2,1.75),PE,PE,.11) for s in(1,-1)]
        group((0,0,R(a)),(0,0,0),1,O[n:]);group((0,R(90),0),(0,0,0),1,O[-1:]);group((0,0,0),(-.9,0,1.05 if i<8 else .56),.84,O[-1:])
    return g
def couche(a,haut,items):   # couché, la tête à droite, tourné de a degrés sur lui-même
    group((0,0,R(a)),(0,0,0),1,items);group((0,R(90),0),(0,0,0),1,O[-1:]);group((0,0,0),(-.9,0,haut),.84,O[-1:])
# cochon0-3 : suspendu sous la branche par les mains et les pieds, il avance
def cochon(i):
    def g():
        n=len(O);v=(1,0,-1,0)[i];base(.35*v,2.2);tetec('rond',0,0,-14);[aile(s,-20) for s in(1,-1)];[bras((s*.23,-.05,1.1),(s*.2,-.92,1.38+.2*v*s),PE,PE,.11) for s in(1,-1)];couche(-62,1.05,O[n:])
    return g
# grimpe0-1 : de dos, il monte au tronc
def grimpe(s0):
    def g():n=len(O);base(s0*1.1,.4);tetec();[aile(s,-8+8*s0) for s in(1,-1)];[bras((s*.23,-.05,1.1),(s*.5,-.5,1.75 if s==s0 else 1.2),PE,PE,.11) for s in(1,-1)];group((0,0,R(172)),(0,0,.44),.82,O[n:])
    return g
# tir0-3 : il tire en tombant, à l'horizontale. 0-1 : vers la droite ; 2-3 : vers la gauche ; 0 et 2 : l'arc est bandé
def tir(i):
    def g():
        n=len(O);base(.5);tetec('mal');[aile(s,30) for s in(1,-1)];S=1 if i<2 else -1;t=.9 if i%2==0 else .02;x=.74;z=1.62 if S>0 else .8;k,y=arc(t,i%2==0);group((R(-90*S),0,0),(x,-.45,z),.8,k);bras((.23,-.05,1.1),(x,-.45,z+S*.16),PE,PE,.11);bras((-.23,-.05,1.1),(x-.06,-.45,z-S*.8*y),PE,PE,.11);couche(-12,1.05,O[n:])
    return g
def petit(f):   # plus petit et plus haut : ses jambes tiennent dans l'image
    def g():n=len(O);f();group((0,0,0),(0,0,.44),.82,O[n:])
    return g
def seule():n=len(O);fleche(0);group((0,0,-pi/2),(.5,0,1.2),1,O[n:])
J={'garde%d'%i:tourne(garde,-90+15*i) for i in range(13)}
J.update(garde13=lambda:garde(1),garde14=lambda:garde(0,1),lanterne=lanterne,fleche=seule)
J.update({'cupidon%d'%i:vol(b) for i,b in enumerate((34,16,-4,-24,-38))});J.update({'cupidon%d'%(5+i):tire(t) for i,t in enumerate((.05,.4,.75,1))})
J.update(cupidon9=tire(0,1),cupidon10=chute,cupidon11=court(1),cupidon12=court(-1),cupidon13=sonne,cupidon14=vexe)
J.update({k:petit(f) for k,f in J.items() if k.startswith('cupidon')});J.update({'culbute%d'%i:culbute(i) for i in range(10)});J.update({'cochon%d'%i:cochon(i) for i in range(4)});J.update(grimpe0=grimpe(1),grimpe1=grimpe(-1));J.update({'tir%d'%i:tir(i) for i in range(4)})
T.JEUX['vie'].update({k:(f,None) for k,f in J.items()})
if __name__=='__main__':
    import sys;w,h,sp=map(int,sys.argv[1:4])
    for s in sys.argv[4:] or J:V.rendre(s,w,h,sp)
