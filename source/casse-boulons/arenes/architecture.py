"""Décors originaux, Blender 5.3 -b -t 6 -P architecture.py -- SORTIE ECHELLE ECHANTILLONS CARTE..."""
import bpy, sys, random, math
from math import sin,cos,pi,sqrt
from mathutils import Vector
from pathlib import Path
out, scale, samples, *maps = sys.argv[sys.argv.index('--')+1:]
out=Path(out)
out.mkdir(parents=True,exist_ok=True)
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'objets-3d'))
from studio import carte
S=bpy.context.scene
S.render.engine='CYCLES'
carte(S)
S.cycles.samples=int(samples)
S.cycles.use_denoising=True
S.cycles.max_bounces=4
S.cycles.use_auto_tile=False
S.render.film_transparent=True
S.render.resolution_x=int(1600*float(scale))
S.render.resolution_y=int(900*float(scale))
S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.world.use_nodes=True
S.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.39,.62,1)
def obj(name,data):
 o=bpy.data.objects.new(name,data)
 S.collection.objects.link(o)
 return o
def light(pos,rgb,power,size):
 d=bpy.data.lights.new('Softbox','AREA')
 d.energy=power;d.color=rgb;d.shape='DISK';d.size=size
 o=obj('Softbox',d);o.location=pos;o.rotation_euler=(Vector((800,-450,0))-o.location).to_track_quat('-Z','Y').to_euler()
def mat(name,c,rough=.4,metal=0,grain=0,emit=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');p=bs.inputs
 rgb=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
 p['Base Color'].default_value=rgb;p['Roughness'].default_value=rough;p['Metallic'].default_value=metal
 if emit:p['Emission Color'].default_value=rgb;p['Emission Strength'].default_value=emit
 if grain:
  noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=grain;noise.inputs['Detail'].default_value=4
  tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],noise.inputs[0])
  bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.48;bump.inputs['Distance'].default_value=1.6
  nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs[0],p['Normal'])
  if name in ['Glace','Granite','Schiste','Obsidienne','Bois','Pin','Givre']:
   ramp=nt.nodes.new('ShaderNodeValToRGB')
   ramp.color_ramp.elements[0].position=.29;ramp.color_ramp.elements[1].position=.69
   ramp.color_ramp.elements[0].color=tuple(v*.26 for v in rgb[:3])+(1,)
   ramp.color_ramp.elements[1].color=tuple(v*1.65 for v in rgb[:3])+(1,)
   nt.links.new(noise.outputs['Fac'],ramp.inputs[0]);nt.links.new(ramp.outputs[0],p['Base Color'])
   bump.inputs['Distance'].default_value=5.1
   if name=='Glace':
    vor=nt.nodes.new('ShaderNodeTexVoronoi');vor.feature='DISTANCE_TO_EDGE';vor.inputs['Scale'].default_value=.018
    nt.links.new(tc.outputs['Object'],vor.inputs[0])
    cracks=nt.nodes.new('ShaderNodeMath');cracks.operation='LESS_THAN';cracks.inputs[1].default_value=.009
    nt.links.new(vor.outputs[0],cracks.inputs[0]);nt.links.new(cracks.outputs[0],p['Emission Strength']);p['Emission Color'].default_value=(.16,.5,.75,1)
 return m
def mesh(name,verts,faces,m,b=0):
 d=bpy.data.meshes.new(name);d.from_pydata(verts,[],faces);d.update()
 o=obj(name,d);d.materials.append(m)
 if b:
  mod=o.modifiers.new('Chanfrein','BEVEL');mod.width=b;mod.segments=3;mod.harden_normals=True
  o.modifiers.new('Normales','WEIGHTED_NORMAL')
 return o
