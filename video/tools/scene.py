import bpy,sys,pickle,math,os,time
import numpy as np
from mathutils import Vector,Matrix,Euler
R='@WORK@/';APP='@WORK@/app/'
bpy.ops.wm.open_mainfile(filepath=R+'player.blend');s=bpy.context.scene
for i in bpy.data.images:
    if i.filepath:i.reload()
def L(o):bpy.context.collection.objects.link(o);return o
def mat(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def N(nt,t,**k):
    n=nt.nodes.new('ShaderNode'+t)
    for a,v in k.items():
        if a[0]=='_':n.inputs[a[1:].replace('_',' ')].default_value=v
        else:setattr(n,a,v)
    return n
def img(nt,p,nc=False):
    n=N(nt,'TexImage');n.image=bpy.data.images.load(p,check_existing=True)
    if nc:n.image.colorspace_settings.name='Non-Color'
    return n
def box(n,c,d,m,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.name=n;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4;o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    o.data.materials.append(m);return o
def cyl(a,b,r,m,v=16):
    a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,location=(a+b)/2,vertices=v);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(m);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
# floor : acrylic paint on asphalt
SUN=math.radians(168)  # azimuth the light comes from: behind the free-throw shooter
fm,nt,b=mat('floor',Specular_IOR_Level=.45)
g=N(nt,'NewGeometry');uvm=N(nt,'Mapping');uvm.inputs['Location'].default_value=(15/18,.5,0);uvm.inputs['Scale'].default_value=(1/18,1/18,1);nt.links.new(g.outputs['Position'],uvm.inputs['Vector'])
pa=img(nt,R+'tex/paint.png',1);li=img(nt,R+'tex/lines.png',1);co_=img(nt,R+'tex/court.png',1)
for q in(pa,li,co_):q.extension='EXTEND';nt.links.new(uvm.outputs[0],q.inputs[0])
fi=N(nt,'TexNoise',_Scale=190,_Detail=2,_Roughness=.7);big=N(nt,'TexNoise',_Scale=.55,_Detail=6,_Roughness=.68);md=N(nt,'TexNoise',_Scale=7,_Detail=5,_Roughness=.75)
for q in(fi,big,md):nt.links.new(g.outputs['Position'],q.inputs['Vector'])
def rng_(src,a,b_,c,d):
    q=N(nt,'MapRange');q.inputs['From Min'].default_value=a;q.inputs['From Max'].default_value=b_;q.inputs['To Min'].default_value=c;q.inputs['To Max'].default_value=d;nt.links.new(src,q.inputs[0]);return q.outputs[0]
def mixc(f,a,b_):
    q=N(nt,'Mix',data_type='RGBA')
    for i,v in((0,f),(6,a),(7,b_)):
        if isinstance(v,(tuple,float)):q.inputs[i].default_value=v
        else:nt.links.new(v,q.inputs[i])
    return q.outputs[2]
def mul(a,b_):
    q=N(nt,'Math',operation='MULTIPLY')
    for i,v in((0,a),(1,b_)):
        if isinstance(v,float):q.inputs[i].default_value=v
        else:nt.links.new(v,q.inputs[i])
    return q.outputs[0]
wear=rng_(md.outputs[0],.30,.42,.62,1.);asph=(.055,.055,.06,1)
c1=mixc(pa.outputs[0],(.028,.075,.135,1),(.016,.135,.062,1))
c1=mixc(mul(wear,co_.outputs[0]),asph,c1);c1=mixc(mul(li.outputs[0],rng_(md.outputs[0],.33,.45,.45,1.)),c1,(.80,.79,.75,1))
sc_=N(nt,'VectorMath',operation='SCALE');nt.links.new(c1,sc_.inputs[0]);nt.links.new(mul(rng_(fi.outputs[0],.3,.7,.72,1.22),rng_(big.outputs[0],.3,.7,.8,1.15)),sc_.inputs['Scale']);nt.links.new(sc_.outputs[0],b.inputs['Base Color'])
nt.links.new(rng_(big.outputs[0],.35,.62,.30,.62),b.inputs['Roughness'])
bu=N(nt,'Bump',_Strength=.45,_Distance=.0025);nt.links.new(fi.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=1,location=(-9,0,0));fl=bpy.context.object;fl.scale=(160,160,1);fl.data.materials.append(fm)
# surroundings
dk=mat('dark',Base_Color=(.02,.021,.023,1),Roughness=.45,Metallic=.5)[0];pad=mat('pad',Base_Color=(.012,.12,.05,1),Roughness=.45)[0];wood=mat('bench',Base_Color=(.20,.10,.045,1),Roughness=.55)[0];gal=mat('galv',Base_Color=(.32,.33,.34,1),Roughness=.38,Metallic=.85)[0]
fn_,nt,b=mat('fence',Base_Color=(.22,.23,.24,1),Roughness=.4,Metallic=.7);fi_=img(nt,R+'tex/fence.png');uvn=N(nt,'UVMap');nt.links.new(uvn.outputs[0],fi_.inputs[0]);nt.links.new(fi_.outputs[1],b.inputs['Alpha'])
def fence(p,q,h=3.6):
    p,q=Vector(p),Vector(q);Ln=(q-p).length;m=bpy.data.meshes.new('fn');m.from_pydata([(p.x,p.y,0),(q.x,q.y,0),(q.x,q.y,h),(p.x,p.y,h)],[],[(0,1,2,3)]);u=m.uv_layers.new()
    for l_,c in zip(m.loops,((0,0),(Ln/.96,0),(Ln/.96,h/.96),(0,h/.96))):u.data[l_.index].uv=c
    m.materials.append(fn_);L(bpy.data.objects.new('fn',m));n=round(Ln/2.6)
    for i in range(n+1):c=p.lerp(q,i/n);cyl((c.x,c.y,0),(c.x,c.y,h+.06),.034,gal)
    for z_ in(.06,h*.5,h):cyl((p.x,p.y,z_),(q.x,q.y,z_),.021,gal)
FX=(-17.5,5.2,-10.5,10.5);fence((FX[1],FX[2],0),(FX[1],FX[3],0));fence((FX[0],FX[2],0),(FX[0],FX[3],0));fence((FX[0],FX[2],0),(FX[1],FX[2],0));fence((FX[0],FX[3],0),(FX[1],FX[3],0))
for bx in(-12,-7,-2):
    for sy in(-1,1):
        for q in(-.14,0,.14):box('bn',(bx,sy*9.7+q,.46),(1.9,.12,.04),wood,.008)
        for q in(-.75,.75):box('bl',(bx+q,sy*9.7,.22),(.06,.36,.44),dk,.01)
RN=np.random.default_rng(11)
bw_=[]
for tint in((.12,.075,.055),(.09,.085,.085),(.14,.11,.085),(.07,.055,.055)):
    m,nt,b=mat('bld',Base_Color=(*tint,1),Roughness=.85);u=N(nt,'UVMap');br=N(nt,'TexBrick',offset=0,_Scale=1,_Mortar_Size=.27,_Mortar_Smooth=0,_Brick_Width=1,_Row_Height=1,_Color1=(0,0,0,1),_Color2=(1,1,1,1),_Mortar=(0,0,0,1));nt.links.new(u.outputs[0],br.inputs['Vector'])
    wn=N(nt,'TexWhiteNoise',noise_dimensions='2D');fl_=N(nt,'VectorMath',operation='FLOOR');nt.links.new(u.outputs[0],fl_.inputs[0]);nt.links.new(fl_.outputs[0],wn.inputs['Vector'])
    on=N(nt,'Math',operation='GREATER_THAN');on.inputs[1].default_value=.74;nt.links.new(wn.outputs['Value'],on.inputs[0]);inv=N(nt,'Math',operation='SUBTRACT');inv.inputs[0].default_value=1;nt.links.new(br.outputs['Fac'],inv.inputs[1])
    nt.links.new(mul(mul(on.outputs[0],inv.outputs[0]),1.25),b.inputs['Emission Strength']);nt.links.new(mixc(wn.outputs['Color'],(1,.62,.28,1),(1,.80,.52,1)),b.inputs['Emission Color'])
    nt.links.new(mixc(inv.outputs[0],(*tint,1),(.02,.025,.035,1)),b.inputs['Base Color']);nt.links.new(rng_(br.outputs['Fac'],0,1,.12,.85),b.inputs['Roughness']);bw_.append(m)
def bld(cx,cy,w_,d_,h_,m):
    x0,x1,y0,y1=cx-w_/2,cx+w_/2,cy-d_/2,cy+d_/2;C_=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];V=[(*c,0) for c in C_]+[(*c,h_) for c in C_];me=bpy.data.meshes.new('bd');me.from_pydata(V,[],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]);u=me.uv_layers.new()
    of=RN.integers(0,99);r_=max(2,round(h_/2.9))
    for pi,wd in enumerate((w_,d_,w_,d_,0)):
        c=max(1,round(wd/1.9));k0=of+pi*17
        for l_,uvv in zip(me.polygons[pi].loop_indices,((k0,0),(k0+c,0),(k0+c,r_),(k0,r_))):u.data[l_].uv=uvv if wd else (.02,.02)
    me.materials.append(m);L(bpy.data.objects.new('bd',me))
