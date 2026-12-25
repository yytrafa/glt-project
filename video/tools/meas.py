import sys;sys.path.insert(0,'@WORK@')
import bpy;bpy.ops.wm.read_factory_settings(use_empty=True)
from char import *
ro,ob,X,F,W,VW,rig,tf=build()
b=np.array([v.co for v in ob['body'].data.vertices]);H=b[:,2].max();B=ro.data.bones;j=lambda n:np.array(B[P+n].head_local);t=lambda n:np.array(B[P+n].tail_local)
arm=np.linalg.norm(j('LeftForeArm')-j('LeftArm'));fo=np.linalg.norm(j('LeftHand')-j('LeftForeArm'))
wr=np.array([W.get(P[:0]+'x',{}).get(i,0) for i in range(1)])
def aw(i):return sum(x for k,x in VW[ob['body_idx'][i]].items() if any(q in k for q in('ForeArm','Hand')))
tor=np.array([aw(i)<.02 for i in range(len(b))])
hd=b[(b[:,2]>j('Head')[2]-.12)&(abs(b[:,0])<.12)&(b[:,1]<j('Head')[1]+.02)]
def br(z,m=None):
    q=b[(abs(b[:,2]-z)<.012)&tor];q=q[abs(q[:,0])<.4];return q[:,0].ptp() if hasattr(q,'ptp') else np.ptp(q[:,0]),np.ptp(q[:,1])
hand=np.linalg.norm(b[b[:,0]>j('LeftHand')[0]-.0]-j('LeftHand'),axis=1).max()
print('height %.3f'%H,'joint shoulder %.3f'%(2*abs(j('LeftArm')[0])),'upper %.3f fore %.3f hand %.3f'%(arm,fo,hand),'span %.3f ratio %.3f'%(2*(abs(j('LeftArm')[0])+arm+fo+hand),2*(abs(j('LeftArm')[0])+arm+fo+hand)/H))
print('hipjoint z %.3f %.3f'%(j('LeftUpLeg')[2],j('LeftUpLeg')[2]/H),'knee %.3f'%(j('LeftLeg')[2]/H),'ankle %.3f'%(j('LeftFoot')[2]/H))
for n,z in(('hip',j('LeftUpLeg')[2]-.02),('waist',j('Spine')[2]+.03),('chest',j('Spine2')[2]+.05)):print(n,'breadth/depth %.3f %.3f'%br(z),'%.3f of H'%(br(z)[0]/H))
fz=hd[hd[:,1]<np.percentile(hd[:,1],25)]
print('head width %.3f'%np.ptp(b[(b[:,2]>H-.14)&(b[:,2]<H-.06)][:,0]),'depth %.3f'%np.ptp(b[(b[:,2]>H-.12)][:,1]),'neck z %.3f headbone z %.3f'%(j('Neck')[2],j('Head')[2]))
fr=b[(abs(b[:,0])<.004)&(b[:,2]>j('Neck')[2]-.05)];fr=fr[np.argsort(-fr[:,2])];print('profile (z,y):',[(round(H-a[2],3),round(a[1],3)) for a in fr if a[1]<j('Head')[1]][:40])
nk=b[(abs(b[:,2]-(j('Head')[2]-.02))<.012)&(abs(b[:,0])<.12)];print('neck breadth %.3f'%np.ptp(nk[:,0]))
