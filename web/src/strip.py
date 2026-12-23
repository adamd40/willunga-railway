import numpy as np,cv2,json
from geoh import *
from v3 import M3,tr
S=2
def mosaic():
    a=warp(S).astype(np.float32)
    im=cv2.imread(B+'reference/aerial-1949/quicklooks/1949_s4_f43_Korro.jpg',0)
    b=cv2.warpPerspective(im,np.array([[S,0,-E0*S],[0,-S,N1*S],[0,0,1.]])@M3,(nx*S,ny*S),flags=cv2.INTER_CUBIC)
    yy,xx=np.mgrid[0:ny*S,0:nx*S].astype(np.float32); n=N1-yy/S; sh=np.interp(-n,[-7400,-7000],[10,20]).astype(np.float32) if 0 else np.interp(n-6100000,[7000,7400],[20,10]).astype(np.float32)
    b=cv2.remap(b,xx-sh*S,yy,cv2.INTER_LINEAR).astype(np.float32)
    w=np.clip((n-6100000-7175)/20,0,1)
    m=(n-6100000>7180)&(n-6100000<7400); b=(b-b[m].mean())*a[m].std()/b[m].std()+a[m].mean()
    return np.clip(a*w+b*(1-w),0,255).astype(np.uint8)
def strip(im,trk,e0,n1,off=60):
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(trk,axis=0).T))];s=np.arange(0,L[-1],.5);p=np.c_[np.interp(s,L,trk[:,0]),np.interp(s,L,trk[:,1])]
    from scipy.ndimage import gaussian_filter1d as g
    q=g(p,20,axis=0,mode='nearest');d=np.gradient(q,axis=0);d/=np.hypot(*d.T)[:,None];w=np.c_[d[:,1],-d[:,0]]; w*=np.sign(-w[:,:1])
    o=np.arange(-off,off,.25)  # east negative
    X=(p[:,0,None]+w[:,0,None]*o-e0)*2;Y=(n1-p[:,1,None]-w[:,1,None]*o)*2
    return cv2.remap(im,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR),p
if __name__=='__main__':
    A=mosaic();cv2.imwrite('mosh.png',A)
    D=json.load(open('../site/m/scene.json'));tm=np.array(D['track'])[:,:2]+[274000,6109050]
    for nm,im,t,e0,n1 in (('m',cv2.imread('../mos.png',0),tm,274000,6111600),('h',A,tr(),E0,N1)):
        s,p=strip(im,t,e0,n1);s=cv2.createCLAHE(2.5,(8,4)).apply(s);k=1300*2;n=int(np.ceil(len(s)/k));cols=[]
        for i in range(n):
            c=s[i*k:(i+1)*k];c=np.vstack([c,np.zeros((k-len(c),c.shape[1]),np.uint8)]);c=cv2.cvtColor(cv2.resize(c,(720,1900),interpolation=cv2.INTER_AREA),cv2.COLOR_GRAY2BGR)
            for u in range(-60,60,10): cv2.line(c,(int((u+60)*6),0),(int((u+60)*6),1900),(0,255,255) if u==0 else (120,120,0),1) if u in(0,) else None; cv2.putText(c,str(u),(int((u+60)*6),12),0,.4,(0,255,255),1)
            for u in (-20,-10,10,20): cv2.line(c,(int((u+60)*6),0),(int((u+60)*6),1900),(180,140,0),1)
            for j in range(0,k,100):
                if i*k+j<len(p): cv2.putText(c,str(int(p[i*k+j,1]))[3:],(2,int(j*1900/k)+4),0,.4,(0,255,0),1)
            cols.append(c)
        cv2.imwrite(f'st_{nm}.jpg',np.hstack(cols))
