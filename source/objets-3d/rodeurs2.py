# La suite de rodeurs.py : pyromane, dictateur, corbeau, joueur de flûte, enfant sauvage, chien-loup, hibou, ours et son maître, juge, idiot, bouc, mouton, ange, mercenaire, et leurs objets.
# python rodeurs2.py 640 760 32 [noms]  -> out/plat/<nom>.png. Mêmes règles : des pions souples, à chacun son regard.
import rodeurs as Z
from rodeurs import *
POSES,OBJETS=Z.POSES,{};Z.DUR=1;Z.SENS=-1
POSES.clear()
# ---- Le pyromane : un oeil plus grand que l'autre, de la suie, un sourire qui monte trop haut. Chaque mimique existe avec deux formes de flammes, pour que ses cheveux brûlent toujours.
def flammes(k,z=1.72,grand=1):
    for c,nb,r,l,q in(('#e8481c',11,.36,.46,.13),('#ff9a2a',9,.29,.38,.11),('#ffd860',6,.19,.27,.09)):
        for i in range(nb):
            a=2*pi*i/nb+.3*r;w=sin(i*2.4+k*2.1+r*9);h=l*(.8+.3*sin(i*1.7+k*3.1))*grand;y=r*sin(a)*.85+.05;x=r*cos(a)
            if y<-.2:h*=.6
            fil([(x,y,z-.05),(x*1.12+.03*w,y*1.05,z+h*.35),(x*.95+.08*w,y,z+h*.75),(x*.8+.15*w,y*.9,z+h*1.12)],(q,q*1.05,q*.55,.006),None,uni(c))
def pyromane(yeux='fou',b='coin',k=0,joue_=0,grand=1):
    B,PE='#5a2f2a','#d99a72';P.corps(B);P.col('#c79a5c');crane(PE);sph(.4,(0,.09,1.62),m('#b3341a'),(1.04,.95,1));flammes(k,grand=grand);nez('#c8805e',.06,-3);marque('#8a5238',1)
    for a,b_,r in((-38,-12,.06),(30,-26,.05),(12,30,.045)):n=len(O);sph(r,(0,0,0),uni('#7d4a40'),(1.2,.25,.8));colle(n,a,b_)   # la suie
    for s in(1,-1):
        a=s*20;g=s<0;K='#7a2412'
        if yeux=='fou':oeil(a,7,.115 if g else .085,.13 if g else .09,(0,0),.034 if g else .046,iris='#8a2a10');sourcil(a,32 if g else 21,.09,(-4 if g else -20)*s,.03,.026,K)
        elif yeux=='flamme':oeil(a,7,.12 if g else .1,.135 if g else .11,(-.5,.1),.055,iris='#ff8a1e');sourcil(a,33 if g else 29,.09,8*s,.03,.026,K)   # la flamme se reflète
        elif yeux=='colere':oeil(a,6,.095,.07 if g else .06,(-.3,-.3),.032,iris='#8a2a10',peau=PE,haut=.2,bas=.15,pente=-14*s);sourcil(a,14,.1,-24*s,0,.032,K)
        elif yeux=='souffle':clos(a,6,.075,-.02 if g else .02,.024,-14*s);sourcil(a,24,.08,-8*s,.02,.026,K)
        elif yeux=='miam':clos(a,7,.09,.055,.024);sourcil(a,31,.08,10*s,.03,.026,K)
        else:oeil(a,7,.115 if g else .085,.125 if g else .09,(.7,.05),.036,iris='#8a2a10',peau=PE,haut=.3);sourcil(a,30 if g else 20,.09,(6 if g else -14)*s,.02,.026,K)
    if b=='coin':bouche('coin',-22,0,.12,.09)
    elif b=='dents':bouche('dents',-23,0,.13,.045)
    elif b=='rire':bouche('rire',-23,0,.15,.11)
    elif b=='o':bouche('o',-22,0,.032,.036)
    elif b=='mache':bouche('trait',-22,.04 if k else -.04,.06,-.012);n=len(O);sph(.1,(0,0,0),m(PE),(1,.6,.9));colle(n,34 if k else -34,-16)
    elif b=='moue':bouche('trait',-24,0,.08,-.035)
L=[dict(yaw=-90+22.5*i) for i in range(5)]+[dict(yaw=-76,av=26,cou=(-4,0,0),yeux='cote',b='coin'),dict(yaw=-62,av=30,cou=(16,0,0),yeux='flamme',b='dents'),   # 5 : il verse ; 6 : il craque l'allumette
    dict(yaw=-20,av=6,cou=(4,-14,0),yeux='flamme',b='rire'),dict(yaw=-4,av=16,cou=(4,10,0),yeux='fou',b='coin'),   # 7 : ravi de sa flamme ; 8 : il nous regarde
    dict(yaw=-40,av=14,cou=(12,0,0),yeux='souffle',b='o'),dict(yaw=0,cote=-6,cou=(2,14,0),yeux='cote',b='coin'),   # 9 : il souffle ; 10 : ce sera pour plus tard
    dict(yaw=-16,cou=(-14,8,0),yeux='cote',b='moue'),dict(yaw=-24,cou=(6,-6,0),yeux='miam',b='mache'),dict(yaw=-10,cote=8,cou=(-4,-16,0),yeux='miam',b='rire'),dict(yaw=-85,av=14,cou=(-4,0,0),yeux='fou',b='dents')]   # 11 : c'est cuit ? ; 12 : il mâche ; 13 : un régal ; 14 : il marche
POSES['pyromane']=[pose(pyromane,k=k,**q) for k in(0,1) for q in L]   # 0 à 14, puis les mêmes avec d'autres flammes : 15 à 29
def cruche():c=m('#9a5a3a');lathe([(.001,0),(.2,0),(.3,.2),(.3,.42),(.16,.62),(.13,.74),(.2,.82)],(0,0,.4),c,48,solid=.03,sub=2);tube([(.24,0,.98),(.46,0,.92),(.4,0,.66),(.27,0,.6)],.04,c);tor(.3,.02,(0,0,.72),m('#d9a84e'))
def allumette():A.cyl(.035,.9,(0,0,.85),m('#ead2a4'),bev=.005);sph(.065,(0,0,1.33),m('#c2342a'),(1,1,1.3))
def broche(cuit=0):A.cyl(.022,1.1,(0,0,.7),m('#7a5232'),bev=.005);fil([(-.27,-.02,1.3),(-.12,-.04,1.25),(.12,-.04,1.25),(.27,-.02,1.3)],(.09,.115,.115,.09),'#8a3a20' if cuit else '#d98068');[tube([(x-.05,-.13,1.2),(x+.05,-.15,1.31)],.013,uni('#4a1a10')) for x in(-.13,0,.13) if cuit]
OBJETS.update(cruche=cruche,allumette=allumette,broche0=broche,broche1=lambda:broche(1))
# ---- Le dictateur : le menton d'abord. Deux petits yeux serrés sous la visière, une bouche énorme.
def dictateur(yeux='dur',b='moue',menton=0,visiere=0):
    B,PE='#5a6b42','#e0a884';P.corps(B)
    for s in(1,-1):n=len(O);ext([(-.16,-.05),(.16,-.05),(.16,.05),(-.16,.05)],.07,(0,0,0),m('#d9a84e'),.02,(0,0,0));group((0,R(s*14),0),(s*.27,-.02,1.14),1,O[n:]);[sph(.03,(s*(.2+.06*i),-.04,1.06-.02*i),m('#d9a84e')) for i in range(4)]
    for i,c in enumerate(('#c2342a','#3d6aa8','#d9a84e')):A.box((.06,.03,.08),(-.16+.13*i,-.36,.86),m('#b3262f'),.01);sph(.045,(-.16+.13*i,-.39,.78),m(c),(1,.4,1))
    P.col('#d9a84e');crane(PE);sph(.18,(0,-.24-.05*menton,1.24+.02*menton),m(PE),(1.25,1,.72));nez('#d08a68',.07,-2,1.06);marque('#a5694c',0);c=m('#4a5a36')
    k=len(O);lathe([(.43,-.05),(.44,.1),(.58,.26),(.55,.33),(.3,.37),(.001,.38)],(0,.04,1.76),c,48,lambda x,y,z:(x,y,z+max(0,y)*.12),sub=2);tor(.435,.045,(0,.03,1.78),m('#2e2a26'));ext(rnd([(-.42,.0),(.42,.0),(.3,-.24),(-.3,-.24)],.12),.045,(0,-.33,1.73),m('#2e2a26'),.015,(R(-14),0,0));sph(.07,(0,-.47,1.98),m('#d9a84e'),(1,.5,1));group((R(visiere),0,0),(0,0,0),1,O[k:])
    for s in(1,-1):fil([(0,-.45,1.41),(s*.08,-.45,1.43),(s*.16,-.42,1.39)],(.035,.045,.012),'#2e2a26')
    for s in(1,-1):
        a=s*18
        if yeux=='dur':n=len(O);sph(1,(0,0,0),uni(NO),(.042,.03,.03));colle(n,a,5);sourcil(a,14,.085,-20*s,0,.032,'#2e2a26')
        elif yeux=='crie':n=len(O);tube([(s*-.06,0,-.035),(s*.055,-.012,.0),(s*-.045,0,.035)][::s],.022,uni(NO));colle(n,a,7);sourcil(a,17,.09,-28*s,0,.034,'#2e2a26')
        elif yeux=='loin':point(a,8,.036,.044);sourcil(a,22,.085,-4*s,.03,.03,'#2e2a26')
        elif yeux=='scrute':oeil(a,6,.08,.055,(0,-.6),.03,peau=PE,haut=.3,bas=.12);sourcil(a,15 if s<0 else 23,.085,(-16 if s<0 else 4)*s,.01,.032,'#2e2a26')
        elif yeux=='fier':clos(a,6,.065,-.022);sourcil(a,21,.085,4*s,.035,.03,'#2e2a26')
        else:point(a+9,6,.036,.04);sourcil(a,24 if s>0 else 16,.085,(8 if s>0 else -14)*s,.02,.03,'#2e2a26')
    if b=='moue':bouche('trait',-32,0,.08,-.03)
    elif b=='cri':bouche('rire',-31,0,.12,.13)
    elif b=='hurle':bouche('o',-31,0,.12,.115)
    elif b=='serre':bouche('dents',-32,0,.1,.032)
    elif b=='fier':bouche('trait',-32,0,.1,.028)
