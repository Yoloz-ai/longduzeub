# « À fond sur la pédale » : la pédale du menu et les dessins des cartes. Appelé par petits.py (liste « route », photo et objet « a-fond »).
#   python petits.py route 256 48      -> out/<style>/petits/route/<carte>.png, rangés dans a-fond/images par ranger.sh
import __main__ as _m, sys
E=sys.modules.get('petits') or _m   # petits.py lancé directement s'appelle __main__
def prendre():   # les outils de petits.py, lus au moment du dessin
    globals().update({k:v for k,v in vars(E).items() if not k.startswith('__') and k not in globals()})
AS='#3a3f4b'
def pedale():   # le pied au plancher : plaque d'acier percée, patins en caoutchouc, bras doré, socle laqué rouge
    prendre();i=len(O);P=rnd([(-.62,-1.05),(.62,-1.05),(.72,1.0),(-.72,1.0)],.2)
    ext(P,.2,(0,0,0),L(R_),.06);ext([(x*.88,y*.9) for x,y in P],.1,(0,-.13,0),ARG(),.03)
    for z in(-.66,-.22,.22,.66):box((.98,.12,.2),(0,-.21,z),NOI(),.05)
    for x in(-.47,.47):
        for z in(-.9,.88):cyl(.055,.06,(x,-.19,z),ORR(),FX,.015)
    group((R(-34),0,0),(0,-.1,.35),1,O[i:])
    tube([(0,.1,.5),(0,.62,.95),(0,1.0,.7),(0,1.1,-.1),(0,1.0,-.62)],.11,ORR());tor(.17,.06,(0,.98,-.55),ORR());cyl(.16,.9,(0,1.05,.35),ARG(),(0,pi/2,0),.03)
    for s in(1,-1):box((.12,.5,1.5),(s*.42,1.05,-.1),NOI(),.05);cyl(.13,.1,(s*.5,1.05,.35),ORR(),(0,pi/2,0),.02)
    box((1.9,2.3,.16),(0,.25,-.92),L(R_),.07);box((1.7,2.1,.05),(0,.25,-.82),NOI(),.02)
    for x in(-.78,.78):
        for y in(-.72,1.22):cyl(.07,.06,(x,y,-.79),ORR(),bev=.015)
def borne(km,c):   # une borne de bord de route, son capuchon de couleur et ses kilomètres
    def f():
        prendre();B=[(-.78,-1.15),(.78,-1.15),(.78,.35)]+[(.78*cos(pi*k/24),.35+.78*sin(pi*k/24)) for k in range(1,24)]+[(-.78,.35)]
        H=[(.8,.3)]+[(.8*cos(pi*k/24),.36+.8*sin(pi*k/24)) for k in range(25)]+[(-.8,.3)]
        ext(B,.7,(0,0,0),IVO(),.07);ext(H,.74,(0,0,0),L(c),.06);tube([(-.8,-.33,.3),(.8,-.33,.3)],.03,ORR());box((1.9,1.05,.16),(0,0,-1.2),NOI(),.05)
        txt(km,.78 if len(km)<3 else .62,.06,(0,-.37,-.3),NOI(),.012);txt('KM',.3,.05,(0,-.39,.66),IVO(),.008);fin(6,-16)
    return f
def panneau(fn,c,ry=0):
    prendre();cyl(.06,1.3,(0,.08,-.85),ARG(),bev=.01);i=len(O);cyl(.95,.14,(0,0,0),ORR(),FX,.03);cyl(.9,.16,(0,0,0),L(c),FX,.02);cyl(.68,.18,(0,0,0),IVO(),FX,.02);fn();group((0,0,0),(0,0,.25),.98,O[i:]);fin(4,-16)
def accident():   # nez contre nez avec un plot, dans une gerbe d'étincelles
    prendre();ext([((1.35 if k%2==0 else .82)*sin(2*pi*k/22),(1.35 if k%2==0 else .82)*cos(2*pi*k/22)) for k in range(22)],.12,(.15,.75,.1),L(J_),.03);ext([((1.0 if k%2==0 else .6)*sin(2*pi*k/18+.2),(1.0 if k%2==0 else .6)*cos(2*pi*k/18+.2)) for k in range(18)],.12,(.15,.6,.1),L(R_),.03)
    i=len(O);auto(B_);group((0,R(-20),R(-14)),(-.12,0,.05),.92,O[i:]);i=len(O);cyl(.3,.75,(0,0,0),L(O_),bev=.01,r2=.07);cyl(.24,.16,(0,0,-.02),IVO(),bev=.0,r2=.18);box((.75,.75,.08),(0,0,-.4),L(O_),.02);group((0,R(38),0),(1.0,-.35,-.55),.95,O[i:]);fin(8,-10)
