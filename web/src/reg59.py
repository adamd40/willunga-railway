from ov import *
Q=B+'reference/aerial-1959/quicklooks/00325_0%s.jpg'
IM={k:cv2.imread(Q%k,0) for k in ('9173','9172','9273','9272')}
def aff(C):
    a=np.float64([c[0] for c in C]);m=np.float64([c[1] for c in C]);o=m.mean(0);A=np.linalg.lstsq(np.c_[a,np.ones(len(a))],m-o,rcond=None)[0].T
    M=np.array([[1,0,o[0]],[0,1,o[1]],[0,0,1.]])@np.vstack([A,[0,0,1]]);return M,(cv2.perspectiveTransform(a[None],M)[0]-m).round(1)
def sim(C):
    a=np.float64([c[0] for c in C]);m=np.float64([c[1] for c in C]);z=(a[:,0]-1j*a[:,1]);w=m[:,0]+1j*m[:,1];o=w.mean();X=np.linalg.lstsq(np.c_[z,np.ones(len(z))],w-o,rcond=None)[0];s=X[0];t=X[1]+o
    M=np.array([[s.real,s.imag,t.real],[s.imag,-s.real,t.imag],[0,0,1.]]);return M,(cv2.perspectiveTransform(a[None],M)[0]-m).round(1),abs(s)
def crop(k,M,e0,e1,n0,n1,S,fn=None,pts=(),g=100,cl=2.):
    o=cv2.warpPerspective(IM[k],np.array([[S,0,-e0*S],[0,-S,n1*S],[0,0,1.]])@M,(int((e1-e0)*S),int((n1-n0)*S)),flags=cv2.INTER_CUBIC);o=cv2.cvtColor(cv2.createCLAHE(cl,(4,4)).apply(o),cv2.COLOR_GRAY2BGR)
    for q,c in zip(pts,((0,0,255),(0,255,0))): cv2.polylines(o,[np.int32(np.c_[(q[:,0]-e0)*S,(n1-q[:,1])*S])],0,c,1)
    for e in range(e0,e1,g): cv2.putText(o,str(e)[2:],(int((e-e0)*S)+2,14),0,.42,(0,255,255),1);cv2.line(o,(int((e-e0)*S),0),(int((e-e0)*S),8),(0,255,255),1)
    for n in range(n0,n1,g): cv2.putText(o,str(n)[3:],(10,int((n1-n)*S)+4),0,.42,(0,255,255),1);cv2.line(o,(0,int((n1-n)*S)),(8,int((n1-n)*S)),(0,255,255),1)
    if fn: cv2.imwrite(fn,o)
    return o
