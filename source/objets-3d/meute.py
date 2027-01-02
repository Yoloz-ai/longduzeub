# La meute du village, en vraie 3D et en aplats comme vie.py : python meute.py 640 760 32 [noms]  -> out/plat/<nom>.png
# Un loup en morceaux, même cadrage pour tous : meute-corps, meute-queue0-4 (de profil à face), meute-tete0-24 : 0-12 il tourne la tête de profil (vers la gauche) à face, 13-18 il lève le museau et hurle, 19-24 il baisse le nez et renifle.
import vie as V,styles as T,studio as A
from studio import *
# Les couleurs de la carte du loup-garou. Les trois sont pareils exprès : un loup blanc ou un loup noir dans la meute ne doit pas se deviner.
F,F2,C,OE='#5b6da6','#36426f','#d5daea','#ffb01f'
# COULEUR=noir dans l'environnement : le loup noir, seul dans sa scène (jamais dans la meute). Mêmes morceaux, mêmes noms ; 15-meute.py les range sous le nom « noir ».
# COULEUR=colere : la meute quand on lui a pris son louveteau, mêmes couleurs, cinq têtes de plus, et la petite capuche (meute-capuche).
import os;NOIR=os.environ.get('COULEUR')=='noir';COLERE=os.environ.get('COULEUR')=='colere'
# COULEUR=grand : le grand méchant loup, brun, avec son bonnet et son col blanc ; ses têtes en plus, et le bonnet tout seul (meute-bonnet).
GRAND=os.environ.get('COULEUR')=='grand'
if GRAND:F,F2,C,OE='#8d4a34','#54261c','#e6c59c','#ffa21f'
# COULEUR=devin : le loup devin, violet, un troisième oeil rose au front. COULEUR=hurleur : le loup hurleur, bleu vif, la crinière claire. COULEUR=blanc : le loup blanc, son écharpe bleue.
AUTRE=os.environ.get('COULEUR') if os.environ.get('COULEUR') in('devin','hurleur','blanc') else None
if AUTRE:F,F2,C,OE=dict(devin=('#7a5fbe','#43307e','#d8ccf6','#18e0c8'),hurleur=('#3f78be','#dfe9f8','#f2f6fd','#ffd45e'),blanc=('#eaf0f8','#b4c8e0','#ffffff','#1590ff'))[AUTRE]
if NOIR:F,F2,C,OE='#3a3654','#1b1829','#6d6787','#ff2b32'
V.SIMPLE=1;m=lambda c:V.plat(c,emit=2 if c==F2 else 0)   # la crinière et les touffes d'une seule couleur
def lum(c):return V.plat(c,emit=4)
def touffe(r,h,p,rot,c,plat=.7):lathe([(r,-.08),(r*.8,h*.35),(r*.35,h*.75),(.001,h)],(0,0,0),m(c),24,lambda x,y,z:(x,y*plat,z),sub=2);return group(rot,p,1,O[-1:])
# La tête regarde vers -x. gueule : ouverture en degrés.
# air : None (méchant), 'clos' (yeux serrés), 'rond' (yeux écarquillés), 'rage' (yeux rouges et fins, dents serrées bien visibles si la gueule est fermée), 'croix' (assommé). joue : les joues gonflées.
# langue : de -1 à 1, où elle passe sur les babines. nu : sans son bonnet.
def bonnet():
    b,r=m('#f6efe6'),m('#ee8fa8');sph(.34,(.1,0,.36),b,(.98,.92,.82));tor(.3,.062,(.06,0,.31),r,(0,R(-14),0));sph(.095,(.17,0,.66),r)
