# The whole soundtrack: narration, music cut to picture, and an effect for everything that moves. usage: mix.py wide|tall
# Effects and narration are written in SCENE time (each scene keeps the numbers it was built with); F() from edit.py says when a scene plays in the film.
import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; sys.path[:0]=[ROOT,ROOT+'snd']; from lib import *; from edit import T0,T1,film as F
from scipy.ndimage import minimum_filter1d
V=sys.argv[1]=='tall'; DUR=T1-T0; N=int(DUR*SR); PAD=6*SR
B={k:np.zeros((N+PAD,2)) for k in('fx','room','hall','bed','eng')}
def put(x,t,g=0,p=None,room=None,hall=None,bus='fx',film=False):
    if p is not None and x.ndim==1: x=pan(x,p)
    elif x.ndim==1: x=np.stack([x,x],1)
    i=int(round(((t if film else F(t))-T0)*SR)); 
    if i<0: x=x[-i:]; i=0
    x=x[:N+PAD-i]*db(g); B[bus][i:i+len(x)]+=x
    if room is not None: B['room'][i:i+len(x)]+=x*db(room)
    if hall is not None: B['hall'][i:i+len(x)]+=x*db(hall)
Eb=[note(n,o) for o in(4,5,6,7,8) for n in('D#','F#','G#','A#','C#')]
def hitw(t,g=0,f=1.,w=1.,hall=-10): put(boom(w,f),t,g,0,hall=hall)
def swish(t,peak,d=.5,g=-14,p=(-.6,.6),lo=300,hi=3200,end=700,room=-12,**k): put(whoosh(d,peak,lo,hi,end,((0,p[0]),(1,p[1])),**k),F(t)-peak*d,g,room=room,film=True)   # t = the loudest moment

# ---------- -8 to 0: the question, the search, the click ----------
for t,w,p,f in((-7.58,.62,-.45,1.10),(-7.49,.58,-.12,1.04),(-7.40,.72,.35,.98),(-7.21,.50,-.5,1.12)): swish(t,.86,.20,-20,(p*.3,p),500,3500,1200); put(slam(w,f),t,-7.5,p,room=-9,hall=-20)
swish(-7.14,.88,.26,-17,(0,.1),400,4200,1200); put(slam(1.2,.84),-7.14,-5,0,room=-8,hall=-14); [put(slam(.3,1.2+.05*i),-7.13+i*.013,-15,-.5+i*.14,room=-10) for i in range(7)]
put(bell(note('A#',5),.05,.25),-6.27,-15,.5,room=-10); put(air(.26,[(0,2600),(1,900)],.35,[(0,.2),(1,1)],.2),-6.25,-26,room=-14)
put(modal([392,790,1240,2300],[.05,.03,.018,.008],[1,.6,.4,.3],.3),-6.0,-10,.45,room=-8); put(modal([460,930],[.03,.02],[1,.5],.2),-5.83,-20,.2,room=-8)
put(sub(150,330,.09,.16,.4,1.4),-5.77,-13,0,room=-10); swish(-5.62,.45,.55,-19,(-.4,.4),500,3000,900); put(relay(1.6),-5.64,-20,-.5,room=-10); put(relay(1.8),-5.56,-21,.5,room=-10)
for i,t in enumerate((-5.25,-5,-4.75,-4.5,-4.25)): put(key(i),t-.004,-7.5,-.28+.10*i,room=-13)
swish(-3.93,.5,.4,-20,(0,0),500,2600,900); put(bell(note('D#',6),.16,.6,.6),-3.98,-19,-.2,room=-9,hall=-14); put(bell(note('A#',6),.18,.7,.6),-3.86,-20,.2,room=-9,hall=-14)
swish(-3.74,.5,.3,-29,(.7,.1),900,3800,1500); put(mouse(),-3.505,-6,.1,room=-14)
put(boom(.62,1.15,1.4),-3.47,-9,0,room=-14,hall=-13); put(air(.75,[(0,5200),(.5,2600),(1,900)],.7,[(0,.2),(.25,1),(1,0)],.8),-3.48,-15,room=-12); swish(-3.13,.55,.75,-12,(-.3,.3),220,2800,400,hall=None) if 0 else swish(-3.13,.55,.75,-12,(-.3,.3),220,2800,400)
for i in range(5): put(relay(1.1+.09*i),-3.16+i*.035,-17,-.6+.3*i,room=-9)
put(whoosh(.62,.97,200,5200,3000,((0,0),(1,0)),.6),-3.02,-15,room=-12); hitw(-2.42,-4.5,1.0,.95,-9); put(shimmer(1.4,70,1500,7000,Eb,((0,1),(1,.1))),-2.42,-9,hall=-6); [put(slam(.4,.8+.1*i),-2.40+i*.028,-14,-.7+.35*i,room=-9) for i in range(5)]
for i,(t,p) in enumerate(zip((-2,-1.75,-1.5,-1.25,-1,-.75),(-.8,.8,-.8,.8,-.35,.35))): swish(t+.07,.5,.36,-12,(0,p),350,3000+500*i,900); put(slam(.62+(i==0)*.4,.86+.07*i),t+.03,-9.5,p*.8,room=-10,hall=-17)
put(breaker(.9),-.5,-7,0,room=-8,hall=-12); put(powerdown(.62,250,24),-.49,-9,room=-14,hall=-12); [put(relay(1.25-.08*i),-.48+.05*i,-13,p,room=-8,hall=-16) for i,p in enumerate((-.8,.8,-.8,.8,-.35,.35))]; put(breaker(.7),-.17,-12,0,hall=-9)

