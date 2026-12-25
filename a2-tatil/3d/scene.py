import bpy, math, random, sys, json
from mathutils import Vector, Matrix, Euler, noise
argv=sys.argv[1:]
MODE=argv[0]; W=int(argv[1]); SPP=int(argv[2]); OUT=argv[3]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
H,R=5.0,1.78
def mat(name,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def obj(name,verts,faces,mt,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    if mt: me.materials.append(mt)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return me
def add(me,M=None,coll=None):
    o=bpy.data.objects.new(me.name,me);(coll or sc.collection).objects.link(o)
    if M is not None:o.matrix_world=M
    return o
# ---------- ignabarg ----------
mn,nt,b=mat('needle',Roughness=.5,Specular_IOR_Level=.35)
N=nt.nodes;L=nt.links
oi=N.new('ShaderNodeObjectInfo');ramp=N.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color=(.012,.045,.022,1);ramp.color_ramp.elements[1].color=(.045,.115,.042,1)
L.new(oi.outputs['Random'],ramp.inputs[0])
geo=N.new('ShaderNodeNewGeometry');sep=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Normal'],sep.inputs[0])
ab=N.new('ShaderNodeMath');ab.operation='ABSOLUTE';L.new(sep.outputs['Z'],ab.inputs[0])
ns=N.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=2.6;ns.inputs['Detail'].default_value=5;L.new(geo.outputs['Position'],ns.inputs['Vector'])
mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';L.new(ab.outputs[0],mu.inputs[0]);L.new(ns.outputs['Fac'],mu.inputs[1])
sr=N.new('ShaderNodeMapRange');sr.inputs['From Min'].default_value=.30;sr.inputs['From Max'].default_value=.47;sr.inputs['To Max'].default_value=.88;L.new(mu.outputs[0],sr.inputs['Value'])
mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(sr.outputs[0],mx.inputs['Factor']);L.new(ramp.outputs[0],mx.inputs['A']);mx.inputs['B'].default_value=(.75,.82,.92,1)
L.new(mx.outputs['Result'],b.inputs['Base Color'])
bark,_,_=mat('bark',Base_Color=(.05,.026,.014,1),Roughness=.9)
def tube(V,F,FM,p,q,r0,r1,m,n=5):
    d=(q-p).normalized();u=d.orthogonal().normalized();v=d.cross(u);i=len(V)
    for a in range(n):
        c=math.cos(a*2*math.pi/n);s=math.sin(a*2*math.pi/n);V.append(p+(u*c+v*s)*r0);V.append(q+(u*c+v*s)*r1)
    for a in range(n):
        F.append((i+2*a,i+2*((a+1)%n),i+2*((a+1)%n)+1,i+2*a+1));FM.append(m)
def spray(seed):
    rnd=random.Random(seed);V=[];F=[];FM=[]
    def shoot(p,d,ln,dens):
        q=p+d*ln+Vector((0,0,-.02*ln));tube(V,F,FM,p,q,.006,.003,1,4)
        k=int(ln*dens);side=d.cross(Vector((0,0,1))).normalized();up=side.cross(d)
        for i in range(k):
            t=(i+rnd.random())/k;c=p.lerp(q,t);a=rnd.uniform(-math.pi*.12,math.pi*1.12)
            rad=side*math.cos(a)+up*math.sin(a)*.8
            dr=(d*rnd.uniform(.55,.95)+rad).normalized();l=rnd.uniform(.055,.082)*(1-.35*t*t);w=dr.cross(Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1)))).normalized()*.0042
            j=len(V);V.extend([c-w*.7,c+w*.7,c+dr*l*.6+w,c+dr*l,c+dr*l*.6-w]);F.append((j,j+1,j+2,j+3,j+4));FM.append(0)
        return q
    shoot(Vector((0,0,0)),Vector((1,0,0)),1.0,330)
    for i in range(13):
        t=.06+i*.071;s=1 if i%2 else -1;ln=(.46*(1-t)**.8+.09)*rnd.uniform(.85,1.12);a=s*math.radians(rnd.uniform(42,58))
        d=Vector((math.cos(a),math.sin(a),rnd.uniform(-.1,.16))).normalized();p=Vector((t,0,-.02*t));q=shoot(p,d,ln,330)
        if ln>.28:
            for tt,ss in((.45,1),(.62,-1)):
                a2=a+ss*math.radians(40);shoot(p.lerp(q,tt),Vector((math.cos(a2),math.sin(a2),rnd.uniform(-.05,.15))).normalized(),ln*.42,330)
    me=obj('spray',V,F,mn);me.materials.append(bark);me.polygons.foreach_set('material_index',FM);return me
