import numpy as np,wave
R=44100;L=26;N=int(R*L);m=np.zeros(N);rng=np.random.default_rng(3)
def add(t,x,v=1.):
    i=int(t*R);x=x[:max(0,N-i)];m[i:i+len(x)]+=x*v
def tt(d):return np.arange(int(R*d))/R
def lp(x,k):
    return np.convolve(x,np.ones(k)/k,'same')
def kick():
    t=tt(.32);return np.sin(2*np.pi*(48*t+ (150-48)/28*(1-np.exp(-28*t))))*np.exp(-9*t)
def clap():
    t=tt(.2);n=rng.normal(size=len(t));return (n-lp(n,12))*np.exp(-22*t)*.5
def hat():
    t=tt(.06);n=rng.normal(size=len(t));return (n-lp(n,4))*np.exp(-70*t)*.3
def bass(f,d):
    t=tt(d);return np.tanh(2.2*np.sin(2*np.pi*f*t))*np.exp(-2.5*t)*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.02)
def pluck(f,d=.45):
    t=tt(d);return sum(np.sin(2*np.pi*f*k*t)/k**1.6 for k in (1,2,3,4))*np.exp(-7*t)*np.minimum(1,t/.004)
def bounce():
    t=tt(.22);return np.sin(2*np.pi*(85*t+4*(1-np.exp(-40*t))))*np.exp(-18*t)
def swish():
    t=tt(.3);n=rng.normal(size=len(t));return (n-lp(n,7))*np.sin(np.pi*t/.3)**2*.45
def whoosh(d=.35):
    t=tt(d);n=lp(rng.normal(size=len(t)),9);return n*(t/d)**2*2
def ding(f=1318):
    t=tt(.5);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t))*np.exp(-8*t)
def buzz():
    t=tt(.22);return np.sign(np.sin(2*np.pi*150*t))*np.exp(-6*t)*.4
for t,g in ((0,1),(1,0)):
    add(t+.02,ding() if g else buzz(),.28 if g else .3);add(t,kick(),.8);add(t+.5,hat(),1);add(t+.5,bounce(),.7)
add(1.65,whoosh(.35),.8)
A=[43.65,43.65,51.91,38.89] # F F Ab Eb
CH=[[349.2,415.3,523.3],[349.2,415.3,523.3],[415.3,523.3,622.3],[311.1,392,466.2]]
b=0;t=2
while t<24.5-1e-6:
    bar=(b//4)%4
    if t<22-1e-6 or t>=22.5-1e-6:
        add(t,kick(),.95)
        if b%2:add(t,clap(),.7)
    add(t,hat(),.6);add(t+.25,hat(),1);add(t+.125,hat(),.3)
    add(t,bass(A[bar],.24),.42);add(t+.375,bass(A[bar]*(2 if b%4==3 else 1),.12),.36)
    for k,o in enumerate((0,.1875,.375)):add(t+o,pluck(CH[bar][(b+k)%3]*(2 if k==1 else 1)),.07 if t<13.5 else .13)
    t+=.5;b+=1
for q in (13.5,17,19.5,20.75,22):add(q-.33,whoosh(),.7)
O=-2
add(4.95+O,pluck(1200,.12),.5);add(5.05+O,pluck(1800,.15),.4)
for x,a in zip((1.25,2.55,3.85,5.15),(1,1,0,1)):
    x+=5.5+O
    add(x-.75,bounce(),.7);add(x-.12,swish() if a else bounce(),1. if a else .9)
    if a:add(x+.36,ding(),.34)
    else:add(x+.36,buzz(),.4)
    add(x,pluck(700 if a else 420,.12),.3)
add(3.65-.33,whoosh(),.6)
add(14.15+O,pluck(700,.2),.4);add(15.1+O,ding(),.32)
add(10.2,whoosh(),.6)
for i in range(15):add(13.8+i*.085,pluck(523*2**(i/12),.15),.22)
add(17.6,ding(1046),.35);add(20.8,ding(1568),.3)
add(22,bounce(),1);[add(22.3,pluck(q,1.6),.3) for q in (349.2,440,523.3,698.5)];[add(24.5,pluck(q,1.5),.3) for q in (349.2,440,523.3,698.5)];add(24.5,kick(),1);add(22.8,ding(1396),.3)
main=m;N=int(2.5*R);m=np.zeros(N)
add(0,bounce(),1);add(0,kick(),.6);add(.2,whoosh(.55),.35)
add(.78,swish(),1.3);add(.84,swish(),.8);add(1.0,kick(),1);add(1.0,ding(1046),.3);add(1.0,clap(),.6);add(1.12,ding(1568),.25)
add(1.35,bounce(),.7);add(2.12,whoosh(.38),.7)
for q in (.5,1.25,1.5,1.75,2,2.25):add(q,hat(),1)
m=np.concatenate([m,main])
f=int(.6*R);m[-f:]*=np.linspace(1,0,f);m=np.tanh(m*.9);m*=.9/abs(m).max()

def load(n):
    w=wave.open('voice/'+n+'.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;g=w.getframerate()
    y=np.interp(np.arange(int(len(x)*R/g))*g/R,np.arange(len(x)),x);return y/np.sqrt((y**2).mean())*.17
vo=np.zeros(len(m));env=np.zeros(len(m));last=0
for n,t in (('n0',.05),('n1',2.65),('n2',4.65),('n3',5.95),('in1',7.25),('in2',8.55),('out',9.85),('in1',11.15),('n4',11.62),('n5',13.25),('rc',14.65),('in2',15.5),('n6',16.25),('n7',19.6),('n8',22.15),('n9',24.8)):
    y=load(n);i=int(t*R);print(n,t,round(t+len(y)/R,2),'OVERLAP' if t<last-.02 else '');last=t+len(y)/R
    vo[i:i+len(y)]+=y;env[max(0,i-2000):i+len(y)+3000]=1
env=np.convolve(env,np.ones(3000)/3000,'same')
m=m/abs(m).max()*.62*(1-.68*env)+np.tanh(vo*1.25)/1.1
m*=.9/abs(m).max()
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype('<i2').tobytes())