# ---------- 0 to 14: the dark yard, one lamp, the wave ----------
wind=air(10.6,[(0,240),(.3,330),(.6,210),(1,300)],.8,[(0,0),(.12,.8),(.4,.5),(.6,.9),(1,.7)],.9); put(wind,-.1,-31,bus='bed'); put(air(4.,[(0,900),(.5,2600),(1,1200)],.5,[(0,0),(.5,1),(1,0)],.8,((0,-.9),(1,.9))),.6,-33,hall=-8)
swish(4.75,.55,2.0,-24,(0,0),110,520,140)
for a,d in((0,.07),(.15,.07),(.30,.16)): put(buzz(d,100,4200),5.62+a,-23,.05,room=-10,hall=-14); put(relay(.7),5.62+a,-14,.05,room=-8,hall=-10)
put(breaker(1.1),5.92,-5,.05,room=-7,hall=-8); hum=buzz(3.8,100,900); put(hum*smooth([(0,1),(.92,1),(1,0)],np.linspace(0,1,len(hum))),6.0,-42,.05,room=-14,bus='bed')
put(riser(1.55,note('D#',2),note('D#',4),1,.6),8.46,-14,hall=-14); put(air(.5,[(0,300),(1,6500)],.5,[(0,.1),(1,1)],.5),9.5,-15); put(bell(note('D#',5),.4,1.),9.5,-20,0,hall=-6)
hitw(10,-1.5,.92,1.15,-7); put(air(1.8,[(0,3400),(.3,1200),(1,220)],.9,[(0,1),(.25,.6),(1,0)],1.),10.,-9,hall=-10); put(shimmer(1.5,40,1500,6500,Eb,((0,1),(1,.2))),10.05,-11,hall=-6)
for i in range(74): u=R.random()**.75; t=10.02+u*1.62; put(relay(R.uniform(.8,1.9)),t,-22-6*u+R.normal(0,2),R.uniform(-.95,.95),room=-9,hall=-15)
for i in range(22): t=10.05+R.random()**.8*1.5; put(bell(R.choice(Eb[5:18]),.12,.5,.5),t,-27,R.uniform(-.9,.9),hall=-7)
sg=9.55+(27 if V else 23)/16; 
for a,d in((0,.06),(.12,.06),(.23,.10)): put(buzz(d,120,5200),sg+a,-24,.1,hall=-12); put(relay(.9),sg+a,-17,.1,room=-9)
put(breaker(.6),sg+.24,-13,.1,hall=-10); swish(11.9,.5,1.6,-20,(-.7,.7),200,1500,300); swish(13.55,.78,1.7,-11,(.6,0),160,3400,1800); put(riser(1.1,note('F#',2),note('F#',4),.8,.4),12.92,-22,hall=-14)

# ---------- 14 to 26: earth, sun, robot ----------
swish(14.42,.85,.55,-10,(0,0),240,4800,2500); hitw(14.5,-7,1.1,.7,-9); put(sub(90,260,.05,.12,.3,1.3),14.5,-14,0,hall=-10); [put(relay(.9+.04*i),14.62+i*.030,-20,-.9+.11*i,room=-9,hall=-12) for i in range(17)]; swish(14.95,.5,.8,-17,(-.9,.9),400,3600,900)
put(air(3.6,[(0,130),(1,190)],.5,[(0,0),(.2,1),(.8,1),(1,0)],1.),14.4,-27,bus='bed'); swish(16.95,.55,1.7,-15,(-.85,.85),150,1500,260); put(riser(1.15,note('D#',3),note('D#',5),.9,.5),16.85,-15,hall=-10); put(shimmer(1.2,46,1800,7600,Eb,((0,.1),(1,1))),16.9,-14,hall=-7)
hitw(18,-8,1.2,.7,-8); put(air(1.4,[(0,6200),(1,900)],.9,[(0,1),(.3,.4),(1,0)],1.),18,-15,hall=-10)
for j,n in enumerate((7,6)): [put(modal([(300+26*k+60*j)*q for q in(1,2.4,3.9)],[.05,.02,.01],[1,.5,.3],.25),18.64+j*.16+k*.035,-15,-.55+.17*k,room=-8) for k in range(n)]
put(air(3.3,[(0,700),(.4,1100),(.8,800),(1,500)],.7,[(0,0),(.2,.8),(.5,.5),(.7,.9),(1,0)],1.),18.4,-29,bus='bed')
def chirp(f): t=tt(.09); u=t/.09; return ends(np.sin(2*np.pi*np.cumsum(f*(1+.28*np.sin(np.pi*u*1.5)))/SR)*np.sin(np.pi*u)**2)
for t,f,p in((19.0,3300,-.7),(19.11,3700,-.7),(19.22,3450,-.7),(19.9,4100,.8),(20.0,4400,.8),(20.45,3500,-.4),(20.56,3900,-.4)): put(chirp(f),t,-27,p,room=-10,hall=-10)
for k in range(9): c=np.sin(2*np.pi*4350*tt(.055))*(.5+.5*np.sign(np.sin(2*np.pi*55*tt(.055)))); put(ends(c),21.05+k*.088,-35,.6,room=-12)
put(powerdown(.5,190,26),21.46,-15,room=-12,hall=-12); put(breaker(.6),21.9,-14,0,hall=-10)
for t,n in((22.02,'D#'),(22.16,'A#')): put(bell(note(n,6),.10,.4,.4),t,-19,0,room=-9,hall=-9)
put(air(.5,[(0,120),(1,150)],.4,[(0,.3),(1,1)],.6),22.,-24); put(buzz(.05,100,5000),22.5,-19,0,room=-10); put(breaker(1.),22.62,-6,0,room=-7,hall=-9); hitw(22.62,-12,1.1,.6,-11)
swish(22.86,.5,.35,-23,(.8,.2),900,4200,1600)
for t,d,a,b,g in((22.76,.42,250,390,-23),(23.45,.36,260,340,-25),(24.05,.40,240,360,-25),(24.44,.36,260,470,-22),(24.74,.40,230,430,-22),(25.16,.30,300,380,-26),(25.42,.26,300,360,-27)): put(servo(d,a,b),t,g,.1,room=-10)
for l,(n,t0) in enumerate(((5,22.90),(4,23.04))): [put(modal([(520+44*k)*q for q in(1,1.94,3.1,4.6)],[.06,.04,.02,.01],[.8,.6,.5,.3],.3),t0+k*.045,-19,-.5+.25*k,room=-8,hall=-14) for k in range(n)]
for t,n,o in((23.21,'F#',6),(23.28,'A#',6),(24.88,'D#',6),(24.98,'A#',6),(25.10,'F#',6)): put(bell(note(n,o),.07,.3,.5),t,-20,.05,room=-9,hall=-12)
put(riser(.5,note('A#',3),note('A#',5),1.,.8),25.5,-13,hall=-12)

