# Les habitants du village du loup-garou, en pions sans fond : python vie.py 300 300 40 [noms]  -> out/laque/vie/<nom>.png
# Ceux de la nuit deviennent des silhouettes avec source/decor-loup/5-vie.py. Tous regardent vers la gauche.
import styles as T,personnages as P,studio as A
from studio import *
mat=lambda *a,**k:A.mat(*a,**k)
def tourner(f,a):
    def g():
        n=len(O);f();group((0,0,R(a)),(0,0,0),1,O[n:])
    return g
def seau(x,z=.3,y=-.5):lathe([(.001,0),(.17,0),(.23,.34)],(x,y,z),mat('#8a5a30',.5),solid=.03);tor(.215,.018,(x,y,z+.24),A.ST());tube([(x-.22,y,z+.34),(x,y,z+.62),(x+.22,y,z+.34)],.015,A.ST())
def fermier():P.corps('#4f7a4b');P.tete();P.cheveux('#6b3f22');P.bord('#e0b45c',1.8,.74);A.cyl(.385,.09,(0,0,1.87),mat('#a33b32',.6),bev=.02);P.baton('#7a4a2a',.6,1.7,y=-.4);[A.cyl(.02,.36,(.6+d,-.4,1.8),A.ST(),bev=0) for d in(-.12,0,.12)];A.box((.3,.04,.04),(.6,-.4,1.64),A.ST(),.01)
def boulangere():
    P.corps('#c2557a');w=mat('#f4efe4',.6);P.tete();P.cheveux('#7d4420',1);sph(.36,(0,.04,1.98),w,(1.1,1.05,.62));tor(.38,.05,(0,.0,1.83),w);ext(rnd([(-.26,.35),(.26,.35),(.36,-.45),(-.36,-.45)],.08),.05,(0,-.5,.62),w,.02,(R(76),0,0))
    lathe([(.001,0),(.28,0),(.36,.2)],(.05,-.72,.5),mat('#a5713a',.7),solid=.03);[tube([(-.12+.12*i,-.78,.62),(-.05+.14*i,-.74,1.0)],.055,mat('#d99a4a',.5)) for i in range(3)]
def forgeron():P.corps('#4a4e5c');P.tete();P.cheveux('#2a1a14');sph(.3,(0,-.14,1.36),mat('#2a1a14',.8),(1.05,.9,.75));P.maillet(.6,-.5,.55)
def porteuse():P.corps('#2f6db5');P.tete();P.capuche('#c9b27a');tube([(-.85,-.1,1.22),(0,-.2,1.3),(.85,-.1,1.22)],.04,mat('#7a4a2a',.5));[(seau(s*.82,.35,-.1),tube([(s*.82,-.1,.95),(s*.82,-.1,1.22)],.012,A.ST())) for s in(1,-1)]
def enfant():P.petit('#d9822b',0,0,.8,'#4a2e1c',0);sph(.3,(0,.02,1.5),mat('#a33b32',.5),(1.1,1.1,.6))
def poule():
    w=mat('#f4efe4',.6);r=mat('#d1304a',.4);lathe([(.001,0),(.3,0),(.33,.06),(.28,.1),(.13,.24),(.09,.45),(.001,.5)],(0,0,0),mat('#d9a55a',.3,1),sub=2);sph(.42,(.05,0,.62),w,(1.15,.85,.85));sph(.24,(-.34,0,1.08),w,(.9,.85,1.15));tube([(-.2,0,.7),(-.32,0,1.0)],.17,w)
    [sph(.085,(-.44+.11*i,0,1.38+.03*(i==1)),r) for i in range(3)];A.cyl(.075,.2,(-.62,0,1.08),mat('#e0a22c',.4),(0,-pi/2,0),0,r2=0);sph(.06,(-.52,0,.92),r,(.7,.6,1.3));sph(.035,(-.44,-.18,1.13),A.BK());[tube([(.4,y,.75),(.62,y*1.5,1.02),(.7,y*2,1.2)],.09,w) for y in(-.08,0,.08)]
