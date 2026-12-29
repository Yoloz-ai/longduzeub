# La voiture de Course de fous (course/images/auto-<couleur>.png), avec Blender installe et une carte AMD (HIP), sinon le processeur.
#   STYLE=laque blender -b --factory-startup -P voiture.py -- jeu 512 160 toutes    -> rendus/jeu/<style>/, puis reduire a 256 x 256
#   ... -- trois-quarts 1000 128 ff4d5e     -> une vue de trois quarts ; ajouter --blend a la fin pour garder voiture.blend
import sys,os,math
ICI=os.path.dirname(os.path.abspath(__file__));BASE=os.path.join(ICI,'studio') if os.path.isdir(os.path.join(ICI,'studio')) else ICI;sys.path.insert(0,BASE)
a=sys.argv[sys.argv.index('--')+1:];vue,taille,qual=a[0],int(a[1]),int(a[2]);coul=a[3] if len(a)>3 else 'ff4d5e';ancien='ancien' in a
sys.argv=['petits.py','autos',str(taille),str(qual)]
import bpy,numpy as np
import petits as T
from petits import *
from math import pi,sin,cos

def courbe(pts):   # interpolation douce, sans depassement
    X=np.array([p[0] for p in pts],float);Y=np.array([p[1] for p in pts],float);d=np.diff(Y)/np.diff(X);m=np.zeros(len(X));m[0],m[-1]=d[0],d[-1]
    for i in range(1,len(X)-1):m[i]=0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i])
    def f(x):
        i=int(np.clip(np.searchsorted(X,x)-1,0,len(X)-2));h=X[i+1]-X[i];t=min(1,max(0,(x-X[i])/h))
        return float((2*t**3-3*t*t+1)*Y[i]+(t**3-2*t*t+t)*h*m[i]+(-2*t**3+3*t*t)*Y[i+1]+(t**3-t*t)*h*m[i+1])
    return f
def pw(v,p):return math.copysign(abs(v)**p,v)
def nappe(nom,xs,sec,na,mats,choix):   # une coque : sec(x,angle) -> (x,y,z) ; choix(x,angle) -> numero de matiere
    V=[];F=[];M=[]
    for x in xs:
        for k in range(na):V.append(sec(x,2*pi*k/na))
    n=len(xs)
    for j in range(n-1):
        for k in range(na):
            F.append((j*na+k,(j+1)*na+k,(j+1)*na+(k+1)%na,j*na+(k+1)%na));M.append(choix((xs[j]+xs[j+1])/2,2*pi*(k+.5)/na))
    F.append(tuple(range(na)));F.append(tuple(range((n-1)*na,n*na))[::-1]);M+=[0,0]
    me=bpy.data.meshes.new(nom);me.from_pydata(V,[],F)
    for m in mats:me.materials.append(m)
    for p,i in zip(me.polygons,M):p.material_index=i;p.use_smooth=True
    o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o)
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free()
    O.append(o);return o
