# extra pale stones on the slopes at Pedler Creek (1968 colour film, 4 min 17 s). Run once after prepo.py p.
import json,cv2,numpy as np
O='../site/p/';J=json.load(open(O+'scene.json'));t=np.array(J['track']);h=cv2.imread(O+'height.png');ny,nx=h.shape[:2];H=(h[:,:,2].astype(np.float32)*256+h[:,:,1])/200+J['base'];H=cv2.GaussianBlur(H,(0,0),2);gz=np.hypot(*np.gradient(H));rng=np.random.default_rng(68)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(t[:,:2],axis=0).T))];B=J['bridge'];n0=len(J['rocks'])
for a,b,o0,o1,m in ((B[0]-170,B[0]-6,-70,-9,700),(B[0]-170,B[0]-6,9,80,900),(B[1]+6,B[1]+190,-90,-10,900),(B[1]+6,B[1]+190,10,90,900)):
    for _ in range(m):
        s=rng.uniform(a,b);p=np.array([np.interp(s,d,t[:,i]) for i in (0,1)]);q=np.array([np.interp(s+3,d,t[:,i]) for i in (0,1)])-p;q/=np.hypot(*q);x,y=p+np.array([q[1],-q[0]])*rng.uniform(o0,o1)
        if 2<x<nx-2 and 2<y<ny-2 and gz[int(ny-y),int(x)]>.2 and H[int(ny-y),int(x)]>B[0]*0+J.get('water',-9)+1: J['rocks'].append([round(float(x),1),round(float(y),1),round(float(rng.lognormal(-1.0,.55)),2)])
print(n0,'->',len(J['rocks']));json.dump(J,open(O+'scene.json','w'),separators=(',',':'))