def tete(gueule=0,air=None,joue=0,langue=None,nu=False,bas=0,front=.5,oeil=0,rire=0):   # oeil : où il regarde, de -1 à 1 ; rire : le sourire en coin ; bas : les oreilles couchées, de 0 à 1 ; front : le troisième oeil du loup devin, de mi-clos à grand ouvert
    f,f2,c,n,iv=m(F),m(F2),m(C),m('#170810'),m('#f3e6d2')
    # Chacun des trois derniers loups a son regard de tous les jours, d'après sa carte : 'calme' (le devin, paupières lourdes), 'fauve' (le hurleur, sauvage, les oreilles en arrière, la gueule ouverte), 'tueur' (le blanc, des yeux en fentes, les crocs les plus longs).
    if AUTRE and air is None:air=dict(devin='calme',hurleur='fauve',blanc='tueur')[AUTRE]
    if AUTRE=='hurleur':bas=max(bas,.3);gueule=max(gueule,11)
    sph(.42,(0,0,0),f,(1.02,.92,.95))
    for s in(1,-1):sph(.2,(-.16,s*.24,-.1),f,(1.1,.8,.95));touffe(.15,.44,(.02,s*.3,-.16),(R(s*-118),0,R(s*24)),F2);touffe(.13,.36,(-.08,s*.27,-.28),(R(s*-146),0,R(s*18)),F2)
    if joue:
        for s in(1,-1):sph(.25,(-.3,s*.2,-.1),f,(1.1,.85,.95))
    # le museau et la truffe
    lathe([(.001,-.06),(.235,0),(.2,.22),(.135,.48),(.1,.58),(.001,.62)],(0,0,0),f,32,lambda x,y,z:(x*.86,y,z),sub=2);group((0,-pi/2-R(4),0),(-.24,0,.02),1,O[-1:])
    lathe([(.001,-.02),(.2,.04),(.165,.26),(.115,.5),(.001,.58)],(0,0,0),c,32,lambda x,y,z:(x*.6,y,z),sub=2);group((0,-pi/2,0),(-.27,0,-.065),1,O[-1:])
    sph(.085,(-.85,0,.075),n,(.9,1.15,.85))
    # la mâchoire du bas, sa langue et les crocs
    k=len(O);lathe([(.001,0),(.16,.02),(.12,.26),(.075,.42),(.001,.47)],(0,0,0),f2,32,lambda x,y,z:(x*.55,y,z),sub=2);group((0,-pi/2,0),(0,0,0),1,O[-1:])
    if gueule:sph(.1,(-.22,0,.065),m('#d1455a'),(2,.8,.35))
    for s in(1,-1):lathe([(.026,0),(.016,.06),(.001,.11)],(-.38,s*.055,.03),iv,12)
    group((0,-R(gueule),0),(-.25,0,-.15),1,O[k:])
    if GRAND and not nu:bonnet()
    if langue is not None:
        o=tube([(-.42,.05*langue,-.13),(-.72,.2*langue,-.2),(-.9+.12*abs(langue),.27*langue,-.1),(-.93+.2*abs(langue),.3*langue,.05)],1,m('#e2506a'))
        for p,q in zip(o.data.splines[0].bezier_points,(.07,.1,.105,.045)):p.radius=q
    serre=air in('rage','croc') and gueule<12
    if serre:   # les babines relevées : les dents se touchent, sans trou, une ligne en zigzag entre celles du haut et du bas
        U=lambda t,o=0:(-.36-(.45+o)*sin(pi*t),(.185+o)*cos(pi*t)*(1-.18*sin(pi*t)),-.215+.175*sin(pi*t));tube([U(i/12) for i in range(13)],.074,m('#4a0f22'));tube([U(i/12,.03) for i in range(13)],.06,iv)
        q=[]
        for i in range(21):x,y,z=U(.03+.94*i/20,.098);q.append((x,y,z+(.038 if i%2 else -.038)))
        for a,b in zip(q,q[1:]):tube([a,b],.0125,m('#4a0f22'))
        for t,l in((.3,.15),(.7,.15)):x,y,z=U(t,.085);lathe([(.04,0),(.032,l*.5),(.001,l)],(0,0,0),iv,12);group((pi,0,0),(x,y,z+.05),1,O[-1:])
    for x,y,l in() if serre else((-.74,.075,.14),(-.6,.115,.1),(-.48,.14,.085)):
        for s in(1,-1):g=(1.55 if x<-.7 else 1.1) if AUTRE=='blanc' else 1;lathe([(.03*g,0),(.018*g,l*g*.55),(.001,l*g)],(0,0,0),iv,12);group((pi,0,0),(x,s*y,-.09),1,O[-1:])
    if rire:   # le sourire en coin, et le seul croc qui dépasse
        tube([(-.8,-.03,-.13),(-.74,-.12,-.13),(-.6,-.17,-.09),(-.44,-.225,.01)],.022,n)
        if rire>1:lathe([(.034,0),(.02,.1),(.001,.17)],(0,0,0),iv,12);group((pi,0,0),(-.66,-.155,-.1),1,O[-1:])
    # les oreilles
    for s in(1,-1):
        k=len(O);lathe([(.19,-.08),(.17,.1),(.09,.36),(.001,.52)],(0,0,0),f,28,lambda x,y,z:(x*.5,y,z),sub=2);lathe([(.12,0),(.1,.12),(.05,.3),(.001,.4)],(-.06,0,0),c,28,lambda x,y,z:(x*.4-.045,y,z),sub=2);group((R(-s*(17+34*bas)),R(12+52*bas),R(s*-14)),(.08+.06*bas,s*(.23+.1*bas),.3-.1*bas),1,O[k:])
    # les yeux : une amande lumineuse sous un sourcil sombre, méchant
    for s in(1,-1):
        if air=='clos':
            for a in(28,-28):sph(.03,(0,0,0),n,(1,4.4,.9));group((R(a),0,0),(-.02,0,.028*(1 if a*s<0 else -1)),1,O[-1:])
            group((0,0,-R(s*38)),(-.41,s*.22,.11),1,O[-2:]);continue
        if air in('calme','doux','ruse','transe','stupeur','fauve','tueur'):
            k=len(O);u=lum(OE);p=-.03*oeil
            if air=='transe':sph(.125,(0,0,0),n,(.5,1.2,.7));sph(.11,(-.022,0,0),lum('#c9fff6'),(.5,1.15,.62));t=0   # plus de pupilles : il voit ailleurs
            elif air=='stupeur':sph(.15 if s>0 else .12,(0,0,0),n,(.5,1,1.1));sph(.13 if s>0 else .1,(-.024,0,0),u,(.5,1,1.1));sph(.022,(-.078,0,0),n,(.5,1,1));t=0
            elif air=='doux':sph(.12,(0,0,0),n,(.5,1.08,.92));sph(.103,(-.022,0,-.004),u,(.5,1.05,.86));sph(.05,(-.062,p,-.012),n,(.5,1,1));sph(.13,(-.012,0,.085),f,(.62,1.35,.5));t=-4
            elif air=='fauve':sph(.122,(0,0,0),n,(.5,1.2,.8));sph(.104,(-.022,0,-.004),u,(.5,1.15,.72));sph(.026,(-.066,p,-.01),n,(.5,.6,2.1));sph(.125,(-.012,0,.078),f,(.66,1.5,.5));t=27
            elif air=='tueur':sph(.13,(0,0,-.004),n,(.5,1.4,.72));sph(.112,(-.024,0,-.012),lum('#3fb2ff'),(.5,1.32,.5));sph(.024,(-.07,p,-.012),n,(.5,.6,1.9));sph(.13,(-.016,0,.072),m('#1d2b45'),(.66,1.62,.36));t=33   # des yeux de glace sous des sourcils noirs
            else:sph(.115,(0,0,-.012),n,(.5,1.2,.64));sph(.1,(-.022,0,-.02),u,(.5,1.15,.5));sph(.036,(-.058,p,-.022),n,(.5,1.15,1.1));sph(.12,(-.014,0,.045),f,(.6,1.32,.42));tube([(-.07,-.135,.02),(-.085,0,.012),(-.07,.135,.02)],.014,n);t=-4
            group((R(s*t),0,R(-s*38)),(-.335,s*.2,.13),1,O[k:]);continue
        if air=='croix':
            for c2,e in((n,1.45),(iv,1)):
                for a in(45,-45):sph(.034*e,(0,0,0),c2,(1,4.2 if e==1 else 3.5,1));group((R(a),0,0),(-.03*(e==1),0,0),1,O[-1:])
            group((0,0,-R(s*38)),(-.375,s*.2,.13),1,O[-4:]);continue
        if air=='rage':
            sph(.115,(0,0,0),n,(.5,1.35,.56));sph(.1,(-.024,0,-.004),lum('#ff1f1a'),(.5,1.25,.42));sph(.024,(-.066,0,-.004),n,(.5,.5,1.5));sph(.115,(-.012,0,.066),f2,(.62,1.6,.42));group((R(s*33),0,R(-s*38)),(-.335,s*.2,.125),1,O[-4:]);continue
        if air=='rond':sph(.135,(0,0,0),n,(.5,1.05,1.05));sph(.115,(-.024,0,0),lum(OE),(.5,1.05,1.05));sph(.036,(-.07,0,0),n,(.5,1,1));group((0,0,-R(s*38)),(-.345,s*.2,.15),1,O[-3:]);continue
        sph(.1,(0,0,0),n,(.5,1.2,.72));sph(.082,(-.022,0,-.006),lum(OE),(.5,1.12,.62));sph(.03,(-.056,.0,-.004),n,(.5,.5,1.5));sph(.1,(-.005,0,.07),f2,(.62,1.5,.4));group((R(s*24),0,R(-s*38)),(-.335,s*.2,.13),1,O[-4:])
    if AUTRE=='devin':   # le troisième oeil
        # un vrai oeil : fermé, une paupière aux cils baissés ; ouvert, un iris turquoise et une pupille en fente dans un cercle d'or
        k=len(O)
        if front>.9:sph(.165,(0,0,0),lum('#ffc24a'),(.35,1.3,.88));sph(.145,(-.02,0,0),n,(.35,1.3,.82));sph(.13,(-.04,0,0),lum('#fff0fa'),(.35,1.28,.76));sph(.082,(-.07,0,0),lum('#12cdbb'),(.35,1,1));sph(.026,(-.1,0,0),n,(.35,.7,2.5))
        else:sph(.13,(0,0,0),f2,(.35,1.3,.7));tube([(-.045,-.15,.02),(-.06,0,-.05),(-.045,.15,.02)],.016,n);[tube([(-.055,y,-.045),(-.055,y*1.3,-.095)],.012,n) for y in(-.075,0,.075)]
        group((0,R(38),0),(-.27,0,.33),1,O[k:])
    if NOIR:   # la cicatrice de sa carte, en travers de l'oeil
        for z,h in((.3,.1),(-.02,.08)):sph(.02,(-.36+.12*(z>.1),-.23,z),lum('#e0262f'),(.7,.7,h/.02))
