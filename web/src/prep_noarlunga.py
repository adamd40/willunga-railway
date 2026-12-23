# Korro to Noarlunga section: E271300-274100 N6104200-6106400. 1 m LiDAR; fields, trees, roads and buildings from 1949 SA Government frames 16/5 and 16/6
import sys;sys.path[:0]=['..','../h']
import numpy as np,cv2,math,json,os
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from nv import *
from mosn import mosaic,trk
from grade36 import level
O='/home/claude/pr/site/n/';os.makedirs(O,exist_ok=True); H=H.astype(np.float32)
Y,X=np.mgrid[0:ny,0:nx];X=(X+.5).astype(np.float32);Y=(ny-Y-.5).astype(np.float32)
smp=lambda A,x,y:nd.map_coordinates(A,[ny-np.atleast_1d(y)-.5,np.atleast_1d(x)-.5],order=1,mode='nearest')
Mj=json.load(open('../site/m/scene.json'));Hj=json.load(open('../site/h/scene.json'))
le=lambda D:np.hypot(*np.diff(np.array(D['track'])[:,:2],axis=0).T).sum(); S0=le(Mj)+le(Hj); q=np.array(Hj['track'])[-1]+[273550-E0,6106400-N0,0]
def res(c,ds):
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];s=np.arange(0,L[-1],ds);return np.c_[np.interp(s,L,c[:,0]),np.interp(s,L,c[:,1])]
c=res(trk()-[E0,N0],1.);c=nd.gaussian_filter1d(c,14,axis=0,mode='nearest');c=c[c[:,1]<q[1]-.5];L=np.arange(len(c));d=q[:2]-c[0];f=np.clip(1-L/120,0,1);f=f*f*(3-2*f);c=c+d*f[:,None];c=res(np.vstack([q[:2],c]),1.)
s=np.arange(len(c));z=level(S0+s);z[:20]+=(q[2]-z[0])*np.linspace(1,0,20);K=np.c_[c,z];n=c[:,1]+N0-6100000;e_=c[:,0]+E0-270000
kt=cKDTree(c);at=lambda e,v:float(kt.query([e+270000-E0,v+6100000-N0])[1])
mid=at(2079.2,4770.1);BA,BB=mid-34.5,mid+34.5;print('bridge',BA,BB,'z',z[int(BA)],z[int(BB)],'len',len(c))
# ---- mosaic, with the drift in the far north-east corner taken out
A=mosaic();yy,xx=np.mgrid[0:ny*2,0:nx*2].astype(np.float32);k=np.interp(xx/2+E0-270000,[3620,3960],[0,24]).astype(np.float32);A=cv2.remap(A,xx+k*.6*2,yy+k*.8*2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);cv2.imwrite('mosn.png',A)
P=lambda *q:np.int32([[int(e+270000-E0),int(N1-(v+6100000))] for e,v in q]);F=np.zeros((ny,nx),np.uint8)
def poly(v,*q): cv2.fillPoly(F,[P(*q)],v)
def line(v,wd,*q): cv2.polylines(F,[P(*q)],False,v,wd)
poly(6,(3065,5655),(3200,5765),(3315,5715),(3260,5590),(3100,5520));poly(6,(3385,6140),(3490,6165),(3500,6090),(3420,6060));poly(6,(3420,6190),(3500,6200),(3495,6170),(3420,6165));poly(6,(1440,5660),(1720,5670),(1715,5615),(1450,5600));poly(7,(1890,6260),(2180,6300),(2200,6160),(1880,6130));poly(7,(2280,6170),(2370,6175),(2385,5920),(2200,5900))
poly(6,(1770,4420),(1860,4425),(1990,4200),(1890,4200)); poly(7,(1945,5290),(2190,5300),(2200,5000),(2100,4800),(1940,5000));poly(7,(2245,5340),(2440,5350),(2475,4990),(2430,4710),(2250,4700),(2260,5000));poly(7,(3690,5640),(4000,5640),(3990,5500),(3700,5480));poly(7,(3790,5270),(3960,5110),(4060,5300),(4040,5500))
SR=[(3985,6402),(3925,6310),(3860,6232),(3790,6176),(3700,6126),(3600,6076),(3540,6047),(3460,6016),(3410,5982),(3330,5900),(3200,5762),(3060,5630),(2960,5500),(2840,5345),(2750,5240),(2640,5110),(2490,4960),(2440,4820),(2400,4690),(2378,4600),(2392,4530),(2440,4440),(2520,4350),(2600,4290),(2640,4200)]
OR=[(2355,6402),(2370,6200),(2385,6000),(2405,5750),(2425,5620),(2438,5494),(2455,5314),(2480,5000),(2500,4900),(2512,4736),(2522,4560),(2545,4350),(2620,4240)]
line(3,8,*OR);line(3,8,(2455,5314),(2700,5345),(3100,5400),(3560,5470),(4000,5505),(4100,5515));line(3,6,(2840,5345),(2800,5250),(2680,5000),(2530,4765));line(3,7,(2512,4736),(2800,4775),(3200,4810),(3400,4870),(3560,5010),(3780,5300),(4000,5500),(4100,5590))
line(3,8,(1290,5000),(1322,4412),(1500,4432),(1640,4452),(1705,4456),(1760,4392),(1905,4245),(1950,4200));line(3,5,(1300,4882),(1600,4912),(1700,4938),(1870,4948));line(3,6,(3768,6235),(3700,6205),(3640,6172),(3575,6122),(3566,6085),(3556,6055));line(3,5,(3745,6240),(3760,6222),(3785,6188));line(3,5,(2160,5835),(2230,5825),(2330,5755),(2403,5705))
line(3,5,(1705,4460),(1735,4500),(1775,4520),(1850,4567),(1900,4605)); line(3,12,*SR);line(4,6,*SR)
poly(5,(2115,5870),(2170,5870),(2175,5820),(2115,5818));poly(5,(2445,5368),(2505,5372),(2505,5325),(2450,5322));poly(5,(3115,5395),(3190,5385),(3185,5270),(3115,5260));poly(5,(2630,5125),(2700,5140),(2710,5080),(2650,5060))
BL=[('house',2138,5848,15,12,3.2,'S'),('shed',2120,5828,14,8,3,'S'),('shed',2166,5842,10,16,3.2,'W'),('house',2478,5350,13,11,3,'W'),('shed',2462,5336,9,7,2.7,'W'),('house',3150,5376,16,13,3.2,'S'),('shed',3142,5338,12,20,3.6,'E'),('shed',3166,5352,10,8,3,'S'),('house',2668,5118,13,11,3,'S'),('shed',2688,5122,14,8,3.2,'S'),('shed',2676,5090,18,9,3.2,'S'),('house',2690,4732,12,10,3,'N'),('house',3218,5748,11,10,3,'W'),('house',2790,6004,22,8,3.2,'S'),('house',1505,4402,13,11,3,'N'),('shed',1522,4396,9,7,2.7,'N'),('shed',1345,4866,14,8,3,'S'),('house',2630,4262,13,11,3,'W')]
bl=[[a,round(e+270000-E0,1),round(v+6100000-N0,1),w,dd,h,fr] for a,e,v,w,dd,h,fr in BL]
# ---- river
RV=[(1880,6420),(1790,6230),(1700,6080),(1640,5960),(1650,5830),(1720,5680),(1800,5560),(1870,5430),(1890,5250),(1880,5100),(1900,4980),(1960,4900),(2075,4770),(2200,4620),(2330,4480),(2450,4380),(2500,4180)]
rm=np.zeros((ny,nx),np.uint8);cv2.polylines(rm,[P(*RV)],False,1,170);nn_=Y+N0-6100000;wat=(H<np.interp(nn_,[4380,4600],[.95,.42]))&(rm>0)&((nn_>4640)|(cv2.polylines(np.zeros((ny,nx),np.uint8),[P(*RV)],False,1,90)>0));wat=nd.binary_opening(wat,iterations=2);dw=nd.distance_transform_edt(wat);dl=nd.distance_transform_edt(~wat)
# ---- trees
im=cv2.GaussianBlur(A,(0,0),1.4).astype(np.float32);med=cv2.resize(cv2.medianBlur(cv2.resize(A,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),41),(nx*2,ny*2)).astype(np.float32);op=nd.grey_closing(im,footprint=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
mk=(med-op>19)&(op<118);ex=np.zeros((ny,nx),np.uint8)
def bx(a,b,c_,d): cv2.fillPoly(ex,[P((a,c_),(b,c_),(b,d),(a,d))],1)
bx(1800,1960,4720,4960);bx(2100,2700,4640,4700);bx(1300,1760,4200,4380);bx(2230,2300,6180,6320);bx(2690,3080,4270,4500);bx(1300,1460,6180,6400);bx(1290,2650,6240,6400);bx(2330,2420,4390,4500)
f2=cv2.resize(F,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST);w2=cv2.resize(nd.binary_dilation(wat,iterations=5).astype(np.uint8),(nx*2,ny*2),interpolation=cv2.INTER_NEAREST)
mk&=(cv2.resize(ex,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST)==0)&(w2==0)&(f2!=4)&(A>4);mk=nd.binary_opening(mk,iterations=1)
Dt=nd.distance_transform_edt(mk)/2;Dg=nd.gaussian_filter(Dt,1.1);pk=(Dg==nd.maximum_filter(Dg,size=15))&(Dt>1.5);lb,k_=nd.label(pk,np.ones((3,3)));cc=np.array(nd.center_of_mass(pk,lb,np.arange(1,k_+1))).round().astype(int);tr=np.c_[cc[:,1]/2.,ny-cc[:,0]/2.,np.maximum(Dt[cc[:,0],cc[:,1]],1.5)]
dt,_=kt.query(tr[:,:2]);tr=tr[dt>7]
v=cv2.cvtColor(A,cv2.COLOR_GRAY2BGR)
for x,y,r_ in tr: cv2.circle(v,(int(x*2),int((ny-y)*2)),int(r_*2)+1,(0,255,255),1)
col=np.array([[0,0,0],[0,200,0],[200,200,0],[0,160,255],[255,60,60],[60,60,255],[200,0,200],[255,255,255]],np.uint8)[f2];v=np.where(f2[...,None]>0,(v*.7+col*.3).astype(np.uint8),v);v[w2>0]=(v[w2>0]*.6+np.array([90,60,0])).clip(0,255)
for b in bl: cv2.rectangle(v,(int((b[1]-b[3]/2)*2),int((ny-b[2]-b[4]/2)*2)),(int((b[1]+b[3]/2)*2),int((ny-b[2]+b[4]/2)*2)),(0,0,255),2)
cv2.polylines(v,[np.int32(np.c_[c[:,0]*2,(ny-c[:,1])*2])],0,(0,0,255),2);cv2.imwrite('chkn.jpg',cv2.resize(v,None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA));print('trees',len(tr))
# ---- ground
dT,i=kt.query(np.c_[X.ravel(),Y.ravel()]);dT=dT.reshape(H.shape).astype(np.float32);js=i.reshape(H.shape).astype(np.float32);bed=z[i].reshape(H.shape).astype(np.float32)
tn=np.gradient(c,axis=0);tn/=np.hypot(*tn.T)[:,None];wv=np.c_[tn[:,1],-tn[:,0]]     # right-hand side heading for Willunga = west side
ofw=((X-c[i.reshape(H.shape),0])*wv[i.reshape(H.shape),0]+(Y-c[i.reshape(H.shape),1])*wv[i.reshape(H.shape),1])
bad=np.zeros((ny,nx),np.uint8)
for w,q_ in ((130,[(2960,6420),(2985,6200),(3030,6000),(3085,5850),(3110,5740)]),(90,[(3960,6400),(3880,6290),(3700,6130),(3500,6010),(3300,5900),(3110,5760),(2900,5560),(2750,5390),(2600,5220),(2450,5060),(2330,4870),(2250,4700),(2200,4610)]),(70,[(2140,4500),(2050,4330),(1980,4200)]),(150,[(2560,5260),(2620,5280)]),(60,[(3090,5870),(3400,5990)]),(120,[(2960,5640),(2990,5760)])): cv2.polylines(bad,[P(*q_)],False,1,w)
cv2.fillPoly(bad,[P((1300,4490),(1650,4490),(1770,4430),(1740,4200),(1300,4200))],1)
keepb=(dT<np.where((js>980)&(js<1240),9,17)); bad=(bad>0)&~keepb&(dl>25);w=(~bad).astype(np.float32);fl=np.zeros_like(H);got=np.zeros(H.shape,bool)
for sg in (8,20,45,90):
    a=cv2.GaussianBlur(H*w,(0,0),sg);b=cv2.GaussianBlur(w,(0,0),sg);u=(~got)&(b>.12);fl[u]=(a/np.maximum(b,1e-6))[u];got|=u
fl=np.where(got,fl,H);H=np.where(bad,cv2.GaussianBlur(np.where(bad,fl,H),(0,0),10),H).astype(np.float32)
S20=nd.gaussian_filter(H,18);S5=nd.gaussian_filter(H,4)
ck=np.zeros((ny,nx),np.uint8);cv2.polylines(ck,[P((3860,6420),(3760,6260),(3580,6250),(3530,6200),(3480,6160),(3300,6110),(3100,6060),(2980,6040),(2800,5960),(2640,5820),(2560,5790),(2400,5790),(2200,5870),(2050,5900),(1800,6050))],False,1,80);cv2.polylines(ck,[P((2560,4180),(2690,4380),(2760,4430),(2900,4420),(3100,4350),(3250,4430),(3350,4580),(3560,4650),(3700,4780),(3900,4850),(4100,4980))],False,1,170);cv2.fillPoly(ck,[P((2700,4470),(3300,4540),(4100,5060),(4100,4200),(2560,4200))],1)
kp=np.maximum(nd.gaussian_filter(ck.astype(np.float32),8),np.clip((70-dl)/25,0,1)).astype(np.float32);w=np.clip((dT-24)/22,0,1)*(1-kp);H=H*(1-w)+S20*w;H=np.where((dT>13)&(kp<.5),H*.35+S5*.65,H)
on=(js<BA-.5)|(js>BB+.5)       # not on the bridge
w=np.clip((5.2-dT)/1.8,0,1)*on;w=w*w*(3-2*w);H=H*(1-w)+(bed-.12)*w
fill=bed-.12-np.maximum(0,dT-3.4)/1.6;m=(fill>H)&(dT<22)&on;H[m]=fill[m];cut=bed-.12+np.maximum(0,dT-4.2)*.9;m=(H>cut)&(dT<18)&on;H[m]=cut[m]
def bl2(o0,o1,ea0,ea1,a0,a1,ea,lev):
    global H
    q=np.minimum(np.clip((ofw-(o0-ea0))/ea0,0,1)*np.clip(((o1+ea1)-ofw)/ea1,0,1),np.clip((js-(a0-ea))/ea,0,1)*np.clip(((a1+ea)-js)/ea,0,1));q=q*q*(3-2*q);H=H*(1-q)+lev*q
# station: platform on the west side, goods yard on the east, both on the wide bank still seen in the LiDAR
pc=at(1860,4597);p0,p1=pc-55.5,pc+55.5;print('platform',p0,p1,'E',e_[int(p0)],e_[int(p1)])
bl2(-20,3.4,6,.9,p0-30,p1+45,30,bed+.2);bl2(9.5,17,2,3,p0-10,p1+30,25,bed+.05);bl2(2.7,5.2,.9,3.5,p0,p1,1.2,bed+.503+.8)
# abutments: bank up to the back of the concrete
for a,sg in ((BA,-1),(BB,1)):
    u=(js-a)*sg;m=(u>.6)&(u<14)&(dT<14);H[m]=np.maximum(H[m],np.minimum(bed-.15,bed-.15-np.maximum(0,dT-3.3)/1.5)[m])
rd=np.isin(F,(3,4));Rb=nd.gaussian_filter(H,6);de=nd.distance_transform_edt(~rd);w=np.clip(1-de/6,0,1)*np.clip((dT-9)/8,0,1);H=H*(1-w)+Rb*w
CX=[('road',2438.5,5500),('farm',3565,6081),('farm',3768,6212),('road',1668,4452)];cs=[at(e,v) for _,e,v in CX]
for a in cs:
    r_=np.hypot(X-c[int(a),0],Y-c[int(a),1]);w=np.clip((34-r_)/26,0,1)*np.clip(1-de/4,0,1)*(dT>1.7);w=w*w*(3-2*w);H=H*(1-w)+(bed+.36)*w
# river bed below the water surface, banks as surveyed
dw=nd.distance_transform_edt(wat);H=np.where(wat,np.minimum(H,.12-np.minimum(dw*.28,1.6)),H).astype(np.float32)
hh=cv2.imread('../site/h/height.png');er=hh[-1,:,2].astype(np.float32)*256+hh[-1,:,1];er=er/200+Hj['base'];mx=np.arange(1800)+.5+273550-E0;xs=np.arange(nx)+.5;ov=xs>2250;dl_=np.zeros(nx,np.float32);dl_[ov]=np.interp(xs[ov],mx,er)-H[0,ov];dl_[~ov]=dl_[ov][0]*np.exp(-(2250-xs[~ov])/60);f=np.clip(1-(ny-Y)/90,0,1);f=f*f*(3-2*f);H=(H+dl_[None]*f*np.maximum(np.clip((dT-2.5)/5,0,1),(ny-Y)<1.2)).astype(np.float32);print('joint',abs(dl_).max())
rng=np.random.default_rng(12);ns=nd.gaussian_filter(rng.standard_normal((ny//2,nx//2)),4);ns/=ns.std();ns=cv2.resize(ns.astype(np.float32),(nx,ny));dd=dT.copy();yd=np.clip((ofw+18)/4,0,1)*np.clip((3-ofw)/3,0,1)*np.clip((js-p0+20)/20,0,1)*np.clip((p1+35-js)/20,0,1);dd=np.where(yd>0,np.minimum(dd,99*(1-yd)+yd*np.clip(4.1+ns*1.1,2.2,6.2)),dd);dd=np.where((dl<4)&~wat,np.minimum(dd,1.5+dl*.8),dd);dd=np.where(wat,1.5,dd)
er_=K[:,2]-smp(H,K[:,0],K[:,1]);m=(s<BA-2)|(s>BB+2);base=float(math.floor(H.min()))-1;print('H',H.min(),H.max(),'track above ground',er_[m].min(),er_[m].max(),n[m][er_[m].argmin()])
Hb=H.copy()
for a,e,v_,w_,d_,h,fr in bl:
    b=cv2.boxPoints(((float(e),float(ny-v_)),(float(w_),float(d_)),-4.6));m=np.zeros((ny,nx),np.uint8);cv2.fillPoly(m,[np.int32(b)],1);Hb[m>0]=np.maximum(Hb[m>0],float(smp(H,e,v_)[0])+h+1.6)
alt=math.radians(48);az=math.radians(273);sx,sy,sz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
def shift(a,dx,dy): return cv2.warpAffine(a,np.float32([[1,0,-dx],[0,1,-dy]]),(nx,ny),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
vis=np.full(H.shape,9.,np.float32)
for q_ in np.r_[np.arange(1,20,1),np.arange(20,60,2)]: vis=np.minimum(vis,(H+q_*sz/math.cos(alt)-shift(Hb,sx/math.cos(alt)*q_,-sy/math.cos(alt)*q_))/(0.12*q_+0.25))
sun=cv2.GaussianBlur(np.clip(vis+.5,0,1),(0,0),.7);ao=np.zeros_like(H)
for k in range(16):
    a=k*math.pi/8;hz=np.zeros_like(H)
    for q_ in (1.5,3,5,8,13,20,32): hz=np.maximum(hz,(shift(H,math.cos(a)*q_,math.sin(a)*q_)-H)/q_)
    ao+=1/(1+hz*hz)
ao/=16;Q=np.round((H-base)*200).astype(np.uint16);far=(dT>60)&((ny-Y)>3);Q[far]=(Q[far]+4)//8*8
cv2.imwrite(O+'height.png',np.dstack([np.clip(np.where(dd>25.5,25.5,np.maximum(dd,0))*10,0,255).astype(np.uint8),(Q&255).astype(np.uint8),(Q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9]);cv2.imwrite(O+'light.webp',np.dstack([np.zeros_like(Q,np.uint8),(sun*255).astype(np.uint8),(ao*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(O+'fields.png',cv2.cvtColor(F*30,cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_PNG_COMPRESSION,9])
# ---- species by setting. Kind 7 = sugar gum: the flat-topped trees beside the station and bridge in the 1963-69 photographs
crn=[7.,5.,3.9,2.5,1.5,3.6,2.1,4.6];trees=[];bt=cKDTree(np.array([[b[1],b[2]] for b in bl]));ckc=nd.gaussian_filter(ck.astype(np.float32),4)
def put(k,x,y,sc): trees.append([int(k),round(float(x),1),round(float(y),1),round(float(sc),2),0])
for x,y,r_ in tr:
    a,b=min(int(ny-y),ny-1),min(int(x),nx-1);e,v_=x+E0-270000,y+N0-6100000
    if F[a,b] in (3,4) and r_<2.4: continue
    if any(abs(x-u[1])<u[3]/2+.5 and abs(y-u[2])<u[4]/2+.5 for u in bl): continue
    of=float(ofw[a,b]);j=float(js[a,b])
    if p0-60<j<p1+90 and -22<of<16: continue
    if BA-20<j<BB+60 and abs(of)<20: continue
    if BB<j<p1+110 and 14<of<34: k=7
    elif F[a,b]==6 and 3000<e<3520: k=6
    elif 3400<e<3800 and 6080<v_<6400: k=5
    elif ckc[a,b]>.4 and v_<5100: k=rng.choice([0,1],p=[.75,.25])
    elif ckc[a,b]>.4: k=rng.choice([0,1,3],p=[.5,.3,.2])
    elif bt.query([x,y])[0]<45: k=rng.choice([5,1,7,6],p=[.5,.2,.2,.1])
    else: k=rng.choice([1,2,3,4],p=[.35,.35,.18,.12])
    put(k,x,y,np.clip(r_/crn[k],.5,1.3))
W=lambda j,o:c[int(j)]+wv[int(j)]*o
for j,o,sc in ((BB+13,17,1.08),(BB+17,20,1.0),(BB+22,15.5,.86)): put(7,*W(j,o),sc)          # the pair beside the bridge
print('placed',len(trees),np.bincount([u[0] for u in trees]))
Sg=lambda *q:[None if a is None else [round(float(a[0]),1),a[1]] for a in q]
fence=dict(E=Sg((8,15),(cs[2]-8,14),None,(cs[2]+8,14),(cs[1]-7,13),None,(cs[1]+7,12),(at(3300,5970),18),(cs[0]-8,18),None,(cs[0]+8,20),(at(2255,5350),25),(at(2226,5240),19),(at(2239,5010),17),(BA-9,17),None,(BB+9,20),(p0-40,21),(p1+60,20),(cs[3]-9,16),None,(cs[3]+9,15),(len(c)-10,15)),
 W=Sg((8,16),(cs[2]-8,20),None,(cs[2]+8,20),(cs[1]-7,16),None,(cs[1]+7,14),(at(3300,5970),18),(cs[0]-8,17),None,(cs[0]+8,17),(at(2255,5350),17),(at(2226,5240),18),(at(2239,5010),18),(BA-9,15),None,(BB+9,19),(p0-40,20),(p1+60,20),(cs[3]-9,18),None,(cs[3]+9,16),(len(c)-10,16)))
json.dump(dict(nx=nx,ny=ny,E0=E0,N0=N0,base=base,sun=Hj['sun'],trees=trees,fields=1,bld=bl,fence=fence,water=.25,bridge=[round(BA,2),round(BB,2)],pole=[[0,0,-9.5],[45,round(cs[2]-20,1),-9.5],[round(cs[2]+25,1),round(BA-9,1),9.5],[round(BB+22,1),round(p0-20,1),10.5],[round(p0+40,1),round(p1+40,1),13],[round(p1+95,1),len(c)-8,9.5]],
 station=dict(s=round(pc,1),name='noarlunga',p=[round(p0,1),round(p1,1)],yard=[round(p0-40,1),round(p1+60,1)],sid=[dict(a=round(p0-70,1),b=round(p1+75,1),o0=0,o1=-9.2,t=46,r=1,y=-.02)]),korro=[round(cs[0]-16,1)],cross=[[round(a,1),0 if b=='road' else 1] for a,(b,_,_) in zip(cs,CX)],
 track=[[round(float(a),2),round(float(b),2),round(float(d_),3)] for a,b,d_ in K[::2]]),open(O+'scene.json','w'),separators=(',',':'))
