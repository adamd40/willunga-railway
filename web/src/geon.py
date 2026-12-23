import numpy as np,cv2
from nv import *
D=1949/1921
C=[((1013,458),(272438,6105494)),((838,792),(272105,6104790)),((803,815),(272053,6104750)),((1025,832),(272511,6104736)),((1013,545),(272450,6105314)),((645,190),(271621,6105993)),((735,665),(271871,6104993)),((1090,985),(272671,6104471))]
def fit(C):
    a=np.float64([c[0] for c in C])*D;m=np.float64([c[1] for c in C]);o=m.mean(0);M,_=cv2.findHomography(a,m-o,0);M=np.array([[1,0,o[0]],[0,1,o[1]],[0,0,1.]])@M;return M,(cv2.perspectiveTransform(a[None],M)[0]-m).round(1)
def affine(C):
    a=np.float64([c[0] for c in C])*D;m=np.float64([c[1] for c in C]);o=m.mean(0);A=np.linalg.lstsq(np.c_[a,np.ones(len(a))],m-o,rcond=None)[0].T;M=np.array([[1,0,o[0]],[0,1,o[1]],[0,0,1.]])@np.vstack([A,[0,0,1]]);return M,(cv2.perspectiveTransform(a[None],M)[0]-m).round(1)
im=cv2.imread(B+'reference/aerial-1949/quicklooks/1949_s16_f6_Noarlunga.jpg',0)
def crop(M,e0,e1,n0,n1,S,fn,pts=(),g=100,cl=2.):
    o=cv2.warpPerspective(im,np.array([[S,0,-e0*S],[0,-S,n1*S],[0,0,1.]])@M,(int((e1-e0)*S),int((n1-n0)*S)),flags=cv2.INTER_CUBIC);o=cv2.cvtColor(cv2.createCLAHE(cl,(4,4)).apply(o),cv2.COLOR_GRAY2BGR)
    for q,c in zip(pts,((0,0,255),(0,255,0))): cv2.polylines(o,[np.int32(np.c_[(q[:,0]-e0)*S,(n1-q[:,1])*S])],0,c,1)
    for e in range(e0,e1,g): cv2.putText(o,str(e)[2:],(int((e-e0)*S)+2,14),0,.45,(0,255,255),1);cv2.line(o,(int((e-e0)*S),0),(int((e-e0)*S),8),(0,255,255),1)
    for n in range(n0,n1,g): cv2.putText(o,str(n)[3:],(10,int((n1-n)*S)+4),0,.45,(0,255,255),1);cv2.line(o,(0,int((n1-n)*S)),(8,int((n1-n)*S)),(0,255,255),1)
    cv2.imwrite(fn,o)
if __name__=='__main__':
    M,rs=affine(C);print(rs.tolist()); M2,r2=fit(C);print(r2.tolist())
    crop(M,271300,274100,6104200,6106400,.7,'e0.jpg',(r,),200)
    crop(M,271300,272500,6104200,6105000,1.6,'e1.jpg',(r,))
