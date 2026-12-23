# Hackham section: E273550-275350 N6106400-6109050. 1 m LiDAR; fields, trees, roads, buildings from 1949 SA Government frames 4/51 and 4/43
import numpy as np,cv2,math,json,os
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from geoh import *
from v3 import tr
O='/home/claude/pr/site/h/'; os.makedirs(O,exist_ok=True)
H=np.load(B+'blender/build/hackham_dem_full.npy').astype(np.float32)
Y,X=np.mgrid[0:ny,0:nx]; X=(X+.5).astype(np.float32); Y=(ny-Y-.5).astype(np.float32)
smp=lambda A,x,y:nd.map_coordinates(A,[ny-np.atleast_1d(y)-.5,np.atleast_1d(x)-.5],order=1,mode='nearest')
M=json.load(open('../site/m/scene.json')); Mt=np.array(M['track'])+[274000-E0,6109050-N0,0]
# ---- track, starting exactly where the Morphett Vale track ends
def res(c,ds):
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; s=np.arange(0,L[-1],ds); return np.c_[np.interp(s,L,c[:,0]),np.interp(s,L,c[:,1])]
t=tr()-[E0,N0]; c=res(t,1.); c=nd.gaussian_filter1d(c,16,axis=0,mode='nearest'); q=Mt[-1,:2]
c=c[c[:,1]<q[1]-.5]; L=np.arange(len(c)); d=q-c[0]; f=np.clip(1-L/120,0,1); f=f*f*(3-2*f); c=c+d*f[:,None]; c=np.vstack([q,c]); c=c[c[:,1]>-60]; c=res(c,1.)
n=c[:,1]+N0-6100000
g=np.max([smp(nd.uniform_filter(H,3),c[:,0]+a,c[:,1]) for a in (-2,0,2)],0) ; g2=smp(nd.uniform_filter(H,3),c[:,0],c[:,1])
g=np.where(n>8060,g2,g); ok=~(((n<8062)&(n>7950))|((n<7565)&(n>7475))|((n<7405)&(n>7120)))
s=np.arange(len(c)); z=np.interp(s,s[ok],g[ok]); a_=int(np.argmin(abs(n-7745))); b_=int(np.argmin(abs(n-7436))); c_=int(np.argmin(abs(n-7139))); d_=int(np.argmin(abs(n-7045))); z0=np.median(z[a_-15:a_+15]); z[a_:d_]=np.interp(s[a_:d_],[a_,b_,c_,d_],np.cumsum([z0,-(b_-a_)/45,-(c_-b_)/111.1,-(d_-c_)/45])); z=nd.median_filter(z,41,mode='nearest'); z=nd.gaussian_filter1d(z,30,mode='nearest')
f=np.clip(1-s/90,0,1); f=f*f*(3-2*f); z=z+(Mt[-1,2]-z[0])*f; z=nd.gaussian_filter1d(np.r_[Mt[::1,2][-40:].repeat(2),z],12,mode='nearest')[80:]; z[0]=Mt[-1,2]; z[:14]=np.interp(np.arange(14),[0,13],[z[0],z[13]])
import sys; sys.path.insert(0,'..')
from grade36 import level
Ms_=np.r_[0,np.cumsum(np.hypot(*np.diff(Mt[:,:2],axis=0).T))][-1]; z=level(Ms_+s); z[:20]+=(Mt[-1,2]-z[0])*np.linspace(1,0,20)
for v in range(9050,6400,-100): i=np.argmin(abs(n-v)); print(v,round(z[i],1),round(float(g2[i]),1),'grade 1 in',round(-1/((z[min(i+25,len(z)-1)]-z[max(i-25,0)])/50+1e-9)))
K=np.c_[c,z]; sN=lambda v:float(np.interp(-(v+6100000-N0),-c[:,1],s))
# ---- fields and roads
A=cv2.imread('mosh.png',0); P=lambda *q:np.int32([[int(e+270000-E0),int(N1-(v+6100000))] for e,v in q]); F=np.zeros((ny,nx),np.uint8)
def poly(v,*q): cv2.fillPoly(F,[P(*q)],v)
def line(v,wd,*q): cv2.polylines(F,[P(*q)],False,v,wd)
poly(6,(4275,7345),(4382,7345),(4372,7245),(4262,7238)); poly(6,(4440,7315),(4590,7325),(4592,7262),(4440,7252)); poly(6,(4640,7835),(4712,7835),(4722,7612),(4650,7612)); poly(6,(4395,7600),(4482,7603),(4482,7520),(4398,7525))
poly(6,(4940,8690),(5010,8690),(5010,8585),(4945,8580)); poly(6,(4575,8000),(4660,8000),(4720,8110),(4640,8125),(4580,8040)); poly(6,(4640,7610),(4850,7630),(4850,7590),(4640,7565))
poly(7,(4490,8645),(4880,8660),(4870,8575),(4500,8560)); poly(7,(4140,7185),(4215,7205),(4165,6905),(4080,6900)); poly(7,(4395,7730),(4465,7700),(4480,7610),(4380,7600)); poly(7,(4095,6635),(4245,6650),(4275,6545),(4140,6410),(4010,6440)); poly(7,(4060,7780),(4330,7805),(4330,7730),(4060,7700)); poly(7,(4660,8060),(4760,8110),(4760,7990),(4640,7990))
poly(6,(4060,7480),(4180,7490),(4100,7230),(4050,7225)); poly(6,(4010,7750),(4330,7730),(4330,7640),(4010,7560))
SR=[(4437,9060),(4450,8900),(4490,8500),(4527,8110),(4536,8055),(4530,8026),(4490,7992),(4440,7962),(4420,7938),(4424,7912),(4446,7893),(4490,7868),(4530,7845),(4552,7820),(4561,7780),(4566,7700),(4571,7640),(4562,7600),(4532,7550),(4490,7490),(4452,7420),(4422,7350),(4403,7290),(4392,7200),(4372,7120),(4350,7060),(4315,7000),(4275,6930),(4233,6870),(4187,6795),(4140,6720),(4100,6650),(4070,6580),(4045,6510),(4015,6450),(3980,6395)]
OLD=[(4536,8055),(4545,7995),(4552,7900),(4557,7845),(4566,7700),(4578,7585),(4590,7480),(4610,7270),(4636,7075),(4650,6870),(4663,6713)]
BR=[(3550,7755),(4050,7787),(4200,7803),(4335,7817)]; DR=[(3550,8925),(4440,8985),(4880,9026),(4960,9046)]
line(3,8,*OLD); line(3,9,*BR); line(3,12,(4335,7817),(4380,7858),(4424,7908)); line(3,8,(4440,7828),(4555,7840),(4850,7858),(5350,7895)); line(3,7,(4590,7482),(4850,7497)); line(3,9,*DR); line(3,9,(5110,9046),(5200,9034),(5350,9047))
line(3,6,(4095,6648),(4400,6682),(4663,6713),(4850,6722)); line(3,4,(4345,7812),(4383,7788),(4418,7787),(4440,7800),(4440,7828)); line(3,4,(4215,7803),(4200,7830),(4165,7870),(4140,7910),(4150,7940)); line(3,4,(4185,7950),(4195,8030),(4265,8150),(4330,8330))
line(3,14,*SR); line(4,7,*SR)
poly(5,(4345,7825),(4395,7822),(4432,7885),(4420,7900)); poly(5,(4420,7815),(4480,7820),(4480,7785),(4425,7780)); poly(5,(4140,7950),(4200,7955),(4205,7890),(4150,7890)); poly(5,(4395,8970),(4430,8970),(4430,8830),(4398,8830)); poly(5,(4470,8980),(4520,8980),(4530,8910),(4475,8910)); poly(5,(4580,7680),(4615,7690),(4615,7640),(4582,7640)); poly(5,(4040,6735),(4070,6735),(4070,6700),(4040,6700))
# Doctors Road crosses just north of the joint: draw it on both sections
dr=[(4880,9026),(4955,9046),(4990,9062),(5040,9064),(5075,9060),(5110,9046),(5200,9034)]; line(3,9,*dr)
BL=[('house',4468,7806,16,12,3.2,'N'),('shed',4448,7808,10,8,2.8,'N'),('shed',4440,7790,14,8,3,'E'),('house',4168,7915,18,13,3.2,'E'),('shed',4160,7942,16,8,3.2,'S'),('shed',4192,7940,10,7,2.8,'S'),('church',4655,7872,9,15,4.4,'S'),('house',4600,7910,13,11,3,'W'),('house',4745,7874,13,11,3,'S'),('house',4604,7806,12,11,3,'W'),('house',4600,7664,14,12,3.2,'W'),('shed',4604,7645,9,7,2.6,'W'),('house',4792,7680,15,13,3.2,'S'),('shed',4792,7644,14,8,3,'S'),
 ('house',4412,8952,14,12,3,'E'),('shed',4414,8905,16,9,3,'E'),('house',4490,8956,14,12,3,'W'),('shed',4502,8926,18,8,3,'S'),('house',4736,8978,13,11,3,'N'),('house',4790,8974,12,10,3,'N'),('house',4884,8072,11,9,2.8,'W'),('house',4592,7168,13,11,3,'E'),('house',4612,7056,13,11,3,'E'),('house',4608,7512,12,11,3,'W'),('shed',4612,7490,9,7,2.6,'W'),('house',4640,7438,14,11,3,'W'),('house',4632,7372,12,10,3,'W'),('house',4052,6716,18,12,3.2,'E'),('shed',4020,6740,14,8,3,'S')]
