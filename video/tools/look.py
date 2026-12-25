from scene import *
v=sys.argv[1];s.render.resolution_x=432;s.render.resolution_y=768;s.cycles.samples=16
setnet();Z,B,BL,I=clip('ft');showplayer(True);d=Vector(I['dir']);f=int(sys.argv[2]) if len(sys.argv)>2 else 22;h=Vector(B[30]['Hips'][0]);M=place(Z,B,BL,-math.atan2(d.y,d.x),(h.x,h.y,0),(-4.45,0,0));setclip(0,f)
if I['g0']<=f<=I['rel']:ball.location=M@Vector(BL[f])
else:ball.location=(0,0,-9)
hd=headm(f).translation
if v=='q':pass
if v=='front':look(0,(-1.6,-1.0,1.1),(-4.4,.1,1.45),30,(-4.4,0,1.5),2.4)
if v=='back':look(0,(-7.6,1.3,1.0),(-1.5,-.2,2.1),27,(-4.4,0,1.5),3.2)
if v=="face":look(0,hd+Vector((.95,-.42,.06)),hd+Vector((0,0,.07)),62,hd+Vector((.08,0,.08)),5)
if v=='side':look(0,hd+Vector((.15,-1.0,.05)),hd+Vector((0.02,0,.07)),50,hd+Vector((0,-.07,.08)),4)
fuzz(0);RL=spot(hd+Vector((2.2,-1.6,1.4)),hd,130,(1,.86,.7),.4,46)
s.render.filepath=R+f'pv/l_{v}.png';t=time.time();bpy.ops.render.render(write_still=True);print('R',v,round(time.time()-t,1))
