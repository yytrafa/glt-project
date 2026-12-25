from scene import *
sh=sys.argv[1];frs=sys.argv[2];sc=float(sys.argv[3]);spp=int(sys.argv[4]);out=sys.argv[5]
s.render.resolution_x=int(1080*sc);s.render.resolution_y=int(1920*sc);s.cycles.samples=spp
setnet();showplayer(False);hooks={}
SP=(-4.45,0,0)
def player(c='ft',spot_=SP,face=0.,mid=30):
    Z,B,BL,I=clip(c);showplayer(True)
    if I:d=Vector(I['dir'])
    else:q=Vector(B[mid]['LeftUpLeg'][0])-Vector(B[mid]['RightUpLeg'][0]);d=Vector((q.y,-q.x,0))
    h=Vector(B[mid]['Hips'][0]);return place(Z,B,BL,face-math.atan2(d.y,d.x),(h.x,h.y,0),spot_),B,BL,I
TT=.98
def shotball(M,BL,I,f,end=(0,0,3.05)):
    if f<I['g0']:return None
    if f<=I['rel']:i=int(f);j=min(i+1,I['rel']);return (M@Vector(BL[i])).lerp(M@Vector(BL[j]),f-i)
    t=(f-I['rel'])/24
    if t<=TT:return traj(M@Vector(BL[I['rel']]),end,TT,t)
    return drop(t-TT)
def drop(t):return Vector((1.1*min(t,.05)+.35*max(0,t-.05),0,3.05-4.6*t if t<.03 else 3.05-.138-3.0*(t-.03)-4.4*(t-.03)**2))
def netfor(t):
    z_=drop(t).z-3.05 if t>0 else 9;setnet(z_ if t>-.03 and -.62<z_<.13 else None,t-.17 if t>.17 else None)
def aim(l,p,t,e,c=None):
    l.location=p;l.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();l.data.energy=e
    if c:l.data.color=c
RL=spot((0,-3,4.6),(-4.4,0,1.3),0,(1,.86,.70),.45,46);RK=spot((-7.5,2.6,4.4),(-4.4,0,1.5),0,(1,.62,.34),.4,46)
def fill(e=620):aim(RL,(-.6,-3.2,4.4),(-4.4,0,1.35),e)
if sh=='A':
    M,B,BL,I=player();nf=48;aim(RL,(-8.2,-3.4,4.8),(-4.4,0,1.3),420)
    for fr in range(-1,nf+2):
        f=18+fr;setclip(fr,f);p=shotball(M,BL,I,f);ballkey(fr,p or(0,0,-9),-fr*.33);k=fr/nf;ez=k*k*(3-2*k)
        look(fr,(-7.55+.45*ez,1.15-.1*k,.95+.1*k),(-1.4+.3*k,-.12,2.08+.12*k),27+3*ez,(-4.4+2.4*ez,0,1.6),3.2,.0022)
    hooks['pre']=lambda fr:netfor((fr+18-I['rel'])/24-TT)
