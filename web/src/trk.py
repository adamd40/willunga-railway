from reg import r
import numpy as np
from scipy import ndimage as nd
def res(c,ds):
    c=np.asarray(c,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];s=np.arange(0,L[-1],ds);return np.c_[np.interp(s,L,c[:,0]),np.interp(s,L,c[:,1])]
def fil(P,R): # polyline with circular fillets
    o=[P[0]]
    for a,b,c,q in zip(P[:-2],P[1:-1],P[2:],R):
        a,b,c=map(np.array,(a,b,c));u=(a-b)/np.hypot(*(a-b));v=(c-b)/np.hypot(*(c-b));t=np.arccos(u@v);d=q/np.tan(t/2);m=(u+v)/np.hypot(*(u+v));O=b+m*q/np.sin(t/2);A=b+u*d;Bq=b+v*d
        x,y=np.arctan2(*(A-O)[::-1]),np.arctan2(*(Bq-O)[::-1]);k=(y-x+np.pi)%(2*np.pi)-np.pi
        o+=[tuple(O+q*np.array([np.cos(x+k*i/40),np.sin(x+k*i/40)])) for i in range(41)]
    return o+[P[-1]]
X=lambda p,d,q,e:(lambda M:np.array(p)+M[0]*np.array(d))(np.linalg.solve(np.array([d,[-e[0],-e[1]]]).T,np.array(q)-np.array(p)))
a0,da=(271345.36,6104190.26),(-1,-.7905)        # Noarlunga straight
b0,b1=(271117.,6102890.),(271351.,6101746.);db=(b1[0]-b0[0],b1[1]-b0[1])
V1=X(a0,da,b0,db)
c0=(271660.,6101078.);c1=(271790.,6101070.)
def moana(b0=b0,b1=b1,R1=302.,R2=322.,c0=c0,c1=c1):
    db=(b1[0]-b0[0],b1[1]-b0[1]);v1=X(a0,da,b0,db);v2=X(b0,db,c0,(c1[0]-c0[0],c1[1]-c0[1]));return v1,v2,np.array(fil([a0,tuple(v1),tuple(v2),c1],[R1,R2]))
