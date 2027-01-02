"""Décors originaux, Blender 5.3 -b -t 6 -P corniches.py -- SORTIE ECHELLE ECHANTILLONS"""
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
 m=mat('Paysage' if back else 'Bas-relief','ffffff',.54 if back else .43,.02 if back else .11)
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');p=bs.inputs
 tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im;tex.extension='EXTEND'
 for prop in ['Base Color','Emission Color']:nt.links.new(tex.outputs[0],p[prop])
 p['Emission Strength'].default_value=.48 if back else .22
 bn=nt.nodes.new('ShaderNodeBump');bn.inputs['Strength'].default_value=.19 if back else .52;bn.inputs['Distance'].default_value=2.2
 nt.links.new(tex.outputs[0],bn.inputs['Height']);nt.links.new(bn.outputs[0],p['Normal'])
 if not back:
  mask=nt.nodes.new('ShaderNodeTexImage');mask.image=photo(key+'-masque.png')[0];nt.links.new(mask.outputs[1],p['Alpha'])
  txt=(root/'dessin.js').read_text('utf8')
  pieces=json.loads(re.search(key+r': \{ .*?pieces: (\[\[.*?\]\])',txt).group(1))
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
  if not back:
   edge=np.minimum.reduce([U,V,1-U,1-V])
   z=14*np.tanh(edge*23)+12*val+8*hill(.5,.4,.42,.56)
   if key=='banquise':
    z+=19*hill(.5,.33,.15,.32)+9*hill(.5,.06,.5,.05)
    if j in [1,3]:z+=20*hill(.5,.47,.17,.24)
    if j==3:
     z+=31*hill(.5,.49,.038,.12)+13*hill(.5,.66,.23,.09)+18*hill(.5,.74,.12,.17)
     for k in [.36,.64]:z+=18*hill(k,.40,.08,.048)-8*hill(k,.456,.063,.029)
    if j==1:z+=21*hill(.488,.28,.11,.21)
    if j==2:z+=29*np.maximum(0,1-abs(U-.5)*3.2-abs(V-.42)*2.1)
    if j==0:z+=23*hill(.5,.39,.066,.24)
   if key in ['toits','casse']:z=val*9+13*np.tanh(edge*32)
   if key=='volcan':z+=26*hill(.5,.5,.17,.42)
   relief(im,x,y,z,m,'Façade '+str(j))
 return W,H


