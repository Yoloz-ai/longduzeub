# Les loups, le renard et le chien-loup du loup-garou, en pions : des humains à tête dorée comme les autres rôles, déguisés avec une capuche d'animal.
# styles.py les utilise pour les cartes (SANS_FOND=1). La tête de loup à facettes reste pour le menu et le dos des cartes.
import studio as A, personnages as P
from studio import *
def tourne(o,r):o.rotation_euler=r;return o
def cone(r,h,l,m,rot,plat=.6):   # touffe ou oreille : un cône aux bords doux, aplati d'avant en arrière
    n=len(O);lathe([(.001,-.04),(r*.8,-.03),(r,.03),(r*.86,h*.25),(r*.55,h*.6),(r*.2,h*.92),(.001,h)],(0,0,0),m,64,lambda x,y,z:(x,y*plat,z),sub=2);return group(rot,l,1,O[n:])
# Un œil de masque : une amande fine et lumineuse, sans pupille, dans une fente sombre. mechant penche l'œil, gros l'ouvre.
def amande(l,haut,bas,pente):
    n=14;P_=[(-l+2*l*t/n,4*haut*(t/n)*(1-t/n)) for t in range(n+1)]+[(l-2*l*t/n,-4*bas*(t/n)*(1-t/n)) for t in range(1,n)]
    return [(x*cos(pente)-y*sin(pente),x*sin(pente)+y*cos(pente)) for x,y in P_][::-1]
def lueur(c,f=.9):   # une lumière de couleur franche, sans reflet blanc dessus
    m=A.mat(c,.9,0,0,1.6);i=m.node_tree.nodes['Principled BSDF'].inputs;i['Base Color'].default_value=(0,0,0,1);i['Specular IOR Level'].default_value=0;i['Emission Strength'].default_value=f;return m
def oeil(s,c,noir,gros,mechant):
    p=s*R(10+16*mechant);r=(R(60),0,s*R(27));x=s*.175;n=Vector((s*.39,-.78,.5))*.02
    ext(amande(.14,.04*gros,.062*gros,p),.05,(x,-.325,.455),noir,.008,r)
    ext(amande(.115,.024*gros,.046*gros,p),.05,Vector((x,-.325,.455))+n,lueur(c),.005,r)
# Une capuche de loup sur la tête dorée d'un joueur : le visage reste visible, le museau dépasse au-dessus du front.
def cagoule(m,m2,l):
    V=[];F=[];n=96;q=64;f=lambda x,z:(x/.4)**2+((min(z,-.15)*0+max(z,-.15)+.15)/.27)**2
    for j in range(q+1):
        for k in range(n):
            t=pi*j/q;a=2*pi*k/n;V.append((.5*sin(t)*cos(a),.5*sin(t)*sin(a),.5*cos(t)))
    for j in range(q):
        for k in range(n):
            c=(j*n+k,(j+1)*n+k,(j+1)*n+(k+1)%n,j*n+(k+1)%n);x,y,z=(sum(V[i][e] for i in c)/4 for e in(0,1,2))
            if not(y<0 and f(x,z)<1) and z>-.44:F.append((c,x>0))
    me=bpy.data.meshes.new('c');me.from_pydata([(x,y,z*(1.35 if z>0 else 1)) for x,y,z in V],[],[c for c,_ in F]);me.materials.append(m);me.materials.append(m2)
    for p,(_,d) in zip(me.polygons,F):p.use_smooth=True;p.material_index=int(d)
    o=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(o);w=o.modifiers.new('so','SOLIDIFY');w.thickness=.04;O.append(o)
    P_=[]   # l'ourlet de fourrure autour du visage, ouvert sous le menton
    for x,z in [(-.4,-.4+.05*k) for k in range(5)]+[(-.4*cos(pi*k/24),.27*sin(pi*k/24)-.15) for k in range(1,24)]+[(.4,-.2-.05*k) for k in range(5)]:
        q=.25-z*z;x=max(-math.sqrt(q)*.98,min(math.sqrt(q)*.98,x));P_.append((x,-math.sqrt(max(q-x*x,0)),z*(1.35 if z>0 else 1)))
    tube(P_,.035,m)
