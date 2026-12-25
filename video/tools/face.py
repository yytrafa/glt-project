from scene import *
i=int(sys.argv[1]);s.render.resolution_y=720;s.cycles.samples=12;setnet();ball.location=(0,0,-9)
Z,B,BL,I=clip('shrug');showplayer(True);q=Vector(B[30]['LeftUpLeg'][0])-Vector(B[30]['RightUpLeg'][0]);h=Vector(B[30]['Hips'][0]);M=place(Z,B,BL,-math.atan2(-q.x,q.y),(h.x,h.y,0),(-4.4,0,0));setclip(0,60);hd=headm(60);c=hd@Vector((0,.075,.07))
fd=(hd.to_3x3()@Vector((0,0,1)));fd.z=0;fd.normalize();sd=Vector((-fd.y,fd.x,0))
if i<2:
    p=c+(fd*1.0+sd*[-.12,-.75][i])*.95+Vector((0,0,.02));look(0,p,c,85 if i==0 else 80,c+fd*.03,5)
elif i==2:
    a=M@Vector(B[60]['RightForeArm'][0]);b_=M@Vector(B[60]['RightHand'][1]);c=(a+b_)/2;p=c+fd*1.1-sd*.5;look(0,p,c,60,c,5)
else:
    c=M@Vector(B[60]['Hips'][0])+Vector((0,0,.0));look(0,c+fd*4.2-sd*1.0+Vector((0,0,.1)),c,45,c,6)
spot(c+fd*2.2-sd*1.8+Vector((0,0,1.3)),c,150 if i<3 else 420,(1,.88,.74),.4,60)
fuzz(0);s.render.filepath=R+f'pv/fc_{i}.png';bpy.ops.render.render(write_still=True)