for ang in np.arange(0,360,8.5):
    a=math.radians(ang+RN.uniform(-2,2));dl=abs((a-SUN+math.pi)%(2*math.pi)-math.pi);r_=RN.uniform(44,62);h_=RN.uniform(8,19)
    if dl<.16:continue
    if dl<.5:h_*=.55
    bld(-6+r_*math.cos(a),r_*math.sin(a),RN.uniform(8,14),RN.uniform(8,14),h_,bw_[RN.integers(4)])
lf,nt,b=mat('leaf',Base_Color=(.028,.050,.016,1),Roughness=.6,Transmission_Weight=0);bk=mat('bark',Base_Color=(.05,.035,.025,1),Roughness=.9)[0]
def tree(x,y,h_,r_):
    cyl((x,y,0),(x,y,h_*.55),.13,bk,10);n=5200;c=np.array([RN.normal(size=3)*[r_*.45,r_*.45,h_*.13]+[x,y,h_*.72] for _ in range(11)]);i=RN.integers(11,size=n);v=RN.normal(size=(n,3));v/=np.linalg.norm(v,axis=1)[:,None];p=c[i]+v*(r_*.48*RN.random(n)[:,None]**.4)
    a_=RN.normal(size=(n,3));a_/=np.linalg.norm(a_,axis=1)[:,None];b_=np.cross(a_,v);b_/=np.linalg.norm(b_,axis=1)[:,None];z_=.085;Q=np.stack([p-a_*z_,p+b_*z_*.55,p+a_*z_,p-b_*z_*.55],1).reshape(-1,3)
    me=bpy.data.meshes.new('tr');me.from_pydata([tuple(q) for q in Q],[],[(4*k,4*k+1,4*k+2,4*k+3) for k in range(n)]);me.materials.append(lf);L(bpy.data.objects.new('tr',me))
