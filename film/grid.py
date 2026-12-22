# contact sheet of finished frames: grid.py wide|tall|cut/wide|cut/tall first last step out.jpg [cols] [tile width]
import cv2,sys,os,numpy as np
v,a,b,s,o=sys.argv[1],*map(int,sys.argv[2:5]),sys.argv[5]; c=int(sys.argv[6]) if len(sys.argv)>6 else 5; w=int(sys.argv[7]) if len(sys.argv)>7 else 384
R=os.path.dirname(os.path.abspath(__file__))+'/'; T=[]
for i in range(a,b+1,s):
    f=f'{R}{v}/{i:05d}.jpg' if '/' in v else f'{R}out/{v}/{i:05d}.jpg'
    if not os.path.exists(f): continue
    im=cv2.imread(f); im=cv2.resize(im,(w,round(w*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA); cv2.putText(im,f'{i} {(i-240)/30:.2f}',(6,16),0,.42,(0,0,0),3,cv2.LINE_AA); cv2.putText(im,f'{i} {(i-240)/30:.2f}',(6,16),0,.42,(255,255,255),1,cv2.LINE_AA); T.append(im)
while len(T)%c: T.append(np.zeros_like(T[0]))
cv2.imwrite(R+'look/'+o,np.vstack([np.hstack(T[i:i+c]) for i in range(0,len(T),c)]),[1,86]); print(len(T),'pictures')