def bidon(c,plein=True):
    i=len(O);ext(rnd([(-.75,-1.0),(.75,-1.0),(.75,.45),(.4,.85),(-.75,.85)],.14),.6,(0,0,0),L(c),.1);ext(rnd([(-.48,.98),(.12,.98),(.12,1.24),(-.48,1.24)],.08),.2,(0,0,0),L(c),.05,holes=())
    cyl(.17,.3,(.66,0,.78),ORR(),(0,R(42),0),.03);[tube([(-.48,-.33,-.72 if q>0 else .42),(.48,-.33,.42 if q>0 else -.72)],.05,ORR()) for q in(1,-1)];return i
def panne():   # la jauge, l'aiguille sur vide
    prendre();cyl(1.15,.3,(0,0,0),ORR(),FX,.06);cyl(1.03,.34,(0,0,0),NOI(),FX,.03)
    [box((.05,.04,.2 if k%2==0 else .11),(.82*sin(R(a)),-.19,.82*cos(R(a))),lum('#ff4a3a',1.6) if k<2 else IVO(),0,(0,R(a),0)) for k,a in enumerate(range(-110,111,27))]
    box((.07,.05,.78),(-.33,-.22,-.03),lum('#ff4a3a',1.6),.015,(0,R(-97),0));cyl(.16,.14,(0,-.22,0),ORR(),FX,.03);i=len(O);box((.34,.06,.42),(-.04,0,0),lum('#ffb52e',1.4),.03);box((.2,.08,.12),(-.04,-.02,.09),NOI(),.01);tube([(.14,0,-.16),(.26,0,-.1),(.26,0,.14),(.18,0,.24)],.03,lum('#ffb52e',1.4));group((0,0,0),(0,-.2,-.55),.95,O[i:]);fin(4,-18)
def pneu(m=None,j=None):cyl(.62,.5,(0,0,0),j or ARG(),FX,.05);tor(.84,.27,(0,0,0),m or NOI(),FX);tor(.6,.05,(0,-.25,0),ORR(),FX);cyl(.15,.56,(0,0,0),ORR(),FX,.03);[box((.13,.08,.46),(.34*sin(R(a)),-.25,.34*cos(R(a))),NOI(),.03,(0,R(a),0)) for a in range(0,360,72)]
def crevaison():   # le pneu à plat, et le clou
    prendre();i=len(O);cyl(.6,.5,(0,0,.1),ARG(),FX,.05);tor(.58,.05,(0,-.25,.1),ORR(),FX);cyl(.15,.56,(0,0,.1),ORR(),FX,.03);[box((.13,.08,.44),(.33*sin(R(a)),-.25,.1+.33*cos(R(a))),NOI(),.03,(0,R(a),0)) for a in range(0,360,72)]
    V=[];F=[];n=96;q=28
    for a in range(n):
        t=2*pi*a/n
        for b in range(q):
            u=2*pi*b/q;r=.82+.25*cos(u);x=r*sin(t);y=.27*sin(u);z=r*cos(t);bas=max(0,min(1,(-z-.35)/.5))
            if z<-.62:z=-.62-(z+.62)*-.12
            V.append((x*(1+.2*bas),y*(1+.5*bas),z+.1))
    for a in range(n):
        for b in range(q):F.append((a*q+b,a*q+(b+1)%q,((a+1)%n)*q+(b+1)%q,((a+1)%n)*q+b))
    me=bpy.data.meshes.new('p');me.from_pydata(V,[],F);o=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(o);me.materials.append(NOI());O.append(o)
    for p in me.polygons:p.use_smooth=True
    i=len(O);cyl(.045,.8,(0,0,0),ORR(),bev=.005);cyl(.15,.06,(0,0,.42),ORR(),bev=.015);group((0,R(42),0),(.92,-.38,.62),1.15,O[i:]);fin(4,-18)
def limite():panneau(lambda:txt('50',.82,.08,(0,-.11,0),NOI(),.015),R_)
def finlimite():
    def f():
        txt('50',.82,.05,(0,-.1,0),mat('#9a9ca6'),.01)
        [box((.07,.06,1.3 - .16*abs(k)),(k*.15*.72,-.17,-k*.15*.72*-1),NOI(),.01,(0,R(45),0)) for k in(-2,-1,0,1,2)]
    panneau(f,AS)
