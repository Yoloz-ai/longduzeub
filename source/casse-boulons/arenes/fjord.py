"""Fjord en volume. Aucune image importée. Coordonnées des plateformes en unités du jeu."""
from pathlib import Path
import sys,math,random
import bpy,numpy as np
from math import sin,cos,pi
from mathutils import Vector
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'objets-3d'))
from studio import carte
dest,width,samples=sys.argv[sys.argv.index('--')+1:]
dest=Path(dest);width=int(width)
S=bpy.context.scene
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
S.render.engine='CYCLES';carte(S)
S.cycles.samples=int(samples);S.cycles.use_denoising=True;S.cycles.max_bounces=5
S.render.resolution_x=width;S.render.resolution_y=int(width*.65)
S.render.resolution_percentage=100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.44,.83,1)
S.world.node_tree.nodes.get('Background').inputs[1].default_value=.58
random.seed(643);u=random.uniform;np.random.seed(934)
def obj(name,d):
 o=bpy.data.objects.new(name,d);S.collection.objects.link(o);return o
cam=obj('Vue du jeu',bpy.data.cameras.new('Vue'));S.camera=cam
a=.151;cs=cos(a);sn=sin(a)
cam.data.type='ORTHO';cam.data.ortho_scale=20;cam.data.clip_end=160
cam.location=(8,-48*cs,4.76/cs+48*sn);cam.rotation_euler=(pi/2-a,0,0)
def rgb(code):return tuple((k/255)**2.2 for k in bytes.fromhex(code))+(1,)
def mk(name,col,rough=.52,metal=0,emit=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=rgb(col);p['Roughness'].default_value=rough;p['Metallic'].default_value=metal
 if emit:p['Emission Color'].default_value=rgb(col);p['Emission Strength'].default_value=emit
 return m
def terrain(name,c0,c1,freq,bump,colors=None,rough=.55,ratio=1):
 m=mk(name,c0,rough)
 nt=m.node_tree;new=nt.nodes.new;link=nt.links.new;p=nt.nodes.get('Principled BSDF').inputs
 tex=new('ShaderNodeTexCoord');vec=new('ShaderNodeVectorMath');vec.operation='MULTIPLY';vec.inputs[1].default_value=(1,1,ratio);link(tex.outputs['Object'],vec.inputs[0])
 noise=new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=freq;noise.inputs['Detail'].default_value=6;noise.inputs['Roughness'].default_value=.62;link(vec.outputs[0],noise.inputs[0])
 ramp=new('ShaderNodeValToRGB');e=ramp.color_ramp.elements;e[0].position=.25;e[1].position=.77;e[0].color=rgb(c0);e[1].color=rgb(c1);link(noise.outputs[0],ramp.inputs[0])
 col=ramp.outputs[0]
 if colors:
  geom=new('ShaderNodeNewGeometry');sep=new('ShaderNodeSeparateXYZ');link(geom.outputs['Normal'],sep.inputs[0])
  add=new('ShaderNodeMath');add.operation='MULTIPLY_ADD';add.inputs[1].default_value=.54;link(noise.outputs[0],add.inputs[0]);link(sep.outputs[2],add.inputs[2])
  smooth=new('ShaderNodeMapRange');smooth.inputs[1].default_value=colors[1];smooth.inputs[2].default_value=colors[1]+.14;link(add.outputs[0],smooth.inputs[0])
  mix=new('ShaderNodeMixRGB');link(smooth.outputs[0],mix.inputs[0]);link(col,mix.inputs[1]);mix.inputs[2].default_value=rgb(colors[0]);col=mix.outputs[0]
 link(col,p['Base Color'])
 b=new('ShaderNodeBump');b.inputs['Strength'].default_value=.48;b.inputs['Distance'].default_value=bump;link(noise.outputs[0],b.inputs['Height']);link(b.outputs[0],p['Normal'])
 # Brume alpine selon la distance réelle à la caméra.
 depth=new('ShaderNodeCameraData');haze=new('ShaderNodeMapRange')
 haze.inputs[1].default_value=49;haze.inputs[2].default_value=74;haze.inputs[4].default_value=.84
 link(depth.outputs['View Z Depth'],haze.inputs[0])
 shader=new('ShaderNodeMixShader');mist=new('ShaderNodeEmission');mist.inputs[0].default_value=(.105,.255,.46,1)
 link(haze.outputs[0],shader.inputs[0]);link(nt.nodes.get('Principled BSDF').outputs[0],shader.inputs[1]);link(mist.outputs[0],shader.inputs[2])
 link(shader.outputs[0],nt.nodes['Material Output'].inputs[0])
 return m
def mesh(name,v,f,m,smooth=False):
 d=bpy.data.meshes.new(name);d.from_pydata(v,[],f);d.update();d.materials.append(m)
 if smooth:d.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
 return obj(name,d)
def grid(name,x,y,z,m,smooth=True):
 h,w=x.shape;v=np.stack((x,y,z),axis=2).astype('f')*.01
 i=np.arange(h*w,dtype=np.int32).reshape(h,w)[:-1,:-1].ravel()
 f=np.stack([i,i+1,i+1+w,i+w],axis=1)
 d=bpy.data.meshes.new(name);d.vertices.add(w*h);d.vertices.foreach_set('co',v.ravel());d.loops.add(f.size);d.loops.foreach_set('vertex_index',f.ravel());d.polygons.add(len(f));d.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype=np.int32));d.update()
 d.materials.append(m);d.polygons.foreach_set('use_smooth',np.full(len(f),smooth,dtype=bool))
 return obj(name,d)
