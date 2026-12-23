# Moana (o/) and Pedler Creek (p/) sections. 1 m LiDAR; fields, roads, trees and buildings from the 1959 SA Government aerials, survey 325 frames 9173, 9172, 9272, 9273
import sys,numpy as np,cv2,math,json,os
from scipy import ndimage as nd
from scipy.spatial import cKDTree
B='/mnt/user-data/uploads/dev/willunga-railway/';SITE='/home/claude/pr/site/'
CZ=np.load('cz.npy');SPL=int(np.argmax(CZ[:,1]<6101490))
HOUSE=lambda e,v,w,d,f='S':('house',e,v,w,d,3.1,f)
SHED=lambda e,v,w,d,f='S',h=3.2:('shed',e,v,w,d,h,f)
SR_N=[(1880,3950),(1840,3870),(1740,3690),(1650,3530),(1570,3390),(1510,3280),(1487,3200),(1483,3100),(1490,2960),(1500,2880),(1515,2700),(1530,2560),(1545,2400),(1560,2250),(1575,2080),(1590,1900),(1602,1760),(1615,1600),(1622,1490)]
SR_S=[(1622,1510),(1634,1300),(1643,1215),(1662,1183),(1700,1174),(1785,1173),(1812,1152),(1836,1118),(1866,1097),(1898,1080),(1913,1064),(1913,1048),(1900,1032),(1872,1010),(1853,985),(1845,950),(1848,880),(1840,850),(1816,822),(1805,790),(1815,730),(1835,670),(1870,612),(1910,580),(1935,555),(1955,520),(1968,470),(1972,400),(1985,300),(2005,200),(2020,150),(2008,120),(1970,108),(1800,98),(1765,90),(1745,70),(1740,40),(1742,-10)]
CFG={
'o':dict(rect=(270400,6101500,272000,6104200),dem=('moana',(270400,6101500,272400,6104900)),s0=0,s1=SPL,mos='mosm.png',above=('n',271300),
 poly=[(6,(990,3890),(1092,3892),(1126,3546),(1022,3532),(985,3640),(975,3760)),(6,(1070,3235),(1345,3255),(1350,3115),(1100,3095)),(7,(850,4030),(1085,4045),(1010,3960),(965,3850),(945,3740),(985,3527),(880,3520)),(7,(1110,4040),(1385,4060),(1390,3942),(1108,3922)),(7,(1430,3865),(1620,3872),(1620,3808),(1436,3797)),(7,(1170,2812),(1335,2825),(1350,2632),(1205,2600)),(5,(1090,4100),(1150,4100),(1165,4070),(1090,4064)),(5,(1362,3275),(1462,3282),(1470,3110),(1362,3108)),(5,(1504,2916),(1558,2918),(1550,2885),(1504,2882)),(5,(1600,3780),(1632,3780),(1634,3700),(1590,3700)),(5,(1620,3975),(1860,3990),(1860,3930),(1625,3935)),(5,(1780,3640),(1870,3650),(1875,3470),(1810,3440))],
 roads=[(3,8,(390,3990),(600,4010),(820,4030),(1000,4048),(1100,4055),(1176,4059),(1250,4066),(1380,4076),(1400,4074),(1500,4081),(1700,4093),(1860,4106),(2010,4114)),(3,7,(390,2834),(700,2858),(1000,2880),(1121,2890),(1300,2905),(1494,2922),(1700,2940),(2010,2972)),(3,7,(390,1690),(470,1692),(700,1715),(1050,1735),(1352,1748),(1602,1764),(1900,1783),(2010,1790)),(3,4,(1395,4070),(1410,3900),(1430,3600),(1450,3350),(1462,3250),(1480,3200)),(3,7,(400,2500),(415,2260),(425,2100),(445,1900),(465,1700),(475,1580),(478,1490)),(3,6,(1868,3940),(1880,3600),(1900,3450),(1930,3250),(2010,3140)),(3,4,(1470,3150),(1430,3150),(1400,3180),(1400,3240)),(3,4,(1500,2900),(1530,2900)),(3,12,*SR_N),(4,6.2,*SR_N)],
 bld=[HOUSE(1121,4082,14,11),SHED(1138,4076,8,6),SHED(1104,4078,9,6),HOUSE(1264,3916,12,10),SHED(1252,3908,7,6),HOUSE(1618,3735,13,11,'W'),SHED(1604,3760,10,7),SHED(1626,3712,12,8),SHED(1392,3147,38,11),SHED(1374,3192,11,16,'E'),SHED(1404,3262,18,10),SHED(1452,3196,9,12,'W'),SHED(1386,3172,12,9),HOUSE(1402,3092,17,14,'E'),SHED(1420,3128,11,8),HOUSE(1531,2903,15,11,'W'),SHED(1514,2896,7,6),HOUSE(1640,4058,12,10,'S'),HOUSE(1688,4128,13,11,'S'),SHED(1702,4140,9,7)]+[HOUSE(1640+i*21,3962+(i%2)*3,8.5,7.5) for i in range(5)]+[HOUSE(1760,3972,11,9),HOUSE(1800,3978,12,10),HOUSE(1838,3980,12,10),SHED(1815,3950,10,8),HOUSE(1848,3945,12,10),HOUSE(1800,3630,12,10,'E'),HOUSE(1838,3600,12,10,'E'),HOUSE(1846,3562,13,10,'E'),SHED(1822,3580,9,7),HOUSE(1826,3486,16,12,'E'),SHED(1850,3470,12,8),SHED(1640,2126,10,7),HOUSE(438,2146,12,10,'E') if 0 else HOUSE(412,2146,11,9,'E'),HOUSE(412,2050,11,9,'E'),HOUSE(414,1890,12,10,'E'),HOUSE(418,1840,11,9,'E'),HOUSE(424,1660,12,10,'E')],
 bad=[(150,[(1330,4260),(1240,4150),(1120,4000),(1010,3800),(930,3600),(880,3400),(860,3200),(850,2870)]),(120,[(1440,4260),(1290,4120),(1400,4110)])],badpoly=[[(1530,2620),(1960,2620),(1960,2300),(1530,2320)],[(1240,4210),(1460,4210),(1460,4075),(1240,4075)]],
 keep=[[(640,1690),(760,1830),(900,1920),(1060,2010)]],sm=16,
 cross=[('over',1176,4058),('road',1121,2890),('road',1352,1748)],
 orch=[((990,3890),(1092,3892),(1126,3546),(1022,3532),(985,3640),(975,3760)),((1070,3235),(1345,3255),(1350,3115),(1100,3095))]),
'p':dict(rect=(271200,6100000,273700,6101500),dem=('pedler_wide',(271200,6100000,273700,6101500)),s0=SPL,s1=len(CZ)-1,mos='mosp.png',above=('o',271200),
 poly=[(7,(2645,1110),(2828,1130),(2850,960),(2700,850),(2560,855),(2492,880),(2485,930)),(7,(2310,335),(2590,350),(2605,95),(2320,85)),(7,(3130,440),(3330,500),(3440,440),(3420,390),(3180,230),(3130,300)),(7,(1420,1480),(1495,1480),(1500,1290),(1470,1230),(1430,1380)),(5,(1700,695),(1768,690),(1768,655),(1700,655)),(5,(2305,600),(2440,560),(2445,440),(2310,380)),(5,(1645,1112),(1690,1108),(1690,1088),(1655,1092)),(7,(3530,980),(3700,1240),(3700,1010),(3590,790),(3530,775))],
 roads=[(3,6,(1712,385),(1722,250),(1735,100),(1742,70)),(3,4,(1940,1012),(2010,975),(2100,930),(2200,895),(2260,870)),(3,4,(1645,1195),(1660,1140),(1690,1095)),(3,4,(1772,690),(1810,685),(1838,660)),(3,4,(2255,1010),(2262,930),(2330,912),(2420,880),(2470,840)),(3,4,(1975,480),(2150,440),(2300,455)),(3,12,*SR_S),(4,6.2,*SR_S)],
 bld=[HOUSE(1668,1101,11,9),SHED(1684,1097,7,5),HOUSE(1731,679,14,11,'E'),SHED(1712,684,9,7),SHED(1752,672,10,7),SHED(2375,481,24,8),SHED(2408,481,22,8),SHED(2391,494,8,14,'W'),HOUSE(2330,368,14,11,'N'),SHED(2316,384,8,6),SHED(2668,468,14,8),SHED(2694,472,8,6),HOUSE(2425,540,13,10,'S')],
 bad=[(70,[(1660,1520),(1625,1300),(1590,1190)]),(130,[(1625,1330),(1585,1100),(1560,900),(1532,600),(1530,470)]),(70,[(1535,500),(1570,300),(1650,100),(1740,-20)]),(60,[(2440,860),(2560,960),(2700,1100),(2850,1175),(2990,1160)]),(40,[(2350,1100),(2330,1000),(2300,900)]),(40,[(1700,60),(1900,90),(2080,60),(2110,0)])],
 badpoly=[[(2270,1510),(2270,1160),(2320,1080),(2430,1050),(2900,1170),(3040,1210),(3040,1510)],[(2290,1020),(2480,1020),(2550,900),(2450,846),(2290,885)],[(1920,1005),(1995,1005),(1995,935),(1920,935)],[(2020,960),(2120,960),(2120,880),(2020,880)],[(1980,850),(2070,850),(2070,780),(1980,780)]],
 keep=[],sm=5,cross=[('farm',1493,1186),('main',1913,1057)],orch=[],bridge=(4964.98,4978.78))}
