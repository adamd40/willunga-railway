from ov import *
Q=B+'reference/aerial-1959/quicklooks/00325_%s.jpg'
def aff(C):
    a=np.float64([c[0] for c in C]);m=np.float64([c[1] for c in C]);o=m.mean(0);A=np.linalg.lstsq(np.c_[a,np.ones(len(a))],m-o,rcond=None)[0].T
    M=np.array([[1,0,o[0]],[0,1,o[1]],[0,0,1.]])@np.vstack([A,[0,0,1]]);return M,(cv2.perspectiveTransform(a[None],M)[0]-m).round(1)
def crop(im,M,e0,e1,n0,n1,S,fn,pts=(),g=20,cl=2.):
    o=cv2.warpPerspective(im,np.array([[S,0,-e0*S],[0,-S,n1*S],[0,0,1.]])@M,(int((e1-e0)*S),int((n1-n0)*S)),flags=cv2.INTER_CUBIC);o=cv2.cvtColor(cv2.createCLAHE(cl,(4,4)).apply(o),cv2.COLOR_GRAY2BGR)
    for q in pts: cv2.polylines(o,[np.int32(np.c_[(q[:,0]-e0)*S,(n1-q[:,1])*S])],0,(0,0,255),1)
    for e in range(e0,e1,g): cv2.putText(o,str(e)[2:],(int((e-e0)*S)+2,14),0,.42,(0,255,255),1);cv2.line(o,(int((e-e0)*S),0),(int((e-e0)*S),8),(0,255,255),1)
    for n in range(n0,n1,g): cv2.putText(o,str(n)[3:],(10,int((n1-n)*S)+4),0,.42,(0,255,255),1)
    cv2.imwrite(fn,o)
if __name__=='__main__':
    im=cv2.imread(Q%'09270',0)
    C=[((918,487),(272438,6105494)),((300,1172),(271176,6104057)),((413,1163),(271390,6104071)),((760,822),(272079,6104770))]
    M,e=aff(C);print(e.tolist())
    import json;J=json.load(open('../site/n/scene.json'));t=np.array(J['track'])[:,:2]+[J['E0'],J['N0']];b=J['bld']
    crop(im,M,271740,272140,6104480,6104800,5,'ns.jpg',(t,))
    crop(cv2.imread('../n/mosn.png',0),np.array([[.5,0,271300],[0,-.5,6106400],[0,0,1.]]),271740,272140,6104480,6104800,5,'ns49.jpg',(t,))
    p=J['station']['p'];d=np.r_[0,np.cumsum(np.hypot(*np.diff(t,axis=0).T))]
    for s in p+[p[0]+49]+J['bridge']: print(s,[np.interp(s,d,t[:,i]) for i in (0,1)])
