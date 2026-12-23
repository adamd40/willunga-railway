# Willunga section: E276700-278400 N6094000-6095900 (MGA54), 1 m LiDAR
import numpy as np,cv2,math,json,csv
from scipy import ndimage as nd, sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
B='/mnt/user-data/uploads/dev/willunga-railway/'; O='/home/claude/pr/site/w/'
E0,N0=276700,6094000
H=np.load(B+'blender/build/willunga_dem_full.npy').astype(np.float32); ny,nx=H.shape; R=np.load(B+'blender/build/region_25m.npy'); RAW=H.copy()
smp=lambda A,x,y:nd.map_coordinates(A,[ny-np.atleast_1d(y)-.5,np.atleast_1d(x)-.5],order=1,mode="nearest")
Y,X=np.mgrid[0:ny,0:nx]; X=X+.5; Y=ny-Y-.5
# ---- track: draft route north of the last curve, then the straight fixed by the platform edge and embankment
r=[(float(q['easting_mga54'])-E0,float(q['northing_mga54'])-N0) for q in csv.DictReader(open(B+'data/route_v1.csv'))]
r=np.array([p for p in r if 655<p[1]<1890 and p[0]<nx])
F0=np.array([246.6+300,363.]); F0=np.array([277246.6-E0,6094363.-N0]); U=np.array([21.,37.]); U/=np.hypot(*U); W=np.array([-U[1],U[0]])   # platform edge south end, direction north, west
TR=F0-W*1.72; PIT=np.array([277055.-E0,6094062.-N0])
st=[TR+U*t for t in np.arange(235,-296,-5)]
c=np.vstack([r[r[:,1]>655],[[277432-E0,650],[277409-E0,622],[277389-E0,597]],st])
def res(c,ds):
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; s=np.arange(0,L[-1],ds); return np.c_[np.interp(s,L,c[:,0]),np.interp(s,L,c[:,1])]
c=res(c,1.); k=nd.gaussian_filter1d(c,14,axis=0,mode='nearest'); n=len(c); w=np.clip((np.arange(n)-0)/30,0,1)[:,None]; c=res(c*(1-w)+k*w,1.)
along=(c-TR)@U; off=(c-TR)@W; print('length',len(c),'max offset on station straight',abs(off[(along<200)]).max())
# trim before the pit
dp=np.hypot(*(c-PIT).T); print('end at',c[-1]+[E0,N0],'line passes pit centre by',abs((PIT-TR)@W))
g=smp(nd.uniform_filter(H,3),c[:,0],c[:,1]); 
yard=np.clip((120-along)/120,0,1)*((c-TR)[:,1]<400)      # 1 inside the yard, eases out north of it
zt=nd.gaussian_filter1d(nd.median_filter(g,41,mode='nearest'),30,mode='nearest')
# yard grade from the surviving platform edge: straight fit of trail level beside it
m=(along>-2)&(along<60); p=np.polyfit(along[m],g[m],1); print('yard fit',p,'platform top',[round(float(smp(H,*(F0+W*2+U*t))[0]),2) for t in (5,15,25,38)],'trail',[round(float(smp(H,*(F0-W*2+U*t))[0]),2) for t in (5,15,25,38)])
ln=np.polyval([p[0],p[1]],np.maximum(along,-60)); ln=np.where(along<-60,np.polyval(p,-60)+(along+60)*p[0]*0,ln)
yz=np.clip((130-along)/90,0,1); yz=yz*yz*(3-2*yz)*(along<130)
z=zt*(1-yz)+ln*yz-.50*yz; z=nd.gaussian_filter1d(z,12,mode='nearest')
print('grade max %',100*abs(np.diff(z)).max(),'z',z[0],z[-1])
K=np.c_[c,z]; np.save(O+'../../will_track.npy',K)
# ---- remove modern shapes
al=((X-TR[0])*U[0]+(Y-TR[1])*U[1]).astype(np.float32); of=((X-TR[0])*W[0]+(Y-TR[1])*W[1]).astype(np.float32)
def lap(mask):
    global H
    lab,n=nd.label(mask)
    idx=-np.ones(H.shape,int); ii=np.where(mask); idx[ii]=np.arange(len(ii[0])); A=[[],[],[]]; b=np.zeros(len(ii[0]))
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        q=idx[ii[0]+dy,ii[1]+dx]; o=np.arange(len(q)); s=q>=0; A[0]+=list(o[s]);A[1]+=list(q[s]);A[2]+=[-1.]*s.sum(); b[~s]+=H[ii[0]+dy,ii[1]+dx][~s]
    M=sp.csc_matrix((A[2],(A[0],A[1])),(len(b),)*2)+4*sp.eye(len(b)); H[ii]=spsolve(M.tocsc(),b)
