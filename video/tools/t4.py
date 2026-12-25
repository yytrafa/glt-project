import sys;sys.path.insert(0,'@WORK@')
import bpy,time,pickle;bpy.ops.wm.read_factory_settings(use_empty=True)
from cloth import *
clip=sys.argv[1]
ro,ob,X,F,W,VW,rig,tf=build();finish(ro,ob);J,S=dress(ro,ob,X,VW,tf)
s=bpy.context.scene;s.render.fps=24;PRE=24
for b in ro.pose.bones:b.rotation_mode='QUATERNION';b.keyframe_insert('rotation_quaternion',frame=1);b.keyframe_insert('location',frame=1)
CL={'ft':('124/124_04',386,717,.22),'ftd':('124/124_04',20,265,.2),'shrug':('141/141_21',40,270,.33),'shot':('124/124_03',350,681,.22),'idle':('124/124_03',1,341,.22),'drib':('006/06_13',235,475,.16),'squat':('014/14_06',1080,1330,1.15),'stretch':('014/14_06',2330,2660,.12)}
bv,a0,a1,cur=CL[clip];ST=3 if clip=='shrug' else 5
SHK[0]={'shrug':.42,'ftd':.6}.get(clip,1.)
n,sc=retarget(ro,R+'cmu/data/'+bv+'.bvh',a0,a1,ST,start=PRE)
fingers(ro,PRE,cur)
ball=[None]*n
if clip=='ft':
    kn={}
    for f in range(n):
        s.frame_set(PRE+f);kn[f]=(ro.pose.bones[P+'RightHand'].tail.copy(),ro.pose.bones[P+'LeftHand'].tail.copy(),ro.pose.bones[P+'RightArm'].head.copy())
    d=sum(((kn[f][0]-kn[f][2]) for f in range(40,50)),Vector());d.z=0;d.normalize();print('dir',d)
    side=Vector((d.y,-d.x,0)) # player's right
    G0,REL=14,30;up=Vector((0,0,1))
    def hrest(sd):
        B=ro.data.bones;h=B[P+sd+'Hand'].matrix_local.to_3x3();f=(h@Vector((0,1,0))).normalized()
        a=(B[P+sd+'HandPinky1'].head_local-B[P+sd+'HandIndex1'].head_local);n_=f.cross(a).normalized()
        if n_.z>0:n_=-n_
        return h,f,n_
    def basis(f,n_):
        n_=(n_-f*n_.dot(f)).normalized();return Matrix((f,n_,f.cross(n_))).transposed()
    em={}
    for sd in('Right','Left'):
        e=bpy.data.objects.new('ik'+sd,None);bpy.context.collection.objects.link(e);e.rotation_mode='QUATERNION';em[sd]=e
        c=ro.pose.bones[P+sd+'ForeArm'].constraints.new('IK');c.target=e;c.chain_count=2;c.iterations=200
        q=ro.pose.bones[P+sd+'Hand'].constraints.new('COPY_ROTATION');q.target=e
        for f,v in((0,0),(G0-5,0),(G0,1),(REL,1),(REL+(7 if sd=='Right' else 5),0)):
            for cc in(c,q):cc.influence=v;cc.keyframe_insert('influence',frame=PRE+f)
    C={f:(kn[f][0]+kn[f][1])/2+d*.05 for f in range(G0-4,REL+4)}
    for it in range(2):C={f:(C.get(f-1,C[f])+C[f]*2+C.get(f+1,C[f]))/4 for f in C}
    for f in C:
        t=min(1,max(0,(f-G0)/(REL-G0)))
        nr=(d*(.95-.25*t)+up*(.35+.4*t)-side*.12).normalized();fr=(up*1.0-d*(.45+.2*t)-side*.1);fr=(fr-nr*fr.dot(nr)).normalized()
        nl=(side*.95+d*.15).normalized();fl=(up*.95+d*.25);fl=(fl-nl*fl.dot(nl)).normalized()
        for sd,nn,ff in(('Right',nr,fr),('Left',nl,fl)):
            h,f_,n_=hrest(sd);m=basis(ff,nn)@basis(f_,n_).transposed()@h
            e=em[sd];w_=C[f]-nn*.137-ff*.08
            if f>REL:w_=w_-nn*(.03*(f-REL) if sd=='Left' else 0)
            e.location=w_;e.rotation_quaternion=m.to_quaternion();e.keyframe_insert('location',frame=PRE+f);e.keyframe_insert('rotation_quaternion',frame=PRE+f)
        if G0<=f<=REL:ball[f]=tuple(C[f])
    info=dict(dir=tuple(d),rel=REL,g0=G0)
    for fr_,cu in((PRE+G0-3,.22),(PRE+G0,.3),(PRE+REL,.3),(PRE+REL+5,.45)):fingers(ro,fr_,cu)
else:info={}
s.frame_start=1;s.frame_end=PRE+n-1
for o in(J,S):
    o.modifiers['cloth'].point_cache.frame_start=1;o.modifiers['cloth'].point_cache.frame_end=s.frame_end
    o.modifiers['sub'].show_viewport=False;o.modifiers['sol'].show_viewport=False