def mouton():
    w=mat('#f4efe4',.8);n=mat('#2a2430',.5);lathe([(.001,0),(.42,0),(.45,.07),(.38,.13),(.2,.3),(.14,.55),(.001,.6)],(0,0,0),mat('#d9a55a',.3,1),sub=2)
    for i in range(46):
        z=1-2*(i+.5)/46;a=i*2.399;q=(1-z*z)**.5;sph(.19,(.1+.52*q*cos(a),.36*q*sin(a),.78+.36*z),w)
    sph(.24,(-.6,0,1.0),n,(1.15,.85,1.1));sph(.2,(-.5,0,1.24),w);[sph(.1,(-.48,s*.24,1.08),n,(.8,1.4,.5)) for s in(1,-1)];sph(.035,(-.76,-.15,1.06),A.IV())
# ---- La nuit : profils nets, lus en ombre
def museau(c,a=0,ouvert=False):
    n=len(O);m=mat(c,.5);sph(.4,(0,0,0),m,(1.05,.85,.95));lathe([(.001,0),(.26,.02),(.2,.3),(.13,.55),(.001,.62)],(0,0,0),m,sub=2);group((0,-pi/2-R(6),0),(-.18,0,.02),1,O[-1:])
    if ouvert:lathe([(.001,0),(.14,.02),(.09,.3),(.001,.42)],(0,0,0),m,sub=2);group((0,-pi/2+R(44),0),(-.14,0,-.12),1,O[-1:])
    for y in(-.16,.16):lathe([(.17,-.05),(.14,.15),(.06,.36),(.001,.46)],(0,0,0),m,sub=2);group((0,R(14),0),(.1,y,.28),1,O[-1:])
    for d,z in((.36,-.05),(.4,.14),(.34,-.24)):lathe([(.15,-.1),(.1,.12),(.001,.34)],(0,0,0),m,sub=2);group((0,R(112),0),(d-.1,0,z),1,O[-1:])
    sph(.05,(-.26,-.27,.12),mat('#ffd23a',.2,0,0,4),(1.2,.7,.8));return group((0,R(a),0),(0,0,1.58),1,O[n:])
def queue(c):
    o=tube([(.25,.1,.12),(.62,.1,.2),(.86,.1,.55),(.8,.1,.9)],1,mat(c,.5))
    for p,r in zip(o.data.splines[0].bezier_points,(.05,.14,.17,.02)):p.radius=r
def loup():T.corps('#3a4468');queue('#3a4468');museau('#3a4468')
def hurle():T.corps('#3a4468');queue('#3a4468');museau('#3a4468',48,True)
def veilleur():T.corps('#3a3550');T.tete();P.capuche('#3a3550');P.baton('#3a2a20',-.62,2.1,y=-.3);tube([(-.62,-.3,2.05),(-.9,-.3,2.1),(-.92,-.3,1.9)],.03,mat('#3a2a20',.5));A.cyl(.15,.3,(-.92,-.3,1.68),mat('#ffc04a',.2,0,0,6),bev=.03);A.cyl(.18,.05,(-.92,-.3,1.86),A.BK(),bev=.01);A.cyl(.18,.05,(-.92,-.3,1.52),A.BK(),bev=.01)
def chat():
    m=mat('#2a2a3a',.5);lathe([(.001,0),(.4,0),(.42,.08),(.3,.16),(.3,.5),(.2,.85),(.001,.95)],(0,0,0),m,sub=2);sph(.3,(-.06,0,1.08),m,(1.05,1,.9));[lathe([(.12,-.03),(.07,.14),(.001,.26)],(-.06+s*.17,0,1.28),m,sub=2) for s in(1,-1)];tube([(.3,0,.12),(.7,0,.2),(.8,0,.65),(.66,0,.95)],.06,m);[sph(.05,(-.06+s*.12,-.27,1.12),mat('#9dff6a',.2,0,0,4),(.8,.6,1.1)) for s in(1,-1)]
def hibou():
    m=mat('#2a2a3a',.5);lathe([(.001,0),(.28,0),(.36,.2),(.38,.55),(.3,.85),(.001,.95)],(0,0,0),m,sub=2);sph(.32,(0,0,.95),m,(1.1,.95,.85));[lathe([(.1,-.03),(.05,.12),(.001,.22)],(s*.2,0,1.13),m,sub=2) for s in(1,-1)];[sph(.09,(s*.13,-.27,.98),mat('#ffd23a',.2,0,0,4),(1,.5,1)) for s in(1,-1)]