perso('dictateur',dictateur,
    dict(yaw=-85,av=-9,cou=(-4,0,0),yeux='dur'),dict(yaw=-85,av=-4,cou=(0,0,0),yeux='dur',menton=1),   # 5, 6 : il défile, le torse bombé
    dict(yaw=-24,av=12,cou=(-6,-8,0),yeux='crie',b='cri'),dict(yaw=22,av=14,cou=(-8,10,0),yeux='crie',b='hurle'),dict(yaw=0,av=-12,cou=(-14,0,0),e=1.08,yeux='crie',b='hurle',menton=1),dict(yaw=0,av=22,cou=(4,0,0),e=.94,yeux='crie',b='serre'),   # 7 à 10 : le discours
    dict(yaw=0,av=-8,cou=(-10,0,0),e=1.05,yeux='fier',b='fier',menton=1),dict(yaw=30,av=-8,cou=(-8,0,0),yeux='loin',b='moue',menton=1),   # 11, 12 : il attend les bravos ; il regarde l'avenir
    dict(yaw=-70,av=24,cou=(16,0,0),yeux='scrute',b='moue'),dict(yaw=-70,av=30,cou=(20,10,0),yeux='scrute',b='serre'),   # 13, 14 : l'inspection
    dict(yaw=-40,av=36,cou=(8,0,0),yeux='dur',b='moue'),dict(yaw=-60,av=-4,cou=(6,0,0),yeux='fier',b='fier',menton=1),   # 15 : il la redresse ; 16 : voilà
    dict(yaw=0,cote=-6,cou=(4,8,0),yeux='cote',b='moue'),dict(yaw=0,av=5,cou=(6,0,0),yeux='dur',b='serre'),dict(yaw=0,av=16,cou=(10,0,0),yeux='fier',b='fier'))   # 17 à 19
def caisse():
    w,c=m('#a8713f'),m('#7a4c28')
    A.box((1.0,.8,.5),(0,0,.27),w,.02);[A.box((1.04,.05,.09),(0,-.41,z),c,.01) for z in(.08,.46)];[A.box((.09,.05,.5),(s*.47,-.42,.27),c,.01) for s in(1,-1)];n=len(O);A.box((.09,.04,.95),(0,-.42,0),c,.01);group((0,R(62),0),(0,0,.27),1,O[n:])
OBJETS.update(caisse=caisse)
# ---- Le corbeau : un pion qui a des ailes. Un oeil rond et jaune de chaque côté, jamais une paupière : tout est dans la tête qui penche, par à-coups.
def corbeau(aile=0,plie=0,bec=0,oeil_=(0,0),huppe=0,rond=.078,saute=0,grand=0,bout=0):
    B,B2,OR_='#201e33','#34314e','#e0a23a';P.corps(B);f=m(B);sph(.4,(0,0,1.55),f,(.98,1.02,1.02))
    for i,x in enumerate((-.1,0,.1)):fil([(x*.6,.05,1.88),(x*1.5,.12+.08*huppe,2.08+.06*(i==1)+.07*huppe),(x*2.6,.28-.1*huppe,2.18+.05*(i==1)+.12*huppe)],(.075,.055,.008),B2)
    for s,g in((1,1),(-1,.8)):
        k=len(O);lathe([(.17,-.04),(.155,.14),(.095,.36),(.001,.6)],(0,0,0),m('#8d8798' if s>0 else '#6a6478'),32,lambda x,y,z:(x*.8,y*(.62 if s>0 else .4),z*g),sub=2);group((R(90+(4 if s>0 else 2)-(-6*bec if s>0 else 22*bec)),0,0),(0,-.33,1.54-(0 if s>0 else .055)),1,O[k:])
    for s in(1,-1):n=len(O);sph(1,(0,0,0),uni('#f3c53f'),(rond,.04,rond));sph(.034,(oeil_[0]*.035*s,-.036,oeil_[1]*.035),uni('#17131f'),(1,.5,1));colle(n,s*40,12);sourcil(s*38,23,.1,-14*s,0,.036,'#1c1a30')
    if grand:   # en vol : deux grandes ailes ouvertes face à nous. aile : l'angle du bras ; bout : le bout de l'aile traîne derrière le battement
        for s in(1,-1):
            k=len(O);a=R(aile);b=R(aile+bout);E=Vector((.62*cos(a),0,.62*sin(a)));F=E+Vector((.72*cos(b),0,.72*sin(b)));fil([(0,0,0),tuple(E*.55+Vector((0,-.02,.05))),tuple(E),tuple(E.lerp(F,.6)+Vector((0,0,.02))),tuple(F)],(.12,.115,.095,.06,.02),'#4b4770')
            for i in range(11):   # les plumes, du bout de l'aile jusqu'au corps
                u=i/10;p=F.lerp(E,min(1,u*1.9)) if u<.526 else E.lerp(Vector((.1,0,0)),(u-.526)/.474);l=(.3+.62*sin(pi*min(1,.3+u*.72)))*(1 if u<.8 else .8);g=aile+bout*(1-u)-8-78*u**.8;q=len(O)
                ext(rnd([(-.03,-.075),(l*.72,-.088),(l,0),(l*.72,.088),(-.03,.075)],.06,4),.03,(0,0,0),m('#5a5582' if i%2 else '#3a3658'),.008,(R(90),0,0));group((0,R(-g),0),(p.x,.03+.011*i,p.z),1,O[q:])
            group((0,0,0),(.17,.07,1.02),1,O[k:]) if s>0 else miroir(O[k:],(.17,.07,1.02))
        k=len(O);[ext(rnd([(-.07,0),(.07,0),(.1,-.5),(0,-.58),(-.1,-.5)],.05,4),.03,(0,.02*abs(i),0),m('#3a3658' if i%2 else '#5a5582'),.008,(R(90),0,R(0))) and group((0,R(-16*i),0),(0,0,0),1,O[-1:]) for i in(-2,-1,0,1,2)];group((R(-24),0,0),(0,.3,.42),1,O[k:])
        return
    for s in(1,-1):   # l'aile : cinq grandes plumes en éventail ; aile = l'angle (en degrés, vers le haut) ; plie : repliée contre le corps
        k=len(O)
        for i in range(6):
            q=len(O);l=(1.05-.09*i)*(1-.45*plie);ext(rnd([(0,-.07),(l*.8,-.085),(l,.0),(l*.8,.085),(0,.07)],.05,4),.035,(0,0,0),m(B2 if i%2 else B),.01,(R(90),0,0));group((0,R(i*(17-12*plie)),0),(0,.012*i,0),1,O[q:])
        group((0,R(-aile+(84 if plie else 0)),0),(0,0,0),1,O[k:]);group((0,0,0) if s>0 else (0,0,pi),(s*.2,.1,1.06),1,O[-1:])
def miroir(l,p):e=group((0,0,0),p,1,l);e.scale=(-1,1,1);e.location=(-p[0],p[1],p[2])
def vol_(a,b=0,tete=0,yaw=-34,cote=0,**k):return pose(corbeau,yaw=yaw,av=20,cote=cote,cou=(-8+tete,0,-16),grand=1,aile=a,bout=b,**k)
POSES['corbeau']=[pose(corbeau,plie=1,**q) for q in RONDE]+[vol_(52,-26),vol_(26,8),vol_(-4,20),vol_(-32,26),vol_(-8,-30),   # 5 à 9 : il vole, les ailes grandes ouvertes
    vol_(34,-10,14,yaw=-12,bec=1,oeil_=(0,-1)),   # 10 : il lâche sa plume
    pose(corbeau,yaw=-30,av=-12,cou=(12,0,0),grand=1,aile=58,bout=-14,huppe=1),   # 11 : il se pose
    pose(corbeau,yaw=-40,plie=1,cou=(0,26,0)),pose(corbeau,yaw=-20,plie=1,cou=(0,-24,16)),pose(corbeau,yaw=-70,plie=1,av=16,cou=(18,0,0),bec=1),   # 12 à 14 : la tête par à-coups, il croasse
    pose(corbeau,yaw=-10,plie=1,e=1.16,cou=(-4,0,0),rond=.15,huppe=1),   # 15 : la lumière !
    pose(corbeau,yaw=-34,e=1.12,grand=1,aile=4,rond=.13),pose(corbeau,yaw=-34,e=1.12,grand=1,aile=4,rond=.13,oeil_=(-1,0)),   # 16, 17 : la girouette, raide ; seul l'oeil bouge
    pose(corbeau,yaw=0,e=1.12,grand=1,aile=4,rond=.13),pose(corbeau,yaw=-20,e=1.06,grand=1,aile=-20,bout=10,rond=.13)]   # 18, 19
