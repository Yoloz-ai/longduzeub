# Les autres personnages du village, un par un, en aplats comme nuit.py : python rodeurs.py 640 760 32 [noms]  -> out/plat/<nom>.png. Rangés en planches de 5 colonnes par source/decor-loup/23-rodeurs.py.
# Règles : chacun a son propre regard et ses propres mimiques, jamais celles d'un autre. Les pions sont souples : le corps plie comme une tige, le cou tourne et penche en plus (pose()).
# Pour tous, les cases 0 à 4 : il tourne sur lui-même, de profil gauche à face. Les suivantes : ses mimiques, dans l'ordre de POSES.
import nuit as N,vie as V,styles as T,studio as A,personnages as P
import numpy as np
from studio import *
m,uni=N.m,N.uni;NO='#2a2333';V.ZOOM=.74
# ---- Des pions souples
def souple(n,av=0,cote=0,cou=(0,0,0),e=1):   # av : penche vers l'avant, cote : vers sa droite à l'écran, cou : (avant, côté, tour), e : étirement
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();vieux=O[n:];neufs=[]
    def lis(x):x=np.clip(x,0,1);return x*x*(3-2*x)
    def tourne(v,axe,a):   # chaque point tourne de son propre angle autour de l'axe
        k=np.array(axe,float);c,s=np.cos(a)[:,None],np.sin(a)[:,None];return v*c+np.cross(k,v)*s+k*(v@k)[:,None]*(1-c)
    for o in vieux:
        if o.type=='EMPTY':continue
        libre=o.get('libre');me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world.copy());x=bpy.data.objects.new('s',me);bpy.context.scene.collection.objects.link(x);neufs.append(x)
        if libre:continue   # une queue : elle part du pied, elle ne plie pas avec le corps
        v=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);w=lis((v[:,2]-1.06)/.24);p=np.array((0,0,1.16));q=v-p
        if cou[2]:q=tourne(q,(0,0,1),R(cou[2])*w)
        a=R(math.hypot(cou[0],cou[1]))
        if a:d=np.array((R(cou[1]),-R(cou[0])))/a;q=tourne(q,(-d[1],d[0],0),a*w)
        v=q+p;z0,z1=.16,1.16;th=R(math.hypot(av,cote))
        if th<1e-4:v[:,2]=np.where(v[:,2]>z0,z0+(v[:,2]-z0)*np.where(v[:,2]<z1,e,1)+np.where(v[:,2]>z1,(z1-z0)*(e-1),0),v[:,2])
        else:
            d=np.array((R(cote),-R(av)))/th;z=v[:,2];u=np.clip((z-z0)/(z1-z0),0,1);an=th*u;r=(z1-z0)*e/th;plus=np.maximum(z-z1,0);h=r*(1-np.cos(an))+plus*np.sin(an);zz=np.minimum(z,z0)+r*np.sin(an)+plus*np.cos(an)
            k=v[:,:2]@d;t=v[:,:2]-k[:,None]*d;v[:,:2]=t+(k*np.cos(an)+h)[:,None]*d;v[:,2]=zz-k*np.sin(an)
        me.vertices.foreach_set('co',v.ravel());me.update()
    for o in vieux:bpy.data.objects.remove(o,do_unlink=True)
    del O[n:];O.extend(neufs)
def pose(f,yaw=0,av=0,cote=0,cou=(0,0,0),e=1,**k):
    def g():n=len(O);f(**k);souple(n,av,cote,cou,e);group((0,0,R(yaw)),(0,0,0),1,O[n:])
    return g
# ---- Le ton : des visages sérieux, comme le chasseur. DUR : yeux étroits sans reflet, paupières lourdes, sourcils bas, ni joues roses ni grand sourire. Le gag vient de la situation, jamais d'une frimousse.
DUR=0;SENS=1   # SENS : de quel côté penchent les sourcils (rodeurs2.py compte à l'envers)
def dur(f):
    def g(**k):
        global DUR;DUR=1
        try:f(**k)
        finally:DUR=0
    return g
def trait(L_,r,c,k=1.,z=1.55):return tube([(k*.42*sin(R(a))*cos(R(b)),-k*.42*cos(R(a))*cos(R(b)),z+k*.42*sin(R(b))) for a,b in L_],r,uni(c))   # une ride, un pli, une cicatrice, posés sur la peau
def marque(c,front=1,b=0):   # les années : cernes, plis de la bouche, rides du front
    for s in(1,-1):trait([(s*11,-3+b),(s*20,-7+b),(s*30,-3+b)],.013,c,1.);trait([(s*13,-11),(s*20,-20),(s*21,-31)],.014,c,1.)
    for i in range(front):trait([(-17,31+7*i),(0,29+7*i),(17,31+7*i)],.011,c,1.)
# ---- De quoi faire des visages : tout se pose sur la tête à l'angle a (vers sa droite à l'écran) et b (vers le haut)
def colle(n,a,b,roulis=0,k=1.,z=1.55,r=.42):
    roulis*=SENS;group((0,-R(roulis),0),(0,0,0),1,O[n:]);a,b=R(a),R(b);return group((-b,0,a),(k*r*sin(a)*cos(b),-k*r*cos(a)*cos(b),z+k*r*sin(b)),1,O[-1:])
