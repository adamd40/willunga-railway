import numpy as np,cv2
from geoh import *
C3=[((787,158.8),(274560,6107844)),((494.7,201.8),(273396,6107734)),((835.3,453),(274640,6106676)),((687,472.4),(274110,6106630)),((861.8,640),(274710,6105960))]
a3=np.float64([c[0] for c in C3]);m3=np.float64([c[1] for c in C3]);o3=m3.mean(0)
A=np.linalg.lstsq(np.c_[a3,np.ones(5)],m3-o3,rcond=None)[0].T;M3=np.array([[1,0,o3[0]],[0,1,o3[1]],[0,0,1.]])@np.vstack([A,[0,0,1]])
print((cv2.perspectiveTransform(a3[None],M3)[0]-m3).round(1))
LN=lambda n:274290+.29*(n-6107400)
def tr():
    q=r[(r[:,1]<6109120)&(r[:,1]>6106330)]
    up=q[q[:,1]>6108050]; mid=np.array([[274576,6108037],[274542,6107998],[274509,6107960],[274466,6107910],[274446,6107886],[274423,6107850],[274402,6107810],[274389,6107760],[274379,6107715]],float)
    nn=np.arange(6107690,6106800,-10.); st=np.c_[LN(nn),nn]; dn=q[q[:,1]<6106770]
    return np.vstack([up,mid,st,dn])
if __name__=='__main__':
    im=cv2.imread(B+'reference/aerial-1949/quicklooks/1949_s4_f43_Korro.jpg',0)
    def crop(e0,e1,n0,n1,S,fn):
        o=cv2.warpPerspective(im,np.array([[S,0,-e0*S],[0,-S,n1*S],[0,0,1.]])@M3,(int((e1-e0)*S),int((n1-n0)*S)),flags=cv2.INTER_CUBIC);o=cv2.cvtColor(cv2.createCLAHE(2.5,(4,4)).apply(o),cv2.COLOR_GRAY2BGR)
        for q,c in ((r,(0,0,255)),(tr(),(0,255,0))): cv2.polylines(o,[np.int32(np.c_[(q[:,0]-e0)*S,(n1-q[:,1])*S])],0,c,1)
        for e in range(e0,e1,100): cv2.putText(o,str(e)[2:],(int((e-e0)*S)+2,14),0,.45,(0,255,255),1);cv2.line(o,(int((e-e0)*S),0),(int((e-e0)*S),8),(0,255,255),1)
        for n in range(n0,n1,100): cv2.putText(o,str(n)[3:],(8,int((n1-n)*S)+4),0,.45,(0,255,255),1);cv2.line(o,(0,int((n1-n)*S)),(8,int((n1-n)*S)),(0,255,255),1)
        cv2.imwrite(fn,o)
    crop(273550,274850,6106400,6107500,1.5,'e1.jpg')