for x,y,h_ in((-21,-8,7),(-23,3.5,8),(-20.5,8.5,6.5),(-14,14.5,7.5),(-6,14,6.5),(1,15,8),(-10,-14.5,7),(-2,-14,7.6),(9,-8,7),(10,6.5,8),(9.5,-1.5,6)):tree(x,y,h_,h_*.33)
lm_,nt,b=mat('lamp',Base_Color=(0,0,0,1));b.inputs['Emission Color'].default_value=(1,.84,.62,1);b.inputs['Emission Strength'].default_value=30
for x,y in((-15,-10.9),(-15,10.9),(3.6,-10.9),(3.6,10.9)):
    cyl((x,y,0),(x,y,7.4),.07,dk);t_=Vector((-5,0,0))-Vector((x,y,0));t_.normalize();e_=Vector((x,y,7.4))+t_*.5;cyl((x,y,7.4),e_,.035,dk);o=box('hd',e_,(.55,.34,.10),dk,.02);o.rotation_euler=(0,0,math.atan2(t_.y,t_.x));o=box('lh',e_-Vector((0,0,.06)),(.44,.26,.02),lm_);o.rotation_euler=(0,0,math.atan2(t_.y,t_.x))
# far street lights -> bokeh
for i in range(46):
    a=RN.uniform(0,2*math.pi);r_=RN.uniform(26,42);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=RN.uniform(.07,.13),location=(-6+r_*math.cos(a),r_*math.sin(a),RN.uniform(1,5.5)));bpy.context.object.data.materials.append(lm_)
def spot(p,t,e,c,sz=.6,a=50):
    l=L(bpy.data.objects.new('sp',bpy.data.lights.new('sp','SPOT')));l.location=p;l.data.energy=e;l.data.color=c;l.data.shadow_soft_size=sz;l.data.spot_size=math.radians(a);l.data.spot_blend=.6;l.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return l

su=L(bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')));su.data.energy=4.2;su.data.color=(1,.60,.30);su.data.angle=math.radians(1.2);EL=math.radians(11);su.rotation_euler=(-Vector((math.cos(SUN)*math.cos(EL),math.sin(SUN)*math.cos(EL),math.sin(EL)))).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background']
tc=N(nt,'TexCoord');nr=N(nt,'VectorMath',operation='NORMALIZE');nt.links.new(tc.outputs['Generated'],nr.inputs[0]);sx=N(nt,'SeparateXYZ');nt.links.new(nr.outputs[0],sx.inputs[0])
def ramp(src,st):
    q=N(nt,'ValToRGB');cr=q.color_ramp
    while len(cr.elements)<len(st):cr.elements.new(.5)
    for e_,(p_,c_) in zip(cr.elements,st):e_.position=p_;e_.color=(*c_,1)
    nt.links.new(src,q.inputs[0]);return q.outputs[0]