def crane(c,s=(1,1,1)):sph(.42,(0,0,1.55),m(c),s)
def oeil(a,b=5,w=.1,h=.12,vers=(0,0),ri=.05,iris=NO,peau=None,haut=0,bas=0,pente=0,z=1.55):   # un blanc d'oeil, l'iris, des paupières (de 0 à 1)
    pente*=SENS
    if DUR:h*=.62;w*=.92;ri=min(ri*.85,h*.8);haut=max(haut,.3) if peau else haut;bas=max(bas,.1) if peau else bas;pente+=9*(1 if a>0 else -1)
    n=len(O);sph(1,(0,0,0),uni('#e9e2d6' if DUR else '#f6f1ea'),(w,.045,h));x,y=vers[0]*(w-ri*.8),vers[1]*(h-ri*.8);sph(ri,(x,-.036,y),uni(iris),(1,.5,1));DUR or sph(ri*.32,(x-ri*.35,-.063,y+ri*.4),uni('#ffffff'))
    if DUR and not haut:tube([(-w*1.05,0,h*.55),(0,-.05,h*1.02),(w*1.05,0,h*.55)],.017,A.BK())
    for f,s in((haut,1),(bas,-1)):
        if f:k=len(O);z0=s*h*(1-2*f);sph(1,(0,-.006,z0+s*h*1.12),m(peau),(w*1.35,.082,h*1.12));(s<0 and DUR) or tube([(-w*1.02,-.03,z0+s*.02),(0,-.082,z0),(w*1.02,-.03,z0+s*.02)],.014,A.BK());group((0,0 if s<0 and DUR else -R(pente*s),0),(0,0,0),1,O[k:])
    colle(n,a,b,z=z)
def point(a,b=5,w=.05,h=.065,c=NO,eclat=1,z=1.55):eclat=eclat and not DUR;h*=.72 if DUR else 1;n=len(O);sph(1,(0,0,0),uni(c),(w,.03,h));eclat and sph(w*.34,(-w*.3,-.03,h*.38),uni('#ffffff'));colle(n,a,b,z=z)
def clos(a,b=5,w=.085,c=.05,r=.022,roulis=0,z=1.55,coul=NO):c=c*.3 if DUR and c>0 else c;n=len(O);tube([(-w,.01,-c),(0,-.012,c*.6),(w,.01,-c)],r,uni(coul));colle(n,a,b,roulis,z=z)   # c > 0 : content ; c < 0 : paisible
def sourcil(a,b,w=.09,pente=0,arc=.02,r=.03,c=NO,z=1.55):
    if DUR:b-=3 if b<24 else 6;arc*=.35;r*=1.2;pente+=7*SENS*(1 if a>0 else -1)
    n=len(O);tube([(-w,.01,-arc),(0,-.02,arc),(w,.01,-arc)],r,m(c));colle(n,a,b,pente,z=z)
def bouche(genre,b=-22,a=0,w=.1,h=.05,z=1.55,r=.018):
    if DUR:h*=.3 if genre=='trait' and h>0 else .6 if genre in('rire','coin') else .85
    n=len(O);f=uni('#4a1626')
    if genre=='trait':tube([(-w,.012,h),(0,-.012,0),(w,.012,h)],r,f)
    elif genre=='coin':tube([(-w,.0,-.01),(0,-.012,-.01),(w*.8,.0,.02),(w*1.15,.02,.02+h)],r,f)
    elif genre=='o':sph(1,(0,0,0),f,(w,.035,h));sph(1,(0,-.018,-h*.5),uni('#d85a68'),(w*.62,.03,h*.38))
    elif genre=='rire':ext(rnd([(-w,h*.5),(w,h*.5),(w*.62,-h*.6),(-w*.62,-h*.6)],h*.45),.03,(0,0,0),f,.005);A.box((w*1.5,.03,h*.24),(0,-.02,h*.36),uni('#f6f1ea'),.008);sph(1,(0,-.018,-h*.34),uni('#d85a68'),(w*.5,.025,h*.24))
    elif genre=='dents':
        A.box((w*2,.03,h*2),(0,0,0),uni('#f6f1ea'),.02);tube([(-w,-.02,0),(w,-.02,0)],.008,f);[tube([(x*w,-.02,-h),(x*w,-.02,h)],.007,f) for x in(-.5,0,.5)]
    colle(n,a,b,z=z)
def nez(c,r=.075,b=-3,k=1.05):sph(r,(0,-.42*k*cos(R(b)),1.55+.42*sin(R(b))),m(c),(1,.9,1))
def joues(c='#d98070',b=-10,a=36,r=.075):
    for s in() if DUR else(1,-1):n=len(O);sph(r,(0,0,0),uni(c),(1,.3,.75));colle(n,s*a,b)
def touffe(r,h,p,rot,c,plat=.7):lathe([(r,-.08),(r*.8,h*.35),(r*.35,h*.75),(.001,h)],(0,0,0),m(c),24,lambda x,y,z:(x,y*plat,z),sub=2);return group(rot,p,1,O[-1:])
def fil(P_,R_,c,mat_=None):
    o=tube(P_,1,mat_ or m(c))
    for p,r in zip(o.data.splines[0].bezier_points,R_):p.radius=r
    return o
def queue(P_,R_,c,bout,cbout):   # une queue en deux couleurs, sans couture : la pointe repart un peu plus grosse
    P_=[Vector(p) for p in P_];C=[];nb=len(P_)
    def pt(L_,u):x=u*(nb-1);i=min(nb-2,int(x));f=x-i;a,b,c_,d=L_[max(0,i-1)],L_[i],L_[i+1],L_[min(nb-1,i+2)];return .5*((2*b)+(c_-a)*f+(2*a-5*b+4*c_-d)*f*f+(3*b-a-3*c_+d)*f**3)
    for u0,u1,g,col in((0,bout+.04,1,c),(bout,1,1.07,cbout)):U=[u0+(u1-u0)*i/7 for i in range(8)];o=fil([pt(P_,u) for u in U],[max(.012,pt(R_,u)*g) for u in U],col);o['libre']=1