# ---------- 26 to 34: the engine, then eleven sites ----------
hitw(26,-15,1.,.6,-10); st=air(.5,[(0,900),(1,1300)],.7,[(0,.6),(1,1)],.2)*(.35+.65*np.clip(np.sin(2*np.pi*9.5*tt(.5)),0,1))[:,None]; put(st,26.02,-20,room=-10); put(servo(.5,95,140),26.02,-19,0,room=-10)
put(breaker(1.),26.5,-6,0,room=-7,hall=-9); put(shimmer(.4,14,3500,8000),26.5,-15,hall=-9); x=np.fromfile(ROOT+'snd/engine.f32',np.float32)[:int(5.0*SR)].astype(float); t=np.arange(len(x))/SR; x*=smooth([(0,0),(.46,0),(.56,1),(3.98,1),(4.35,.30),(4.9,0)],t); x=np.tanh(x*2.2)/1.6; x=x+.45*peq(x,2600,6,.8); L=np.r_[np.zeros(int(.007*SR)),x][:len(x)]; ew=np.stack([.8*x+.45*L,.8*x-.0*L+.45*np.r_[np.zeros(int(.011*SR)),x][:len(x)]],1); put(ew,26.,-6.5,room=-15,hall=-22,bus='eng')
[put(modal([(410+22*k)*q for q in(1,1.8,2.9,4.4)],[.09,.05,.03,.012],[.8,.6,.5,.3],.35),27.0+k*.035,-19,-.6+.12*k,room=-8,hall=-14) for k in range(10)]
swish(29.93,.8,.5,-9,(-.6,.9),260,3800,1500)
for i in range(11):
    t=30+i*.375; p=.55 if i%2 else -.55; put(slam(1.05,.80+.03*i),t+.004,-6,p*.4,room=-10,hall=-15); put(boom(.45,1.25,.9),t,-10,0,hall=-16); put(relay(1.+.05*i),t+.012,-10,p,room=-9); put(bell(Eb[(i*2)%8+5],.09,.35,.8),t+.012,-21,p,hall=-10)
    if i: swish(t-.02,.72,.30,-13,(-p,p),350,3600,900)
swish(33.92,.8,.55,-10,(0,0),250,4200,1600)

# ---------- 34 to 42: the wall ----------
hitw(34,-8,1.05,.7,-10)
for o in range(14): t=34.12+o*.125; put(slam(.5,.95+.035*o),t,-10.5+.12*o,[-.7,.5,-.2,.8,-.5,.2,.7,-.8,.3,-.3,.6,-.6,0,.4][o],room=-8,hall=-14); swish(t,.8,.18,-22,(0,.4 if o%2 else -.4),600,3600,1500)
swish(36.62,.85,.5,-13,(-.3,0),260,3200,900)
for t,w,n in((36.64,1.05,7),(37.22,.8,9),(38.04,1.35,3),(38.28,.8,7)): put(slam(w,.8),t,-5.5,0,room=-8,hall=-11); [put(modal([(260+18*k)*q for q in(1,2.1,3.4)],[.06,.03,.012],[.8,.6,.4],.25),t+k*.022,-19,-.6+1.2*k/n,room=-8) for k in range(n)]
hitw(38.04,-9,.9,.8,-9); swish(37.98,.7,.3,-17,(0,0),500,3000,900)
for a,d in((0,.05),(.11,.05)): put(buzz(d,100,4400),38.24+a,-25,-.4,room=-10)
put(breaker(.9),38.26,-11,-.4,room=-8,hall=-11); put(air(6.2,[(0,140),(1,120)],.4,[(0,0),(.2,1),(.85,.8),(1,0)],1.),35.4,-30,bus='bed')
for k in range(15): put(relay(1.35-.04*k),40.35+k*.085,-12,np.sin(k*2.4)*.85,room=-7,hall=-11); put(modal([150-3*k],[.05],[1],.2),40.35+k*.085,-19,np.sin(k*2.4)*.5,room=-9)
put(powerdown(.7,170,24),41.36,-14,hall=-11); put(breaker(1.),41.52,-9,-.2,room=-8,hall=-7)

# ---------- 42 to 54: pencil, colour, the idea ----------
tp=np.fromfile(ROOT+'eng/img/tip.bin',np.float32).reshape(-1,4); g=np.arange(0,8,1/1000); px,py=np.interp(g,tp[:,0],tp[:,1]),np.interp(g,tp[:,0],tp[:,2]); sp=np.hypot(np.gradient(px),np.gradient(py))*1000; near=np.array([np.min(np.abs(tp[:,0]-q)) for q in g[::5]]).repeat(5)[:len(g)]; sp=np.where(near<.012,sp,0); sp=np.convolve(sp,np.hanning(15)/np.hanning(15).sum(),'same'); sp=np.clip(sp/420,0,1.6)**.6*(g<4)
def scratch(level,d,bright=1.):
    n=int(d*SR); lv=np.interp(np.arange(n)/SR,np.arange(len(level))/1000,level); tooth=.55+.45*np.clip(np.interp(np.arange(n)/SR,np.arange(int(d*900)+2)/900,R.standard_normal(int(d*900)+2)),-1,2.2); w=R.standard_normal(n); a=flt(flt(w,'high',1300*bright),'low',4600,3)*1.15+flt(flt(w,'high',320),'low',900)*1.3+flt(peq(flt(w,'high',900),2700*bright,9,2.),'low',5200)*.35; return ends(a*lv*tooth*.34,.004,.02)
def strokes(d,rate,length,lo=.4):
    lv=np.zeros(int(d*1000)+200); t=0.
    while t<d: L=int(1000*length*R.uniform(.6,1.4)); i=int(t*1000); w=np.hanning(L)**.5*R.uniform(lo,1); lv[i:i+L]=np.maximum(lv[i:i+L],w[:len(lv[i:i+L])]); t+=1/rate*R.uniform(.75,1.25)
    return lv