pit=np.hypot(X-PIT[0],Y-PIT[1])
crest=(al<-20)&(al>-260)&(of<14)&(of>-62)&(pit>16)            # pump track, garden ring and car park on the old yard
lap(crest)
lap((al<=-18)&(al>-110)&(of>=10)&(of<34)); lap((al>-20)&(al<60)&(of<-12)&(of>-40))   # later street cut and car park
S6=nd.gaussian_filter(H,7); dT,i=cKDTree(K[:,:2]).query(np.c_[X.ravel(),Y.ravel()]); dT=dT.reshape(H.shape).astype(np.float32); bed=K[i,2].reshape(H.shape).astype(np.float32)
w=np.clip((dT-16)/16,0,1)*(pit>18); keep=np.clip((S6-H-.5)/.5,0,1); w=w*(1-nd.gaussian_filter(keep.astype(np.float32),2)); H=H*(1-w)+S6*w
# ---- formation; every creek is carried in a culvert, so the bank is continuous
w=np.clip((5.2-dT)/1.8,0,1); w=w*w*(3-2*w); H=H*(1-w)+(bed-.12)*w
fill=bed-.12-np.maximum(0,dT-3.4)/1.6; m=(fill>H)&(dT<14)&(al>90); H[m]=fill[m]
zl=lambda a:np.interp(a,along[::-1],z[::-1])
YZ=zl(al).astype(np.float32); inside=(al>-245)&(al<130)
# level yard from the back of the platform across to the goods siding
def blend(o0,o1,e,a0,a1,ea,lev):
    global H
    q=np.minimum(np.clip((of-(o0-e))/e,0,1)*np.clip(((o1+e)-of)/e,0,1),np.clip((al-(a0-ea))/ea,0,1)*np.clip(((a1+ea)-al)/ea,0,1)); q=q*q*(3-2*q); H=H*(1-q)+lev*q
blend(-24,2.6,9,-215,60,60,YZ+.25)
PT=.503+.87
blend(2.6,13,.9,-33,43,1.2,YZ+PT-.35)            # ground under the platform and station
blend(9.4,13,.5,-33,43,1.2,YZ+PT-.03)
blend(2,10,6,54,140,8,YZ+.25)
# yard paths
near=np.full(H.shape,99,np.float32)
def path(off,a0,a1,t):  # siding centre line as offset from the main (west +)
    a=np.arange(a0,a1); s=lambda u:np.clip(u,0,1)**2*(3-2*np.clip(u,0,1)); o=off*np.minimum(s((a-a0)/t),s((a1-a)/t)) ; return a,o
