from reg import *
from r3 import C3
MASK=np.zeros(IM['9173'].shape,np.uint8);MASK[60:1440,150:1450]=255;MASK[690:870,480:1120]=0
def tie(a,b):
    s=cv2.SIFT_create(12000,contrastThreshold=.01);ka,da=s.detectAndCompute(IM[a],MASK);kb,db=s.detectAndCompute(IM[b],MASK)
    m=[p for p,q in cv2.BFMatcher().knnMatch(da,db,k=2) if p.distance<.75*q.distance];A=np.float64([ka[p.queryIdx].pt for p in m]);Bq=np.float64([kb[p.trainIdx].pt for p in m]);k=np.hypot(*(A-Bq).T)>30
    A,Bq=A[k],Bq[k];H_,i=cv2.findHomography(A,Bq,cv2.RANSAC,3.);i=i.ravel()>0;print(a,b,len(A),i.sum());return A[i],Bq[i]
C={'9173':[((1267.7,1194.9),(271488,6102919)),((1228,630),(271390,6104071))],
 '9172':[((1315.3,1182.7),(271599,6101766))],'9273':C3}
T=[(a,b)+tie(a,b) for a,b in (('9173','9172'),('9172','9273'),('9272','9273'),('9272','9172'))]
ks=['9173','9172','9273','9272'];C['9272']=[];NK=len(ks)*6
def solve(rail=()):
    n=9;rows=[];rhs=[];O=np.array([271700.,6102000.]);J=lambda x,y:np.array([1,(x-800)/800,(y-750)/750,((x-800)/800)**2,(x-800)*(y-750)/6e5,((y-750)/750)**2])
    A=[];b=[]
    def add(pairs,v,w):
        r_=np.zeros(18*2)
        for k,q,sg in pairs: r_[q*18+ks.index(k)*6:][:6]+=sg
    R=[];Y=[]
    for k in ks:
        for (x,y),(e,m) in C[k]:
            for d,v in ((0,e-O[0]),(1,m-O[1])): z=np.zeros(NK*2);z[d*NK+ks.index(k)*6:][:6]=J(x,y);R.append(z);Y.append(v)
    for a,b_,P,Q in T:
        s=np.linspace(0,len(P)-1,min(len(P),80)).astype(int)
        for i in s:
            for d in (0,1): z=np.zeros(NK*2);z[d*NK+ks.index(a)*6:][:6]=J(*P[i]);z[d*NK+ks.index(b_)*6:][:6]=-J(*Q[i]);R.append(z*.5);Y.append(0)
    for q in range(NK*2):
        if q%6>2: z=np.zeros(NK*2);z[q]=.25;R.append(z);Y.append(0)   # keep curvature small
    X=np.linalg.lstsq(np.array(R),np.array(Y),rcond=None)[0];f={}
    for k in ks:
        i=ks.index(k)*6;f[k]=lambda p,i=i:np.array([[X[d*NK+i:][:6]@J(*q) for d in (0,1)] for q in np.atleast_2d(p)])+O
    return f
f=solve()
for k in ks[:3]: print(k,(f[k](np.array([c[0] for c in C[k]]))-np.array([c[1] for c in C[k]])).round(1).tolist())
def ortho(k,e0,n1,w,h,S):
    # inverse by iteration from affine
    g=np.array([[x,y] for x in range(100,1500,100) for y in range(50,1480,100)],float);m=f[k](g);c=m.mean(0);D=lambda e,n:np.stack([np.ones_like(e),e,n,e*e,e*n,n*n,e**3,n**3],-1)
    u=(m-c)/1000;L=np.linalg.lstsq(D(u[:,0],u[:,1]),g,rcond=None)[0]
    yy,xx=np.mgrid[0:int(h*S),0:int(w*S)];e=(e0+(xx+.5)/S-c[0])/1000;n=(n1-(yy+.5)/S-c[1])/1000;q=(D(e,n)@L).astype(np.float32)
    o=cv2.remap(IM[k],q[...,0],q[...,1],cv2.INTER_CUBIC,borderValue=0);v=(q[...,0]>165)&(q[...,0]<1470)&(q[...,1]>60)&(q[...,1]<1455);return o,v
if __name__=='__main__':
    t=np.array([(1120,634),(1077,1205.8)]);print('rail at Seaford Rd, crossroad 1',f['9173'](t).round(0).tolist(),'crossroad 2',f['9172']([(1190,1187.6)]).round(0).tolist())
    for k,q in (('9173',(1270,1098)),('9173',(702.7,1227)),('9172',(1275,608))): print(k,q,f[k]([q]).round(0))
    import pickle
