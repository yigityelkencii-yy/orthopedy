# python3 ciz.py out.png s bak cx cy cz h [px]
import bpy,pickle,sys,numpy as np,math
from mathutils import Vector
a=sys.argv; H=pickle.load(open(os.path.join(B,'parca.pkl'),'rb')); s=a[2]; O,B=H[s]; c=[float(x) for x in a[4:7]]; h=float(a[7]); px=int(a[8]) if len(a)>8 else 500
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=8; sc.cycles.use_denoising=False
def mat(c):
    m=bpy.data.materials.new('m'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55; return m
K,E,F=mat((.82,.74,.6)),mat((.86,.6,.4)),mat((.1,.45,.7))
def ek(v,f,m):
    me=bpy.data.meshes.new('a'); me.from_pydata((np.c_[v[:,0],-v[:,2],v[:,1]]/100).tolist(),[],f.tolist()); me.materials.append(m); o=bpy.data.objects.new('a',me); sc.collection.objects.link(o)
import os
YAL=os.environ.get('YAL','').split(',') if os.environ.get('YAL') else None
for b,(v,f) in B.items():
    if not YAL or b in YAL: ek(v,f,K)
for o in O:
    if YAL and o.get('b') not in YAL: continue
    ek(o['v'],o['f'],{'epifiz':E,'fiz':F}.get(o['tur'],E))
D=Vector({'on':(0,-1,0),'arka':(0,1,0),'dis':(-1,0,0),'ic':(1,0,0),'onic':(.7,-1,0),'arkaic':(.8,1,.1),'ondis':(-1,-.8,.2),'ust':(0,-.3,1)}[a[3]]).normalized(); C=Vector((c[0]/100,-c[2]/100,c[1]/100))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=h/100; o=bpy.data.objects.new('c',cam); sc.collection.objects.link(o); sc.camera=o; o.location=C+D*10; o.rotation_euler=(-D).to_track_quat('-Z','Y').to_euler(); R=o.rotation_euler.to_matrix()
for e,x,y in((2.6,-.6,.7),(1.2,.8,.1)):
    l=bpy.data.lights.new('l','SUN'); l.energy=e; l.angle=.3; lo=bpy.data.objects.new('l',l); sc.collection.objects.link(lo); lo.rotation_euler=(-(D+R@Vector((x,y,0)))).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.5; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=px; sc.render.filepath=a[1]; bpy.ops.render.render(write_still=True)
