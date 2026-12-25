from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
R='@WORK@/'
F=R+'f/bc.ttf'
im=Image.new('RGB',(2048,2048),(226,226,220));d=ImageDraw.Draw(im)
def c(t,y,h):
    s=400;ft=ImageFont.truetype(F,s);b=d.textbbox((0,0),t,font=ft);ft=ImageFont.truetype(F,int(s*h/(b[3]-b[1])));b=d.textbbox((0,0),t,font=ft)
    d.text((1024-(b[2]+b[0])/2,y-b[1]),t,font=ft,fill=(8,96,42),stroke_width=0)
c('GLT',400,225);c('7',675,490)
G=(8,96,42);K=(20,22,21)
for sg in(-1,1):
    e=[(1024+sg*(318+44*abs((y-850)/1048)**1.6),y) for y in range(0,2049,16)];far=1024+sg*1024
    d.polygon(e+[(far,2048),(far,0)],fill=G);d.line(e,fill=K,width=16);d.line([(x+sg*22,y) for x,y in e],fill=(226,226,220),width=9)
im.save(R+'tex/jersey.png')
# court paint: covers x[-15,3] y[-9,9] at 4096
N=4096;S=N/18;L=Image.new('L',(N,N),0);P=Image.new('L',(N,N),0);d=ImageDraw.Draw(L);k=ImageDraw.Draw(P)
X=lambda x:(x+15)*S
Y=lambda y:(9-y)*S
w=int(.05*S);bl=1.575
d.rectangle([X(bl-14),Y(7.5),X(bl),Y(-7.5)],outline=255,width=w)
k.rectangle([X(bl-5.8),Y(2.45),X(bl),Y(-2.45)],fill=255);d.rectangle([X(bl-5.8),Y(2.45),X(bl),Y(-2.45)],outline=255,width=w)
def arc(cx,cy,r,a,b):d.arc([X(cx-r),Y(cy+r),X(cx+r),Y(cy-r)],a,b,fill=255,width=w)
arc(bl-5.8,0,1.8,0,360);arc(0,0,1.25,90,270)
import math
r=6.75;y=6.6;xx=-math.sqrt(r*r-y*y);a=math.degrees(math.atan2(y,-xx))
arc(0,0,r,180-a,180+a);d.line([X(xx),Y(y),X(bl),Y(y)],fill=255,width=w);d.line([X(xx),Y(-y),X(bl),Y(-y)],fill=255,width=w);arc(bl-14,0,1.8,270,90)
k.rectangle([0,0,N,Y(7.5)],fill=255);k.rectangle([0,Y(-7.5),N,N],fill=255);k.rectangle([X(bl),0,N,N],fill=255)
L.save(R+'tex/lines.png');P.save(R+'tex/paint.png')
# ball equirect
H,W=1024,2048;v,u=np.mgrid[0:H,0:W];th=(u+.5)/W*2*np.pi;ph=(v+.5)/H*np.pi
x=np.sin(ph)*np.cos(th);y=np.sin(ph)*np.sin(th);z=np.cos(ph);ww=.027
m=np.minimum.reduce([abs(x),abs(z),abs(np.arccos(np.clip(abs(x),0,1))-.83)]);s=np.clip((ww-m)/.008+.5,0,1)
Image.fromarray((s*255).astype('uint8')).save(R+'tex/seam.png')

co=Image.new('L',(N,N),0);ImageDraw.Draw(co).rectangle([X(-13.6),Y(8.8),X(2.9),Y(-8.8)],fill=255);co.save(R+'tex/court.png')
q=1024;im=Image.new('RGBA',(q*2,q*2),(150,152,155,0));d=ImageDraw.Draw(im);c_=q*2/16
for i in range(-17,34):d.line([i*c_,0,i*c_+2*q,2*q],fill=(150,152,155,255),width=14);d.line([i*c_,0,i*c_-2*q,2*q],fill=(150,152,155,255),width=14)
im.resize((q,q),Image.LANCZOS).save(R+'tex/fence.png')
