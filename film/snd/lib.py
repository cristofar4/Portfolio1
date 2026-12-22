# Every sound effect in the film is made here from scratch: noise, sines and small resonators.
import numpy as np
from scipy.signal import stft, istft, butter, sosfilt, sosfiltfilt, oaconvolve, lfilter, resample_poly
SR=48000; R=np.random.default_rng(11)
db=lambda x:10**(x/20)
def note(n,o): return 440*2**(({'C':-9,'C#':-8,'D':-7,'D#':-6,'E':-5,'F':-4,'F#':-3,'G':-2,'G#':-1,'A':0,'A#':1,'B':2}[n]+12*(o-4))/12)
def tt(d): return np.arange(int(d*SR))/SR
def curve(keys,t,log=False):
    k=np.array(keys,float); v=np.log(k[:,1]) if log else k[:,1]; y=np.interp(t,k[:,0],v); return np.exp(y) if log else y
def smooth(keys,t):
    k=np.array(keys,float); i=np.clip(np.searchsorted(k[:,0],t,'right')-1,0,len(k)-2); u=np.clip((t-k[i,0])/np.maximum(1e-9,k[i+1,0]-k[i,0]),0,1); u=u*u*(3-2*u); return k[i,1]+(k[i+1,1]-k[i,1])*u
def flt(x,kind,f,n=2): return sosfilt(butter(n,f,kind,fs=SR,output='sos'),x,axis=0)
def zflt(x,kind,f,n=2): return sosfiltfilt(butter(n,f,kind,fs=SR,output='sos'),x,axis=0)   # shifts nothing in time
def ends(x,a=.002,b=.01):
    n=len(x); i=min(n//2,int(a*SR)); j=min(n//2,int(b*SR)); w=np.ones(n)
    if i: w[:i]=.5-.5*np.cos(np.pi*np.arange(i)/i)
    if j: w[-j:]=.5+.5*np.cos(np.pi*np.arange(j)/j)
    return x*(w if x.ndim==1 else w[:,None])
def pan(x,p):
    p=np.clip(p,-1,1); a=(np.asarray(p)+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)*np.sqrt(2)
def air(d,fc,bw=.6,amp=((0,1),(1,1)),width=.5,p=None):
    """noise whose colour moves: fc = [(0..1, Hz)...], amp = [(0..1, level)...], p = pan path"""
    n=int(d*SR); out=[]
    for ch in range(2):
        f,t,Z=stft(R.standard_normal(n+4096),SR,nperseg=1024,noverlap=768); u=t/d; c=curve(fc,u,True); b=curve(bw,u) if np.ndim(bw) else bw; Z*=np.exp(-.5*(np.log2(np.maximum(f,20)[:,None]/c[None])/b)**2); _,y=istft(Z,SR,nperseg=1024,noverlap=768); y=y[:n]; out.append(y/ (np.sqrt(np.mean(y**2))+1e-9)*.25)
    m,s=out; w=smooth(amp,np.arange(n)/n); x=np.stack([m+width*s,m-width*s],1)*w[:,None]/np.sqrt(1+width**2)
    if p is not None: a=(smooth(p,np.arange(n)/n)+1)*np.pi/4; x*=np.stack([np.cos(a),np.sin(a)],1)*np.sqrt(2)
    return ends(x)
def whoosh(d=.7,peak=.6,lo=250,hi=2600,end=500,p=((0,-.5),(1,.5)),low=.5,width=.5,sharp=2.):
    w=[(0,0),(peak*.5,.16),(peak,1),(min(.98,peak+(1-peak)*.35),.34),(1,0)]; x=air(d,[(0,lo),(peak,hi),(1,end)],.75,w,width,p); y=air(d,[(0,70),(peak,190),(1,80)],.5,w,.2,p); return x+low*y
def sub(f0,f1,tau,dec,d,drive=1.6):
    t=tt(d); f=f1+(f0-f1)*np.exp(-t/tau); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec); return ends(np.tanh(x*drive)/np.tanh(drive),.0015,.03)
def grit(d,lo,hi,dec): 
    n=int(d*SR); x=flt(flt(R.standard_normal(n),'high',lo),'low',hi); return ends(x*np.exp(-tt(d)/dec)/ (np.std(x)+1e-9)*.3,.0006,.01)
def add(*xs):
    n=max(len(x) for x in xs); o=np.zeros((n,2) if any(x.ndim==2 for x in xs) else n)
    for x in xs:
        if o.ndim==2 and x.ndim==1: x=np.stack([x,x],1)
        o[:len(x)]+=x
    return o