def build(k):
    C=CFG[k];O=SITE+k+'/';os.makedirs(O,exist_ok=True);E0,N0,E1,N1=C['rect'];nx,ny=E1-E0,N1-N0;a,b=C['dem'];D=np.load(B+f'blender/build/{a}_dem_full.npy');H=D[b[3]-N1:b[3]-N0,E0-b[0]:E1-b[0]].astype(np.float32).copy()
    Y,X=np.mgrid[0:ny,0:nx];X=(X+.5).astype(np.float32);Y=(ny-Y-.5).astype(np.float32);ee=X+E0-270000;nn=Y+N0-6100000
    smp=lambda A,x,y:nd.map_coordinates(A,[ny-np.atleast_1d(y)-.5,np.atleast_1d(x)-.5],order=1,mode='nearest')
    c=CZ[:,:2]-[E0,N0];z=CZ[:,2].copy();s0,s1=C['s0'],C['s1'];kt=cKDTree(c);at=lambda e,v:float(kt.query([e+270000-E0,v+6100000-N0])[1])
    P=lambda *q:np.int32([[int(e+270000-E0),int(N1-(v+6100000))] for e,v in q]);F=np.zeros((ny,nx),np.uint8);msk=lambda L,fn:(lambda m:(fn(m),m)[1])(np.zeros((ny,nx),np.uint8))
    # smooth the hand-read road lines a little
    def sm(q):
        q=np.array(q,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,L[-1],2.);r=np.c_[np.interp(t,L,q[:,0]),np.interp(t,L,q[:,1])];g=nd.gaussian_filter1d(r,6,axis=0,mode='nearest');return [tuple(q[0])]+[tuple(u) for u in g]+[tuple(q[-1])]
    for v,*q in C['poly']: cv2.fillPoly(F,[P(*q)],v)
    for v,wd,*q in C['roads']: cv2.polylines(F,[P(*sm(q))],False,v,int(round(wd)))
    # ---- distances
    dT,i=kt.query(np.c_[X.ravel(),Y.ravel()]);dT=dT.reshape(H.shape).astype(np.float32);i=i.reshape(H.shape);js=i.astype(np.float32);bed=z[i].astype(np.float32);tn=np.gradient(c,axis=0);tn/=np.hypot(*tn.T)[:,None];wv=np.c_[tn[:,1],-tn[:,0]];ofw=((X-c[i,0])*wv[i,0]+(Y-c[i,1])*wv[i,1]).astype(np.float32)
    cs=[at(e,v) for _,e,v in C['cross']];print(k,nx,ny,'crossings',[(q[0],round(s_)) for q,s_ in zip(C['cross'],cs)])
    # ---- take out what has been built since: fill from the ground round it
    bad=np.zeros((ny,nx),np.uint8)
    for w,q in C['bad']: cv2.polylines(bad,[P(*q)],False,1,w)
    for q in C['badpoly']: cv2.fillPoly(bad,[P(*q)],1)
    surv=js>3430;bad=(bad>0)&~((dT<np.where((js>4000),16,30))&surv)
    # membrane fill: the filled ground meets the surveyed ground without a step
    def fillm(h,m):
        if min(h.shape)<40 or not m.any():
            w=(~m).astype(np.float32);u=np.where(m,(cv2.GaussianBlur(h*w,(0,0),12)/np.maximum(cv2.GaussianBlur(w,(0,0),12),1e-6)),h)
        else:
            w=(~m).astype(np.float32);sz=(max(h.shape[1]//2,1),max(h.shape[0]//2,1));wl=cv2.resize(w,sz,interpolation=cv2.INTER_AREA);hl=cv2.resize(h*w,sz,interpolation=cv2.INTER_AREA)/np.maximum(wl,1e-6);lo=fillm(np.where(wl>.01,hl,0).astype(np.float32),wl<=.01);u=np.where(m,cv2.resize(lo,(h.shape[1],h.shape[0]),interpolation=cv2.INTER_LINEAR),h)
        k_=np.float32([[0,1,0],[1,0,1],[0,1,0]])/4;u=u.astype(np.float32)
        for _ in range(60): u=np.where(m,cv2.filter2D(u,-1,k_,borderType=cv2.BORDER_REPLICATE),h)
        return u.astype(np.float32)
    H=fillm(H,nd.binary_dilation(bad,iterations=2))
    kp=np.zeros((ny,nx),np.uint8)
    for q in C['keep']: cv2.polylines(kp,[P(*q)],False,1,80)
    kp=nd.gaussian_filter(kp.astype(np.float32),10);S=nd.gaussian_filter(H,C['sm']);S5=nd.gaussian_filter(H,4)
    if k=='o': H=S*(1-kp)+S5*kp
    else: q=np.clip((dT-22)/20,0,1);H=H*(1-q*.7)+S5*q*.7;S2=nd.gaussian_filter(H,15);sb=((ee<1565)&(nn>800)|(ee<1500)&(nn<585)).astype(np.float32);sb=nd.gaussian_filter(sb,14)*np.where(js<3430,1,np.clip((dT-14)/20,0,1));H=H*(1-sb)+S2*sb
    H=H.astype(np.float32)
    # ---- the railway
    on=np.ones(H.shape,bool)
    if 'bridge' in C: BA,BB=C['bridge'];on=(js<BA-.5)|(js>BB+.5)|(dT>60)
    lost=np.clip((3440-js)/30,0,1)          # formation gone: cut and bank rebuilt from the 1936 levels
    w=np.clip((5.2-dT)/1.8,0,1)*on;w=w*w*(3-2*w);H=H*(1-w)+(bed-.12)*w
    fill=bed-.12-np.maximum(0,dT-3.4)/1.6;m=(fill>H)&(dT<22)&on;H[m]=fill[m]
    slope=np.where(lost>.5,.72,.95);cut=bed-.12+np.maximum(0,dT-4.3)*slope;m=(H>cut)&(dT<(30 if k=='o' else 17))&on&((lost>.01)|(dT<6));H[m]=cut[m]
    rd=np.isin(F,(3,4));Rb=nd.gaussian_filter(H,6);de=nd.distance_transform_edt(~rd);w=np.clip(1-de/6,0,1)*np.clip((dT-9)/8,0,1)
    if k=='o': w*=np.clip((np.abs(js-cs[0])-0)/1e9+((dT>26)|(np.abs(js-cs[0])>60)),0,1)
    H=H*(1-w)+Rb*w;over=None
    for (kd,e,v),a_ in zip(C['cross'],cs):
        if kd=='over':
            # road at natural level either side of the cutting; the paint stops at the abutments
            q=(np.abs(js-a_)<45)&(dT<13.5);F[q&rd]=0;p=c[int(a_)];u=np.array([1.,.075]);u/=np.hypot(*u);lv=[float(smp(H,*(p+u*r))[0]) for r in (-34,-26,26,34)];dk=max(np.mean(lv),float(z[int(a_)])+.503+5.15);print('road levels',np.round(lv,1),'rail top',z[int(a_)]+.5,'deck',dk)
            t=(X-p[0])*u[0]+(Y-p[1])*u[1];n_=np.abs(-(X-p[0])*u[1]+(Y-p[1])*u[0]);r=np.abs(t);ab=17.5;w=np.clip((5.2-n_)/.8,0,1);tgt=dk-.02-np.maximum(0,r-ab)*np.maximum(0,(dk-np.where(t<0,lv[0],lv[3]))/45);tgt=np.maximum(tgt,H);bk=np.clip((9.5-n_)/4.3,0,1);m=(r>ab)&(r<70)&(dT>10.2);G=np.maximum(H,H*(1-bk)+tgt*bk);G=np.where(n_>4.1,np.minimum(G,np.maximum(H,bed-.12+(dT-4.3)*.95)),G);H=np.where(m,G,H);over=dict(s=round(a_-s0,1),dk=round(dk,2),u=[round(float(u[0]),4),round(float(u[1]),4)],L=2*ab)
        else:
            r_=np.hypot(X-c[int(a_),0],Y-c[int(a_),1]);w=np.clip((34-r_)/26,0,1)*np.clip(1-de/4,0,1)*(dT>1.7);w=w*w*(3-2*w);H=H*(1-w)+(bed+.36)*w
    if 'bridge' in C:
        for a_,sg in ((BA,-1),(BB,1)): u=(js-a_)*sg;m=(u>.4)&(u<9)&(dT<12.5);H[m]=np.maximum(H[m],np.minimum(bed-.12,bed-.05-np.maximum(0,dT-2.6)/1.32)[m])
        m=(js>BA-.8)&(js<BB+.8)&(dT<12.5);H[m]=np.minimum(H[m],25.7+np.maximum(0,dT[m]-6)*.12)
    # ---- match the section before along the shared edge
    q,x0=C['above'];hh=cv2.imread(SITE+q+'/height.png');J=json.load(open(SITE+q+'/scene.json'));er=(hh[-1,:,2].astype(np.float32)*256+hh[-1,:,1])/200+J['base'];mx=np.arange(J['nx'])+.5+J['E0']-E0;xs=np.arange(nx)+.5;ov=(xs>mx[0])&(xs<mx[-1]);dl=np.zeros(nx,np.float32);dl[ov]=np.interp(xs[ov],mx,er)-H[0,ov];o0=np.argmax(ov);o1=nx-1-np.argmax(ov[::-1]);dl[:o0]=dl[o0]*np.exp(-(o0-xs[:o0])/60);dl[o1+1:]=dl[o1]*np.exp(-(xs[o1+1:]-o1)/60)
    f=np.clip(1-(ny-Y)/90,0,1);f=f*f*(3-2*f);H=(H+dl[None]*f*np.maximum(np.clip((dT-2.5)/5,0,1),(ny-Y)<1.2)).astype(np.float32);print('joint',abs(dl).max(),'at track',abs(dl[max(0,int(c[s0,0])-8):int(c[s0,0])+8]).max())
    # ---- trees
    A=cv2.imread(C['mos'],0);im=cv2.GaussianBlur(A,(0,0),1.).astype(np.float32);med=cv2.resize(cv2.medianBlur(cv2.resize(A,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),41),(nx*2,ny*2)).astype(np.float32);op=nd.grey_closing(im,footprint=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    mk=(op<np.minimum(med-36,68))
    d2=lambda m:cv2.resize(m.astype(np.uint8),(nx*2,ny*2),interpolation=cv2.INTER_NEAREST)>0
    ex=np.zeros((ny,nx),np.uint8);bx=lambda a,b_,c_,d_:cv2.fillPoly(ex,[P((a,c_),(b_,c_),(b_,d_),(a,d_))],1)
    if k=='o': bx(1410,1560,4110,4210);bx(1840,2010,3690,4210);bx(1790,2010,2050,2380);bx(880,1090,2000,2180);bx(560,1100,1690,2020);bx(1655,2010,2380,2640)
    else: bx(1745,3080,772,1125);bx(1790,1990,1270,1510);bx(2640,2970,415,600)
    f2=cv2.resize(F,(nx*2,ny*2),interpolation=cv2.INTER_NEAREST);road2=d2(de<2);mk&=~d2(ex)&~road2&(A>1)&~d2(dT<np.where(js<3650,18,6));mk=nd.binary_opening(mk,iterations=1)
    Dt=nd.distance_transform_edt(mk)/2;Dg=nd.gaussian_filter(Dt,1.1);pk=(Dg==nd.maximum_filter(Dg,size=13))&(Dt>1.4);lb,n_=nd.label(pk,np.ones((3,3)));cc=np.array(nd.center_of_mass(pk,lb,np.arange(1,n_+1))).round().astype(int);tr=np.c_[cc[:,1]/2.,ny-cc[:,0]/2.,np.maximum(Dt[cc[:,0],cc[:,1]],1.4)]
    bl=[[a_,round(e+270000-E0,1),round(v+6100000-N0,1),w_,d_,h,fr] for a_,e,v,w_,d_,h,fr in C['bld']]
    v=cv2.cvtColor(A,cv2.COLOR_GRAY2BGR);col=np.array([[0,0,0],[0,200,0],[200,200,0],[0,160,255],[255,60,60],[60,60,255],[200,0,200],[255,255,255]],np.uint8)[f2];v=np.where(f2[...,None]>0,(v*.7+col*.3).astype(np.uint8),v)
    for x,y,r_ in tr: cv2.circle(v,(int(x*2),int((ny-y)*2)),int(r_*2)+1,(0,255,255),1)
    for b_ in bl: cv2.rectangle(v,(int((b_[1]-b_[3]/2)*2),int((ny-b_[2]-b_[4]/2)*2)),(int((b_[1]+b_[3]/2)*2),int((ny-b_[2]+b_[4]/2)*2)),(0,0,255),2)
    cv2.polylines(v,[np.int32(np.c_[c[:,0]*2,(ny-c[:,1])*2])],0,(0,0,255),2);cv2.imwrite(f'chk{k}.jpg',cv2.resize(v,None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA));print('trees',len(tr))
    rng=np.random.default_rng(12+ord(k));crn=[7.,5.,3.9,2.5,1.5,3.6,2.1,4.6];trees=[];bt=cKDTree(np.array([[b_[1],b_[2]] for b_ in bl]))
    def put(k_,x,y,sc): trees.append([int(k_),round(float(x),1),round(float(y),1),round(float(sc),2),0])
    gz=np.hypot(*np.gradient(nd.gaussian_filter(H,4)))
    for x,y,r_ in tr:
        e,n_=x+E0-270000,y+N0-6100000
        if any(abs(x-u[1])<u[3]/2+.5 and abs(y-u[2])<u[4]/2+.5 for u in bl): continue
        near=bt.query([x,y])[0]
        if k=='o': kd=rng.choice([5,1,7],p=[.6,.25,.15]) if near<60 else 2 if 1380<e<1540 and 2330<n_<2500 else 5 if 1570<e<1690 and 2080<n_<2160 else rng.choice([1,2,4],p=[.4,.4,.2])
        else:
            crk=min(abs(n_-np.interp(e,[1200,1300,1700,1790,1860,1950,2070,2150,2330,2500,2800,2900,3010,3080,3230,3340,3450,3490,3590,3700],[650,710,655,560,520,560,680,725,745,650,560,470,460,510,600,735,695,800,1130,1160])),99)
            kd=rng.choice([0,1,4],p=[.7,.12,.18]) if crk<28 else rng.choice([5,1,7],p=[.4,.4,.2]) if near<50 else rng.choice([0,2,1],p=[.35,.4,.25]) if n_<420 and e>2950 else rng.choice([3,4,2],p=[.5,.25,.25])
        put(kd,x,y,np.clip(r_/crn[kd],.45,1.3))
    if k=='p':      # bushes on the cutting lips and slopes, seen dotted along both sides in 1959 and in the 1925 and 1986 photographs
        for a_,b_,o0,o1,m_ in ((3700,3960,-26,-14,46),(3700,3930,16,24,14),(4060,4200,12,24,26),(4400,4540,-15,-9,34),(4530,4800,-22,-11,12),(3440,3640,9,20,9)):
            for _ in range(m_): j=rng.uniform(a_,b_);p=c[int(j)]+wv[int(j)]*rng.uniform(o0,o1);put(rng.choice([4,3],p=[.75,.25]),*p,rng.uniform(.55,1.15))
    if k=='p':
        L=np.array([(2590,642),(2700,612),(2790,575),(2860,520),(2900,480),(2960,462)],float)
        for t in np.arange(0,5,.085): j=int(t);q=L[j]+(L[min(j+1,5)]-L[j])*(t-j);put(rng.choice([0,4,1],p=[.55,.3,.15]),q[0]+270000-E0+rng.normal(0,3),q[1]+6100000-N0+rng.normal(0,3),rng.uniform(.5,.95))
    for q in C['orch']:
        q=np.array(q,float);m=np.zeros((ny,nx),np.uint8);cv2.fillPoly(m,[P(*q)],1);m=nd.binary_erosion(m,iterations=4)
        for e in np.arange(q[:,0].min(),q[:,0].max(),7.6):
            for n_ in np.arange(q[:,1].min(),q[:,1].max(),7.6):
                x,y=e+(n_-q[:,1].min())*-.09+270000-E0,n_+(e-q[:,0].min())*.075+6100000-N0
                if 0<x<nx and 0<y<ny and m[int(ny-y),int(x)] and rng.random()<.86: put(6,x+rng.normal(0,.2),y+rng.normal(0,.2),rng.uniform(.55,.95))
    if k=='p': q=(c[int(BA)]+c[int(BB)])/2;f=c[int(cs[1])];trees=[u for u in trees if math.hypot(u[1]-q[0],u[2]-q[1])>(34 if (u[1]-q[0])*wv[int(BA)][0]+(u[2]-q[1])*wv[int(BA)][1]>-4 else 20) and math.hypot(u[1]-f[0],u[2]-f[1])>17]
    print('placed',len(trees),np.bincount([u[0] for u in trees]))
    # ---- rocks on the steep stony slopes beside the creek and in the cuttings (1968 and 1925 photographs)
    rocks=[]
    if k=='p':
        for a_,b_,o0,o1,m_ in ((4780,4965,-75,-9,520),(4965,5330,-130,-14,560),(3720,3960,-19,-6,150),(3720,3950,7,18,110),(4420,4560,-14,-6,60)):
            for _ in range(m_):
                j=rng.uniform(a_,b_);x,y=c[int(j)]+wv[int(j)]*rng.uniform(o0,o1)
                if 2<x<nx-2 and 2<y<ny-2 and gz[int(ny-y),int(x)]>.17: rocks.append([round(float(x),1),round(float(y),1),round(float(rng.lognormal(-.6,.6)),2)])
        print('rocks',len(rocks))
    # ---- fields that the shaders read
    ns=nd.gaussian_filter(rng.standard_normal((ny//2,nx//2)),4);ns/=ns.std();ns=cv2.resize(ns.astype(np.float32),(nx,ny));dd=dT.copy()
    er_=z[s0:s1]-smp(H,c[s0:s1,0],c[s0:s1,1]);ss=np.arange(s0,s1);m=np.ones(len(ss),bool)
    if 'bridge' in C: m=(ss<BA-2)|(ss>BB+2)
    base=float(math.floor(H.min()))-1;print('H',H.min(),H.max(),'bad',bad.mean(),'track above ground',er_[m].min(),er_[m].max())
    Hb=H.copy()
    for a_,e,v_,w_,d_,h,fr in bl: m=np.zeros((ny,nx),np.uint8);cv2.fillPoly(m,[np.int32(cv2.boxPoints(((float(e),float(ny-v_)),(float(w_),float(d_)),-4.6)))],1);Hb[m>0]=np.maximum(Hb[m>0],float(smp(H,e,v_)[0])+h+1.6)
    alt=math.radians(48);az=math.radians(273);sx,sy,sz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
    shift=lambda a_,dx,dy:cv2.warpAffine(a_,np.float32([[1,0,-dx],[0,1,-dy]]),(nx,ny),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);vis=np.full(H.shape,9.,np.float32)
    for q in np.r_[np.arange(1,20,1),np.arange(20,60,2)]: vis=np.minimum(vis,(H+q*sz/math.cos(alt)-shift(Hb,sx/math.cos(alt)*q,-sy/math.cos(alt)*q))/(0.12*q+0.25))
    sun=cv2.GaussianBlur(np.clip(vis+.5,0,1),(0,0),.7);ao=np.zeros_like(H)
    for q_ in range(16):
        a_=q_*math.pi/8;hz=np.zeros_like(H)
        for q in (1.5,3,5,8,13,20,32): hz=np.maximum(hz,(shift(H,math.cos(a_)*q,math.sin(a_)*q)-H)/q)
        ao+=1/(1+hz*hz)
    ao/=16;Q=np.round((H-base)*200).astype(np.uint16);far=(dT>60)&((ny-Y)>3)&(Y>3);Q[far]=(Q[far]+4)//8*8
    cv2.imwrite(O+'height.png',np.dstack([np.clip(np.where(dd>25.5,25.5,np.maximum(dd,0))*10,0,255).astype(np.uint8),(Q&255).astype(np.uint8),(Q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9]);cv2.imwrite(O+'light.webp',np.dstack([np.zeros_like(Q,np.uint8),(sun*255).astype(np.uint8),(ao*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(O+'fields.png',cv2.cvtColor(F*30,cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_PNG_COMPRESSION,9])
    R=lambda q:None if q is None else [round(float(q[0]-s0),1),q[1]];T=dict(nx=nx,ny=ny,E0=E0,N0=N0,base=base,sun=J['sun'],trees=trees,fields=1,bld=bl);n1=s1-s0
    if k=='o':
        a_=cs[1];pa,pb=a_-92,a_-44
        T.update(fence=dict(E=[R(q) for q in ((8,15),(cs[0]-30,16),(cs[0]-22,14),None,(cs[0]+24,15),(420,17),(600,18),(760,16),(a_-7,15),None,(a_+7,14),(2050,14),(cs[2]-7,15),None,(cs[2]+7,16),(s1-10,16))],W=[R(q) for q in ((8,16),(cs[0]-34,20),None,(cs[0]+30,20),(480,19),(640,13),(760,13),(a_-7,14),None,(a_+7,14),(2050,14),(cs[2]-7,15),None,(cs[2]+7,15),(s1-10,16))]),
         pole=[[14,round(cs[0]-24,1),14],[round(cs[0]+30,1),round(pa-18,1),-13],[round(pb+4,1),n1-8,-11.5]],over=over,station=dict(s=round((pa+pb)/2,1),name='moana',p=[round(pa,1),round(pb,1)],sid=[]),cross=[[round(q-s0,1),0] for q in cs[1:]])
        print('platform',pa,pb,'mile',24.21+(655+(pa+pb)/2)/1609.34)
    else:
        f0,m0=cs
        T.update(fence=dict(E=[R(q) for q in ((s0+8,16),(f0-4,16),None,(f0+4,16),(3420,16),(m0-9,15),None,(m0+9,22),(3760,27),(3950,27),(4030,19),(4300,17),(4900,17),(BA-7,13),None,(BB+7,13),(5060,18),(5400,17),(s1-10,16))],W=[R(q) for q in ((s0+8,16),(f0-4,16),None,(f0+4,16),(3440,20),(3600,21),(m0-9,18),None,(m0+9,20),(3760,25),(3940,26),(4030,18),(4300,18),(4900,17),(BA-7,13),None,(BB+7,13),(5060,17),(5400,17),(s1-10,16))]),
         pole=[[8,round(m0-s0-22,1),-11.5],[round(m0-s0+30,1),round(m0-s0+30,1),-24],[round(m0-s0+90,1),round(4000-s0,1),-27],[round(4060-s0,1),round(BA-s0-12,1),-12],[round(BB-s0+16,1),n1-8,-12]],bridge=[round(BA-s0,2),round(BB-s0,2)],rocks=rocks,cross=[[round(f0-s0,1),1],[round(m0-s0,1),2]],station=dict(s=round(m0-s0,1),name='pedler',p=[0,0],sid=[]))
    T['track']=[[round(float(a_),2),round(float(b_),2),round(float(d_),3)] for a_,b_,d_ in np.c_[c,z][np.r_[np.arange(s0,s1,2),s1]]]
    json.dump(T,open(O+'scene.json','w'),separators=(',',':'))
if __name__=='__main__':
    for k in sys.argv[1:] or 'op': build(k)
