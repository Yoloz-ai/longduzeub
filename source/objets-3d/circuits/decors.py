# Les six autres decors de Course de fous. Lu par circuit.py, qui fournit la piste, les matieres et les outils.
from mathutils import noise as _no
def ouvert(s,o,lim):   # vrai si ce bord de piste n'est ni sur un croisement, ni sur l'entree d'un raccourci
    p,n_,_=sur(s);q=p+n_*o;return proche(q,P)[0]>lim and all(proche(q,L)[0]>DR+.1 for L in RACC)
def croise(o=None,z0=.026,dz=.007,m=None):   # la route monte de tres peu tout au long du tour : pas de scintillement la ou elle se croise
    V=[];F=[];k=int(LON/.3)
    for i in range(k+1):
        s=i*LON/k if i<k else 0;p,n_,_=sur(s);z=z0+dz*2*min(i,k-i)/k
        V+=[(*(p+n_*serre(s,o)),z),(*(p+n_*serre(s,-o)),z)]
        if i:F.append((2*i-2,2*i-1,2*i+1,2*i))
    pose(mesh('route',V,F,m))
def chaussee(p=.06):   # la route, d'un seul tenant : ni pli dans les virages serres, ni double epaisseur aux croisements
    X,Y=np.meshgrid(np.arange(-46,46,p),np.arange(-26,26,p));Q=np.stack([X.ravel(),Y.ravel()],1);G=np.concatenate([P[::4]]);g_=np.zeros(len(Q),bool)
    for i in range(0,len(Q),40000):q=Q[i:i+40000];g_[i:i+40000]=((q[:,None]-G[None])**2).sum(2).min(1)<(D+1)**2
    Q=Q[g_];Q=Q[proche(Q,P)<D+.13];h=p/2;z=np.full(len(Q),.03);pose(quads('route',np.stack([np.stack([Q[:,0]+a*h,Q[:,1]+b*h,z],1) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],1),goud))
def sentiers():
    bo=mat(dict(foret='#5a3a20',canyon='#b0703a').get(nom,'#6a4a2c'),.9,bruit=.35,ech=2.2,relief=1.0);or_=mat(dict(foret='#3f2814',canyon='#84491f').get(nom,'#4a3018'),.7,bruit=.3,ech=4,relief=1.0);ca=prim('ico_sphere',or_,subdivisions=1,radius=1)
    for L in RACC:
        t=np.gradient(L,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];m=np.stack([-t[:,1],t[:,0]],1);h=np.array([_no.noise((i*.35,0,3))*.22 for i in range(len(L))])
        for a,b,z,mm in((DR+.15,-DR-.15,.020,bo),(.95,.45,.024,or_),(-.45,-.95,.024,or_)):
            V=[];F=[]
            for i in range(len(L)):V+=[(*(L[i]+m[i]*(a+h[i])),z),(*(L[i]+m[i]*(b+h[-i])),z)]
            for i in range(1,len(L)):F.append((2*i-2,2*i-1,2*i+1,2*i))
            pose(mesh('sentier',V,F,mm))
        for i in range(3,len(L)-3):
            for s in(1,-1):
                q=L[i]+m[i]*s*(DR+rng.uniform(-.15,.3))
                if proche(q,P)[0]>D+.7:pose(ca,(*q,.04),(0,0,rng.uniform(0,6)),(rng.uniform(.08,.2),rng.uniform(.08,.2),.09))
