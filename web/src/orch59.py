# Moana orchards, replanted inside the railway fences. Outlines, row direction and 7-8 m spacing from the 1959 aerial; single trees are not clear enough in it to place one by one. Run after prepo.py o and tone.py.
import json,cv2,numpy as np
from scipy.spatial import cKDTree
O='../site/o/';J=json.load(open(O+'scene.json'));E0,N0,nx,ny=J['E0'],J['N0'],J['nx'],J['ny'];t=np.array(J['track'])[:,:2];Q=np.vstack([a+(b-a)*np.linspace(0,1,8)[:,None] for a,b in zip(t[:-1],t[1:])]);K=cKDTree(Q);tn=np.gradient(Q,axis=0);rng=np.random.default_rng(59)
def east(x,y):
    d,i=K.query(np.c_[np.atleast_1d(x),np.atleast_1d(y)]);return np.where(tn[i,0]*(np.atleast_1d(y)-Q[i,1])-tn[i,1]*(np.atleast_1d(x)-Q[i,0])>0,d,-d)   # heading south, left is east
B=[([(975,3950),(1091,3950),(1093,3892),(1124,3548),(1000,3536),(960,3640),(955,3800)],7.7),([(1064,3236),(1345,3256),(1350,3115),(1090,3095)],7.3)]
F=cv2.imread(O+'fields.png');Y,X=np.mgrid[0:ny,0:nx];new=[];inb=np.zeros((ny,nx),np.uint8)
for q,sp in B:
    q=np.array(q,float)+[270000-E0,6100000-N0];px=np.int32(np.c_[q[:,0],ny-q[:,1]]);m=np.zeros((ny,nx),np.uint8);cv2.fillPoly(m,[px],1);inb|=cv2.dilate(m,np.ones((9,9),np.uint8))
    a=np.array([1,.075]);a/=np.hypot(*a);b=np.array([-.09,1]);b/=np.hypot(*b);o=q.min(0);er=cv2.erode(m,np.ones((5,5),np.uint8))
    for i in range(-20,70):
        for j in range(-20,80):
            p=o+a*i*sp+b*j*sp+rng.normal(0,.22,2)
            if not(1<p[0]<nx-1 and 1<p[1]<ny-1) or not er[int(ny-p[1]),int(p[0])] or east(*p)[0]<21.5: continue
            if rng.random()<.07: continue        # gaps
            new.append([6,round(float(p[0]),1),round(float(p[1]),1),round(float(np.clip(rng.normal(.92,.10),.6,1.12)),2),0])
c=np.round(F[:,:,2]/30).astype(int);yy,xx=np.nonzero((inb>0)&((c==6)|(c==0)));d=east(xx+.5,ny-yy-.5)
poly=np.zeros((ny,nx),np.uint8)
for q,_ in B: cv2.fillPoly(poly,[np.int32(np.array(q)*[1,-1]+[270000-E0,ny+N0-6100000])],1)
F[yy,xx,2]=np.where((d>17.5)&(poly[yy,xx]>0),180,0)
old=[u for u in J['trees'] if u[0]==6 and inb[min(ny-1,int(ny-u[2])),int(u[1])]]
keep=[u for u in J['trees'] if u not in old];print('orchard trees',len(old),'->',len(new),'other k6',sum(u[0]==6 for u in keep))
J['trees']=keep+new;json.dump(J,open(O+'scene.json','w'),separators=(',',':'));cv2.imwrite(O+'fields.png',F,[cv2.IMWRITE_PNG_COMPRESSION,9])