put(scratch(sp,4.1),42.,-2,-.12,room=-14); put(scratch(strokes(2.3,9,.085),2.4,1.15)*smooth([(0,0),(.15,.8),(.85,1),(1,0)],np.linspace(0,1,int(2.4*SR))),44.2,-7,.25,room=-14); put(scratch(strokes(1.9,11,.07),2.,.9)*smooth([(0,0),(.2,1),(.8,.8),(1,0)],np.linspace(0,1,2*SR)),44.7,-8.5,-.35,room=-14); put(modal([700,1500,2600],[.02,.012,.006],[.7,.5,.4],.1),42.0,-20,-.1,room=-14); swish(46.55,.5,.5,-25,(.1,.8),500,2600,900)
put(whoosh(.62,.985,140,5200,4000,((0,0),(1,0)),.8),47.40,-15,room=-14); put(riser(.95,note('F#',3),note('F#',5),.35,.5),47.05,-23,hall=-14)
hitw(48,-1.5,1.,1.1,-7); put(air(2.2,[(0,4800),(.3,1700),(1,320)],1.,[(0,1),(.2,.7),(1,0)],1.),48,-10,hall=-9); put(shimmer(2.2,90,1500,8000,[f for f in Eb],((0,1),(1,.05))),48.02,-9,hall=-5)
for i in range(26): put(glass(R.choice(Eb[9:20])),48.05+R.random()**1.4*1.1,-19+R.normal(0,2),R.uniform(-.9,.9),room=-9,hall=-7)
[put(slam(.7,.9+.08*i),48.03+i*.035,-11,-.4+.27*i,room=-9) for i in range(4)]
def ping(t,g=-13): put(bell(note('F#',6),.22,.9,.5),t,g,.35,room=-9,hall=-10); put(bell(note('C#',7),.26,1.,.4),t+.085,g-1,.35,room=-9,hall=-10)
ping(48.3); swish(49.9,.6,.6,-15,(.6,-.4),260,2600,700)
put(scratch(strokes(1.08,17,.055,.6),1.15,1.05),50.,-4,-.3,room=-15); put(scratch(strokes(1.0,14,.07,.6),1.1,.9),50.05,-6,.3,room=-15)
put(air(.35,[(0,1400),(.4,700),(1,300)],.8,[(0,.2),(.2,1),(1,0)],.4),51.12,-13,room=-12); put(modal([190,420],[.05,.03],[1,.5],.2),51.4,-17,0,room=-10); swish(51.62,.82,.62,-8,(0,0),200,4600,1400); put(boom(.6,1.1,1.2),51.66,-9,0,hall=-11)
[put(modal([(480+20*k)*q for q in(1,2.0,3.2)],[.05,.025,.01],[.8,.6,.4],.2),51.70+k*.022,-18,-.6+.12*k,room=-8) for k in range(10)]
for i in range(7): t=52.02+i*.045; put(slam(.62,.85+.06*i),t+.06,-10,-.75+.25*i,room=-9); put(relay(1.2+.06*i),t+.10,-15,-.75+.25*i,room=-9); put(buzz(.03,120,5000),t+.10,-28,-.75+.25*i)
hitw(52.16,-6,1.05,.8,-9); ping(52.56,-14); swish(53.95,.86,.36,-7,(-.4,.95),300,4200,2400)