# ---- Le joueur de flûte : les yeux mi-clos de quelqu'un qui n'est pas là, des joues qui se gonflent, les sourcils qui suivent la mélodie
def flute(yeux='reve',gonfle=0,joue_=1,h=0,baisse=0):
    B,PE='#2f5c3c','#d09a72';P.corps(B);tor(.27,.07,(0,0,1.14),m('#c23b32'));fil([(.12,-.22,1.1),(.2,-.4,.95),(.17,-.44,.72)],(.06,.085,.03),'#c23b32');crane(PE);sph(.41,(0,.08,1.58),m('#5e3216'),(1.03,.96,1));[fil([(s*.36,-.04,1.6),(s*.39,-.06,1.4),(s*.33,-.08,1.18)],(.07,.075,.015),'#5e3216') for s in(1,-1)];nez('#c98660',.06,0);marque('#a06a48',0);fil([(0,-.36,1.3),(0,-.39,1.2),(.02,-.36,1.06)],(.05,.045,.008),'#5e3216');n=len(O);sph(1,(0,0,0),uni('#9a6444'),(.36,.03,.075));colle(n,0,21,k=.99)
    lathe([(.001,.92),(.05,.84),(.2,.44),(.36,.12),(.4,.03),(.62,-.02),(.68,.02)],(0,.02,1.76),m('#264d33'),48,lambda x,y,z:(x+max(0,z-.3)*.22,y,z),solid=.03,sub=2);tor(.385,.035,(0,.02,1.82),m('#c79a5c'));n=len(O);fil([(0,0,0),(.12,0,.26),(.34,0,.44),(.56,0,.46)],(.03,.07,.075,.01),'#e0a23a');group((0,R(6*h),0),(.32,-.08,1.88),1,O[n:])
    if gonfle:
        for s in(1,-1):n=len(O);sph(.09*gonfle+.03,(0,0,0),m('#d09a72'),(1,.6,.9));colle(n,s*36,-17)
    else:joues('#dd9878',-12,34,.06)
    for s in(1,-1):
        a=s*19;K='#4a2610'
        if yeux=='reve':oeil(a,6,.078,.085,(-.1,-.55),.042,iris='#3d7a42',peau=PE,haut=.62);sourcil(a,28+4*h*s,.075,(10+8*h)*s,.03,.02,K)
        elif yeux=='ferme':clos(a,5,.075,-.034,.02);sourcil(a,28+5*h*s,.075,(10+8*h)*s,.035,.02,K)
        elif yeux=='curieux':oeil(a,7,.082,.1,(-.75,-.1),.042,iris='#3d7a42');sourcil(a,29 if s<0 else 24,.075,(4 if s<0 else -8)*s,.03,.02,K)
        elif yeux=='surpris':oeil(a,8,.095,.115,(-.55,.1),.034,iris='#3d7a42');sourcil(a,34,.075,10*s,.035,.02,K)
        elif yeux=='defi':oeil(a,6,.085,.085,(-.7,0),.042,iris='#3d7a42',peau=PE,haut=.34,pente=-9*s);sourcil(a,20,.08,-12*s,.015,.022,K)
        else:clos(a,6,.075,.045,.02);sourcil(a,28,.075,8*s,.03,.02,K)
    if joue_:   # la flûte à la bouche, vers sa gauche
        n=len(O);A.cyl(.036,.98,(0,0,0),m('#d9a84e'),(0,pi/2,0),.01);[A.cyl(.044,.04,(x,0,0),m('#9a6a2c'),(0,pi/2,0),.008) for x in(-.44,-.05,.42)];[sph(.017,(-.4+.1*i,-.034,.012),uni('#4a2a14')) for i in range(6)];group((0,R(-13+8*baisse),R(8)),(-.36,-.5,1.36),1,O[n:]);bouche('o',-24,0,.026,.022)
    else:bouche('trait',-24,0,.09,.035)
perso('flute',flute,
    dict(yaw=-24,cote=-9,cou=(6,-10,0),yeux='reve',gonfle=.5,h=-1),dict(yaw=-20,cou=(2,0,0),yeux='ferme',gonfle=1),dict(yaw=-16,cote=9,cou=(6,10,0),yeux='reve',gonfle=.5,h=1),dict(yaw=-20,av=-8,cou=(-10,0,0),e=1.06,yeux='ferme',gonfle=1,baisse=-1),   # 5 à 8 : il se balance en jouant
    dict(yaw=-44,av=6,cou=(4,0,0),yeux='curieux',gonfle=.6),dict(yaw=-50,av=-14,cou=(-6,0,0),yeux='surpris',gonfle=.2),   # 9, 10 : la corde bouge ?
    dict(yaw=-50,cote=-10,cou=(0,-12,0),yeux='defi',gonfle=1,h=-1),dict(yaw=-46,cote=10,cou=(0,14,0),yeux='defi',gonfle=.6,h=1),dict(yaw=-50,av=18,cou=(-8,0,0),yeux='defi',gonfle=1,baisse=1),   # 11 à 13 : il la charme
    dict(yaw=-50,cou=(4,-10,0),yeux='curieux',joue_=0),dict(yaw=-10,cou=(6,12,0),yeux='content',joue_=0),   # 14 : il s'arrête ; 15 : il est ravi
    dict(yaw=-85,av=9,cou=(-4,0,0),yeux='reve',gonfle=.5),dict(yaw=-85,av=2,cou=(6,0,0),yeux='ferme',gonfle=1),dict(yaw=0,av=22,cou=(12,0,0),yeux='content',joue_=0),dict(yaw=0,cou=(0,-8,0),yeux='reve',gonfle=.7))   # 16, 17 : il marche ; 18 : il salue
# ---- L'enfant sauvage : de grands yeux verts qui n'ont jamais vu une maison, des dents, des feuilles plein la tête
def sauvage(yeux='curieux',b=None,boule=0,poil=0):
    B,PE,H='#5e4428','#b97f55','#2e1c12';P.corps(B)
    for i in range(12):a=2*pi*i/12;touffe(.11,.34,(.3*cos(a),.3*sin(a),.72),(0,R(154),a),'#465f2c' if i%2 else '#587438')
    crane(PE);h=m(H);sph(.42,(0,.08,1.62),h,(1.02,.95,.98))
    for i in range(17):
        a=R(-160+20*i);z=1.72+.18*sin(i*2.1);y=.12-.34*cos(a)
        if y>-.18 or i%2:touffe(.12,.36+.12*poil,(.36*sin(a),y,z),(R(-20*cos(a)),R(math.degrees(sin(a))*1.1),0),H)
    for i in range(9):a=R(-72+18*i);n=len(O);ext([(0,.12),(.06,.02),(0,-.1),(-.06,.02)][::-1],.03,(0,0,0),m('#4c6a2e' if i%2 else '#60803c'),.01);colle(n,math.degrees(a),36,(i%3-1)*24,1.03)
    nez('#a5683f',.055,-3);trait([(-62,6),(-34,7),(0,6),(34,7),(62,6)],.085,'#4a3026',.93);[tube([Z_ for Z_ in [(s*.3,-.31,1.47-.06*i),(s*.2,-.375,1.455-.06*i)]],.016,uni('#7fd0c0')) for s in(1,-1) for i in(0,1)]
    for s in(1,-1):
        a=s*20;K=H
        if yeux=='curieux':oeil(a,7,.1,.12,(-.3,.2),.06,iris='#4f8f3a');sourcil(a,30,.07,(6 if s<0 else -6)*s,.02,.026,K)
        elif yeux=='imite':oeil(a,7,.09,.1,(.8,.3),.05,iris='#4f8f3a');sourcil(a,26,.07,-10*s,.01,.026,K)
        elif yeux=='hurle':clos(a,6,.075,.03,.022,10*s);sourcil(a,24,.075,18*s,.02,.026,K)
        elif yeux=='vexe':oeil(a,6,.098,.09,(-.75,.4),.045,iris='#4f8f3a',peau=PE,haut=.36,pente=-14*s);sourcil(a,17,.09,-22*s,0,.032,K)
        elif yeux=='ebahi':oeil(a,8,.12,.14,(-.4,.5),.04,iris='#4f8f3a');sourcil(a,35,.07,6*s,.03,.026,K)
        elif yeux=='content':clos(a,7,.08,.05,.022);sourcil(a,29,.07,6*s,.02,.026,K)
        else:oeil(a,6,.095,.075,(0,-.1),.046,iris='#4f8f3a',peau=PE,haut=.3,bas=.16);sourcil(a,18,.08,-14*s,0,.03,K)
    if b=='o':bouche('o',-24,0,.075,.08)
    elif b=='grogne':bouche('dents',-23,0,.11,.036)
    elif b=='petit':bouche('o',-23,0,.03,.03)
    elif b=='rire':bouche('rire',-23,0,.12,.09)
    else:bouche('trait',-23,0,.055,.012)
