# Noarlunga station ends as the 1968 film shows them: raised platform about 84 m, gravel ramp down to the footpath, goods shed beside the south end. Run once in n/ after prepn.py.
import json,cv2,numpy as np
from scipy.spatial import cKDTree
O='../site/n/';J=json.load(open(O+'scene.json'));t=np.array(J['track']);h=cv2.imread(O+'height.png');ny,nx=h.shape[:2];H=(h[:,:,2].astype(np.float32)*256+h[:,:,1])/200+J['base']
d=np.r_[0,np.cumsum(np.hypot(*np.diff(t[:,:2],axis=0).T))];ss=np.arange(2840,3030,.25);c=np.c_[[np.interp(ss,d,t[:,i]) for i in (0,1,2)]].T;tn=np.gradient(c[:,:2],axis=0);tn/=np.hypot(*tn.T)[:,None];wv=np.c_[tn[:,1],-tn[:,0]]
Y,X=np.mgrid[0:ny,0:nx];Y=ny-Y-.5;X=X+.5;b=(X>c[:,0].min()-30)&(X<c[:,0].max()+30)&(Y>c[:,1].min()-30)&(Y<c[:,1].max()+30)
dT,i=cKDTree(c[:,:2]).query(np.c_[X[b],Y[b]]);s=ss[i];o=((X[b]-c[i,0])*wv[i,0]+(Y[b]-c[i,1])*wv[i,1]);z=c[i,2];sa=J['station']['p'][0];g=H[b].copy();sm=lambda q:(lambda q:q*q*(3-2*q))(np.clip(q,0,1))
top=np.interp(s-sa,[84,95.5],[1.25,.30]);m=(s>sa+84.2)&(s<sa+138)&(o>1.9)
lev=np.where(o<5.6,top,np.maximum(.22,top-(o-5.6)*.55));k=sm((o-1.9)/.6)*sm((15-o)/4)*sm((sa+138-s)/14)
g=np.where(m,g*(1-k)+(z+lev)*k,g)
H[b]=g;q=np.round((H-J['base'])*200).astype(np.uint16);n=np.zeros((ny,nx),bool);n[b]=m;h[:,:,1][n]=(q&255)[n];h[:,:,2][n]=(q>>8)[n];cv2.imwrite(O+'height.png',h,[cv2.IMWRITE_PNG_COMPRESSION,9])
P=J['pole'];
J['pole']=[P[0],P[1],P[2],P[3],[2926,round(sa+112.8,1),7.9,2],[3036,P[-1][1],9.5]];J['station']['ph']=84
def off(u):
    dd,k=cKDTree(c[:,:2]).query(u[1:3]);return ss[k]-sa,(u[1]-c[k,0])*wv[k,0]+(u[2]-c[k,1])*wv[k,1]
r=[u for u in J['trees'] if (lambda a,b_:80<a<125 and 0<b_<13 or 20<a<50 and -9<b_<9)(*off(u)) and np.hypot(u[1]-c[380,0],u[2]-c[380,1])<120];print('trees cleared',r);J['trees']=[u for u in J['trees'] if u not in r]
# the gum behind the nameboard (film 1 min 52 s; dark crown in the 1949 aerial)
p=c[int(np.argmin(abs(ss-(sa+43))))];w=wv[int(np.argmin(abs(ss-(sa+43))))];J['trees'].append([1,round(float(p[0]+w[0]*12),1),round(float(p[1]+w[1]*12),1),.75,0])
json.dump(J,open(O+'scene.json','w'),separators=(',',':'));print(J['pole'])
# gravel apron, ramp and footpath in the ground map: class 5 (yard)
F=cv2.imread(O+'fields.png');f=np.zeros((ny,nx),bool);f[b]=((s>sa+83)&(s<sa+109)&(o>1.8)&(o<6.1))|((s>sa+96.6)&(s<sa+99.4)&(o>-9)&(o<6));F[:,:,2][f]=150;cv2.imwrite(O+'fields.png',F,[cv2.IMWRITE_PNG_COMPRESSION,9])
