# paddock tone from the 1949 aerials into the green channel of fields.png (128 = neutral)
import cv2,numpy as np,sys
from scipy import ndimage as nd
def tone(mos,out,boxes=()):
    a=cv2.imread(mos,0); F=cv2.imread(out); ny,nx=F.shape[:2]; s=cv2.resize(a,(nx//2,ny//2),interpolation=cv2.INTER_AREA)
    bg=cv2.medianBlur(cv2.resize(s,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),51); bg=cv2.resize(bg,(nx//2,ny//2)).astype(np.float32)
    m=cv2.morphologyEx(((bg-cv2.medianBlur(s,5))>38).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); lab,n,st,_=cv2.connectedComponentsWithStats(m)[1],0,cv2.connectedComponentsWithStats(m)[2],0
    big=np.isin(lab,[i for i in range(1,len(st)) if st[i,4]>900 or max(st[i,2:4])>90]).astype(np.uint8); m=cv2.dilate(big,np.ones((7,7),np.uint8))
    q=cv2.morphologyEx(s,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); q=cv2.inpaint(q,(m*255).astype(np.uint8),9,cv2.INPAINT_TELEA); q=cv2.bilateralFilter(q,9,22,5).astype(np.float32)
    lo=cv2.GaussianBlur(q,(0,0),110); r=(q-lo)/45.; r=np.tanh(r*.9)
    e=np.ones_like(r); e[:12]=np.linspace(0,1,12)[:,None]; e[-12:]=np.linspace(1,0,12)[:,None]; r*=e
    w=np.ones_like(r)
    for x0,y0,x1,y1 in boxes: w[int(y0/2):int(y1/2),int(x0/2):int(x1/2)]=0
    r*=cv2.GaussianBlur(w,(0,0),5)
    g=np.clip(128+r*110,1,255); g=cv2.resize(cv2.GaussianBlur(g,(0,0),1.1),(nx,ny)); F[:,:,1]=(np.round(g/4)*4).clip(0,255).astype(np.uint8); F[:,:,0]=0; cv2.imwrite(out,F,[cv2.IMWRITE_PNG_COMPRESSION,9]); return F,m
A,ma=tone('mos.png','site/m/fields.png'); B_,mb=tone('h/mosh.png','site/h/fields.png',[(0,0,1800,45),(840,40,980,200),(0,2270,280,2650),(1660,1840,1800,2650),(0,1980,40,2650),(620,2400,730,2560)])
tone('n/mosn.png','site/n/fields.png',[(0,0,2800,330),(0,1760,480,2200),(1380,1880,1830,2200),(520,1430,680,1690)])
v=np.hstack([cv2.resize(A[:,:,1],None,fx=.4,fy=.4),np.zeros((1020,10),np.uint8)]); w=cv2.resize(B_[:,:,1],None,fx=.4,fy=.4); H=max(v.shape[0],w.shape[0]); o=np.zeros((H,v.shape[1]+w.shape[1]),np.uint8); o[:v.shape[0],:v.shape[1]]=v; o[:w.shape[0],v.shape[1]:]=w; cv2.imwrite('tone.jpg',o)
# 1959 aerials. Neutral boxes cover the preview watermark
tone('o/mosm.png','site/o/fields.png',[(480,1990,700,2220),(1390,1790,1600,2160),(1450,0,1600,520),(0,0,20,2700)])
tone('o/mosp.png','site/p/fields.png',[(540,370,1860,750),(570,0,790,240),(1420,280,1680,440),(1430,870,1800,1110)])
