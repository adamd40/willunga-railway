# rail level Noarlunga to Pedler Creek: 1936 grades where the ground has been rebuilt, surviving formation from the second curve on
from lev import *
from scipy.optimize import linprog
from scipy.sparse import coo_matrix,vstack,hstack,eye,csr_matrix
def solve():
    c=full();s=np.arange(len(c));g=hs(c,5);z=z36(s);kn=np.r_[np.arange(3360,len(c),60.),len(c)-1.];ok=(s>3420)&~((s>4950)&(s<5050));x=s[ok][::3].astype(float);y=g[ok][::3]
    i=np.clip(np.searchsorted(kn,x)-1,0,len(kn)-2);d=np.diff(kn);u=(x-kn[i])/d[i];n=len(kn);m=len(x);A=coo_matrix((np.r_[1-u,u],(np.r_[np.arange(m),np.arange(m)],np.r_[i,i+1])),shape=(m,n)).tocsr();I=eye(m)
    D1=(eye(n-1,n,1)-eye(n-1,n)).tocsr();G=csr_matrix(np.diag(1/d))@D1;D2=G[1:]-G[:-1];k=n-2;Z=lambda a,b:csr_matrix((a,b));lim=1/45.2
    Au=vstack([hstack([A,-I,Z(m,k)]),hstack([-A,-I,Z(m,k)]),hstack([D2,Z(k,m),-eye(k)]),hstack([-D2,Z(k,m),-eye(k)]),hstack([G,Z(n-1,m),Z(n-1,k)]),hstack([-G,Z(n-1,m),Z(n-1,k)])]).tocsr();bu=np.r_[y,-y,np.zeros(2*k),np.full(2*(n-1),lim)]
    b=[(None,None)]*n+[(0,None)]*(m+k);b[0]=(z[3360],)*2
    q=linprog(np.r_[np.zeros(n),np.ones(m)/m*n,np.full(k,60*1.)],A_ub=Au,b_ub=bu,bounds=b).x[:n]
    zz=np.r_[z[:3360],np.interp(np.arange(3360,len(c)),kn,q)];zz=nd.gaussian_filter1d(np.r_[zz[0]+np.arange(-60,0)*(zz[1]-zz[0]),zz],22,mode='nearest')[60:];zz+= (15.758-zz[0])*np.clip(1-s/80,0,1)
    return c,zz,g
if __name__=='__main__':
    c,z,g=solve();np.save('cz.npy',np.c_[c,z]);d=np.gradient(z);print('steepest 1 in',1/abs(d).max(),'end',z[-1])
    print([(i,round(z[i],1),round(float(g[i]-z[i]),1)) for i in range(3300,len(c),80)])
    raw=hs(c,1);print('gap',[(i,round(float(raw[i]),1)) for i in range(4960,5060,3)])
