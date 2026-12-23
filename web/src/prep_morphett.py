# Morphett Vale section: E274000-275700 N6109050-6111600, 1 m LiDAR; trees, fields and roads read from 1949 SA Government aerial frames 16/24 and 16/25
import numpy as np,cv2,math,json,csv,warnings
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from geo import *
warnings.simplefilter('ignore')
O='/home/claude/pr/site/m/'; R=np.load(B+'region_25m.npy'); H=H.astype(np.float32)
Y,X=np.mgrid[0:ny,0:nx]; X=(X+.5).astype(np.float32); Y=(ny-Y-.5).astype(np.float32)
smp=lambda A,x,y:nd.map_coordinates(A,[ny-np.atleast_1d(y)-.5,np.atleast_1d(x)-.5],order=1,mode='nearest')
LE=lambda n:274847.7+(6111296.7-n)*.0846-E0     # straight line through station, checked on the LiDAR bank and cutting
# ---- track
r=[(float(q['easting_mga54'])-E0,float(q['northing_mga54'])-N0) for q in csv.DictReader(open(B+'../../data/route_v1.csv'))]
r=np.array([p for p in r if -400<p[1]<ny-20])
nn=np.arange(6111570,6109640,-10.); c=np.vstack([np.c_[LE(nn),nn-N0],r[r[:,1]<9640+6100000-N0-10]])
def res(c,ds):
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; s=np.arange(0,L[-1],ds); return np.c_[np.interp(s,L,c[:,0]),np.interp(s,L,c[:,1])]
c=res(c,1.); k=nd.gaussian_filter1d(c,18,axis=0,mode='nearest'); w=np.clip((9760+6100000-N0-c[:,1])/60,0,1)[:,None]; c=res(c*(1-w)+k*w,1.)
HX=np.load(B+'hackham_dem_full.npy').astype(np.float32); g=smp(nd.uniform_filter(H,3),c[:,0]+1.2,c[:,1]); yb=c[:,1]<1; g[yb]=nd.map_coordinates(nd.uniform_filter(HX,3),[-c[yb,1]-.5,c[yb,0]+1.2+E0-273550-.5],order=1,mode='nearest'); z=nd.median_filter(g,31,mode='nearest'); z=nd.grey_closing(z,size=75,mode='nearest'); z[:330]=np.linspace(105.5,z[330],330); z=nd.gaussian_filter1d(z,24,mode='nearest')
sN=lambda n:float(np.interp(-(n-N0),-c[:,1],np.arange(len(c)))); 
i0,i1=int(sN(6110080)),int(sN(6109760)); m=slice(i0,i1); p=np.polyfit(np.arange(i0,i1),g[m],1); yd=np.zeros(len(c)); yd[i0:i1]=1; yd=nd.gaussian_filter1d(yd,25); z=z*(1-yd)+(np.polyval(p,np.arange(len(c))))*yd-.45*yd; z=nd.gaussian_filter1d(z,14,mode='nearest')
from grade36 import level
zo=z.copy(); z=level(np.arange(len(c)))*(1-yd)+z*yd; z=nd.gaussian_filter1d(z,8,mode='nearest')
print('len',len(c),'max grade %',100*abs(np.diff(z)).max(),'yard grade %',p[0]*100,'fill/cut',(z-g).min(),(z-g).max())
K=np.c_[c,z]
# ---- rectified 1949 mosaic with the small offset measured against the track removed
def warp2(f):
    im=cv2.imread(B+f'mvref/1949_s16_{f}_Morphett-Vale.jpg',0); T=np.array([[2,0,-E0*2],[0,-2,N1*2],[0,0,1.]])@Ms[f]; return cv2.warpPerspective(im,T,(nx*2,ny*2),flags=cv2.INTER_CUBIC)
