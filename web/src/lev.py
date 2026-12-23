import sys;sys.path[:0]=['..','../h']
from mosn import trk
from nv import *
import json
from scipy.ndimage import map_coordinates as mc,uniform_filter as uf
from scipy.optimize import linprog
from grade36 import level
t=trk(); a=json.load(open('../site/m/scene.json'));h=json.load(open('../site/h/scene.json'))
le=lambda D:(lambda q:np.hypot(*np.diff(q[:,:2],axis=0).T).sum())(np.array(D['track'])); S0=le(a)+le(h); end=np.array(h['track'])[-1]+[273550,6106400,0]
t=t[t[:,1]<end[1]-2]; t=np.vstack([end[:2],t]);L=np.r_[0,np.cumsum(np.hypot(*np.diff(t,axis=0).T))];s=np.arange(0,L[-1],2.);p=np.c_[np.interp(s,L,t[:,0]),np.interp(s,L,t[:,1])]
g=mc(uf(H,3),[N1-p[:,1]-.5,p[:,0]-E0-.5],order=1,mode='nearest');R=S0+s
if __name__=='__main__':
    print('start',S0,'len',L[-1])
    br=[float(R[np.argmin(np.hypot(*(p-np.array(q)).T))]) for q in ((272105.1,6104790.3),(272053.4,6104749.9))];print('bridge at',br)
    ok=(R>5430)&~((R>5850)&(R<6120))&~((R>6395)&(R<6640))&~((R>7345)&(R<7600))&~((R>br[0]-14)&(R<br[1]+14))&~(R>br[1]+390)
    kn=np.arange(5380,R[-1]+60,60.);x=R[ok];y=g[ok]
    # known points beyond the trail: foot of the climb and 1 in 45 after it (1936), fitted to the station formation
    i=np.clip(np.searchsorted(kn,x)-1,0,len(kn)-2);u=(x-kn[i])/60;n=len(kn);m=len(x)
    from scipy.sparse import coo_matrix,vstack,hstack,eye,csr_matrix
    A=coo_matrix((np.r_[1-u,u],(np.r_[np.arange(m),np.arange(m)],np.r_[i,i+1])),shape=(m,n)).tocsr();I=eye(m)
    D1=(eye(n-1,n,1)-eye(n-1,n)).tocsr();D2=(D1[1:]-D1[:-1]);k=D2.shape[0]
    Z=lambda r,c:csr_matrix((r,c));lim=60/45.2
    Au=vstack([hstack([A,-I,Z(m,k)]),hstack([-A,-I,Z(m,k)]),hstack([D2,Z(k,m),-eye(k)]),hstack([-D2,Z(k,m),-eye(k)]),hstack([D1,Z(n-1,m),Z(n-1,k)]),hstack([-D1,Z(n-1,m),Z(n-1,k)])]).tocsr();bu=np.r_[y,-y,np.zeros(2*k),np.full(2*(n-1),lim)]
    foot=br[1]+ (8605-8219);b=[(None,None)]*n+[(0,None)]*(m+k);b[0]=(float(level(5380)),)*2
    for j,v in enumerate(kn):
        if v>foot+60: Au=vstack([Au,csr_matrix(([1.,-1.],([0,0],[j-1,j])),shape=(1,n+m+k))]).tocsr();bu=np.r_[bu,-60/45.4]
    q=linprog(np.r_[np.zeros(n),np.ones(m)/m*n,np.full(k,1.2)],A_ub=Au,b_ub=bu,bounds=b).x[:n]
    for v,w in zip(kn,q): j=min(int(max(v-S0,0)/2),len(g)-1);print(int(v),(p[j]-[270000,6100000]).astype(int),'%.1f lidar %.1f'%(w,g[j]),end=' | ')
    d=np.diff(q)/60;print('\nsteepest 1 in',1/abs(d).max())
    G=open('../grade36.py').read();j=G.index('(6200,47.2)]') if '(6200,47.2)]' in G else None
    if j: G=G.replace('(6200,47.2)]',','.join(f'({int(v)},{w:.2f})' for v,w in zip(kn,q))+']').replace('np.arange(-300,6200,1.)','np.arange(-300,9600,1.)');open('../grade36.py','w').write(G)