def tete(c,clair,yeux,dedans='#c98a86',crocs=2,gueule=False,k=1,pos=(0,0,1.56),rot=(0,0,R(-20)),leve=0,gros=1,mechant=1,c2=None,pliee=False,ferme=False,plus=None):
    n=len(O);m=A.mat(c,.5,0,.2);m2=A.mat(c2,.5,0,.2) if c2 else m;l=A.mat(clair,.55);d=A.mat(dedans,.5);noir=A.mat('#0d0d10',.15,0,.6);iv=A.IV()
    t=P.tete().node_tree.nodes['Principled BSDF'].inputs;t['Emission Color'].default_value=lin('#e6a040');t['Emission Strength'].default_value=.1   # la capuche fait de l'ombre sur le visage
    group((0,0,0),(0,-.13,-1.6),1,O[n:]);cagoule(m,m2,l)
    for s in(1,-1):   # la fourrure sur les côtés
        for a,h,z,x in((112,.32,.0,.42),(132,.36,-.16,.4),(155,.34,-.3,.3)):cone(.14,h,(s*x,.02,z),m2 if s>0 else m,(0,s*R(a),0),.75)
    g=len(O)   # la tête de loup de la capuche, posée au-dessus du front
    for s in(1,-1):
        mm=m2 if s>0 else m
        if pliee and s<0:q=len(O);sph(.17,(0,0,-.16),mm,(.6,.45,1.4));group((R(-4),R(20),0),(-.4,-.06,.38),1,O[q:])
        else:q=len(O);cone(.2,.5,(0,0,0),mm,(0,0,0),.5);cone(.12,.36,(0,-.07,.03),d,(0,0,0),.4);group((R(4),s*R(20),0),(s*.27,.04,.42),1,O[q:])
    q=len(O)
    sph(.18,(0,-.5,.26),l,(1.2,1.35,.5));sph(.15,(0,-.46,.33),m,(1.05,1.65,.55));sph(.075,(0,-.75,.31),noir,(1.15,.8,.85))
    if gueule:sph(.15,(0,-.5,.2),A.mat('#5a1420',.4),(1.05,1.25,.4))
    for s in(1,-1)[:crocs]:
        cyl(.036,.17,(s*.11,-.64,.17),iv,(pi,0,0),.0,r2=0);cyl(.026,.11,(s*.18,-.55,.17),iv,(pi,0,0),.0,r2=0)
    if leve:group((R(-leve),0,0),(0,.0,.05),1,O[q:])
    for s in(1,-1):
        if ferme:tube([(s*.09,-.41,.44),(s*.17,-.385,.425),(s*.25,-.33,.45)],.016,noir);continue
        oeil(s,yeux,noir,gros,mechant)
    if plus:plus()
    return group(rot,pos,k,O[n:])
def queue(c,bout,s=1):   # une queue touffue d'un seul tenant, le bout d'une autre couleur
    Q=[(.3,.08,.05),(.55,.15,.12),(.72,.38,.165),(.74,.66,.16),(.68,.9,.11),(.58,1.08,.02)]
    for P_,k in((Q[:4],c),(Q[3:],bout)):
        o=tube([(s*x,.14,z) for x,z,_ in P_],1,A.mat(k,.45,0,.3))
        for p,(_,_,r) in zip(o.data.splines[0].bezier_points,P_):p.radius=r*(1.02 if k==bout and P_[0] is Q[3] else 1)
def corps(c):return P.corps(c)
def loup():corps('#4a5a92');queue('#5b6da6','#cfd6ea');tete('#5b6da6','#cfd6ea','#ff8a00')
def noir():
    def balafre():   # la cicatrice s'arrête au bord de l'œil
        for q in([(.11,-.27,.63),(.15,-.325,.55)],[(.225,-.42,.385),(.25,-.435,.31)]):tube(q,.014,lueur('#ff2a1a',.8))
    corps('#1a1b24');tete('#20222e','#4a4d5e','#ff1a10',dedans='#5a1a20',mechant=1.4,plus=balafre);P.col('#a3202a',1.14,.27,.09)
def grand():
    b=A.IV();ro=A.mat('#e58aa0',.4)
    def bonnet():sph(.36,(0,.12,.62),b,(1.0,.85,.6));tor(.34,.05,(0,.07,.6),ro,(R(-14),0,0));sph(.085,(.0,.15,.86),ro)
    corps('#6a3324');tete('#7a3b2a','#d9b48c','#ff8a00',gueule=True,k=.97,plus=bonnet)
    ext(rnd([(-.3,.18),(.3,.18),(.0,-.42)],.05),.07,(0,-.4,.95),b,.03,(R(74),0,0));P.col(b,1.14,.27,.07)
def louvoyant():
    def front():ext(amande(.07,.035,.035,pi/2),.05,(0,-.27,.585),lueur('#ff2f9a'),.01,(R(48),0,0))
    corps('#4a3a8a');tete('#6b55a5','#cfc2f0','#18e0c8',dedans='#a03f9c',crocs=0,mechant=.8,plus=front)
    cyl(.2,.12,(0,-.72,.08),A.BR(),bev=.03);sph(.29,(0,-.72,.4),A.mat('#5fe6d8',.05,0,1,.7))
def louveteau():P.corps('#8a96be',0,0,.78);tete('#97a3c8','#f0f2fa','#3fb4ff',dedans='#f08aa4',crocs=0,k=.92,pos=(0,0,1.24),gros=1.7,mechant=-.3)
def hurleur():corps('#35508a');queue('#4a68a0','#b9c8ea',-1);tete('#4a68a0','#b9c8ea','#ffe08a',gueule=True,crocs=0,rot=(R(-13),0,R(-32)),leve=24,ferme=True,mechant=0)
def blanc():corps('#dfe6f2');queue('#eef2fa','#9fd0f5');tete('#eef2fa','#ffffff','#1590ff',dedans='#8fb8e0');P.col('#8fc4ee',1.14,.27,.07)
def renard():corps('#b8531a');queue('#d2691e','#fff4e4');tete('#d2691e','#fff4e4','#ffb400',dedans='#3a1a14',crocs=0,mechant=.7)
def chien():corps('#8a5a34');queue('#5a4a8a','#5a4a8a');tete('#c08a50','#f6e2c4','#ffb020',c2='#5a4a8a',crocs=1,mechant=.35,pliee=True);P.col('#b3262d',1.14,.27,.07);cyl(.1,.04,(0,-.38,1.0),A.BR(),FX,.01)
BETES=dict(loup=(loup,P.L),noir=(noir,P.L),grand=(grand,P.L),louvoyant=(louvoyant,P.L),louveteau=(louveteau,P.L),hurleur=(hurleur,P.L),blanc=(blanc,P.S),renard=(renard,P.V),chien=(chien,P.V))