perso('sauvage',sauvage,
    dict(yaw=-70,av=32,cou=(-20,0,0),e=.86,yeux='mefiant'),dict(yaw=-70,av=26,cou=(-12,0,0),e=.92,yeux='mefiant'),   # 5, 6 : il avance, accroupi
    dict(yaw=-56,av=10,cou=(-18,14,0),e=1.12,yeux='curieux',b='petit'),dict(yaw=-56,av=6,cou=(-14,-18,0),e=1.08,yeux='curieux'),   # 7, 8 : qu'est-ce que c'est ?
    dict(yaw=-10,cote=-16,cou=(0,-8,0),yeux='imite',b='petit'),dict(yaw=10,cote=16,cou=(0,8,0),yeux='imite',b='petit'),dict(yaw=0,av=24,cou=(14,0,0),yeux='imite'),dict(yaw=0,av=-10,cou=(-14,0,0),e=1.12,yeux='imite',b='rire'),   # 9 à 12 : il imite l'ombre
    dict(yaw=-60,av=-8,cou=(-44,0,0),e=1.14,yeux='hurle',b='o',poil=1),dict(yaw=-60,av=-12,cou=(-48,0,0),e=1.18,yeux='hurle',b='o',poil=1.4),   # 13, 14 : il hurle à la lune
    dict(yaw=-66,cou=(-14,10,0),yeux='ebahi',b='petit'),dict(yaw=-66,av=16,cou=(-16,0,0),yeux='vexe',b='grogne',poil=1),dict(yaw=-66,av=26,cou=(-26,0,0),e=1.08,yeux='vexe',b='o',poil=1.4),   # 15 : on lui répond ? ; 16, 17 : la dispute
    dict(yaw=0,cou=(4,-14,0),yeux='content',b='rire'),dict(yaw=-85,av=22,cou=(-12,0,0),yeux='curieux'))   # 18, 19
# ---- Le hibou : deux phares, une tête qui tourne toute seule
def hibou(yeux='lourd',bec=0,ailes=0,tour=0):
    c,c2=m('#5a5078'),m('#7d73a0');lathe([(.001,0),(.28,0),(.38,.2),(.4,.55),(.32,.85),(.001,.95)],(0,0,0),c,sub=2);sph(.3,(0,-.14,.5),c2,(.9,.75,1.15));n=len(O);sph(.36,(0,0,1.02),c,(1.12,.95,.88));[lathe([(.11,-.03),(.06,.13),(.001,.26)],(s*.23,0,1.22),c,sub=2) for s in(1,-1)];lathe([(.055,0),(.001,.14+.03*bec)],(0,-.36,.99),m('#e0a23a'),16);O[-1].rotation_euler=(R(150),0,0)
    for s in(1,-1):
        sph(.17,(s*.16,-.265,1.05),c2,(1,.45,1));z=1.05
        if yeux=='lourd':oeil(s*23,9,.115,.115,(0,-.2),.055,iris='#17131f',peau='#5a5078',haut=.55,z=.99)
        elif yeux=='rond':oeil(s*23,9,.125,.125,(0,0),.045,iris='#17131f',z=.99)
        else:oeil(s*23,9,.12,.1,(-.5,-.5),.045,iris='#17131f',peau='#5a5078',haut=.3,pente=-18*s,z=.99)
    if bec:n2=len(O);sph(1,(0,0,0),uni('#4a1626'),(.045,.03,.05));colle(n2,0,-6,z=.96)
    group((0,0,R(tour)),(0,0,0),1,O[n:])
    for s in(1,-1):k=len(O);sph(.24,(0,0,-.2),m('#4a4166'),(.32,.8,1.1));group((0,R(-s*70*ailes),0),(s*.37,.02,.75),1,O[k:])
POSES['hibou-village']=[pose(hibou,yaw=8),pose(hibou,yaw=8,yeux='rond'),pose(hibou,yaw=8,yeux='rond',bec=1),pose(hibou,yaw=20,yeux='fache',bec=1,ailes=.5),pose(hibou,yaw=20,yeux='fache',ailes=1,bec=1),pose(hibou,yaw=20,yeux='fache'),pose(hibou,yaw=8,tour=-60,yeux='rond'),pose(hibou,yaw=8,tour=180),pose(hibou,yaw=8,tour=60,yeux='lourd'),pose(hibou,yaw=8,cou=(0,24,0),yeux='rond')]
# ---- Le chien-loup : coupé en deux de haut en bas. À gauche sur l'image le chien, brun, l'oeil rond et l'oreille molle ; à droite le loup, bleu, l'oeil en amande et l'oreille droite. Chaque moitié a son avis.
def moitie(n,droite):   # ne garde qu'un côté de ce qui vient d'être fait
    import bmesh
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();vieux=O[n:];neufs=[]
    for o in vieux:
        if o.type=='EMPTY':continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world.copy());b=bmesh.new();b.from_mesh(me);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,0),plane_no=(1,0,0),clear_inner=droite,clear_outer=not droite);b.to_mesh(me);b.free()
        x=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(x);neufs.append(x)
        for k in o.keys():
            if k=='libre':x['libre']=1
    for o in vieux:bpy.data.objects.remove(o,do_unlink=True)
    del O[n:];O.extend(neufs)
def chienloup(chien='joie',loup='froid',langue=0,gueule=0,q=0,oreille=0,couchee=0,croc=0):
    CH,CC,LO,LC='#7e5232','#c9ae88','#39425f','#98a2ba'
    for droite,F,C in((0,CH,CC),(1,LO,LC)):
        n=len(O);P.corps(F);sph(.4,(0,0,1.55),m(F),(1.04,.96,.95));s=1 if droite else -1
        sph(.2,(s*.22,-.17,1.43),m(C if not droite else F),(1.05,1,.9));touffe(.12,.3,(s*.3,.0,1.42),(0,R(s*(112 if droite else 128)),0),F);touffe(.12,.32,(s*.27,.0,1.3),(0,R(s*142),0),F if droite else C)
        k=len(O);lathe([(.001,-.06),(.23,0),(.185,.17),(.135,.33),(.11,.4),(.001,.43)],(0,0,0),m(F),32,lambda x,y,z:(x,y*.82,z),sub=2);lathe([(.001,-.02),(.205,.03),(.16,.2),(.12,.35),(.001,.41)],(0,-.08,.015),m(C),32,lambda x,y,z:(x,y*.6,z),sub=2);group((R(88),0,0),(0,-.25,1.5),1,O[k:])
        for x,l in((0,.3),(.12*s,.26)):touffe(.13,l,(x,-.16,1.1),(R(158),0,R(x*200)),C)
        moitie(n,bool(droite))
    sph(.085,(0,-.68,1.56),m('#1f1826'),(1.12,.85,.85));tor(.255,.05,(0,0,1.13),m('#c23b32'));A.cyl(.075,.035,(0,-.3,1.03),m('#d9a84e'),(pi/2,0,0),.01)
    fil([(-.24,.05,1.82),(-.44,.0,1.86+.16*oreille),(-.52,-.03,1.62+.36*oreille),(-.47-.08*oreille,-.05,1.4+.62*oreille)],(.09,.13,.13,.05),'#5a3820')   # l'oreille molle
    k=len(O);lathe([(.17,-.06),(.155,.1),(.09,.34),(.001,.52)],(0,0,0),m(LO),28,lambda x,y,z:(x,y*.5,z),sub=2);lathe([(.105,0),(.085,.12),(.04,.28),(.001,.36)],(0,-.05,0),m('#e2a8b4'),28,lambda x,y,z:(x,y*.4,z),sub=2);group((R(-6+20*couchee),R(15+55*couchee),0),(.23,.03,1.79),1,O[k:])
    P_=((0,.42,.14),(.1+.2*q,.72,.24),(.12+.45*q,.9,.62),(.06+.6*q,.82,1.05));queue(P_,(.07,.15,.19,.012),LO,.62,LC)
    if gueule:k=len(O);lathe([(.001,0),(.13,.02),(.1,.18),(.06,.3),(.001,.33)],(0,0,0),m('#7a2436'),32,lambda x,y,z:(x,y*.45,z),sub=2);group((R(90+gueule),0,0),(0,-.24,1.41),1,O[k:])
    if langue:fil([(-.04,-.5,1.38),(-.07,-.6,1.34),(-.08,-.63,1.28),(-.08,-.62,1.23)],(.04,.05,.045,.02),None,uni('#a8485a'))
    if croc:[lathe([(.028,0),(.001,.1)],(x,-.56,1.44),uni('#f6f1ea'),12) for x in(.06,.12)];O[-1].rotation_euler=(pi,0,0);O[-2].rotation_euler=(pi,0,0)
    a=-25   # l'oeil du chien
    if chien=='joie':n=len(O);sph(1,(0,0,0),uni('#2a1810'),(.058,.03,.05));colle(n,a,12);sourcil(a,34,.05,-10,.02,.034,CC)
    elif chien=='digne':clos(a,12,.065,-.024,.022);sourcil(a,29,.05,-8,.02,.034,CC)
    elif chien=='coin':oeil(a,13,.085,.09,(.9,-.1),.048,iris='#2a1810',peau=CH,haut=.2);sourcil(a,32,.05,-22,.01,.034,CC)
    elif chien=='fou':oeil(a,13,.095,.1,(-.5,.1),.05,iris='#2a1810');sourcil(a,40,.05,-6,.03,.034,CC)
    elif chien=='triste':n=len(O);sph(1,(0,0,0),uni('#2a1810'),(.056,.03,.046));colle(n,a,11);sourcil(a,27,.055,-26,.01,.034,CC)
    else:clos(a,13,.07,.045,.022);sourcil(a,32,.05,-8,.02,.034,CC)
    a=25   # celui du loup
    if loup=='froid':oeil(a,13,.095,.066,(0,0),.034,iris='#17131f',peau=LO,haut=.26,pente=-18);sourcil(a,22,.085,-24,0,.032,'#2e3a6c')
    elif loup=='coin':oeil(a,13,.095,.07,(-.95,-.1),.034,iris='#17131f',peau=LO,haut=.24,pente=-20);sourcil(a,21,.085,-28,0,.032,'#2e3a6c')
    elif loup=='soupir':clos(a,12,.07,-.01,.022,-10);sourcil(a,24,.08,-6,.01,.032,'#2e3a6c')
    elif loup=='tremble':oeil(a,13,.1,.1,(-.8,.3),.026,iris='#17131f',peau=LO,haut=.12);sourcil(a,28,.08,-14,.01,.032,'#2e3a6c')
    elif loup=='fou':oeil(a,13,.1,.1,(-.5,.1),.032,iris='#17131f');sourcil(a,36,.08,6,.03,.032,'#2e3a6c')
    else:clos(a,13,.075,.045,.022);sourcil(a,28,.08,6,.02,.032,'#2e3a6c')
