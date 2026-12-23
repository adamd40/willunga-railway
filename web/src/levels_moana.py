from trk2 import *
from ov import HH,DEM
from scipy.ndimage import map_coordinates as mc,uniform_filter as uf
def hs(p,sm=3,cache={}):
    o=np.full(len(p),np.nan)
    for k in DEM:
        E0,N0,E1,N1=DEM[k]
        if (k,sm) not in cache: cache[k,sm]=uf(HH[k],sm)
        m=np.isnan(o)&(p[:,0]>E0+1)&(p[:,0]<E1-1)&(p[:,1]>N0+1)&(p[:,1]<N1-1);o[m]=mc(cache[k,sm],[N1-p[m,1]-.5,p[m,0]-E0-.5],order=1)
    return o
def full():
    t=track();g=r[(r[:,0]>272330)&(r[:,0]<273698)&(r[:,1]<6101000)];q=np.vstack([t[t[:,0]<272330],g]);q=q[(np.arange(len(q))<4000)|(1>0)]
    c=res(q,1.);a=nd.gaussian_filter1d(c,12,axis=0,mode='nearest');f=np.clip((np.arange(len(c))-3700)/60,0,1)[:,None];c=c*(1-f)+a*f;return res(np.vstack([a0,c]),1.)
MI=lambda s:24.21+(655+s)/1609.34
G36=[(24.32,45),(25.08,84.4),(25.40,124.5),(25.82,-106.5),(26.08,46.8),(26.51,3666),(26.66,-45),(26.93,-85.1),(27.05,-45),(27.35,-92),(27.55,213.6),(27.97,51.6),(28.29,-103.1),(28.53,53.2),(28.9,1e9)]
def z36(s,z0=15.758):
    m=MI(np.asarray(s,float));x=[24.32]+[g[0] for g in G36[1:]];z=[0.]
    for i,(a,g) in enumerate(G36[:-1]): z.append(z[-1]+(G36[i+1][0]-a)*1609.34/g)
    v=np.interp(m,[g[0] for g in G36],z);return v-np.interp(MI(0),[g[0] for g in G36],z)+z0
if __name__=='__main__':
    c=full();np.save('c.npy',c);d=np.gradient(c,axis=0);w=np.c_[d[:,1],-d[:,0]];s=np.arange(len(c));z=z36(s);h=[hs(c+w*o,7) for o in (0,-45,45)];print(len(c),c[-1])
    old=np.load(B_+'pedler_track.npy') if 0 else None
    for i in range(0,len(c),60): print(i,(c[i]-[270000,6100000]).astype(int),'%.2f'%MI(i),'z36 %.1f | track %.1f E45 %.1f W45 %.1f'%(z[i],h[0][i],h[1][i],h[2][i]))