def noise(x,y):
 i=np.floor(x).astype(int);j=np.floor(y).astype(int);p=x-i;q=y-j;p=p*p*(3-2*p);q=q*q*(3-2*q)
 def h(i,j):return (np.sin(127.1*i+311.7*j)*43758.5453%1)*2-1
 return (1-q)*((1-p)*h(i,j)+p*h(i+1,j))+q*((1-p)*h(i,j+1)+p*h(i+1,j+1))
def fb(x,y,n=6):
 return sum(noise(x*2**i,y*2**i)*.49**i for i in range(n))
def sun(rot,c,power):
 d=bpy.data.lights.new('Soleil','SUN');d.color=rgb(c)[:3];d.energy=power;d.angle=.12;o=obj('Soleil',d);o.rotation_euler=rot
sun((.58,-.86,-.15),'ffe8cd',3.3)
sun((-.71,.93,.1),'8beeff',2.4)
def lamp(x,y,z,c,power,r):
 l=bpy.data.lights.new('Feu','POINT');l.energy=power;l.color=rgb(c)[:3];l.shadow_soft_size=r*.01
 o=obj('Feu',l);o.location=(x*.01,y*.01,z*.01)
# Ciel nocturne avec rideaux d'aurore en dégradé de couleurs aux sommets
def ciel():
 x,z=np.meshgrid(np.linspace(-400,2000,600),np.linspace(-850,950,500));y=x*0+4550
 o=grid('Ciel',x,y,z,mk('Aurore','101833'))
 m=o.data.materials[0];nt=m.node_tree;attr=nt.nodes.new('ShaderNodeAttribute');attr.attribute_name='Ciel'
 em=nt.nodes.new('ShaderNodeEmission');nt.links.new(attr.outputs[0],em.inputs[0]);nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
 t=np.clip((z+120)/571,0,1)
 C=np.array([.08,.24,.51])+(np.array([.006,.018,.088])-np.array([.08,.24,.51]))*t[:,:,None]**.57
 for phase in [0,2.7]:
  line=-5+phase*85+76*np.sin(x*.005+phase)+37*np.sin(x*.012+phase)+11*fb(x/93,phase+0*x)
  a=z-line
  f=np.exp(-np.maximum(a,0)/65-np.maximum(-a,0)/13)*(.49+.22*fb(x/14+z/750,phase+.1+x*0))
  C+=np.maximum(0,f[:,:,None])*np.array([.015,.83,.57])
 C+=np.clip(1-abs(z[:,:,None]-110)/180,0,1)*np.array([.08,.07,.17])
 buf=np.concatenate([C,np.ones((*x.shape,1))],axis=2).astype('f')
 o.data.attributes.new('Ciel','FLOAT_COLOR','POINT').data.foreach_set('color',buf.ravel())
 o.visible_shadow=False