def modal(freqs,decs,amps,d=.3,hit=.0012,j=.0):
    t=tt(d); x=np.zeros(len(t))
    for f,q,a in zip(freqs,decs,amps): x+=a*np.sin(2*np.pi*f*(1+j*R.uniform(-1,1))*t)*np.exp(-t/q)
    b=R.standard_normal(int(hit*SR))*np.hanning(int(hit*SR)); y=x+.25*np.convolve(x,b/np.sum(np.abs(b)))[:len(x)]*3; return ends(y,.0004,.02)
def slam(w=1.,f=1.):
    """something solid lands on a wall"""
    a=sub(150*f,52*f,.028,.11+.05*w,.45,2.2)*.9; b=grit(.18,140,900*f,.035+.02*w)*1.6; c=grit(.05,1700,6500,.006)*1.3; k=modal([310*f,520*f,870*f,1430*f],[.05,.035,.022,.012],[.35,.28,.2,.16],.2,j=.03); return add(a,b,c,k)*w
def boom(w=1.,f=1.,d=2.2):
    """the big one: felt first, then heard"""
    a=sub(118*f,34*f,.07,.62,d,3.2); b=sub(260*f,92*f,.040,.20,.8,3.4)*1.05; n=grit(.5,160,1100,.10)*3.0; c=grit(.09,1300,8000,.014)*2.6; r=grit(d,30,130,.7)*.9; return add(a,b,n,c,r)*w
def key(i):
    f=[1.,1.07,.95,1.12,.9][i%5]; dn=modal([240*f,620*f,1480*f,2620*f,4100*f,6300*f],[.022,.012,.008,.006,.004,.003],[.75,.5,.7,.75,.5,.3],.12,.001,.02); th=grit(.05,120,700,.012)*1.0; up=modal([1900*f,3500*f,5600*f],[.006,.004,.003],[.35,.3,.2],.06); o=add(dn,th,grit(.02,2500,9000,.003)*.9); z=np.zeros(int(.075*SR)); return add(o,np.r_[z,up*.45])
def mouse(): a=modal([1850,3300,5200,7400],[.005,.004,.003,.002],[.7,.8,.5,.3],.05); b=modal([2300,4200,6400],[.004,.003,.002],[.5,.5,.3],.05)*.6; z=np.zeros(int(.09*SR)); return add(a,grit(.02,300,1500,.005)*.8,np.r_[z,b])
def relay(f=1.): return add(modal([420*f,1100*f,2350*f,3900*f],[.016,.01,.007,.004],[.5,.7,.6,.4],.09,.001,.04),grit(.02,1500,8000,.003)*.8)
def breaker(w=1.):
    a=modal([92,181,415,960,2300],[.12,.08,.05,.025,.012],[.9,.8,.6,.5,.35],.6); m=modal([1340,2710,4130],[.16,.11,.07],[.08,.06,.04],.7); z=np.zeros(int(.034*SR)); return add(a,m,grit(.05,900,7000,.008)*1.6,np.r_[z,modal([310,840,1900],[.03,.02,.01],[.5,.5,.4],.2)*.7],sub(120,48,.03,.16,.5)*.7)*w
def buzz(d,f=100,bright=3200):
    t=tt(d); x=np.zeros(len(t))
    for k in range(1,int(bright/f)): x+=np.sin(2*np.pi*f*k*t+k*k)*(1/k**.62)
    x*=1+.5*np.sign(np.sin(2*np.pi*f*t)); x=flt(x,'high',160); return ends(x/np.max(np.abs(x)),.001,.012)
def bell(f,dec=.5,d=1.2,bright=1.): t=tt(d); return ends(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(dec*q)) for r,a,q in((1,1,1),(2.0,.35*bright,.6),(2.76,.22*bright,.4),(5.4,.10*bright,.2))),.0015,.05)
def glass(f): return bell(f,.13,.5,1.4)*.8+0
def riser(d,f0,f1,noise=1.,tone=.5):
    t=tt(d); u=t/d; e=(np.exp(4*u)-1)/(np.exp(4)-1); n=air(d,[(0,500),(1,7500)],.8,[(0,0),(.6,.25),(1,1)],.7); f=f0*(f1/f0)**(u**1.6); ph=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(ph*k*(1+.003*(k%2)))/k for k in range(1,9)); s=flt(s,'low',3500)*(.75+.25*np.sin(2*np.pi*(4+14*u*u)*t)); return ends(n*noise*1.6*np.sqrt(e+1e-6)[:,None]+(s*e*tone*.5)[:,None],.01,.004)