# ---------- sols
def sable(h1,h2,h3,rides=.5,ech=.16):
    m=herbe(h1,h2,h3);t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.9;g=[x for x in t.nodes if x.type=='NEW_GEOMETRY'][0]
    w=t.nodes.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=.55;w.inputs['Distortion'].default_value=7;w.inputs['Detail'].default_value=3;w.inputs['Detail Scale'].default_value=.6;t.links.new(g.outputs['Position'],w.inputs['Vector'])
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;t.links.new(g.outputs['Position'],n.inputs['Vector']);a=t.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.35;t.links.new(n.outputs[0],a.inputs[0]);t.links.new(w.outputs[1],a.inputs[2])
    u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=rides;u.inputs['Distance'].default_value=.25;t.links.new(a.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return m
def dalles():
    m=mat('#3a3c4a',.7);t=m.node_tree;b=t.nodes['Principled BSDF'];g=t.nodes.new('ShaderNodeNewGeometry');k=t.nodes.new('ShaderNodeTexBrick');k.offset=0;k.inputs['Scale'].default_value=.62;k.inputs['Mortar Size'].default_value=.018;k.inputs['Brick Width'].default_value=1;k.inputs['Row Height'].default_value=1
    k.inputs['Color1'].default_value=lin('#3b3d4c');k.inputs['Color2'].default_value=lin('#454858');k.inputs['Mortar'].default_value=lin('#20222c');t.links.new(g.outputs['Position'],k.inputs['Vector']);t.links.new(k.outputs[0],b.inputs['Base Color']);return m
SOL=dict(desert=lambda:sable('#b5803f','#c8954f','#d9ad68'),banquise=lambda:sable('#b9cfe4','#dbe6f0','#eef3f7',.35),ville=dalles,foret=lambda:herbe('#2c4a1f','#41602a','#6a6a32'),plage=lambda:sable('#cfa765','#dcb878','#e8cb92',.35),canyon=lambda:sable('#8a4c30','#a0603e','#b67c56',.6))
ROCHE=dict(desert='#a87444',banquise='#93a4b6',ville='#555866',foret='#6f726c',plage='#9a9080',canyon='#94482a')
# ---------- placement automatique : le point libre le plus proche de l'endroit voulu
def coin(l,h,vers=None,marge=16):
    best=None;PR=np.array(PRIS) if PRIS else np.zeros((0,3));gx,gy=np.meshgrid(np.linspace(-l/2,l/2,max(3,int(l/18)+1)),np.linspace(-h/2,h/2,max(3,int(h/18)+1)));O=np.stack([gx.ravel()/E,gy.ravel()/E],1)
    for _ in range(2600):
        x,y=rng.uniform(l/2+6,1594-l/2),rng.uniform(h/2+6,894-h/2);n_=math.hypot(x-vers[0],y-vers[1]) if vers else rng.random()
        if best and n_>=best[0]:continue
        q=O+U(x,y)
        if dist(q[[0,-1,len(q)//2]]).min()<D+marge/E or dist(q).min()<D+marge/E:continue
        if len(PR) and (np.sqrt(((q[:,None]-PR[None,:,:2])**2).sum(2))-PR[None,:,2]).min()<.35:continue
        best=(n_,x,y)
    if not best:print('PAS DE PLACE',l,h);return None
    return best[1:]
def mettre(f,l,h,vers=None,*a,marge=16,**k):   # f(cx,cy) dessine autour de ce centre, en unites
    q=coin(l,h,vers,marge)
    if q:reserve(*q,l,h);f(*U(*q),*a,**k)
    return q
def en(fonction,l,h,vers=None,*a,marge=16,**k):   # pour les reperes de circuit.py, qui reservent eux-memes
    q=coin(l,h,vers,marge)
    if q:fonction(*q,*a,**k)
def tubes(L,r,m):
    k=bpy.data.curves.new('t','CURVE');k.dimensions='3D';k.bevel_depth=r;k.bevel_resolution=5;k.use_fill_caps=True;k.resolution_u=10;k.materials.append(m)
    for P_ in L:
        s=k.splines.new('BEZIER');s.bezier_points.add(len(P_)-1)
        for b,p in zip(s.bezier_points,P_):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    return k
def galet(cx,cy,r,z,m,g=1,n_=90,aplat=1.,f=(.13,.09)):
    A=np.linspace(0,2*pi,n_,endpoint=False);return pose(mesh('g',[(cx+r*(1+f[0]*sin(2*a+g)+f[1]*sin(3*a+2*g))*cos(a),cy+r*aplat*(1+f[0]*sin(2*a+g)+f[1]*sin(3*a+2*g))*sin(a),z) for a in A],[tuple(range(n_))],m))
SP=lambda m,s=14:prim('uv_sphere',m,segments=s,ring_count=s//2+1,radius=1)
# ---------- vegetation et petits volumes repetes
def _palmes(h):
    V=[]
    for f in range(11):
        a=2*pi*f/11+rng.normal()*.12;L=rng.uniform(1.5,1.95);d=np.array([cos(a),sin(a),0]);w=np.array([-sin(a),cos(a),0]);c=lambda t:d*L*t+np.array([0,0,2.6+.5*t-1.35*t*t])
        for t in np.linspace(.06,1,24):
            for s in(1,-1):
                q=c(t);l=.46*sin(pi*(t*.86+.12))**.7;x=d*l*.55+w*s*l-np.array([0,0,l*.3]);e=d*.036;V.append([q-e,q+e,q+x+e*.4,q+x-e*.4])
    return quads('palmes',np.array(V),feuille(h))
if nom in('desert','plage'):
    PALM=[_palmes(h) for h in('#4f9130','#3f8434','#6a9c34')];TRO=tubes([[(0,0,0),(.12,.05,1.3),(0,0,2.65)]],.13,brun);NOIX=SP(brun)
def palmier(x,y,k=1):
    k*=1.15;r=random.random()*6.28;pose(random.choice(PALM),(x,y,0),(0,0,r),k);pose(TRO,(x,y,0),(0,0,r),k)
    for a in(0,2.1,4.2):pose(NOIX,(x+.16*k*cos(a),y+.16*k*sin(a),2.5*k),(0,0,0),.12*k)
if nom in('desert','canyon'):
    def _cotes(r,h,m,n_=12):   # une colonne a cotes, vue de haut
        V=[];F=[];K=n_*6;pr=[(1,0),(1,.55),(1,.86),(.86,.94),(.6,.985),(.25,1.0)]
        for q,z in pr:
            for i in range(K):a=2*pi*i/K;rr=r*q*(1+.13*cos(n_*a));V.append((rr*cos(a),rr*sin(a),h*z))
        for j in range(len(pr)-1):
            for i in range(K):F.append((j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i))
        F.append(tuple(range((len(pr)-1)*K,len(pr)*K)));return mesh('cactus',V,F,m,True)
    CM=[mat(h,.55,bruit=.2,ech=4) for h in('#3f7a35','#4f8a3a')];CA=[_cotes(.42,2.6,m) for m in CM];BR=[_cotes(.27,1.3,m) for m in CM];CF=SP(mat('#d8487a',.5));BO_=[_cotes(.55,.75,m,16) for m in CM]
    EPI=[prim('cylinder',m,vertices=20,radius=.2,depth=.8) for m in CM]
def cactus(x,y,k=1):
    i=random.randrange(2);a=random.random()*6.28
    if random.random()<.3:
        for q in range(3):pose(BO_[i],(x+.75*k*cos(a+2.1*q),y+.75*k*sin(a+2.1*q),0),(0,0,a),k*random.uniform(.7,1.15));pose(CF,(x+.75*k*cos(a+2.1*q),y+.75*k*sin(a+2.1*q),.8*k),(0,0,0),.12*k)
        return
    pose(CA[i],(x,y,0),(0,0,a),k)
    for s in(0,pi*random.uniform(.8,1.2)):
        d=(cos(a+s),sin(a+s));pose(EPI[i],(x+d[0]*.55*k,y+d[1]*.55*k,1.0*k),(0,pi/2,a+s),k);pose(BR[i],(x+d[0]*.98*k,y+d[1]*.98*k,.85*k),(0,0,a),k)
    if random.random()<.6:pose(CF,(x,y,2.65*k),(0,0,0),.15*k)
if nom=='banquise':
    def _neige():
        m=mat('#1f5140',.7);t=m.node_tree;b=t.nodes['Principled BSDF'];g=t.nodes.new('ShaderNodeNewGeometry');n_=t.nodes.new('ShaderNodeTexNoise');n_.inputs['Scale'].default_value=2.6;r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.43;e[0].color=lin('#24594a');e[1].position=.52;e[1].color=lin('#eef4f8');t.links.new(g.outputs['Position'],n_.inputs['Vector']);t.links.new(n_.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);return m
    SN=[sapinm_ for sapinm_ in()];NEI=mat('#e9f0f6',.7,relief=.3,ech=3);GLA=mat('#6fb4dc',.06,coat=1,bruit=.2,ech=1.2);NOIRP=mat('#15181f',.35,coat=.5);ORA=mat('#e07a12',.5);CR=prim('cone',GLA,vertices=6,radius1=.42,radius2=.04,depth=2.2);BOU=SP(NEI,24);PB=SP(NOIRP,20);PO=SP(ORA)
    for x in(CR,):x.polygons.foreach_set('use_smooth',[False]*len(x.polygons))
def sapinneige(x,y,k=1):
    if not SN:
        m=_neige();SN.extend(sapinm(m) for _ in range(3))
    pose(random.choice(SN),(x,y,0),(0,0,random.random()*6.28),k);pose(cone,(x,y,2.1*k),(0,0,0),(k*.8,k*.8,k*.95))
def cristal(x,y,k=1):
    for i in range(6):a=random.random()*6.28;r=.0 if i==0 else random.uniform(.35,.8);s=1.15 if i==0 else random.uniform(.45,.8);pose(CR,(x+r*cos(a)*k,y+r*sin(a)*k,.9*s*k),(.5*r*-sin(a),.5*r*cos(a),a),s*k)
def manchot(x,y,k=1,a=None):
    a=random.random()*6.28 if a is None else a;c_,s_=cos(a),sin(a);pose(PB,(x,y,.55),(0,0,a),(.30,.36,.55));pose(PB,(x+.05*c_,y+.05*s_,1.12),(0,0,a),(.23,.23,.22));pose(BOU,(x+.10*c_,y+.10*s_,.5),(0,0,a),(.26,.27,.45));pose(PO,(x+.33*c_,y+.33*s_,1.1),(0,0,a),(.16,.06,.05))
    for s in(1,-1):pose(PB,(x-s*.38*s_,y+s*.38*c_,.6),(0,0,a+s*.3),(.20,.06,.32));pose(PO,(x+.28*c_-s*.14*s_,y+.28*s_+s*.14*c_,.05),(0,0,a),(.16,.09,.04))
def troupe(c,n_,r):   # des manchots qui ne se marchent pas dessus
    L=[]
    for _ in range(400):
        q=np.array(c)+rng.uniform(-r,r,2)*np.array([1,.75])
        if len(L)<n_ and all(np.hypot(*(q-x))>1.0 for x in L):L.append(q);manchot(*q)
def arbreville(x,y,k=1):
    k*=.8;boite((x,y,.1),(1.7*k,1.7*k,.2),mat('#5a5d6c',.7),0,.05);arbre(x,y,k)
if nom=='foret':
    AUT=[feuilles([(0,0,2.2)]+[(1.05*cos(q),1.05*sin(q),1.6) for q in np.linspace(0,2*pi,6,endpoint=False)],[1.05]+[.88]*6,5200,.105,feuille(h)) for h in('#b5651a','#9c3a18','#c08c1c','#6a7f22')];CHA=prim('uv_sphere',mat('#b3201a',.35,coat=.5),segments=18,ring_count=10,radius=.2)
    COU=mat('#c79a62',.8,bruit=.15,ech=8);TRC=prim('cylinder',brun,vertices=20,radius=.32,depth=.5);RON=prim('cylinder',COU,vertices=20,radius=.27,depth=.03)
def automne(x,y,k=1):
    r=random.random()*6.28;pose(random.choice(AUT),(x,y,0),(0,0,r),k)
    for q in [(0,0,2.2,.9)]+[(1.05*cos(a),1.05*sin(a),1.6,.75) for a in np.linspace(0,2*pi,6,endpoint=False)]:pose(bou,((q[0]*cos(r)-q[1]*sin(r))*k+x,(q[0]*sin(r)+q[1]*cos(r))*k+y,q[2]*k),(0,0,0),(q[3]*k,q[3]*k,q[3]*k*.8))
def souche(x,y,k=1):pose(TRC,(x,y,.25),(0,0,0),1);pose(RON,(x,y,.51));pose(CHA,(x+.5,y-.2,.15),(0,0,0),(1,1,.6));pose(CHA,(x+.62,y+.1,.12),(0,0,0),(.6,.6,.4))
# une mesa : des couches de roche empilees
def mesa(cx,cy,r,h=3.2,n_=7,tons=('#a34a26','#c06a38','#8c3b20','#d08a52'),aplat=1.):
    g=random.random()*6;K=72;V=[];F=[];M=[];ms=[mat(t,.9,bruit=.18,ech=1.6,relief=.7) for t in tons];rr=1.;z=0
    def anneau(q,z):
        for i in range(K):a=2*pi*i/K;d=q*r*(1+.16*sin(2*a+g)+.09*sin(5*a+2*g)+.05*sin(11*a+g));V.append((cx+d*cos(a),cy+d*sin(a)*aplat,z))
    anneau(rr,0);j=0
    for c_ in range(n_):
        z+=h/n_;anneau(rr-.015,z);rr-=.055+.03*random.random();anneau(rr,z+.01)
        for q in(0,1):
            for i in range(K):F.append((j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i));M.append((c_+q)%len(ms))
            j+=1
    F.append(tuple(range(j*K,(j+1)*K)));M.append(1);me=mesh('mesa',V,F,ms);me.polygons.foreach_set('material_index',M);pose(me)
def rocher(x,y,k=1):
    for _ in range(3):a=random.random()*6.28;s=k*random.uniform(.4,.85);pose(random.choice(RO_),(x+.6*k*cos(a),y+.6*k*sin(a),.2*s),(random.random()*3,random.random()*3,0),(s,s*.85,s*.7))
if nom in('canyon','plage','desert','foret'):
    RO_=[prim('ico_sphere',mat(ROCHE[nom],.85,bruit=.25,ech=1.7,relief=.6),subdivisions=2,radius=1) for _ in range(4)]
    for m in RO_:
        for v in m.vertices:v.co*=1+random.uniform(-.17,.17)
        m.polygons.foreach_set('use_smooth',[False]*len(m.polygons))
PE=[None]
def gens(x,y):   # quelqu'un, vu de haut
    if PE[0] is None:PE[0]=([SP(mat(h,.7)) for h in('#e7b48f','#b87a52','#5d3a26','#f0c9a8','#3a2a1e')],[SP(mat(h,.7)) for h in('#c21a22','#2464c8','#f2b51d','#f2f0ea','#27913f','#e5662a','#7b3fb0')])
    a=random.random()*6;pose(random.choice(PE[0][1]),(x,y,.55),(0,0,a),(.27,.18,.3));pose(random.choice(PE[0][0]),(x,y,.98),(0,0,0),.155)
def auto(cx,cy,m,a=0):   # une voiture garee
    c_,s_=cos(a),sin(a);w=lambda x,y:(cx+x*c_-y*s_,cy+x*s_+y*c_)
    vi=mat('#0a0d14',.05,coat=1);boite((*w(0,0),.42),(2.7,1.2,.5),m,a,.2);boite((*w(-.15,0),.78),(1.5,1.02,.4),vi,a,.16);boite((*w(-.2,0),.985),(.9,.9,.05),m,a,.02)
    for x in(-.85,.85):
        for y in(-.58,.58):boite((*w(x,y),.22),(.5,.16,.44),noir,a,.06)
    for y in(-.4,.4):boite((*w(1.33,y),.5),(.07,.24,.12),mat('#fff0c0',.3,emit=3),a,.02);boite((*w(-1.33,y),.5),(.07,.24,.12),mat('#ff2418',.3,emit=2),a,.02)
# ---------- les reperes de chaque circuit
def pyramide(cx,cy,l,n_=11):
    ms=[mat(h,.9,bruit=.2,ech=2.5,relief=.5) for h in('#c39250','#b38243')]
    for i in range(n_):s=l*(1-i/n_);boite((cx,cy,(i+.5)*l*.052),(s,s,l*.052),ms[i%2],0,.03)
    boite((cx,cy,n_*l*.052+.1),(.45,.45,.3),orr,0,.05)
def bedouin(cx,cy,m1,m2):
    n_=10
    for i in range(n_):boite((cx-1.8+(i+.5)*.36,cy+.72,1.05),(.365,1.62,.05),m1 if i%2 else m2,0,.01,(-.45,0,0));boite((cx-1.8+(i+.5)*.36,cy-.72,1.05),(.365,1.62,.05),m1 if i%2 else m2,0,.01,(.45,0,0))
    for s in(-1,1):boite((cx+s*1.9,cy,.7),(.09,.09,1.4),bois,0,.02)
    boite((cx,cy-2.1,.04),(1.9,1.0,.05),mat('#8c1a1c',.9),0,.01);boite((cx,cy-2.1,.07),(1.5,.6,.03),mat('#c79a3a',.9),0,.01)
def chameau(cx,cy,a=0):
    m=SP(mat('#b07c42',.85,bruit=.15,ech=4),20);t=SP(mat('#a51d22',.8),16);w=lambda x,y,z:(cx+x*cos(a)-y*sin(a),cy+x*sin(a)+y*cos(a),z)
    pose(m,w(0,0,1.0),(0,0,a),(.82,.40,.42));pose(m,w(.27,0,1.42),(0,0,a),(.25,.23,.28));pose(m,w(-.3,0,1.42),(0,0,a),(.25,.23,.28));pose(t,w(0,0,1.22),(0,0,a),(.26,.44,.22));pose(m,w(.92,0,1.25),(0,-.5,a),(.35,.15,.16));pose(m,w(1.32,0,1.62),(0,0,a),(.27,.14,.14))
    for x in(-.5,.5):
        for y in(-.24,.24):boite(w(x,y,.4),(.13,.13,.8),mat('#9c6c38',.85),a,.04)
def colonnes(cx,cy):
    m=mat('#c8ab7c',.85,bruit=.2,ech=3,relief=.4);c_=prim('cylinder',m,vertices=24,radius=.34,depth=1);boite((cx,cy,.1),(6.2,3.2,.2),m,0,.05)
    for i in range(5):
        for s in(1,-1):
            h=random.choice((2.2,2.2,1.4,.7));pose(c_,(cx-2.6+i*1.3,cy+s*1.2,.2+h/2),(0,0,0),(1,1,h))
            if h>2:boite((cx-2.6+i*1.3,cy+s*1.2,2.45),(.9,.9,.16),m,0,.03)
    pose(c_,(cx+.3,cy-.1,.5),(pi/2,0,.9),(1,1,2.1))
def r_desert():
    q=coin(215,190,(1240,620))
    if q:etang(*q,4.3);[palmier(*(U(*q)+np.array([5.6*cos(a),4.7*sin(a)])),random.uniform(.8,1.1)) for a in np.linspace(.3,6,8) if dist(U(*q)+np.array([5.6*cos(a),4.7*sin(a)]))[0]>D+1.9]
    for l,v in((150,(900,330)),(104,(1010,400)),(150,(255,440)),(80,(280,560))):mettre(pyramide,l,l,v,l/E)
    r1=mat('#a51d22',.85);r2=mat('#e2d2ac',.85);b1=mat('#1d4f7c',.85)
    for v,m in(((620,700),r1),((700,700),b1),((1180,660),r1)):mettre(bedouin,76,92,v,m,r2,marge=12)
    mettre(colonnes,124,72,(860,640),marge=12);mettre(colonnes,124,72,(1000,90),marge=12)
    for v in((1180,370),(1230,340),(1280,310),(820,540)):mettre(lambda x,y:chameau(x,y,.5),58,40,v,marge=12)
    en(tribune,190,52,(1000,690),190,4,marge=12)
def igloo(cx,cy,k=1):
    n_=mat('#dfe9f2',.75,relief=.2,ech=4)
    for j in range(7):
        t=j/7*pi/2;r=1.75*k*cos(t);z=1.55*k*sin(t);nb=max(3,int(15*cos(t)))
        for i in range(nb):a=2*pi*(i+j*.5)/nb;boite((cx+r*cos(a),cy+r*sin(a),z+.2),(.42*k,2*pi*r/nb*.94,.42*k),n_,a,.07,(0,-t,a))
    pose(prim('uv_sphere',n_,radius=.42*k),(cx,cy,1.6*k),(0,0,0),(1,1,.6))
    for i in range(3):boite((cx,cy-(1.9+i*.36)*k,.55*k),(1.25*k,.33*k,1.1*k),n_,0,.14)
def bonhomme(cx,cy):
    pose(BOU,(cx,cy,.55),(0,0,0),.72);pose(BOU,(cx,cy,1.35),(0,0,0),.5);pose(BOU,(cx,cy,1.95),(0,0,0),.36);pose(PO,(cx+.1,cy-.45,1.95),(0,0,-1.4),(.26,.07,.07));pose(prim('cylinder',NOIRP,vertices=32,radius=.40,depth=.05),(cx,cy,2.2));pose(prim('cylinder',NOIRP,vertices=32,radius=.25,depth=.4),(cx,cy,2.4));pose(prim('torus',rouge,major_radius=.36,minor_radius=.09),(cx,cy,1.65))
    for s in(1,-1):pose(tubes([[(0,0,0),(s*.5,.05,.2),(s*.85,-.1,.35)]],.04,brun),(cx+s*.4,cy,1.35))
def lacgele(px,py,r):
    c_=U(px,py);PRIS.append((*c_,r*1.2+.4));galet(*c_,r*1.12,.02,NEI,2);galet(*c_,r,.03,mat('#5fa3cf',.05,coat=1,bruit=.25,ech=.5),2);bl=mat('#d6ebf7',.4)
    for _ in range(9):
        a=random.random()*6.28;p=np.array(c_)+np.array([cos(a),sin(a)])*r*random.uniform(0,.35);L=[]
        for i in range(6):L.append((*p,.04));a+=random.uniform(-.6,.6);p=p+np.array([cos(a),sin(a)])*r*.1
        pose(tubes([L],.022,bl))
def r_banquise():
    q=coin(230,190,(1130,680)) or coin(170,140,(400,460))
    if q:lacgele(*q,4.4);troupe(U(*q),9,2.6)
    for v in((400,420),(480,430),(420,500),(950,400)):mettre(igloo,78,92,v,marge=14)
    mettre(lambda x,y:mesa(x,y,3.7,3.4,6,('#8fc0e0','#c4dff0','#79aed3','#e4f0f7')),170,160,(330,560));mettre(lambda x,y:mesa(x,y,3.2,3.4,6,('#8fc0e0','#c4dff0','#79aed3','#e4f0f7')),140,135,(780,180))
    t_=mat('#dfe8f0',.7,bruit=.05);en(maison,125,125,(900,560),5.4,4.2,t_,R(-12));en(tribune,190,52,(700,640),190,4,marge=12)
    for v in((560,480),(1300,340),(860,330),(200,100)):mettre(bonhomme,48,48,v,marge=12)
    for v in((620,520),(1250,420),(760,90)):
        z=coin(80,60,v,12)
        if z:reserve(*z,80,60);troupe(U(*z),5,1.7)
def immeuble(cx,cy,l,h,t):   # un toit d'immeuble : acrotere, neons, machines, piscine ou piste d'helico
    z=random.uniform(3.0,5.2);mu=mat(random.choice(('#2b3050','#38304e','#23384c','#43384a')),.6);to=mat(random.choice(('#34384a','#2d3142','#3d3a48')),.85,bruit=.15,ech=1.5);ne=mat(random.choice(('#ff2f9e','#16d4ff','#ffb52e','#8a4dff')),.4,emit=5);ma=mat('#7d8292',.5)
    boite((cx,cy,z/2),(l,h,z),mu,0,.06);boite((cx,cy,z+.03),(l-.5,h-.5,.06),to,0,.01)
    for s in(1,-1):boite((cx,cy+s*(h/2-.1),z+.18),(l,.2,.36),mu,0,.03);boite((cx+s*(l/2-.1),cy,z+.18),(.2,h,.36),mu,0,.03);boite((cx,cy+s*(h/2-.1),z+.38),(l-.05,.07,.05),ne,0,.01);boite((cx+s*(l/2-.1),cy,z+.38),(.07,h-.05,.05),ne,0,.01)
    m=min(l,h)
    if t=='helico':
        j=mat('#f0c63a',.5,emit=.8);pose(prim('torus',j,major_radius=m*.3,minor_radius=.06),(cx,cy,z+.08),(0,0,0),(1,1,.3))
        for s in(1,-1):boite((cx+s*m*.1,cy,z+.09),(.14,m*.3,.03),j,0,.01)
        boite((cx,cy,z+.09),(m*.2,.14,.03),j,0,.01)
    elif t=='piscine':
        boite((cx,cy+h*.1,z+.1),(l*.62,h*.42,.12),mat('#c9b79a',.7),0,.04);boite((cx,cy+h*.1,z+.17),(l*.52,h*.32,.04),mat('#12b6dc',.1,coat=1,emit=1.6),0,.02)
        for i in range(int(l/1.1)):boite((cx-l*.3+i*.95,cy-h*.28,z+.15),(.4,.85,.12),blanc,0,.04)
    else:
        for _ in range(int(l*h/9)+1):
            x,y=random.uniform(-l*.32,l*.32),random.uniform(-h*.32,h*.32);boite((cx+x,cy+y,z+.4),(random.uniform(.7,1.2),random.uniform(.6,1.),.7),ma,0,.05);pose(prim('cylinder',noir,vertices=24,radius=.26,depth=.04),(cx+x,cy+y,z+.76))
        pose(prim('cylinder',mat('#7a4a2c',.8),vertices=28,radius=.62,depth=1.2),(cx+l*.28,cy+h*.26,z+.9)) if m>4 else None
def lampadaires():
    te=prim('uv_sphere',mat('#ffe2a8',.4,emit=26),segments=14,ring_count=8,radius=.17);n_=round(LON/8.5)
    for i in range(n_):
        s=i*LON/n_;p,nn,an=sur(s);c_=1 if i%2 else -1;q=p+nn*c_*(D+1.25)
        if dist(q)[0]<D+1.0 or abs(q[0])>44.3 or abs(q[1])>24.9 or any((q[0]-a)**2+(q[1]-b)**2<(r+.1)**2 for a,b,r in PRIS):continue
        v=-nn*c_;pose(prim('cylinder',acier,vertices=14,radius=.16,depth=.3),(*q,.15));pose(tubes([[(0,0,0),(0,0,2.6),(v[0]*.45,v[1]*.45,3.1),(v[0]*.95,v[1]*.95,3.1)]],.055,acier),(*q,0));t_=q+v*.95;pose(te,(*t_,3.05))
        l=bpy.data.lights.new('lampe','POINT');l.energy=420;l.shadow_soft_size=.25;l.color=lin('#ffd79a')[:3];o=bpy.data.objects.new('lampe',l);o.location=(*(t_+v*.35),2.7);COL.objects.link(o);PRIS.append((*q,.6))
def r_ville():
    T_=['helico','piscine','','','','helico','','piscine','','','','','','']
    L=[(150,120),(140,140),(130,100),(120,120),(110,90),(100,130),(110,80),(90,90),(90,90),(80,110),(80,80),(80,70),(70,70),(70,60)]
    V=[(1230,480),(330,330),(1330,600),(420,640),(800,150),(800,780),(1000,560),(620,360),(980,400),(220,640),(1200,340),(700,820),(900,840),(800,300)]
    for (l,h),v,t in zip(L,V,T_):mettre(immeuble,l+8,h+8,v,l/E,h/E,t,marge=22)
    for _ in range(10):mettre(immeuble,72,72,(random.uniform(0,1600),random.uniform(0,900)),3.6,3.6,random.choice(('','piscine','')),marge=22)
    ta=mat('#d99a08',.35,coat=.8)
    for v in((900,640),(700,640),(1100,420),(540,420),(1000,120),(300,100)):mettre(auto,58,34,v,ta,marge=14)
    en(tribune,170,52,(640,840),170,4,marge=12);lampadaires()
def camp(cx,cy):   # tentes autour d'un feu
    fe=mat('#ff8a1e',.5,emit=9)
    for i in range(7):a=2*pi*i/7;boite((cx+.55*cos(a),cy+.55*sin(a),.12),(.3,.3,.24),mat('#77756f',.9),a,.08)
    for a in(.3,1.4,2.5):boite((cx,cy,.16),(.9,.14,.14),brun,a,.04)
    for _ in range(5):pose(prim('cone',fe,vertices=8,radius1=.14,radius2=0,depth=.6),(cx+random.uniform(-.15,.15),cy+random.uniform(-.15,.15),.45))
    for a,h in((.6,'#c25a12'),(2.6,'#1f5f86'),(4.5,'#9a2320')):
        x,y=cx+2.7*cos(a),cy+2.5*sin(a);m=mat(h,.7)
        for s in(1,-1):boite((x-s*.62*sin(a),y+s*.62*cos(a),.72),(2.3,1.72,.05),m,0,.01,(-s*.86,0,a))
        boite((x,y,1.36),(2.35,.09,.06),toile,a,.02)
    for a in(1.6,3.6,5.6):gens(cx+1.25*cos(a),cy+1.25*sin(a))
def rondins(cx,cy):
    c_=prim('cylinder',brun,vertices=22,radius=.3,depth=3.4);co=prim('cylinder',COU,vertices=22,radius=.27,depth=3.44)
    for i,(y,z) in enumerate([(-.93,.3),(-.31,.3),(.31,.3),(.93,.3),(-.62,.83),(0,.83),(.62,.83)]):x=random.uniform(-.12,.12);pose(c_,(cx+x,cy+y,z),(0,pi/2,0));pose(co,(cx+x,cy+y,z),(0,pi/2,0))
def r_foret():
    q=coin(190,160,(1300,330)) or coin(150,130,(330,480))
    if q:etang(*q,3.8)
    tu=mat('#4a3424',.8,bruit=.3,ech=4);en(maison,130,130,(330,470),5.6,4.2,tu,R(18));en(maison,105,105,(1080,360),4.6,3.6,tu,R(-15))
    for v in((640,300),(1130,700),(280,640)):mettre(camp,126,120,v,marge=14)
    for v in((900,340),(420,640),(1300,560),(1500,840),(620,700)):mettre(rondins,68,44,v,marge=12)
    en(tribune,190,52,(800,680),190,4,marge=12)
    for _ in range(22):mettre(souche,26,26,(random.uniform(0,1600),random.uniform(0,900)),marge=14)
def parasol(x,y):
    n_=10;c1=random.choice(('#c21a22','#0f6fb0','#e09a10','#158a6a','#c2337a'));z=1.9;V=[(0,0,z+.45)]+[(1.05*cos(2*pi*i/n_),1.05*sin(2*pi*i/n_),z) for i in range(n_)];me=mesh('parasol',V,[(0,1+i,1+(i+1)%n_) for i in range(n_)],[mat(c1,.7),toile]);me.polygons.foreach_set('material_index',[i%2 for i in range(n_)]);pose(me,(x,y,0),(0,0,random.random()));boite((x,y,1),(.07,.07,2),acier,0,.01)
    m=mat(random.choice(('#e8e2d4','#2d86b8','#e4b23c','#d4577a')),.9);x+=1.2;boite((x,y-.5,.04),(.75,1.6,.05),m,.1,.02)
    if random.random()<.7:c_=PE[0] or (gens(x+1.0,y+.5),PE[0])[1];pose(random.choice(c_[0]),(x,y-.5,.17),(0,0,.1),(.17,.45,.12));pose(random.choice(c_[0]),(x,y+.08,.2),(0,0,0),.14)
def mer():   # la mer en haut, avec son ecume
    X=np.linspace(-46,46,230);y0=np.array([25-1.9-.55*sin(x*.21)-.35*sin(x*.53+1) for x in X])
    for i,x in enumerate(X):
        b=[y for y in np.linspace(20,26,40) if dist((x,y))[0]<D+1.9];y0[i]=max(y0[i],(max(b)+.1) if b else -99)
    g=np.exp(-(np.arange(-8,9)/4.)**2);g/=g.sum();y0=np.convolve(np.pad(y0,8,mode='edge'),g,'valid')+.15
    for dy,z,m in((-.75,.012,mat('#a98a58',.45)),(-.05,.018,mat('#e9f3f3',.6)),(.16,.024,mat('#4cbcc0',.05,coat=1,bruit=.15,ech=1,relief=.3)),(.95,.03,mat('#1590a8',.05,coat=1,bruit=.25,ech=.7,relief=.4))):
        V=[];F=[]
        for i,x in enumerate(X):V+=[(x,y0[i]+dy+.1*sin(x*1.7+dy*9),z),(x,30,z)]
        for i in range(1,len(X)):F.append((2*i-2,2*i,2*i+1,2*i-1))
        pose(mesh('mer',V,F,m))
    for i in range(0,len(X),2):
        for y in np.arange(y0[i]-.6,27,.8):PRIS.append((X[i],y,.7))
    return X,y0
def bateau(x,y,a,m):
    V=[(1.9*cos(q)*(1 if cos(q)>0 else .8),.62*sin(q)*(1 if cos(q)<.2 else (1-cos(q)**2*.35)),z) for z in(.1,.5) for q in np.linspace(0,2*pi,40,endpoint=False)];F=[(i,(i+1)%40,40+(i+1)%40,40+i) for i in range(40)]+[tuple(range(40,80))];pose(mesh('coque',V,F,m),(x,y,0),(0,0,a));w=lambda u,v:(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a));boite((*w(-.1,0),.54),(2.1,.72,.06),bois,a,.05);boite((*w(.35,0),.75),(.12,.8,.35),mat('#0a0d14',.05,coat=1),a,.03);boite((*w(-.5,0),.68),(.35,.7,.22),blanc,a,.05)
def cabanes(cx,cy):
    for i,h in enumerate(('#c21a22','#1272b0','#dd9c14','#168a68','#c2407c')):
        x=cx-3.2+i*1.6;m=mat(h,.6);boite((x,cy,.8),(1.3,1.5,1.6),mat('#efe9dc',.7),0,.03)
        for s in(1,-1):boite((x+s*.36,cy,1.85),(.88,1.8,.07),m,0,.02,(0,s*.62,0))
        boite((x,cy-1.1,.05),(1.1,.6,.1),bois,0,.02)
def chateau(x,y):
    m=mat('#c49a56',.95,bruit=.15,ech=6,relief=.4);boite((x,y,.2),(1.3,1.3,.4),m,.2,.05);c_=prim('cylinder',m,vertices=18,radius=.24,depth=.9)
    for a in(.98,2.55,4.12,5.7):pose(c_,(x+.85*cos(a),y+.85*sin(a),.45))
    pose(c_,(x,y,.6),(0,0,0),(1.3,1.3,1.1));boite((x,y,1.3),(.05,.05,.7),bois,0,.01);boite((x+.22,y,1.55),(.4,.03,.22),rouge,0,.01)
def r_plage():
    mer()
    q=coin(230,150,(420,500)) or coin(170,120,(1000,300))
    if q:etang(*q,3.9)
    for v in((900,690),(1250,690),(300,690)):mettre(cabanes,150,62,v,marge=12)
    en(tribune,190,52,(800,700),190,4,marge=12)
    b=[mat(h,.35,coat=.8) for h in('#e9e6df','#b81a20','#1272b0')]
    X=[-37,-20,8,24,38]
    for i,x in enumerate(X):
        if dist((x,25.2))[0]>D+3:bateau(x,24.1+random.uniform(0,.5),random.uniform(-.25,.25),b[i%3])
    for _ in range(46):mettre(parasol,58,52,(random.uniform(0,1600),random.uniform(0,900)),marge=12)
    for _ in range(9):mettre(chateau,42,42,(random.uniform(0,1600),random.uniform(0,900)),marge=12)
    for v in((760,520),(1200,320),(480,300)):mettre(lambda x,y:[boite((x-.8+i*.55,y,.08),(.42,1.9,.1),mat(h,.3,coat=1),.08*i,.05) for i,h in enumerate(('#c21a22','#e0a214','#1272b0','#168a68'))],56,50,v,marge=12)
def mine(cx,cy):
    ba=mat('#6a4a30',.8,bruit=.25,ech=5);ra=mat('#8f8a86',.35,1)
    for i in range(11):boite((cx-3.4+i*.68,cy-1.0,.05),(.22,1.3,.08),ba,0,.02)
    for s in(1,-1):boite((cx,cy-1.0+s*.42,.12),(7.4,.09,.1),ra,0,.02)
    for x,h in((-1.9,'#d9a044'),(.1,'#4aa3b8'),(2.1,'#d9a044')):
        boite((cx+x,cy-1.0,.5),(1.35,.95,.6),mat('#4a4c55',.45,.7),0,.06);g=prim('ico_sphere',mat(h,.25,.6 if h[1]=='d' else 0,coat=1),subdivisions=1,radius=.17);g.polygons.foreach_set('use_smooth',[False]*len(g.polygons))
        for _ in range(13):pose(g,(cx+x+random.uniform(-.45,.45),cy-1+random.uniform(-.28,.28),.85),(random.random()*3,random.random()*3,0))
    boite((cx+.4,cy+.9,.8),(4.2,1.7,1.6),ba,0,.03)
    for s in(1,-1):
        for i in range(8):boite((cx+.4-1.93+i*.55,cy+.9+s*.5,1.88),(.53,1.2,.07),mat(random.choice(('#6a4a30','#7a5636','#5c3f28')),.8),0,.02,(-s*.42,0,0))
def r_canyon():
    for l,v in((250,(1230,560)),(210,(330,400)),(180,(1200,320)),(170,(780,250)),(150,(560,480)),(150,(1130,560)),(130,(960,560)),(120,(660,690)),(120,(60,60)),(120,(800,60)),(120,(1540,60)),(110,(1550,820))):mettre(lambda x,y:mesa(x,y,l/E*.40,random.uniform(2.6,4.2),random.randint(6,8)),l,l,v,marge=14)
    mettre(mine,150,82,(950,640),marge=12);mettre(mine,150,82,(400,480),marge=12);en(tribune,190,52,(640,700),190,4,marge=12)
    for v in((900,300),(300,320)):mettre(lambda x,y:auto(x,y,mat('#8a5a24',.6),random.uniform(-.4,.4)),60,44,v,marge=12)
    for _ in range(12):mettre(rocher,48,48,(random.uniform(0,1600),random.uniform(0,900)),marge=16)
REPERES=dict(desert=r_desert,banquise=r_banquise,ville=r_ville,foret=r_foret,plage=r_plage,canyon=r_canyon)
PLANTES=dict(desert=(62,[cactus,cactus,palmier]),banquise=(95,[sapinneige]*5+[cristal]),ville=(46,[arbreville]),foret=(240,[sapin,sapin,sapin,arbre,automne]),plage=(74,[palmier]),canyon=(48,[cactus,cactus,lambda x,y,k:rocher(x,y,k)]))
BUI=dict(desert=(('b',26,.7),('r',60,.5)),banquise=(('r',36,.5),),ville=(('b',34,.6),),foret=(('b',80,.7),('r',44,.5)),plage=(('b',26,.7),('r',34,.5)),canyon=(('b',44,.7),('r',90,.5)))