ciel()
def montagne(depth,peaks,col,tint,snow,threshold):
 x,y=np.meshgrid(np.linspace(-480,2080,620),np.linspace(depth-533,depth+410,245))
 z=x*0
 for X,Z,r in peaks:
  k=np.sqrt((x-X)**2+((y-depth)*.89)**2)
  z=np.maximum(z,Z*np.clip(1-k/r,0,1)**1.12)
 z+=np.clip(z/120,0,1)*(fb(x/122+depth,y/175)*54-27*abs(fb(x/33,y/65)))+fb(x/101,y/109)*14
 m=terrain('Schiste',col,tint,6,.067,(snow,threshold))
 grid('Crêtes',x,y,z,m)
montagne(3200,[(62,329,481),(321,283,394),(613,285,367),(926,220,584),(1110,286,448),(1450,377,556)],'516591','91bad7','fff3f8',.91)
montagne(2410,[(-35,477,567),(231,296,473),(468,362,396),(750,207,396),(1201,362,544),(1590,480,451)],'254369','678ba5','c8e3f7',.96)
montagne(1540,[(0,564,522),(317,302,441),(679,121,370),(972,155,345),(1331,256,416),(1577,547,550)],'182842','31647c','a9d8ec',.98)
# Eau réelle éclairée et réfléchissante.
water=terrain('Mer','062544','11677c',3,.023,None,.135,1)
wp=water.node_tree.nodes.get('Principled BSDF').inputs;wp['Metallic'].default_value=.42;wp['IOR'].default_value=1.333
x,y=np.meshgrid(np.linspace(-400,2000,600),np.linspace(-1650,3200,1050))
z=1.1*fb(x/104,y/22,4)+.48*fb(x/23,y/12,3)
grid('Fjord',x,y,z,water)
snow=terrain('Poudreuse','9ebacf','f7fbff',9,.019)
ice=terrain('Glace vive','092440','60d6eb',3,.052,('ceefff',.94),.25,.48)
stone=terrain('Gneiss','0b172a','476383',4,.086,('c3d6e8',.95),.54,1.7)
def roche(x0,y0,z0,w,h,d,m,offset=0):
 # Forme irrégulière fermée, corniche en dévers et strates érodées.
 N=117 if h>80 else 30
 t,v=np.meshgrid(np.linspace(-pi,pi,N),np.linspace(0,1,50 if h>80 else 9))
 c=np.cos(t);s=np.sin(t)
 X=np.sign(c)*abs(c)**.66;Y=np.sign(s)*abs(s)**.66
 n=fb(X*4+offset+Y*2,v*3.1+offset)
 r=1+.12*n+.024*np.sin(29*v+X*3)+.03*(1-v)**3+.08*np.sin(pi*v)
 if m==ice and h>80:r*=.48+.52*v**.57
 r-=.12*np.maximum(0,1-((1-v)*10)**.5)
 x=x0+w*.5*r*X;y=y0+d*.5*r*Y;z=z0+h*v+np.minimum(v,1-v)*h*.07*n
 grid('Éperon',x,y,z,m,False)
 t,v=np.meshgrid(np.linspace(-pi,pi,N),np.linspace(.001,1,18 if h>80 else 7))
 c=np.cos(t);s=np.sin(t);X=np.sign(c)*abs(c)**.66;Y=np.sign(s)*abs(s)**.66
 n=fb(X*4+offset+Y*2,3.1+offset)
 r=v*(1+.082*n)
 x=x0+w*.5*r*X;y=y0+d*.5*r*Y;z=z0+h+2.6*fb(x/51,y/38)-8*v**12+4
 if m==stone and h>80:return
 grid('Neige soufflée',x[::-1],y[::-1],z[::-1],snow)
for sign in [-1,1]:
 for j in range(5):
  x=800+sign*(680+j*49);y=u(565,960);h=138+(j/12)**1.55*408+u(-43,41)
  roche(x,y,-65,u(156,284),h+65,u(189,350),stone,j+23)
for i in range(29):
 x=u(-210,1810);y=u(-590,760)
 roche(x,y,-27,u(12,118),u(22,31),u(16,87),ice,i)