def crin():   # la crinière, à l'arrière du cou
    for a,z,h in((0,.2,.42),(22,.02,.46),(-22,.02,.46),(0,-.18,.44),(42,-.2,.4),(-42,-.2,.4)):touffe(.17,h,(.26*cos(R(a)),.26*sin(R(a)),z),(0,R(112),R(a)),F2)
def corps(k=1):
    T.corps(F)
    if GRAND:tor(.27,.075,(0,0,1.17),m('#f6efe6'));[sph(.075,(.33*cos(2*pi*i/12),.33*sin(2*pi*i/12),1.1),m('#f6efe6'),(1,1,.8)) for i in range(12)]   # le col de la chemise de nuit
    if NOIR:lathe([(.2,-.07),(.3,-.05),(.33,0),(.3,.05),(.2,.07)],(0,0,1.17),m('#c4202b'),40,sub=2)   # son collier rouge
    if AUTRE=='blanc':lathe([(.2,-.07),(.3,-.05),(.33,0),(.3,.05),(.2,.07)],(0,0,1.17),m('#5aa9e6'),40,sub=2)   # son écharpe
    if AUTRE=='hurleur':lathe([(.225,-.32),(.262,-.2),(.29,-.09),(.3,.0),(.275,.1),(.2,.18),(.1,.215),(.001,.225)],(0,0,1.17),m(F),48,sub=2)   # le cou, lisse, de la même couleur : il monte dans la tête, sans col ni jonction
    elif k>.05:
        for i in range(11):a=2*pi*i/11;touffe(.12*k,.34*k,(.2*cos(a),.2*sin(a),1.12),(0,R(148),a),C if cos(a)<-.5 else F2)