perso('chien-loup',chienloup,
    dict(yaw=-85,av=12,cou=(-4,0,0),q=.2),dict(yaw=-85,av=3,cou=(6,0,0),q=-.2),   # 5, 6 : il marche
    dict(yaw=-54,cote=-8,cou=(-4,-12,0),chien='joie',loup='coin',q=.8,langue=1),dict(yaw=54,cote=8,cou=(4,10,0),chien='coin',loup='froid',couchee=.4),   # 7 : la maison, dit le chien ; 8 : la forêt, dit le loup
    dict(yaw=0,cote=-12,cou=(0,-14,0),chien='joie',loup='soupir',langue=1,q=1),dict(yaw=0,cote=12,cou=(0,14,0),chien='triste',loup='froid',q=-.4,croc=1),   # 9, 10 : tiré d'un côté, puis de l'autre
    dict(yaw=0,av=-7,cou=(-12,0,0),e=1.08,chien='digne',loup='froid'),dict(yaw=0,av=-7,cou=(-12,0,0),e=1.08,chien='coin',loup='froid',oreille=.4),   # 11 : très digne ; 12 : un oeil sur le bâton
    dict(yaw=0,av=-4,cou=(-8,-6,0),e=1.05,chien='fou',loup='tremble',oreille=.7,q=.7),dict(yaw=0,av=-4,cou=(-8,6,0),e=1.05,chien='fou',loup='tremble',oreille=.3,q=-.7),   # 13, 14 : il tremble, il craque
    dict(yaw=-80,av=30,cou=(-22,0,0),e=1.1,chien='fou',loup='fou',langue=1,gueule=26,oreille=1,q=.6),dict(yaw=-80,av=14,cou=(-8,0,0),chien='fou',loup='fou',langue=1,gueule=26,oreille=.4,q=-.6),   # 15, 16 : il court après
    dict(yaw=-40,cou=(-6,-8,0),chien='content',loup='content',gueule=14,q=1),dict(yaw=-40,cou=(-6,8,0),chien='content',loup='content',gueule=14,q=-1),   # 17, 18 : le bâton dans la gueule
    dict(yaw=0,cou=(10,0,0),chien='joie',loup='soupir',q=.4))   # 19
def baton():fil([(-.55,0,.5),(-.2,-.02,.54),(.2,0,.49),(.56,0,.53)],(.05,.055,.05,.045),'#8a5a34');tube([(.18,0,.5),(.3,-.02,.64)],.028,m('#8a5a34'))
OBJETS.update(baton=baton)
# ---- L'ours : tout petit regard, énorme museau ; il a l'air de penser à autre chose, sauf quand il ne pense plus à rien d'autre
def ours(yeux='calme',gueule=0,oreilles=0,fronce=0):
    F,C='#4a3022','#8a6446';P.corps(F);sph(.4,(0,.02,.98),m(F),(1.12,.95,.72));tor(.33,.045,(0,0,1.16),m('#7d8090'));tor(.06,.018,(0,-.38,1.08),m('#a4a8b8'),(pi/2,0,0));f=m(F);trait([(26,34),(33,20),(35,6)],.014,'#9a6a58',1.13);sph(.46,(0,0,1.56),f,(1.06,.96,.95))
    for s in(1,-1):k=len(O);sph(.135,(0,0,.05),f,(1,.6,1));sph(.075,(0,-.06,.05),m('#2e1d16'),(1,.5,1));group((0,R(s*(38+34*max(0,-oreilles)-8*max(0,oreilles))),0),(s*.32,.02,1.86-.05*max(0,-oreilles)),1,O[k:])
    sph(.23,(0,-.36,1.44),m(C),(1.12,.85,.82));sph(.085,(0,-.56,1.54),m('#241a24'),(1.25,.8,.8));sph(.3,(0,-.17,1.72),f,(1.1,.8,.42))
    if fronce:[tube([(-.08,-.545+.05*i,1.6+.035*i),(0,-.57+.05*i,1.62+.035*i),(.08,-.545+.05*i,1.6+.035*i)],.012,m('#6b4128')) for i in range(2)]
    if gueule:n=len(O);A.box((.26,.03,.13*gueule),(0,-.555,1.345),uni('#4a1626'),.03);[lathe([(.03,0),(.001,.09)],(s*.085,-.575,1.4),uni('#f6f1ea'),12) for s in(1,-1)];[setattr(o,'rotation_euler',(pi,0,0)) for o in O[-2:]]
    else:tube([(0,-.555,1.47),(0,-.555,1.4),(-.08,-.53,1.36)],.014,uni('#4a1626'));tube([(0,-.555,1.4),(.08,-.53,1.36)],.014,uni('#4a1626'))
    for s in(1,-1):
        a=s*23
        if yeux=='calme':n=len(O);sph(1,(0,0,0),uni('#1f1620'),(.038,.04,.03));colle(n,a,13,k=1.12)
        elif yeux=='dort':clos(a,14,.05,-.026,.02);O[-1].scale=(1.0,1.0,1.0)
        elif yeux=='grogne':n=len(O);sph(1,(0,0,0),uni('#ffb43a'),(.056,.04,.036));sph(.02,(0,-.035,0),uni('#1f1620'));colle(n,a,15,k=1.12);n=len(O);tube([(-.08,0,0),(.08,0,0)],.034,m('#5c3a22'));colle(n,a,23,-24*s,1.12)
        elif yeux=='fier':clos(a,17,.055,.034,.02)
        else:n=len(O);sph(1,(0,0,0),uni('#1f1620'),(.04,.04,.032));colle(n,a+6,13,k=1.12);n=len(O);tube([(-.05,0,0),(.05,0,0)],.022,m('#5c3a22'));colle(n,a,28 if s<0 else 25,(10 if s<0 else -6)*s,1.1)
    fil([(0,.5,.2),(0,.64,.24)],(.1,.1),F)
perso('ours',ours,
    dict(yaw=-85,av=12,cou=(4,-4,0)),dict(yaw=-85,av=4,cou=(8,4,0),yeux='fier'),dict(yaw=-70,av=30,cou=(20,0,0),oreilles=.6),dict(yaw=-70,av=34,cou=(14,8,0),oreilles=1,yeux='cote'),   # 5, 6 : il marche ; 7, 8 : il flaire
    dict(yaw=-14,av=10,cou=(-6,0,0),e=1.06,yeux='grogne',gueule=1,oreilles=-1,fronce=1),dict(yaw=-8,av=16,cou=(-10,6,0),e=1.1,yeux='grogne',gueule=1.5,oreilles=-1,fronce=1),   # 9, 10 : il grogne
    dict(yaw=-10,av=10,cou=(18,12,0),e=.92,yeux='dort'),dict(yaw=-10,av=13,cou=(22,14,0),e=.88,yeux='dort'),   # 11, 12 : il s'endort
    dict(yaw=-80,av=-6,cou=(-6,0,0),yeux='fier'),dict(yaw=0,cou=(0,-10,0),yeux='fier'))   # 13, 14 : c'est lui qui promène
