# finds single broken frames: a block of the picture that jumps away and straight back again. flick.py wide|tall|<folder> [first last]
import sys, glob, os, numpy as np, cv2
v=sys.argv[1]; F=sorted(glob.glob(f'{v}/*.jpg' if os.path.isdir(v) else f'out/{v}/*.jpg')); ids=[int(os.path.basename(f)[:-4]) for f in F]; a=int(sys.argv[2]) if len(sys.argv)>2 else 0; b=int(sys.argv[3]) if len(sys.argv)>3 else 9999
P={}; bad=[]
for i,f in zip(ids,F):
    if a<=i<=b:
        m=cv2.imread(f,cv2.IMREAD_REDUCED_COLOR_8)
        if m is None: bad.append(i); continue
        h,w=m.shape[:2]; P[i]=cv2.resize(m,(8,5) if w>h else (5,8),interpolation=cv2.INTER_AREA).astype(np.float32)
out=[]; dup=[]; blk=[]
for i in sorted(P):
    if P[i].mean()<1.2: blk.append(i)
    if i-1 in P and i+1 in P:
        x,y,z=P[i-1],P[i],P[i+1]; j=np.minimum(np.abs(y-x),np.abs(y-z)).mean(2)-1.0*np.abs(x-z).mean(2); out.append((float(np.sort(j.ravel())[-1:].mean()),i))
    if i-1 in P and np.abs(P[i]-P[i-1]).max()<.02 and P[i].mean()>2: dup.append(i)
def runs(L):
    r=[]; 
    for x in L:
        if r and x==r[-1][1]+1: r[-1][1]=x
        else: r.append([x,x])
    return ' '.join(f'{p}-{q}' if p!=q else str(p) for p,q in r)
print('frames',len(P),'unreadable',bad); print('black:',runs(blk)); print('exact repeats:',runs(dup)); out.sort(reverse=True); print('jump out and back:',[(i,round(s,1)) for s,i in out[:24]])