RONDE=[dict(yaw=-90+22.5*i) for i in range(5)]   # les cinq premières cases
POSES={}
def perso(nom,f,*l):POSES[nom]=[pose(f,**k) for k in RONDE+list(l)]
# ---- Le renard : maigre, roux sombre, deux fentes d'ambre à pupille droite, un larmier noir jusqu'au museau. Il calcule.
def queue_(*P_):queue(P_,(.08,.17,.23,.2,.012),'#b04a1e',.68,'#dcc8aa')
def fente(a,b=9,ouvert=1,regard=0,pente=20,w=.1,h=.05,c='#e0a02a'):
    n=len(O);sph(1,(0,0,0),uni('#1b1119'),(w*1.2,.03,h*1.3));sph(1,(0,-.014,-h*.1),uni(c),(w,.032,h*ouvert));sph(1,(regard*w*.5,-.034,-h*.1),uni('#17101c'),(w*.17,.02,h*.95*ouvert));tube([(-w*1.2,-.0,h*.75),(0,-.045,h*.95),(w*1.2,-.0,h*.75)],.02,uni('#1b1119'));colle(n,a,b,pente*(1 if a>0 else -1))
def renard(yeux='malin',oreilles=(0,0),nezhaut=0,gueule=0,langue=0,fronce=0,gonfle=0,queue=0):
    F,F2,C,N_='#b04a1e','#8a3614','#dcc8aa','#1b1119';P.corps(F);P.col('#7a5a3c');f,c=m(F),m(C)
    queue_((0,.42,.14),(.05+.1*queue,.74,.18),(.1+.35*queue,1.0,.5),(.05+.5*queue,.96,.95),(.02+.58*queue,.76,1.36))
    for x,l in((0,.42),(-.1,.32),(.1,.32)):touffe(.1,l,(x,-.17,1.1),(R(160),0,R(x*200)),C)
    sph(.37,(0,0,1.55),f,(1.0,1.0,.9))
    for s in(1,-1):
        sph(.15+.07*gonfle,(s*(.21+.07*gonfle),-.16,1.41),c,(1,1,.8));touffe(.1,.4,(s*.28,.03,1.45),(0,R(s*116),R(s*-14)),F2);touffe(.09,.3,(s*.24,-.0,1.33),(0,R(s*142),R(s*-10)),F2)
        k=len(O);lathe([(.15,-.06),(.14,.1),(.085,.34),(.046,.46)],(0,0,0),f,28,lambda x,y,z:(x,y*.5,z),sub=2);lathe([(.076,.38),(.045,.5),(.001,.62)],(0,0,0),m(N_),28,lambda x,y,z:(x*1.03,y*.55,z),sub=2);lathe([(.09,0),(.075,.12),(.03,.3),(.001,.38)],(0,-.05,0),m('#5a2a1c'),28,lambda x,y,z:(x,y*.4,z),sub=2)
        q=oreilles[0 if s<0 else 1];group((R(-8+26*max(0,-q)),R(s*(20-60*min(0,q)*.9-9*max(0,q))),0),(s*.21,.04,1.78-.05*max(0,-q)),1,O[k:])   # 0 : droite, 1 : tendue, -1 : couchée
        trait([(s*17,3),(s*12,-4),(s*8,-9)],.02,N_,1.02)   # le larmier
    k=len(O);lathe([(.001,-.06),(.19,0),(.135,.22),(.08,.45),(.056,.56),(.001,.59)],(0,0,0),f,32,lambda x,y,z:(x,y*.84,z),sub=2);lathe([(.001,-.02),(.168,.03),(.118,.25),(.07,.47),(.001,.56)],(0,.066,.02),c,32,lambda x,y,z:(x,y*.6,z),sub=2);sph(.058,(0,-.035,.57),m(N_),(1.14,.9,.9));tube([(-.1,.04,.2),(-.075,.045,.4),(0,.03,.55),(.075,.045,.4),(.1,.04,.2)],.011,uni(N_))
    if fronce:[tube([(-.06,-.115+.012*i,.27+.07*i),(0,-.135+.012*i,.3+.07*i),(.06,-.115+.012*i,.27+.07*i)],.012,m(F2)) for i in range(3)]
    if gueule:
        q=len(O);lathe([(.001,0),(.11,.02),(.075,.26),(.04,.42),(.001,.47)],(0,0,0),c,32,lambda x,y,z:(x,y*.45,z),sub=2);sph(.055,(0,-.03,.24),uni('#8a3040'),(.85,.4,2.2));group((R(-gueule),0,0),(0,.12,.0),1,O[q:])
        for s in(1,-1):lathe([(.016,0),(.001,.085)],(0,0,0),uni('#f0e8da'),12);group((R(-90),0,0),(s*.05,.07,.45),1,O[-1:])
    group((0,0,pi),(0,0,0),1,O[k:]);group((R(90-nezhaut),0,0),(0,-.25,1.5),1,O[-1:])   # dessiné le dessus vers nous : on le retourne
    for s in(1,-1):
        a=s*24;g=s<0
        if yeux=='malin':fente(a,ouvert=.55 if g else .8,regard=0)
        elif yeux=='flaire':fente(a,ouvert=.12,pente=8)
        elif yeux=='louche':fente(a,8,.5,-.9*s,24)
        elif yeux=='eureka':fente(a,10,1.15,-.3,10,h=.064)
        elif yeux=='gourmand':fente(a,9,.75,-.4,28,c='#f0b838')
        elif yeux=='innocent':fente(a,10,.7,.9,4)
        elif yeux=='bof':fente(a,9,.3,0,2)
        elif yeux=='content':fente(a,9,.2,0,14)
        sourcil(a,20 if yeux!='eureka' else 25,.075,(18 if yeux in('malin','louche','gourmand') else 6)*s,.004,.024,F2)