def queue():
    P=[(.42,0,.14),(.72,0,.16),(1.0,0,.42),(1.04,0,.82),(.9,0,1.08)]
    for q,r,c in((P[:4],(.07,.15,.2,.165),F2),([(1.045,0,.74),(1.04,0,.84),(.9,0,1.12)],(.186,.18,.012),C)):
        o=tube(q,1,m(c))
        for p,k in zip(o.data.splines[0].bezier_points,r):p.radius=k
def tourne(f,yaw):
    def g():n=len(O);f();group((0,0,R(yaw)),(0,0,0),1,O[n:])
    return g
def port(yaw=0,leve=0,gueule=0,x=0,z=0,air=None,joue=0,langue=None,nu=False,bas=0,front=.5,oeil=0,rire=0):
    def g():n=len(O);crin();tete(gueule,air,joue,langue,nu,bas,front,oeil,rire);group((0,R(leve),0),(0,0,0),1.16,O[n:]);group((0,0,R(yaw)),(x,0,1.56+z),1,O[n:])
    return g
# La transformation, de profil : 0 un pion à tête ronde, sans rien qui le distingue ; 14 le loup, pareil que meute-tete0. 15-meute.py en fait une silhouette noire.
def mue(i):
    def g():
        u=i/14;e=lambda a,b:(lambda x:x*x*(3-2*x))(min(1,max(0,(u-a)/(b-a))))
        pli=30*e(0,.32)*(1-e(.55,.8));tr=(6 if i%2 else -6)*(.1<u<.75);pousse=e(.3,.72);n=len(O);corps(pousse)
        if pousse<.98:sph(.4*(1-.25*pousse),(0,0,1.56),m(F),(.94,.97,1.08))
        if pousse>.04:
            k=len(O);port(0,34*e(.6,.8)*(1-e(.86,1)),30*e(.6,.78)*(1-e(.86,1)))();q=.25+.75*pousse;group((0,0,0),(0,0,1.56*(1-q)),q,O[k:]);k=len(O);queue();group((0,0,0),(.42*(1-pousse),0,.14*(1-pousse)),max(.02,pousse),O[k:])
        group((0,R(-pli*.55+tr*.5),0),(0,0,0),1,O[n:])
    return g
