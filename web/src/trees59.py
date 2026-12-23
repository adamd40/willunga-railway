# Hackham village trees from the 1959 frame 325/9280 (replaces the sparse 1949 detection between the cutting and the platform). Run in o/ after h/preph.py.
import os,sys; exec(open('h59.py').read().split("d=np.r_")[0])
from scipy.spatial import cKDTree
e0,e1,n0,n1=274300,274830,6107560,6108140;S=2
def rec(dx,dy): return cv2.warpPerspective(im,np.array([[S,0,-e0*S],[0,-S,n1*S],[0,0,1.]])@np.array([[1,0,dx],[0,1,dy],[0,0,1.]])@M,((e1-e0)*S,(n1-n0)*S),flags=cv2.INTER_CUBIC)
a=rec(-20,-2);g=cv2.GaussianBlur(a,(0,0),1.6);K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23))
cl=cv2.morphologyEx(g,cv2.MORPH_CLOSE,K).astype(float);bt=(cl-g)/np.maximum(cl,60);bs=cv2.GaussianBlur(bt,(0,0),1.5)
pk=(bs==cv2.dilate(bs,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))))&(bs>.2)
y,x=np.nonzero(pk);E=e0+x/S;N=n1-y/S;r=np.clip(cv2.distanceTransform((bt>.16).astype(np.uint8),cv2.DIST_L2,5)[y,x]/S,1.2,3.6)
F=cv2.imread('../site/h/fields.png');ny,nx=F.shape[:2]
print(F.shape,len(E))
tr=cKDTree(t);dt,ti=tr.query(np.c_[E,N]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(t,axis=0).T))]
b=np.array([[u[1]+J['E0'],u[2]+J['N0'],max(u[3],u[4])/2] for u in J['bld']]);bd,bi=cKDTree(b[:,:2]).query(np.c_[E,N])
nn=cKDTree(np.c_[E,N]);nd4=nn.query(np.c_[E,N],k=5)[0][:,1:]
crn=[7.,5.,3.9,2.5,1.5,3.6,2.56];rng=np.random.default_rng(59);out=[];why=np.zeros(8,int)
seg=cv2.imread('../h/chk.jpg')
for i in range(len(E)):
    e,n=E[i]-270000,N[i]-6100000;q=r[i]
    if n>8120 or n<7575 or e>4815 or e<4315: continue
    X,Y=E[i]-J['E0'],N[i]-J['N0'];c=int(round(F[int(ny-Y),int(X),2]/30));c2=int(round(F[int(ny-Y),int(X),0]/30))
    if dt[i]<(8 if d[ti[i]]<1190 else 9): why[0]+=1;continue
    if c in (3,4) or c2 in (3,4): why[1]+=1;continue
    if bd[i]<b[bi[i],2]+.5: why[2]+=1;continue
    if 1430<d[ti[i]]<1515 and dt[i]<12: why[3]+=1;continue
    if (e<4503 and 7945<n<8056 and dt[i]>20) or (4424<e<4446 and 7655<n<7768) or (4425<e<4450 and 7780<n<7800) or (4325<e<4375 and 7700<n<7768) or (4530<e<4562 and 7580<n<7668): why[4]+=1;continue
    q4=nd4[i];auto=q4[3]<9.5 and q4[0]>4.2 and q4[3]-q4[0]<2.6
    if auto and dt[i]>290: why[5]+=1;continue
    grid=auto or (4320<e<4425 and 7818<n<7935) or (4478<e<4525 and 8055<n<8125) or (4590<e<4665 and 7855<n<7892) or (4470<e<4560 and 7675<n<7768) or (4470<e<4545 and 7782<n<7815)
    if 4378<e<4418 and 7822<n<7852: k=5
    elif grid: k=6;q=min(q,2.3)
    elif dt[i]<24: k=4
    elif 4405<e<4420 and 7735<n<7765: k=5
    else: k=int(rng.choice([1,2,3,6],p=[.16,.38,.08,.38])) if q>1.9 else int(rng.choice([4,6],p=[.45,.55]))
    sc=float(np.clip(q/crn[k],.55,1.3))*(.5 if dt[i]<24 else 1);out.append([k,round(float(X),1),round(float(Y),1),round(max(sc,.4),2),0])
keep=[u for u in J['trees'] if not(4315<u[1]+J['E0']-270000<4815 and 7575<u[2]+J['N0']-6100000<8120) or (4398<u[1]+J['E0']-270000<4425 and 7708<u[2]+J['N0']-6100000<7778)]
print('was',len(J['trees']),'kept',len(keep),'new',len(out),np.bincount([u[0] for u in out]),why)
o=cv2.cvtColor(a,cv2.COLOR_GRAY2BGR)
for u in out: cv2.circle(o,(int((u[1]+J['E0']-e0)*S),int((n1-u[2]-J['N0'])*S)),int(u[3]*crn[u[0]]*S),[(0,255,255),(0,200,0),(255,200,0),(255,0,255),(0,140,255),(255,80,80),(120,255,255)][u[0]],1)
cv2.polylines(o,[np.int32(np.c_[(t[:,0]-e0)*S,(n1-t[:,1])*S])],0,(0,0,255),1);cv2.imwrite('t59.jpg',cv2.resize(o,None,fx=1.6,fy=1.6))
if 'go' in sys.argv: J['trees']=keep+out;json.dump(J,open('../site/h/scene.json','w'),separators=(',',':'))
