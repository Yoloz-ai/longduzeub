# Un circuit de Course de fous entier, en 3D, vu pile du dessus comme les voitures.
#   blender -b --factory-startup -P circuit.py -- prairie LARGEUR QUALITE [blend]      -> rendus/circuit/prairie.png
#   1 unite = 18 points du jeu : la voiture (57,6 points) garde sa taille de 3,2 unites.
import sys,os,json,math,random
import bpy,numpy as np
from mathutils import Vector
from math import pi,sin,cos,radians as R
ICI=os.path.dirname(os.path.abspath(__file__));a=sys.argv[sys.argv.index('--')+1:];nom,LARG,QUAL=a[0],int(a[1]),int(a[2])
J=json.load(open(os.path.join(ICI,nom+'.json')));E=18.;rng=np.random.default_rng(7);random.seed(7)
def U(x,y):return np.array([(x-800)/E,(450-y)/E])
P=np.array([U(q['x'],q['y']) for q in J['p']]);N=len(P);D=J['demi']/E
T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1)[:,None];NO=np.stack([-T[:,1],T[:,0]],1)   # normale a gauche
S0=np.concatenate([[0],np.cumsum(np.linalg.norm(np.roll(P,-1,0)-P,axis=1))]);LON=S0[-1]
RACC=[np.array([U(q['x'],q['y']) for q in x['p']]) for x in J.get('racc',[])];DR=J['racc'][0]['demi']/E if RACC else 0
def proche(Q,L):
    Q=np.atleast_2d(Q);o=np.empty(len(Q))
    for i in range(0,len(Q),20000):o[i:i+20000]=np.sqrt(((Q[i:i+20000,None]-L[None])**2).sum(2)).min(1)
    return o
def dist(Q):   # distance a la ligne du milieu ; un raccourci compte comme une piste plus etroite
    o=proche(Q,P)
    for L in RACC:o=np.minimum(o,proche(Q,L)+D-DR)
    return o
THEMES=dict(prairie=dict(),   # goudron, vibreurs, bas-cote, peinture, soleil (force, couleur), ciel (force, couleur), exposition
    desert=dict(goud='#54463e',b1='#e9e2d2',b2='#c4520c',bas='#a87a45',soleil=(4.6,'#ffe2b4'),ciel=(.7,'#c9d8ee'),expo=-.12),
    banquise=dict(goud='#4d6580',b1='#eef2f6',b2='#0f3fae',bas='#a9bccd',soleil=(3.2,'#fff1dd'),ciel=(.7,'#b9d2f7'),expo=-.15),
    ville=dict(goud='#2c2e38',b1='#e01c86',b2='#12a8c8',bas='#34363f',ligne='#f2cf4a',soleil=(1.5,'#a9bcff'),ciel=(.75,'#7484d8'),expo=.5),
    foret=dict(goud='#46413c',b1='#e8dfc8',b2='#1b6a33',bas='#5a4630',ligne='#efe4c8',soleil=(4.3,'#ffe6bd'),ciel=(.72,'#bcd2f2'),expo=.05),
    plage=dict(goud='#45525c',b1='#eceae4',b2='#0b7f9c',bas='#c9a266',soleil=(4.6,'#ffedcf'),ciel=(.75,'#bcd8f5'),expo=-.12),
    canyon=dict(goud='#4c3d3f',b1='#eadfc6',b2='#4b1f66',bas='#8a4a2c',ligne='#efe2c8',soleil=(4.6,'#ffdfb4'),ciel=(.65,'#c4d2ee'),expo=.02))
TH=dict(dict(goud='#3b3d43',b1='#e9e6df',b2='#b00712',bas='#7d6a45',ligne='#e8e6df',soleil=(4.6,'#ffeccd'),ciel=(.75,'#bcd2f2'),expo=.08),**THEMES[nom]);PRAI=nom=='prairie'

bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;COL=S.collection
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(h,r=.5,met=0,coat=0,emit=0,bruit=0,ech=2,relief=0):   # bruit : variation de couleur, relief : grain
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=b.inputs
    i['Base Color'].default_value=lin(h);i['Roughness'].default_value=r;i['Metallic'].default_value=met;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.04
    if emit:i['Emission Color'].default_value=lin(h);i['Emission Strength'].default_value=emit
    if bruit or relief:
        g=t.nodes.new('ShaderNodeNewGeometry');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=ech;n.inputs['Detail'].default_value=8;t.links.new(g.outputs['Position'],n.inputs['Vector'])
        if bruit:
            r_=t.nodes.new('ShaderNodeValToRGB');e=r_.color_ramp.elements;c=lin(h);e[0].position=.3;e[1].position=.7;e[0].color=tuple(x*(1-bruit) for x in c[:3])+(1,);e[1].color=tuple(min(1,x*(1+bruit)) for x in c[:3])+(1,);t.links.new(n.outputs[0],r_.inputs[0]);t.links.new(r_.outputs[0],i['Base Color'])
        if relief:u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=relief;u.inputs['Distance'].default_value=.05;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],i['Normal'])
    return m
def mesh(n,V,F,m,lisse=False):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]);
    for x in(m if isinstance(m,list) else [m]):me.materials.append(x)
    if lisse:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return me
def pose(me,l=(0,0,0),r=(0,0,0),s=(1,1,1)):
    o=bpy.data.objects.new(me.name,me);o.location=l;o.rotation_euler=r;o.scale=s if hasattr(s,'__len__') else (s,)*3;COL.objects.link(o);return o
def quads(n,V4,m):   # V4 : (k,4,3), rapide
    k=len(V4);me=bpy.data.meshes.new(n);me.vertices.add(4*k);me.vertices.foreach_set('co',V4.reshape(-1).astype('f'));me.loops.add(4*k);me.loops.foreach_set('vertex_index',np.arange(4*k));me.polygons.add(k);me.polygons.foreach_set('loop_start',np.arange(0,4*k,4))
    me.update(calc_edges=True);me.materials.append(m);return me
_c={}
def boite(l,s,m,rz=0,bev=.05,r=None):
    if ('b',bev) not in _c:
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;_c['b',bev]=o.data;bpy.data.objects.remove(o)
    o=pose(_c['b',bev].copy(),l,r or (0,0,rz),s);o.data.materials.clear();o.data.materials.append(m)
    if bev:
        o.data.transform(__import__('mathutils').Matrix.Diagonal((*s,1)));o.scale=(1,1,1);b=o.modifiers.new('b','BEVEL');b.width=min(bev,min(s)*.45);b.segments=3
    return o
def prim(f,m,**k):
    getattr(bpy.ops.mesh,'primitive_'+f+'_add')(**k);o=bpy.context.object;me=o.data;bpy.data.objects.remove(o);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return me
def ruban(o1,o2,z,m,s1=0,s2=None,z2=None,nom='r'):   # bande le long de la piste, entre deux ecarts, sur une longueur donnee
    s2=LON if s2 is None else s2;k=max(2,int((s2-s1)/.3)+1);V=[];F=[]
    for q,s in enumerate(np.linspace(s1,s2,k)):
        p,n,_=sur(s);A=p+n*serre(s,o1);B=p+n*serre(s,o2);V+=[(*A,z),(*B,z if z2 is None else z2)]
        if q:F.append((2*q-2,2*q,2*q+1,2*q-1) if o1>o2 else (2*q-2,2*q-1,2*q+1,2*q))
    return pose(mesh(nom,V,F,m))
def sur(s):
    s%=LON;i=min(N-1,np.searchsorted(S0,s,side='right')-1);t=(s-S0[i])/(S0[i+1]-S0[i]);j=(i+1)%N;n=NO[i]*(1-t)+NO[j]*t;n/=np.linalg.norm(n);return P[i]*(1-t)+P[j]*t,n,math.atan2(-n[0],n[1])

_dT=np.arctan2(*(lambda a,b:(a[:,0]*b[:,1]-a[:,1]*b[:,0],(a*b).sum(1)))(np.roll(T,1,0),np.roll(T,-1,0)));KA=_dT/np.maximum(1e-6,np.linalg.norm(np.roll(P,-1,0)-np.roll(P,1,0),axis=1))
def serre(s,o):   # a l'interieur d'un virage tres serre, le bord ne depasse pas le centre du virage
    if PRAI:return o
    k=KA[min(N-1,np.searchsorted(S0,s%LON,side='right')-1)];return math.copysign(min(abs(o),.96/abs(k)),o) if k*o>1e-6 else o