a25,a24=warp2('f25'),warp2('f24')
sh=np.interp(np.arange(ny*2)/2,[N1-6110100,N1-6109950,N1-6109700],[4,4,8])*2; yy,xx=np.mgrid[0:ny*2,0:nx*2].astype(np.float32)
a25=cv2.remap(a25,(xx-sh[:,None]).astype(np.float32),yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); sp=int((274662-E0)*2); A=a25.copy(); A[:,:sp]=a24[:,:sp]
cv2.imwrite('mos.png',A)
# ---- fields (map metres, last six digits style E-270000,N-6100000)
P=lambda *q:np.int32([[int(e+270000-E0),int(N1-(n+6100000))] for e,n in q])
F=np.zeros((ny,nx),np.uint8)
def poly(v,*q): cv2.fillPoly(F,[P(*q)],v)
def line(v,wd,*q): cv2.polylines(F,[P(*q)],False,v,wd)
poly(1,(5015,10172),(5498,10212),(5535,9668),(5540,9640),(5012,9612),(5006,9640),(5040,9655),(5020,9850),(5016,9905),(5100,9912),(5118,9960),(5100,10078),(5010,10076))   # winery home vineyard, rows east-west
poly(1,(4998,9604),(5538,9634),(5552,9350),(5100,9430),(5010,9470))
poly(1,(4958,10212),(5495,10246),(5480,10455),(5330,10480),(4938,10445))
poly(2,(4688,10042),(4905,10052),(4927,9800),(4958,9605),(4870,9602),(4800,9750),(4760,9870),(4640,9950))                  # west of line, rows north-south
poly(2,(4604,9960),(4632,9950),(4745,9862),(4785,9745),(4848,9604),(4620,9590)); poly(1,(4362,9930),(4440,9935),(4595,9915),(4605,9600),(4385,9580))
poly(2,(4702,9565),(4808,9570),(4818,9440),(4712,9432)); poly(1,(4415,9535),(4690,9558),(4708,9290),(4428,9290)); poly(2,(4900,9530),(4975,9535),(4975,9400),(4900,9470)); poly(2,(4722,9290),(4990,9305),(5000,9150),(4735,9130))
poly(6,(4430,9270),(4705,9285),(4722,9140),(4440,9125)); poly(6,(4440,11330),(4620,11340),(4615,11265),(4437,11250))
poly(7,(4060,11290),(4232,11300),(4262,10850),(4062,10845)); poly(7,(4350,11290),(4395,11290),(4425,10760),(4420,10470),(4380,10470),(4400,10760))
poly(6,(4590,10142),(4672,10146),(4672,10052),(4600,10050)); poly(6,(4755,10150),(4878,10160),(4880,10065),(4760,10060)); 
# roads
line(3,9,(4000,11302),(4234,11314),(4860,11372),(5430,11420),(5700,11440)); line(3,9,(4000,10126),(4334,10140),(4700,10166),(4950,10186),(5522,10230),(5700,10240)); line(3,7,(4392,9560),(4700,9582),(4980,9604),(5540,9636)); line(3,8,(5429,11420),(5520,10230),(5608,9060))
line(3,9,(4880,9026),(4955,9046),(4990,9062),(5040,9064),(5075,9060),(5110,9046),(5200,9034)); line(3,9,(4437,9046),(4440,8985)); line(3,15,(4205,11600),(4234,11314),(4334,10140),(4440,9050)); line(4,7,(4205,11600),(4234,11314),(4334,10140),(4440,9050))
line(3,7,(4362,10540),(4362,10620),(4357,10715)); line(3,6,(4316,10540),(4395,10548)); line(3,6,(4292,10716),(4352,10722)); 
# winery and station yard
poly(5,(5000,10050),(5105,10055),(5115,9925),(5080,9918),(5010,9926),(4975,9990),(4978,10034),(4998,10036)); line(3,6,(4968,10182),(4969,10110),(4965,10050),(4968,10036)); line(3,5,(4998,10176),(4999,10040)); line(3,7,(4970,10036),(5000,10040),(5088,10046),(5098,10010))
poly(5,(4958,10050),(4972,10040),(4974,9985),(4990,9930),(4986,9880),(4978,9850),(4960,9850)); line(3,4,(4969,10036),(4976,9960),(4990,9905),(4994,9850))
for e,n,wd,dp in ((4376,10567,60,34),(4401,10715,50,24),(4342,10432,34,22),(4350,10350,40,34),(4295,10368,24,24),(4260,10730,26,20),(4262,10706,26,22),(4262,10555,30,24),(4240,10436,22,16),(4262,11258,30,60),(4410,11265,24,60),(4725,10118,26,50),(4785,10108,20,40),(4820,10145,20,26),(4896,10136,24,30),(4830,9410,34,44),(5005,9820,20,26),(4680,11268,30,30)): poly(5,(e-wd/2,n-dp/2),(e+wd/2,n-dp/2),(e+wd/2,n+dp/2),(e-wd/2,n+dp/2))
# ---- trees from the photograph
im=cv2.GaussianBlur(A,(0,0),1.6).astype(np.float32); med=cv2.resize(cv2.medianBlur(cv2.resize(A,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),41),(nx*2,ny*2)).astype(np.float32)
op=nd.grey_closing(im,footprint=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))   # removes vine rows and thin lines
mk=(med-op>26)&(op<112)
ex=np.zeros((ny,nx),np.uint8)
def exc(*q): cv2.fillPoly(ex,[P(*q)],1)
exc((5001,10048),(5125,10048),(5125,9925),(5010,9925)); exc((5055,10048),(5120,10048),(5120,10085),(5050,10085)); exc((4966,10010),(5010,10010),(5010,9985),(4966,9985)); exc((4908,10172),(4926,10172),(4950,10000),(4938,9992),(4928,10060)); exc((4640,10048),(4700,10020),(4815,9975),(4790,9965),(4600,9990),(4596,10048)); exc((4370,10060),(4440,10060),(4440,10000),(4385,10000))
f2=cv2.resize(F,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST); mk&=cv2.resize(ex,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST)==0
mk=nd.binary_opening(mk,iterations=2); lab,n=nd.label(mk); ar=nd.sum(mk,lab,np.arange(n+1)); inv=nd.mean(np.isin(f2,(1,2)),lab,np.arange(n+1)); mk&=~((inv[lab]>.8)&(ar[lab]<260))
D=nd.distance_transform_edt(mk)/2; Ds=nd.gaussian_filter(D,1.2); pk=(Ds==nd.maximum_filter(Ds,size=17))&(D>1.5); yy_,xx_=np.where(pk); rr=D[pk]
tr=np.c_[xx_/2.,ny-yy_/2.,rr]; dt,_=cKDTree(K[:,:2]).query(tr[:,:2]); tr=tr[dt>6.5]; print('trees',len(tr),'radius',np.percentile(tr[:,2],[10,50,90]))
v=cv2.cvtColor(A,cv2.COLOR_GRAY2BGR)
for x,y,q in tr: cv2.circle(v,(int(x*2),int((ny-y)*2)),int(q*2)+1,(0,255,255),1)
col=np.array([[0,0,0],[0,200,0],[200,200,0],[0,160,255],[255,60,60],[60,60,255],[200,0,200],[255,255,255]],np.uint8)[f2]; v=np.where(f2[...,None]>0,(v*.75+col*.25).astype(np.uint8),v); cv2.polylines(v,[np.int32(np.c_[c[:,0]*2,(ny-c[:,1])*2])],0,(0,0,255),1)
cv2.imwrite('mv.jpg',cv2.resize(v,None,fx=.38,fy=.38,interpolation=cv2.INTER_AREA)); np.savez('mv.npz',tr=tr,F=F,K=K)

