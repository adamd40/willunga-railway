import numpy as np,cv2,csv
B='/mnt/user-data/uploads/dev/willunga-railway/'
r=np.array([(float(q['easting_mga54']),float(q['northing_mga54'])) for q in csv.DictReader(open(B+'data/route_v1.csv'))])
DEM={'moana':(270400,6101500,272400,6104900),'pedler_wide':(271200,6100000,273700,6101500)}
HH={k:np.load(B+f'blender/build/{k}_dem_full.npy') for k in DEM}
def rel(k,e0,e1,n0,n1,S,fn,pts=(r,),g=100,z=.9):
    E0,N0,E1,N1=DEM[k];h=cv2.resize(HH[k][N1-n1:N1-n0,e0-E0:e1-E0],None,fx=S,fy=S,interpolation=cv2.INTER_AREA if S<1 else cv2.INTER_CUBIC);gy,gx=np.gradient(h);hs=np.clip(.55-(gx+gy)*S*z,0,1)*255
    v=cv2.applyColorMap(np.clip((h-h.min())/(np.percentile(h,98)-h.min())*255,0,255).astype(np.uint8),cv2.COLORMAP_TURBO);v=(v*.35+hs[...,None]*.65).astype(np.uint8)
    for q,c in zip(pts,((0,0,255),(0,255,0))): cv2.polylines(v,[np.int32(np.c_[(q[:,0]-e0)*S,(n1-q[:,1])*S])],0,c,1)
    for e in range(e0,e1,g): cv2.putText(v,str(e)[2:],(int((e-e0)*S),12),0,.42,(255,255,255),1);cv2.line(v,(int((e-e0)*S),14),(int((e-e0)*S),22),(255,255,255),1)
    for n in range(n0,n1,g): cv2.putText(v,str(n)[3:],(9,int((n1-n)*S)+4),0,.42,(255,255,255),1);cv2.line(v,(0,int((n1-n)*S)),(8,int((n1-n)*S)),(255,255,255),1)
    cv2.imwrite(fn,v)
if __name__=='__main__':
    rel('moana',270400,272400,6101500,6104900,.55,'r0.jpg',g=200); rel('pedler_wide',271200,273700,6100000,6101500,.72,'r1.jpg',g=200)