elif sh=='B':
    M,B,BL,I=player('ftd',mid=8);nf=48;n_=len(B);print('sep',(Vector(B[5]['RightHand'][1])-Vector(B[5]['LeftHand'][1])).length)
    wbm=mat('bud',Base_Color=(.86,.86,.85,1),Roughness=.12,Coat_Weight=.6)[0];X=np.load(R+'ftd.npz')['body'];H0=headm(0).inverted()@M;P0=np.array([H0@Vector(v) for v in X[0]]);Q=P0[(P0[:,1]>-.02)&(P0[:,1]<.2)&(np.linalg.norm(P0,axis=1)<.24)]
    ex=Q[(Q[:,0]<-.055)&(Q[:,0]>-.125)&(Q[:,1]>.055)&(Q[:,1]<.17)&(Q[:,2]>-.09)&(Q[:,2]<.06)];ear=ex[np.argsort(-ex[:,0])[-40:]].mean(0);print('ear',ear)
    DB=Vector((ear[0]+.0135,ear[1]-.012,ear[2]+.017));bpy.ops.mesh.primitive_uv_sphere_add(radius=.0092,segments=32,ring_count=16,location=DB);b1_=bpy.context.object;b1_.scale=(.85,1,1);bpy.ops.object.shade_smooth();b1_.data.materials.append(wbm)
    st=cyl(DB+Vector((-.004,-.002,.002)),DB+Vector((-.007,-.033,.010)),.0031,wbm,24);q=st.modifiers.new('b','BEVEL');q.width=.0025;q.segments=4
    for o in(b1_,st):o.parent=HE['e']
    EP=[headm(f)@Vector(ear) for f in range(n_)];m0=headm(8).to_3x3();fd=m0@Vector((0,0,1));fd.z=0;fd.normalize();sd=Vector((fd.y,-fd.x,0))
    av=lambda f:sum((EP[max(0,min(n_-1,int(f)+k))].lerp(EP[max(0,min(n_-1,int(f)+k+1))],f-int(f)) for k in range(-7,8)),Vector())/15
    for fr in range(-1,nf+2):
        f=max(0,fr*.17);setclip(fr,f);k=fr/nf;c0=av(f);i_=int(f);hh=[(M@Vector(B[q]['RightHand'][1])+M@Vector(B[q]['LeftHand'][1]))/2+fd*.05 for q in(i_,i_+1)];ballkey(fr,hh[0].lerp(hh[1],f-i_),0);look(fr,c0+sd*(.88-.24*k)+fd*(.62-.06*k)+Vector((0,0,.018)),c0+fd*.045+Vector((0,0,.043)),58,c0,2.6,.0018)
    v0=EP[8];aim(RL,v0+sd*2.0+fd*1.7+Vector((0,0,1.2)),v0,105);aim(RK,v0-fd*2.2+sd*.6+Vector((0,0,.9)),v0,110)
elif sh in('P1','P2'):
    nf={'P1':36,'P2':34}[sh];M,B,BL,I=player();fill()
    PL=Vector((-1.15,-.40,0));ph=phone(PL,math.radians(90-4),.20);R3=ph.rotation_euler.to_matrix();c0=ph.location.copy();up=R3@Vector((0,0,1));nn=R3@Vector((0,-1,0));sx_=R3@Vector((1,0,0))
    bot=mat('bottle',Base_Color=(.03,.16,.08,1),Roughness=.2,Metallic=.6)[0];cyl(PL-nn*.062*1.0-Vector((0,0,PL.z-nn.z*0)),PL-nn*.062+Vector((0,0,.105)),.031,bot,48)
    for fr in range(-1,nf+2):
        k=fr/nf;f=(18+fr) if sh=='P1' else 46+fr*.5;setclip(fr,f);p=shotball(M,BL,I,f) if sh=='P1' else None;ballkey(fr,p or(0,0,-9),-fr*.4)
        if sh=='P1':look(fr,c0+nn*(.40-.05*k)+sx_*(.03-.03*k)+up*.0,c0+up*.062+sx_*(-.004),34,c0+nn*.004,3.0,.0016)
        else:look(fr,c0+up*.022+nn*(.235-.055*k)+sx_*(.02-.03*k),c0+up*.020,42,c0+up*.02,3.4,.0014)
    hooks['pre']=lambda fr:setscr(('r0' if fr<14 else 'r1') if sh=='P1' else ('r6' if fr<9 else 'r7'))
elif sh in('N2','N3','N4','N5'):
    nf=14;hit=5
    def bp_(fr):
        t=(fr-hit)/24;return traj((-4.25,0,2.3),(0,0,3.05),1.0,1.0+t) if t<=0 else drop(t)
    C={'N2':((-.62,-.75,1.95),(0,0,2.86),34),'N3':((-.25,-1.75,3.02),(0,.0,3.0),44),'N4':((-1.75,.62,2.42),(0,0,3.10),44),'N5':((-.38,.34,4.62),(-.02,0,3.0),30)}[sh]
    for fr in range(-1,nf+2):k=fr/nf;ballkey(fr,bp_(fr),-fr*.4);p=Vector(C[0]);t_=Vector(C[1]);look(fr,p.lerp(t_,.06*k),t_,C[2],(0,0,3.02),2.6,.0028)
    hooks['pre']=lambda fr:netfor((fr-hit)/24);aim(RL,(-2.2,-3.0,5.2),(0,0,3),260)