# ---------- matieres
HERBE='#4f8f2c';brun=mat('#6d4a2c',.8,bruit=.3);blanc=mat('#e9e6df',.45,coat=.3);rouge=mat('#b00712',.35,coat=.6);noir=mat('#121317',.5);acier=mat('#a9aeb8',.3,1);orr=mat('#d9a044',.22,1);bois=mat('#8a5c36',.65,bruit=.25,ech=5)
# ---------- sol et herbe
def herbe(h1,h2,h3):
    m=bpy.data.materials.new('h');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.75;b.inputs['Specular IOR Level'].default_value=.2
    g=t.nodes.new('ShaderNodeNewGeometry');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.11;n.inputs['Detail'].default_value=6;n.inputs['Roughness'].default_value=.62;t.links.new(g.outputs['Position'],n.inputs['Vector'])
    r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.33;e[0].color=lin(h1);e[1].position=.68;e[1].color=lin(h3);x=e.new(.5);x.color=lin(h2);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);return m
DECORS=open(os.path.join(ICI,'decors.py'),encoding='utf8').read();COUPE=DECORS.index('# ---------- placement automatique')
if not PRAI:exec(compile(DECORS[:COUPE],'decors.py','exec'))
VERT=PRAI or nom=='foret'
sol=SOL[nom]() if not PRAI else herbe('#467f29','#5b9a33','#86b544');brin=herbe('#549433','#6fb03f','#a0cb58') if PRAI else herbe('#2f5a24','#4a7a2c','#7f8f3c')
pose(mesh('sol',[(-60,-40,0),(60,-40,0),(60,40,0),(-60,40,0)],[(0,1,2,3)],sol))
n=420000 if VERT else 3500 if nom in('desert','canyon') else 40;Q=np.stack([rng.uniform(-45.5,45.5,n),rng.uniform(-26,26,n)],1);d=dist(Q);bord=D+.62
Q=Q[d>bord+rng.uniform(0,.35,n)];n=len(Q);an=rng.uniform(0,2*pi,n);l=rng.uniform(.03,.05,n);h=rng.uniform(.12,.3,n);pe=rng.uniform(.05,.22,n);pa=rng.uniform(0,2*pi,n)
c,s=np.cos(an)*l,np.sin(an)*l;top=np.stack([Q[:,0]+np.cos(pa)*pe,Q[:,1]+np.sin(pa)*pe,h],1);z=np.zeros(n)
pose(quads('brins',np.stack([np.stack([Q[:,0]-c,Q[:,1]-s,z],1),np.stack([Q[:,0]+c,Q[:,1]+s,z],1),top+np.stack([c,s,z],1)*.3,top-np.stack([c,s,z],1)*.3],1),brin))
# ---------- la piste
goud=mat(TH['goud'],.82,bruit=.16,ech=1.1,relief=.5);b=goud.node_tree.nodes['Principled BSDF']
BAS=mat(TH['bas'],.95,bruit=.3,ech=2.5,relief=.6)
if PRAI:ruban(D+.95,-D-.95,.012,BAS);ruban(D+.1,-D-.1,.03,goud,0,LON-.001,None)
else:croise(D+.95,.006,.012,BAS);chaussee()
gomme=mat('#1d1e22',.6);gomme.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.12 if nom=='banquise' else .22
def lisse(k,w):   # la trajectoire : elle coupe les virages
    c=np.array([np.cross(T[(i-6)%N],T[(i+6)%N]) for i in range(N)]);f=np.exp(-(np.arange(-40,41)/24.)**2);f/=f.sum();c=np.convolve(np.concatenate([c[-40:],c,c[:40]]),f,'valid');return np.clip(c*6.5,-1,1)*k
tr=lisse(D*.5,0)
if not PRAI:sentiers()
for off,w in((.42,.17),(-.42,.17),(.42,.3),(-.42,.3),(0,1.0)):
    V=[];F=[]
    for i in range(N+1):
        i_=i%N
        for o_ in(off+w,off-w):V.append((*(P[i_]+NO[i_]*serre(S0[i_]+1e-4,tr[i_]+o_)),.034+.001*w))
        if i:F.append((2*i-2,2*i-1,2*i+1,2*i))
    pose(mesh('gomme',V,F,gomme))
peint=mat(TH['ligne'],.6,bruit=.08,ech=6)
if PRAI:
    for s in(1,-1):ruban(s*(D-.16),s*(D-.30),.04,peint)
else:
    for s in(1,-1):
        for q in np.arange(0,LON,.2):
            if ouvert(q+.1,s*(D-.23),D-.26):ruban(s*(D-.16),s*(D-.30),.04,peint,q,q+.2)