# Ceux qui sortent quand on les appelle (source/decor-loup/7-appels.py). La sorcière tient ses fioles à part : elles sont dessinées par-dessus et bougent seules.
def sorciere():P.corps('#4a3a78');P.col('#5f8f3a');P.tete('#a9c778',bouche='#3c4a1c');P.cheveux('#c2561f',1);P.bord('#3b2f68',1.8,.78,.37,pointe=.84);A.cyl(.39,.1,(0,0,1.88),mat('#c2561f',.5),bev=.02)
# La voyante, sans sa boule : elle lévite à part.
def voyante():P.corps('#7a3aa6');P.col('#d9a55a');P.tete('#c98a62',bouche='#5c1f2a');P.cheveux('#a03a8c',1);tor(.43,.045,(0,.02,1.76),mat('#d9a55a',.3,1),(R(-12),0,0));sph(.075,(0,-.42,1.86),mat('#7ff0ff',.1,0,0,2))
# Le chasseur en trois morceaux, même cadrage : le corps, le chapeau qui s'envole, le fusil couché vers la gauche.
def chasseur():
    v=mat('#c9182f');morsure(joue,30,8,11,.022);tube([joue(-6,30),joue(-8,18),joue(-6,6)],.024,v)
    def flanc(a,z):
        for (z0,r0),(z1,r1) in zip(((0,.6),(.14,.57),(.35,.46),(.6,.37),(.9,.3)),((.14,.57),(.35,.46),(.6,.37),(.9,.3),(1.3,.25))):
            if z<=z1:break
        r=r0+(r1-r0)*(z-z0)/(z1-z0)+.012;return(r*sin(R(a)),-r*cos(R(a)),z)
    for i in range(3):tube([flanc(-28+22*i,1.02-.03*i),flanc(-8+20*i,.86-.03*i),flanc(6+18*i,.68-.03*i)],.03,v)
    for a,z,l in((8,.68,.3),(24,.65,.42),(42,.62,.26)):tube([flanc(a,z),flanc(a,z-l/2),flanc(a,z-l)],.02,v);sph(.03,flanc(a,z-l),v)
    P.corps('#7a4e2c');P.col('#c23b32');P.tete('#e0a67c');P.cheveux('#7d4420');sph(.36,(0,-.09,1.36),mat('#7d4420',.8),(1,.95,.8))
def chapeau():P.bord('#4d7040',1.82,.62);A.cyl(.375,.07,(0,0,1.9),mat('#2f4a28',.5),bev=.02);tube([(.3,-.1,1.95),(.45,-.05,2.25),(.62,.05,2.42)],.05,mat('#d8453a',.6))
def fusil():
    w=mat('#8a4a22',.5);s=mat('#8f97a8',.4);ext(rnd([(-.04,.07),(.2,.07),(.34,.03),(.86,-.1),(.88,-.36),(.78,-.38),(.36,-.13),(.2,-.09),(-.04,-.08)],.03),.13,(0,0,1.2),w,.03);A.box((.26,.15,.17),(.06,0,1.2),mat('#6c7386',.4),.03);A.cyl(.055,1.2,(-.62,0,1.235),s,(0,pi/2,0),.008);A.cyl(.04,1.16,(-.6,0,1.16),mat('#6c7386',.4),(0,pi/2,0),.008);A.box((.5,.16,.1),(-.33,0,1.14),w,.03);tor(.07,.014,(.17,0,1.06),mat('#c79a5c',.4),(pi/2,0,0))
# Le même, affalé contre le puits, en vraie 3D : couché en arrière de PENTE degrés, on voit le dessous du pion ; sa tête, relevée, nous regarde. Tout est à part, dans le même cadre.
PENTE=50;NUQUE=(0,1.22*sin(R(PENTE))-.06,1.22*cos(R(PENTE))+.46)
# Le sang : une morsure est faite de deux arcs de trous, avec des coulures. s(a,b) donne un point de la surface.
def morsure(s,a,b,r,g):
    c=mat("#8e0f22");v=mat("#c9182f")
    for k in range(5):q=R(20+35*k);sph(g*(1.25 if k in(1,3) else .95),s(a+r*cos(q),b+r*.8*sin(q)),c);sph(g*(1.2 if k in(1,3) else .9),s(a+r*cos(q),b-r*.8*sin(q)),c)
    [(tube([s(a+x,b-r*.7),s(a+x*1.1,b-r*(.9+l*.5)),s(a+x*1.05,b-r*(.9+l))],g*.75,v),sph(g*1.05,s(a+x*1.05,b-r*(.9+l)),v)) for x,l in((-r*.55,.9),(r*.1,1.5),(r*.6,.6))]