# ---------- 54 to 64: the name, the contact, lights out ----------
put(buzz(.05,100,4600),54.02,-21,0,room=-10); put(breaker(.9),54.14,-9,0,room=-8,hall=-10); hitw(54.1,-9,.95,.7,-10)
for i in range(5): t=54.10+i*.11; put(buzz(.045,120,5600),t,-22,-.7+.35*i,room=-10); put(breaker(.65),t+.09,-11,-.7+.35*i,room=-8,hall=-12); put(bell(Eb[(0,1,3,5,6)[i]+5],.18,.7,.7),t+.09,-19,-.7+.35*i,hall=-8)
put(air(1.1,[(0,260),(.3,900),(1,400)],.8,[(0,0),(.25,1),(1,.0)],1.),54.6,-14,room=-12); put(breaker(.6),55.0,-14,.2,room=-8,hall=-12)
[put(relay(1.1+.1*i),55.06+i*.09,-17,-.3+.3*i,room=-9) for i in range(3)]
swish(56.06,.35,1.1,-9,(-.9,.9),220,2800,300); put(boom(.8,1.05,1.6),56.,-6,0,hall=-10)
n=int(8.*SR); cr=np.zeros(n); [cr.__setitem__(slice(i,i+int(.012*SR)),cr[i:i+int(.012*SR)]+grit(.012,1200,9000,R.uniform(.0015,.004))*R.uniform(.1,1)**2) for i in (R.random(330)*(n-SR//50)).astype(int)]; put(np.stack([cr,np.roll(cr,1700)],1)*smooth([(0,0),(.1,1),(.97,1),(1,0)],np.linspace(0,1,n))[:,None],54.5,-20,room=-14)
put(riser(1.0,note('D#',3),note('D#',5),1.,.7),56.98,-13,hall=-12); swish(57.62,.5,.4,-20,(0,0),500,2600,700)
hitw(58,0,.9,1.25,-6); put(air(1.8,[(0,3600),(.3,1300),(1,240)],.9,[(0,1),(.2,.55),(1,0)],1.),58,-11,hall=-9); [put(slam(.55,.9+.1*i),58.05+i*.07,-12,.2+.2*i,room=-9) for i in range(3)]
put(bell(note('D#',6),.12,.5,.5),58.48,-15,.1,room=-9,hall=-12); put(sub(240,420,.03,.06,.15,1.2),58.48,-16,.1); [put(key(i),58.52+i*.032,-21,.1+.05*i,room=-13) for i in range(13)]
put(bell(note('A#',6),.12,.5,.5),58.98,-16,.1,room=-9,hall=-12); [put(relay(1.7+.02*(i%5)),59.02+i*.022,-25,.05+.028*i,room=-13) for i in range(29)]
put(breaker(1.25),62.5,-3,.1,room=-6,hall=-6); put(powerdown(.5,140,24),62.5,-13,hall=-10)

# ---------- 100 to 104: a laptop opens in the dark, and the name comes on ----------
def ticks(t,n,f=420,g=-17,st=.020,p=(-.6,.6),d=.2): [put(modal([(f+20*k)*q for q in(1,2.0,3.3)],[.055,.028,.012],[.8,.6,.4],d),t+k*st,g,p[0]+(p[1]-p[0])*k/max(1,n-1),room=-8,hall=-15) for k in range(n)]
put(air(4.2,[(0,130),(.5,170),(1,260)],.5,[(0,0),(.2,.8),(.8,1),(1,0)],1.),100.02,-27,bus='bed'); put(servo(1.5,60,88,((0,0),(.08,.8),(.5,.35),(.9,.6),(1,0))),100.28,-27,0,room=-8,hall=-12); swish(100.95,.55,1.4,-17,(0,0),90,900,200); put(sub(40,78,.25,.5,1.2,1.4),100.30,-14,0,hall=-12)
put(bell(note('D#',5),.5,1.4,.5),100.95,-22,-.1,hall=-7); put(bell(note('A#',5),.6,1.6,.5),101.20,-23,.15,hall=-7); [put(relay(1.5+.05*i),101.25+i*.045,-27,-.7+.1*i,room=-10) for i in range(14)]
for i,t in enumerate((102,102.25,102.5,102.75,103)): p=-.6+.3*i; put(buzz(.04,120,5600),t-.06,-23,p,room=-10); put(breaker(.7),t,-9.5,p,room=-8,hall=-11); put(slam(.5,1.+.05*i),t,-12,p*.5,hall=-14); put(bell(Eb[(0,1,3,5,6)[i]+5],.2,.8,.7),t,-17,p,hall=-8)
put(breaker(.5),102.97,-14,.1,room=-9,hall=-12); [put(relay(1.2+.08*i),103.1+i*.05,-19,-.3+.15*i,room=-10) for i in range(5)]; put(riser(1.9,note('D#',2),note('D#',4),1,.6),102.1,-14,hall=-13); swish(103.97,.93,.95,-8,(0,0),160,4800,3000)

# ---------- 104 to 113.5: through the portfolio ----------
hitw(104,-1.5,.95,1.15,-7); put(air(1.8,[(0,3400),(.3,1200),(1,220)],.9,[(0,1),(.25,.6),(1,0)],1.),104.,-9.5,hall=-10); put(shimmer(1.4,46,1500,7000,Eb,((0,1),(1,.2))),104.03,-11,hall=-6); [put(slam(.5,.85+.08*i),104.02+.03*i,-12,-.6+.3*i,room=-9) for i in range(5)]
swish(104.95,.5,1.6,-17,(.7,-.7),170,1500,300); swish(105.86,.62,.42,-8,(0,0),260,4400,900); hitw(106.02,-11,1.15,.5,-11); put(slam(.8,.8),106.03,-9,0,room=-9); ticks(106.14,10)
for i,t in enumerate((106.5,107,107.5)): swish(t+.10,.5,.34,-14,(0,0),500,3400,1100); put(relay(1.1+.1*i),t,-13,0,room=-10); put(slam(.4,1.1+.06*i),t+.01,-14,0,room=-10); [put(relay(2.0+.03*j),t+.03+j*.032,-25,(-1)**j*.2,room=-12) for j in range(8)]
swish(107.5,.5,.3,-21,(-.3,.1),700,2600,900); swish(107.96,.9,.6,-10,(0,0),300,4200,2400); hitw(108,-7,1.05,.8,-9); put(shimmer(.8,20,2500,8000,Eb),108.02,-14,hall=-8); ticks(108.36,9,380)
for i,t in enumerate((108.5,109,109.5,110)): p=(.4,-.4)[i%2]; put(slam(.75,.9+.05*i),t,-8.5,p*.4,room=-9,hall=-14); put(relay(1.1+.07*i),t+.01,-11,p,room=-9); put(bell(Eb[(2*i)%7+5],.12,.4,.7),t+.01,-19,p,hall=-9); swish(t+.06,.45,.32,-15,(.6,-.6),380,3300,900)
swish(110.04,.62,.46,-8,(0,0),260,4400,900); put(slam(.9,.75),110.22,-8.5,0,room=-9,hall=-13); [put(relay(.9+.06*i),110.20+i*.035,-17,np.sin(i*2.1)*.8,room=-9) for i in range(11)]; ticks(110.82,6,300,-16,.02,(.2,.6) if not V else (-.3,.1)); swish(111.15,.5,.5,-24,(.7,0),700,3600,1400)
put(mouse(),111.495,-4,0,room=-13); put(bell(note('D#',6),.12,.5,.6),111.5,-15,0,room=-9,hall=-11); swish(111.93,.75,.46,-9,(-.2,.1),260,4200,1600); hitw(112.0,-7,1.,.8,-9)
put(riser(1.15,note('D#',3),note('D#',5),1,.6),112.28,-12,hall=-12); put(sub(70,30,.3,.5,1.2,2.),112.4,-13,0); swish(113.30,.9,.95,-8,(0,0),140,3600,500); put(boom(.6,.7,1.2),113.44,-12,0,hall=-10)

# ---------- 113.5 to 116: back out of the screen, and the lid shuts ----------
swish(114.0,.3,1.1,-17,(0,0),300,1800,240); swish(114.72,.5,.6,-19,(0,0),500,2600,900); [put(relay(1.9+.02*(j%4)),114.38+j*.055,-23,.2,room=-10) for j in range(14)]
swish(115.46,.86,.42,-12,(0,0),110,1300,260); put(slam(1.5,.62),115.52,-4,0,room=-6,hall=-9); put(boom(.5,.9,1.2),115.52,-11,0,hall=-9); put(modal([210,480,1100,2600],[.04,.03,.02,.01],[.8,.6,.5,.3],.2),115.522,-10,0,room=-8); put(buzz(.10,100,3800),115.56,-27,0,hall=-12); put(bell(note('D#',5),.6,1.6,.4),115.56,-21,0,hall=-6)

# ---------- 120 to 128: one website, every screen ----------
hitw(120,-6,1.05,.8,-9); put(air(1.1,[(0,3800),(1,500)],.8,[(0,1),(.3,.4),(1,0)],1.),120,-14,hall=-11); put(relay(1.6),120.3,-16,-.4,room=-10); put(relay(1.8),120.38,-17,.4,room=-10)
for i,t in enumerate((120.5,121,121.5,122)): put(servo(.34,260+60*i,420+90*i),t,-19,.1,room=-10); swish(t+.2,.6,.36,-14,(.6,0),420,3600,1400); [put(relay(2.1+.05*j),t+.02+j*.030,-25,.1,room=-12) for j in range(10)]; put(slam(.62,1.+.07*i),t+.32,-9,0,room=-9,hall=-14); put(bell(Eb[(0,1,2,4)[i]+6],.14,.5,.7),t+.32,-17,0,hall=-9)
put(breaker(.7),122.46,-11,0,room=-9,hall=-13); put(slam(.5,1.3),122.52,-12,0,room=-9); swish(122.72,.6,.42,-12,(-.2,.1 if V else .7),300,3400,900)
q=dict(pho=.1,tab=.5,lap=-.3) if V else dict(pho=.7,tab=.45,lap=-.55); put(slam(.7,1.15),122.85,-8,q['pho'],room=-9,hall=-13); put(slam(.85,1.),123.,-7.5,q['tab'],room=-9,hall=-13); put(slam(1.1,.85),123.25,-6,q['lap'],room=-8,hall=-12); put(slam(1.3,.65),123.5,-5,0,room=-8,hall=-11); hitw(123.5,-6,1.,.9,-9); [swish(t-.02,.85,.24,-17,(0,0),300,2600,900) for t in(123.,123.25,123.5)]
hitw(124,-6,1.05,.8,-9); ticks(124.14 if V else 124.06,12,340,-14,.022); [put(slam(.4,1.1+.02*k),124.2+k*.022,-19,-.5+.09*k,room=-9) for k in range(12) if V]
for i,t in enumerate((124.5,125,125.5,126,126.5)): [put(relay(1.+.07*i+.12*j),t+j*.012,-14,a,room=-9) for j,a in enumerate((-.6,0,.45,.75))]; put(slam(.7,.9+.04*i),t,-9,0,room=-10,hall=-14); put(bell(Eb[(i*2)%8+5],.1,.4,.8),t+.01,-18,(-.5,.5)[i%2],hall=-10)
put(breaker(.95),127.,-7,0,room=-8,hall=-9); put(powerdown(.5,240,30),127.,-14,hall=-11); put(breaker(.75),127.25,-9,q['lap'],room=-8,hall=-9); put(breaker(.65),127.5,-10,q['tab'],room=-8,hall=-9); swish(127.08,.5,.5,-18,(-.2,.2),260,1900,400); swish(127.62,.6,.9,-17,(-.3,.2),160,1500,300); put(breaker(.6),127.84,-8.5,.05,room=-7,hall=-7)

# ---------- 128 to 136: 2:47 in the morning ----------
def vib(d):
    """a phone buzzing on a wooden table"""
    t=tt(d); a=2*np.pi*157*t; x=np.tanh(3*np.sin(a))*.5+.35*np.sin(2*a+.4)+.25*np.sin(3*a)+.18*np.sin(5*a); x*=1+.22*np.sin(2*np.pi*23*t); n=flt(R.standard_normal(len(t)),'high',900)*np.clip(np.sin(a),0,1)**6*.55; x=peq(peq(x+n,330,8,2.5),1250,5,2.); return ends(x*.42,.018,.05)
put(air(8.,[(0,260),(.5,320),(1,900)],.7,[(0,0),(.1,.7),(.6,.6),(1,.9)],.9),128.02,-32,bus='bed'); cr=lambda f: ends(np.sin(2*np.pi*f*tt(.052))*(.5+.5*np.sign(np.sin(2*np.pi*58*tt(.052)))))
for k in range(12): [put(cr(4300+(k%2)*230),128.25+k*.43+j*.068,-38-k*.6,(-.7,.6)[k%2],room=-12) for j in range(3)]
[put(relay((.72,.60)[i%2]),t,-22,-.35,room=-8,hall=-10) for i,t in enumerate((128.5,129.,129.5))]; ticks(128.18,13,220,-24,.035,(-.5,.5),.25)
TM=[2,3,3.5,4,4.5,4.75,5,5.25,5.5,5.625,5.75,5.875,6,6.125,6.25,6.375,6.5,6.625,6.75,6.875,7,7.125,7.25,7.375,7.5,7.6]
for i,x in enumerate(TM):
    t=128+x; a=(0,.45,-.45,.5,-.1,-.6,.6,.1)[i%8]*(.35 if V else 1); put(vib(.30 if i<4 else .15),t,(-8 if i<4 else -13-.25*i),.03,room=-10,hall=-18); swish(t+.11,.5,.26,-16-(i>3)*2-(i>8)*2,(0,a),600,3600,1500); f=Eb[min(23,5+int(i*.62))]; put(bell(f,.22,.8,.6),t+.02,-13-(i>3)*1.5-(i>8)*2.,a,room=-9,hall=-8)
    if i==0: put(bell(note('A#',5),.3,1.1,.5),t+.13,-13,.1,room=-9,hall=-8)
    if i<4: put(slam(.35,1.4),t+.30,-19,a,room=-9)
t=131.; dt=.25
while t<135.8: put(relay(1.45 if int(t*40)%2 else 1.3),t,-25-1.2*(t-131)*.6,-.25+.1*np.sin(t*9),room=-10); t+=dt; dt=max(.026,dt*.93)
put(riser(3.95,note('D#',2),note('D#',4),.9,.6),132.03,-14,hall=-12); put(air(2.6,[(0,500),(1,5200)],1.,[(0,0),(.7,.6),(1,1)],1.),133.38,-20,hall=-10); put(shimmer(2.0,60,1800,8000,Eb,((0,.1),(1,1))),133.9,-15,hall=-7)
for t,f,p in((134.2,3300,-.7),(134.32,3700,-.7),(134.44,3450,-.7),(134.95,4100,.8),(135.05,4400,.8),(135.35,3600,-.4),(135.46,3950,-.4)): put(chirp(f),t,-25,p,room=-10,hall=-10)
swish(135.97,.95,1.0,-8,(0,0),220,5200,4000); hitw(50.0,-5,1.05,.85,-8); put(air(1.5,[(0,4600),(.3,1700),(1,320)],1.,[(0,1),(.2,.6),(1,0)],1.),50.,-13,hall=-9)

# ---------- narration ----------
VO=dict(a=-7.90,b=-3.80); VO.update({'1':1.2,'2':7.85,'3':14.3,'4':18.3,'5':22.35,'6':26.3,'7':36.5,'9':50.4,'c1':100.5,'c2a':105.80,'c2b':107.95,'c2c':110.42,'d1':123.30,'d2a':128.60,'d2b':130.04}); vo=np.zeros(N+PAD); lines=[]
def voice(k): y,s=sf.read(f'{ROOT}vo/af_heart_{k}.wav'); return resample_poly(y,SR,s)
for k,t in list(VO.items()):
    lines.append((k,t,voice(k)))
y=voice('8'); c=int(2.05*SR); lines+=[('8a',42.5,ends(y[:c],0,.02)),('8b',44.74,np.r_[np.zeros(c),ends(y[c:],.01,.01)])]; lines=[(k,F(t),y) for k,t,y in lines]   # from here on: film time
if len(sys.argv)>2 and sys.argv[2]=='where': print([(k,t) for k,t,_ in lines]); raise SystemExit
met=pyln.Meter(SR,block_size=.2)
for k,t,y in lines:
    y=flt(y,'high',72,2); on=np.abs(y)>.02; l=20*np.log10(np.sqrt((y[on]**2).mean())); y*=db(-19.5-l); i=int((t-T0)*SR); a=max(0,-i); vo[max(0,i):max(0,i)+len(y)-a]+=y[a:]
vo=peq(vo,190,1.8,.8); vo=peq(vo,420,-2.2,1.); vo=peq(vo,3300,2.6,.8); vo=shelf(vo,9000,1.5)
s=zflt(vo,'high',4800); e=spread(follow(s,.0008,.045),len(vo)); vo=vo-s*np.clip(1-db(-34)/(e+1e-6),0,.62)       # softer s sounds
vo=squash(vo,-24,3.2,.004,.11,5.5); vo=squash(vo,-13,5,.001,.05,0); s=zflt(vo,'high',4800,3); e=np.abs(s); L=int(.0025*SR); from scipy.ndimage import maximum_filter1d; e=maximum_filter1d(e,2*L+1); g=np.minimum(1,.12/np.maximum(e,1e-6)); w=np.hanning(2*L+1); g=np.convolve(g,w/w.sum(),'same'); vo=vo-s*(1-g); exc=flt(np.tanh(flt(vo,'high',2600)*5)/5,'high',5200); vo=np.tanh((vo+.14*exc)*1.15)/1.15
env=follow(vo,.012,.26); env=np.clip(20*np.log10(env+1e-6)+46,0,20)/20; env=np.maximum.reduce([np.r_[env[k:],np.zeros(k)] for k in(0,30,60,90)]); env=np.convolve(env,np.hanning(61)/np.hanning(61).sum(),'same'); duck=spread(env,N+PAD)
voS=np.stack([vo,vo],1); early=np.stack([np.r_[np.zeros(int(.017*SR)),vo][:len(vo)],np.r_[np.zeros(int(.023*SR)),vo][:len(vo)]],1); vw=flt(voS,'high',260); plate=oaconvolve(vw,ir(1.15,.028,1.2,seed=8),axes=0)[:N+PAD]; dry=voS+early*.05

# ---------- music, cut to picture ----------
mus,_=sf.read(ROOT+'dl/music/ev.wav'); G=.0027; M=np.zeros((N+PAD,2))
def cut(a,b,src,g=0,fi=.012,fo=.012,shape=None):
    n=int((b-a)*SR); s=int((src+G)*SR); pre=int(fi*SR); x=mus[s:s+n+int(fo*SR)].copy(); m=len(x); w=np.ones(m); f=int(fi*SR); o=int(fo*SR); w[:f]=np.sin(np.linspace(0,np.pi/2,f)); w[m-o:]=np.cos(np.linspace(0,np.pi/2,o)); x*=w[:,None]*db(g)
    if shape is not None: x=shape(x,np.arange(m)/SR+a)
    i=int((a-T0)*SR); M[i:i+m]+=x[:N+PAD-i]
def lowpass(keys):
    def f(x,t):                                       # a filter that opens or closes over time
        out=np.zeros_like(x); n=2048; h=n//4
        for c in(0,1):
            F,tm,Z=stft(x[:,c],SR,nperseg=n,noverlap=n-h); fc=curve(keys,tm+t[0],True); Z*=1/np.sqrt(1+(F[:,None]/fc[None])**8); _,y=istft(Z,SR,nperseg=n,noverlap=n-h); y=y[:len(x)]; out[:len(y),c]=y
        return out
    return f
cut(-8,-2.5,144,5.5,.30,.02,lowpass([(-8,1400),(-5.5,2600),(-3.6,5200),(-2.5,9000)]))
def stop(x,t):                                        # the record is stopped by hand when the lights go out
    k=int((-.5-t[0])*SR); n=int(.46*SR); u=np.arange(n)/n; pos=k+np.cumsum((1-u)**1.4); y=np.zeros_like(x); y[:k]=x[:k]; m=min(n,len(x)-k); p=np.clip(pos[:m],0,len(x)-2); i=p.astype(int); f=(p-i)[:,None]; y[k:k+m]=(x[i]*(1-f)+x[i+1]*f)*((1-u[:m])**.35)[:,None]; return y
cut(-2.5,-.01,161.5,-1.0,.02,.01,stop)
cut(.0,42,152,0,1.4,.02,lambda x,t:lowpass([(0,900),(5.6,1500),(7.8,4200),(9.4,16000),(10,20000),(40.2,20000),(41.9,340)])(x,t)*(np.interp(t,[0,9.4,10,10.02,40.2,41.95],[db(3.5),db(3.5),1,1,1,db(-9)]))[:,None])
cut(42,46,158,2.5,.5,.012,lowpass([(42,480),(43.9,900),(45,3500),(45.9,14000),(46,20000)]))
def laptop(x,t):                                      # in the open, then down the visor, then out of the laptop's own small speakers until the lid shuts
    a=lowpass([(46,20000),(54.7,20000),(55.42,420),(58,420)])(x,t); m=flt(flt(x.mean(1),'high',330),'low',5200); m=np.stack([m,m],1)*1.25; m=m+oaconvolve(m,ir(.35,.008,.8,seed=6),axes=0)[:len(m)]*.35; m=lowpass([(46,6000),(57.1,6000),(57.46,260),(58,200)])(m,t); w=smooth([(55.46,0),(55.72,1)],t)[:,None]; g=np.interp(t,[46,54.7,55.4,55.5,57.1,57.5],[1,1,db(-3),1,1,db(-10)])[:,None]; return (a*(1-w)+m*w)*g
cut(46,57.52,194,0,.006,.02,laptop)
cut(58,63.62,130,3.,.4,.10)
cut(64,66,216,0,.006,.012); cut(66,74.05,210,0,.006,.05,lambda x,t:lowpass([(66,20000),(73,20000),(73.3,5200),(73.55,1700),(74,420)])(x,t)*np.interp(t,[66,73,73.9,74.05],[1,1,db(-8),0])[:,None])
cut(74,78.15,234,3.,.6,.3,lowpass([(74,520),(76,700),(78.2,1300)])); cut(77.85,82,157.85,3.,.3,.012,lowpass([(77.8,1100),(80,3600),(81.6,15000),(82,20000)]))
cut(82,90,218,0,.006,.015); cut(90,96,226,.5,.004,.02,lambda x,t:lowpass([(90,20000),(94.45,20000),(94.62,700),(95.9,200)])(x,t)*np.interp(t,[90,94.45,94.6,95.9],[1,1,db(-5),0])[:,None])
def auto(k): return np.interp(np.arange(N+PAD)/SR+T0,*zip(*k))
full=auto([(-8,5),(-2.6,5),(-2.4,8),(-.5,8),(0,5),(9.8,5),(10,10),(41,10),(42,5),(45.9,5),(46,10),(55,10),(55.5,6),(63.9,6),(64,10),(73.9,10),(74.1,5),(81.9,6),(82,10),(90,10),(94.5,4),(96,2)])
ride=auto([(-8,-4.5),(-6,-3.8),(-2.6,-2.6),(-2.45,1.5),(-.5,1.5),(0,-5.5),(3.5,-5.5),(5.6,-4.2),(9.7,-3),(9.98,-3),(10.02,1.2),(26,.6),(27.9,.2),(28.05,-4.5),(29.85,-4.5),(30,1.),(41,.6),(42,-3.5),(42.1,-3),(45.8,0),(45.99,0),(46.01,1.4),(54.8,1.),(55.5,.5),(57.5,.5),(58,-4),(58.6,-6.5),(63.6,-6),(64,1.2),(66,1.3),(73,1.1),(74,-2),(74.2,-4),(78,-3),(81.95,1),(82.01,1.2),(86,1.),(90,1.4),(94.5,0)]); M*=db(ride-full*duck)[:,None]; dip=peq(M,2400,-4.5,.6); M=M*(1-duck[:,None])+dip*duck[:,None]

# ---------- together ----------
room=oaconvolve(B['room'],ir(.42,.006,1.1,seed=3),axes=0)[:N+PAD]; hall=oaconvolve(flt(B['hall'],'high',90),ir(2.3,.022,.9,seed=4),axes=0)[:N+PAD]
fx=B['fx']+room*1.0+hall*1.1; fx*=db(-5*duck)[:,None]; eng=B['eng']*db(-3.5*duck*(np.arange(N+PAD)/SR+T0<27.9))[:,None]
parts=dict(music=M*db(-1.2),fx=np.tanh(fx*.62)/.62*db(-3.6),eng=eng*db(np.interp(np.arange(N+PAD)/SR+T0,[26,27.75,27.95,31],[1.5,1.5,-1.8,-1.8]))[:,None],bed=B['bed'],vo=dry*db(4.0)+plate*db(-14.)); mix=sum(parts.values())
hiss=flt(R.standard_normal((N+PAD,2)),'low',3000)*db(-74); mix=(mix+hiss)[:N]; mix=flt(mix,'high',24)
mix=squash(mix,-13,1.6,.012,.18,0,8)
def limit(x,ceil):
    up=np.abs(resample_poly(x,4,1,axis=0)).max(1); n=len(x); pk=up[:n*4].reshape(n,4).max(1); g=np.minimum(1,ceil/np.maximum(pk,1e-9)); L=int(.004*SR); g=minimum_filter1d(g,2*L+1); w=np.hanning(2*L+1); w/=w.sum(); g=np.convolve(np.pad(g,L,mode='edge'),w,'valid'); r=np.exp(-1/(.09*SR)); 
    # let go slowly
    gd=20*np.log10(g)[::48]; o=np.empty(len(gd)); s=0.
    rr=np.exp(-1/90.)
    for i,v in enumerate(gd): s=v if v<s else rr*s+(1-rr)*v; o[i]=s
    f=np.minimum(g,db(np.interp(np.arange(n),np.arange(len(gd))*48,o))); limit.gr=20*np.log10(f); return x*f[:,None]
M2=pyln.Meter(SR); 
raw=mix; gain=-14-M2.integrated_loudness(mix)
for _ in range(5):
    mix=limit(raw*db(gain),db(-1.4)); gain+=-14-M2.integrated_loudness(mix)
g=limit.gr; o=[(round(i*.5-8,1),round(float(g[int(i*.5*SR):int((i*.5+.5)*SR)].min()),1)) for i in range(int(DUR*2))]; print('gain',round(gain,1),'dB; limiter works hardest at',sorted(o,key=lambda q:q[1])[:12]); print('time with more than 3 dB taken off:',round(float((g<-3).mean()*DUR),2),'s')
k=int(.03*SR); mix[-k:]*=np.linspace(1,0,k)[:,None]; mix[:240]*=np.linspace(0,1,240)[:,None]
sf.write(f'{ROOT}snd/{sys.argv[1]}.wav',mix,SR,subtype='PCM_24'); 
for k,x in parts.items(): sf.write(f'{ROOT}snd/part-{k}.wav',(x[:N]*.5).astype(np.float32),SR,subtype='FLOAT')
print('loudness',round(M2.integrated_loudness(mix),2),'LUFS, peak',round(20*np.log10(np.abs(resample_poly(mix,4,1,axis=0)).max()),2),'dBTP, length',len(mix)/SR)
