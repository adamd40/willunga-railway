import numpy as np,cv2,math
B='/mnt/user-data/uploads/dev/willunga-railway/blender/build/'
E0,N0,E1,N1=274000,6109050,275700,6111600; nx,ny=E1-E0,N1-N0
H=np.load(B+'morphett_dem_full.npy'); print(H.shape)
gy,gx=np.gradient(H); hs=np.clip(.55+(gx+gy)*-1.0,0,1)
P={'BM':(274234,6111314),'WM':(274334,6110140),'DM':(274443,6108980),'BS':(275429,6111420),'WS':(275520,6110229),'DS':(275609,6109066),'BP':(276563,6111509),'WP':(276671,6110340)}
A={'f24':{'BM':(377,552),'WM':(379,1127),'DM':(378,1709),'BS':(949,550),'WS':(950,1130),'DS':(951,1706),'BP':(1532,549),'WP':(1533,1134)},
   'f25':{'BM':(1069,508),'WM':(1097,1094),'DM':(1131,1670),'BS':(1649,481),'WS':(1677,1056),'DS':(1712,1645)}}
S=1949/1921
def warp(M,im): # M: aerial px -> map m ; output 1 m/px over the section
    T=np.array([[1,0,-E0],[0,-1,N1],[0,0,1.]])@M; return cv2.warpPerspective(im,T,(nx,ny),flags=cv2.INTER_CUBIC)
Ms={}
for f in A:
    im=cv2.imread(B+f'mvref/1949_s16_{f}_Morphett-Vale.jpg',0); k=list(A[f]); a=np.float64([A[f][q] for q in k])*S; m=np.float64([P[q] for q in k]); off=m.mean(0)
    M,_=cv2.findHomography(a,m-off); M=np.array([[1,0,off[0]],[0,1,off[1]],[0,0,1.]])@M
    r=cv2.perspectiveTransform(a[None],M)[0]-m; print(f,np.round(r,1).tolist()); Ms[f]=M; cv2.imwrite(f'g_{f}.png',warp(M,im))
np.save('geoM.npy',Ms,allow_pickle=True)
a=cv2.imread('g_f24.png',0); o=np.dstack([a,a,a]).astype(np.uint8)
v=np.dstack([a,(hs*255).astype(np.uint8),a])
cv2.line(v,(int(274846.7-E0),int(N1-6111296.7)),(int(274985-E0),int(N1-6109661)),(0,0,255),1)
cv2.imwrite('ov.jpg',cv2.resize(v[200:2550,150:1650],None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA))