J={'meute-corps':corps}
for i in range(15):J['meute-mue%d'%i]=mue(i)
for i in range(5):J['meute-queue%d'%i]=tourne(queue,22.5*i)
for i in range(13):J['meute-tete%d'%i]=port(7.5*i)
for i in range(6):u=(i+1)/6;J['meute-tete%d'%(13+i)]=port(0,58*u,34*max(0,u-.3)/.7,.05*u,.03*u)
for i in range(6):u=(i+1)/6;J['meute-tete%d'%(19+i)]=port(0,-46*u,0,-.16*u,-.1*u)
if NOIR:   # 25 il souffle, 26 il gonfle les joues, 27 et 28 il tousse (de trois quarts, de face), 29 les yeux ronds ; pas de transformation
    J={k:f for k,f in J.items() if 'mue' not in k}
    J.update({'meute-tete25':port(0,-24,20,-.1,-.05),'meute-tete26':port(0,16,0,.05,.03,'clos',1),'meute-tete27':port(38,-20,30,-.06,-.06,'clos'),'meute-tete28':port(90,-12,26,0,-.05,'clos'),'meute-tete29':port(82,4,0,0,.02,'rond')})
def capuche():   # vide et molle, une oreille pliée
    f,f2,c,n,r=V.plat('#8f9cc6'),V.plat('#5f6c9a'),V.plat('#eef0fa'),V.plat('#1a1226'),V.plat('#f08aa4')
    sph(.46,(0,0,.33),f,(1.12,.9,.8));sph(.33,(-.05,-.2,.24),n,(1.0,.8,.72));tor(.33,.042,(-.05,-.37,.24),f2,(R(80),0,0));O[-1].scale=(1.0,.74,1)
    for s,a,b in((-1,-24,0),(1,62,14)):
        k=len(O);lathe([(.17,-.08),(.15,.1),(.08,.3),(.001,.44)],(0,0,0),f,28,lambda x,y,z:(x,y*.5,z),sub=2);lathe([(.1,0),(.085,.1),(.045,.24),(.001,.33)],(0,-.055,0),r,28,lambda x,y,z:(x,y*.4,z),sub=2);group((0,R(a),0),(s*.27-.02,-.05,.6-.02*b/14),1,O[k:])
    for x,h,a in((.44,.3,112),(-.5,.28,-112),(.36,.26,136),(-.4,.24,-136)):touffe(.11,h,(x,.02,.2),(0,R(a),0),'#5f6c9a')
if COLERE:   # 25 et 26 assommé (de face, de trois quarts), 27 le nez bas, les yeux fermés, 28-34 la rage, de profil à face, 35-40 il hurle, les yeux rouges
    J={k:f for k,f in J.items() if 'mue' not in k}
    J.update({'meute-tete25':port(84,-4,20,0,-.02,'croix'),'meute-tete26':port(50,-6,20,-.03,-.02,'croix'),'meute-tete27':port(0,-34,0,-.12,-.07,'clos'),'meute-capuche':capuche})
    for i in range(7):J['meute-tete%d'%(28+i)]=port(15*i,-7,5,-.05*(1-i/6),-.03,'rage')
    for i in range(6):u=(i+1)/6;J['meute-tete%d'%(35+i)]=port(0,58*u,34*max(0,u-.3)/.7,.05*u,.03*u,'rage')