G=lambda v,s:math.exp(-(v/s)**2)
ROUES=(.86,-.80)
def voiture_neuve(hexa):
    m=T.vif(hexa);noir=base_mat('#0b0c10',.28,0,.6);verre=base_mat('#070a12',.04,0,1);gomme=base_mat('#101114',.55);OR=ORR()
    AV,AR=1.45,-1.36
    larg=courbe([(-1.36,.60),(-1.1,.665),(-.8,.69),(-.35,.615),(.1,.59),(.5,.615),(.86,.665),(1.15,.64),(1.45,.56)])
    capot=courbe([(-1.36,.50),(-1.0,.53),(-.5,.50),(.4,.50),(.7,.47),(1.1,.40),(1.45,.31)])
    def bout(x):   # planform arrondi au nez et a la poupe
        t=max(0,(x-(AV-.34))/.34);u=max(0,((AR+.16)-x)/.16)
        return (1-min(1,t)**2.6)**(1/2.6)*.62+.38 if t else (1-min(1,u)**3)**(1/3)*.28+.72
    def rainure(x,y):   # joints de capot, de portes et de coffre
        r=0;ay=abs(y)
        if .56<x<1.22:r+=.016*G(ay-(.43-.10*(x-.56)),.0095)
        if ay<.36:r+=.016*G(x-1.22,.0095)
        if ay<.40:r+=.014*G(x+.98,.0095)
        return r
    def sec(x,an):
        s,c=sin(an),cos(an);hw=larg(x)*bout(x);y=hw*pw(c,.5)
        if s>=0:
            aile=.15*G(x-ROUES[0],.31)*G(abs(y)-.50,.15)+.17*G(x-ROUES[1],.34)*G(abs(y)-.52,.16)
            H=capot(x)+aile+.022*G(abs(y)-.15,.05)*min(1,max(0,(x-.64)/.2))*min(1,max(0,(1.35-x)/.3))
            z=.28+(H-.28)*pw(s,.5)-rainure(x,y)*(s>.35)
        else:z=.28-.17*pw(-s,.5)
        # portes : un joint vertical sur les flancs
        if s<.8 and z>.16:y-=math.copysign(.014*(G(x-.42,.009)+G(x+.36,.009)),y)
        if .0<z<.42:y-=math.copysign(.035*G(z-.24,.07)*G(x-.05,.38),y)   # flanc creuse
        return x,y,z
    coque=nappe('coque',list(np.linspace(AR,AV,520)),sec,360,[m],lambda x,a_:0)
    for xr in ROUES:   # passages de roue
        for s in(1,-1):
            bpy.ops.mesh.primitive_cylinder_add(radius=.292,depth=.5,location=(xr,s*.67,.25),rotation=FX,vertices=96);q=bpy.context.object;q.data.materials.append(noir)
            b=coque.modifiers.new('r','BOOLEAN');b.operation='DIFFERENCE';b.object=q;b.solver='EXACT';q.hide_render=True;q.display_type='WIRE'
            y=s*.60;cyl(.245,.2,(xr,y,.25),gomme,FX,.045);cyl(.165,.03,(xr,y+s*.09,.25),noir,FX,.0);tor(.165,.018,(xr,y+s*.105,.25),OR,FX)
            for k in range(5):box((.03,.03,.16),(xr+.08*sin(2*pi*k/5),y+s*.108,.25+.08*cos(2*pi*k/5)),OR,.01,(0,2*pi*k/5,0))
            cyl(.035,.05,(xr,y+s*.11,.25),OR,FX,.012)
    # habitacle : pare-brise, toit, vitres
    h=courbe([(-.86,.0),(-.7,.10),(-.42,.29),(-.18,.36),(.05,.355),(.28,.24),(.58,.0)]);w=courbe([(-.86,.27),(-.6,.41),(-.2,.475),(.15,.475),(.42,.43),(.58,.35)])
    def sec2(x,an):
        s,c=sin(an),cos(an);y=w(x)*pw(c,.62)*(1-.22*max(0,s)**1.5*(h(x)/.36));return x,y,.47+max(.004,h(x))*pw(s,.72) if s>=0 else .40
    def qui(x,an):
        d=math.degrees(an);d=d if d<=90 else 180-d
        if an>pi:return 0
        if .10<x<.555 and d>31:return 1
        if -.72<x<-.27 and d>40:return 1
        if 7<d<26 and -.52<x<.40 and not -.19<x<-.15:return 1
        return 0
    nappe('cabine',list(np.linspace(-.86,.58,360)),sec2,360,[m,verre],qui)
    # filet d'or sous les vitres
    for s in(1,-1):tube([(x,s*(w(x)*1.004),.485) for x in np.linspace(-.6,.45,9)],.0085,OR)
    # lame avant, bas de caisse, diffuseur
    ext(rnd([(1.05,-.60),(1.36,-.50),(1.53,-.2),(1.53,.2),(1.36,.50),(1.05,.60)],.12),.035,(0,0,.115),noir,.01,(0,0,0))
    for s in(1,-1):box((1.12,.07,.05),(.03,s*.60,.125),noir,.015)
    box((.2,1.0,.07),(-1.36,0,.17),noir,.02);[box((.2,.02,.1),(-1.38,y,.17),noir,.004) for y in(-.3,-.1,.1,.3)]
    for s in(1,-1):cyl(.05,.12,(-1.39,s*.2,.27),OR,(0,pi/2,0),.012);cyl(.036,.13,(-1.395,s*.2,.27),noir,(0,pi/2,0),0)
    # prises d'air du capot, bouche avant
    for s in(1,-1):
        for k in range(3):box((.022,.15,.02),(.80+.055*k,s*.235,capot(.80+.055*k)+.012),noir,.006,(0,R(9),R(-s*14)))
    # phares en amande, feux arriere en bandeau
    ph=lum('#fff3d0',1.7)
    for s in(1,-1):
        sph(.135,(1.17,s*.435,.435),noir,(1.25,.52,.36));O[-1].rotation_euler=(0,R(20),R(-s*30))
        for k in range(2):sph(.047,(1.235-.115*k,s*(.40+.066*k),.452+.040*k),ph,(1.15,.85,.6));O[-1].rotation_euler=(0,R(20),R(-s*30))
    sph(.1,(1.40,0,.235),noir,(.75,3.3,.55))
    for z in(.215,.25):box((.02,.5,.008),(1.468,0,z),OR,.003)
    box((.03,.86,.045),(-1.355,0,.40),lum('#ff2a2a',3),.012)
    # retroviseurs
    for s in(1,-1):sph(.062,(.30,s*.565,.575),m,(.8,1.25,.62));tube([(.33,s*.44,.52),(.315,s*.50,.55),(.30,s*.55,.57)],.02,noir)
    # aileron
    prof=[(-.15,.0),(-.11,.028),(.02,.036),(.13,.012),(.15,-.004),(.0,.008),(-.13,-.014)]
    ext(prof,1.26,(-1.21,0,.80),m,.004,FX);O[-1].rotation_euler=(pi/2,0,0)
    for s in(1,-1):box((.33,.025,.12),(-1.21,s*.645,.80),noir,.01);box((.33,.012,.012),(-1.21,s*.66,.862),OR,.003);box((.07,.022,.30),(-1.16,s*.30,.66),noir,.006,(0,R(-10),0))

