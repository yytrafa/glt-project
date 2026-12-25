import bpy,json,gzip,re,math,sys
import numpy as np
from mathutils import Matrix,Vector,Quaternion
R='@WORK@/';D=R+'mpfb/src/mpfb/data/';A=R+'lists/mhd/package/public/data/'
T=D+'targets/'
def z(v): v=np.asarray(v,float); return np.stack([v[:,0],-v[:,2],v[:,1]],1)*.1
def base():
    V=[];U=[];F=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        p=l.split()
        if not p:continue
        if p[0]=='v':V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':U.append([float(p[1]),float(p[2])])
        elif p[0]=='g':g=p[1]
        elif p[0]=='f':q=[x.split('/') for x in p[1:]];F.append((g,[int(x[0])-1 for x in q],[int(x[1])-1 for x in q]))
    return np.array(V),U,F
def tgt(V,name,w):
    for l in gzip.open(T+name+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#':V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
def mesh(name,V,F,UV=None,mats=()):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(v) for v in V],[],F);
    if UV is not None:
        u=m.uv_layers.new(name='UV');u.data.foreach_set('uv',np.array(UV,float).ravel())
    for a in mats:m.materials.append(a)
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons));m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def pmat(name,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def teximg(nt,path,nc=False):
    n=nt.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(path,check_existing=True)
    if nc:n.image.colorspace_settings.name='Non-Color'
    return n
def compact(V,F,W,uvs):
    idx=sorted({i for f in F for i in f});mp={a:b for b,a in enumerate(idx)}
    return V[idx],[[mp[i] for i in f] for f in F],{b:{mp[i]:x for i,x in d.items() if i in mp} for b,d in W.items()},idx
def groups(o,W):
    for b,d in W.items():
        if d:
            g=o.vertex_groups.new(name=b)
            for i,x in d.items():
                if x>.001:g.add([int(i)],x,'REPLACE')
def three(j):
    d=json.load(open(j));f=d['faces'];i=0;F=[];UI=[]
    while i<len(f):
        t=f[i];i+=1;n=4 if t&1 else 3;F.append(f[i:i+n]);i+=n
        if t&2:i+=1
        if t&4:i+=1
        if t&8:UI.append(f[i:i+n]);i+=n
        if t&16:i+=1
        if t&32:i+=n
        if t&64:i+=1
        if t&128:i+=n
    uv=np.array(d['uvs'][0]).reshape(-1,2);return d,F,[uv[k] for u in UI for k in u]
def build():
    V,U,F=base()
    M='macrodetails/'
    tgt(V,M+'caucasian-male-young',1);tgt(V,M+'universal-male-young-maxmuscle-averageweight',.42);tgt(V,M+'universal-male-young-averagemuscle-minweight',.05);tgt(V,M+'universal-male-young-maxmuscle-minweight',.28);tgt(V,M+'universal-male-young-averagemuscle-averageweight',.25)
    tgt(V,M+'height/male-young-averagemuscle-averageweight-maxheight',.35);tgt(V,M+'proportions/male-young-averagemuscle-averageweight-idealproportions',.6)
    for t_,q_ in(('chin/chin-width-incr',.55),('asym/asym-brown-1-l',.35),('asym/asym-jaw-1-r',.3),('asym/asym-mouth-1-l',.3),('asym/asym-nose-1-r',.3),('asym/asym-eye-2-l',.25),('asym/asym-cheek-1-r',.3),('asym/asym-ear-1-l',.3),('eyes/l-eye-height2-incr',.55),('torso/torso-muscle-pectoral-decr',.75),('torso/measure-shoulder-dist-decr',1.25),('torso/torso-vshape-incr',.12),('torso/torso-muscle-dorsi-incr',.12),('hip/hip-scale-horiz-incr',.12),('buttocks/buttocks-volume-decr',.3),('stomach/stomach-tone-incr',.5),('arms/l-upperarm-muscle-incr',.4),('arms/r-upperarm-muscle-incr',.4),('arms/l-upperarm-shoulder-muscle-incr',.1),('arms/r-upperarm-shoulder-muscle-incr',.1),('arms/l-lowerarm-muscle-incr',.3),('arms/r-lowerarm-muscle-incr',.3),('eyes/r-eye-height2-incr',.55),('chin/chin-bones-incr',.5),('chin/chin-prominent-incr',.35),('chin/chin-height-incr',.25),('head/head-rectangular',.35),('head/head-age-incr',.12),('eyebrows/eyebrows-angle-down',.35),('eyebrows/eyebrows-trans-down',.15),('neck/neck-scale-horiz-incr',.35),('nose/nose-scale-vert-incr',.25),('nose/nose-hump-incr',.25),('cheek/l-cheek-volume-decr',.35),('cheek/r-cheek-volume-decr',.35),('cheek/l-cheek-bones-incr',.3),('cheek/r-cheek-bones-incr',.3)):tgt(V,t_,q_)
    w=json.load(open(D+'rigs/standard/weights.mixamo.json'))['weights'];W={b:dict((int(i),x) for i,x in l) for b,l in w.items()}
    VW=[{} for _ in V]
    for b,d in W.items():
        for i,x in d.items():VW[i][b]=x
    for d in VW:
        s=sum(d.values())
        for k in d:d[k]/=s or 1
    W={b:{i:VW[i][b] for i in d} for b,d in W.items()}
    X=z(V);cube={}
    for g,f,_ in F:
        if g.startswith('joint-'):cube.setdefault(g,set()).update(f)
    rig=json.load(open(D+'rigs/standard/rig.mixamo.json'))['bones']
    def pos(e):
        s=e['strategy']
        if s=='CUBE':return X[list(cube[e['cube_name']])].mean(0)
        if s=='VERTEX':return X[e['vertex_index']]
        return X[e['vertex_indices']].mean(0)
    ground=X[list(cube['joint-ground'])].mean(0)[2];X[:,2]-=ground
    arm=bpy.data.armatures.new('rig');ro=bpy.data.objects.new('rig',arm);bpy.context.collection.objects.link(ro)
    bpy.context.view_layer.objects.active=ro;bpy.ops.object.mode_set(mode='EDIT')
    for n,b in rig.items():
        e=arm.edit_bones.new(n);e.head=pos(b['head']);e.tail=pos(b['tail']);e.roll=b.get('roll',0)
    for n,b in rig.items():
        if b.get('parent'):arm.edit_bones[n].parent=arm.edit_bones[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    S=A+'skins/young_caucasian_male/textures/young_lightskinned_male_diffuse.png'
    # skin: scatter distances 3.7/1.4/0.7 mm (R/G/B), IOR 1.4, forward anisotropy .8
    sk,nt,b=pmat('skin',Roughness=.5,Subsurface_Weight=1.,Subsurface_Scale=.0037,IOR=1.4,Subsurface_Anisotropy=.8,Specular_IOR_Level=.5,Coat_Weight=.04,Coat_Roughness=.25,Sheen_Weight=.05,Sheen_Roughness=.4)
    b.subsurface_method='RANDOM_WALK_SKIN';b.inputs['Subsurface Radius'].default_value=(1,.38,.19)
    lk=nt.links.new;nd=lambda t_,**k:[(lambda n:([setattr(n,a_,v_) if not a_.startswith('_') else setattr(n.inputs[a_[1:].replace('_',' ')],'default_value',v_) for a_,v_ in k.items()],n)[1])(nt.nodes.new('ShaderNode'+t_))][0]
    def mth(op,x,y):
        n=nd('Math',operation=op)
        for i_,v_ in enumerate((x,y)):
            if isinstance(v_,(int,float)):n.inputs[i_].default_value=v_
            else:lk(v_,n.inputs[i_])
        return n.outputs[0]
    def mxx(f,c0,c1,bl='MIX'):
        n=nd('Mix',data_type='RGBA',blend_type=bl)
        for i_,v_ in((0,f),(6,c0),(7,c1)):
            if isinstance(v_,(int,float,tuple)):n.inputs[i_].default_value=v_
            else:lk(v_,n.inputs[i_])
        return n.outputs[2]
    att=lambda q:nd('Attribute',attribute_name=q).outputs['Fac']
    co=nd('TexCoord').outputs['UV']
    def nz(sc,de=3,ro_=.6):
        n=nd('TexNoise',_Scale=float(sc),_Detail=float(de),_Roughness=ro_);lk(co,n.inputs['Vector']);return n.outputs[0]
    def mr(x,a_,b_,c_,d_):
        n=nd('MapRange');lk(x,n.inputs[0])
        for i_,v_ in zip(('From Min','From Max','To Min','To Max'),(a_,b_,c_,d_)):n.inputs[i_].default_value=v_
        return n.outputs[0]
    t=teximg(nt,S);hs=nd('HueSaturation');hs.inputs['Value'].default_value=.83;hs.inputs['Saturation'].default_value=1.0;lk(t.outputs[0],hs.inputs['Color'])
    c_=mxx(mr(nz(34,4),.35,.65,0,.5),hs.outputs[0],(1.0,.86,.82,1),'MULTIPLY')          # blood mottling
    c_=mxx(mr(nz(11,3),.4,.65,0,.35),c_,(.95,.95,.80,1),'MULTIPLY')                      # yellow undertone
    c_=mxx(mth('MULTIPLY',att('red'),.75),c_,(.98,.68,.62,1),'MULTIPLY')                 # nose, cheeks, ears, joints
    fv=nd('TexVoronoi',_Scale=150.);lk(co,fv.inputs['Vector']);wn=nd('SeparateColor');lk(fv.outputs['Color'],wn.inputs[0])
    c_=mxx(mth('MULTIPLY',mth('MULTIPLY',mr(fv.outputs['Distance'],.10,.20,1,0),mr(wn.outputs[0],.78,.95,0,1)),.42),c_,(.60,.38,.27,1),'MULTIPLY')  # freckles
    c_=mxx(mth('MULTIPLY',att('beard'),.62),c_,(.66,.66,.69,1),'MULTIPLY')                # shaved-beard shadow
    c_=mxx(mth('MULTIPLY',att('hair'),.80),c_,(.040,.022,.013,1));lk(c_,b.inputs['Base Color'])
    lk(mth('SUBTRACT',mr(nz(60,4),.3,.7,.46,.60),mth('MULTIPLY',att('oil'),.13)),b.inputs['Roughness'])
    pv=nd('TexVoronoi',_Scale=780.);lk(co,pv.inputs['Vector']);h_=mth('ADD',mth('MULTIPLY',pv.outputs['Distance'],.7),mth('MULTIPLY',nz(330,5,.7),.9))
    bu=nd('Bump',_Strength=.42,_Distance=.0007);lk(h_,bu.inputs['Height']);lk(bu.outputs[0],b.inputs['Normal'])
    ob={}
    bf=[(f,u) for g,f,u in F if g=='body']
    VV,FF,WW,idx=compact(X,[f for f,_ in bf],W,None)
    o=mesh('body',VV,FF,[U[k] for _,u in bf for k in u],[sk]);groups(o,WW);ob['body']=o;ob['body_idx']=idx
    # eyes from helper geometry
    HZ=X[:13380,2].max();gs=lambda c,w_:np.exp(-(((VV-np.array(c))/np.array(w_))**2).sum(1))
    fm_=(abs(VV[:,0])<.006)&(VV[:,2]>HZ-.215)&(VV[:,2]<HZ-.12);nt_=VV[fm_][np.argmin(VV[fm_][:,1])];eyz=X[list(cube['joint-l-eye'])].mean(0) if 'joint-l-eye' in cube else np.array([.033,nt_[1]+.05,HZ-.12]);mo=nt_+np.array([0,0,-.031])
    print('nose',nt_-[0,0,HZ],'eye',eyz-[0,0,HZ],'mouth',mo-[0,0,HZ],[k for k in cube if 'mouth' in k or 'eye' in k or 'head' in k])
    red=gs(nt_,(.016,.03,.016))*.8
    for sx in(-1,1):
        red+=gs((sx*.048,nt_[1]+.045,nt_[2]+.004),(.024,.04,.020))*.75+gs((sx*.092,nt_[1]+.115,nt_[2]+.02),(.018,.035,.035))*.9
    for bn,w_ in[(sd+q,z_) for sd in('Left','Right') for q,z_ in[('ForeArm',.055),('Leg',.075)]+[(f'Hand{f_}{k_}',.014) for f_ in('Index','Middle','Ring','Pinky') for k_ in(1,2,3)]]:red+=gs(pos(rig[P+bn]['head']) if P+bn in rig else pos(rig[bn]['head']),(w_,)*3)*.55
    oil=gs(nt_,(.018,.05,.045))+gs((0,nt_[1]+.02,HZ-.075),(.045,.04,.028))*.8+gs(mo+np.array([0,0,-.035]),(.02,.04,.015))*.6
    zl=nt_[2]-.010;hy=(VV[:,1]<nt_[1]+.118);jm=np.clip((zl+.055*np.clip((abs(VV[:,0])-.028)/.05,0,1)**1.3*.75-VV[:,2])/.012,0,1)*np.clip((VV[:,2]-(HZ-.285))/.03,0,1)*hy;lip=np.exp(-((VV[:,0]/.027)**4+((VV[:,2]-mo[2])/.0115)**4));beard=jm*(1-lip)*(VV[:,2]>HZ-.30)
    for q,v_ in(('red',red),('oil',oil),('beard',beard)):
        a_=o.data.attributes.new(q,'FLOAT','POINT');a_.data.foreach_set('value',np.clip(v_,0,1).astype(np.float32))
    ey,nt,b=pmat('eye',Base_Color=(.75,.72,.68,1),Roughness=.08)
    def prox(name,path,mat,use=None):
        d,F2,uv=three(A+path);ref=np.array(d['metadata']['ref_vIdxs']);we=np.array(d['metadata']['weights']);of=np.array(d['metadata']['offsets'])
        P=(X[ref]*we[:,:,None]).sum(1)+z(of)
        P=P if abs(of).max()<5 else P
        W2={}
        for i,(r,q) in enumerate(zip(ref,we)):
            for a,c in zip(r,q):
                for bn,x in VW[a].items():W2.setdefault(bn,{}).setdefault(i,0);W2[bn][i]+=max(0,c)*x
        o=mesh(name,P,F2,uv,[mat]);groups(o,W2);ob[name]=o;return o
    def tmat(n,img,alpha=False,**k):
        m,nt,b=pmat(n,**k);t=teximg(nt,A+img);nt.links.new(t.outputs[0],b.inputs['Base Color'])
        if alpha:nt.links.new(t.outputs[1],b.inputs['Alpha'])
        return m,nt,b,t
    import glob,os
    prox('shoes','proxies/clothes/shoes05/shoes05.json',tmat('shoe','proxies/clothes/shoes05/textures/shoes05_diffuse.png',Roughness=.5)[0])
    e=[os.path.relpath(x,A) for x in glob.glob(A+'proxies/eyes/HighPolyEyes/**/*.png',recursive=True)+glob.glob(A+'proxies/eyes/materials/**/*.png',recursive=True) if 'thumb' not in x];print('eyes',e)
    eb=[x for x in e if x.endswith('/blue_eye.png')] or e
    if eb:
        # opaque eyeball where the texture is painted; the cornea (alpha 0) is a clear wet shell
        ey,nt,b,t=tmat('eye2',eb[0],Roughness=.10,Specular_IOR_Level=.6,Coat_Weight=1.,Coat_Roughness=.02,Subsurface_Weight=.15,Subsurface_Scale=.002);ou=[q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'][0]
        mxs=nt.nodes.new('ShaderNodeMixShader');cl=nt.nodes.new('ShaderNodeMixShader');tp=nt.nodes.new('ShaderNodeBsdfTransparent');gl_=nt.nodes.new('ShaderNodeBsdfGlossy');gl_.inputs['Roughness'].default_value=.02;fr_=nt.nodes.new('ShaderNodeFresnel');fr_.inputs[0].default_value=1.376
        nt.links.new(fr_.outputs[0],cl.inputs[0]);nt.links.new(tp.outputs[0],cl.inputs[1]);nt.links.new(gl_.outputs[0],cl.inputs[2]);nt.links.new(t.outputs[1],mxs.inputs[0]);nt.links.new(cl.outputs[0],mxs.inputs[1]);nt.links.new(b.outputs[0],mxs.inputs[2]);nt.links.new(mxs.outputs[0],ou.inputs[0])
    prox('eyes','proxies/eyes/HighPolyEyes/HighPolyEyes.json',ey)
    bw=[os.path.relpath(x,A) for x in glob.glob(A+'proxies/eyebrows/eyebrow012/**/*.png',recursive=True) if 'thumb' not in x]
    if bw:prox('brows','proxies/eyebrows/eyebrow012/eyebrow012.json',tmat('brow',bw[0],True,Roughness=.8)[0])
    prox('lashes','proxies/eyelashes/eyelashes02/eyelashes02.json',tmat('lash',[os.path.relpath(x,A) for x in glob.glob(A+'proxies/eyelashes/eyelashes02/textures/*.png')][0],True,Roughness=.6)[0])
    # real strands: rooted on the scalp under the short02 cap, stored in head-bone space
    d,F2,uv=three(A+'proxies/hair/short02/short02.json');ref=np.array(d['metadata']['ref_vIdxs']);we=np.array(d['metadata']['weights']);of=np.array(d['metadata']['offsets'])
    HP=(X[ref]*we[:,:,None]).sum(1)+z(of);from PIL import Image as PI
    ti=np.asarray(PI.open(A+'proxies/hair/short02/textures/short02_diffuse.png').convert('RGBA'));k=0;T3=[]
    for f in F2:
        u=uv[k:k+len(f)];k+=len(f)
        for a in range(1,len(f)-1):T3.append((HP[f[0]],HP[f[a]],HP[f[a+1]],u[0],u[a],u[a+1]))
    P0=np.array([t[:3] for t in T3]);U0=np.array([t[3:] for t in T3]);cr=np.cross(P0[:,1]-P0[:,0],P0[:,2]-P0[:,0]);ar=np.linalg.norm(cr,axis=1);g=np.random.default_rng(4);n=52000
    q=g.choice(len(ar),n,p=ar/ar.sum());b1,b2=np.sqrt(g.random(n)),g.random(n);bc=np.stack([1-b1,b1*(1-b2),b1*b2],1);S_=(P0[q]*bc[...,None]).sum(1);u=(U0[q]*bc[...,None]).sum(1)
    al=ti[np.clip(((1-u[:,1])*511).astype(int),0,511),np.clip((u[:,0]*511).astype(int),0,511),3];S_=S_[al>120]
    from mathutils.bvhtree import BVHTree
    bd=[f for gg,f,_ in F if gg=='body'];tr=BVHTree.FromPolygons([tuple(v) for v in X],bd);Rt=[];Nn=[];Hh=[]
    for v in S_:
        loc,nn,_,dist=tr.find_nearest(Vector(v))
        if dist<.05:Rt.append(loc[:]);Nn.append(nn[:]);Hh.append(dist)
    hb=ro.data.bones[P+'Head'];MI=np.array(hb.matrix_local.inverted())
    d,F2,uv=three(A+'proxies/eyebrows/eyebrow012/eyebrow012.json');ref=np.array(d['metadata']['ref_vIdxs']);we=np.array(d['metadata']['weights']);of=np.array(d['metadata']['offsets']);BP=(X[ref]*we[:,:,None]).sum(1)+z(of)
    ba=np.asarray(PI.open(A+bw[0]).convert('RGBA'));k=0;T4=[]
    for f in F2:
        u=uv[k:k+len(f)];k+=len(f)
        for a in range(1,len(f)-1):T4.append((BP[f[0]],BP[f[a]],BP[f[a+1]],u[0],u[a],u[a+1]))
    def samp(P0,U0,n,gg):
        cr=np.cross(P0[:,1]-P0[:,0],P0[:,2]-P0[:,0]);ar=np.linalg.norm(cr,axis=1);q=gg.choice(len(ar),n,p=ar/ar.sum());b1,b2=np.sqrt(gg.random(n)),gg.random(n);bc=np.stack([1-b1,b1*(1-b2),b1*b2],1);return q,bc,(P0[q]*bc[...,None]).sum(1),None if U0 is None else (U0[q]*bc[...,None]).sum(1)
    P4=np.array([t[:3] for t in T4]);U4=np.array([t[3:] for t in T4]);q,bc,Sb,u=samp(P4,U4,16000,g);hh,ww=ba.shape[:2];al=ba[np.clip(((1-u[:,1])*(hh-1)).astype(int),0,hh-1),np.clip((u[:,0]*(ww-1)).astype(int),0,ww-1),3];Sb=Sb[al>g.integers(60,230,len(al))][:2600]
    nb=[];rb=[]
    for v in Sb:loc,nn,_,_=tr.find_nearest(Vector(v));rb.append(loc[:]);nb.append(nn[:])
    bodyF=np.array([t_ for f,_ in bf for t_ in((f[0],f[1],f[2]),(f[0],f[2],f[3]) if len(f)==4 else (f[0],f[1],f[2]))]);inv={int(v):i for i,v in enumerate(idx)};bt=np.array([[inv[int(x)] for x in f] for f in bodyF]);TP=VV[bt]
    wb=beard[bt].mean(1);sel=np.where(wb>.15)[0];q,bc,Ss,_=samp(TP[sel],None,15000,g);keep=wb[sel][q]>g.random(len(q));Ss=Ss[keep];fn_=np.cross(TP[sel][:,1]-TP[sel][:,0],TP[sel][:,2]-TP[sel][:,0]);fn_/=np.linalg.norm(fn_,axis=1)[:,None]+1e-12;ns_=fn_[q][keep]
    # limb hair: triangle + barycentric so it follows the posed skin
    lt=[];lb=[];ll=[];lim=[]
    for li_,(b0,b1n,nn_,u0,u1) in enumerate([(sd+x,sd+y,m_,p_,q_) for sd in('Left','Right') for x,y,m_,p_,q_ in(('ForeArm','Hand',3400,.12,.97),('Leg','Foot',4200,.10,.90))]):
        A0,A1=np.array(ro.data.bones[P+b0].head_local),np.array(ro.data.bones[P+b1n].head_local);c=TP.mean(1);tt_=((c-A0)@(A1-A0))/((A1-A0)@(A1-A0));ds=np.linalg.norm(c-A0-tt_[:,None]*(A1-A0),axis=1);sl=np.where((tt_>u0)&(tt_<u1)&(ds<.085))[0];q,bc,_,_=samp(TP[sl],None,nn_,g);lt.append(bt[sl][q]);lb.append(bc);lim+=[li_]*nn_
    np.savez(R+'fuzz.npz',tri=np.concatenate(lt),bc=np.concatenate(lb),limb=np.array(lim))
    np.savez(R+'face.npz',broot=np.array(rb),bnor=np.array(nb),sroot=Ss,snor=ns_);print('brow',len(rb),'stubble',len(Ss))
    np.savez(R+'hair.npz',root=np.array(Rt),nor=np.array(Nn),h=np.array(Hh),MI=MI);print('strands',len(Rt),'cap height',np.percentile(Hh,[5,50,95]),'z',np.ptp(np.array(Rt),axis=0))
    from mathutils.kdtree import KDTree
    kd=KDTree(len(Rt));[kd.insert(v,i) for i,v in enumerate(Rt)];kd.balance();dd=np.array([kd.find(Vector(v))[2] for v in VV]);at_=ob['body'].data.attributes.new('hair','FLOAT','POINT');at_.data.foreach_set('value',np.clip(1.25-dd/.010,0,1).astype(np.float32))
    # clothes from tights helper
    tf=[f for g,f,_ in F if g=='helper-tights']
    return ro,ob,X,F,W,VW,rig,tf
def finish(ro,ob):
    for n,o in ob.items():
        if n=='body_idx':continue
        m=o.modifiers.new('arm','ARMATURE');m.object=ro
        o.parent=ro
# ---- BVH retarget
def bvh(path):
    L=open(path).read().split('\n');J=[];st=[];i=0
    while 'MOTION' not in L[i]:
        p=L[i].split()
        if p and p[0] in('ROOT','JOINT'):J.append(dict(n=p[1],p=st[-1] if st else -1,o=None,c=[]));st.append(len(J)-1);end=False
        elif p and p[0]=='End':st.append(st[-1]);end=True
        elif p and p[0]=='OFFSET':
            if J[st[-1]]['o'] is None:J[st[-1]]['o']=np.array([float(x) for x in p[1:]])
        elif p and p[0]=='CHANNELS':J[st[-1]]['c']=p[2:]
        elif p and p[0]=='}':st.pop()
        i+=1
    M=[[float(x) for x in l.split()] for l in L[i+3:] if l.strip()];return J,np.array(M)
C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
def fk(J,row):
    k=0;G=[]
    for j in J:
        r=Matrix.Identity(3);off=Vector(j['o'])
        for c in j['c']:
            v=row[k];k+=1
            if c.endswith('position'):
                if j['p']<0:off['XYZ'.index(c[0])]=v
            else:r=r@Matrix.Rotation(math.radians(v),3,c[0])
        if j['p']<0:G.append((r,off))
        else:
            pr,pp=G[j['p']];G.append((pr@r,pp+pr@off))
    return {j['n']:(C@g[0]@C.transposed(),C@g[1]) for j,g in zip(J,G)}
MAP={'Hips':('Hips','LowerBack'),'Spine':('LowerBack','Spine'),'Spine1':('Spine','Spine1'),'Spine2':('Spine1','Neck'),'Neck':('Neck','Head'),'Head':('Head',None)}
for s in('Left','Right'):
    MAP.update({s+'Shoulder':(s+'Shoulder',s+'Arm'),s+'Arm':(s+'Arm',s+'ForeArm'),s+'ForeArm':(s+'ForeArm',s+'Hand'),s+'Hand':(s+'Hand',s+'FingerBase'),s+'UpLeg':(s+'UpLeg',s+'Leg'),s+'Leg':(s+'Leg',s+'Foot'),s+'Foot':(s+'Foot',s+'ToeBase')})
SHK=[1.]
ORDER=['Hips','Spine','Spine1','Spine2','Neck','Head']+[a+b for a in('Left','Right') for b in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot')]
P='mixamorig:'
def retarget(ro,path,f0,f1,step,start=1,curl=.35,fixup=None):
    J,M=bvh(path);T=fk(J,M[0])
    rest={n:ro.data.bones[P+n].matrix_local.to_3x3() for n in ORDER};AL={}
    for n in ORDER:
        a,c=MAP[n];rd=(rest[n]@Vector((0,1,0))).normalized()
        if c and n not in('Hips','Spine','Spine1','Spine2','Neck','LeftFoot','RightFoot'):
            sd=(T[c][1]-T[a][1])
            AL[n]=rd.rotation_difference(sd.normalized()).to_matrix() if sd.length>1e-6 else Matrix.Identity(3)
        else:AL[n]=Matrix.Identity(3)
    sc=ro.data.bones[P+'Hips'].head_local.z/(T['Hips'][1].z-min(T['LeftToeBase'][1].z,T['RightToeBase'][1].z)+.8)
    fr=list(range(f0,f1,step))
    zmin=min(min(g['LeftToeBase'][1].z,g['RightToeBase'][1].z) for g in(fk(J,M[f]) for f in range(f0,f1,8)))
    for b in ro.pose.bones:b.rotation_mode='QUATERNION'
    prev={}
    for k,f in enumerate(fr):
        S=fk(J,M[f]);w={}
        for n in ORDER:
            a=MAP[n][0];d=S[a][0]@T[a][0].transposed();w[n]=(d@AL[n]@rest[n])
            if 'Shoulder' in n and SHK[0]<1:
                ca=w['Spine2']@rest['Spine2'].transposed()@rest[n];w[n]=ca.to_quaternion().slerp(w[n].to_quaternion(),SHK[0]).to_matrix()
        for n in ORDER:
            pb=ro.pose.bones[P+n];pn=pb.parent.name[len(P):] if pb.parent else None
            lr=pb.bone.matrix_local.to_3x3()
            if pn:q=(rest[pn].transposed()@lr).transposed()@(w[pn].transposed()@w[n])
            else:q=lr.transposed()@w[n]
            q=q.to_quaternion()
            if n in prev and prev[n].dot(q)<0:q=-q
            prev[n]=q.copy();pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=start+k)
        h=ro.pose.bones[P+'Hips'];loc=S['Hips'][1].copy();loc.z-=zmin;loc*=sc;loc.z+=.035
        h.location=h.bone.matrix_local.to_3x3().transposed()@(loc-h.bone.head_local);h.keyframe_insert('location',frame=start+k)
    for s in('Left','Right'):
        for fn in('Index','Middle','Ring','Pinky','Thumb'):
            for i in(1,2,3):
                pb=ro.pose.bones[P+f'{s}Hand{fn}{i}'];pb['c']=1
    return len(fr),sc