def joue(a,b):a,b=R(a),R(b);return(.425*sin(a)*cos(b),-.425*cos(a)*cos(b),1.66+.425*sin(b))
def facecorps():
    n=len(O);v=mat("#c9182f");[(tube([(x,-.6,.1),(x,-.55,-.05),(x*1.02,-.55+l*.6,-.05),(x*1.02,-.55+l,-.05)],g,v),sph(g*1.35,(x*1.02,-.55+l,-.045),v)) for x,l,g in((-.3,.42,.03),(-.2,.24,.024),(-.38,.2,.022),(.16,.3,.024))];P.corps('#7a4e2c');P.col('#c23b32');[sph(.05,(0,-.47+.1*i,.62+.24*i),mat('#e0b45c'),(1,.6,1)) for i in range(3)]
    A.cyl(.5,.03,(0,0,-.012),mat('#3d6b45'),bev=.01);tor(.5,.028,(0,0,-.015),mat('#e0b45c'));A.cyl(.12,.03,(0,0,-.03),mat('#e0b45c'),bev=.01);group((R(-PENTE),0,0),(0,0,.46),1,O[n:])
# t : où il regarde ; m : de 0 (vivant) à 1 (la tête est tombée sur l'épaule)
def nuque(f,t=0,m=0):
    def g():
        n=len(O);f();group((0,0,0),(0,0,-1.2),1,O[n:]);group((R(-8+34*m),R(50*m),R(t*.55+16*m)),NUQUE,1,O[n:])
    return g
def tete(mort=0):
    morsure(joue,37,6,11,.02);[tube([joue(-46+9*i,12),joue(-40+9*i,3),joue(-36+9*i,-7)],.016,mat('#c9182f')) for i in range(3)];tube([joue(-14,30),joue(-15,20),joue(-13,10)],.022,mat('#c9182f'));P.tete('#e0a67c');h=mat('#7d4420',.8);sph(.43,(0,.1,1.74),h,(1.02,.9,1.02));sph(.34,(0,-.13,1.4),h,(1.02,.86,.8));[sph(.13,(s*.13,-.4,1.52),h,(1.35,.6,.6)) for s in(1,-1)];sph(.075,(0,-.45,1.62),mat('#c9855f'))
    [tube([(s*.23,-.4,1.68),(s*.155,-.45,1.65),(s*.08,-.45,1.68)],.02,A.BK()) if mort else sph(.052,(s*.155,-.42,1.7),A.BK(),(1,.5,1.15)) for s in(1,-1)]
# Son fusil tendu vers nous : t degrés vers la droite, b degrés vers le bas. Les bras partent des épaules et suivent.
def tendu(t,b=0):
    def g():
        n=len(O);e=(0,.4,1.3);fusil();group((0,0,0),(-.88,0,-1.2),1,O[n:]);t2,b2=R(t),R(b);group((0,-b2,0),(0,0,0),1,O[n:]);group((0,0,pi/2+t2),e,.8,O[n:]);p=mat('#e0a67c');m=mat('#7a4e2c')
        for s,x in((-1,1.04),(1,.46)):
            q=(e[0]+x*cos(b2)*sin(t2),e[1]-x*cos(b2)*cos(t2),e[2]-.1-x*sin(b2));a=(s*.27,.68,1.2);c=((a[0]+q[0])/2+s*.13,(a[1]+q[1])/2,(a[2]+q[2])/2-.12);tube([a,c,q],.1,m);sph(.125,q,p);[sph(r,(c[0]+s*.02+i,c[1]-.09,c[2]+j),mat("#c9182f"),(1,.5,1)) for i,j,r in((0,.02,.05),(.05,.06,.028),(-.05,-.03,.032),(.02,-.07,.024))]
    return g
