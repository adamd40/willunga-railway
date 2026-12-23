import json,numpy as np
from scipy.spatial import cKDTree
S={k:json.load(open(f'site/{k}/scene.json')) for k in 'mhnop'}
S['m'].setdefault('E0',274000);print({k:(J.get('E0'),J.get('N0'),J['nx'],J['ny']) for k,J in S.items()})
S['m'].setdefault('N0',6109050)
T=np.vstack([np.array(J['track'])[:,:2]+[J['E0'],J['N0']] for J in S.values()])
P=np.vstack([a+(b-a)*np.linspace(0,1,40)[:,None] for a,b in zip(T[:-1],T[1:]) if np.hypot(*(b-a))<60])
K=cKDTree(P);H=[17,14,11,7,3.6,13,4.2,16,5,5]
for k,J in S.items():
    A=np.array(J['trees']);d,_=K.query(A[:,1:3]+[J['E0'],J['N0']]);r=np.array([[6.5,5,4,3,1.8,4.5,2,4,2.6,2.6][int(q)] for q in A[:,0]])*A[:,3]
    gap=d-r;print(k,len(A),'under 4m',(d<4).sum(),'crown within 2.2 of centreline',(gap<2.2).sum())
    for i in np.argsort(gap)[:12]:
        if gap[i]<3: print('  ',A[i,:4],round(d[i],1),round(gap[i],1),A[i,1]+J['E0'],A[i,2]+J['N0'])