tire=peint.copy();tire.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.6;k=round(LON/2.9)
for i in range(k):ruban(.1,-.1,.041,tire,i*LON/k,i*LON/k+1.2)
# vibreurs rouges et blancs, bombes
BO=[blanc,rouge] if PRAI else [mat(TH['b1'],.4,coat=.3,emit=.7 if nom=='ville' else 0),mat(TH['b2'],.35,coat=.6,emit=.7 if nom=='ville' else 0)];k=2*round(LON/2.3);pas=LON/k
for i in range(k):
    for s in(1,-1):
        m=BO[i%2]
        if not PRAI:
            for u in range(6):
                a_,b_=(i+u/6)*pas,(i+(u+1)/6)*pas
                if ouvert((a_+b_)/2,s*(D+.27),D+.22):ruban(s*(D+.0),s*(D+.27),.045,m,a_,b_,.13);ruban(s*(D+.27),s*(D+.55),.13,m,a_,b_,.03)
            continue
        ruban(s*(D+.0),s*(D+.27),.045,m,i*pas,(i+1)*pas,.13);ruban(s*(D+.27),s*(D+.55),.13,m,i*pas,(i+1)*pas,.03)
# depart en damier et cases de grille
p0,n0,a0=sur(0);dam=D*2/10
for i in range(4):
    for j in range(10):
        q=p0+np.array([cos(a0),sin(a0)])*(-1.05+i*.62)+n0*(-D+dam*(j+.5));boite((*q,.04),(.62,dam,.012),(blanc if nom=='ville' else peint) if (i+j)%2 else noir,a0,0)