warm=ramp(sx.outputs['Z'],[(0,(.86,.235,.05)),(.07,(.86,.29,.085)),(.20,(.78,.31,.17)),(.42,(.42,.29,.36)),(.65,(.11,.15,.29)),(1,(.06,.09,.2))])
cool=ramp(sx.outputs['Z'],[(0,(.46,.27,.27)),(.10,(.36,.25,.32)),(.25,(.20,.21,.34)),(.5,(.10,.14,.28)),(1,(.055,.085,.19))])
dt=N(nt,'VectorMath',operation='DOT_PRODUCT');dt.inputs[1].default_value=(math.cos(SUN),math.sin(SUN),.12);nt.links.new(nr.outputs[0],dt.inputs[0]);sf=rng_(dt.outputs['Value'],-.45,.75,0,1)
sky=mixc(sf,cool,warm)
mp=N(nt,'Mapping');mp.inputs['Scale'].default_value=(1.5,1.5,7.5);nt.links.new(nr.outputs[0],mp.inputs[0]);cn=N(nt,'TexNoise',_Scale=1.7,_Detail=8,_Roughness=.58,_Distortion=.35);nt.links.new(mp.outputs[0],cn.inputs['Vector'])
cl=mul(rng_(cn.outputs[0],.50,.68,0,1),rng_(sx.outputs['Z'],.02,.12,0,.85));sky=mixc(cl,sky,mixc(sf,(.42,.27,.33,1),(1.25,.52,.27,1)))
gw=N(nt,'Math',operation='POWER');gw.inputs[1].default_value=90;cm=N(nt,'Math',operation='MAXIMUM');cm.inputs[1].default_value=0;nt.links.new(dt.outputs['Value'],cm.inputs[0]);nt.links.new(cm.outputs[0],gw.inputs[0])
ad=N(nt,'Mix',data_type='RGBA',blend_type='ADD');ad.inputs[0].default_value=1;nt.links.new(sky,ad.inputs[6]);gc=N(nt,'VectorMath',operation='SCALE');gc.inputs[0].default_value=(1.0,.42,.12);nt.links.new(gw.outputs[0],gc.inputs['Scale']);nt.links.new(gc.outputs[0],ad.inputs[7]);nt.links.new(ad.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=.95
# hoop
om=mat('rim',Base_Color=(.75,.11,.015,1),Roughness=.32,Metallic=.35)[0];wh=mat('white',Base_Color=(.8,.8,.78,1),Roughness=.4)[0]
gl=mat('glass',Base_Color=(.9,1,.97,1),Roughness=.02,Alpha=.13,Specular_IOR_Level=.8)[0]
bpy.ops.mesh.primitive_torus_add(major_radius=.2286+.009,minor_radius=.0095,major_segments=96,minor_segments=16,location=(0,0,3.05));bpy.context.object.data.materials.append(om);bpy.ops.object.shade_smooth()
BX=.385;box('bb',(BX,0,3.425),(.015,1.83,1.07),gl)
for c_,d_ in(((0,3.945),(1.83,.05)),((0,2.905),(1.83,.05)),((-.895,3.425),(.05,1.07)),((.895,3.425),(.05,1.07)),((0,3.64),(.61,.05)),((0,3.17),(.61,.05)),((-.28,3.405),(.05,.5)),((.28,3.405),(.05,.5))):box('bbl',(BX-.004,c_[0],c_[1]),(.014 if d_[0]>.1 else .0128,d_[0],d_[1]),wh)
box('br',(.30,0,3.045),(.14,.16,.02),om,.004);box('br2',(.365,0,3.0),(.02,.16,.16),om,.004)
box('bp',(BX,0,2.87),(.06,1.86,.06),pad,.015)
for y in(-.3,.3):cyl((.42,y,3.5),(2.6,y*.6,3.1),.045,dk);cyl((.42,y,2.95),(2.6,y*.6,2.5),.035,dk)
box('post',(2.75,0,1.6),(.28,.42,3.2),dk,.03);box('postp',(2.68,0,1.05),(.36,.55,2.1),pad,.05);box('base',(3.3,0,.2),(1.6,1.1,.4),dk,.03)
nm=mat('net',Base_Color=(.86,.86,.83,1),Roughness=.8)[0]
cu=bpy.data.curves.new('net','CURVE');cu.dimensions='3D';cu.bevel_depth=.0032;cu.bevel_resolution=2;net=L(bpy.data.objects.new('net',cu));cu.materials.append(nm)
NR,NC=8,12
def netpts(bz,ph):
    """bz: ball centre relative to rim (None if away); ph: seconds since exit"""
    G=np.zeros((NR,NC,3))
    for j in range(NR):
        t=j/(NR-1);r=.232-.112*t**.75;zz=-.012-.43*t;sw=0
        if ph is not None and ph>0:
            k=math.exp(-ph*5.5)*math.sin(ph*19);zz+=.20*k*t**1.6;r+=.045*abs(k)*t;sw=.03*math.exp(-ph*3)*math.sin(ph*11)*t
        if bz is not None:
            dz=zz-bz
            if abs(dz)<.125:r=max(r,math.sqrt(max(0,.125**2-dz*dz))+.006)
            elif 0<zz-bz<.3 and bz<-.05:r=max(.075+.05*(1-t),r-.05*t)
            if bz<-.1:zz-=.035*t*min(1,(-bz-.1)/.2)
        for i in range(NC):
            a=2*math.pi*(i+.5*(j%2))/NC;G[j,i]=(r*math.cos(a)+sw,r*math.sin(a)+sw*.5,3.05+zz)
    return G
def setnet(bz=None,ph=None):
    G=netpts(bz,ph);cu.splines.clear()
    for sgn in(0,1):
        for i in range(NC):
            sp=cu.splines.new('POLY');sp.points.add(NR-1);c=i
            for j in range(NR):
                sp.points[j].co=(*G[j,c%NC],1)
                if sgn:c+=1 if j%2 else 0
                else:c-=0 if j%2 else 1
# ball
bm,nt,b=mat('ball',Roughness=.55,Specular_IOR_Level=.4);se=img(nt,R+'tex/seam.png',1);mx=N(nt,'Mix',data_type='RGBA');mx.inputs[6].default_value=(.52,.155,.035,1);mx.inputs[7].default_value=(.012,.010,.009,1);nt.links.new(se.outputs[0],mx.inputs[0])
ns=N(nt,'TexNoise',_Scale=9,_Detail=6);tc=N(nt,'TexCoord');nt.links.new(tc.outputs['Object'],ns.inputs['Vector']);hv=N(nt,'HueSaturation');mr=N(nt,'MapRange');mr.inputs['To Min'].default_value=.6;mr.inputs['To Max'].default_value=1.3;nt.links.new(ns.outputs[0],mr.inputs[0]);nt.links.new(mr.outputs[0],hv.inputs['Value']);nt.links.new(mx.outputs[2],hv.inputs['Color']);nt.links.new(hv.outputs[0],b.inputs['Base Color'])
vo=N(nt,'TexVoronoi',_Scale=290);nt.links.new(tc.outputs['Object'],vo.inputs['Vector']);b1=N(nt,'Bump',_Strength=.5,_Distance=.0012);b1.invert=True;nt.links.new(vo.outputs[0],b1.inputs['Height']);b2=N(nt,'Bump',_Strength=.8,_Distance=.003);b2.invert=True;nt.links.new(se.outputs[0],b2.inputs['Height']);nt.links.new(b1.outputs[0],b2.inputs['Normal']);nt.links.new(b2.outputs[0],b.inputs['Normal'])
def mkball():
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.12,segments=96,ring_count=48);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(bm);o.rotation_mode='XYZ';return o
ball=mkball()
# player clips
HE={}
def headm(f):
    M,B=HE['M'],HE['B'];return M@Matrix.Translation(Vector(B[f]['Head'][0]))@Matrix([[*r] for r in B[f]['Head'][2]]).to_4x4()