def ridge(front,pts,m,seed,amp):
 # Banc rocheux continu. Le profil passe par les ancrages des corniches.
 x,t=np.meshgrid(np.linspace(-310,1910,840),np.linspace(0,1,160))
 N=fb(x/127+seed,t*4.4);W=fb(x/45+seed,t*1.72)
 X=x+14*N+5*W
 Y=front+amp*(1.9*t**6+.36*N+.15*W-.56*(1-t)**3)+21*fb(x/325+seed,t*2)
 H=np.interp(X,[v[0] for v in pts],[v[1] for v in pts])+N*22+W*16
 Z=-105+(H+105)*t+5*N
 grid('Cirque glaciaire',X,Y,Z,m)
ridge(1040,[(-310,353),(162,309),(365,160),(600,91),(812,284),(1018,96),(1367,250),(1910,426)],stone,37,110)
ridge(559,[(-310,455),(139,320),(347,198),(560,257),(682,345),(740,465),(837,465),(972,325),(1152,231),(1489,329),(1910,536)],stone,84,86)
ridge(339,[(-310,336),(210,313),(369,154),(485,273),(565,339),(635,320),(759,188),(880,214),(979,305),(1040,344),(1118,272),(1181,169),(1386,303),(1910,382)],stone,39,69)
ridge(178,[(-310,559),(87,397),(145,373),(268,381),(338,361),(381,317),(531,91),(603,-30),(971,-83),(1070,155),(1251,333),(1394,379),(1527,399),(1910,517)],stone,17,76)
def spike(x,y,z,r,h,m):
 n=7
 v=[((x+r*k*cos(i*2*pi/n))/100,(y+r*k*sin(i*2*pi/n))/100,(z-h*frac)/100) for k,frac in [(1,0),(.62,.27),(.065,1)] for i in range(n)]
 mesh('Stalactite',v,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(2) for i in range(n)],m)
def shelf(x,y,w,depth,bottom,height,seed):
 top=(826-y-depth*sn-4)/cs
 for j in range(6 if y>500 else 0):
  dx=(j-2.5)*w*.116
  z=top-u(49,92)-abs(dx)*.17
  roche(x+dx,depth+39,-80,w*u(.27,.42),z+80,u(137,197),stone,seed+j)
 roche(x,depth,top-height,w*.98,height,115,ice,seed)
 for j in range(int(w/6)):
  dx=u(-.45,.45)*w
  spike(x+dx,depth-57+abs(dx/w)**3*64+u(-4,5),top-3,u(1,5),u(12,48)*(1 if j%5 else 1.77),icicle)
icicle=terrain('Glaçons','2a6787','9ee9ff',5,.01,None,.19)
for f in [-1,1]:
 shelf(800+567*f,340,310,191,0,124,71+f)
 shelf(800+238*f,371,186,289,0,118,19+f)
 shelf(800+453.5*f,588,411,4,0,157,31+f)