for i in range(8):
    s=-(9+(i//2)*9+(i%2)*4)*8/E;p,nn,an=sur(s+1.75);c=p+nn*(1 if i%2==0 else -1)*(-D*.42)
    boite((*c,.04),(.12,1.7,.01),peint,an,0)
    for q in(-.8,.8):boite((*(c+nn*q-np.array([cos(an),sin(an)])*.35),.04),(.7,.1,.01),peint,an,0)
# fleches
for k in range(1,7):
    p,nn,an=sur(LON*(k+.1)/7)
    for i in range(2):
        t=np.array([cos(an),sin(an)]);f=lambda x,y:(*(p+t*(x-i*1.3)/1+nn*y),.043)
        pose(mesh('fl',[f(1,0),f(-.2,1.05),f(-.75,1.05),f(.45,0),f(-.75,-1.05),f(-.2,-1.05)],[(0,1,2,3),(0,3,4,5)],tire))
# ---------- arbres : des milliers de feuilles
def feuilles(centres,rayons,nb,t,m,plat=.8):
    c=np.array(centres,float);r=np.array(rayons,float);i=rng.choice(len(c),nb,p=r**2/(r**2).sum());v=rng.normal(size=(nb,3));v/=np.linalg.norm(v,axis=1)[:,None];v[:,2]=np.abs(v[:,2])*1.0-.15
    p=c[i]+v*r[i][:,None]*rng.uniform(.82,1.06,nb)[:,None]*np.array([1,1,plat]);nn=v+rng.normal(size=(nb,3))*.45;nn/=np.linalg.norm(nn,axis=1)[:,None]
    u=np.cross(nn,rng.normal(size=(nb,3)));u/=np.linalg.norm(u,axis=1)[:,None];w=np.cross(nn,u);s=t*rng.uniform(.7,1.3,nb)[:,None];return quads('feuilles',np.stack([p-u*s,p+w*s*.55,p+u*s,p-w*s*.55],1),m)
def feuille(h):
    m=mat(h,.5,bruit=.35,ech=1.6);i=m.node_tree.nodes['Principled BSDF'].inputs;i['Subsurface Weight'].default_value=0;i['Specular IOR Level'].default_value=.35;return m
FE=[feuille(h) for h in('#4c932c','#62a834','#3d8433','#8ab53a')];coeur=mat('#1f4217',.9);ARB=[]
for v in range(5):
    c=[(0,0,2.2)]+[(1.05*cos(x+v),1.05*sin(x+v),1.55+.35*rng.random()) for x in np.linspace(0,2*pi,6+v%2,endpoint=False)];r=[1.05]+[.78+.2*rng.random() for _ in c[1:]]
    ARB.append((feuilles(c,r,5200,.105,FE[v%4]),[(q,x*.86) for q,x in zip(c,r)]))
bou=prim('ico_sphere',coeur,subdivisions=3,radius=1)
def arbre(x,y,k=1,v=None):
    v=random.randrange(5) if v is None else v;f,c=ARB[v];r=random.random()*6.28;pose(f,(x,y,0),(0,0,r),k)
    for q,s in c:pose(bou,((q[0]*cos(r)-q[1]*sin(r))*k+x,(q[0]*sin(r)+q[1]*cos(r))*k+y,q[2]*k),(0,0,0),(s*k,s*k,s*k*.8))
def sapinm(m):
    V=[]
    for e in range(9):
        z0=.5+e*.42;r0=1.55*(1-e/9.6);nb=int(15-e*.9)
        for b in range(nb):
            a=2*pi*(b+e*.5)/nb+rng.normal()*.06;L=r0*rng.uniform(.88,1.08);d=np.array([cos(a),sin(a),-.34]);w=np.array([-sin(a),cos(a),0])
            for t in np.linspace(.12,1,13):
                for s in(1,-1):
                    q=np.array([0,0,z0+.35])+d*L*t;g=(.30*(1.1-t)+.07)*r0/1.2+.05;x=d*g*.75+w*s*g;h=np.array([d[0],d[1],0])*.035;V.append([q-h,q+h,q+x+h*.3,q+x-h*.3])
    return quads('sapin',np.array(V),m)
SAP=[sapinm(feuille(h)) for h in('#2c7544','#388447','#266840')];cone=prim('cone',mat('#12301c',.9),vertices=24,radius1=1.0,radius2=0,depth=3.9)
def sapin(x,y,k=1):v=random.choice(SAP);pose(v,(x,y,0),(0,0,random.random()*6.28),k);pose(cone,(x,y,2.1*k),(0,0,0),(k*.8,k*.8,k*.95))
# ---------- reperes places a la main, puis les arbres au hasard
PRIS=[]
if not PRAI:exec(compile('\n'*DECORS[:COUPE].count('\n')+DECORS[COUPE:],'decors.py','exec'))
def libre(x,y,r,marge=.95):return dist((x,y))[0]>D+marge+r and all((x-a)**2+(y-b)**2>(r+c)**2 for a,b,c in PRIS)
def reserve(px,py,l,h):   # rectangle en points du jeu
    for x in np.arange(px-l/2,px+l/2+1,18):
        for y in np.arange(py-h/2,py+h/2+1,18):q=U(x,y);PRIS.append((*q,.75))
    d=dist(np.array([U(px+a*l/2,py+b*h/2) for a in(-1,0,1) for b in(-1,0,1)])).min()*E-J['demi'];print('REPERE',px,py,'marge a la piste',round(d));assert d>7 or l==340
tx,ty=J['tableau'];reserve(tx,ty,340,180);c=U(tx,ty)
boite((*c,.75),(18.2,9.3,.5),noir,0,.35);boite((*c,.98),(17.7,8.8,.12),orr,0,.3);boite((*c,1.05),(17.35,8.45,.1),mat('#0b0d13',.25),0,.25)
for x in(-7.6,7.6):
    for y in(-4,4):boite((c[0]+x,c[1]+y,.35),(.5,.5,.7),acier)
def tribune(px,py,l,rang=6):
    reserve(px,py,l,rang*13);c=U(px,py);L=l/E;be=mat('#b9bcc4',.7);TE=[prim('uv_sphere',mat(h,.7),segments=12,ring_count=8,radius=.17) for h in('#e7b48f','#b87a52','#5d3a26','#f0c9a8','#3a2a1e')];CO=[mat(h,.7) for h in('#d8262f','#2464c8','#f2b51d','#f2f0ea','#27913f','#e5662a','#7b3fb0','#22252d')];CP=[prim('uv_sphere',m,segments=12,ring_count=8,radius=.24) for m in CO]
    for i in range(rang):
        y=c[1]-(rang/2-.5-i)*.72;z=.35+i*.38;boite((c[0],y,z/2),(L,.72,z),be,0,.02);boite((c[0],y+.12,z+.05),(L-.2,.3,.1),mat('#1f5fc0' if (i//2)%2 else '#b00712',.4,coat=.4),0,.03)
        for x in np.arange(c[0]-L/2+.4,c[0]+L/2-.3,.47):
            if abs((x-c[0])%5-2.5)<.35:continue
            if random.random()<.86:q=x+random.uniform(-.06,.06);pose(random.choice(CP),(q,y+.1,z+.32),(0,0,0),(1,.8,1.1));pose(random.choice(TE),(q,y+.06,z+.68))
    for x in(-L/2-.15,L/2+.15):boite((c[0]+x,c[1],1.3),(.14,rang*.72+.2,.14),acier,0,.03)
if PRAI:tribune(760,668,250)
def tente(px,py,k,m1,m2,rz=0):
    reserve(px,py,46*k,46*k);c=U(px,py);n=8;V=[(0,0,2.5*k)];F=[];mi=[]
    r=1.28*k
    q=[(-r,-r),(0,-r),(r,-r),(r,0),(r,r),(0,r),(-r,r),(-r,0)];V+=[(x,y,1.55*k-(0 if x*y==0 else .0)) for x,y in q]+[(x,y,1.2*k) for x,y in q]
    for i in range(8):j=(i+1)%8;F+=[(0,1+i,1+j),(1+i,9+i,9+j,1+j)];mi+=[i%2]*2
    me=mesh('tente',V,F,[m1,m2]);me.polygons.foreach_set('material_index',mi);pose(me,(*c,0),(0,0,rz));pose(prim('uv_sphere',orr,radius=.13*k),(*c,2.55*k))
bleu=mat('#1f5fc0',.5);vert=mat('#1f7d46',.5);jaune=mat('#eab020',.5)
toile=mat('#efece4',.7)
if PRAI:tente(1010,672,1,mat('#b00712',.6),toile);tente(1066,672,1,bleu,toile);tente(1122,672,1,jaune,toile)
def camion(px,py,m,rz=0):
    reserve(px,py,128,46);c=U(px,py)
    boite((c[0]-1,c[1],1.35),(4.8,1.9,2.1),blanc,0,.12);boite((c[0]-1,c[1],2.42),(4.5,.55,.03),m,0,.01);boite((c[0]-2.6,c[1],2.43),(.4,1.7,.03),m,0,.01);boite((c[0]+2.45,c[1],1.0),(1.6,1.8,1.5),m,0,.25);boite((c[0]+2.85,c[1],1.5),(.5,1.55,.5),mat('#0a0d14',.05,coat=1),0,.12)
    for x in(-2.6,-1.8,2.4):
        for y in(-.95,.95):boite((c[0]+x,c[1]+y,.4),(.75,.25,.75),noir,0,.12)
if PRAI:camion(1212,660,rouge)
TUILE=None
def maison(px,py,l,h,mt,rz=0):
    global TUILE
    d=math.hypot(l,h)*18*.36;reserve(px,py,d*2*.8,d*2*.8);c=U(px,py)
    grp=bpy.data.objects.new('maison',None);COL.objects.link(grp);avant=set(bpy.data.objects)
    boite((0,0,1.1),(l-.5,h-.5,2.2),mat('#e6dcc8',.8),0,.04)
    pente=R(33);dem=h/2;lon=dem/cos(pente);rangs=max(5,int(lon/.36));col=int(l/.3);t=prim('cylinder',mt,vertices=16,radius=.17,depth=lon/rangs*1.22)
    for s in(1,-1):
        boite((0,s*dem/2,2.2+dem*math.tan(pente)/2-.12),(l,lon,.12),mt,0,.02,(-s*pente,0,0))
        for i in range(rangs):
            y=(i+.5)/rangs*dem;z=2.2+(dem-y)*math.tan(pente)+.02
            for j in range(col):pose(t,(-l/2+(j+.5)*l/col,s*y,z+random.uniform(-.015,.015)),(pi/2-s*(pente+.07) if s>0 else pi/2+pente+.07,0,0),(l/col/.3,.55,1))
    pose(prim('cylinder',mt,vertices=16,radius=.2,depth=l+.1),(0,0,2.25+dem*math.tan(pente)),(0,pi/2,0))
    boite((l*.27,dem*.4,3.4),(.75,.75,1.9),mat('#8d4a36',.8,bruit=.2,ech=6),0,.03);boite((l*.27,dem*.4,4.38),(.9,.9,.14),mat('#b8b2a6',.8),0,.03);boite((l*.27,dem*.4,4.46),(.45,.45,.06),noir,0,.02)
    boite((-l*.15,-dem*.55,2.2+dem*.45*math.tan(pente)+.1),(.9,.8,.06),mat('#0c1a2c',.05,coat=1),0,.02,(pente,0,0))
    boite((0,-h/2-.75,.06),(l*.6,1.4,.12),bois,0,.02)
    for o in [o for o in bpy.data.objects if o not in avant]:o.parent=grp
    grp.location=(*c,0);grp.rotation_euler=(0,0,rz)
tuile=mat('#a5402c',.6,coat=.15,bruit=.25,ech=3);tuile2=mat('#7c4a3a',.6,coat=.15,bruit=.25,ech=3)
if PRAI:maison(745,200,6.2,4.6,tuile,R(14));maison(640,275,4.6,3.6,tuile2,R(-20))
# l'etang
def etang(px,py,r):
    c=U(px,py);PRIS.append((*c,r+1));f=lambda a,k:(c[0]+(r*k)*(1+.13*sin(2*a+1)+.09*sin(3*a))*cos(a)*1.0,c[1]+(r*k)*(1+.13*sin(2*a+1)+.09*sin(3*a))*sin(a)*.8)
    A=np.linspace(0,2*pi,120,endpoint=False);eau=mat('#1b7f95',.03,coat=1,bruit=.3,ech=.35,relief=.35);fond_=lambda k,z,m:pose(mesh('eau',[(*f(a,k),z) for a in A],[tuple(range(120))],m))
    assert dist(np.array([f(a,1.16) for a in A])).min()>D+.9;fond_(1.13,.31,mat('#a08a5c',.9,bruit=.25,relief=.6));fond_(1,.325,eau)
    ca=prim('ico_sphere',mat('#8c8d8e',.8,bruit=.25,ech=2,relief=.4),subdivisions=2,radius=1)
    for a in A[::3]:
        if random.random()<.75:q=f(a+random.random()*.05,1.06);pose(ca,(*q,.3),(random.random()*3,random.random()*3,0),(random.uniform(.16,.42),random.uniform(.16,.34),.25))
    nen=mat('#3f8f3c',.4,coat=.3);fl=mat('#f3a6c2',.5)
    for _ in range(0 if nom=='plage' else 16):
        a=random.random()*6.28;q=f(a,random.uniform(.45,.86));s=random.uniform(.17,.32);b=random.random()*6;pose(mesh('nenuphar',[(0,0,0)]+[(s*cos(b+x),s*sin(b+x),0) for x in np.linspace(.3,6,18)],[(0,i,i+1) for i in range(1,18)],nen),(*q,.335))
        if random.random()<.4:pose(prim('uv_sphere',fl,segments=10,ring_count=6,radius=.1),(*q,.38))
if PRAI:etang(330,420,4.4)
else:REPERES[nom]()
# murs de pneus dans les virages, a l'exterieur
pn=prim('torus',mat('#17181b',.65),major_radius=.24,minor_radius=.125,major_segments=28,minor_segments=12);pr=prim('torus',BO[1],major_radius=.24,minor_radius=.125,major_segments=28,minor_segments=12);pb=prim('torus',BO[0],major_radius=.24,minor_radius=.125,major_segments=28,minor_segments=12)
courb=np.array([np.cross(T[(i-5)%N],T[(i+5)%N]) for i in range(N)]);nbp=0;fixes=list(PRIS)
for i,s in enumerate(np.arange(0,LON,.6)):
    k=min(N-1,int(s/LON*N));cv=courb[k]
    if abs(cv)<.30:continue
    p,nn,an=sur(s);q=p-nn*math.copysign(D+1.55,cv)
    if dist(q)[0]<D+1.3 or abs(q[0])>44 or abs(q[1])>24.6 or any((q[0]-a)**2+(q[1]-b)**2<(c+.5)**2 for a,b,c in fixes):continue
    m=(pr,pb)[(i//4)%2] if (i//4)%3!=2 else pn
    for z in(.12,.36,.6):pose(m,(*q,z),(0,0,random.random()))
    PRIS.append((*q,.5));nbp+=1
# bottes de paille
paille=mat('#c9a24b',.85,bruit=.3,ech=7,relief=.8);bp=prim('cylinder',paille,vertices=40,radius=.62,depth=1.05)
for px,py in() if not PRAI else((1555,690),(1530,745),(560,585),(415,610),(1090,330),(1130,370)):
    q=U(px,py)
    if libre(*q,.7,.5):pose(bp,(*q,.62),(pi/2,0,random.random()*3));PRIS.append((*q,.9))
# les arbres, en bosquets
bos=[U(rng.uniform(0,1600),rng.uniform(0,900)) for _ in range(26)];nb=0
for _ in range(9000):
    if nb>=(150 if PRAI else PLANTES[nom][0]):break
    q=bos[rng.integers(len(bos))]+rng.normal(size=2)*3.2 if rng.random()<(.3 if nom=='banquise' else .85) else np.array([rng.uniform(-46,46),rng.uniform(-26,26)])
    k=rng.uniform(.62,1.12);r=1.6*k
    if abs(q[0])>46 or abs(q[1])>26.5 or not libre(*q,r,.9):continue
    # l'ombre part vers le bas et la droite : pas sur la piste
    (PLANTES[nom][1][int(rng.integers(len(PLANTES[nom][1])))] if not PRAI else sapin if (int(q[0]*.13+50)+int(q[1]*.2+50))%2 else arbre)(*q,k);PRIS.append((*q,r*.86));nb+=1
# buissons, rochers, fleurs
ro=[prim('ico_sphere',mat('#85868a' if PRAI else ROCHE[nom],.8,bruit=.25,ech=1.7,relief=.5),subdivisions=2,radius=1) for _ in range(3)]
for m in ro:
    for v in m.vertices:v.co*=1+random.uniform(-.16,.16)
    m.polygons.foreach_set('use_smooth',[False]*len(m.polygons))
bu=[feuilles([(0,0,.35),(.45,.1,.3),(-.35,.25,.28)],[.5,.42,.4],1300,.07,m) for m in FE]
for t,nb,r in((('b',70,.7),('r',34,.5)) if PRAI else BUI[nom]):
    k=0
    for _ in range(3000):
        q=np.array([rng.uniform(-44,44),rng.uniform(-24.5,24.5)])
        if not libre(*q,r,.8):continue
        if t=='b':pose(random.choice(bu),(*q,0),(0,0,random.random()*6),rng.uniform(.7,1.2))
        else:pose(random.choice(ro),(*q,.15),(0,0,random.random()*6),(rng.uniform(.3,.65),rng.uniform(.3,.6),rng.uniform(.25,.45)))
        PRIS.append((*q,r*.8));k+=1
        if k>=nb:break
FL=[prim('uv_sphere',mat(h,.6),segments=8,ring_count=5,radius=.085) for h in('#f4f1e6','#f2c230','#e2553d','#b87be0')]
for _ in range(60 if VERT else 0):
    c=np.array([rng.uniform(-44,44),rng.uniform(-24.5,24.5)]);f=random.choice(FL)
    for q in c+rng.normal(size=(24,2))*.9:
        if dist(q)[0]>D+1.2 and all((q[0]-a)**2+(q[1]-b)**2>(r*.9)**2 for a,b,r in PRIS):pose(f,(*q,.3))
print('ARBRES',nb,'PNEUS',nbp,'OBJETS',len(bpy.data.objects))
# ---------- lumiere : l'ombre tombe comme celle que le jeu met sous les voitures (3 a droite, 8 en bas)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;f=w.node_tree.nodes['Background'].inputs;f[0].default_value=lin(TH['ciel'][1]);f[1].default_value=TH['ciel'][0]
so=bpy.data.lights.new('soleil','SUN');so.energy=TH['soleil'][0];so.angle=R(2.5);so.color=lin(TH['soleil'][1])[:3];o=bpy.data.objects.new('soleil',so);COL.objects.link(o);o.rotation_euler=Vector((3,-8,-8.6)).to_track_quat('-Z','Y').to_euler()
c=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',c);COL.objects.link(q);S.camera=q;q.location=(0,0,60);c.type='ORTHO';c.ortho_scale=1600/E;c.clip_end=200
S.render.engine='CYCLES';p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='HIP';p.get_devices()
for x in p.devices:x.use='RX' in x.name
S.cycles.device='GPU' if any(x.use for x in p.devices) else 'CPU';S.cycles.samples=QUAL;S.cycles.use_denoising=True;S.cycles.max_bounces=5
S.render.resolution_x=LARG;S.render.resolution_y=LARG*9//16;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=TH['expo']
S.render.image_settings.file_format='PNG';S.render.filepath=os.path.join(ICI,'rendus','circuit',nom+'.png')
if 'blend' in a:bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ICI,'circuit-'+nom+'.blend'))
bpy.ops.render.render(write_still=True);print('SORTIE',S.render.filepath)