def headkey(fr,f):
    n=len(HE['B']);f=max(0,min(n-1.001,f));i=int(f);l_,r_,_=headm(i).decompose();l2,r2,_=headm(min(n-1,i+1)).decompose();e=HE['e'];e.location=l_.lerp(l2,f-i);q=r_.slerp(r2,f-i)
    if q.dot(e.rotation_quaternion)<0:q=-q
    e.rotation_quaternion=q;e.keyframe_insert('location',frame=fr);e.keyframe_insert('rotation_quaternion',frame=fr)
def mkhair():
    H=np.load(R+'hair.npz');MI=H['MI'];rt=H['root']@MI[:3,:3].T+MI[:3,3];nn=H['nor']@MI[:3,:3].T;n=len(rt);g=np.random.default_rng(2)
    y0,y1=np.percentile(rt[:,1],[1,99]);t=np.clip((rt[:,1]-y0)/(y1-y0),0,1);zf=np.clip((rt[:,2]-np.percentile(rt[:,2],2))/np.ptp(rt[:,2]),0,1);tp=np.clip((t-.52)/.36,0,1);tp=tp*tp*(3-2*tp)
    ln=(.0075+.0265*tp+.010*tp*zf)*g.uniform(.72,1.12,n)
    comb=np.stack([.32*tp+0*t,.10*tp-.55*(1-tp),.62*tp-.30*(1-tp)],1);c=g.choice(n,1500,replace=False)
    from mathutils.kdtree import KDTree
    kd=KDTree(len(c));[kd.insert(rt[q],k) for k,q in enumerate(c)];kd.balance();ci=np.array([kd.find(v)[1] for v in rt]);cd=g.normal(size=(len(c),3))*.26*(.18+.82*tp[c][:,None])
    d0=nn*(.55+.35*tp[:,None])+comb*.35+cd[ci]*.6+g.normal(size=(n,3))*.08;d1=nn*.18+comb+cd[ci]+g.normal(size=(n,3))*.10;d0/=np.linalg.norm(d0,axis=1)[:,None];d1/=np.linalg.norm(d1,axis=1)[:,None]
    K=6;P=[rt-nn*.001]
    for k in range(1,K):
        q=(k-.5)/(K-1);d=d0*(1-q)+d1*q;P.append(P[-1]+d*(ln/(K-1))[:,None])
    P=np.stack(P,1);tipc=P[c][ci];w_=(np.linspace(0,1,K)**1.6*.42)[None,:,None]*(.1+.9*tp[:,None,None]);off=rt-rt[c][ci];P=P*(1-w_)+(tipc+off[:,None]*.55)*w_
    FC=np.load(R+'face.npz');h2=lambda v:v@MI[:3,:3].T;P_=[P];RA=[np.tile(np.array([.000095,.000095,.00009,.00008,.00006,.00002],np.float32),n)]
    def tuft(rt,d0,d1,ln,rad):
        d0=d0/np.linalg.norm(d0,axis=1)[:,None];d1=d1/np.linalg.norm(d1,axis=1)[:,None];Q=[rt]
        for k in range(1,K):q=(k-.5)/(K-1);Q.append(Q[-1]+(d0*(1-q)+d1*q)*(ln/(K-1))[:,None])
        P_.append(np.stack(Q,1));RA.append((np.linspace(1,.15,K)[None]*rad[:,None]).ravel().astype(np.float32))
    br=h2(FC['broot'])+MI[:3,3];bn=h2(FC['bnor']);sg=np.sign(br[:,0]);m_=len(br);ax_=abs(br[:,0]);lat=np.clip((ax_-ax_.min())/np.ptp(ax_),0,1)
    lay=np.stack([sg*(.35+.75*lat),.80-1.05*lat,-.15*lat],1)+g.normal(size=(m_,3))*.13;tuft(br-bn*.0004,bn*.45+lay*.8,lay+bn*.06,g.uniform(.0050,.0085,m_)*(1-.25*lat),np.full(m_,.000062))
    sr=h2(FC['sroot'])+MI[:3,3];sn=h2(FC['snor']);m_=len(sr);dn=np.array([0,-.8,.1]);tuft(sr-sn*.0002,sn+dn*.5+g.normal(size=(m_,3))*.2,sn*.6+dn+g.normal(size=(m_,3))*.2,g.uniform(.0008,.0019,m_),np.full(m_,.00004))
    P=np.concatenate(P_);n=len(P);RA=np.concatenate(RA)
    hc=bpy.data.hair_curves.new('hair');hc.add_curves([K]*n);hc.points.foreach_set('position',P.astype(np.float32).ravel());ra=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',RA)
    m=bpy.data.materials.new('hairm');m.use_nodes=True;nt=m.node_tree;h=nt.nodes.new('ShaderNodeBsdfHairPrincipled');h.parametrization='MELANIN';h.inputs['Melanin'].default_value=.84;h.inputs['Melanin Redness'].default_value=.22;h.inputs['Roughness'].default_value=.36;h.inputs['Radial Roughness'].default_value=.45;h.inputs['Random Color'].default_value=.25
    ou=[q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'][0];nt.links.new(h.outputs[0],ou.inputs[0]);hc.materials.append(m);o=L(bpy.data.objects.new('hair',hc));e=L(bpy.data.objects.new('headE',None));e.rotation_mode='QUATERNION';o.parent=e;HE.update(o=o,e=e)
    Fz=np.load(R+'fuzz.npz');q=len(Fz['tri']);hc=bpy.data.hair_curves.new('fuzz');hc.add_curves([4]*q);ra=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',np.tile(np.array([.000048,.000042,.00003,.00001],np.float32),q));m=m.copy();[setattr(z_.inputs['Melanin'],'default_value',.5) for z_ in m.node_tree.nodes if z_.type=='BSDF_HAIR_PRINCIPLED'];hc.materials.append(m);HE['fz']=L(bpy.data.objects.new('fuzz',hc))
    g=np.random.default_rng(5);HE['F']=(Fz['tri'],Fz['bc'],Fz['limb'],g.uniform(.005,.012,q),g.normal(size=(q,3))*.35)
def fuzz(fr):
    if fr not in HE.get('FM',{}):return
    tri,bc,li_,ln,jt=HE['F'];Zb=HE['Z']['body'] if 'Zb' not in HE else HE['Zb'];HE['Zb']=Zb;f=max(0,min(len(Zb)-1.001,HE['FM'][fr]));i=int(f);V=Zb[i]*(1-(f-i))+Zb[i+1]*(f-i);A_=np.array(HE['M']);V=V@A_[:3,:3].T+A_[:3,3]
    p=V[tri];r_=(p*bc[...,None]).sum(1);n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;B=HE['B'];D=np.array([np.array(HE['M'].to_3x3()@(Vector(B[i][y][0])-Vector(B[i][x][0])).normalized()) for x,y in(('LeftForeArm','LeftHand'),('LeftLeg','LeftFoot'),('RightForeArm','RightHand'),('RightLeg','RightFoot'))])[li_]
    d=D+n*.35+jt;d/=np.linalg.norm(d,axis=1)[:,None];d2=D+n*.08+jt;d2/=np.linalg.norm(d2,axis=1)[:,None];s_=(ln/3)[:,None];q1=r_+d*s_;q2=q1+(d+d2)*.5*s_;q3=q2+d2*s_
    hc=HE['fz'].data;hc.points.foreach_set('position',np.stack([r_,q1,q2,q3],1).astype(np.float32).ravel());hc.update_tag()
mkhair()
def clip(name):
    Z=np.load(R+name+'.npz');B,BL,I=pickle.load(open(R+name+'.pkl','rb'));return Z,B,BL,I
PO={k:bpy.data.objects[k] for k in('body','shoes','eyes','brows','lashes','trim','jersey','shorts')}
def place(Z,B,BL,yaw,org,to):
    M=Matrix.Translation(Vector(to))@Matrix.Rotation(yaw,4,'Z')@Matrix.Translation(-Vector(org));A=np.array(M)
    for k,o in PO.items():
        V=Z[k]@A[:3,:3].T+A[:3,3];me=o.data
        if o.data.shape_keys:o.shape_key_clear()
        me.vertices.foreach_set('co',V[0].ravel().astype(np.float32))
        o.shape_key_add(name='k0');me.shape_keys.use_relative=False
        for f in range(1,len(V)):
            kb=o.shape_key_add(name=f'k{f}',from_mix=False);kb.data.foreach_set('co',V[f].ravel().astype(np.float32))
        me.update()
    HE.update(M=M,B=B,Z=Z,FM={});return M
def setclip(fr,f):
    if HE:headkey(fr,f);HE['FM'][fr]=f
    for o in PO.values():
        k=o.data.shape_keys;n=len(k.key_blocks);f=max(0,min(n-1,f));i=int(f);j=min(n-1,i+1);a=k.key_blocks[i].frame;b_=k.key_blocks[j].frame
        k.eval_time=a+(b_-a)*(f-i);k.keyframe_insert('eval_time',frame=fr)
def showplayer(v):
    if HE:HE['o'].hide_render=not v
    for k,o in PO.items():o.hide_render=not v or k in('lashes','brows')
    if 'fz' in HE:HE['fz'].hide_render=not v
# phone
pf=mat('pframe',Base_Color=(.02,.02,.022,1),Roughness=.25,Metallic=.9)[0]
sm,nt,b=mat('screen',Base_Color=(0,0,0,1),Roughness=.06,Coat_Weight=1,Coat_Roughness=.02);scr=img(nt,APP+'r0.jpg');gm=N(nt,'Gamma');gm.inputs[1].default_value=1.35;nt.links.new(scr.outputs[0],gm.inputs[0]);nt.links.new(gm.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.5
SCR={}
def phone(loc,yaw,tilt):
    W_,H_,D_=.0716,.150,.0078
    e=L(bpy.data.objects.new('phone',None));R_=.0112;ou=[]
    for cx,cz,a0 in((W_/2-R_,H_/2-R_,0),(-W_/2+R_,H_/2-R_,90),(-W_/2+R_,-H_/2+R_,180),(W_/2-R_,-H_/2+R_,270)):
        for k in range(13):a=math.radians(a0+k*7.5);ou.append((cx+R_*math.cos(a),cz+R_*math.sin(a)))
    n_=len(ou);bmsh=bpy.data.meshes.new('ph');bmsh.from_pydata([(a,-D_/2,c) for a,c in ou]+[(a,D_/2,c) for a,c in ou],[],[list(range(n_)),list(range(n_,2*n_))[::-1]]+[[i,i+n_,(i+1)%n_+n_,(i+1)%n_] for i in range(n_)]);bmsh.materials.append(pf)
    import bmesh as BM;q=BM.new();q.from_mesh(bmsh);BM.ops.recalc_face_normals(q,faces=q.faces);q.to_mesh(bmsh)
    o=L(bpy.data.objects.new('ph',bmsh));q=o.modifiers.new('v','BEVEL');q.width=.0013;q.segments=3;q.limit_method='ANGLE';q.angle_limit=1
    # rounded screen polygon
    w_,h_,r_=W_/2-.0024,H_/2-.0024,.0085;pts=[]
    for cx,cz,a0 in((w_-r_,h_-r_,0),(-w_+r_,h_-r_,90),(-w_+r_,-h_+r_,180),(w_-r_,-h_+r_,270)):
        for k in range(9):a=math.radians(a0+k*11.25);pts.append((cx+r_*math.cos(a),-D_/2-.0004,cz+r_*math.sin(a)))
    m=bpy.data.meshes.new('scr');m.from_pydata(pts,[],[list(range(len(pts)))[::-1]]);u=m.uv_layers.new();
    for l_ in m.loops:
        p=pts[l_.vertex_index];u.data[l_.index].uv=((p[0]+w_)/(2*w_),(p[2]+h_)/(2*h_))
    so=L(bpy.data.objects.new('scr',m));m.materials.append(sm)
    if m.polygons[0].normal.y>0:m.flip_normals()
    for x in(o,so):x.parent=e
    e.location=Vector(loc)+Vector((0,0,.075));e.rotation_euler=Euler((-tilt,0,yaw));return e
def setscr(n):scr.image=bpy.data.images.load(APP+n+'.jpg',check_existing=True)
# camera
cam=L(bpy.data.objects.new('cam',bpy.data.cameras.new('cam')));s.camera=cam;cam.data.dof.use_dof=True;cam.data.sensor_width=36;cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36;cam.data.clip_start=.01;cam.rotation_mode='QUATERNION'
def look(fr,p,t,lens,foc,fst,shake=.0,roll=0):
    p,t=Vector(p),Vector(t);h=fr*.21
    sk=Vector((math.sin(h*1.3)+.5*math.sin(h*3.1+1),math.sin(h*1.7+2)+.4*math.sin(h*2.9),math.sin(h*1.1+4)+.5*math.sin(h*3.7)))*shake
    t=t+sk*(t-p).length;q=(t-p).to_track_quat('-Z','Y')
    cam.location=p+sk*.3;cam.rotation_quaternion=q;cam.data.lens=lens;cam.data.dof.focus_distance=(Vector(foc)-p).length;cam.data.dof.aperture_fstop=fst
    cam.keyframe_insert('location',frame=fr);cam.keyframe_insert('rotation_quaternion',frame=fr);cam.data.keyframe_insert('lens',frame=fr);cam.data.dof.keyframe_insert('focus_distance',frame=fr)
def ballkey(fr,p,rot=0):
    ball.location=p;ball.rotation_euler=(rot,.5,.3);ball.keyframe_insert('location',frame=fr);ball.keyframe_insert('rotation_euler',frame=fr)
def lin():
    for a in bpy.data.actions:
        try:cs=[c for ly in a.layers for st in ly.strips for cb in st.channelbags for c in cb.fcurves]
        except AttributeError:cs=a.fcurves
        for c in cs:
            for k in c.keyframe_points:k.interpolation='LINEAR'
def traj(p0,p1,T,t):
    p0,p1=Vector(p0),Vector(p1);v=(p1-p0)/T;v.z+=4.905*T;q=p0+v*t;q.z-=4.905*t*t;return q
if os.environ.get('NOLT'):s.cycles.use_light_tree=False
s.render.engine='CYCLES';cy=s.cycles;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.max_bounces=int(os.environ.get('MB','4'));cy.diffuse_bounces=int(os.environ.get('DB','1'));cy.glossy_bounces=2;cy.transmission_bounces=2;cy.transparent_max_bounces=10;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=4;cy.blur_glossy=1
s.render.fps=24;s.render.use_persistent_data=True;s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.55
s.render.image_settings.file_format='PNG'

if not os.environ.get('SMP'):
    for m_ in bpy.data.materials:
        if m_.name.split('.')[0] in('bld','lamp'):m_.cycles.emission_sampling='NONE'
if os.environ.get('NH'):HE['o'].hide_render=True;HE['o'].hide_viewport=True
if os.environ.get('NF'):fn_.node_tree.nodes['Principled BSDF'].inputs['Alpha'].links and fn_.node_tree.links.remove(fn_.node_tree.nodes['Principled BSDF'].inputs['Alpha'].links[0])
s.cycles.debug_use_spatial_splits=False
s.cycles.use_guiding=False
s.cycles_curves.shape='RIBBONS'