# ---- buildings: [type, E, N, size east-west, size north-south, wall height, front side]
BL=[('hall',4386,10667,22,11,4.6,'W'),('church',4391,10628,21,9,5.2,'W'),('hotel',4330,10571,34,13,3.6,'W'),('shed',4391,10584,13,26,3.4,'W'),('house',4265,10554,15,13,3,'E'),('house',4286,10530,13,10,3,'E'),('house',4243,10436,13,12,3,'E'),
 ('shop',4291,10381,16,11,3.4,'E'),('house',4297,10358,14,11,3,'E'),('shed',4369,10368,26,8,3,'S'),('emuhotel',4356,10346,20,15,3.8,'W'),('shed',4350,10329,14,7,2.8,'N'),('house',4339,10433,12,9,3,'W'),('shed',4369,10422,5,12,2.6,'W'),
 ('house',4317,11070,24,11,3.2,'W'),('house',4317,10789,12,12,3,'W'),('house',4257,10740,16,12,3,'E'),('house',4260,10709,16,13,3,'E'),('house',4364,10743,12,9,3,'S'),('shed',4388,10737,8,11,2.8,'S'),('shed',4406,10716,28,11,3.6,'S'),('shed',4346,10714,6,6,2.4,'E'),('house',4269,11061,12,8,2.8,'W'),
 ('shop',4255,11260,14,20,3.4,'W'),('house',4265,11223,11,11,3,'W'),('house',4295,11200,9,11,2.8,'W'),('shop',4252,11296,18,10,3.4,'W'),('shed',4301,11294,9,8,2.6,'S'),('house',4413,11267,11,13,3,'N'),('house',4405,11312,13,11,3,'N'),('house',4682,11269,11,13,3,'N'),('house',4784,11325,13,10,3,'N'),
 ('house',4652,10132,11,15,3,'N'),('house',4727,10138,15,13,3.2,'N'),('shed',4725,10112,11,18,3,'E'),('house',4786,10112,12,13,3,'N'),('shed',4786,10098,8,8,2.6,'N'),('house',4821,10146,13,15,3,'N'),('house',4898,10138,14,12,3,'N'),('house',4832,9417,14,12,3,'E'),('shed',4828,9396,12,9,3,'E'),
 ('house',5004,9822,13,11,3.2,'W'),('house',5478,9668,15,12,3,'E'),('shed',5490,9640,18,9,3.4,'S'),('house',5434,11300,13,11,3,'E'),('house',5440,11200,12,11,3,'E'),('house',5436,11125,14,10,3,'E'),('house',5447,10925,12,11,3,'E')]