T.JEUX['vie']={k:(f,None) for k,f in dict(fermier=tourner(fermier,-38),boulangere=tourner(boulangere,-38),forgeron=tourner(forgeron,-38),porteuse=tourner(porteuse,-24),enfant=tourner(enfant,-38),poule=poule,mouton=mouton,loup=loup,hurle=hurle,veilleur=veilleur,chat=chat,hibou=hibou,sorciere=tourner(sorciere,-24),voyante=tourner(voyante,-24),chasseur=tourner(chasseur,-24),chapeau=tourner(chapeau,-24),fusil=fusil,facecorps=facecorps,**{'fusil%d'%i:tendu(-60+5*i) for i in range(25)},**{'fusil%d'%(25+i):tendu(-20-6*i,6+7*i) for i in range(5)},**{'tete%d'%i:nuque(tete,-60+5*i) for i in range(25)},**{'tete%d'%(25+i):nuque(lambda i=i:tete(i>1),0,(i+1)/5) for i in range(5)},**{'coiffe%d'%i:nuque(chapeau,-60+5*i) for i in range(25)},**{'dos-'+n:tourner(g,-152) for n,g in dict(fermier=fermier,boulangere=boulangere,forgeron=forgeron,porteuse=porteuse,enfant=enfant).items()}).items()}

# ---- Rendu en aplats, comme le village dessiné : deux tons francs par matière, ni reflet ni dorure. La lumière vient du ciel, derrière.
ZOOM=1     # moins de 1 : la caméra voit plus large (rodeurs.py, pour ceux qui se penchent beaucoup)
SIMPLE=0   # 1 : encore plus dessiné, une seule ombre douce, rien ne fait d'ombre sur le reste (le garde, Cupidon, la meute)
def plat(h,rough=.4,metal=0,coat=0,emit=0,trans=0):
    if emit>1.5:h2,k=h,1.
    else:h2,k=h,0
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission')
    if metal:h2='#c79a5c'
    c=lin(h2)
    if k:e.inputs[0].default_value=c;t.links.new(e.outputs[0],o.inputs[0]);return m
    e.inputs[0].default_value=(c[0]*.72,c[1]*.68,c[2]*.80,1) if SIMPLE else (c[0]*.50,c[1]*.47,c[2]*.66,1)   # le ton d'ombre tire vers le violet, comme sur les murs
    d=t.nodes.new('ShaderNodeBsdfToon');d.component='DIFFUSE';d.inputs['Color'].default_value=c;d.inputs['Size'].default_value=.78;d.inputs['Smooth'].default_value=.06
    a=t.nodes.new('ShaderNodeAddShader');t.links.new(e.outputs[0],a.inputs[0]);t.links.new(d.outputs[0],a.inputs[1]);t.links.new(a.outputs[0],o.inputs[0]);return m
A.mat=P.mat=T.mat=plat;T.peau=lambda:plat('#dda468')
for n,c in dict(BR='#c79a5c',ST='#8f93a6',BK='#2a2333',IV='#efe6d6').items():
    if hasattr(A,n):setattr(A,n,lambda c=c:plat(c));setattr(P,n,getattr(A,n))
def rendre(nom,w,h,sp):
    O.clear();bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=sp;S.cycles.use_denoising=False;S.cycles.max_bounces=0
    S.render.resolution_x=w;S.render.resolution_y=h;S.view_settings.view_transform='Standard';S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
    T.JEUX['vie'][nom][0]()
    def soleil(v,e,c):
        q=bpy.data.lights.new('s','SUN');q.use_shadow=not SIMPLE;q.energy=e;q.angle=.02;q.color=lin(c)[:3];x=bpy.data.objects.new('s',q);S.collection.objects.link(x);x.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler()
    if SIMPLE:soleil((-.8,-.75,.75),.95,'#fff0d6')
    else:soleil((-.75,-.35,1.0),1.7,'#fff0d6');soleil((.5,1.0,1.15),1.5,'#ffd9a8')
    c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q;c.lens=36*9.5/2.66*ZOOM;q.location=(0,-9.4,3.1);q.rotation_euler=(Vector((0,0,1.2))-q.location).to_track_quat('-Z','Y').to_euler()
    S.render.filepath=A.W+'out/plat/%s.png'%nom;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    import sys;w,h,sp=map(int,sys.argv[1:4])
    for s in sys.argv[4:] or T.JEUX['vie']:
        try:rendre(s,w,h,sp)
        except Exception:
            import traceback;print('RATE',s);traceback.print_exc()
