import numpy as np,wave
exec(open('synth.py').read().split("for t,g in ((0,1)")[0].replace('L=26','L=20'))
L=20.0833;N=int(L*R);m=np.zeros(N)
BNC=[(12+18)/2-18,(25+32)/2-18];BNC=[b for b in BNC if b>0]
V=np.zeros(N);FX=np.zeros(N);MU=np.zeros(N);bus={'f':FX,'m':MU}
def put(b,t,x,v=1.):
    i=int(t*R);a=0
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x)]+=x*v
def bp(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4);return np.fft.irfft(F,len(x))
def ns(d):return rng.normal(size=int(R*d))
def thud(v=1):
    t=tt(.5);x=np.sin(2*np.pi*(74*t+1.6*(1-np.exp(-45*t))))*np.exp(-15*t)*1.0
    x+=bp(ns(.5),300,2200)*np.exp(-95*t)*1.1
    for f,g,d in((415,.10,20),(905,.05,26),(1320,.03,30)):x+=g*np.sin(2*np.pi*f*t)*np.exp(-d*t)
    return x*v
def rim():
    t=tt(.9);x=bp(ns(.9),700,5000)*np.exp(-140*t)*1.2+np.sin(2*np.pi*92*t)*np.exp(-24*t)*.7
    for f,g,d in((287,.35,9),(611,.32,8),(934,.26,9),(1487,.18,11),(2210,.12,14),(3105,.07,18)):x+=g*np.sin(2*np.pi*f*(1+.002*np.exp(-20*t))*t+f)*np.exp(-d*t)
    return x
def net():
    t=tt(.42);e=np.where(t<.05,t/.05,np.exp(-(t-.05)*11));x=bp(ns(.42),1800,8500)*e
    x+=bp(ns(.42),700,2500)*np.exp(-((t-.12)/.035)**2)*.8;return x*1.3
def squeak(f=2500,d=.13):
    t=tt(d);fr=f*(1+.16*np.sin(np.pi*t/d));ph=2*np.pi*np.cumsum(fr)/R;return (np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*np.sin(np.pi*t/d)**1.5*(.7+.3*np.sin(2*np.pi*90*t))*.35
def step():
    t=tt(.12);return bp(ns(.12),90,900)*np.exp(-45*t)*1.4
# outdoor bed: air, distant traffic, a few birds
FX+=bp(ns(L),50,240)*.013*(1+.3*np.sin(2*np.pi*.11*np.arange(N)/R))+bp(ns(L),900,4200)*.0016
p=lambda t,x,v=1.:put(FX,t,x,v)
T={'A': 0.0, 'B': 2.0, 'P1': 4.0, 'N2': 5.5, 'N3': 6.083333333333333, 'N4': 6.666666666666667, 'N5': 7.25, 'S': 7.833333333333333, 'P2': 9.333333333333334, 'T': 10.75, 'R': 12.583333333333334, 'Q': 15.083333333333334, 'G': 17.583333333333332}
at=lambda k,f=0:T[k]+f/24
for t_,f in((.35,3900),(.52,4300),(2.7,3600),(2.86,4100),(3.0,3800),(16.4,3900),(16.6,4350),(18.1,3700)):
    q_=tt(.09);p(t_,np.sin(2*np.pi*(f*q_+900*q_*q_*np.sin(40*q_)))*np.sin(np.pi*q_/.09)**2,.022)
def clank():
    t=tt(.5);return sum(g*np.sin(2*np.pi*f*t+f)*np.exp(-d*t) for f,g,d in((523,.3,12),(1180,.22,15),(1930,.16,18),(2870,.1,24)))+bp(ns(.5),1200,6000)*np.exp(-90*t)*.5
p(at('A',.5),step(),.6);p(at('A',12),bp(ns(.1),800,3000)*np.exp(-60*tt(.1)),.3);p(at('A',35.5),net(),1.05);p(at('A',45),thud(),.4)
p(at('P1',12),bp(ns(.1),800,3000)*np.exp(-60*tt(.1)),.3)
def tick(t_,f=760):p(t_,bp(ns(.03),1500,6000)*np.exp(-200*tt(.03)),.45);p(t_,np.sin(2*np.pi*f*tt(.12))*np.exp(-28*tt(.12)),.16);p(t_+.05,np.sin(2*np.pi*f*1.5*tt(.16))*np.exp(-22*tt(.16)),.12)
tick(at('P1',14),660)
for i_,k_ in enumerate(('N2','N3','N4','N5')):p(at(k_,5),net(),1.1);tick(at(k_,6),700+60*i_)
p(at('S',19),bp(ns(.1),800,3000)*np.exp(-60*tt(.1)),.3);p(at('S',25),net(),.8);tick(at('S',26),960);tick(at('P2',9),1040)
t=tt(1.5);p(at('P2',30)-1.35,bp(ns(1.5),200,3500)*(t/1.5)**3,.35)
# heartbeat through the tense shot and the rim roll
for f_ in(2,16,30):
    for o_,g_ in((0,1.),(.17,.7)):h_=tt(.3);p(at('T',f_)+o_,np.sin(2*np.pi*(46*h_+1.2*(1-np.exp(-30*h_))))*np.exp(-13*h_),1.0*g_)
p(at('T',26),bp(ns(.12),700,2600)*np.exp(-50*tt(.12)),.25)
for f_ in(14,29,42):
    h_=tt(.3);p(at('R',f_),np.sin(2*np.pi*(44*h_+1.2*(1-np.exp(-30*h_))))*np.exp(-13*h_),.7)
p(at('R',10),rim(),1.1);p(at('R',10),clank(),.35);p(at('R',22),rim(),.7);p(at('R',22),clank(),.25)
h_=tt(26/24);am=.5+.5*np.sin(2*np.pi*(9*h_-1.4*h_*h_));p(at('R',22),(bp(ns(26/24),350,1900)*.5+.10*np.sin(2*np.pi*611*h_)+.07*np.sin(2*np.pi*934*h_))*am*(1-.45*h_/h_[-1]),.24)
p(at('R',48),rim(),.35);p(at('Q',7),thud(),.35);p(at('Q',18),thud(),.2)
t=tt(1.6);p(at('G'),bp(ns(1.6),70,420)*(1-t/1.6)**1.2,.3);p(at('G'),thud(),.5)
# restrained beat
A=[43.65,43.65,51.91,38.89];CH=[[174.6,207.7,261.6],[174.6,207.7,261.6],[207.7,261.6,311.1],[155.6,196,233.1]]
def keys(f,d=1.6):
    t=tt(d);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*g for k,g in((1,1),(2,.45),(3,.2),(4,.1)))*np.exp(-3*t)*np.minimum(1,t/.006)