bl=[[a,round(e+270000-E0,1),round(v+6100000-N0,1),w,dd,h,fr] for a,e,v,w,dd,h,fr in BL]
# ---- trees
im=cv2.GaussianBlur(A,(0,0),1.4).astype(np.float32); med=cv2.resize(cv2.medianBlur(cv2.resize(A,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),41),(nx*2,ny*2)).astype(np.float32); op=nd.grey_closing(im,footprint=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
nn_=(N1-np.arange(ny*2)/2-6100000)[:,None]; mk=np.where(nn_>7180,(med-op>15)&(op<128),(med-op>11)); ex=np.zeros((ny,nx),np.uint8)
def exc(*q): cv2.fillPoly(ex,[P(*q)],1)
bx=lambda a,b,c_,d:exc((a,c_),(b,c_),(b,d),(a,d))
bx(3550,4395,8600,9060);bx(4395,4760,8990,9060);bx(4455,4500,8620,8830);bx(4500,4980,8620,8850);bx(4755,5080,8995,9060);bx(5070,5350,8645,8945);bx(5100,5350,9000,9060);bx(3550,3810,6510,6740);bx(3550,3640,6400,6620);bx(4385,4445,8790,8840);bx(3550,3580,6400,9060);bx(4900,5350,7150,7210);bx(5180,5350,6400,7170);bx(3550,3860,8580,9060);bx(3880,4000,8590,8730);bx(4480,4500,8860,8900);bx(4375,4445,8720,8840);bx(5060,5140,7240,7330);bx(5060,5350,6440,6520)
f2=cv2.resize(F,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST); mk&=cv2.resize(ex,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST)==0; mk&=f2!=4; mk[:10]=0
mk=nd.binary_opening(mk,iterations=1)
Dt=nd.distance_transform_edt(mk)/2; Dg=nd.gaussian_filter(Dt,1.1); pk=(Dg==nd.maximum_filter(Dg,size=15))&(Dt>1.4); lb,k_=nd.label(pk,np.ones((3,3))); cc_=np.array(nd.center_of_mass(pk,lb,np.arange(1,k_+1))).round().astype(int); yy,xx=cc_[:,0],cc_[:,1]; trr=np.c_[xx/2.,ny-yy/2.,np.maximum(Dt[yy,xx],1.5)]
kt=cKDTree(K[:,:2]); dt,_=kt.query(trr[:,:2]); trr=trr[dt>6.5]
rng=np.random.default_rng(8); add=[]
for v in np.arange(8565,8990,13.): 
    e=np.interp(v,[8500,8900,9060],[4490,4450,4437]); add.append((e+13+rng.normal(0,.6),v,3.2))
for _ in range(260):
    e,v=rng.uniform(5040,5280),rng.uniform(8430,8720)
    if 5070<e and v>8645: add.append((e,v,rng.uniform(2,3.6)))
for v,e in ((7712,4402),(7724,4407),(7737,4409),(7750,4412),(7762,4414),(7775,4417),(7731,4418),(7756,4422)): add.append((e,v,4.4))   # pines behind Hackham platform (station photo)
trr=np.vstack([trr,[[e+270000-E0,v+6100000-N0,q_] for e,v,q_ in add]]); print('trees',len(trr))
v=cv2.cvtColor(A,cv2.COLOR_GRAY2BGR)
for x,y,q in trr: cv2.circle(v,(int(x*2),int((ny-y)*2)),int(q*2)+1,(0,255,255),1)
col=np.array([[0,0,0],[0,200,0],[200,200,0],[0,160,255],[255,60,60],[60,60,255],[200,0,200],[255,255,255]],np.uint8)[f2]; v=np.where(f2[...,None]>0,(v*.75+col*.25).astype(np.uint8),v)
for b in bl: cv2.rectangle(v,(int((b[1]-b[3]/2)*2),int((ny-b[2]-b[4]/2)*2)),(int((b[1]+b[3]/2)*2),int((ny-b[2]+b[4]/2)*2)),(0,0,255),2)
cv2.polylines(v,[np.int32(np.c_[c[:,0]*2,(ny-c[:,1])*2])],0,(0,0,255),1); cv2.imwrite('chk.jpg',cv2.resize(v,None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA))
# ---- ground: take the modern estate and road earthworks out, keep the railway's own banks and the creek
dT,i=kt.query(np.c_[X.ravel(),Y.ravel()]); dT=dT.reshape(H.shape).astype(np.float32); bed=K[i,2].reshape(H.shape).astype(np.float32)
bad=np.zeros((ny,nx),np.uint8); cv2.fillPoly(bad,[P((4310,7745),(4335,7850),(4505,8020),(4470,8130),(4565,8125),(4612,7960),(4612,7770),(4440,7760))],1)
cv2.fillPoly(bad,[P((4150,7270),(4240,7330),(4280,7400),(4340,7400),(4420,7330),(4260,6900),(4200,6900),(4240,7170),(4170,7180))],1)
for a in range(len(SR)-1):
    if SR[a][1]<7400: cv2.line(bad,tuple(int(q) for q in P(SR[a])[0]),tuple(int(q) for q in P(SR[a+1])[0]),1,50)
bad=(bad>0)&(dT>15); w=(~bad).astype(np.float32); fl=np.zeros_like(H); got=np.zeros(H.shape,bool)
for sg in (8,20,45,90):
    a=cv2.GaussianBlur(H*w,(0,0),sg); b=cv2.GaussianBlur(w,(0,0),sg); u=(~got)&(b>.12); fl[u]=(a/np.maximum(b,1e-6))[u]; got|=u
fl=np.where(got,fl,H); H=np.where(bad,cv2.GaussianBlur(np.where(bad,fl,H),(0,0),9),H).astype(np.float32)
S20=nd.gaussian_filter(H,20); S14=nd.gaussian_filter(H,14); S5=nd.gaussian_filter(H,5)
ck=np.zeros((ny,nx),np.uint8); cv2.polylines(ck,[P((4700,7700),(4560,7655),(4460,7632),(4400,7600),(4340,7545),(4300,7515),(4230,7420),(4150,7350),(4100,7220),(4060,6990),(4030,6860),(4010,6750),(3960,6600),(3850,6500),(3780,6400))],False,1,60)
kp=nd.gaussian_filter(np.clip((S20-H-.35)/.5,0,1)*ck,2); w=np.clip((dT-24)/22,0,1)*(1-kp); H=H*(1-w)+S20*w; H=np.where((dT>13)&(dT<=46)&(kp<.2),H*.3+S5*.7,H)
w=np.clip((5.2-dT)/1.8,0,1); w=w*w*(3-2*w); H=H*(1-w)+(bed-.12)*w
fill=bed-.12-np.maximum(0,dT-3.4)/1.6; m=(fill>H)&(dT<22); H[m]=fill[m]
cut=bed-.12+np.maximum(0,dT-4.2)*.9; m=(H>cut)&(dT<16); H[m]=cut[m]
# roads: smooth along their course; crossings come up to rail height
rd=np.isin(F,(3,4)); Rb=nd.gaussian_filter(H,7); de=nd.distance_transform_edt(~rd); w=np.clip(1-de/6,0,1)*np.clip((dT-9)/8,0,1); H=H*(1-w)+Rb*w
cx=[('main',4446,7893),('old',4541,8000),('cart',4391,7787),('doctors',5038,9063)]
for nm,e,v in cx[:3]:
    r_=np.hypot(X-(e+270000-E0),Y-(v+6100000-N0)); w=np.clip((34-r_)/26,0,1)*np.clip(1-de/4,0,1)*(dT>1.7); w=w*w*(3-2*w); H=H*(1-w)+(bed+.36)*w
er_=K[:,2]-smp(H,K[:,0],K[:,1]); print('after crossings',er_.min(),n[er_.argmin()])
# Hackham platform on the east side
ps0,ps1=sN(7795),sN(7733); js=i.reshape(H.shape).astype(np.float32); tn=np.gradient(c,axis=0); tn/=np.hypot(*tn.T)[:,None]; wv=np.c_[tn[:,1],-tn[:,0]]; wv*=np.sign(-wv[:,:1]); ofw=((X-c[i.reshape(H.shape),0])*wv[i.reshape(H.shape),0]+(Y-c[i.reshape(H.shape),1])*wv[i.reshape(H.shape),1])
def bl2(o0,o1,e,a0,a1,ea,lev,e2=.9):
    global H
    q=np.minimum(np.clip((ofw-(o0-e))/e,0,1)*np.clip(((o1+e2)-ofw)/e2,0,1),np.clip((js-(a0-ea))/ea,0,1)*np.clip(((a1+ea)-js)/ea,0,1)); q=q*q*(3-2*q); H=H*(1-q)+lev*q
bl2(-24,-3.4,8,ps0-8,ps1+8,25,bed+.2); bl2(-5.2,-2.7,3.5,ps0,ps1,1.2,bed+.503+.8)
bl2(-8.4,-3.4,2.6,sN(9034)-3.5,sN(9034)+7.5,3,bed+.2)   # standing ground at Yetto
# joint with Morphett Vale: same heights along the edge
mh=cv2.imread('../site/m/height.png'); er=mh[-1,:,2].astype(np.float32)*256+mh[-1,:,1]; er=er/200+M['base']; mx=np.arange(1700)+.5+274000-E0
a0=int(274000-E0); dl=np.zeros(nx,np.float32); xs=np.arange(nx)+.5; ov=(xs>450)&(xs<1800); dl[ov]=np.interp(xs[ov],mx,er)-H[0,ov]; dl[~ov]=dl[ov][0]*np.exp(-(450-xs[~ov])/60)
f=np.clip(1-(ny-Y)/90,0,1); f=f*f*(3-2*f); H=(H+dl[None]*f*np.where(dT<3,np.clip((ny-Y)<12,0,1)*1.,1)).astype(np.float32); print('joint adjust max',abs(dl).max())
dd=dT.copy(); ns=nd.gaussian_filter(rng.standard_normal((ny//2,nx//2)),4); ns/=ns.std(); ns=cv2.resize(ns.astype(np.float32),(nx,ny))
m=(ofw<-1.5)&(ofw>-5.4)&(js>ps0-1)&(js<ps1+1); dd[m]=np.minimum(dd[m],2.6+ns[m]*.5)
base=float(math.floor(H.min()))-1; print('H',H.min(),H.max(),'base',base,'track above ground',(K[:,2]-smp(H,K[:,0],K[:,1])).min(),(K[:,2]-smp(H,K[:,0],K[:,1])).max())
Hb=H.copy()
for a,e,v,w_,d_,h,fr in bl:
    b=cv2.boxPoints(((float(e),float(ny-v)),(float(w_),float(d_)),-4.6)); m=np.zeros((ny,nx),np.uint8); cv2.fillPoly(m,[np.int32(b)],1); gg=float(smp(H,e,v)[0]); Hb[m>0]=np.maximum(Hb[m>0],gg+h+1.6)
alt=math.radians(48); az=math.radians(273); sx,sy,sz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
def shift(a,dx,dy): return cv2.warpAffine(a,np.float32([[1,0,-dx],[0,1,-dy]]),(nx,ny),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
vis=np.full(H.shape,9.,np.float32)
for q in np.r_[np.arange(1,20,1),np.arange(20,60,2)]: vis=np.minimum(vis,(H+q*sz/math.cos(alt)-shift(Hb,sx/math.cos(alt)*q,-sy/math.cos(alt)*q))/(0.12*q+0.25))
sun=cv2.GaussianBlur(np.clip(vis+.5,0,1),(0,0),.7); ao=np.zeros_like(H)
for k in range(16):
    a=k*math.pi/8; hz=np.zeros_like(H)
    for q in (1.5,3,5,8,13,20,32): hz=np.maximum(hz,(shift(H,math.cos(a)*q,math.sin(a)*q)-H)/q)
    ao+=1/(1+hz*hz)
ao/=16; q=np.round((H-base)*200).astype(np.uint16); far=(dT>60)&((ny-Y)>3); q[far]=(q[far]+4)//8*8
cv2.imwrite(O+'height.png',np.dstack([np.clip(np.where(dd>25.5,25.5,np.maximum(dd,0))*10,0,255).astype(np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
cv2.imwrite(O+'light.webp',np.dstack([np.zeros_like(q,np.uint8),(sun*255).astype(np.uint8),(ao*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(O+'fields.png',cv2.cvtColor(F*30,cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_PNG_COMPRESSION,9])
er_=K[:,2]-smp(H,K[:,0],K[:,1]); print('final',er_.min(),n[er_.argmin()],[ (int(n[j]),round(float(er_[j]),2)) for j in range(0,30,3)])
# ---- species by setting
crn=[7.,5.,3.9,2.5,1.5,3.6,2.1]; trees=[]; dc=nd.distance_transform_edt(~((kp>.3))); bt=cKDTree(np.array([[b[1],b[2]] for b in bl]))
for x,y,q in trr:
    a,b=min(int(ny-y),ny-1),min(int(x),nx-1); e,v=x+E0-270000,y+N0-6100000
    if F[a,b] in (3,4) and q<2.4: continue
    if any(abs(x-u[1])<u[3]/2+.5 and abs(y-u[2])<u[4]/2+.5 for u in bl): continue
    of=float(ofw[a,b])
    if ps0-6<js[a,b]<ps1+6 and -6<of<7: continue
    if 4398<e<4425 and 7708<v<7778: k=5
    elif 4640<e<4725 and 7610<v<7838: k=6
    elif 4390<e<4485 and 7518<v<7605: k=6
    elif 5030<e<5350 and 8400<v<8730: k=rng.choice([2,1],p=[.75,.25])
    elif dc[a,b]<18: k=0 if q>2.8 else rng.choice([1,2])
    elif bt.query([x,y])[0]<38: k=rng.choice([5,1,6,4,3],p=[.35,.15,.25,.15,.1])
    else: k=rng.choice([1,2,3,4,5],p=[.28,.34,.14,.12,.12])
    trees.append([int(k),round(float(x),1),round(float(y),1),round(float(np.clip(q/crn[k],.5,1.3)),2),0])
print('placed',len(trees),np.bincount([u[0] for u in trees]))
S=lambda v:round(sN(v),1)
fence=dict(E=[[S(9056),17],[S(8700),17],[S(8590),18],[S(8110),15],[S(8022),15],None,[S(7984),15],[S(7908),15],None,[S(7880),15],[S(7800),17],[S(7730),17],[S(7700),16],[S(7548),16],None,[S(7520),15],[S(6420),15]],
 W=[[S(9056),18],[S(8700),19],[S(8590),18],[S(8500),15],[S(8022),15],None,[S(7984),15],[S(7908),15],None,[S(7780),18],[S(7700),17],[S(7548),17],None,[S(7520),16],[S(7230),15],[S(6420),15]])
json.dump(dict(nx=nx,ny=ny,E0=E0,N0=N0,base=base,sun=M['sun'],trees=trees,fields=1,bld=bl,fence=fence,pole=[[S(9040),S(6420),-9.5]],
 station=dict(s=round((ps0+ps1)/2,1),name='hackham',sid=[],p=[round(ps0,1),round(ps1,1)],yard=[0,0]),yetto=[S(9034)],culv=[S(7532)],cross=[[S(8000),.5],[S(7893),1.1],[S(7787),.2]],
 track=[[round(float(a),2),round(float(b),2),round(float(d_),3)] for a,b,d_ in K[K[:,1]>1.][::2]]),open(O+'scene.json','w'),separators=(',',':'))
# Morphett Vale gets measured fences and its own frame of reference too
