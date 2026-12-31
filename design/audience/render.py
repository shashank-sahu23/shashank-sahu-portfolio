import bpy as b, math as m, os
from mathutils import Vector, Euler
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine="CYCLES"
s.cycles.samples=int(os.getenv('SAMPLES',8))
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_x=s.render.resolution_y=int(os.getenv('SIZE',480))
s.render.resolution_percentage=100
s.render.image_settings.color_mode='RGBA'
s.world=b.data.worlds.new("Studio")
s.world.color=(.28,.3,.37)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
def mat(name,c,metal=.1,rough=.28):
 a=b.data.materials.new(name)
 a.use_nodes=True
 shader=a.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',rough),('Coat Weight',.42),('Coat Roughness',.14)]:
  shader.inputs[k].default_value=v
 return a
orange=mat('tangerine',(1,.09,.004),.25,.2)
pearl=mat('bone',(.95,.91,.83),.22,.26)
silver=mat('silver',(.64,.70,.85),.93,.19)
purple=mat('iris',(.32,.17,.84),.25,.22)
lilac=mat('lilac',(.55,.4,1),.19,.23)
frost=mat('frost',(.83,.77,1),.14,.24)
def aim(obj,target=(0,0,0)):
 obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-12,6))
cam=b.context.object
s.camera=cam
cam.data.type='ORTHO'
cam.data.ortho_scale=5.75
aim(cam)
for pos,energy,size,y in [((-4,-5,7),530,5,4),((4,2,5),760,2.4,6),((3,-6,1),185,1,5),((-5,2,-1),360,1,4),((1,4,0),350,4,3)]:
 b.ops.object.light_add(type='AREA',location=pos)
 q=b.context.object
 q.data.energy=energy
 q.data.shape='RECTANGLE'
 q.data.size=size
 q.data.size_y=y
 aim(q)
def finish(ob,material):
 ob.data.materials.append(material)
 for p in ob.data.polygons:p.use_smooth=True
def ball(pos,r,material):
 b.ops.mesh.primitive_uv_sphere_add(segments=80,ring_count=48,radius=r,location=pos)
 finish(b.context.object,material)
def link(center,angle,material,rib=False):
 # Capsule path with a ribbed ceramic finish on the pale loop.
 v=[];f=[]; R=.87; L=.65; a=.402
 length=2*pi*R+4*L
 def path(t):
  if t<pi*R: return L,0,t/R-pi/2
  t-=pi*R
  if t<2*L:return L-t,0,pi/2
  t-=2*L
  if t<pi*R:return -L,0,t/R+pi/2
  t-=pi*R
  return -L+t,0,1.5*pi
 n=2160 if rib else 360
 k=52
 for i in range(n):
  x,y,r=path(i/n*length)
  B=a+(.017*cos(2*pi*i*120/n) if rib else 0)
  for j in range(k):
   u=2*pi*j/k
   t=R+B*cos(u)
   p=Vector((x+t*cos(r),y+t*sin(r),B*sin(u)))
   p.rotate(Euler((angle,0,0)))
   p.x+=center
   p.rotate(Euler((0,-.73,-.08)))
   v.append(p)
   f.append((i*k+j,(i+1)%n*k+j,(i+1)%n*k+(j+1)%k,i*k+(j+1)%k))
 mesh=b.data.meshes.new('link')
 mesh.from_pydata(v,[],f)
 ob=b.data.objects.new('link',mesh)
 s.collection.objects.link(ob)
 finish(ob,material)
def save(name):
 s.render.filepath=os.path.abspath(name+'.png')
 b.ops.render.render(write_still=True)
link(-1.07,-.335,orange)
link(1.07,-.335+pi/2,pearl,True)
cam.data.ortho_scale=6.04
save('clients')
for ob in list(s.objects):
 if ob.type=='MESH': b.data.objects.remove(ob,do_unlink=True)
cam.location=(-6,-11,5.8)
aim(cam,(0,0,.26))
cam.data.ortho_scale=6.22
for i,face in enumerate([frost,lilac,purple]):
 h=1+i*.94
 b.ops.mesh.primitive_cube_add(location=((i-1)*1.42,0,-1.78+h/2))
 q=b.context.object
 q.dimensions=(1.39,1.99,h)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 finish(q,face)
 bevel=q.modifiers.new('bevel','BEVEL')
 bevel.width=.16
 bevel.segments=10
 q.modifiers.new('normal','WEIGHTED_NORMAL')
ball((1.42,0,1.86),.76,orange)
ball((-1.46,0,-.37),.41,silver)
save('career')