perso('renard',renard,
    dict(yaw=-84,av=34,cou=(38,0,0),yeux='louche',oreilles=(-.3,-.5),queue=.3),dict(yaw=-84,av=37,cou=(42,0,-8),yeux='louche',oreilles=(-.5,-.2),queue=-.2,fronce=1),   # 5, 6 : le nez par terre, il suit la piste
    dict(yaw=-80,av=16,cou=(-26,0,0),e=1.12,yeux='flaire',oreilles=(-.4,-.6),nezhaut=16,queue=.2),dict(yaw=-80,av=19,cou=(-30,0,6),e=1.14,yeux='flaire',oreilles=(-.6,-.4),nezhaut=20,fronce=1,queue=.5),   # 7, 8 : il hume une porte, le cou tendu
    dict(yaw=-30,cote=5,cou=(4,14,0),yeux='bof',oreilles=(-.9,-.1)),   # 9 : rien ici
    dict(yaw=-62,av=-7,cou=(-4,0,0),e=1.08,yeux='eureka',oreilles=(1,1),queue=.4),   # 10 : là, il y a quelque chose
    dict(yaw=-8,cote=-6,cou=(5,-12,0),yeux='malin',oreilles=(.2,-.55),queue=.6),dict(yaw=8,cote=6,cou=(5,12,0),yeux='malin',oreilles=(-.4,.3),queue=-.5),   # 11, 12 : il nous regarde, rusé, et balance la queue
    dict(yaw=-70,av=10,cou=(6,0,0),yeux='gourmand',oreilles=(.7,.4),langue=1,queue=.6),dict(yaw=-70,av=14,cou=(8,0,0),yeux='gourmand',oreilles=(.4,.8),langue=-1,queue=-.6),   # 13, 14 : il a vu la poule
    dict(yaw=10,cote=9,cou=(-12,-10,0),yeux='innocent',oreilles=(-.2,-.2),nezhaut=10),dict(yaw=22,cote=5,cou=(-15,-14,0),yeux='innocent',oreilles=(0,-.5),nezhaut=12),   # 15, 16 : moi ? rien du tout
    dict(yaw=-80,av=30,cou=(26,0,0),e=.9,yeux='malin',oreilles=(-1,-1),queue=.1),dict(yaw=-80,av=28,cou=(-6,0,0),e=1.2,yeux='gourmand',oreilles=(-.8,-.8),gueule=30),   # 17 : à l'affût ; 18 : il tend le cou et la prend
    dict(yaw=-62,cou=(-8,0,0),yeux='content',oreilles=(.1,-.3),gueule=16,gonfle=1,queue=.5),dict(yaw=-62,av=5,cou=(-6,6,0),yeux='content',oreilles=(-.3,.1),gueule=16,gonfle=1,queue=-.5),   # 19, 20 : il l'emporte, ravi
    dict(yaw=-22,cou=(0,-5,0),yeux='eureka',oreilles=(.8,.8),gueule=16,gonfle=1),dict(yaw=-22,cote=4,cou=(-6,8,0),yeux='innocent',oreilles=(-.6,.2),gueule=16,gonfle=1),   # 21, 22 : pris sur le fait, la poule dans la gueule
    dict(yaw=-88,av=20,cou=(-14,0,0),yeux='malin',oreilles=(-.7,-.8),queue=0),dict(yaw=-88,av=5,cou=(6,0,0),e=1.05,yeux='malin',oreilles=(-.3,-.5),queue=.3))   # 23, 24 : il trotte
# ---- La poule : très calme, les paupières lourdes
def poule(air='calme',long=0,aile=0):
    w,r=m('#f4efe4'),m('#d1304a');lathe([(.001,0),(.3,0),(.33,.06),(.28,.1),(.13,.24),(.09,.45),(.001,.5)],(0,0,0),m('#c79a5c'),sub=2);u=.16*long;sph(.42,(0,.05,.62),w,(.85-.05*long,1.15-.2*long,.85+.1*long));fil([(0,-.18,.7),(0,-.27,.9+u*.5),(0,-.29,1.08+u)],(.2,.17,.18),'#f4efe4');sph(.25,(0,-.3,1.12+u),w,(.9,.95,1.1))
    [sph(.085,(0,-.4+.11*i,1.41+u+.03*(i==1)),r) for i in range(3)];lathe([(.075,0),(.045,.1),(.001,.2)],(0,0,0),m('#e0a22c'),24);group((pi/2,0,0),(0,-.5,1.12+u),1,O[-1:]);sph(.06,(0,-.5,.96+u),r,(.7,.7,1.3));[tube([(x,.4,.75),(x*1.5,.62,1.02),(x*2,.7,1.2)],.09,w) for x in(-.08,0,.08)]
    for s in(1,-1):
        k=len(O);sph(.2,(0,0,-.16),m('#ddd3c4'),(.35,1.1,1.05));group((R(-12),R(-s*(150*aile if s>0 else 0)),0),(s*.33,.05,.76),1,O[k:])   # aile : le salut
        x,y,z=s*.17,-.42,1.19+u
        if air=='clos':tube([(s*.13,-.47,z),(s*.19,-.43,z-.012),(s*.225,-.36,z)],.017,A.BK())
        elif air=='fixe':sph(.066,(x,y,z),uni('#f6c640'));sph(.034,(x*1.18,y-.04,z),A.BK())
        else:sph(.05,(x,y,z),A.BK());sph(.057,(x*.98,y+.008,z+.03),w,(1.02,1.02,.7))