if GRAND:   # 25 il souffle, 26 il gonfle les joues, 27 et 28 l'air sage (de profil, de trois quarts), 29 la gueule ouverte de face, 30-34 la langue passe d'un côté à l'autre, 35 content, 36 surpris de profil, 37 et 38 les dents serrées (de trois quarts, de face) ; 39-44 sans bonnet : il souffle, surpris le nez en l'air, surpris de trois quarts, de profil, le nez bas, surpris de profil
    J={k:f for k,f in J.items() if 'mue' not in k}
    G=[port(0,-3,22,-.1),port(0,14,0,.05,.03,'clos',1),port(0,-7,0,0,0,'clos'),port(45,-7,0,0,0,'clos'),port(84,3,20)]+[port(84,3,18,langue=x) for x in(-1,-.55,0,.55,1)]+[port(84,2,0,0,0,'clos'),port(0,4,0,0,.02,'rond'),port(45,-4,5,-.03,0,'croc'),port(88,-5,5,0,-.02,'croc')]
    G+=[port(0,-3,22,-.1,nu=True),port(0,30,12,.03,.02,'rond',nu=True),port(62,4,10,0,.02,'rond',nu=True),port(0,nu=True),port(0,-46,0,-.16,-.1,nu=True),port(0,4,10,0,.02,'rond',nu=True)]
    J.update({'meute-tete%d'%(25+i):f for i,f in enumerate(G)});J['meute-bonnet']=bonnet
if AUTRE:
    J={k:f for k,f in J.items() if 'mue' not in k}
    G=dict(
        # 25 de face, les yeux fermés, 26 la vision : les yeux tout en lumière, le troisième grand ouvert, 27 et 28 le nez en l'air (calme, stupéfait), 29 à 31 stupéfait (de profil, de trois quarts, de face), 32 apaisé, il sourit, 33 le nez vers la boule, curieux
        devin=[port(86,-4,0,0,0,'clos',front=0),port(88,3,0,0,0,'transe',front=1.4),port(0,46,0,.04,.03),port(0,46,0,.04,.03,'stupeur'),port(0,6,8,0,.02,'stupeur',front=1.4),port(45,4,8,0,.02,'stupeur',front=1.4),port(84,4,8,0,.02,'stupeur',front=1.4),port(80,3,0,0,0,'calme',front=1,rire=1),port(0,-14,0,-.06,0,'doux')],
        # 25 à 30 il lève le museau, les yeux fermés, et hurle ; 31 il prend son souffle ; 32 et 33 trempé, les yeux fermés (de face, de trois quarts), 34 trempé, il nous fixe, 35 il guette vers le haut, 36 et 37 furieux, les oreilles couchées (de trois quarts, de face), 38 il gronde de face, 39 furieux vers le haut, 40 il aboie, la gueule grande ouverte
        hurleur=[port(0,58*u,34*max(0,u-.3)/.7,.05*u,.03*u,'clos') for u in[(i+1)/6 for i in range(6)]]+[port(0,-30,0,-.08,-.05,'clos'),port(84,-8,0,0,-.04,'clos',bas=1),port(45,-8,0,0,-.04,'clos',bas=1),port(84,-10,0,0,-.03,bas=1),port(0,30,12,.03,.02),port(48,-8,26,-.03,-.03,bas=1),port(86,-10,26,0,-.03,bas=1),port(86,-6,24,0,0),port(0,28,24,-.04,.02,bas=1),port(0,30,38,-.08,.02,bas=1)],
        # 25 à 27 figé, il regarde ailleurs (de profil, de trois quarts, de face), 28 et 29 il gronde, la tête basse (de trois quarts, de face), 30 à 34 ses yeux glissent d'un côté à l'autre, 35 la gueule ouverte de face, 36 la gueule ouverte de profil, 37 la tête basse, prêt à bondir
        blanc=[port(0,10,0,.02,.02),port(45,6,0,0,.02,oeil=-1),port(86,3,0,0,.02,oeil=1),port(42,-9,17,-.04,-.02),port(86,-10,17,0,-.03)]+[port(85,-6,0,oeil=x) for x in(-1,-.5,0,.5,1)]+[port(86,-8,30,0,-.02),port(0,-6,28,-.06,-.02),port(0,-24,8,-.12,-.08)])[AUTRE]
    J.update({'meute-tete%d'%(25+i):f for i,f in enumerate(G)})
T.JEUX['vie'].update({k:(f,None) for k,f in J.items()})
if __name__=='__main__':
    import sys;w,h,sp=map(int,sys.argv[1:4])
    for s in sys.argv[4:] or J:V.rendre(s,w,h,sp)