def tricolore(allume):
    prendre();box((1.0,.6,2.45),(0,0,0),NOI(),.2);box((1.08,.5,2.53),(0,.06,0),ORR(),.2)
    for z,k,c,e in((.74,'r','#ff3326','#5a1218'),(0,'o','#ffae2a','#5a3c0c'),(-.74,'v','#2fe36f','#124a28')):
        cyl(.35,.12,(0,-.3,z),ORR(),FX,.02);sph(.29,(0,-.33,z),lum(c,3) if k==allume else L(e),(1,.5,1));cyl(.36,.3,(0,-.42,z+.06),NOI(),FX,.01) if False else tube([(.37*cos(R(a)),-.5,z+.37*sin(R(a))) for a in range(15,166,15)],.05,NOI())
    fin(4,-20)
def feu():tricolore('r')
def vert():tricolore('v')
def reparation():   # une clé et un tournevis croisés
    prendre();i=len(O);ext(rnd([(-.17,-1.0),(.17,-1.0),(.15,.5),(.42,.72),(.42,1.15),(.17,1.28),(.17,.9),(-.17,.9),(-.17,1.28),(-.42,1.15),(-.42,.72),(-.15,.5)],.06),.22,(0,0,0),ARG(),.05);tor(.26,.11,(0,0,-1.08),ARG(),FX);group((0,R(36),0),(0,0,0),1,O[i:])
    i=len(O);cyl(.25,.95,(0,0,-.75),L(R_),bev=.08,v=8);cyl(.2,.1,(0,0,-.24),ORR());cyl(.07,1.25,(0,0,.4),ARG(),bev=.01);box((.2,.06,.28),(0,0,1.1),ARG(),.02);group((0,R(-38),0),(0,-.28,0),1,O[i:]);fin(4,-14)
def essence():prendre();bidon(R_);fin(6,-24)
def roue():prendre();pneu();i=len(O);[cyl(.16,.34,(x,-.02,z),ORR(),FX,.03) for x,z in()];fin(4,-34)
def volant():   # l'as du volant
    prendre();tor(.98,.14,(0,0,0),NOI(),FX);tor(.98,.05,(0,-.13,0),ORR(),FX);[box((.84,.14,.2),(.5*cos(R(a)),0,.5*sin(R(a))),ARG(),.05,(0,R(-a),0)) for a in(0,180,270)];cyl(.4,.24,(0,-.05,0),L(R_),FX,.05);etoile(.29,(0,-.2,0),ORR(),.1);fin(8,-22)
def citerne():
    prendre();cyl(.5,1.75,(.38,0,.22),L(R_),(0,pi/2,0),.16);[tor(.5,.035,(x,0,.22),ORR(),(0,pi/2,0)) for x in(-.2,.38,.96)];cyl(.15,.14,(.38,0,.75),ORR(),bev=.03)
    box((.62,.9,.95),(-.95,0,.05),IVO(),.14);box((.1,.72,.36),(-1.24,0,.24),NOI(),.04);box((.34,.94,.32),(-1.0,0,.24),NOI(),.04);box((2.6,.62,.14),(0,0,-.4),NOI(),.04);box((.1,.86,.14),(-1.3,0,-.34),ORR(),.03);[sph(.09,(-1.28,s*.3,-.16),lum('#fff0c0',2)) for s in(1,-1)]
    for x in(-.9,.42,.98):
        for s in(1,-1):cyl(.28,.2,(x,s*.38,-.52),NOI(),FX,.05);cyl(.13,.24,(x,s*.38,-.52),ORR(),FX,.02)
    fin(8,28,0,.95)
def increvable():   # le pneu en or
    prendre();pneu(ORR(),L(R_));etoile(.3,(0,-.34,0),IVO(),.1);fin(4,-26)
def prioritaire():   # un gyrophare
    prendre();cyl(.95,.34,(0,0,-.75),NOI(),bev=.08);tor(.84,.05,(0,0,-.57),ORR());lathe([(.001,.85),(.32,.82),(.58,.62),(.7,.2),(.72,-.5),(.68,-.56)],(0,0,0),lum('#2f6fff',1.1) if ST_!='verre' else L('#2f6fff'),sub=2);sph(.24,(0,-.52,.12),lum('#dff0ff',5),(1.2,.5,1.6))
    for a in(-62,-31,31,62):box((.1,.1,.42),(1.28*sin(R(a)),0,1.28*cos(R(a))-.1),lum('#7fc0ff',3),.03,(0,R(a),0))
    fin(8,-10,0,.92)
CARTES=dict(k25=borne('25','#1f8a4c'),k50=borne('50','#1f5fc4'),k75=borne('75','#8a2fb0'),k100=borne('100','#d9541e'),k200=borne('200','#c8242f'),accident=accident,panne=panne,crevaison=crevaison,limite=limite,feu=feu,reparation=reparation,essence=essence,roue=roue,finlimite=finlimite,vert=vert,**{'as':volant},citerne=citerne,increvable=increvable,prioritaire=prioritaire)