def montreur(yeux='las',b='moue',collier=1):
    B,PE='#7a3a5a','#d99a72';P.corps(B);ext([(-.16,.3),(.16,.3),(.24,-.34),(-.24,-.34)],.05,(0,-.33,.8),m('#e6cfa0'),.02,(R(72),0,0));lathe([(.2,-.06),(.3,-.03),(.31,.05),(.2,.07)],(0,0,1.14),m('#d9a84e' if not collier else '#4a2a22'),40,sub=2)
    if collier:A.cyl(.055,.04,(0,-.31,1.1),m('#d9a84e'),(pi/2,0,0),.01)
    crane(PE);sph(.41,(0,.07,1.6),m('#3a2430'),(1.02,.97,1));lathe([(.43,-.1),(.45,.04),(.36,.26),(.001,.34)],(0,.03,1.74),m('#c9a13c'),48,sub=2);tube([(.4,.1,1.7),(.56,.16,1.5),(.5,.2,1.3)],.07,m('#c9a13c'));nez('#c9805a',.09,-3);marque('#9a6244',1)
    for s in(1,-1):fil([(0,-.47,1.42),(s*.1,-.46,1.39),(s*.17,-.43,1.3)],(.035,.055,.02),'#3a2430');n=len(O);tor(.05,.014,(0,0,0),m('#d9a84e'),(pi/2,0,0));colle(n,s*78,-14)
    for s in(1,-1):
        a=s*20;K='#3a2430'
        if yeux=='las':oeil(a,5,.085,.085,(-.5,-.2),.04,peau=PE,haut=.52);sourcil(a,22,.085,14*s,.01,.028,K)
        elif yeux=='peur':oeil(a,7,.1,.12,(-.7,0),.03);sourcil(a,30,.08,18*s,.02,.028,K)
        elif yeux=='content':clos(a,6,.075,.045);sourcil(a,27,.08,6*s,.03,.028,K)
        else:oeil(a,6,.085,.09,(0,0),.042,peau=PE,haut=.4);sourcil(a,27 if s>0 else 20,.085,0,.02,.028,K)
    if b=='moue':bouche('trait',-30,0,.06,-.02)
    elif b=='o':bouche('o',-30,0,.045,.045)
    else:bouche('trait',-29,0,.09,.04)
perso('montreur',montreur,
    dict(yaw=-85,av=16,cou=(-10,0,0)),dict(yaw=-85,av=8,cou=(4,0,0)),dict(yaw=-85,av=34,cou=(-24,0,0),yeux='peur',b='o'),dict(yaw=0,cou=(4,10,0),yeux='nous'),   # 5, 6 : il suit ; 7 : il est tiré ; 8 : oui, bon
    dict(yaw=-50,av=-14,cou=(-4,0,0),yeux='peur',b='o'),dict(yaw=-50,cou=(8,-8,0),yeux='content',b='sourire'),dict(yaw=0,cou=(2,-8,0),yeux='content',b='sourire',collier=0),dict(yaw=0,av=14,cou=(8,0,0),yeux='las'),dict(yaw=-20,cou=(10,14,0),yeux='las'),dict(yaw=0,yeux='nous'))
# ---- Le juge : des bésicles, un seul sourcil qui bouge, une bouche en fer à cheval
def juge(yeux='severe',b='fer',perr=0):
    B,PE='#3a3444','#e6b495';P.corps(B);w=m('#f2eee6');n=len(O);A.box((.2,.05,.2),(0,-.3,1.06),w,.03);A.box((.24,.05,.24),(0,-.35,.86),w,.03);crane(PE)
    for a in range(-24,205,19):
        for y,q in((-.1,.43),(.14,.46),(.34,.34)):sph(.135,(q*cos(R(a)),y,1.62+.02*perr+q*sin(R(a))*.95),w)
    for s in(1,-1):[sph(.12,(s*(.42-.02*i),-.04,1.36-.15*i),w) for i in range(3)]
    nez('#cf8a70',.085,-6);marque('#a8705a',1,-6);joues('#df9a84',-14,34,.06)
    for s in(1,-1):
        a=s*18;g=s<0;K='#cfc8bc'
        if yeux!='ferme':n=len(O);tor(.1,.014,(0,-.05,0),m('#d9a84e'),(pi/2,0,0));colle(n,a,2)
        if yeux=='severe':oeil(a,3,.075,.075,(0,-.1),.036,peau=PE,haut=.36);sourcil(a,18 if g else 23,.09,(-20 if g else -6)*s,.01,.04,K)
        elif yeux=='dessus':oeil(a,9,.08,.07,(0,-.7),.034,peau=PE,haut=.2);sourcil(a,25,.09,-8*s,.02,.04,K)   # il nous regarde par-dessus ses bésicles
        elif yeux=='bond':oeil(a,4,.09,.1,(0,0),.03);sourcil(a,31,.085,8*s,.03,.04,K)
        elif yeux=='suit':oeil(a,5,.085,.095,(.4,.9),.034);sourcil(a,30,.085,8*s,.03,.04,K)
        elif yeux=='tape':clos(a,3,.07,.02,.024,-16*s);sourcil(a,15,.1,-28*s,0,.044,K)
        else:clos(a,4,.075,-.03);sourcil(a,21,.09,6*s,.02,.04,K)
    if b=='fer':bouche('trait',-28,0,.085,-.045)
    elif b=='cri':bouche('o',-27,0,.09,.09)
    elif b=='petit':bouche('o',-26,0,.028,.024)
    else:bouche('trait',-27,0,.06,0)
perso('juge',juge,
    dict(yaw=-85,av=6,cou=(-2,0,0),yeux='ferme',b='droit'),dict(yaw=-85,av=0,cou=(4,0,0),yeux='ferme',b='droit'),dict(yaw=-10,av=14,cou=(12,0,0),yeux='dessus'),   # 5, 6 : il marche ; 7 : il attend le silence
    dict(yaw=-30,av=-16,cou=(-8,0,0),e=1.1,yeux='tape',b='cri',perr=2),dict(yaw=-36,av=28,cou=(12,0,0),e=.92,yeux='tape',b='fer',perr=-1),   # 8, 9 : il lève le marteau, il tape
    dict(yaw=-20,av=-10,cou=(-34,0,0),e=1.08,yeux='suit',b='petit'),dict(yaw=10,av=-6,cou=(-20,-16,30),yeux='suit',b='petit'),   # 10, 11 : la tête du marteau s'envole
    dict(yaw=-20,av=6,cou=(16,0,0),yeux='bond',b='petit'),dict(yaw=0,cou=(4,0,0),yeux='severe'),dict(yaw=0,av=-6,cou=(-8,0,0),yeux='ferme'))   # 12 : il regarde le manche ; 13 : comme si de rien n'était
def manche():A.cyl(.05,.95,(0,0,.9),m('#8a5226'),bev=.02);A.cyl(.062,.05,(0,0,.5),m('#d9a84e'),bev=.01)
def tete_marteau():w=m('#8a5226');A.cyl(.2,.6,(0,0,1.45),w,(0,pi/2,0),.04);[A.cyl(.21,.06,(s*.19,0,1.45),m('#d9a84e'),(0,pi/2,0),.012) for s in(1,-1)]
def socle():lathe([(.001,0),(.4,0),(.42,.04),(.36,.12),(.32,.16),(.001,.17)],(0,0,0),m('#7a4524'),48,sub=2);tor(.38,.02,(0,0,.07),m('#d9a84e'))
OBJETS.update({'marteau-manche':manche,'marteau-tete':tete_marteau,'marteau-socle':socle})
# ---- L'idiot du village : les yeux ne regardent jamais au même endroit, et il est toujours content
def idiot(yeux='content',b='rire',gr=0):
    B,PE='#22594f','#ddd3c6';P.corps(B);[sph(.1,(.3*cos(2*pi*i/10),.3*sin(2*pi*i/10),1.13),m('#8a2438' if i%2 else '#a8782c')) for i in range(10)];crane(PE);nez('#c9b8a8',.06,-3);[trait([(s*20,20),(s*20,7),(s*20,-9)],.024,'#3a2430',.995) for s in(1,-1)];trait([(-34,-9),(-20,-19),(0,-24),(20,-19),(34,-9)],.013,'#8a1f2c',1.);joues('#ec8f7c',-12,35,.08);sph(.435,(0,.07,1.64),m('#8a2438'),(1.02,.96,.98))
    for x,c,h in((-1,'#8a2438',0),(0,'#a8782c',1),(1,'#a8782c',0)):
        g=gr*(1 if x>=0 else -1)
        P_=[(x*.18,.04,1.9),(x*.42,.06,2.16),(x*.68,.02,2.1+.12*g*x),(x*.76,-.02,1.84+.2*g*x)] if x else [(0,.06,1.95),(.03*gr,.1,2.2),(.1*gr,.04,2.4),(.18*gr,-.06,2.46)]
        fil(P_,(.2,.16,.1,.04),c);sph(.075,P_[-1],m('#ffd56a'))
    for s in(1,-1):
        a=s*20;K='#8a4a2a'
        if yeux=='content':clos(a,6,.085,.055);sourcil(a,27,.07,8*s,.03,.024,K)
        elif yeux=='loufoque':oeil(a,7,.105,.12,(s*.6,.5 if s>0 else -.4),.042,iris='#3a6aa0');sourcil(a,32 if s>0 else 27,.07,6*s,.035,.024,K)
        elif yeux=='emu':n=len(O);sph(1,(0,0,0),uni(NO),(.05,.03,.055));colle(n,a,6);sourcil(a,31,.07,20*s,.01,.024,K)
        elif yeux=='clin':(clos(a,6,.085,.03) if s<0 else oeil(a,7,.1,.12,(0,0),.05,iris='#3a6aa0'));sourcil(a,26 if s<0 else 33,.07,4*s,.03,.024,K)
        else:oeil(a,7,.1,.115,(-.6,.1),.045,iris='#3a6aa0');sourcil(a,32,.07,4*s,.035,.024,K)
    if b=='rire':bouche('rire',-24,0,.17,.13)
    elif b=='sourire':bouche('trait',-22,0,.17,.075,r=.022)
    elif b=='bisou':bouche('o',-22,0,.032,.03)
    elif b=='langue':bouche('trait',-22,0,.15,.05,r=.022);n=len(O);sph(1,(0,0,0),uni('#e2607a'),(.05,.04,.06));colle(n,9,-29)