q=lambda t,x,v=1.:put(MU,t,x,v)
BT=T['T'];bs=[b for b in range(0,40) if b*.5<BT-.05]+[b for b in range(0,40) if T['Q']+.9<=b*.5]
for b in bs:
    t0=b*.5;ba=(b//4)%4
    if b%4 in(0,) or b%8==5:q(t0,kick(),.8);q(t0,bass(A[ba],.45),.3)
    if b%4==2:q(t0,clap(),.55)
    for o in(0,.25) if b%4!=3 else (0,.125,.25,.375):q(t0+o,hat(),.35)
    if b%4==0:
        for i,f in enumerate(CH[ba]):q(t0+i*.012,keys(f),.09)
for i,f in enumerate((174.6,207.7,261.6)):q(T['Q']+.05+i*.01,keys(f/2,2.4),.22)
# room impulse
t=tt(1.5);ir=[]
for ch in(0,1):
    x=ns(1.5)*np.exp(-9*t);x=bp(x,150,4200);x[:int(.011*R)]*=0
    for d,g in((.017+.004*ch,9),(.029-.003*ch,7),(.041+.005*ch,6),(.063,4)):x[int(d*R)]+=g*1.5
    ir.append(x/np.sqrt((x**2).sum()))
def conv(x,h):n=len(x)+len(h);k=1<<int(np.ceil(np.log2(n)));return np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(h,k),k)[:len(x)]
def load(n):
    w=wave.open('voice/'+n+'.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;g=w.getframerate();y=np.interp(np.arange(int(len(x)*R/g))*g/R,np.arange(len(x)),x);y=bp(y,85,11000);return y/np.sqrt((y**2).mean())*.17
C=np.zeros(N);env=np.zeros(N);last=0
for n,t_,room in(('r_a',.12,0),('r_b',at('B',2),0),('r_i1',at('P1',14),1),('r_i2',at('N2',5),1),('r_i3',at('N3',5),1),('r_i1',at('N4',5),1),('r_i2',at('N5',5),1),('r_i3',at('S',25),1),('r_i2',at('P2',8),1),('r_o',at('R',48),1),('r_c',at('Q',2),0),('r_d',at('Q',24),0),('r_e',at('G',6),0)):
    y=load(n);i=int(t_*R);e=t_+len(y)/R;print(n,t_,round(e,2),'OVERLAP' if t_<last else '');last=e;(C if room else V)[i:i+len(y)]+=y;env[max(0,i-1500):i+len(y)+2500]=1
env=np.convolve(env,np.ones(2600)/2600,'same')
out=[]
for ch in(0,1):
    fx=FX*.55+conv(FX,ir[ch])*.24
    vo=np.tanh(V*1.35)/1.1+conv(V,ir[ch])*.045+np.tanh(C*1.35)/1.1*.95+conv(C,ir[ch])*.10
    out.append(fx*(1-.35*env)*.75+MU*.42*(1-.5*env)+vo)
o=np.stack(out,1);o[-int(.12*R):]*=np.linspace(1,.2,int(.12*R))[:,None];o*=.9/abs(o).max()
w=wave.open('r.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes());w.close()
