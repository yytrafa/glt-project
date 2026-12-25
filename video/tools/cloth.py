from char import *
import bmesh
def garment(name,X,tf,VW,sel,push,mat,sub=1,level=()):
    fs=[f for f in tf if all(sel(X[i],VW[i]) for i in f)]
    idx=sorted({i for f in fs for i in f});mp={a:b for b,a in enumerate(idx)}
    V=np.array([push(X[i],VW[i]) for i in idx]);W={}
    for i in idx:
        for b,x in VW[i].items():W.setdefault(b,{})[mp[i]]=x
    FF=[[mp[i] for i in f] for f in fs]
    from collections import Counter
    ec=Counter(tuple(sorted((f[k],f[(k+1)%len(f)]))) for f in FF for k in range(len(f)));nb={}
    for (p,q),c in ec.items():
        if c==1:nb.setdefault(p,[]).append(q);nb.setdefault(q,[]).append(p)
    for it in range(30):
        N2=V.copy()
        for p,q in nb.items():N2[p]=V[p]+(.5 if it%2==0 else -.52)*(np.mean([V[x] for x in q],0)-V[p])
        V=N2
        if it%10==9:
            # relax the ring next to the border so quads stay even
            adj={}
            for f in FF:
                for k in range(len(f)):adj.setdefault(f[k],set()).add(f[(k+1)%len(f)]);adj.setdefault(f[(k+1)%len(f)],set()).add(f[k])
            for p in {x for q in nb for x in adj[q] if x not in nb}:V[p]=V[p]*.6+.4*np.mean([V[x] for x in adj[p]],0)
    if level:
        B=[p for p in nb];lo=min(V[p][2] for p in B)
        for p in B:
            for t_ in level:
                if abs(V[p][2]-t_)<.05:V[p][2]=t_
    o=mesh(name,V,FF,None,[mat]);groups(o,W)
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    if sub:
        m=o.modifiers.new('s','SUBSURF');m.levels=sub;bpy.ops.object.modifier_apply(modifier='s')
    me=o.data;n=len(me.vertices);co=np.zeros(n*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    uv=me.uv_layers.new(name='UV');me.update()
    cy=np.median(co[:,1])
    for p in me.polygons:
        s=1 if p.center[1]<cy else -1
        for li in p.loop_indices:
            v=co[me.loops[li].vertex_index];uv.data[li].uv=(.5+s*v[0]/.9,(v[2]-.75)/.9)
    return o,co
def arms(w):return sum(x for b,x in w.items() if any(k in b for k in('Arm','ForeArm','Hand')))
def fabric(name,col,img=None):
    m,nt,b=pmat(name,Roughness=.78,Sheen_Weight=.25,Specular_IOR_Level=.3)
    if img:t=teximg(nt,img);nt.links.new(t.outputs[0],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=col
    m.node_tree.nodes['Principled BSDF'].inputs['Sheen Roughness'].default_value=.4;co=nt.nodes.new('ShaderNodeTexCoord');v=nt.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=230
    nt.links.new(co.outputs['UV'],v.inputs['Vector']);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.002
    nt.links.new(v.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal']);return m
def dress(ro,ob,X,VW,tf):
    H=X[:13380,2].max();waist=ro.data.bones[P+'Spine'].head_local.z;crotch=ro.data.bones[P+'LeftUpLeg'].head_local.z-.07;knee=ro.data.bones[P+'LeftLeg'].head_local.z
    sh=ro.data.bones[P+'LeftArm'].head_local;nk=ro.data.bones[P+'Neck'].head_local
    print('waist',waist,'crotch',crotch,'knee',knee,'sh',tuple(sh),'neck',tuple(nk))
    cx=ro.data.bones[P+'Hips'].head_local.y
    def js(v,w):
        r=math.hypot(v[0],v[1]-nk.y);
        return v[2]>waist-.20 and arms(w)<.62 and abs(v[0])<sh.x+.004 and not(v[2]>nk.z-.16 and abs(v[0])>.168) and not(v[2]>nk.z-.075 and r<.083) and not(v[1]<nk.y and v[2]>nk.z-.14 and abs(v[0])<.072)
    def jp(v,w):
        k=np.clip((sh.z-v[2])/.35,0,1);c=np.array([0,cx if v[2]<1.3 else nk.y,v[2]]);d=v-c;d[2]=0;L=np.linalg.norm(d)+1e-6
        lo=np.clip((waist+.10-v[2])/.12,0,1);return v+d/L*(.007+.028*k+.010*lo)
    top=waist+.03
    def ss(v,w):return knee+.02<v[2]<top and arms(w)<.3
    def sp(v,w):
        lx=ro.data.bones[P+('LeftUpLeg' if v[0]>0 else 'RightUpLeg')].head_local.x
        k=np.clip((top-v[2])/(top-knee),0,1);c=np.array([lx if v[2]<crotch else 0,cx,v[2]]);d=v-c;d[2]=0;L=np.linalg.norm(d)+1e-6
        q=v+d/L*(.016+.040*k)
        if v[2]<crotch+.03:
            q[0]=max(q[0],.006) if v[0]>0 else min(q[0],-.006)
        return q
    J,jc=garment('jersey',X,tf,VW,js,jp,fabric('jersey',None,R+'tex/jersey.png'),2)
    S,sc=garment('shorts',X,tf,VW,ss,sp,fabric('shorts',(.010,.115,.045,1)),1,(knee+.045,top-.012))
    print('garments',len(J.data.vertices),len(S.data.vertices))
    for o,co,pin in((J,jc,lambda v:np.clip((v[2]-(sh.z-.045))/.04,0,1)),(S,sc,lambda v:np.clip((v[2]-(top-.09))/.04,0,1))):
        g=o.vertex_groups.new(name='pin')
        for i,v in enumerate(co):
            x=float(pin(v))
            if x>0:g.add([i],x,'REPLACE')
        a=o.modifiers.new('arm','ARMATURE');a.object=ro
        c=o.modifiers.new('cloth','CLOTH');s=c.settings;s.quality=7;s.mass=.18;s.tension_stiffness=12;s.compression_stiffness=12;s.shear_stiffness=4;s.bending_stiffness=.35;s.air_damping=1.2;s.bending_stiffness=.35 if o is S else .06;s.mass=.18 if o is S else .42;s.air_damping=1.2 if o is S else 2.2;s.vertex_group_mass='pin';s.pin_stiffness=1
        q=c.collision_settings;q.collision_quality=3;q.distance_min=.006;q.use_self_collision=False
        so=o.modifiers.new('sol','SOLIDIFY');so.thickness=.003;so.offset=0
        su=o.modifiers.new('sub','SUBSURF');su.levels=1;su.render_levels=1
        ob[o.name]=o
    b=ob['body'];b.modifiers.new('col','COLLISION');b.collision.thickness_outer=.006;b.collision.cloth_friction=8
    return J,S
def fingers(ro,f,curl,thumb=.2,spread=.0):
    for s in('Left','Right'):
        for fn in('Index','Middle','Ring','Pinky'):
            for i in(1,2,3):
                pb=ro.pose.bones[P+f'{s}Hand{fn}{i}'];pb.rotation_mode='XYZ';pb.rotation_euler=(curl*(1 if i<3 else .7)*{'Index':.75,'Middle':1,'Ring':1.18,'Pinky':1.32}[fn],0,0);pb.keyframe_insert('rotation_euler',frame=f)
def bake(s,o):
    pass

def loops(me):
    from collections import Counter
    ec=Counter(k for p in me.polygons for k in p.edge_keys);nb={}
    for (a,b),c in ec.items():
        if c==1:nb.setdefault(a,[]).append(b);nb.setdefault(b,[]).append(a)
    out=[];seen=set()
    for s0 in nb:
        if s0 in seen:continue
        L=[s0];seen.add(s0)
        while True:
            n=[x for x in nb[L[-1]] if x not in seen]
            if not n:break
            L.append(n[0]);seen.add(n[0])
        if len(L)>12:out.append(L)
    adj={}
    for e in me.edges:
        a,b=e.vertices;adj.setdefault(a,[]).append(b);adj.setdefault(b,[]).append(a)
    return out,[[[x for x in adj[v] if x not in nb] or adj[v] for v in L] for L in out]
CS=12
def trimverts(co,LP,AD,tr):
    V=[]
    zs=[np.mean(co[L][:,2]) for L in LP];hem=int(np.argmin(zs))
    for li,(L,A) in enumerate(zip(LP,AD)):
        p=co[L].astype(float);q=np.array([co[a].mean(0) for a in A]);
        for _ in range(3):p=p*.5+.25*(np.roll(p,1,0)+np.roll(p,-1,0))
        t=np.roll(p,-1,0)-np.roll(p,1,0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;i=q-p;i-=t*(i*t).sum(1)[:,None]
        for _ in range(4):i=i*.5+.25*(np.roll(i,1,0)+np.roll(i,-1,0))
        i/=np.linalg.norm(i,axis=1)[:,None]+1e-9;n=np.cross(t,i)
        nn=np.array([tr.find_nearest(Vector(x))[1][:] for x in p]);n*=np.sign((n*nn).sum(1).mean() or 1)
        w,h=(.0070,.0034) if li==hem else (.0092,.0044);c=p+i*w*.55+n*.0006
        for k in range(CS):
            a=2*math.pi*k/CS;ca,sa=math.cos(a),math.sin(a);V.append(c+i*w*np.sign(ca)*abs(ca)**.6+n*h*np.sign(sa)*abs(sa)**.6)
    return np.concatenate([np.stack(V[li*CS:(li+1)*CS],1).reshape(-1,3) for li in range(len(LP))]).astype(np.float32),hem
def trimfaces(LP,hem):
    F=[];M_=[];o=0
    for li,L in enumerate(LP):
        n=len(L)
        for a in range(n):
            for k in range(CS):b=(a+1)%n;k2=(k+1)%CS;F.append((o+a*CS+k,o+a*CS+k2,o+b*CS+k2,o+b*CS+k));M_.append(1 if li==hem else 0)
        o+=n*CS
    return F,M_