perso('idiot',idiot,
    dict(yaw=-80,av=6,cou=(-6,12,0),gr=1),dict(yaw=-80,av=2,cou=(4,-12,0),gr=-1,b='sourire'),   # 5, 6 : il gambade
    dict(yaw=0,cou=(-8,-18,0),yeux='loufoque',b='sourire',gr=.6),dict(yaw=0,cote=-10,cou=(0,20,0),yeux='loufoque',b='langue',gr=-.8),   # 7, 8 : hein ? moi ?
    dict(yaw=0,cou=(-10,0,0),e=1.12,yeux='emu',b='rire',gr=.4),dict(yaw=0,av=36,cou=(22,0,0),yeux='content',b='sourire',gr=1),   # 9 : pour moi ?! ; 10 : la révérence
    dict(yaw=-50,av=22,cou=(-6,0,0),yeux='nous',b='sourire',gr=.5),dict(yaw=50,av=22,cou=(-6,0,0),yeux='nous',b='sourire',gr=-.5),   # 11, 12 : une fleur pour toi
    dict(yaw=-10,cote=9,cou=(0,-22,0),yeux='clin',b='langue',gr=1),dict(yaw=-10,av=8,cou=(4,8,0),yeux='content',b='bisou',gr=-1))   # 13, 14
def fleur(c='#e8607a'):
    tube([(0,0,.4),(.03,0,.8),(0,0,1.15)],.025,m('#4f8f3a'));sph(.1,(.1,0,.72),m('#6aa84a'),(1.2,.3,.5));[sph(.1,(.13*cos(2*pi*i/6),-.02,1.25+.13*sin(2*pi*i/6)),m(c),(1,.5,1)) for i in range(6)];sph(.08,(0,-.06,1.25),m('#ffd56a'),(1,.6,1))
OBJETS.update(fleur0=fleur,fleur1=lambda:fleur('#f0c040'),fleur2=lambda:fleur('#a878e0'))
# ---- Le bouc émissaire : les pupilles couchées des chèvres. Il s'y attendait.
def bouc(yeux='las',b='trait',oreilles=0,barbe=0):
    F,H='#b8ac9a','#4e3c2c';P.corps('#75684f');tor(.26,.055,(0,0,1.13),m('#6a4a30'));f=m(F);sph(.4,(0,0,1.56),f,(.98,.95,1.02));sph(.24,(0,-.25,1.38),f,(1,.9,.95));[sph(.025,(s*.07,-.455,1.42),uni('#c9808a')) for s in(1,-1)];fil([(0,-.32,1.2),(.04*barbe,-.36,1.02),(.1*barbe,-.33,.84)],(.09,.07,.008),F)
    for s in(1,-1):
        fil([(s*.16,.04,1.88),(s*.28,.1,2.2),(s*.55,.12,2.3),(s*.74,.06,2.06),(s*.7,.0,1.84)],(.125,.115,.095,.065,.012),H)
        k=len(O);sph(.17,(s*.18,0,0),f,(1.15,.4,.42));sph(.1,(s*.19,-.05,-.005),m('#8a6a5c'),(1.2,.3,.4));group((0,R(s*(8+42*max(0,-oreilles)-26*max(0,oreilles))),R(-s*10)),(s*.34,.02,1.63),1,O[k:])
    def o(a,h,v,haut=0,pente=0):   # la pupille est un trait couché
        n=len(O);h*=.72;haut=max(haut,.25);pente+=8*(1 if a>0 else -1);sph(1,(0,0,0),uni('#d0a63a'),(.082,.045,h));A.box((.085,.03,.026),(v*.03,-.042,0),uni(NO),.01)
        if haut:k=len(O);sph(1,(0,-.006,h*(1-2*haut)+h*1.12),m(F),(.112,.084,h*1.12));tube([(-.084,-.03,h*(1-2*haut)),(0,-.084,h*(1-2*haut)),(.084,-.03,h*(1-2*haut))],.013,A.BK());group((0,R(pente) if pente*a<0 else -R(pente),0),(0,0,0),1,O[k:])
        colle(n,a,12)
    for s in(1,-1):
        a=s*26
        if yeux=='las':o(a,.08,0,.5,6*s)
        elif yeux=='rond':o(a,.115,0)
        elif yeux=='gauche':o(a,.09,-1.4,.28)
        elif yeux=='droite':o(a,.09,1.4,.28)
        elif yeux=='ferme':clos(a,11,.075,-.02);sourcil(a,24,.06,16*s,0,.022,'#c9bfae')
        else:o(a,.085,0,.36,-14*s)
    if b=='trait':bouche('trait',-34,0,.06,-.012)
    elif b=='o':bouche('o',-32,0,.05,.055)
    elif b=='mache':bouche('trait',-34,8,.05,.02)
perso('bouc',bouc,
    dict(yaw=-10,yeux='gauche'),dict(yaw=10,yeux='droite'),dict(yaw=0,cou=(-6,0,0),e=1.1,yeux='rond',oreilles=1,b='o'),   # 5, 6 : il mâche et regarde ailleurs ; 7 : quoi, moi ?
    dict(yaw=0,cote=-6,cou=(6,-12,0),yeux='las',b='mache'),dict(yaw=0,cou=(8,8,0),yeux='las',oreilles=-1),dict(yaw=0,av=16,cou=(22,0,0),yeux='ferme',oreilles=-1),   # 8, 9 : encore ? ; 10 : il soupire
    dict(yaw=-85,av=12,cou=(18,0,0),yeux='las',oreilles=-1),dict(yaw=-85,av=6,cou=(24,0,0),yeux='ferme',oreilles=-1),dict(yaw=-50,cou=(-8,0,0),yeux='fache',b='o',barbe=1),dict(yaw=0,cote=8,cou=(0,12,0),yeux='fache'))   # 11, 12 : il s'en va ; 13 : il bêle
def mouton(yeux='vide',cote=0):
    w,n_=m('#efe9de'),m('#5a5068');lathe([(.001,0),(.42,0),(.45,.07),(.38,.13),(.2,.3),(.14,.55),(.001,.6)],(0,0,0),m('#c79a5c'),sub=2)
    for i in range(46):z=1-2*(i+.5)/46;a=i*2.399;q=(1-z*z)**.5;sph(.19,(.36*q*sin(a),.12+.5*q*cos(a),.78+.36*z),w)
    k=len(O);sph(.25,(0,-.52,1.02),n_,(.9,1.05,1.12));sph(.21,(0,-.42,1.26),w,(1.1,1,.8));[sph(.1,(s*.25,-.46,1.1),n_,(1.4,.6,.6)) for s in(1,-1)]
    for s in(1,-1):sph(.046,(s*.1,-.75,1.1),uni('#d8d0c0'),(1,.5,.8));sph(.024,(s*.1+(.02 if yeux=='vide' else -.03),-.775,1.1),uni(NO),(1,.5,1))
    group((0,0,R(cote)),(0,0,0),1,O[k:])