bl=[[t,round(e+270000-E0,1),round(n+6100000-N0,1),w,d,h,f] for t,e,n,w,d,h,f in BL]
# ---- ground
ti=cKDTree(K[:,:2]); dT,i=ti.query(np.c_[X.ravel(),Y.ravel()]); dT=dT.reshape(H.shape).astype(np.float32); bed=K[i,2].reshape(H.shape).astype(np.float32)
S14=nd.gaussian_filter(H,14); S5=nd.gaussian_filter(H,4)
ck=np.zeros((ny,nx),np.uint8); cv2.fillPoly(ck,[P((4000,10420),(4340,10290),(4620,10330),(4800,10480),(4900,10560),(5200,10590),(5700,10470),(5700,10760),(5300,10760),(5000,10745),(4880,10760),(4620,10470),(4340,10400),(4000,10500))],1)
cv2.fillPoly(ck,[P((4985,9330),(5150,9270),(5400,9080),(5700,9050),(5700,9200),(5400,9250),(5200,9330),(5000,9400))],1)
kp=nd.gaussian_filter(np.clip((S14-H-.35)/.5,0,1)*ck,1.5); w=np.clip((dT-26)/22,0,1)*(1-kp); base_=S14; H=H*(1-w)+base_*w
H=np.where((dT>14)&(dT<=48)&(ck==0),H*.35+S5*.65,H)
ec=np.zeros((ny,nx),np.uint8); q=[(4362,10040),(4440,9990),(4598,9962),(4671,9903),(4750,9863),(4770,9790),(4842,9665),(4862,9587),(4908,9403),(4990,9305),(5050,9258)]; cv2.polylines(ec,[P(*q)],False,1,1)
de=nd.distance_transform_edt(ec==0)+nd.gaussian_filter(np.random.default_rng(3).standard_normal(H.shape),5)*9; H-=1.25*np.exp(-(de/2.6)**2)*(dT>12)
yS,yN=6109770-N0,6110150-N0; along=Y; ofw=(X-LE(Y+N0))*-1    # + = west of line
w=np.clip((5.2-dT)/1.8,0,1); w=w*w*(3-2*w); H=H*(1-w)+(bed-.12)*w
fill=bed-.12-np.maximum(0,dT-3.4)/1.6; m=(fill>H)&(dT<18); H[m]=fill[m]
cut=bed-.12+np.maximum(0,dT-4.2)*.9; m=(H>cut)&(dT<16)&(Y<740); H[m]=cut[m]
r_=np.hypot(X-1038.5,Y-13.); w=np.clip((34-r_)/26,0,1)*(dT>1.7)*np.clip(1-abs(Y-13-(X-1038)*.0)/9,0,1); w=w*w*(3-2*w); H=H*(1-w)+(bed+.36)*w
def blend(o0,o1,e,a0,a1,ea,lev):
    global H
    q=np.minimum(np.clip((ofw-(o0-e))/e,0,1)*np.clip(((o1+e)-ofw)/e,0,1),np.clip((Y-(a0-ea))/ea,0,1)*np.clip(((a1+ea)-Y)/ea,0,1)); q=q*q*(3-2*q); H=H*(1-q)+lev*q