def slab(points,z,depth,m,b=1):
 pts=list(points)
 if sum(x*v-y*u for (x,y),(u,v) in zip(pts,pts[1:]+pts[:1]))>0:pts.reverse()
 n=len(pts)
 return mesh(m.name,[(x,-y,h) for h in (z,z-depth) for x,y in pts],[list(range(n)),list(reversed(range(n,n*2)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],m,b)
def box(x,y,w,h,z,d,m,b=1):
 return slab([(x+i*w/2,y+j*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],z,d,m,b)
def disk(x,y,r,z,m,n=24,th=6):
 return slab([(x+r*cos(t*2*pi/n),y+r*sin(t*2*pi/n)) for t in range(n)],z,th,m,min(th*.35,r*.18))
def bar(x,y,X,Y,w,z,m,b=1):
 a=math.atan2(Y-y,X-x);u=-sin(a)*w/2;v=cos(a)*w/2
 return slab([(x+u,y+v),(X+u,Y+v),(X-u,Y-v),(x-u,y-v)],z,w,m,b)
def pipe(path,w,z,m):
 c=bpy.data.curves.new(m.name,'CURVE');c.dimensions='3D';c.bevel_depth=w/2;c.bevel_resolution=3;c.use_fill_caps=True
 s=c.splines.new('POLY');s.points.add(len(path)-1)
 for p,(x,y) in zip(s.points,path):p.co=(x,-y,z,1)
 c.materials.append(m);return obj(m.name,c)
def arch(x,y,r,thick,ratio,count,mats,z,a0=0,a1=pi):
 for i in range(count):
  a=a0+(a1-a0)*i/count;b=a+(a1-a0)/count-.002
  pts=[(x+rr*cos(a+(b-a)*t/5),y-rr*ratio*sin(a+(b-a)*t/5)) for rr,steps in [(r,range(6)),(r+thick,range(5,-1,-1))] for t in steps]
  slab(pts,z,40,mats[i%len(mats)],min(2,thick/4))
def rock(x,y,w,h,z,m):
 n=7;v=[]
 for j,(k,r) in enumerate([(0,.71),(.13,1),(.72,.93),(1,.68)]):
  for i in range(n):
   a=2*pi*i/n+.19
   v.append((x+w*r*cos(a)*.5+u(-3,3),-y-h*k+u(-6,6),z+w*.38*sin(a)*r+u(-5,5)))
 mesh('Basalte',v,[list(range(n)),list(reversed(range(3*n,4*n)))]+[(i+n*j,i+n*(j+1),(i+1)%n+n*(j+1),(i+1)%n+n*j) for i in range(n) for j in range(3)],m,1)
def fjord():
 ice=mat('Glace','4c99bc',.21,.22,.07)
 snow=mat('Givre','b2d8e6',.48,0,.12)
 stones=[mat('Granite',c,.38,.16,.052) for c in ('406782','31546d','4c738a','375d77')]
 for x in [347,800,1253]:
  w=152 if x==800 else 268
  for i in range(-4,5):
   h=u(245,304)-abs(i)*12
   rock(x+i*w*.122,910-h,w*.26,h,-52,random.choice(stones+[ice]))
  for i in range(-5,6):
   h=u(94,172)-abs(i)*8
   rock(x+i*w*.121,894-h,w*.17,h,3,random.choice(stones+[ice]))
 for f in [-1,1]:
  x=800+f*238
  # Les deux pierres runiques couronnent les montants.
  for i in range(6):
   y=425+32*i
   box(x,y,69,32,1,55,stones[i%4],3)
   box(x,y,39,32,5,20,stones[1],2)
  for s in [-1,1]:
   box(x+s*25,507,6,171,10,14,bronze,2)
  for y,w in [(570,85),(584,107),(600,117)]:
   box(x,y,w,16,16,60,stones[0],3);box(x,y-6,w,4,19,30,bronze)
  for i in range(6):rock(x+f*(12*i+4),u(530,577),39,255,-25,ice)
  for i in range(8):
   rock(x+f*(10*i-35),u(587,606),52,329,-46,stones[i%4])
  for j in range(8):
   X=x+f*u(-44,28);Y=u(594,634)
   rock(X,Y,23,u(101,201),10,ice)
  # Contreforts latéraux, dans l'axe des sentinelles.
  for i in range(8):
   X=800+f*(550+i*37)
   Y=360+max(0,690-abs(X-800))*.38
   rock(X,Y,78,600,-102,stones[i%4]);rock(X+14,Y+u(55,100),55,470,-26,ice if i%3==0 else stones[1])
  for i in range(5):
   X=800+f*(542+i*57)
   box(X,379,57,51,3,80,stones[i%4],4)
   box(X,359,57,9,7,90,snow,3)
  for i in range(29):
   X=800+f*u(568,815);Y=u(404,611)+(800-abs(X-800))*.38
   rock(X,Y,u(26,79),u(144,362),u(4,64),ice if i%4==0 else stones[i%4])
  for i in range(12):
   X=800+f*u(486,560);Y=u(695,793);rock(X,Y,u(19,38),212,28,ice)
 arch(800,406,202,67,.73,17,stones,0)
 arch(800,406,199,12,.73,17,[bronze],6)
 arch(800,406,212,5,.73,17,[dark],8)
 arch(800,406,252,11,.73,17,[bronze],6)
 arch(800,406,264,7,.73,17,[snow],9)
 for j in range(1,16):
  t=pi*(j+.5)/17;x=800+232*cos(t);y=406-232*.73*sin(t)
  disk(x,y,10,6,dark,4);disk(x,y,7,9,bronze,4);disk(x,y,4,11,glow,4)
 for j in range(42):
  t=u(.24,2.9);x=800+200*cos(t);y=406-200*.73*sin(t);w=u(2,6)
  slab([(x-w,y-4),(x+w,y-4),(x,y+u(7,38))],4,6,ice,.6)

import numpy as np,re,json
root=Path(__file__).resolve().parents[3]/'casse-boulons'
refs=Path(__file__).parent/'textures'
def photo(file):
 im=bpy.data.images.load(str(refs/file),check_existing=True)
 w,h=im.size
 a=np.empty(w*h*4,dtype=np.float32);im.pixels.foreach_get(a)
 return im,a.reshape(h,w,4)[::-1]
def relief(im,xx,yy,zz,material,name):
 # Maillage régulier en projection orthographique. UV fixés indépendamment de la profondeur.
 h,w=xx.shape
 v=np.stack([xx,-yy,zz],axis=2).astype('f')
 idx=np.arange(h*w,dtype=np.int32).reshape(h,w)[:-1,:-1].ravel()
 f=np.stack([idx,idx+w,idx+w+1,idx+1],axis=1)
 d=bpy.data.meshes.new(name);d.vertices.add(w*h);d.vertices.foreach_set('co',v.ravel())
 d.loops.add(f.size);d.loops.foreach_set('vertex_index',f.ravel());d.polygons.add(len(f))
 d.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype=np.int32));d.update()
 d.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
 uv=np.stack([xx/im.size[0],1-yy/im.size[1]],axis=2).reshape(-1,2).astype('f')
 d.uv_layers.new().data.foreach_set('uv',uv[f].ravel());d.materials.append(material)
 return obj(name,d)
def surface(key,back):
 im,pix=photo(key+('-fond' if back else '-sol')+'.jpg')
 W,H=im.size
 m=mat('Paysage' if back else 'Bas-relief','ffffff',.54 if back else .34,.02 if back else .14)
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');p=bs.inputs
 tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im;tex.extension='EXTEND'
 for prop in ['Base Color','Emission Color']:nt.links.new(tex.outputs[0],p[prop])
 p['Emission Strength'].default_value=.48 if back else .22
 bn=nt.nodes.new('ShaderNodeBump');bn.inputs['Strength'].default_value=.19 if back else .52;bn.inputs['Distance'].default_value=2.2
 nt.links.new(tex.outputs[0],bn.inputs['Height']);nt.links.new(bn.outputs[0],p['Normal'])
 if not back:
  mask=nt.nodes.new('ShaderNodeTexImage');mask.image=photo(key+'-masque.png')[0];nt.links.new(mask.outputs[1],p['Alpha'])
  txt=(root/'dessin.js').read_text('utf8')
  pieces=json.loads(re.search(key+r': \{ pieces: (\[\[.*?\]\])',txt).group(1))
  rects=[(x,y,x+w,y+h) for x,y,w,h,t in pieces]
 else:
  rects=[(0,0,W,H)]
 for j,(l,t,r,b) in enumerate(rects):
  step=3 if back else 2
  x,y=np.meshgrid(np.linspace(l,r,(r-l)//step+1),np.linspace(t,b,(b-t)//step+1))
  U=(x-l)/(r-l);V=(y-t)/(b-t)
  c=pix[y.astype(int).clip(0,H-1),x.astype(int).clip(0,W-1),:3]
  val=c.mean(axis=2)
  def hill(cx,cy,rx,ry):
   return np.exp(-((U-cx)/rx)**2-((V-cy)/ry)**2)
  if back:
   # Plans de profondeur, massifs, statues ou éléments architecturaux de chaque scène.
   z=105*V+120*V*(2*U-1)**2+15*val
   places={
    'banquise':[(.23,.37,.09,.16,99),(.775,.4,.09,.17,99),(.39,.27,.12,.12,47),(.19,.62,.18,.13,54),(.83,.64,.18,.13,62)],
    'lac':[(.19,.44,.114,.184,95),(.08,.16,.29,.2,90),(.538,.47,.074,.09,47),(.89,.68,.18,.14,81)],
    'canyon':[(.17,.43,.16,.116,134),(.4,.42,.18,.2,60),(.2,.82,.39,.21,85)],
    'toits':[(.843,.3,.108,.27,132),(.244,.26,.113,.069,67),(.468,.522,.068,.096,46)],
    'casse':[(.845,.46,.133,.182,135),(.101,.402,.144,.186,92),(.351,.359,.067,.097,68)],
    'volcan':[(.841,.29,.12,.15,135),(.416,.35,.15,.13,71),(.19,.66,.19,.16,87)]}
   for cx,cy,rx,ry,d in places[key]:z+=d*hill(cx,cy,rx,ry)
   if key in ['banquise','lac']:
    shore=.725 if key=='banquise' else .832
    z=np.where(V>=shore,180+(V-shore)*370+5*val+np.sin(490*V+12*U)*.6,z)
   relief(im,x,y,z,m,'Panorama sculpté')
  else:
   edge=np.minimum.reduce([U,V,1-U,1-V])
   z=14*np.tanh(edge*23)+12*val+8*hill(.5,.4,.42,.56)
   if key=='banquise':
    z+=19*hill(.5,.33,.15,.32)+9*hill(.5,.06,.5,.05)
    if j in [1,3]:z+=20*hill(.5,.47,.17,.24)
   if key in ['toits','casse']:z=val*9+13*np.tanh(edge*32)
   if key=='volcan':z+=26*hill(.5,.5,.17,.42)
   relief(im,x,y,z,m,'Façade '+str(j))
 return W,H

def joyau(x,y,w,h,gem):
 # Taille en losange à deux couronnes, serti dans une monture.
 disk(x,y,w*1.1,64,bronze,4,13)
 v=[(x+cos(i*pi/2)*w*k,-y+sin(i*pi/2)*h*k,z) for z,k in [(65,.92),(74,.63),(79,.32)] for i in range(4)]
 mesh('Taille',v,[(i+4*j,(i+1)%4+4*j,(i+1)%4+4*j+4,i+4*j+4) for j in [0,1] for i in range(4)]+[(8,9,10,11)],gem,.55)
def rivet(x,y,r):
 disk(x,y,r,57,dark,20,11);disk(x,y,.84*r,61,bronze,8,7);disk(x,y,.35*r,62,dark,6,3)
def bijoux(key):
 gem=mat('Cristal polaire','41a7df',.14,.42,0,.24)
 amber=mat('Ambre','ff882c',.19,.25,0,.8)
 if key=='banquise':
  for x,y,w,h in [(386,245,30,39),(562,833,25,32),(1308,830,24,31),(1140,596,25,34),(934,668,22,32),(695,664,16,22)]:
   joyau(x,y,w*.55,h*.55,gem)
  # Les lames suivent les coulures du bord neigeux.
  for x,y,h in [(212,190,60),(246,187,30),(579,190,41),(1020,105,73),(1064,113,28),(1373,105,55),(180,572,74),(578,572,59),(964,537,67),(1259,529,79)]:
   w=h*.094
   mesh('Pointe de glace',[(x-w,-y,42),(x+w,-y,42),(x,-y+2,57),(x+2,-y-h,52)],[(0,1,2),(0,3,1),(1,3,2),(2,3,0)],gem,.33)
 if key=='lac':
  for x,y,r in [(632,266,25),(1150,240,15),(1157,620,19)]:
   disk(x,y,r,57,bronze);disk(x,y,r*.76,61,dark);disk(x,y,r*.47,65,amber)
  for x,y in [(381,770),(421,811),(346,824)]:joyau(x,y,16,18,mat('Jade','39bf9a',.19,.34,0,.18))
 if key=='volcan':
  for x,y in [(208,172),(575,172),(933,151),(1380,151),(96,739),(679,739),(839,571),(1450,571)]:rivet(x,y,14)
  for x in [282,333,384,435,486]:
   bar(x,202,x,305,11,56,dark,3);disk(x,242,9,62,bronze,8)
 if key=='casse':
  for x,y,r in [(100,1117,31),(1288,1117,31),(966,1436,38),(121,1774,24),(1276,1774,24),(53,780,14),(705,780,14)]:rivet(x,y,r)
 if key=='canyon':
  for x,y in [(958,211),(1351,211),(345,715),(487,715),(824,1469),(1020,1469),(284,1630),(456,1630)]:rivet(x,y,11)
 if key=='toits':
  for x in [75,144,211,278,344,422,488,557,621,689]:disk(x,758,6,55,amber)
  for ang in [3.84,5.51]:
   bar(1150,670,1150+52*cos(ang),670+52*sin(ang),6,58,dark)
  disk(1150,670,9,63,bronze)
def horizon(key,W,H):
 # Éléments de premier plan du paysage aux coordonnées de l'illustration.
 sx=W/375;sy=H/250
 if key=='banquise' or key=='lac':
  ice=mat('Surface lacustre','7fc1d8' if key=='banquise' else 'ffdba0',.18,.4,0,.22)
  for j in range(57):
   x=u(0,W);y=u(.756 if key=='banquise' else .848,.99)*H
   w=u(7,75)
   slab([(x-w,y),(x,y-1),(x+w*.57,y+.15),(x-3,y+.7)],370,1,ice,0)
 if key=='banquise':
  for x,y in [(100,146),(286,146)]:
   disk(x*sx,y*sy,3,330,mat('Feu','ffb647',.28,0,0,3))
 if key=='toits':
  x,y=316*sx,80*sy
  for i in range(12):
   t=2*pi*i/12
   bar(x+16*sx*cos(t),y+16*sy*sin(t),x+18*sx*cos(t),y+18*sy*sin(t),4,310,bronze)
 if key=='canyon':
  for j in range(11):
   x=(276+j*8.6)*sx;bar(x,110*sy,x,113*sy,2,288,dark)
 if key=='casse':
  for j in range(4):
   x=(234+j*6.5)*sx;disk(x,128*sy,3,300,glow)
 if key=='volcan':
  for j in range(69):
   x=u(.63,.82)*W;y=u(.46,.79)*H
   disk(x,y,u(.5,2.1),340,glow,6)

def wheel(x,y,r,z):
 for j in range(10):
  a=j*pi/5
  bar(x,y,x+r*cos(a),y+r*sin(a),.105*r,z,bronze)
  bar(x+.92*r*cos(a),y+.92*r*sin(a),x+1.11*r*cos(a),y+1.11*r*sin(a),r*.23,z+2,dark)
 arch(x,y,r*.79,r*.2,1,16,[bronze],z+4,0,2*pi)
 disk(x,y,r*.33,z+7,dark);disk(x,y,r*.21,z+11,bronze,8)
def cables(x,y,X,Y,sag,w,m,lights=0):
 def pt(t):return x+(X-x)*t,y+(Y-y)*t+4*sag*t*(1-t)
 pipe([pt(t/50) for t in range(51)],w,-31,m)
 for i in range(lights):
  a,b=pt((i+.5)/lights)
  box(a,b+6,3,14,-27,4,dark)
  disk(a,b+16,4,-21,glow)
def jardins():
 wood=mat('Bois','7a4c34',.64,0,.12)
 rockm=[mat('Schiste',c,.57,.03,.13) for c in ['455862','584f4d','58706f']]
 green=mat('Lierre','447533',.44);lime=mat('Pousse','90a936',.4)
 water=mat('Eau','9edee0',.23,.16,0,.34)
 def vine(x,y,h):
  pipe([(x+7*sin(i*.57),y+i*h/24) for i in range(25)],2,25,green)
  for i in range(19):
   a=x+7*sin(i*.57);b=y+i*h/24
   f=(-1)**i;r=u(5,11)
   slab([(a,b),(a+f*r,b-1),(a+f*r*1.3,b+r),(a+f*2,b+6)],28,3,lime if i%3==0 else green,.8)
 for f in [-1,1]:
  def at(v):return 800+f*v
  for i in range(12):
   x=at(302+i*44)
   y=710 if i<5 else 483
   rock(x,y+u(-18,24),85,495,-76,rockm[i%3])
   rock(x+9,y+u(56,123),68,353,-18,rockm[(i+1)%3])
  for i in range(18):
   x=at(540)+u(-17,17);pipe([(x,519),(x+u(-3,3),670),(x+u(-6,6),876)],u(1.5,4),7,water)
  x=at(252)
  for d in [-1,1]:
   bar(x+d*48,294,x+d*64,938,17,4,wood,3)
   box(x+d*48,328,26,18,14,24,bronze)
  for i in range(7):
   y=335+i*86;bar(x-55,y,x+55,y+86,10,3,wood,2);bar(x+55,y,x-55,y+86,10,-8,wood,2)
  for v,y,h in [(205,292,130),(295,300,88),(449,475,144),(306,699,83),(578,507,89)]:vine(at(v),y,h)
  cables(at(480),478,at(249),297,84,5,green)
  cables(at(249),307,at(108),509,31,4,green)
 for j in range(8):
  x=800+u(-16,16);pipe([(x,555),(x+u(-4,4),710),(x+u(-5,5),865)],u(1.5,4),-12,water)
 for x in [712,888]:
  for i in range(6):
   box(x,593+i*46,64,46,-28,56,rockm[i%3],6)
  vine(x+20,580,164)
def mine():
 wood=mat('Pin','844627',.6,0,.15)
 for f in [-1,1]:
  for x,y,Y in [(800+f*470,320,952),(800+f*176,454,960)]:
   for s in [-1,1]:
    bar(x+s*56,y,x+s*73,Y,17,-15,wood,3)
    bar(x+s*56,y,x-s*64,y+133,12,-26,wood,2)
   for i in range(int((Y-y)/83)+1):
    if i>0:bar(x-63,y+83*i,x+63,y+83*(i-1),10,-24,wood,2)
    t=y+83*i;box(x,t,161,13,-4,20,wood,2)
    for s in [-1,1]:disk(x+s*(56+2*i),t,5,1,dark,8)
   wheel(x,y+80,26,5)
  cables(800+f*470,340,800+f*142,465,60,4,dark)
  cables(800+f*470,350,800+f*142,467,86,3,dark,7)
  cables(800+f*519,339,800+f*760,572,58,4,dark)
def ville():
 steel=mat('Acier bleui','35405a',.28,.6,.1)
 for f in [-1,1]:
  for x,y,Y in [(800+f*273,360,765),(800+f*35,246,553)]:
   for s in [-1,1]:
    box(x+s*32,(y+Y)/2,11,Y-y,6,16,steel,2)
    bar(x+s*51,y,x+s*32,y+69,11,7,bronze,2)
   for i in range(int((Y-y)/59)):
    a=1 if i%2 else -1
    bar(x+a*32,y+i*59,x-a*32,y+(i+1)*59,7,4,steel,1)
    disk(x+a*32,y+i*59,6,11,bronze,8)
   wheel(x,y+79,28,12)
  cables(800+f*580,410,800+f*275,362,59,3,dark,10)
  cables(800+f*286,362,800+f*66,250,51,3,dark,7)
  cables(800+f*489,419,800+f*316,593,39,2,dark)
def usine():
 orange=mat('Émail','b84e1d',.29,.41,.13)
 for x,y,Y in [(236,391,648),(1364,391,648),(558,535,796),(1042,535,796),(800,332,780)]:
  for s in [-1,1]:
   box(x+s*48,(y+Y)/2,16,Y-y,12,35,dark,3)
   box(x+s*47,(y+Y)/2,8,Y-y,16,18,orange,2)
  for i in range(int((Y-y)/61)):
   t=y+i*61
   bar(x-47,t,x+47,t+61,9,3,bronze,1)
   bar(x+47,t,x-47,t+61,9,-7,dark,1)
   for s in [-1,1]:
    box(x+s*47,t,23,19,21,24,dark,2);disk(x+s*47,t,5,24,bronze,8)
  wheel(x,y+63,32,28)
 for f in [-1,1]:
  for s in range(3):
   cables(800+f*565,398+s*3,800+f*250,539,55+s*20,7-s*2,dark if s!=1 else orange)
   cables(800+f*260,539,800+f*54,339,66+s*15,6-s*1.4,dark)
def forge():
 basalt=[mat('Obsidienne',c,.32,.5,.13) for c in ['40263b','23192b','673535']]
 def chain(x,y,X,Y):
  count=int(math.hypot(X-x,Y-y)/21)
  a=math.atan2(Y-y,X-x)
  for i in range(count+1):
   t=i/count;cx=x+(X-x)*t;cy=y+(Y-y)*t
   path=[]
   for j in range(17):
    q=j*pi/8;v=(7 if i%2 else 3)*cos(q);w=14*sin(q)
    path.append((cx+w*cos(a)-v*sin(a),cy+w*sin(a)+v*cos(a)))
   pipe(path,5,3,dark if i%4 else bronze)
 for f in [-1,1]:
  for i in range(5):
   rock(800+f*(609+i*41),u(660,735),68,306,-41,basalt[i%3])
  chain(800+f*653,682,800+f*553,435)
  chain(800+f*487,444,800+f*275,268)
  chain(800+f*261,279,800+f*272,621)
  chain(800+f*213,605,800+f*90,480)
  for i in range(5):
   rock(800+f*(i*35),u(513,598),73,406,-47,basalt[i%3])
  for i in range(3):
   x=800+f*(43+i*7)
   pipe([(x,554),(x+f*13,665),(x+f*22,850)],u(2,7),16,glow)
 arch(800,607,229,48,1.42,19,basalt,-28)
 arch(800,607,235,6,1.42,19,[bronze],-20)
 for x in [538,1062]:
  for i in range(6):box(x,639+i*44,75,44,0,67,basalt[i%3],4)

for task in maps:
 key,_,mode=task.partition('-')
 random.seed(452);u=random.uniform
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 cam=obj('Orthographique',bpy.data.cameras.new('Caméra'));S.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1600
 cam.location=(800,-450,2500);cam.data.clip_end=6500
 light((260,410,950),(.84,.94,1),15500000,720)
 light((1780,-650,490),(.37,.74,1),5500000,420)
 light((630,230,-400),(.51,.89,1),10000000,600)
 bronze=mat('Or ancien','c89552',.28,.73,.11);dark=mat('Fonte','223248',.39,.45,.17)
 glow=mat('Rune','ff9b43' if key!='banquise' else '82dfff',.18,.25,0,1.3)
 if mode:
  W,H=surface(key,mode=='fond')
  if mode=="fond":horizon(key,W,H)
  else:bijoux(key)
  cam.location=(W/2,-H/2,2500);cam.data.ortho_scale=max(W,H)
  S.render.resolution_x=W;S.render.resolution_y=H
  for light_obj in S.objects:
   if light_obj.type=='LIGHT':
    light_obj.data.energy*=.36 if mode=='fond' else .58
    light_obj.data.color=(1,.94,.87) if light_obj.location.x==260 else (.72,.86,1)
  S.view_settings.view_transform='Khronos PBR Neutral'
  S.view_settings.look='None'
 else:
  S.render.resolution_x=int(1600*float(scale));S.render.resolution_y=int(900*float(scale))
  S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
  if key not in ['banquise','lac']:
   for lum in S.objects:
    if lum.type=='LIGHT':lum.data.color=(1,.65,.38) if lum.location.x<800 else (.65,.51,.8)
  dict(banquise=fjord,lac=jardins,canyon=mine,toits=ville,casse=usine,volcan=forge)[key]()
 S.render.filepath=str(out/(task+'.png'))
 S.name=task
 if int(samples)>0:bpy.ops.render.render(write_still=True)
 for im in bpy.data.images:
  if im.source=='FILE' and im.filepath and not im.packed_file:im.pack()
 bpy.data.libraries.write(str(out/(task+'.blend')),{S},compress=True)