SP=[spray(i) for i in range(5)]
def branch_basis(d,roll):
    x=d.normalized();y=Vector((0,0,1)).cross(x).normalized();z=x.cross(y);M=Matrix((x,y,z)).transposed().to_4x4();return M@Matrix.Rotation(roll,4,'X')
def prof(z): return R*max(0,1-z/H)**.88
cnt=0;tr=random.Random(3)
def tree(coll,lod=1.0):
    global cnt
    z=.42;k=0
    while z<H*.955:
        f=z/H;nb=int((17-8*f)*lod);ln=prof(z)*1.0+.13;off=k*2.4
        for i in range(nb):
            az=off+i*2*math.pi/nb+tr.uniform(-.17,.17);l=ln*tr.uniform(.84,1.1);el=math.radians(tr.uniform(-20,-6)+f*42)
            d=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)));o=Vector((0,0,z+tr.uniform(-.07,.07)))
            def put(p,dd,s):
                global cnt
                x=add(tr.choice(SP),Matrix.Translation(p)@branch_basis(dd,tr.uniform(-.3,.3))@Matrix.Scale(s,4),coll);cnt+=1
            put(o,d,l)
            if l>.45:
                for t,s in((.30,1),(.42,-1),(.56,1),(.68,-1)):
                    a=az+s*math.radians(tr.uniform(26,46));e2=el+math.radians(tr.uniform(0,16));put(o+d*l*t,Vector((math.cos(a)*math.cos(e2),math.sin(a)*math.cos(e2),math.sin(e2))),l*(1-t)*.92)
        z+=.17-.075*f;k+=1
    put_top=Matrix.Translation(Vector((0,0,H*.93)))@Matrix.Rotation(-math.pi/2,4,'Y')@Matrix.Scale(.36,4);add(SP[0],put_top,coll)
TC=bpy.data.collections.new('T');sc.collection.children.link(TC);tree(TC)
V=[];F=[];FM=[];tube(V,F,FM,Vector((0,0,-.1)),Vector((0,0,H*.97)),.13,.012,0,14);add(obj('trunk',V,F,bark,True),None,TC)
print('instances',cnt)
# ---------- kamera ----------
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
co.location=(0,-12.2,2.35);tgt=Vector((0,0,2.52));co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
cam.lens=62;cam.sensor_fit='VERTICAL';cam.sensor_height=32;cam.dof.use_dof=True;cam.dof.focus_distance=11.0;cam.dof.aperture_fstop=.55
HH=int(W*1.4);sc.render.resolution_x=W;sc.render.resolution_y=HH
# ---------- 13 şar ----------
COL=['#e2503f','#f2b63a','#2f9fd8','#3fae62','#c65fc0','#ee8233']
def lin(h): return tuple((int(h[i:i+2],16)/255)**2.2 for i in(1,3,5))
Zs=[(4.02,.0),(3.62,-.42),(3.36,.38),(3.02,-.56),(2.80,.02),(2.62,.58),(2.24,-.62),(2.04,-.12),(1.84,.36),(1.62,.72),(1.26,-.72),(1.04,-.20),(.92,.42)]
gold,_,_=mat('gold',Base_Color=(.85,.55,.17,1),Metallic=1,Roughness=.22)
ON=MODE=='on';balls=[]
def uv(r,seg=48,ring=32):
    me=bpy.data.meshes.new('ball');import bmesh;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=ring,radius=r)
    for f in bm.faces:f.smooth=True
    bm.to_mesh(me);bm.free();return me
