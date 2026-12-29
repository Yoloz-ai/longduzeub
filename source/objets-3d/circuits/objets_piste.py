# Ce qui se pose sur la piste, vu du dessus, avec son ombre, meme soleil que circuit.py.
#   blender -b --factory-startup -P objets_piste.py       -> rendus/piste/<nom>.png, cadre de 5 unites (90 points du jeu), 400 x 400
import sys,os;ICI=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(ICI,'circuit.py'),encoding='utf8').read()
sys.argv=['x','--','prairie','400','96'];g=globals();__file__=os.path.join(ICI,'circuit.py')
exec(src[:src.index('# ---------- matieres')],g)
exec(src[src.index('# ---------- lumiere'):src.index("bpy.ops.render.render(write")],g)
import math
S.render.resolution_y=400;c.ortho_scale=5;S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
sol=pose(mesh('sol',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],mat('#55565c',.8)));sol.is_shadow_catcher=True
rouge=mat('#a8040e',.35,coat=.3);orr=mat('#e2ab52',.17,1);noir=mat('#0e0f13',.25,coat=.7);garde=set(bpy.data.objects)
def tube(P,r,m):
    k=bpy.data.curves.new('t','CURVE');k.dimensions='3D';k.bevel_depth=r;k.bevel_resolution=8;k.use_fill_caps=True;s=k.splines.new('BEZIER');s.bezier_points.add(len(P)-1)
    for b,p in zip(s.bezier_points,P):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    k.resolution_u=20;k.materials.append(m);o=bpy.data.objects.new('t',k);COL.objects.link(o);return o
def cadeau():
    boite((0,0,.75),(1.9,1.9,1.5),rouge,.18,.08);boite((0,0,1.6),(2.06,2.06,.36),rouge,.18,.07);boite((0,0,1.0),(.36,2.1,1.64),orr,.18,.03);boite((0,0,1.0),(2.1,.36,1.64),orr,.18,.03)
    for a in(.8,2.35,3.94,5.5):tube([(0,0,1.85),(.42*cos(a-.35),.42*sin(a-.35),2.2),(.78*cos(a),.78*sin(a),2.15),(.42*cos(a+.35),.42*sin(a+.35),2.0),(0,0,1.85)],.085,orr)
    pose(prim('uv_sphere',orr,radius=.17),(0,0,1.98))
def banane():
    j=mat('#f0c020',.4,coat=.4);cr=mat('#f6ecc4',.7)
    for a in(.2,1.75,3.3,4.9):
        V=[];F=[];n=14
        for i in range(n+1):
            t=i/n;r=.12+1.0*t;l=.30*(sin(pi*min(1,t*.9+.12)))**.7*(1-t**6)+.02;z=.42*(1-t)**1.6+.09*sin(t*pi)+.06
            for k in(-1,0,1):V.append((r*cos(a+t*.35)-k*l*sin(a),r*sin(a+t*.35)+k*l*cos(a),z+(.05 if k==0 else -.03)))
            if i:q=3*i;F+=[(q-3,q-2,q+1,q),(q-2,q-1,q+2,q+1)]
        o=pose(mesh('peau',V,F,j,True));m=o.modifiers.new('s','SOLIDIFY');m.thickness=.05;m=o.modifiers.new('u','SUBSURF');m.levels=m.render_levels=2
    tube([(0,0,.35),(.05,.04,.62),(.16,.08,.85)],.11,j);pose(prim('uv_sphere',mat('#5a3d18',.7),radius=.115),(.17,.085,.88))
def huile():
    h=mat('#08080b',.05,coat=1)
    A=np.linspace(0,2*pi,90,endpoint=False);r=lambda a:1.35*(1+.16*sin(3*a+.5)+.10*sin(5*a+2)+.05*sin(9*a));pose(mesh('h',[(r(a)*cos(a),r(a)*sin(a)*.85,.03) for a in A],[tuple(range(90))],h))
    t=h.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Thin Film Thickness'].default_value=420;b.inputs['Thin Film IOR'].default_value=1.45
    for x,y,s in((1.75,.75,.22),(-1.65,-.8,.17),(1.5,-1.05,.13)):pose(prim('cylinder',h,vertices=40,radius=s,depth=.02),(x,y,.03))
def accel():   # nez a droite
    boite((0,0,.06),(4.3,3.7,.12),noir,0,.05);boite((0,1.78,.1),(4.3,.1,.1),orr,0,.03);boite((0,-1.78,.1),(4.3,.1,.1),orr,0,.03)
    for k,e in((0,.25),(1,.5),(2,.9)):
        x=-1.45+k*1.15;pose(mesh('v',[(x-.35,1.3,.14),(x+.2,1.3,.14),(x+1.05,0,.14),(x+.2,-1.3,.14),(x-.35,-1.3,.14),(x+.5,0,.14)],[(5,2,1,0),(4,3,2,5)],mat('#ff7a08',.5,emit=e)))
def tremplin():   # nez a droite : une rampe de bois et de metal, plus haute du cote du nez
    n=9;L=3.8;l=4.1;H=.95;pe=-math.atan(H/L)
    for i in range(n):
        x=-L/2+(i+.5)*L/n;boite((x,0,.1+(x+L/2)/L*H),(L/n*.93,l,.12),bo[i%3],0,.03,(0,pe,0))
    for s in(1,-1):boite((0,s*(l/2+.02),.16+H/2),(L*1.02,.16,.22),orr,0,.04,(0,pe,0))
    boite((L/2+.02,0,.08+H/2),(.12,l,H+.1),noir,0,.02)
    for k in range(8):y=-l/2+(k+.5)*l/8;boite((L/2-.18,y,.2+H*(1-.18/L)),(.3,l/8,.05),rouge if k%2 else bl,0,0,(0,pe,0))
    z=lambda q:.185+(q+L/2)/L*H
    for k in range(3):
        x=-1.45+k*.95;V=[(x-.35,1.25),(x+.1,1.25),(x+.85,0),(x+.1,-1.25),(x-.35,-1.25),(x+.4,0)];pose(mesh('v',[(a,b,z(a)) for a,b in V],[(5,2,1,0),(4,3,2,5)],bl))
bo=[mat(h,.6,coat=.2,bruit=.2,ech=5) for h in('#a86a34','#9a5e2c','#b5763e')];bl=mat('#f0ece2',.45,coat=.3)
for nom,f in [(k,g[k]) for k in os.environ.get('SEULS','cadeau,banane,huile,accel,tremplin').split(',')]:
    for o in [o for o in bpy.data.objects if o not in garde]:bpy.data.objects.remove(o)
    _c.clear();f()
    if nom=='cadeau':   # plus bas : l'ombre reste courte
        for o in [o for o in bpy.data.objects if o not in garde]:o.scale.z*=.45;o.location.z*=.45
    sol.hide_render=nom=='tremplin'   # le jeu tourne le tremplin : il pose lui-meme son ombre
    S.render.filepath=os.path.join(ICI,'rendus','piste',nom+'.png');bpy.ops.render.render(write_still=True);print('SORTIE',nom)