def powerdown(d=.55,f0=310,f1=28):
    t=tt(d); u=t/d; f=f0*(f1/f0)**(u**.75); ph=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(ph*k*q)/k for k in range(1,10) for q in(1,1.006,.993)); s=np.tanh(s*.5)*(1-u)**.6; n=air(d,[(0,3800),(1,90)],.7,[(0,.9),(1,.1)],.4); return ends(add(s*.5,n*.7),.003,.04)
def shimmer(d,n=60,lo=1800,hi=7200,scale=None,amp=None):
    N=int(d*SR); o=np.zeros((N+SR,2)); fs=[f for f in(scale or []) if lo<=f<=hi]
    for i in range(n):
        u=R.random(); f=R.choice(fs) if fs else lo*(hi/lo)**R.random(); g=bell(f*(1+R.normal(0,.002)),R.uniform(.05,.28),.6,.4)*R.uniform(.2,1)*(np.interp(u,*zip(*amp)) if amp else 1); a=int(u*(N-1)); o[a:a+len(g)]+=pan(g,R.uniform(-.9,.9))[:len(o)-a]
    return o*.12
def ir(rt,pre=.012,bright=1.,d=None,seed=5):
    r=np.random.default_rng(seed); d=d or rt*1.25; n=int(d*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for lo,hi,k in((60,300,1.05),(300,1200,1.),(1200,3500,.78),(3500,8000,.5*bright),(8000,15000,.28*bright)):
        x=r.standard_normal((n,2)); x=flt(flt(x,'high',lo),'low',hi); o+=x*np.exp(-6.9*t/(rt*k))[:,None]
    o*=np.minimum(1,t/.006)[:,None]; o/=np.sqrt((o**2).sum(0)); return np.r_[np.zeros((int(pre*SR),2)),o]
def servo(d,f0,f1,amp=((0,0),(.1,1),(.85,1),(1,0))):
    t=tt(d); u=t/d; f=f0+(f1-f0)*np.sin(np.pi*u); ph=2*np.pi*np.cumsum(f)/SR; x=np.sign(np.sin(ph))*.5+np.sin(ph*3.02)*.4+np.sin(ph*5.1)*.25; x=flt(flt(x*(1+.35*np.sin(2*np.pi*47*t)),'high',500),'low',3600); return ends((x*.6+.12*R.standard_normal(len(t))*np.abs(np.sin(ph*.5)))*smooth(amp,u))
def peq(x,f,g,q):
    A=10**(g/40); w=2*np.pi*f/SR; a=np.sin(w)/(2*q); b=np.array([1+a*A,-2*np.cos(w),1-a*A]); c=np.array([1+a/A,-2*np.cos(w),1-a/A]); return lfilter(b/c[0],c/c[0],x,axis=0)
def shelf(x,f,g,hi=True):
    A=10**(g/40); w=2*np.pi*f/SR; c=np.cos(w); s=np.sin(w)/2*np.sqrt(2); r=2*np.sqrt(A)*s; k=1 if hi else -1
    b=np.array([A*((A+1)+k*(A-1)*c+r),-2*k*A*((A-1)+k*(A+1)*c),A*((A+1)+k*(A-1)*c-r)]); a=np.array([(A+1)-k*(A-1)*c+r,2*k*((A-1)-k*(A+1)*c),(A+1)-k*(A-1)*c-r]); return lfilter(b/a[0],a/a[0],x,axis=0)
def follow(x,att,rel,hop=48):
    """level of a sound in 1 ms steps, fast up, slow down"""
    m=np.abs(x if x.ndim==1 else x).reshape(len(x),-1).max(1); n=len(m)//hop; e=np.sqrt((m[:n*hop].reshape(n,hop)**2).mean(1)); a,b=np.exp(-1/(att*1000)),np.exp(-1/(rel*1000)); o=np.empty(n); s=0.
    for i,v in enumerate(e): k=a if v>s else b; s=k*s+(1-k)*v; o[i]=s
    return o
def spread(e,n,hop=48): return np.interp(np.arange(n),(np.arange(len(e))+.5)*hop,e)
def squash(x,th,ratio,att,rel,make=0,knee=6):
    l=20*np.log10(follow(x,att,rel)+1e-7); o=l-th; g=np.where(o<-knee/2,0,np.where(o>knee/2,o*(1/ratio-1),(1/ratio-1)*(o+knee/2)**2/(2*knee))); g=spread(g,len(x)); return x*(db(g+make) if x.ndim==1 else db(g+make)[:,None])
