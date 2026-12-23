import geon
from geon import *
from z import M,M5,im5
S=2
def mosaic():
    im6=cv2.imread(B+'reference/aerial-1949/quicklooks/1949_s16_f6_Noarlunga.jpg',0)
    def w(i,M,de,dn): return cv2.warpPerspective(i,np.array([[S,0,(-E0+de)*S],[0,-S,(N1-dn)*S],[0,0,1.]])@M,(nx*S,ny*S),flags=cv2.INTER_CUBIC).astype(np.float32)
    a=w(im6,M,2.6,-3.3);b=w(im5,M5,-1.7,2.1); f4=cv2.imread(B+'reference/aerial-1949/quicklooks/1949_s4_f43_Korro.jpg',0)
    yy,xx=np.mgrid[0:ny*S,0:nx*S].astype(np.float32);e=E0+xx/S-270000;n=N1-yy/S-6100000
    k=np.clip((4650-n)/20,0,1)*np.clip((2680-e)/20,0,1); m=(n<4640)&(n>4300)&(e>1400)&(e<1750); b=(b-b[m].mean())*a[m].std()/b[m].std()+a[m].mean()
    o=a*(1-k)+b*k
    return np.clip(o,0,255).astype(np.uint8)
def trk():
    q=r[(r[:,1]<6106480)&(r[:,1]>6104745)&(r[:,0]>272000)]; q=q[q[:,0]>272060]
    e=np.arange(272050.,271335.,-10);return np.vstack([q,np.c_[e,6104754-.7905*(272058.5-e)]])
if __name__=='__main__':
    A=mosaic();cv2.imwrite('mosn.png',A)
    import sys;sys.path.insert(0,'../h')
    t=trk();L=np.r_[0,np.cumsum(np.hypot(*np.diff(t,axis=0).T))];s=np.arange(0,L[-1],.5);p=np.c_[np.interp(s,L,t[:,0]),np.interp(s,L,t[:,1])]
    from scipy.ndimage import gaussian_filter1d as g
    q=g(p,20,axis=0,mode='nearest');d=np.gradient(q,axis=0);d/=np.hypot(*d.T)[:,None];w=np.c_[d[:,1],-d[:,0]];w*=np.sign(w[:,1:2]+1e-9)*1. ; w=np.where((w@np.array([-1,1.]))[:,None]<0,-w,w)
    o=np.arange(-60,60,.25);X=(p[:,0,None]+w[:,0,None]*o-E0)*2;Y=(N1-p[:,1,None]-w[:,1,None]*o)*2
    st=cv2.remap(A,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR);st=cv2.createCLAHE(2.5,(8,4)).apply(st);k=1250*2;cols=[]
    for i in range(int(np.ceil(len(st)/k))):
        c=st[i*k:(i+1)*k];c=np.vstack([c,np.zeros((k-len(c),c.shape[1]),np.uint8)]);c=cv2.cvtColor(cv2.resize(c,(700,1850),interpolation=cv2.INTER_AREA),cv2.COLOR_GRAY2BGR);f=700/120
        for u in (-20,-10,0,10,20): cv2.line(c,(int((u+60)*f),0),(int((u+60)*f),1850),(0,255,255) if u==0 else (180,140,0),1);cv2.putText(c,str(u),(int((u+60)*f),12),0,.4,(0,255,255),1)
        for j in range(0,k,100):
            if i*k+j<len(p): cv2.putText(c,'%d/%d'%tuple((p[i*k+j]-[270000,6100000]).astype(int)),(2,int(j*1850/k)+4),0,.38,(0,255,0),1)
        cols.append(c)
    cv2.imwrite('stn.jpg',np.hstack(cols))
