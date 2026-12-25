import numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('voice/m.onnx','voice/voices.bin')
N='am_michael';P='am_puck'
V='am_fenrir'
for n,t,s in [('a',"How many can I hit in a row?",1.08),('b',"I just say it, and my phone counts.",1.12),('i1',"In.",1),('i2',"In!",.95),('i3',"In!",1.08),('o',"Out.",.82),('c',"Seven.",.95),('d',"Beat that.",.95),('e',"GLT. It's free.",1.08)]:
    a,r=k.create(t,voice=V,speed=s,lang='en-us');e=np.where(abs(a)>.012)[0];a=a[max(0,e[0]-240):e[-1]+1200];sf.write('voice/r_'+n+'.wav',a,r);print(n,round(len(a)/r,2))
