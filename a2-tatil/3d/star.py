import re
s=open('scene.py').read()
# yulduz belgilari: oltin va söniq
import bpy,math,sys
from mathutils import Vector
for name,col,met,ro,em in(('star1',(1,.60,.13,1),1,.2,.28),('star0',(.10,.14,.27,1),.6,.42,0)):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=col;b.inputs['Metallic'].default_value=met;b.inputs['Roughness'].default_value=ro;b.inputs['Emission Color'].default_value=col;b.inputs['Emission Strength'].default_value=em
    V=[];F=[]
    for i in range(10):
        a=math.pi/2+i*math.pi/5;r=1 if i%2==0 else .46;V.append((math.cos(a)*r,0,math.sin(a)*r))
    V+=[(0,-.34,0),(0,.3,0)]
    for i in range(10):F+=[(i,(i+1)%10,10),((i+1)%10,i,11)]
    me=bpy.data.meshes.new('s');me.from_pydata(V,[],F);me.materials.append(m);o=bpy.data.objects.new('s',me);sc.collection.objects.link(o);bv=o.modifiers.new('b','BEVEL');bv.width=.05;bv.segments=4;o.rotation_euler=(-.12,0,.28)
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;co.location=(0,-6,0);co.rotation_euler=(math.pi/2,0,0);c.lens=88
    for loc,e,sz,cl in(((-3,-4,4),420,2.5,(1,.95,.85)),((4,-3,1),170,2,(.6,.75,1)),((0,3,4),300,3,(1,.8,.5))):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=cl;lo=bpy.data.objects.new('l',l);lo.location=loc;lo.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(lo)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.12,.16,.28,1)
    sc.render.engine='CYCLES';sc.cycles.samples=96;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=192;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=f'/home/claude/tree/{name}.png';bpy.ops.render.render(write_still=True)