RB=.205
for i,(z,az) in enumerate(Zs):
    c=lin(COL[i%6]);r=prof(z)+.30;p=Vector((math.sin(az*1.25)*r,-math.cos(az*1.25)*r,z));balls.append(p)
    m,nt,b=mat(f'b{i}',Base_Color=(*c,1),Metallic=.55 if not ON else .3,Roughness=.13,Coat_Weight=1,Coat_Roughness=.03)
    if ON:
        # içidan yonadi: çetlari töqroq, markazi yoruğ
        lw=nt.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=1.15;mr.inputs['To Max'].default_value=.22
        nt.links.new(lw.outputs['Facing'],mr.inputs['Value']);nt.links.new(mr.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(*[x**1.12 for x in c],1)
        l=bpy.data.lights.new('l','POINT');l.color=[x*.8+.2 for x in c];l.energy=34;l.shadow_soft_size=.2;lo=bpy.data.objects.new('l',l);lo.location=p-Vector((p.x,p.y,0)).normalized()*.30+Vector((0,0,-.05));sc.collection.objects.link(lo)
    me=uv(RB);me.materials.append(m);add(me,Matrix.Translation(p))
    V=[];F=[];FM=[];tube(V,F,FM,p+Vector((0,0,RB*.93)),p+Vector((0,0,RB*1.24)),.055,.05,0,20);tube(V,F,FM,p+Vector((0,0,RB*1.24)),p+Vector((0,0,RB*1.245)),.05,.001,0,20);add(obj('cap',V,F,gold,True))
    bpy.ops.mesh.primitive_torus_add(location=p+Vector((0,0,RB*1.36)),rotation=(math.pi/2,0,.4),major_radius=.034,minor_radius=.006,major_segments=20,minor_segments=6);bpy.context.object.data.materials.append(gold)
# ---------- mayda çiroqlar ----------
fm,_,_=mat('fairy',Base_Color=(1,.72,.36,1),Roughness=.3,Emission_Color=(1,.47,.11,1),Emission_Strength=30 if ON else .25)
fs=uv(.017,10,8);fs.materials.append(fm);wire,_,_=mat('wire',Base_Color=(.01,.03,.015,1));fr=random.Random(11);T=420;pts=[]
for i in range(T):
    t=i/T;z=.8+t**.82*3.9;a=t*2*math.pi*13+fr.uniform(-.1,.1);r=prof(z)*fr.uniform(.93,1.06)+.09;p=Vector((math.cos(a)*r,math.sin(a)*r,z+fr.uniform(-.05,.05)-.05));pts.append(p)
    if min((p-q).length for q in balls)>.25: add(fs,Matrix.Translation(p))
# ---------- yulduz ----------
sm,nt,b=mat('star',Base_Color=(.95,.62,.2,1),Metallic=1,Roughness=.2)
if ON:b.inputs['Emission Color'].default_value=(1,.62,.2,1);b.inputs['Emission Strength'].default_value=.9
V=[];F=[]
for i in range(10):
    a=math.pi/2+i*math.pi/5;r=.36 if i%2==0 else .15;V.append((math.cos(a)*r,0,math.sin(a)*r))
V+=[(0,-.1,0),(0,.1,0)]
for i in range(10):F+= [(i,(i+1)%10,10),((i+1)%10,i,11)]
STAR=Vector((0,-.02,H+.2));so=add(obj('star',V,F,sm),Matrix.Translation(STAR));bv=so.modifiers.new('b','BEVEL');bv.width=.008;bv.segments=2
if ON:
    l=bpy.data.lights.new('s','POINT');l.color=(1,.7,.35);l.energy=30;l.shadow_soft_size=.15;lo=bpy.data.objects.new('s',l);lo.location=STAR+Vector((0,-.45,0));sc.collection.objects.link(lo)
# ---------- qor yeri ----------
snow,nt,b=mat('snow',Base_Color=(.82,.88,.97,1),Roughness=.6,Subsurface_Weight=.25,Subsurface_Scale=.05)
bn=nt.nodes.new('ShaderNodeBump');bt=nt.nodes.new('ShaderNodeTexNoise');bt.inputs['Scale'].default_value=60;bt.inputs['Detail'].default_value=6;bn.inputs['Strength'].default_value=.22;nt.links.new(bt.outputs['Fac'],bn.inputs['Height']);nt.links.new(bn.outputs[0],b.inputs['Normal'])
V=[];F=[];n=190
for j in range(n+1):
    for i in range(n+1):
        x=(i/n-.5)*46;y=(j/n)*52-9;d=math.hypot(x,y);h=.34*noise.noise(Vector((x*.23,y*.23,1)))+.06*noise.noise(Vector((x*1.3,y*1.3,4)))+.30*math.exp(-d*d/3.2)-.12;V.append((x,y,h))
for j in range(n):
    for i in range(n):F.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i))
