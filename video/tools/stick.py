import sys;sys.path.insert(0,'@WORK@')
from char import *
from PIL import Image,ImageDraw
f=sys.argv[1];J,M=bvh(R+'cmu/data/'+f+'.bvh');n=len(M);K=20;im=Image.new('RGB',(K*95,250),'white');d=ImageDraw.Draw(im)
for q in range(K):
    i=int(q*(n-1)/K+n/K/2);g=fk(J,M[i]);h=g['Hips'][1];l=g['LeftUpLeg'][1]-g['RightUpLeg'][1];s=Vector((l.x,l.y,0)).normalized();fw=Vector((s.y,-s.x,0))
    for view in(0,1):
        ax=s if view==0 else fw
        for j in J:
            if j['p']<0 or 'Finger' in j['n'] or 'Thumb' in j['n']:continue
            a,b=g[J[j['p']]['n']][1],g[j['n']][1];P=lambda v:(47+q*95+(v-h).dot(ax)*3.1*(1 if view==0 else 1),(62 if view==0 else 187)-(v.z-h.z)*3.1);d.line([P(a),P(b)],fill=(200,0,0) if 'Right' in j['n'] else (0,0,200) if 'Left' in j['n'] else 0,width=2)
    d.text((q*95+4,2),str(i),fill=0)
d.text((4,236),f'{f} {n}',fill=(0,120,0));im.save(R+'pv/st_'+f.replace('/','_')+'.png')