elif sh in('S','T'):
    nf={'S':36,'T':44}[sh];M,B,BL,I=player();fill(620 if sh=='S' else 0)
    for fr in range(-1,nf+2):
        k=fr/nf;f=15+fr*.78 if sh=='S' else 19+fr*.42;setclip(fr,f);p=shotball(M,BL,I,f);ballkey(fr,p or(0,0,-9),-fr*.25)
        if sh=='S':look(fr,(-1.75-.15*k,-1.05+.1*k,.55),(-4.35,.02,1.52+.28*k),31,(-4.2,0,1.6),2.4,.002)
        else:look(fr,(-3.92-.08*k,-1.42+.10*k,1.66),(-4.30,-.02,1.80+.05*k),46,(-4.36,-.05,1.72),2.6,.0018)
    if sh=='T':aim(RL,(-2.7,-2.4,2.7),(-4.4,0,1.75),210)
elif sh=='R':
    nf=60;Rr=.2376;ct=.1295;src=(-4.25,0,2.3);h=lambda rr:3.05+math.sqrt(max(0,ct*ct-(Rr-rr)**2))
    pa_=lambda a,rr,z_=None:Vector((rr*math.cos(a),rr*math.sin(a),h(rr) if z_ is None else z_))
    a0=.15;a1_=2.75;tot=-4.0  # first touch at the back iron, pops to the front, then rolls round and out towards camera
    P1=pa_(a0,.215);P2=pa_(a1_,.205);tb=.46
    def rp(fr):
        if fr<=10:return traj(src,P1,1.0,1.0+(fr-10)/24)
        u=(fr-10)/12
        if u<=1:q=P1.lerp(P2,u);q.z+=.30*4*u*(1-u);return q
        v=(fr-22)/26
        if v<=1:
            a=a1_+tot*(1.28*v-.28*v*v);rr=.205+.012*math.sin(v*9)*(1-v)+(.055*max(0,(v-.62)/.38)**2.2);return pa_(a,rr)
        e0,e1=rp(47),rp(48);w_=(e1-e0)*24;t=(fr-48)/24;ou=Vector((e1.x,e1.y,0)).normalized();return e1+(w_*.55+ou*.75)*t+Vector((0,0,-4.0*t*t))
    print('end angle',math.degrees(a1_+tot)%360)
    for fr in range(-1,nf+2):
        k=fr/nf;ballkey(fr,rp(fr),-fr*.35);look(fr,(-.35+.12*k,-1.95+.30*k,3.42),(0,0,3.12),40,(0,-.08,3.1),3.0,.002)
    aim(RL,(-2.2,-3.2,5.4),(0,0,3),260)
elif sh=='Q':
    nf=60;M,B,BL,I=player('shrug',(-4.2,0,0),math.radians(-14));fill(560);ball.location=(-4.0,.52,.12);ball.rotation_euler=(.4,.5,.3)
    for fr in range(-1,nf+2):
        k=fr/nf;setclip(fr,10+fr*.74);look(fr,(-2.2-.12*k,-.62+.03*k,1.42),(-4.2,.0,1.40),36,(-4.12,0,1.6),2.8,.0018)
elif sh=='G':
    nf=60;aim(RL,(-3.5,-5.2,4.4),(-1.2,-2.4,.4),260)
    for fr in range(-1,nf+2):
        t=min(fr/24,1.7)/1.7;x_=-(1-t)**2;ballkey(fr,(-.98+x_*.75,-2.65+x_*.35,.12),0);ball.rotation_euler=(.35,.5+x_*.8/.12,.3);ball.keyframe_insert('rotation_euler',frame=fr);k=fr/nf
        look(fr,(-.55+.08*k,-4.55+.12*k,.24),(-1.08,0,1.62),29,(-.98,-2.65,.15),2.6,.0012)
lin()
a,b_,st=[int(x) for x in frs.split(':')] if ':' in frs else (0,0,0)
lst=range(a,min(b_,nf),st) if st else [int(x) for x in frs.split(',')]
os.makedirs(os.path.dirname(out+'x'),exist_ok=True)
for fr in lst:
    fn=f'{out}{sh}_{fr:03d}.png'
    if os.path.exists(fn) and st:continue
    if 'pre' in hooks:hooks['pre'](fr)
    fuzz(fr);s.frame_set(fr);t=time.time();s.render.filepath=fn;bpy.ops.render.render(write_still=True);print('R',sh,fr,round(time.time()-t,1),s.cycles.samples,flush=True)