POSES['poule-calme']=[pose(poule,yaw=-90),pose(poule,yaw=-50),pose(poule,yaw=0),pose(poule,yaw=0,air='clos'),pose(poule,yaw=-90,air='clos'),pose(poule,yaw=0,air='fixe',long=1),pose(poule,yaw=0,air='fixe',long=1,aile=1),pose(poule,yaw=-90,long=.4),pose(poule,yaw=-40,cote=14,air='clos'),pose(poule,yaw=50)]
# ---- Le détective : une paupière plus lourde que l'autre, une moustache qui parle à sa place
def detective(yeux='doute',moustache=0,b='trait'):
    B,PE='#c4a274','#dfa679';P.corps(B);b_=m('#a98658');tor(.335,.045,(0,0,.66),b_);A.box((.12,.05,.11),(0,-.37,.66),m('#c79a5c'),.02)
    for s in(1,-1):ext([(0,0),(s*.24,.12),(s*.27,-.1),(s*.06,-.3)][::s],.05,(0,-.27,1.08),m('#d9bd92'),.015,(R(72),0,0));[sph(.035,(s*.12,-.47-.06*i,.45-.15*i),m('#7a5a38')) for i in(0,1)]
    lathe([(.24,-.06),(.33,-.02),(.36,.08),(.31,.13)],(0,.02,1.16),b_,40,sub=2);crane(PE);sph(.41,(0,.06,1.6),m('#4a2e1c'),(1.02,.98,1));nez(PE,.085,-4,1.08)
    P.bord('#b8946a',1.79,.66,.37,.36);A.cyl(.388,.09,(0,0,1.87),m('#5c4030'),bev=.02)
    for s in(1,-1):fil([(0,-.475,1.42),(s*.12,-.47,1.40-.02*moustache),(s*.25,-.42,1.41+.05*moustache),(s*.31,-.38,1.47+.09*moustache)],(.045,.062,.04,.012),'#3a2318')
    for s in(1,-1):
        a=s*21;g=s<0;K='#3a2318'
        if yeux=='doute':oeil(a,7,.088,.09,(.1*s,0),.04,peau=PE,haut=.55 if g else .28,pente=6*s);sourcil(a,21 if g else 27,.09,4*s if g else -10*s,.02,.026,K)
        elif yeux=='bas':oeil(a,5,.09,.1,(-.1*s,-.75),.042,peau=PE,haut=.42);sourcil(a,23,.09,8*s,.02,.026,K)
        elif yeux=='gauche':oeil(a,7,.09,.1,(-.85,-.1),.042,peau=PE,haut=.35 if g else .5);sourcil(a,25,.09,(-8 if g else 10)*s,.02,.026,K)
        elif yeux=='droite':oeil(a,7,.09,.1,(.85,-.1),.042,peau=PE,haut=.5 if g else .35);sourcil(a,25,.09,(10 if g else -8)*s,.02,.026,K)
        elif yeux=='trouve':oeil(a,8,.105,.125,(0,.1),.036);sourcil(a,31,.09,-6*s,.035,.026,K)
        elif yeux=='colle':   # un oeil fermé, l'autre collé à la loupe
            if g:oeil(a,7,.125,.145,(0,0),.062);sourcil(a,32,.1,-8*s,.035,.026,K)
            else:clos(a,5,.08,-.012,.022,-12);sourcil(a,17,.09,14,.0,.028,K)
        else:clos(a,6,.08,.045);sourcil(a,27,.085,-8*s,.03,.026,K)
perso('detective',detective,
    dict(yaw=-70,av=46,cou=(24,0,0),yeux='bas'),dict(yaw=-58,av=48,cou=(26,8,0),yeux='bas',moustache=-1),   # 5, 6 : plié en deux sur une trace
    dict(yaw=-10,av=16,cou=(10,-6,-34),yeux='gauche'),dict(yaw=10,av=16,cou=(10,6,34),yeux='droite'),   # 7, 8 : il compare, à gauche, à droite
    dict(yaw=-6,cote=-5,cou=(6,16,0),yeux='doute',moustache=-1),dict(yaw=6,cote=5,cou=(4,-14,0),yeux='doute',moustache=1),   # 9, 10 : il réfléchit, la moustache frétille
    dict(yaw=0,av=-8,cou=(-6,0,0),e=1.12,yeux='trouve',moustache=1.4),   # 11 : il a trouvé
    dict(yaw=-3,av=12,cou=(8,-10,0),yeux='colle'),dict(yaw=3,av=14,cou=(8,8,0),yeux='colle',moustache=1),   # 12, 13 : la loupe à l'oeil
    dict(yaw=0,cou=(14,0,0),yeux='content',moustache=1.3),   # 14 : très content de lui
    dict(yaw=-88,av=12,cou=(-6,0,0),yeux='doute'),dict(yaw=-88,av=22,cou=(10,0,0),yeux='bas'),dict(yaw=-30,cote=-10,cou=(0,-10,20),yeux='droite',moustache=-1),dict(yaw=0,av=-12,cou=(-10,8,0),yeux='doute',moustache=1),dict(yaw=0,av=24,cou=(14,0,0),yeux='content',moustache=1.3))   # 15, 16 : il avance ; 17 à 19 : méfiant, il nous toise, il salue
def loupe():tor(.3,.045,(0,0,1.5),m('#c79a5c'),(pi/2,0,0));tube([(-.14,-.03,1.62),(-.18,-.03,1.5),(-.12,-.03,1.38)],.02,uni('#ffffff'));A.cyl(.05,.46,(0,0,.94),m('#7a4a2a'),bev=.02);A.cyl(.058,.06,(0,0,1.16),m('#c79a5c'),bev=.01)
# ---- Le trappeur : deux petits yeux enfoncés sous d'énormes sourcils ; c'est sa barbe qui bouge
def trappeur(yeux='fixe',barbe=0,langue=0,souffle=0,toque=0):
    B,PE,H='#8a5230','#d99a6c','#4a2a1a';P.corps(B);lathe([(.2,-.07),(.33,-.05),(.37,.02),(.32,.08),(.2,.08)],(0,0,1.15),m('#efe6da'),40,sub=2);tube([(.3,-.24,1.06),(0,-.4,.82),(-.3,-.37,.62)],.035,m('#5c3a22'))
    crane(PE);h=m(H);sph(.33,(0,-.13,1.36-.03*barbe),h,(1.12+.08*souffle,.95,.8+.12*barbe));[sph(.12,(s*.3,-.13,1.42),h) for s in(1,-1)];[sph(.13,(s*.13,-.36,1.47+.01*barbe),h,(1.35,.75,.7)) for s in(1,-1)];nez('#c97f58',.095,-1,1.08)
    if souffle:sph(1,(0,-.475,1.37),uni('#4a1626'),(.05,.03,.045))
    if langue:sph(1,(.09*langue,-.475,1.385),uni('#e2607a'),(.055,.04,.045))
    f=m('#6b4128');lathe([(.41,-.02),(.47,.04),(.49,.16),(.45,.3),(.3,.38),(.001,.4)],(0,.02,1.72),f,48,sub=2);lathe([(.44,-.05),(.5,-.03),(.51,.06),(.46,.09)],(0,.01,1.74),m('#855438'),48,sub=2)
    P_=[(.4,.2,1.88),(.62,.24,1.8+.2*toque),(.72,.22,1.5+.42*toque),(.7,.2,1.22+.7*toque)];fil(P_,(.09,.1,.095,.05),'#855438');[tor(.098,.02,tuple((P_[i][j]+P_[i+1][j])/2 for j in range(3)),m('#4a2a1a'),(0,R(20),0)) for i in(1,2)]
    for s in(1,-1):
        a=s*18;g=s<0
        if yeux=='fixe':point(a,9,.036,.04);sourcil(a,17,.105,10*s,.018,.052,H)
        elif yeux=='applique':n=len(O);sph(1,(0,0,0),uni(NO),(.05,.03,.016));colle(n,a,8);sourcil(a,14,.11,17*s,.012,.056,H)
        elif yeux=='guette':point(a+7,9,.036,.04);sourcil(a,19 if g else 15,.105,(-6 if g else 14)*s,.02,.052,H)
        elif yeux=='guette2':point(a-7,9,.036,.04);sourcil(a,15 if g else 19,.105,(14 if g else -6)*s,.02,.052,H)
        elif yeux=='fier':clos(a,8,.055,.03,.02);sourcil(a,22,.105,-8*s,.035,.05,H)
        else:point(a,9,.048,.056);sourcil(a,27,.1,-10*s,.03,.05,H)