add(obj('ground',V,F,snow,True))
def gz(x,y):d=math.hypot(x,y);return .34*noise.noise(Vector((x*.23,y*.23,1)))+.06*noise.noise(Vector((x*1.3,y*1.3,4)))+.30*math.exp(-d*d/3.2)-.12
# ---------- sovğalar ----------
def gift(x,y,s,rot,c,rc):
    z=gz(x,y)-.02;m,_,_=mat('g',Base_Color=(*lin(c),1),Roughness=.38,Coat_Weight=.4);r,_,_=mat('r',Base_Color=(*lin(rc),1),Roughness=.25,Metallic=.5)
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')
    def box(a,b_,c0,c1,mm):
        vs=[(sx*a,sy*b_,zz) for zz in(c0,c1) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];o=add(obj('box',vs,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mm),M);bv=o.modifiers.new('b','BEVEL');bv.width=.012*s*2;bv.segments=3
    h=s*1.25;box(s,s,0,h,m);box(s*1.05,s*1.05,h*.8,h*1.02,m);box(s*.17,s*1.066,0,h*1.035,r);box(s*1.066,s*.17,0,h*1.035,r)
    for sg in(-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=s*.3,minor_radius=s*.075,major_segments=32,minor_segments=10);o=bpy.context.object;o.data.materials.append(r);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.matrix_world=M@Matrix.Translation((sg*s*.3,0,h*1.02+s*.2))@Matrix.Rotation(sg*.5,4,'Y')@Matrix.Diagonal((1,.7,.62,1))@Matrix.Rotation(math.pi/2,4,'X')
gift(-1.02,-1.42,.25,.5,'#8e2434','#e4b45a');gift(-.50,-1.78,.17,-.3,'#1e4a78','#e9e2d0');gift(.98,-1.5,.28,-.45,'#e4ddcb','#a5283a');gift(.47,-1.85,.15,.35,'#1f6650','#e4b45a')
# ---------- uzoqdagi örmon ----------
FC=bpy.data.collections.new('Far');tree_c=bpy.data.collections.new('TT')
wr=random.Random(5)
for i in range(46):
    x=wr.uniform(-15,15);y=wr.uniform(9,30)
    if abs(x)<1.2+0*y and y<14: x+=3*math.copysign(1,x)
    e=bpy.data.objects.new('i',None);e.instance_type='COLLECTION';e.instance_collection=TC;s=wr.uniform(.8,1.45);e.matrix_world=Matrix.Translation((x,y,gz(x,y)-.15))@Matrix.Rotation(wr.uniform(0,6),4,'Z')@Matrix.Scale(s,4);sc.collection.objects.link(e)