POSES['mouton-village']=[pose(mouton,yaw=-90),pose(mouton,yaw=-60),pose(mouton,yaw=-30),pose(mouton,yaw=0),pose(mouton,yaw=60)]
# ---- L'ange : le regard doux de celui qui sait déjà ; il oublie tout
def ange(yeux='doux',aile=20,b='sourire',lumiere=0):
    B,PE='#d9d6e0','#dcb898';P.corps(B);tor(.24,.045,(0,0,1.14),m('#e8c25a'));crane(PE);h=m('#b08c4a');sph(.435,(0,.08,1.62),h,(1,.95,1));[fil([(s*(.1+.09*i),-.32+.13*i,1.93-.02*i),(s*(.35+.03*i),-.2+.13*i,1.66),(s*(.37+.03*i),-.13+.13*i,1.35),(s*(.33+.04*i),-.1+.13*i,1.0)],(.07,.1,.09,.012),'#b08c4a') for s in(1,-1) for i in range(3)];fil([(0,-.41,1.64),(0,-.455,1.54),(0,-.46,1.47)],(.022,.032,.042),'#d2ae90');marque('#b89478',0);joues('#f0a08c',-10,34,.07)
    for s in(1,-1):
        k=len(O);Q=rnd([(.0,.0),(.35,.5),(.95,.78),(.98,.45),(.84,.36),(.84,.12),(.66,.05),(.6,-.18),(.4,-.16),(.22,-.26)],.08);ext([(s*x,y) for x,y in Q][::s],.08,(0,0,0),m('#ffffff'),.03);group((0,R(s*-aile),R(s*14)),(s*.12,.42,.98),1.12,O[k:])
        a=s*19;K='#c08a3a'
        if yeux=='doux':oeil(a,6,.078,.095,(0,-.15),.05,iris='#4a8ac0',peau=PE,haut=.34);sourcil(a,28,.065,12*s,.025,.018,K)
        elif yeux=='ferme':clos(a,5,.075,-.036,.02);sourcil(a,27,.065,14*s,.025,.018,K)
        elif yeux=='haut':oeil(a,9,.08,.1,(0,.9),.046,iris='#4a8ac0');sourcil(a,33,.065,16*s,.02,.018,K)
        elif yeux=='oh':oeil(a,7,.095,.115,(.1*s,.55),.04,iris='#4a8ac0');sourcil(a,34,.065,8*s,.035,.018,K)
        elif yeux=='gene':oeil(a,6,.08,.09,(.85,-.1),.044,iris='#4a8ac0',peau=PE,haut=.24);sourcil(a,29,.065,20*s,.005,.018,K)
        else:clos(a,6,.08,.05,.02);sourcil(a,29,.065,8*s,.03,.018,K)
    if b=='sourire':bouche('trait',-23,0,.09,.04)
    elif b=='o':bouche('o',-23,0,.04,.042)
    elif b=='grimace':bouche('dents',-23,0,.075,.026)
perso('ange',ange,
    dict(yaw=0,av=4,cou=(8,0,0),yeux='ferme',aile=0),dict(yaw=0,cou=(-22,0,0),yeux='haut',aile=30,e=1.06),   # 5 : il ferme les yeux ; 6 : il regarde le ciel
    dict(yaw=-8,cou=(-14,-6,0),yeux='content',aile=46),dict(yaw=-4,cou=(-10,0,0),yeux='content',aile=10),dict(yaw=0,cou=(-14,6,0),yeux='content',aile=-28),   # 7 à 9 : il monte, les ailes battent
    dict(yaw=0,cou=(-20,10,0),yeux='oh',b='o',aile=40),dict(yaw=0,cou=(-20,-10,0),yeux='oh',b='o',aile=-10),   # 10, 11 : mon auréole !
    dict(yaw=-20,av=14,cou=(14,0,0),yeux='gene',b='grimace',aile=44),dict(yaw=-20,av=14,cou=(14,0,0),yeux='gene',b='grimace',aile=-24),   # 12, 13 : il redescend, gêné
    dict(yaw=-60,av=40,cou=(18,0,0),yeux='doux',aile=4))   # 14 : il la ramasse
def aureole():tor(.34,.045,(0,0,1.2),uni('#ffe08a'),(R(14),0,0))
OBJETS.update(aureole=aureole)
# ---- Le mercenaire : un bandeau sur un oeil ; l'autre compte
def mercenaire(oe='froid',b='coin',cicatrice=1):
    B,PE='#5c4638','#cf9468';P.corps(B);tube([(-.3,-.2,1.06),(0,-.38,.84),(.33,-.36,.6)],.045,m('#3a2a22'));sph(.05,(0,-.41,.84),m('#d9a84e'),(1,.5,1));P.col('#8f93a6');crane(PE);sph(.41,(0,.08,1.58),m('#2e2226'),(1.02,.96,1));lathe([(.435,-.06),(.45,.04),(.4,.17)],(0,.02,1.74),m('#b3262f'),48,sub=2);lathe([(.41,0),(.33,.2),(.001,.3)],(0,.05,1.86),m('#2e2226'),48,sub=2);[fil([(.3,.34,1.74),(.46,.5,1.64-.1*i),(.6,.56,1.46-.16*i)],(.05,.07,.012),'#b3262f') for i in(0,1)]
    nez('#b97c54',.075,-4);n=len(O);sph(1,(0,0,0),uni('#1f181c'),(.13,.04,.12));colle(n,-20,6);tube([(-.38,-.2,1.72),(-.16,-.43,1.68),(.1,-.4,1.8),(.36,-.2,1.86)],.018,uni('#1f181c'));sph(.3,(0,-.17,1.31),m('#5a4038'),(1.02,.86,.5))
    if cicatrice:tube([(.27,-.33,1.76),(.31,-.3,1.5)],.013,uni('#a85a44'))
    a=20;K='#2e2226'
    if oe=='froid':oeil(a,6,.09,.065,(0,0),.036,peau=PE,haut=.32,pente=-8);sourcil(a,19,.1,-14,.0,.034,K)
    elif oe=='juge':oeil(a,7,.095,.1,(-.5,-.5),.038,peau=PE,haut=.2);sourcil(a,29,.1,-4,.03,.034,K)
    elif oe=='brille':oeil(a,7,.105,.115,(-.2,0),.055,iris='#d9a020');sourcil(a,31,.09,4,.035,.034,K)
    elif oe=='mord':clos(a,6,.085,.02,.024,-14);sourcil(a,17,.1,-20,0,.036,K)
    elif oe=='nous':oeil(a,6,.09,.085,(-.1,0),.042,peau=PE,haut=.36);sourcil(a,27,.1,-10,.02,.034,K)
    else:clos(a,7,.08,.045,.022);sourcil(a,27,.09,4,.03,.034,K)
    if b=='coin':bouche('coin',-24,0,.09,.05)
    elif b=='mord':bouche('dents',-24,0,.09,.04)
    elif b=='rire':bouche('rire',-24,0,.12,.085)
    else:bouche('trait',-24,0,.07,-.008)
perso('mercenaire',mercenaire,
    dict(yaw=-85,av=8,cou=(-4,0,0)),dict(yaw=-85,av=2,cou=(4,0,0)),dict(yaw=-50,av=-5,cou=(2,-8,0),oe='juge',b='droit'),   # 5, 6 : il marche ; 7 : il regarde l'affiche
    dict(yaw=-56,av=24,cou=(4,0,0),oe='froid'),dict(yaw=-10,cou=(10,-8,0),oe='brille',b='rire'),   # 8 : il barre le nom ; 9 : la pièce brille
    dict(yaw=-20,cote=-8,cou=(8,-14,0),oe='mord',b='mord'),dict(yaw=-20,cote=6,cou=(10,14,0),oe='mord',b='mord'),   # 10, 11 : il mord dedans
    dict(yaw=0,cou=(-4,8,0),oe='content',b='coin'),dict(yaw=0,av=20,cou=(-6,0,0),oe='nous',b='coin'),dict(yaw=0,av=6,cou=(2,-10,0),oe='nous',b='droit'))   # 12 : elle est vraie ; 13 : il nous tend la facture ; 14 : il attend
def bourse():c=m('#8a5a34');lathe([(.001,0),(.28,.02),(.34,.2),(.26,.42),(.1,.54),(.18,.66)],(0,0,.3),c,48,lambda x,y,z:(x*(1+.04*sin(6*math.atan2(y,x))),y*(1+.04*sin(6*math.atan2(y,x))),z),solid=.03,sub=2);tor(.115,.03,(0,0,.85),m('#d9a84e'))
def piece():A.cyl(.3,.06,(0,0,1),m('#e8b94e'),(pi/2,0,0),.02);tor(.23,.018,(0,-.035,1),uni('#b9822c'),(pi/2,0,0));ext([((.13 if i%2==0 else .055)*sin(pi*i/5),(.13 if i%2==0 else .055)*cos(pi*i/5)) for i in range(10)],.03,(0,-.035,1),uni('#b9822c'),.005)
OBJETS.update(bourse=bourse,piece=piece)
J={'%s_%d'%(n,i):f for n,l in POSES.items() for i,f in enumerate(l)};J.update(OBJETS)
T.JEUX['vie'].update({k:(f,None) for k,f in J.items()})
if __name__=='__main__':
    import sys;w,h,sp=map(int,sys.argv[1:4])
    for s in sys.argv[4:] or J:V.rendre(s,w,h,sp)