perso('trappeur',trappeur,
    dict(yaw=-85,av=16,cou=(-6,0,0),yeux='fixe'),dict(yaw=-85,av=8,cou=(4,0,0),yeux='fixe',toque=.3),   # 5, 6 : il marche, lourd
    dict(yaw=-66,av=44,cou=(16,0,0),yeux='applique',langue=1),dict(yaw=-66,av=48,cou=(20,6,0),yeux='applique',langue=-1,barbe=1),   # 7, 8 : penché sur son piège, la langue dehors
    dict(yaw=-60,av=52,cou=(10,0,0),e=.86,yeux='applique',souffle=1,barbe=1),   # 9 : il force
    dict(yaw=-20,cote=-8,cou=(4,0,-30),yeux='guette2'),dict(yaw=10,cote=8,cou=(4,0,30),yeux='guette'),   # 10, 11 : personne ? personne.
    dict(yaw=-10,av=-7,cou=(-8,0,0),yeux='fier',barbe=1),dict(yaw=0,cou=(8,10,0),yeux='fier'),   # 12, 13 : fier de lui
    dict(yaw=-40,av=-18,cou=(-6,0,0),e=1.08,yeux='leve',toque=1),dict(yaw=-50,av=30,cou=(18,0,0),e=.92,yeux='applique',toque=-.1),   # 14, 15 : il lève le maillet, il tape
    dict(yaw=0,av=6,cou=(4,-14,0),yeux='leve'),dict(yaw=0,cou=(2,14,0),yeux='guette'),dict(yaw=0,av=20,cou=(12,0,0),yeux='fier',barbe=1),dict(yaw=-75,av=-10,cou=(12,0,0),yeux='leve'))   # 16 à 19 : il nous regarde, un sourcil levé ; il incline la tête ; il recule
def piege(ouvert=1):   # les mâchoires à plat, ou refermées
    f=m('#8f93a6');d=m('#c3c8d8');A.cyl(.2,.05,(0,0,.07),m('#7a4a2a'),bev=.02)
    for s in(1,-1):
        n=len(O);tube([(.55*cos(R(a)),-.55*sin(R(a)),0) for a in range(0,181,15)],.035,f)
        for a in range(20,170,20):lathe([(.05,0),(.001,.17)],(.55*cos(R(a)),-.55*sin(R(a)),0),d,12)
        group((R(0 if ouvert else -72),0,0),(0,0,0),1,O[n:]);group((0,0,0 if s>0 else pi),(0,0,.08),1,O[-1:])
    [A.cyl(.06,.1,(s*.57,0,.09),f,(pi/2,0,0),.02) for s in(1,-1)]