nom='auto-'+coul
if not ancien:T.LISTES['autos'][nom]=lambda:voiture_neuve(coul)
STYLE=os.environ.get('STYLE','laque');sortie=''
_r=bpy.ops.render.render
def carte(S):
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='HIP';p.get_devices()
    for x in p.devices:x.use='RX' in x.name
    S.cycles.device='GPU' if any(x.use for x in p.devices) else 'CPU';print('CARTE',[x.name for x in p.devices if x.use],flush=True)
class Ops:   # intercepte le rendu de petits.rendre pour regler carte, vue et sortie
    pass
import types
src=open(os.path.join(BASE,'petits.py'),encoding='utf8').read()
i=src.index('def rendre(');j=src.index('\nPHOTOS=',i);code=src[i:j].replace("bpy.ops.render.render(write_still=True)","FINIR(S,q)")
def FINIR(S,q):
    carte(S)
    if vue not in('dessus','jeu'):
        cam=S.camera;cam.data.type='PERSP';cam.data.lens=85;cam.location=(6.0,-7.6,4.6);cam.rotation_euler=(Vector((.02,0,.36))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=112
    S.render.filepath=sortie
    if '--blend' in sys.orig_argv:bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ICI,'voiture.blend'))
    bpy.ops.render.render(write_still=True);print('SORTIE',sortie)
T.FINIR=FINIR;exec(compile(code,'rendre','exec'),T.__dict__)
for coul in (['2fdce0','3d8bff','3ddc6a','a45cff','ff4d5e','ff6fc4','ff8a2a','ffc92e'] if coul=='toutes' else [coul]):
    nom='auto-'+coul;sortie=os.path.join(ICI,'rendus',*(['jeu',STYLE,nom+'.png'] if vue=='jeu' else ['%s-%s-%s-%s-%d.png'%('ancien' if ancien else 'neuf',vue,STYLE,coul,taille)]))
    if not ancien:T.LISTES['autos'][nom]=lambda c=coul:voiture_neuve(c)
    T.DESSUS.setdefault(nom,(0,3.2));T.rendre('autos',nom,taille,qual)