shelf(800,208,212,532,0,125,98)
shelf(800,587,244,-50,0,166,63)
# Sentinelles taillées dans la falaise, détachées par le contre-jour des brasiers.
gold=terrain('Bronze martelé','734023','e2af5a',9,.019,None,.33)
gold.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.58
granite=terrain('Granite bleu','203952','65869c',3,.036,('b4daef',1),.57)
onyx=mk('Faille','0b1c34')
light=mk('Opale','64efff',.19,.1,2.1)
hot=mk('Braise','ff741f',.25,0,6)
def taille(cx,cy,cz,pts,depth,m,bev=2):
 n=len(pts)
 p=[((cx+x)/100,(cy+v)/100,(cz+z)/100) for v in [-depth,0] for x,z in pts]
 if sum(x*z1-z*x1 for (x,z),(x1,z1) in zip(pts,pts[1:]+pts[:1]))<0:p=p[:n][::-1]+p[n:][::-1]
 o=mesh(m.name,p,[list(range(n)),list(reversed(range(n,n*2)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],m)
 b=o.modifiers.new('Biseau','BEVEL');b.width=bev*.01;b.segments=3;b.harden_normals=True
 o.modifiers.new('Normales','WEIGHTED_NORMAL')
def tube(path,r,m):
 c=bpy.data.curves.new(m.name,'CURVE');c.dimensions='3D';c.bevel_depth=r*.01;c.bevel_resolution=3;c.resolution_u=4
 s=c.splines.new('BEZIER');s.bezier_points.add(len(path)-1)
 for p,(x,y,z,k) in zip(s.bezier_points,path):
  p.co=(x*.01,y*.01,z*.01);p.radius=k;p.handle_left_type=p.handle_right_type='AUTO'
 c.materials.append(m);obj(m.name,c)
def diamant(x,y,z,w,h,m):
 taille(x,y,z,[(0,h),(w,0),(0,-h),(-w,0)],8,m,1.3)
def gardien(x,y,z):
 def face(pts,d,m=granite,b=5):taille(x,y,z,pts,d,m,b)
 face([(-99,96),(-92,-48),(-46,-108),(0,-140),(55,-110),(99,-32),(93,108)],78)
 for f in [-1,1]:
  def side(pts,d,m=granite,b=4):face([(f*a,h) for a,h in pts],d,m,b)
  side([(8,24),(80,36),(74,-5),(31,-12)],86,onyx)
  side([(20,10),(60,19),(52,8),(33,4)],90,light,2)
  side([(10,46),(90,68),(81,26),(14,10)],106)
  side([(26,-12),(78,7),(89,-37),(61,-72),(33,-46)],98)
  side([(4,-37),(35,-30),(68,-60),(92,-123),(54,-103),(12,-59)],111)
  side([(0,-64),(37,-87),(49,-154),(9,-227)],98)
  side([(49,-77),(83,-107),(80,-162),(48,-195)],81)
  side([(91,81),(132,50),(140,-41),(109,-86),(79,12)],61)
  side([(24,-102),(73,-122),(73,-136),(26,-118)],109,gold)
  side([(84,110),(145,144),(167,208),(176,175),(160,117),(90,74)],55)
 face([(-15,37),(12,37),(23,-32),(0,-46),(-22,-32)],124)
 face([(-123,58),(118,58),(118,119),(0,154),(-118,119)],107)
 face([(-124,67),(124,67),(122,74),(-124,74)],111,gold,2)
 face([(-117,118),(0,154),(117,118),(111,131),(0,168),(-117,129)],112,snow,4)
 for w,h,m,d in [(45,63,granite,116),(32,47,gold,124),(23,34,onyx,132),(12,21,light,140)]:diamant(x,y-d,z+93,w,h,m)
 lamp(x,y-160,z+93,'49dfff',43,29)
for f in [-1,1]:
 gardien(800+f*670,432,510)
 for j in range(0):
  x=800+f*(357+j*15);y=110+j*15;z=274+j*5
  taille(x,y,z,[(-22,0),(22,0),(26,16),(-26,16)],43,gold)
  for k in range(8):
   dx=u(-14,14);h=u(27,58)
   taille(x+dx,y-34,z,[(-6,13),(4,12),(dx*.45,h)],6,hot)
  lamp(x,y-65,z+32,'ff7626',115,34)
for x,y,w,d in [(233,340,310,191),(1367,340,310,191),(562,371,186,289),(1038,371,186,289),(800,208,212,532),(800,587,244,-50),(346.5,588,411,4),(1253.5,588,411,4)]:
 z=(826-y-d*sn-4)/cs-49;Y=d-87
 if w==186:
  for s in [-1,1]:
   tube([(x+s*17,Y-5,z+16,1),(x,Y-5,z,1),(x+s*16,Y-5,z-15,1)],2,light)
  tube([(x,Y-6,z+27,1),(x,Y-6,z-27,1)],2,light)
  continue
 if w>350:
  # Les défenses convergent vers le médaillon de bronze.
  for f in [-1,1]:
   tube([(x+f*a,Y+b,z+c,k) for a,b,c,k in [(13,3,0,1.3),(34,0,-36,1),(82,2,-44,.83),(114,7,-20,.56),(111,18,8,.03)]],9,snow)
 if y==340:continue
 for size,delta,m in [(1.15,0,onyx),(1,7,gold),(.75,13,granite),(.39,20,light)]:
  diamant(x,Y-delta,z,18*size,26*size,m)
 for f in [-1,1]:
  tube([(x+f*p*w,Y+o,z+h,k) for p,h,o,k in [(.04,0,0,1),(.18,7,5,.95),(.33,3,11,.83),(.436,20,36,.25)]],3,gold)
 lamp(x,Y-34,z,'49e8ff',17,12)
S.render.filepath=str(dest/'fjord.png')
if width>=2400:
 bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Fjord.blend'))
bpy.ops.render.render(write_still=True)