# ---------- yoruğlik ----------
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],sx.inputs[0]);rp=nt.nodes.new('ShaderNodeValToRGB');e=rp.color_ramp.elements
e[0].position=.0;e[0].color=(.030,.060,.155,1);e[1].position=.55;e[1].color=(.0035,.008,.030,1);nt.links.new(sx.outputs['Z'],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.9
def area(loc,to,sz,en,c):
    l=bpy.data.lights.new('a','AREA');l.size=sz;l.energy=en;l.color=c;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
area((-6,-7,8),(0,0,2.4),3.5,800,(.62,.76,1));area((6,5,7),(0,0,3),3,1250,(.55,.7,1));area((4.5,-8,2.5),(0,0,2),4,70,(1,.78,.55))
# tuman
if MODE!='depth':
    vm=bpy.data.materials.new('fog');vm.use_nodes=True;nt=vm.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');vs=nt.nodes.new('ShaderNodeEmission');vs.inputs[0].default_value=(.045,.078,.19,1);vs.inputs[1].default_value=.5
    tb=nt.nodes.new('ShaderNodeBsdfTransparent');mxs=nt.nodes.new('ShaderNodeMixShader')
    g2=nt.nodes.new('ShaderNodeNewGeometry');s2=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(g2.outputs['Position'],s2.inputs[0]);m2=nt.nodes.new('ShaderNodeMapRange');m2.inputs['From Min'].default_value=0;m2.inputs['From Max'].default_value=5.5;m2.inputs['To Min'].default_value=.34;m2.inputs['To Max'].default_value=.04
    nt.links.new(s2.outputs['Z'],m2.inputs['Value']);nt.links.new(m2.outputs[0],mxs.inputs[0]);nt.links.new(tb.outputs[0],mxs.inputs[1]);nt.links.new(vs.outputs[0],mxs.inputs[2]);nt.links.new(mxs.outputs[0],ou.inputs[0])
    for y in(7,12,18,25):add(obj('fog',[(-30,y,-1),(30,y,-1),(30,y,14),(-30,y,14)],[(0,1,2,3)],vm))
# ---------- render ----------
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.02;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE'
cy.max_bounces=5;cy.diffuse_bounces=2;cy.glossy_bounces=3;cy.transparent_max_bounces=8;cy.sample_clamp_indirect=4;cy.caustics_reflective=False;cy.caustics_refractive=False
sc.render.threads_mode='AUTO';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.55
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update()
pj=lambda p:[round(x,4) for x in(lambda c:(c.x,1-c.y,c.z))(wv(sc,co,p))]
json.dump(dict(balls=[pj(p) for p in balls],r=round(abs(pj(balls[0]+Vector((RB,0,0)))[0]-pj(balls[0])[0]),4),star=pj(STAR),fairy=[pj(p) for p in pts if p.y<.1]),open('pos.json','w'))
if MODE=='depth':
    cam.dof.use_dof=False;cy.samples=4;cy.use_denoising=False
    dm=bpy.data.materials.new('d');dm.use_nodes=True;nt=dm.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');em=nt.nodes.new('ShaderNodeEmission');cd=nt.nodes.new('ShaderNodeCameraData');mr=nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value=9.6;mr.inputs['From Max'].default_value=17;mr.inputs['To Min'].default_value=1;mr.inputs['To Max'].default_value=0;nt.links.new(cd.outputs['View Z Depth'],mr.inputs['Value']);nt.links.new(mr.outputs[0],em.inputs[0]);nt.links.new(em.outputs[0],ou.inputs[0])
    bpy.context.view_layer.material_override=dm;sc.view_settings.view_transform='Raw';sc.view_settings.look='None';sc.view_settings.exposure=0;w.node_tree.nodes['Background'].inputs[1].default_value=0
if MODE=='bg':
    bpy.context.view_layer.layer_collection.children['T'].exclude=True
    for o in list(sc.collection.objects):
        if o.type=='MESH' and not o.name.startswith(('ground','fog')): o.hide_render=True
    sc.render.resolution_x=W;sc.render.resolution_y=int(W*.6);co.location=(0,-12.2,2.0);co.rotation_euler=(math.radians(91.5),0,0);cam.lens=34;cam.dof.aperture_fstop=.4;cam.dof.focus_distance=9
if MODE=='matte':
    sc.render.film_transparent=True;cam.dof.use_dof=True;cy.use_denoising=False;cy.max_bounces=0
    for o in list(sc.collection.objects):
        if o.name.startswith('ground'):o.is_holdout=True
        elif o.name.startswith('fog') or o.type=='EMPTY':o.hide_render=True
    sc.render.image_settings.color_mode='RGBA'
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='8';sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
