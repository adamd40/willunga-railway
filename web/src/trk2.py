from trk import *
OFF=[(0,0),(200,0),(300,0),(400,-3),(480,-9),(540,-12.5),(600,-16),(700,-15),(760,-14.5),(840,-13.5),(1000,-11.5),(1200,-7),(1400,-4.5),(1600,-3),(1800,-1.5),(2000,-1),(2200,0),(2400,0),(2640,.5),(2760,2.5),(2920,5.5),(3040,6),(3120,8),(3200,9.5),(3280,12),(3360,12.5)]
def track(dbg=0):
    q=nd.gaussian_filter1d(res(moana()[2],1.),6,axis=0,mode='nearest');d=np.gradient(q,axis=0);d/=np.hypot(*d.T)[:,None];w=np.c_[d[:,1],-d[:,0]];s=np.arange(len(q));o=np.interp(s,*zip(*OFF));p=q+w*o[:,None]
    m=(s>860)&(s<2680);c=np.polyfit(p[m,1],p[m,0],1);res_=p[m,0]-np.polyval(c,p[m,1])
    if dbg: print('second straight, dE/dN',c[0],'max misfit',abs(res_).max())
    E=lambda n:np.array([np.polyval(c,n),n])
    # curve 1: tangent circle between the two straights, radius by best fit to the picks; curve 2 likewise into the surviving bank
    best=[]
    for R in range(240,361,4):
        t=np.array(fil([a0,tuple(X(a0,da,E(3e3+6.1e6),E(3e3+6.1e6)-E(2e3+6.1e6))),tuple(E(6102500))],[R]));t=res(t,2.);k=(s>330)&(s<840);from scipy.spatial import cKDTree
        best.append((np.sqrt((cKDTree(t).query(p[k][::10])[0]**2).mean()),R))
    R1=min(best)[1];tr=r[(r[:,0]>271612)&(r[:,0]<272400)&(r[:,1]<6101200)&(r[:,1]>6100700)]
    A=res(np.array(fil([a0,tuple(X(a0,da,E(3e3+6.1e6),E(3e3+6.1e6)-E(2e3+6.1e6))),tuple(E(6101420))],[R1])),1.);k=(s>3120)&(s<3345);out=np.vstack([A,p[k][::60],tr])
    if dbg: print('curve 1 radius',min(best))
    c=res(out,1.);c2=nd.gaussian_filter1d(c,45,axis=0,mode='nearest');L=len(A)-160;f=np.clip((np.arange(len(c))-L)/80,0,1)[:,None];c=nd.gaussian_filter1d(c,14,axis=0,mode='nearest')*(1-f)+c2*f;return res(c,1.)
if __name__=='__main__':
    t=track(1);d=np.gradient(nd.gaussian_filter1d(t,15,axis=0,mode='nearest'),axis=0);h=np.unwrap(np.arctan2(d[:,1],d[:,0]));k=np.gradient(h);R=[(i,*(t[i]-[270000,6100000]).astype(int),int(1/max(abs(k[i]),1e-5))) for i in range(20,len(t)-20,60)];print(len(t),R);np.save('t.npy',t)
    from strip import strip
    strip(t[:3700],(('9173',(6102700,6104400)),('9172',(6101500,6102700)),('9273',(0,6101500))),'st1.jpg')