def maillet():A.cyl(.17,.46,(0,0,1.5),m('#8a5a34'),(0,pi/2,0),.03);A.cyl(.045,.8,(0,0,1.05),m('#b07a48'),bev=.01)
# ---- Le prêtre : les yeux presque toujours fermés, un seul qui veille. La trentaine, barbe noire taillée, regard cerné, nez droit
@dur
def pretre(yeux='prie',b='trait',rose=1):
    B,PE='#2d2a40','#d3a07c';P.corps(B);lathe([(.215,-.03),(.245,-.02),(.25,.09),(.215,.1)],(0,0,1.13),m('#f6f1ea'),40);o=m('#d9a84e');A.box((.055,.04,.34),(0,-.35,.8),o,.015);A.box((.2,.04,.055),(0,-.345,.86),o,.015);tube([(-.2,-.1,1.13),(-.1,-.31,.99),(0,-.35,.95),(.1,-.31,.99),(.2,-.1,1.13)],.014,o)
    crane(PE);h=m('#1f1a26');sph(.27,(0,-.13,1.27),m(PE),(.92,.95,.75));sph(.425,(0,.1,1.5),h,(1.02,.93,.78));lathe([(.36,-.03),(.35,.06),(.24,.15),(.001,.17)],(0,.05,1.86),m('#262338'),40,sub=2)
    for s in(1,-1):fil([(s*.37,-.1,1.62),(s*.4,-.11,1.45),(s*.36,-.13,1.27)],(.05,.06,.045),'#1f1a26');fil([(s*.37,-.13,1.3),(s*.27,-.28,1.17),(s*.11,-.37,1.1),(0,-.39,1.08)],(.05,.06,.065,.06),'#1f1a26');trait([(s*11,-3),(s*20,-7),(s*30,-3)],.015,'#96684e',1.);fil([(0,-.47,1.4),(s*.09,-.44,1.38),(s*.15,-.4,1.3),(s*.14,-.385,1.18)],(.018,.026,.026,.03),'#1f1a26')
    fil([(0,-.41,1.65),(0,-.47,1.55),(0,-.495,1.46)],(.026,.038,.048),'#c58c68');fil([(0,-.37,1.14),(0,-.4,1.05),(0,-.38,.95)],(.08,.06,.008),'#1f1a26')
    W='#1f1a26'
    for s in(1,-1):
        a=s*20;g=s<0
        if yeux=='prie':clos(a,5,.08,-.04);sourcil(a,24,.08,-20*s,.012,.034,W)
        elif yeux=='triche':(clos(a,5,.08,-.04) if g else point(a,5,.045,.058));sourcil(a,24 if g else 30,.08,(-20 if g else -4)*s,.012 if g else .03,.034,W)
        elif yeux=='ciel':point(a,14,.046,.06);sourcil(a,33,.08,-24*s,.014,.034,W)
        elif yeux=='bon':clos(a,6,.08,.045);sourcil(a,28,.08,-10*s,.03,.034,W)
        elif yeux=='emerveille':n=len(O);sph(1,(0,0,0),uni(NO),(.05,.03,.056));colle(n,a,7);sourcil(a,34,.08,-14*s,.03,.034,W)
        else:point(a,4,.045,.05);sourcil(a,19,.085,8*s,.0,.036,W)
    if b=='trait':bouche('trait',-31,0,.08,-.016)
    elif b=='chant':bouche('o',-31,0,.045,.055)
    elif b=='murmure':bouche('o',-31,0,.034,.02)
    elif b=='sourire':bouche('trait',-31,0,.085,.02)
perso('pretre',pretre,
    dict(yaw=-14,av=12,cou=(20,0,0),yeux='prie',b='murmure'),dict(yaw=-14,av=14,cou=(23,3,0),yeux='prie'),   # 5, 6 : il prie tout bas
    dict(yaw=-14,av=12,cou=(18,-6,0),yeux='triche'),   # 7 : un oeil entrouvert
    dict(yaw=-10,av=-14,cou=(-20,0,0),e=1.06,yeux='ciel',b='chant'),dict(yaw=-10,av=-16,cou=(-22,5,0),e=1.08,yeux='emerveille',b='chant'),   # 8, 9 : il lève les yeux au ciel, la fiole brille
    dict(yaw=-60,av=26,cou=(4,0,0),yeux='bon',b='sourire'),dict(yaw=-60,av=-8,cou=(-8,0,0),yeux='bon',b='chant'),   # 10, 11 : il bénit : il se penche, il prend de l'élan
    dict(yaw=0,cou=(4,-14,0),yeux='bon',b='sourire'),dict(yaw=0,cou=(4,14,0),yeux='bon',b='sourire'),   # 12, 13 : content de son travail
    dict(yaw=-40,av=18,cou=(18,0,0),yeux='emerveille',b='sourire'),dict(yaw=-85,av=9,cou=(6,0,0),yeux='prie'),dict(yaw=-85,av=3,cou=(10,0,0),yeux='prie',b='murmure'),   # 14 : attendri ; 15, 16 : il marche en priant
    dict(yaw=0,av=8,cou=(8,0,0),yeux='severe'),dict(yaw=0,cote=7,cou=(2,-8,18),yeux='triche'),dict(yaw=0,av=26,cou=(18,0,0),yeux='bon',b='sourire'))   # 17 : sévère ; 18 : il vérifie qu'on regarde ; 19 : il s'incline
def eau():
    g=m('#8fd0ee');sph(.24,(0,0,.5),g);A.cyl(.08,.2,(0,0,.78),g,bev=.01);A.cyl(.095,.05,(0,0,.86),m('#c79a5c'),bev=.015);A.cyl(.07,.12,(0,0,.94),m('#9a6a3c'),bev=.02);o=uni('#fff6d8');A.box((.05,.03,.2),(0,-.24,.5),o,.01);A.box((.14,.03,.05),(0,-.24,.53),o,.01);tube([(-.13,-.18,.62),(-.17,-.17,.5)],.02,uni('#ffffff'))
# ---- Le chat du village : il ne se laisse impressionner par personne
def chat(air='blase',queue=0,dos=0):
    c=m('#4a4568');lathe([(.001,0),(.36,0),(.39,.06),(.3,.14),(.29,.45),(.2,.8),(.001,.92)],(0,.02,0),c,sub=2);sph(.31,(0,-.04,1.02),c,(1.1,.95,.88));sph(.13,(0,-.29,.94),m('#7a7398'),(1.15,.7,.75));sph(.035,(0,-.385,.98),uni('#d98a98'))
    for s in(1,-1):
        lathe([(.12,-.03),(.07,.13),(.001,.26)],(s*.18,-.02,1.22),c,sub=2);lathe([(.06,0),(.001,.14)],(s*.18,-.085,1.24),uni('#d98a98'),20);[tube([(s*.1,-.36,.94-.03*i),(s*.36,-.36,.97-.07*i)],.008,uni('#d8d2e8')) for i in(0,1)];a,z=s*24,1.02
        if air=='clos':clos(a,16,.065,-.03,.018,z=.98,coul='#1f1a2e')
        elif air=='fier':clos(a,16,.065,.035,.018,z=.98,coul='#1f1a2e')
        else:oeil(a,15,.075,.078,(0,0),.034,iris='#1f1a2e',peau='#4a4568',haut=.45 if air=='blase' else 0,z=.98)
    fil([(.2,.3,.1),(.55,.35,.12),(.7+.15*queue,.3,.5),(.55+.45*queue,.28,.9)],(.05,.08,.075,.05),'#4a4568')
