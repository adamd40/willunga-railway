import numpy as np,cv2,csv
B='/mnt/user-data/uploads/dev/willunga-railway/'
E0,N0,E1,N1=273550,6106400,275350,6109050; nx,ny=E1-E0,N1-N0
C=[((361,506.5),(274444,6108986)),((366.5,801.5),(274560,6107844)),((656,496.5),(275609,6109066)),((665,796),(275710,6107930)),((60,510),(273280,6108906)),((65,809),(273396,6107734))]
a=np.float64([c[0] for c in C]);m=np.float64([c[1] for c in C]);off=m.mean(0)
def fit():
    M,_=cv2.findHomography(a,m-off,0);M=np.array([[1,0,off[0]],[0,1,off[1]],[0,0,1.]])@M;return M,cv2.perspectiveTransform(a[None],M)[0]-m
Mh,rs=fit()
r=np.array([(float(q['easting_mga54']),float(q['northing_mga54'])) for q in csv.DictReader(open(B+'data/route_v1.csv'))])
def warp(S,e0=E0,n1=N1,w=nx,h=ny):
    im=cv2.imread(B+'reference/aerial-1949/quicklooks/1949_s4_f51_Hackham.jpg',0)
    return cv2.warpPerspective(im,np.array([[S,0,-e0*S],[0,-S,n1*S],[0,0,1.]])@Mh,(int(w*S),int(h*S)),flags=cv2.INTER_CUBIC)
if __name__=='__main__':
    print(rs.round(1))
    def crop(e0,e1,n0,n1,S,fn,g=50,route=True):
        o=cv2.createCLAHE(2.5,(4,4)).apply(warp(S,e0,n1,e1-e0,n1-n0));o=cv2.cvtColor(o,cv2.COLOR_GRAY2BGR)
        if route: cv2.polylines(o,[np.int32(np.c_[(r[:,0]-e0)*S,(n1-r[:,1])*S])],0,(0,0,255),1)
        for e in range(e0,e1,g): cv2.line(o,(int((e-e0)*S),0),(int((e-e0)*S),6),(0,255,255),1);cv2.putText(o,str(e)[2:],(int((e-e0)*S)+2,14),0,.4,(0,255,255),1)
        for n in range(n0,n1,g): cv2.line(o,(0,int((n1-n)*S)),(6,int((n1-n)*S)),(0,255,255),1);cv2.putText(o,str(n)[3:],(8,int((n1-n)*S)+4),0,.4,(0,255,255),1)
        cv2.imwrite(fn,o)
    crop(274300,275300,6108000,6109050,1.7,'c1.jpg',100); crop(274050,274850,6107450,6108150,2.4,'c2.jpg')
    crop(273550,274850,6106650,6107550,1.5,'c3.jpg',100)