def fil(points,r,m):
 c=bpy.data.curves.new('Ciselure','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.resolution_u=8
 s=c.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
 for p,(x,y,z,k) in zip(s.bezier_points,points):
  p.co=(x,-y,z);p.radius=k;p.handle_left_type=p.handle_right_type='AUTO'
 c.materials.append(m);obj(m.name,c)
def cabochon(x,y,r,z):
 for k,delta,m in [(1.26,0,gold), (1.09,4,iron)]:
  slab([(x,y-r*k*1.45),(x+r*k,y),(x,y+r*k*1.45),(x-r*k,y)],z+delta,6,m,1.3)
 v=[(x+r*cos(a*pi/4)*s,-y+r*1.45*sin(a*pi/4)*s,z+h) for s,h in [(1,4),(.67,11),(.34,16)] for a in range(8)]
 g=mesh('Saphir',v,[(j*8+i,j*8+(i+1)%8,j*8+(i+1)%8+8,j*8+i+8) for j in [0,1] for i in range(8)]+[tuple(range(16,24))],blue,.36)
 g.data.materials.append(clear)
 for i in [3,5,8,9,13,16]:g.data.polygons[i].material_index=1
def ornaments():
 # Les deux défenses ne sont pas symétriques.
 for path in [
  [(1140,188,77,1.2),(1104,228,88,1.12),(1052,258,94,.95),(988,248,102,.72),(964,203,100,.53),(981,145,98,.32),(1040,115,91,.02)],
  [(1215,207,78,1.1),(1248,270,95,1),(1304,298,101,.92),(1360,276,98,.72),(1381,227,101,.52),(1366,181,96,.31),(1322,146,91,.02)]]:
  fil(path,20,ivory)
  x,y,z,k=path[0];sign=1 if x>1180 else -1
  for i in [0,6]:fil([(x-18,y+13*sign+i,z+11,.74),(x,y+i,z+25,1),(x+18,y-13*sign+i,z+11,.74)],2.9,gold)
 for x,y,r,z in [(386,243,21,79),(846,178,18,53),(1437,177,18,51),(386,570,15,68),(387,841,14,55),(1149,546,18,74),(937,615,18,58),(1358,617,18,58)]:
  cabochon(x,y,r,z)
 # Étoile de givre forgée en or sur les deux bornes.
 for x,y,X,Y in [(386,607,386,757),(343,638,429,715),(343,714,429,638),(358,626,386,601),(386,601,414,626),(386,757,407,735)]:
  bar(x,y,X,Y,8,82,gold,2)
 disk(386,676,10,90,iron);disk(386,676,6,93,clear)
 for f in [-1,1]:
  for j in range(9):
   t=j/8
   x=386+f*(62+t*186);y=250+11*sin(t*4*pi)
   disk(x,y,3.8,56,gold,12,4)
  # Les tempes du géant, deux anneaux sertis dans les tresses.
  for i in [0,7]:
   x=1148+f*124;y=727+i+f*3
   fil([(x-18,y+4,63,.7),(x,y,75,1),(x+18,y+6,63,.7)],3,gold)
 for x,y in [(1097,625),(1201,625)]:
  fil([(x-10,y,74,.1),(x,y,77,1),(x+10,y-1,74,.08)],2,clear)
  d=bpy.data.lights.new('Givre','POINT');d.energy=3100;d.color=(.09,.75,1);d.shadow_soft_size=12
  obj('Givre',d).location=(x,-y,84)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
cam=obj('Face',bpy.data.cameras.new('Caméra'));S.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1536
cam.location=(768,-512,2500);cam.data.clip_end=6500
light((210,405,910),(.91,.97,1),7300000,520)
light((1860,-900,480),(.65,.82,1),3400000,410)
light((770,-1140,410),(.24,.63,1),840000,550)
gold=mat('Or brossé','dfa85a',.33,.68,.17)
iron=mat('Acier bleui','163249',.34,.58)
blue=mat('Aigue-marine','1971a2',.21,.34,0,.26)
clear=mat('Lueur','69edff',.23,.22,0,1.5)
ivory=mat('Ivoire fossilisé','cabca4',.52,.06,.11)
surface('banquise',False);ornaments()
# Projection locale de la matière peinte sur les nouvelles pièces en volume.
def patine(m,energy,metal):
 nt=m.node_tree;new=nt.nodes.new;link=nt.links.new
 p=nt.nodes.get('Principled BSDF').inputs
 geo=new('ShaderNodeNewGeometry');uv=new('ShaderNodeVectorMath');uv.operation='MULTIPLY_ADD'
 uv.inputs[1].default_value=(1/1536,1/1024,0);uv.inputs[2].default_value=(0,1,0);link(geo.outputs['Position'],uv.inputs[0])
 tex=new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(refs/'banquise-sol.jpg'),check_existing=True)
 link(uv.outputs[0],tex.inputs[0])
 for k in ['Base Color','Emission Color']:link(tex.outputs[0],p[k])
 p['Emission Strength'].default_value=energy;p['Metallic'].default_value=metal
 bump=new('ShaderNodeBump');bump.inputs['Distance'].default_value=3;bump.inputs['Strength'].default_value=.59
 link(tex.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p['Normal'])
patine(ivory,.18,.09);patine(blue,.37,.37);patine(clear,.63,.24);patine(gold,.18,.46);patine(iron,.14,.42)
S.view_settings.view_transform='Khronos PBR Neutral';S.view_settings.look='None'
S.render.resolution_x=int(1536*float(scale));S.render.resolution_y=int(1024*float(scale))
S.render.filepath=str(out/'corniches.png')
S.cycles.transparent_max_bounces=12
for im in bpy.data.images:
 if im.source=='FILE' and im.filepath and not im.packed_file:im.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Corniches.blend'),compress=True)
bpy.ops.render.render(write_still=True)