POSES['chat-village']=[pose(chat,yaw=-80),pose(chat,yaw=-80,queue=.8,av=6),pose(chat,yaw=-10),pose(chat,yaw=-10,air='rond',queue=.6),pose(chat,yaw=-10,air='clos',cou=(8,8,0)),pose(chat,yaw=0,air='fier',cou=(-10,0,0),e=1.1,queue=.5),pose(chat,yaw=-70,air='fier',cou=(-10,0,0),e=1.08),pose(chat,yaw=-70,air='fier',cou=(-10,0,0),e=1.08,av=6,queue=.8),pose(chat,yaw=-10,air='clos',cou=(16,-14,0),e=.88),pose(chat,yaw=20,air='blase')]
# ---- L'assassin : on ne voit que ses yeux, tout passe par eux et par son foulard
def assassin(yeux='froid',vent=0,regard=0):
    B,K,RO_,PE='#38365a','#262440','#b3262f','#d9a47c';P.corps(B);P.col('#8f93a6');sph(.42,(0,0,1.55),m(PE));k=m(K)
    lathe([(.001,.68),(.05,.62),(.16,.5),(.34,.33),(.46,.12),(.5,-.08),(.47,-.28),(.36,-.44)],(0,.13,1.62),k,mod=lambda x,y,z:(x,y+max(0,z-.3)*.55,z-.5*max(0,-y-.2)*(1 if z<.2 else 0)),sub=2);lathe([(.36,-.13),(.445,-.1),(.452,.03),(.4,.09)],(0,-.02,1.42),m(RO_),40,sub=2)
    for i,(h,l) in enumerate(((.0,.75),(-.16,.6))):x=.08*(1-2*i);q=1-abs(vent);fil([(x,.36,1.36),(x*1.2,.36+l*.4,1.3+h+vent*.3-q*.24),(x*1.4,.36+l*(.55+.45*abs(vent)),1.2+h+vent*.42-q*.5)],(.07,.1,.03),RO_)
    for s in(1,-1):
        a=s*20;g=s<0
        if yeux=='froid':oeil(a,7,.088,.07,(regard,0),.04,peau=PE,haut=.3,pente=16*s);sourcil(a,16,.1,20*s,.0,.03,K)
        elif yeux=='chasse':oeil(a,7,.09,.05,(regard,0),.034,peau=PE,haut=.28,bas=.2,pente=10*s);sourcil(a,14,.1,24*s,.0,.034,K)
        elif yeux=='oups':oeil(a,9,.115,.14 if g else .125,(-.2,-.55),.036);sourcil(a,28,.08,-16*s,.02,.028,K)
        elif yeux=='aie':n=len(O);tube([(s*-.075,0,.055),(s*.05,-.015,0),(s*-.075,0,-.055)][::s],.024,uni(NO));colle(n,a,8)
        elif yeux=='gene':oeil(a,7,.085,.085,(.9,.1),.036,peau=PE,haut=.35);sourcil(a,24,.08,-14*s,.01,.028,K)
perso('assassin',assassin,
    dict(yaw=-85,av=26,cou=(-14,0,0),e=1.05,yeux='chasse',vent=1),dict(yaw=-85,av=16,cou=(-4,0,0),yeux='chasse',vent=.55),   # 5, 6 : il court
    dict(yaw=-80,av=38,cou=(-26,0,0),e=1.14,yeux='chasse',vent=1),   # 7 : en l'air
    dict(yaw=-62,av=34,cou=(-22,0,0),e=.72,yeux='chasse',vent=.2),   # 8 : accroupi
    dict(yaw=-18,av=20,cou=(-6,-10,-26),e=.84,yeux='froid',regard=-.8),dict(yaw=14,av=20,cou=(-6,10,26),e=.84,yeux='froid',regard=.8),   # 9, 10 : il guette
    dict(yaw=-4,av=16,cou=(2,-8,0),e=.9,yeux='chasse'),dict(yaw=4,av=14,cou=(2,8,0),e=.92,yeux='froid'),   # 11, 12 : il nous fixe
    dict(yaw=-24,cote=-24,cou=(0,28,0),yeux='oups',vent=-.6),dict(yaw=10,cote=26,cou=(0,-30,0),yeux='oups',vent=.7),dict(yaw=-10,av=-26,cou=(18,0,0),yeux='oups',vent=1),   # 13 à 15 : il perd l'équilibre
    dict(yaw=-10,cote=10,cou=(10,24,0),e=.62,yeux='aie'),dict(yaw=0,cote=-8,cou=(0,-16,0),e=.9,yeux='aie'),   # 16, 17 : par terre, puis il se secoue
    dict(yaw=-20,cou=(6,-8,-20),yeux='gene'),dict(yaw=16,cou=(-4,8,16),e=1.05,yeux='gene',vent=.3))   # 18, 19 : personne n'a rien vu ?
def epee():ext([(-.085,1.0),(.085,1.0),(.085,.16),(0,0),(-.085,.16)],.04,(0,0,.35),m('#cfd6ea'),.012);ext([(-.02,.98),(.02,.98),(.02,.2),(-.02,.2)],.05,(0,-.02,.35),m('#9aa3c0'),.004);A.box((.42,.09,.07),(0,0,1.38),m('#c79a5c'),.03);A.cyl(.045,.26,(0,0,1.53),m('#5a1a1a'),bev=.01);sph(.075,(0,0,1.69),m('#c79a5c'))
OBJETS=dict(epee=epee,loupe=loupe,maillet=maillet,eau=eau,piege0=piege,piege1=lambda:piege(0))
J={'%s_%d'%(n,i):f for n,l in POSES.items() for i,f in enumerate(l)};J.update(OBJETS)
T.JEUX['vie'].update({k:(f,None) for k,f in J.items()})
if __name__=='__main__':
    import sys;w,h,sp=map(int,sys.argv[1:4])
    for s in sys.argv[4:] or J:V.rendre(s,w,h,sp)