names=['body','shoes','eyes','brows','lashes','jersey','shorts'];rec={k:[] for k in names};bones=[]
for f in range(1,s.frame_end+1):
    s.frame_set(f);dg=bpy.context.evaluated_depsgraph_get()
    if f>=PRE:
        for k in names:
            e=ob[k].evaluated_get(dg);m=e.data;a=np.zeros(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',a);M=np.array(e.matrix_world);rec[k].append((a.reshape(-1,3)@M[:3,:3].T+M[:3,3]).astype(np.float32))
        bones.append({b.name[len(P):]:[tuple(b.head),tuple(b.tail),[tuple(r) for r in b.matrix.to_3x3()]] for b in ro.pose.bones})
from mathutils.bvhtree import BVHTree
PF=[tuple(p.vertices) for p in ob['body'].data.polygons];SF=[tuple(p.vertices) for p in S.data.polygons];JF=J.data
LP,AD=loops(JF);print('loops',[len(l) for l in LP]);rec['trim']=[];jad=[[] for _ in JF.vertices]
for e_ in JF.edges:a_,b_=e_.vertices;jad[a_].append(b_);jad[b_].append(a_)
for k_ in range(len(rec['body'])):
    tr=BVHTree.FromPolygons([tuple(v) for v in rec['body'][k_]],PF);sv=rec['shorts'][k_];ts=BVHTree.FromPolygons([tuple(v) for v in sv],SF);jv=rec['jersey'][k_];ztop=np.percentile(sv[:,2],97)
    for it in range(2):
        for i_,v in enumerate(jv):
            v=Vector(v);loc,nn,_,ds=tr.find_nearest(v,.06)
            if loc is not None and (v-loc).dot(nn)<.006:v=loc+nn*.006
            if v.z<ztop+.02:
                l2,n2,_,ds=ts.find_nearest(v,.07)
                if l2 is not None:
                    bl,bn,_,_=tr.find_nearest(l2);n2=n2 if n2.dot(bn)>0 else -n2
                    if (v-l2).dot(n2)<.0065:v=l2+n2*.0065
            jv[i_]=v
        if it==0:jv[:]=.6*jv+.4*np.array([jv[a].mean(0) for a in jad])
    for L_ in LP:
        q=jv[L_].astype(float)
        for it in range(44):q=q+(.5 if it%2==0 else -.505)*((np.roll(q,1,0)+np.roll(q,-1,0))/2-q)
        jv[L_]=q
    ring=set(x for A_ in AD for a_ in A_ for x in a_)
    for x in ring:jv[x]=.45*jv[x]+.55*jv[jad[x]].mean(0)
    for x in ring|set(x for L_ in LP for x in L_):
        v=Vector(jv[x]);loc,nn,_,ds=tr.find_nearest(v,.05)
        if loc is not None and (v-loc).dot(nn)<.006:jv[x]=loc+nn*.006
    tv,hem=trimverts(jv,LP,AD,tr);rec['trim'].append(tv)
TF,TM=trimfaces(LP,hem)
tg=pmat('trimg',Base_Color=(.008,.10,.038,1),Roughness=.7,Sheen_Weight=.3)[0];tw=pmat('trimw',Base_Color=(.70,.70,.67,1),Roughness=.75,Sheen_Weight=.3)[0]
for m_ in(tg,tw):
    nt_=m_.node_tree;gc=nt_.nodes.new('ShaderNodeTexCoord');wv=nt_.nodes.new('ShaderNodeTexNoise');wv.inputs['Scale'].default_value=700;nt_.links.new(gc.outputs['Object'],wv.inputs['Vector']);bb=nt_.nodes.new('ShaderNodeBump');bb.inputs['Strength'].default_value=.4;bb.inputs['Distance'].default_value=.001;nt_.links.new(wv.outputs[0],bb.inputs['Height']);nt_.links.new(bb.outputs[0],nt_.nodes['Principled BSDF'].inputs['Normal'])
to=mesh('trim',rec['trim'][0],TF,None,[tg,tw]);to.data.polygons.foreach_set('material_index',TM);ob['trim']=to
np.savez(R+clip+'.npz',**{k:np.array(v) for k,v in rec.items()});pickle.dump((bones,ball,info),open(R+clip+'.pkl','wb'))
if clip=='ft':
    for o in list(ob.values()):
        if isinstance(o,bpy.types.Object):
            for m in list(o.modifiers):
                if m.type in('ARMATURE','CLOTH','COLLISION'):o.modifiers.remove(m)
            o.parent=None;o.vertex_groups.clear()
            for m in o.modifiers:m.show_viewport=True
    for o in list(bpy.data.objects):
        if o.type in('EMPTY','ARMATURE'):bpy.data.objects.remove(o)
    for k_ in('body','shoes'):
        m_=ob[k_].modifiers.new('sub','SUBSURF');m_.levels=0;m_.render_levels=1
    bpy.ops.wm.save_as_mainfile(filepath=R+'player.blend')
print('ok',clip,n)
