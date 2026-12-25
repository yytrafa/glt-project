import numpy as np,sys,subprocess,os,math
from PIL import Image,ImageFilter
from concurrent.futures import ProcessPoolExecutor
R='@WORK@/'
SH=[('A', 48), ('B', 48), ('P1', 36), ('N2', 14), ('N3', 14), ('N4', 14), ('N5', 14), ('S', 36), ('P2', 34), ('T', 44), ('R', 60), ('Q', 60), ('G', 60)]
FR=[(s,i) for s,n in SH for i in range(n)]
# layer,start,end,cy,anim
LY=[('a1', -1, 2.0, 250, 0), ('a2', 0.62, 2.0, 425, 1), ('b1', 2.042, 4.0, 190, 0), ('b2', 2.917, 4.0, 340, 1), ('n1', 4.583, 5.5, 1560, 1), ('n2', 5.708, 6.083, 1500, 1), ('n3', 6.292, 6.667, 1500, 1), ('n4', 6.875, 7.25, 1500, 1), ('n5', 7.458, 7.833, 1500, 1), ('n6', 8.875, 9.333, 1560, 1), ('n7', 9.708, 10.75, 165, 1), ('t1', 10.875, 12.583, 240, 1), ('r1', 14.583, 15.083, 1500, 1), ('q1', 15.167, 17.583, 210, 1), ('q2', 16.083, 17.583, 1500, 1), ('g1', 17.708, 99, 400, 1), ('g2', 18.167, 99, 760, 1), ('g3', 18.458, 99, 1065, 0), ('g4', 18.667, 99, 1240, 0), ('g5', 18.792, 99, 1320, 0)]
O={}
def ov(k):
    if k not in O:O[k]=Image.open(R+'ov/'+k+'.png').convert('RGBA')
    return O[k]
def frame(n):
    s,i=FR[n];t=n/24;p=R+f'out/{s}_{i:03d}.png'
    if not os.path.exists(p):return None
    im=Image.open(p).convert('RGB')
    if im.size!=(1080,1920):im=im.resize((1080,1920),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,45,2))
    a=np.asarray(im,np.float32)/255
    sm=im.resize((270,480),Image.BOX);b=np.asarray(sm,np.float32)/255;h=np.clip((b.max(2,keepdims=True)-.80)/.2,0,1)*b
    amt=.10 if s in('P1','P2') else .30
    H=Image.fromarray((h*255).astype('uint8'))
    g=sum(np.asarray(H.filter(ImageFilter.GaussianBlur(q)).resize((1080,1920),Image.BICUBIC),np.float32)/255*w for q,w in((4,.5),(14,.5),(40,.7)))
    a=1-(1-a)*(1-np.clip(g*amt*np.array([1.,.86,.66]),0,1))
    l=a.mean(2,keepdims=True);a=a+(1-l)**3*np.array([-.004,.004,.010]);a=a+l*(1-l)*np.array([.018,.004,-.014])
    y,x=np.mgrid[0:1920,0:1080];v=1-.26*np.clip((((x-540)/760)**2+((y-960)/1180)**2),0,1.4)**1.4;a*=v[...,None]
    if s=='G':a*=(1-.34*min(1,i/14)*np.clip(1-abs(y-800)/1000,0,1))[...,None]
    r=np.random.default_rng(n);gn=r.normal(size=(960,540)).astype(np.float32);gn=np.asarray(Image.fromarray(gn).resize((1080,1920),Image.BICUBIC));a=a+(gn*.013*(1.1-l[...,0]))[...,None]
    c=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).convert('RGBA')
    for k,t0,t1,cy,an in LY:
        if not(t0<=t<t1-.001):continue
        u=(t-t0)/.17;q=min(1,max(0,u+.25));e=ov(k)
        if q<1:
            z=1+(.22 if an else .04)*(1-q)**2;w_,h_=int(1080*z),int(1920*z);e=e.resize((w_,h_),Image.BILINEAR);ox=(w_-1080)//2;oy=int(cy*z-cy)-(0 if an else int(14*(1-q)));e=e.transform((1080,1920),Image.AFFINE,(1,0,ox,0,1,oy));e.putalpha(e.getchannel('A').point(lambda x:int(x*min(1,q*1.6))))
        c=Image.alpha_composite(c,e)
    return c.convert('RGB').tobytes()
if __name__=='__main__':
    if sys.argv[1]!='all':
        for n in sys.argv[1].split(','):
            b=frame(int(n));b and Image.frombytes('RGB',(1080,1920),b).save(R+f'pv/f{int(n):03d}.png')
    else:
        o=sys.argv[2];ff=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -framerate 24 -i - -i {R}r.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-2.5,aresample=48000,alimiter=limit=0.75:level=false -c:a aac -b:a 192k -movflags +faststart -shortest {o}'.split(),stdin=subprocess.PIPE)
        with ProcessPoolExecutor(4) as ex:
            for n,b in enumerate(ex.map(frame,range(len(FR)),chunksize=4)):assert b,FR[n];ff.stdin.write(b)
        ff.stdin.close();print('exit',ff.wait(),len(FR))