dd=dT.copy()
u=np.zeros_like(H); core=np.minimum(np.clip((of+27)/6,0,1),np.clip((16-of)/4,0,1))*np.clip((al+225)/25,0,1)*np.clip((85-al)/25,0,1)
rng=np.random.default_rng(11); ns=nd.gaussian_filter(rng.standard_normal((ny//2,nx//2)),4); ns/=ns.std(); ns=cv2.resize(ns.astype(np.float32),(nx,ny)); dd=np.where(core>0,np.minimum(dd,99*(1-core)+core*np.clip(3.35+ns*.8,2.0,5.2)),dd)
dd=np.where((of>1.7)&(of<12.6)&(al>-43)&(al<50),1.,dd); dd=np.where((of<-7)&(of>-21)&(al>-46)&(al<-4),1.5,dd)
base=float(math.floor(H.min()))-1; print('height range',H.min(),H.max())
# ---- light
alt=math.radians(48); az=math.radians(273); sx,sy,sz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
def shift(a,dx,dy): return cv2.warpAffine(a,np.float32([[1,0,-dx],[0,1,-dy]]),(nx,ny),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
H=H.astype(np.float32); vis=np.full(H.shape,9.,np.float32)
for s in np.r_[np.arange(1,20,1),np.arange(20,90,3)]: vis=np.minimum(vis,(H+s*sz/math.cos(alt)-shift(H,sx/math.cos(alt)*s,-sy/math.cos(alt)*s))/(0.12*s+0.25))
sun=cv2.GaussianBlur(np.clip(vis+.5,0,1),(0,0),.7); ao=np.zeros_like(H)
for k in range(16):
    a=k*math.pi/8; hz=np.zeros_like(H)
    for s in (1.5,3,5,8,13,20,32): hz=np.maximum(hz,(shift(H,math.cos(a)*s,math.sin(a)*s)-H)/s)
    ao+=1/(1+hz*hz)
ao/=16; q=np.round((H-base)*200).astype(np.uint16)
far=dT>60; q[far]=(q[far]+4)//8*8      # 4 cm steps away from the line keep the file small
cv2.imwrite(O+'height.png',np.dstack([np.clip(np.where(dd>25.5,25.5,dd)*10,0,255).astype(np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
cv2.imwrite(O+'light.webp',np.dstack([np.zeros_like(q,np.uint8),(sun*255).astype(np.uint8),(ao*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,88])
# ---- planting
rng=np.random.default_rng(23); f=H[::2,::2]; lo=nd.minimum_filter(f,41); dn=dT[::2,::2]; f2=nd.gaussian_filter(f,8); creek=nd.gaussian_filter(((f2-f)>.35).astype(np.float32),3)>.12
yd=((al>-310)&(al<140)&(np.abs(of)<48))[::2,::2]; cl=nd.gaussian_filter(rng.standard_normal(f.shape),24); cl/=cl.std(); trees=[];occ=[]
def put(kind,n,prob,gap):
    c0=0
    for _ in range(n*80):
        if c0>=n: break
        a,b=rng.integers(3,f.shape[0]-3),rng.integers(3,f.shape[1]-3)
        if rng.random()>prob[a,b]: continue
        x,y=b*2+rng.random()*2,ny-a*2-rng.random()*2
        if any((x-u)**2+(y-v)**2<max(gap,g)**2 for u,v,g in occ): continue
        occ.append((x,y,gap)); trees.append([kind,round(x,1),round(y,1),round(float(rng.uniform(.72,1.2)),2),round(float(rng.uniform(0,6.28)),2)]); c0+=1
    print(kind,c0)
fr=lambda m:((dn>m)&~yd)*1.
put(0,120,creek*fr(12),8); put(1,70,(cl>.9)*.7*fr(20),10); put(2,110,(cl<-.8)*.7*fr(18),9); put(3,40,(np.abs(cl)<.1)*.5*fr(22),7); put(4,90,creek*.6*fr(8)+(cl>1.2)*.2*fr(14),4)
def at(a,o,kind,s): 
    p=TR+U*a+W*o; trees.append([kind,round(float(p[0]),1),round(float(p[1]),1),s,round(float(rng.uniform(0,6.28)),2)])
for a,o,k,s in [(70,-40,2,1.0),(55,-47,1,1.1),(38,-44,1,1.15),(18,-50,2,1.0),(-6,-46,1,.95),(84,-34,4,1),(-70,-52,1,1.05),(-95,-44,2,.9),(-20,34,4,1),(35,30,4,.95),(48,33,3,.9),(-60,30,4,1.05),(-120,34,2,.9),(98,20,4,1),(-150,-48,2,1.)]: at(a,o,k,s)
hs=lambda a:round(float(smp(H,*(TR+U*a))[0]),2)
# station datum in scene coordinates
s0=int(np.argmin(abs(along)))
json.dump(dict(nx=nx,ny=ny,base=base,sun=[sx,sz,-sy],region=dict(nx=280,ny=360,step=75,x0=265000+37.5-E0,y0=6120000-37.5-N0),trees=trees,
  station=dict(s=s0,pit=[float(PIT[0]),float(PIT[1])],end=len(c)-1),track=[[round(float(a),2),round(float(b),2),round(float(d),3)] for a,b,d in K[::2]]),open(O+'scene.json','w'),separators=(',',':'))
import os; print({f:os.path.getsize(O+f) for f in os.listdir(O)},'station s',s0,len(c))
gy,gx=np.gradient(H); v=np.clip(.55+(gx+gy)*-1.5,0,1)*255; cv2.polylines(v:=cv2.cvtColor(v.astype(np.uint8),cv2.COLOR_GRAY2BGR),[np.int32(np.c_[c[:,0],ny-c[:,1]])],0,(0,0,255),1)
cv2.imwrite('/home/claude/pr/wl.jpg',cv2.resize(v[1250:1900,250:900],None,fx=2,fy=2)); cv2.imwrite('/home/claude/pr/wl2.jpg',v)
# ---- distant ground: survey stops at N6094000, so land and sea are carried straight south from the last surveyed row
import warnings; warnings.simplefilter('ignore')
r=np.nanmean(R.reshape(360,3,280,3).transpose(0,2,1,3).reshape(360,280,9),2); j0=int((6120000-6094000)/75)-1
nan=np.isnan(r); lab,n=nd.label(nan[:j0]); sea=np.zeros_like(nan); sea[:j0]=np.isin(lab,np.unique(lab[:,0][lab[:,0]>0])); idx=nd.distance_transform_edt(nan,return_distances=False,return_indices=True); r=r[tuple(idx)]
r[:j0][sea[:j0]]=-8; row=nd.gaussian_filter1d(r[j0-1],2); row[r[j0-1]<0]=-8; r[j0:]=row; sea[j0:]=sea[j0-1]; r[(r<.3)&~sea]=.3
q=np.round((r+20)*100).astype(np.uint16); cv2.imwrite(O+'region.png',np.dstack([np.zeros(q.shape,np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)])); print('south row',row[::20].round())
