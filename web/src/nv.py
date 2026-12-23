import numpy as np,cv2,csv
B='/mnt/user-data/uploads/dev/willunga-railway/'
E0,N0,E1,N1=271300,6104200,274100,6106400;nx,ny=E1-E0,N1-N0
H=np.load(B+'blender/build/noarlunga_dem_full.npy')
r=np.array([(float(q['easting_mga54']),float(q['northing_mga54'])) for q in csv.DictReader(open(B+'data/route_v1.csv'))])
def rel(e0,e1,n0,n1,S,fn,pts=(r,),g=50,k=.9):
    h=cv2.resize(H[N1-n1:N1-n0,e0-E0:e1-E0],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);gy,gx=np.gradient(h);hs=np.clip(.55-(gx+gy)*S*k,0,1)*255
    v=cv2.applyColorMap(np.clip((h-h.min())/(np.percentile(h,97)-h.min())*255,0,255).astype(np.uint8),cv2.COLORMAP_TURBO);v=(v*.35+hs[...,None]*.65).astype(np.uint8)
    for q,c in zip(pts,((0,0,255),(0,255,0))): cv2.polylines(v,[np.int32(np.c_[(q[:,0]-e0)*S,(n1-q[:,1])*S])],0,c,1)
    for e in range(e0,e1,g): cv2.putText(v,str(e)[2:],(int((e-e0)*S),12),0,.45,(255,255,255),1);cv2.line(v,(int((e-e0)*S),14),(int((e-e0)*S),22),(255,255,255),1)
    for n in range(n0,n1,g): cv2.putText(v,str(n)[3:],(9,int((n1-n)*S)+4),0,.45,(255,255,255),1);cv2.line(v,(0,int((n1-n)*S)),(8,int((n1-n)*S)),(255,255,255),1)
    cv2.imwrite(fn,v)
if __name__=='__main__':
    rel(271300,274100,6104200,6106400,.7,'r0.jpg',g=200); rel(271950,272250,6104650,6104880,5,'r1.jpg',g=20)
    from scipy.ndimage import map_coordinates as mc
    a=np.array([272053.4,6104749.9]);b=np.array([272105.1,6104790.3]);u=(b-a)/np.hypot(*(b-a));w=np.array([-u[1],u[0]])
    for o in (-3,0,3):
        s=np.arange(-30,100,2.);p=a+u*s[:,None]+w*o;print(o,[(int(x),round(float(z),1)) for x,z in zip(s,mc(H,[N1-p[:,1]-.5,p[:,0]-E0-.5],order=1))])
    P=B+'photos/noarlunga-bridge/'
    i=cv2.imread(P+'N4069.jpg');c=cv2.vconcat([i[1480:2000,700:2300],i[1480:2000,2250:3850]]);cv2.imwrite('m1.jpg',c)
    i=cv2.imread(P+'N4242.jpg');cv2.imwrite('m2.jpg',cv2.resize(i[2350:3349,0:2600],None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA))
    i=cv2.imread(P+'N4086.jpg');cv2.imwrite('m3.jpg',cv2.resize(i[780:1199,650:1799],None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC))