n_=lambda v:v+6100000-N0
blend(-17,2.4,9,n_(9800),n_(10110),40,bed+.25); PT=.503+.87
blend(2.6,7.4,.9,n_(9872),n_(9955),1.2,bed+PT-.35); blend(-108,-24,14,n_(9905),n_(10085),18,float(np.median(bed[(Y>n_(9950))&(Y<n_(10000))&(dT<2)]))+.55)
dd=np.where((ofw>1.6)&(ofw<7.6)&(Y>n_(9866))&(Y<n_(9966)),1.,dT); cr=np.minimum(np.clip((ofw+20)/5,0,1),np.clip((9-ofw)/4,0,1))*np.clip((Y-n_(9790))/25,0,1)*np.clip((n_(10110)-Y)/25,0,1)
rng=np.random.default_rng(5); ns=nd.gaussian_filter(rng.standard_normal((ny//2,nx//2)),4); ns/=ns.std(); ns=cv2.resize(ns.astype(np.float32),(nx,ny)); dd=np.where(cr>0,np.minimum(dd,99*(1-cr)+cr*np.clip(3.4+ns*.8,2.,5.2)),dd)
from scipy.optimize import fsolve
RT,TH=fsolve(lambda q:[q[0]*(1-math.cos(q[1]))+8*math.sin(q[1])-11.5,q[0]*math.sin(q[1])+8*math.cos(q[1])-47],[90,.45]); print('turntable lead R',RT,'angle',math.degrees(TH))
st=float(np.interp(-n_(9850),-K[:,1],np.arange(len(K)))); p0=np.array([np.interp(st,np.arange(len(K)),K[:,0]),n_(9850)]); d0=K[int(st)+4,:2]-K[int(st)-4,:2]; d0/=np.hypot(*d0); w0=np.array([d0[1],-d0[0]]); w0=w0 if w0[0]<0 else -w0
def spur(u):
    a=min(u,RT*TH)/RT; f,l=RT*math.sin(a),RT*(1-math.cos(a)); e=max(0,u-RT*TH); return p0+d0*(f+e*math.cos(TH))+w0*(l+e*math.sin(TH))
SP=np.array([spur(u) for u in np.arange(0,RT*TH+15,.5)]); TC=spur(RT*TH+8); zt=float(np.interp(st,np.arange(len(K)),K[:,2])); ds,_=cKDTree(SP).query(np.c_[X.ravel(),Y.ravel()]); ds=ds.reshape(H.shape); dc=np.hypot(X-TC[0],Y-TC[1])
print('table centre E,N',TC+[E0,N0],'ground there',smp(H,*TC),'track',zt)
q=np.clip((13-np.minimum(ds+3,dc))/7,0,1)*(dT>1.8); q=q*q*(3-2*q); H=H*(1-q)+(zt+.25)*q; H=np.where(dc<7.7,zt-1.7,H).astype(np.float32); dd=np.minimum(np.minimum(dd,np.maximum(1.2,(dc-8.6)*1.9+1.2+ns*.5)),np.maximum(ds,1.)).astype(np.float32)
base=float(math.floor(H.min()))-1; print('H',H.min(),H.max(),'fill/cut now',(K[:,2]-smp(H,K[:,0],K[:,1])).max())
# ---- light, with building masses included
Hb=H.copy()
def mass(e,n,w,d,h,a=.08):
    b=cv2.boxPoints(((float(e),float(ny-n)),(float(w),float(d)),-math.degrees(a))); m=np.zeros((ny,nx),np.uint8); cv2.fillPoly(m,[np.int32(b)],1); g=float(smp(H,e,n)[0]); Hb[m>0]=np.maximum(Hb[m>0],g+h)
for t,e,n,w,d,h,f in bl: mass(e,n,w,d,h+1.6)
WO=np.array([275003-E0,6110030-N0]); ca,sa=math.cos(.0846),math.sin(.0846); wl=lambda x,z:WO+np.array([x*ca+z*sa,x*sa-z*ca])
for x0,x1,z0,z1,h in [(0,80,0,16.6,7),(0,44,16.6,50,7),(0,73,50,100,7),(12,19,23,30,14.5),(52,62,26,36,12),(64.5,67.5,38.5,41.5,24),(-28,-4,34,44,5.5),(-28,-4,20,30,5),(82,97,62,100,6),(98,106,46,54,9),(58,88,-38,-21,6),(10,27,-34,-19,4)]: q=wl((x0+x1)/2,(z0+z1)/2); mass(q[0],q[1],x1-x0,z1-z0,h,.0846)
alt=math.radians(48); az=math.radians(273); sx,sy,sz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
def shift(a,dx,dy): return cv2.warpAffine(a,np.float32([[1,0,-dx],[0,1,-dy]]),(nx,ny),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
Hb=Hb.astype(np.float32); H=H.astype(np.float32); vis=np.full(H.shape,9.,np.float32)
for s in np.r_[np.arange(1,20,1),np.arange(20,60,2)]: vis=np.minimum(vis,(H+s*sz/math.cos(alt)-shift(Hb,sx/math.cos(alt)*s,-sy/math.cos(alt)*s))/(0.12*s+0.25))
sun=cv2.GaussianBlur(np.clip(vis+.5,0,1),(0,0),.7); ao=np.zeros_like(H)
for k in range(16):
    a=k*math.pi/8; hz=np.zeros_like(H)
    for s in (1.5,3,5,8,13,20,32): hz=np.maximum(hz,(shift(H,math.cos(a)*s,math.sin(a)*s)-H)/s)
    ao+=1/(1+hz*hz)
ao/=16; q=np.round((H-base)*200).astype(np.uint16); far=dT>60; q[far]=(q[far]+4)//8*8
cv2.imwrite(O+'height.png',np.dstack([np.clip(np.where(dd>25.5,25.5,dd)*10,0,255).astype(np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
cv2.imwrite(O+'light.webp',np.dstack([np.zeros_like(q,np.uint8),(sun*255).astype(np.uint8),(ao*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(O+'fields.png',cv2.cvtColor(F*30,cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_PNG_COMPRESSION,9])
# ---- tree species by setting: creek line, planted rows, gardens, paddock. Heights follow crown size.
hgt=[17,14,11,7,3.6,13,4.2]; crn=[7.,5.,3.9,2.5,1.5,3.6,2.1]; trees=[]
dc=nd.distance_transform_edt(~((S14-smp(H,X.ravel(),Y.ravel()).reshape(H.shape)>.45)&(ck>0))); 
bxy=np.array([[b[1],b[2]] for b in bl]); bt=cKDTree(bxy)
rgn=lambda x,y,q:cv2.pointPolygonTest(P(*q).astype(np.float32),(float(x),float(ny-y)),False)>0
for x,y,q in tr:
    a,b=int(ny-y),int(x); e,n=x+E0-270000,y+N0-6100000
    if F[min(a,ny-1),min(b,nx-1)] in (3,4) and q<2.2: continue
    if any(abs(x-u[1])<u[3]/2+.5 and abs(y-u[2])<u[4]/2+.5 for u in bl): continue
    of=float(LE(n+6100000)-x)
    if np.hypot(*(np.array([x,y])-TC))<13 or np.hypot(*(SP-[x,y]).T).min()<6: continue
    if -20<of<(15 if n>9958 else 10) and 9855<n<10012: continue
    west=4900<e<4925 and 9985<n<10155; ave=4984<e<5016 and 9850<n<10180
    if west: k=5 if int(n/9)%2 else 1
    elif ave: k=5 if n<9930 else 4
    elif dc[min(a,ny-1),min(b,nx-1)]<16: k=0 if q>2.6 else rng.choice([1,2])
    elif 4262<e<4340 and 10995<n<11095: k=5
    elif bt.query([x,y])[0]<40: k=rng.choice([5,1,6,4,3],p=[.3,.2,.2,.2,.1])
    elif abs(e-(4234+(11314-n)*.0855))<16 or min(abs(n-(11314+(e-4234)*.0887)),abs(n-(10140+(e-4334)*.075)))<16: k=rng.choice([1,2,5],p=[.45,.3,.25])
    else: k=rng.choice([1,2,3,4],p=[.3,.4,.15,.15])
    s=float(np.clip(q/crn[k],.5,1.3)); trees.append([int(k),round(float(x),1),round(float(y),1),round(s,2),0])
for (e0,n0,e1,n1,g) in ((4606,10056,4670,10140,8),(4764,10066,4808,10092,8),(4838,10066,4878,10120,8),(4712,9358,4800,9402,8),(4852,9306,4918,9350,8)):
    for e in np.arange(e0,e1,g):
        for n in np.arange(n0,n1,g):
            if rng.random()<.9: trees.append([6,round(float(e+270000-E0+rng.normal(0,.3)),1),round(float(n+6100000-N0+rng.normal(0,.3)),1),round(float(rng.uniform(.75,1.1)),2),0])
print('placed',len(trees),np.bincount([t[0] for t in trees]))
S=lambda n:round(float(np.interp(-(n+6100000-N0),-K[:,1],np.arange(len(K)))),1); s0=S(9955)
KE=K[K[:,1]>1.]
fence=dict(E=[[S(11560),20],[S(11378),20],None,[S(11364),20],[S(10860),20],[S(10192),20],None,[S(9860),20],[S(9612),20],None,[S(9596),20],[S(9250),20],[S(9068),18],None],
 W=[[S(11560),20],[S(11378),20],None,[S(11364),20],[S(10860),21],[S(10520),20],[S(10192),20],None,[S(9960),33],[S(9655),33],[S(9640),17],[S(9612),17],None,[S(9596),17],[S(9250),18],[S(9068),18],None])
json.dump(dict(nx=nx,ny=ny,E0=E0,N0=N0,base=base,fence=fence,pole=[[S(11560),S(10190),14],[S(9770),S(9075),13]],sun=[sx,sz,-sy],region=dict(nx=280,ny=360,step=75,x0=265000+37.5-E0,y0=6120000-37.5-N0),trees=trees,fields=1,bld=bl,winery=[float(WO[0]),float(WO[1])],
  station=dict(s=s0,name='morphett',start=s0-2,tt=dict(s=round(st,2),R=round(float(RT),3),th=round(float(TH),5),e=8,r=6.71),yard=[S(10165),S(9770)],poles=[S(10190),S(9760)],sid=[dict(a=S(10105),b=S(9745),o0=0,o1=-4.0,t=40,r=1,y=-.012),dict(a=S(10062),b=S(9812),o0=-4.0,o1=-8.2,t=30,r=0,y=-.024)]),
  track=[[round(float(a),2),round(float(b),2),round(float(d),3)] for a,b,d in KE[::2]]),open(O+'scene.json','w'),separators=(',',':'))
r=np.nanmean(R.reshape(360,3,280,3).transpose(0,2,1,3).reshape(360,280,9),2); nan=np.isnan(r); lab,n=nd.label(nan); sea=np.isin(lab,np.unique(lab[:,0][lab[:,0]>0])); idx=nd.distance_transform_edt(nan,return_distances=False,return_indices=True); r=r[tuple(idx)]; j0=int(26000/75)-1; sea[j0:]=sea[j0-1]; r[sea]=-8; r[(r<.3)&~sea]=.3
q=np.round((r+20)*100).astype(np.uint16); cv2.imwrite(O+'region.png',np.dstack([np.zeros(q.shape,np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]))
import os; print({f:os.path.getsize(O+f) for f in os.listdir(O)},'s0',s0,'len',len(K))
gy,gx=np.gradient(H); v=np.clip(.55+(gx+gy)*-1.2,0,1)*255; cv2.imwrite('mh.jpg',cv2.resize(v.astype(np.uint8),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
