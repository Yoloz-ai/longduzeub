# Les icônes animées du menu : la vraie scène 3D de chaque jeu, avec un geste à elle (le volant tourne, le nez s'allonge…).
#   STYLE=laque python animer.py undercover course …      -> out/<style>/anim/<jeu>/00.png …  puis  python animer.py ranger
# Le geste part de la pose de la photo et y revient : l'image animée se pose exactement sur la photo du menu, à la même place.
# Seule la zone de l'objet est calculée (ZONE, en parts de la photo). « ranger » assemble des webp animés dans out/<style>/anim/<jeu>.webp.
import sys,os,glob
ARGS=sys.argv[1:];sys.argv=['petits.py','photos']
from math import sin,cos,pi,radians as R
L_,H_,SP=520,1127,int(os.environ.get('SP','14'));ZONE=(.03,.60)   # haut et bas de la zone animée
N=16   # une image de plus que ce nombre pour chaque moitié du geste
ALLER=list(range(N+1));VA=[N//2]+list(range(N//2+1,N+1))+list(range(N-1,-1,-1))+list(range(1,N//2));SAUT=ALLER+ALLER[-2:0:-1]
DOUX='doux';BAL='balance'
def anime():
    import bpy
    from mathutils import Vector
    import petits as T
    O=T.A.O
    def pivote(items,p):
        e=bpy.data.objects.new('pv',None);bpy.context.scene.collection.objects.link(e);par=items[0].parent;e.parent=par;e.location=p
        for o in items:o.parent=e;o.location=o.location-Vector(p)
        return e
    def tout(p=(0,0,0)):   # toute la pièce, autour d'un point de son propre repère
        G=[o for o in O if o.parent is None][-1];return G,pivote([o for o in O if o.parent==G],p)
    def tourne(o,x=0,y=0,z=0):o.delta_rotation_euler=(R(x),R(y),R(z))
    def va(o,x=0,y=0,z=0):o.delta_location=(x,y,z)
    def undercover():
        h=pivote(O[0:2],(0,.5,1.7));g=tout()[1]
        return DOUX,lambda u,k:(va(h,0,0,.34*u),tourne(h,-16*u,6*u,10*u),tourne(g,0,0,-8*u))
    def fugitif():
        a=pivote(O[0:3],(0,0,.35));r=O[3:5]
        def f(u,k):
            va(a,0,0,.55*u);tourne(a,0,0,28*u)
            for i,o in enumerate(r):o.delta_scale=(1+.2*u*(i+1),1+.2*u*(i+1),1)
        return DOUX,f
    def loup():
        g=[o for o in O if o.type=='EMPTY'][0];p=pivote([o for o in bpy.data.objects if o.parent==g],(0,.4,-.6));return BAL,lambda u,k:tourne(p,-5*u,0,13*u)
    def mission():g=tout()[1];return BAL,lambda u,k:(tourne(g,5*u,7*u,20*u),va(g,0,0,.08*(1-u*u)))
    def qui():
        t=pivote(O[3:4],tuple(O[3].location));return BAL,lambda u,k:(tourne(t,0,0,48*u),va(O[0],0,0,.3*max(0,u)**1),va(O[1],0,0,.3*max(0,-u)),va(O[2],0,0,.12*(1-abs(u))-.12))
    def braquage():p=pivote([o for o in O if o.type=='MESH' and abs(o.location.x-.1)<.001 and o.location.y<-1],(.1,-1.1,1.16));return BAL,lambda u,k:tourne(p,0,110*u,0)
    def photo():
        g=tout()[1];obj=pivote(O[6:9],(0,-.7,-.06));fl=O[4].data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'];e0=fl.default_value
        def f(u,k):va(obj,0,-.26*u,0);tourne(g,-5*u,0,12*u);fl.default_value=e0+(34*((u-.8)/.2)**2 if u>.8 else 0)
        return DOUX,f
    def tueur():g=tout()[1];return BAL,lambda u,k:(tourne(g,0,9*u,38*u),va(g,0,0,.06*(1-u*u)))
    def bac():
        a,b,c=[o for o in O if o.type=='EMPTY'][:3];return DOUX,lambda u,k:(va(a,0,0,.5*u),tourne(a,0,10*u,42*u),tourne(b,0,0,14*u),tourne(c,0,0,-20*u))
    def ordre():
        def f(u,k):
            for i,o in enumerate(O[2:8]):va(o,0,0,(.055 if i<5 else .075)*i*u);tourne(o,0,(4 if i%2 else -4)*u*(i<5),0)
        return DOUX,f
    def rafale():g=tout()[1];return BAL,lambda u,k:(tourne(g,0,7*u,36*u),va(g,0,0,.05*(1-u*u)))
    def proche():
        d=[o for o in O if o.type=='EMPTY'][0];v=d.rotation_euler.to_matrix()@Vector((0,0,1));g=tout()[1]
        return DOUX,lambda u,k:(va(d,*(v*1.0*u)),tourne(g,0,0,9*u))
    def tanks():p=pivote(O[11:18],(-.1,0,1.1));return BAL,lambda u,k:tourne(p,0,0,30*u)
    def course():g=tout()[1];return BAL,lambda u,k:tourne(g,0,62*u,0)
    def dessin():
        t=O[-1].data;c=[o for o in O if o.type=='EMPTY'][0]
        s=t.splines[0];P=[]
        from mathutils.geometry import interpolate_bezier as ib
        bpy.context.view_layer.update();b=s.bezier_points
        for i in range(len(b)-1):P+=ib(b[i].co,b[i].handle_right,b[i+1].handle_left,b[i+1].co,24)[(1 if i else 0):]
        D=[0]
        for i in range(1,len(P)):D.append(D[-1]+(P[i]-P[i-1]).length)
        t.bevel_factor_mapping_end='SPLINE'
        def f(u,k):
            v=1-.94*u;d=v*D[-1];i=max(j for j in range(len(D)) if D[j]<=d+1e-6);q=P[i];t.bevel_factor_end=v;va(c,*(q-P[-1]));tourne(c,0,5*sin(12*u),0)
        return 'ecrit',f
    def bombe():
        g=tout()[1];e=[o for o in O if o.type=='EMPTY'][1:9];s=[o for o in O if o.type=='MESH' and o.location.x>1.2][0]
        def f(u,k):
            tourne(g,0,8*u,0);s.delta_scale=(1+.25*sin(k*2.6),)*3
            for i,o in enumerate(e):o.delta_scale=(1+.5*sin(k*1.9+i*2.1),)*3;tourne(o,0,k*7,0)
        return BAL,f
    def menteur():
        n=[o for o in O if o.type=='MESH' and abs(o.location.y+1.45)<.01][0];g=tout()[1]
        return DOUX,lambda u,k:(setattr(n,'delta_scale',(1,1,1+.62*u)),va(n,0,-.62*u,0),tourne(g,0,0,14*u))
    def onde():
        a=[o for o in O if o.type=='EMPTY'][0];return BAL,lambda u,k:tourne(a,0,52*u,0)
    def telephone():
        g=tout()[1];h=[o for o in O if o.type=='EMPTY'][2];return BAL,lambda u,k:(tourne(g,0,5*u,0),tourne(h,0,5*sin(k*2.2),0),va(h,0,0,.03*sin(k*2.2)))
    def tournoi():g=tout()[1];return BAL,lambda u,k:tourne(g,0,0,55*u)
    return {'undercover':undercover,'fugitif':fugitif,'loup-garou':loup,'mission-secrete':mission,'qui-de-nous':qui,'braquage':braquage,'chasse-photo':photo,'tueur':tueur,'petit-bac':bac,'bon-ordre':ordre,'rafale':rafale,'plus-proche':proche,'tanks':tanks,'course':course,'dessin':dessin,'la-bombe':bombe,'longueur-onde':onde,'menteur':menteur,'dessin-telephone':telephone,'tournoi':tournoi}
def ordre_de(genre):
    if genre=='ecrit':return [0,N//3,2*N//3,N,N]+list(range(N-1,-1,-1))
    return VA if genre==BAL else SAUT
GENRES={g:(BAL if g in('loup-garou','mission-secrete','qui-de-nous','braquage','tueur','rafale','tanks','course','la-bombe','longueur-onde','dessin-telephone','tournoi') else 'ecrit' if g=='dessin' else DOUX) for g in ('undercover fugitif loup-garou mission-secrete qui-de-nous braquage chasse-photo tueur petit-bac bon-ordre rafale plus-proche tanks course dessin la-bombe longueur-onde menteur dessin-telephone tournoi').split()}
def ranger():
    # Un calque de la taille de la photo, transparent hors de la zone animée : il se pose dessus avec exactement le même CSS.
    from PIL import Image
    L,H=460,997;a,b=round(ZONE[0]*H),round(ZONE[1]*H);f=round(.05*H)
    m=Image.new('L',(1,H),0)
    for y in range(a,b):m.putpixel((0,y),round(255*min(1,(y-a)/f,(b-1-y)/f)))
    m=m.resize((L,H))
    for d in sorted(glob.glob('out/*/anim/*/')):
        g=os.path.basename(d[:-1]);F=[]
        for k in range(N+1):
            if os.path.exists(d+'%02d.png'%k):
                o=Image.new('RGB',(L,H));o.paste(Image.open(d+'%02d.png'%k).convert('RGB').resize((L,b-a),Image.LANCZOS),(0,a));o.putalpha(m);F.append(o)
        if len(F)<=N:continue
        l=[F[k] for k in ordre_de(GENRES[g])];t=[58]*len(l)
        if GENRES[g]=='ecrit':t=[60]*4+[120]+[80]*(N-1)+[900]
        l[0].save(d[:-1]+'.webp',save_all=True,append_images=l[1:],duration=t,loop=0,quality=60,method=4);print(d[:-1],os.path.getsize(d[:-1]+'.webp')//1024,'Ko')
if __name__=='__main__':
    if ARGS==['ranger']:ranger();sys.exit()
    import bpy
    sys.argv=['petits.py','photos','8','8','1']   # charge petits.py sans rien calculer
    import petits as T,styles as Q,time
    src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'petits.py')).read();i=src.index("        Q.JEUX['photos']=dict(");exec(src[i:src.index('\n',i)].strip(),T.__dict__)
    P2=dict(Q.JEUX['photos']);import importlib
    vrai=bpy.ops.render.render;ST=Q.ST_
    G0={n:((lambda f=f,c=c:f(c)),bg) for n,f,bg,c in T.A.G};G0['undercover']=(lambda:T.A.undercover('#241a1e'),'#7d1c3a');G0.update(P2);Q.JEUX['photos']=G0
    class Rendu:
        def render(self,**k):self.f()
    class Ops:
        def __getattr__(self,n):return RD if n=='render' else getattr(bpy.ops,n)
    class B:
        def __getattr__(self,n):return OP if n=='ops' else getattr(bpy,n)
    RD,OP=Rendu(),Ops();Q.bpy=B()
    for jeu in ARGS:
        def faire(jeu=jeu):
            S=bpy.context.scene;S.render.use_border=S.render.use_crop_to_border=True;S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=0,1,1-ZONE[1],1-ZONE[0]
            S.render.use_persistent_data=True;genre,pose=anime()[jeu]();d='out/%s/anim/%s/'%(ST,jeu);os.makedirs(d,exist_ok=True)
            ks=[int(x) for x in os.environ.get('K','').split()] or range(N+1)
            for k in ks:
                if os.path.exists(d+'%02d.png'%k) and not os.environ.get('K'):continue
                u=-cos(pi*k/N) if genre==BAL else (1-cos(pi*k/N))/2 if genre==DOUX else k/N
                pose(u,k);t=time.time();S.render.filepath=os.path.abspath(d+'%02d.png'%k);vrai(write_still=True);print('IMG',jeu,k,round(time.time()-t,1),flush=True)
        RD.f=faire;nom='bombe' if jeu=='la-bombe' else jeu
        try:Q.rendre('photos',nom,L_,H_,SP)
        except Exception:
            import traceback;print('RATE',jeu);traceback.print_exc()
