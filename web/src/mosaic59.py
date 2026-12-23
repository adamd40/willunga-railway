from r5 import *
def blend(E0,N1,w,h,S,rules):
    ny,nx=int(h*S),int(w*S);yy,xx=np.mgrid[0:ny,0:nx];e=E0+xx/S-270000;n=N1-yy/S-6100000;num=np.zeros((ny,nx),np.float32);den=np.zeros((ny,nx),np.float32);ref=None
    for k,fn in rules:
        a,v=ortho(k,E0,N1,w,h,S);a=a.astype(np.float32);lo=cv2.GaussianBlur(np.where(v,a,0),(0,0),60*S)/np.maximum(cv2.GaussianBlur(v.astype(np.float32),(0,0),60*S),1e-3)
        a=a-lo+118;w_=np.clip(fn(e,n),1e-4,1)*np.clip(cv2.distanceTransform(v.astype(np.uint8),cv2.DIST_L2,3)/(16*S),0,1);num+=a*w_;den+=w_
    o=np.where(den>0,num/np.maximum(den,1e-9),118);return np.clip(o,0,255).astype(np.uint8)
box=lambda e,n,a,b,c,d,s=12:np.clip((e-a)/s,0,1)*np.clip((b-e)/s,0,1)*np.clip((n-c)/s,0,1)*np.clip((d-n)/s,0,1)
def moana(S=2):
    u=lambda e,n:np.maximum(box(e,n,-9e3,9e3,3180,3925),np.clip((2395-n)/12,0,1))
    return blend(270400,6104200,1600,2700,S,[('9173',lambda e,n:(1-u(e,n))*(1-box(e,n,1660,9e3,2380,2625))*(1-box(e,n,1640,9e3,-9e3,3180))+box(e,n,1600,9e3,3840,3940)),('9172',lambda e,n:u(e,n)*(1-box(e,n,1600,9e3,3840,3940))),('9272',lambda e,n:.002+box(e,n,1840,9e3,-9e3,9e3))])
def pedler(S=2):
    wm=lambda e,n:np.maximum(box(e,n,1730,3080,740,1130),np.maximum(box(e,n,1800,2000,1270,1500),box(e,n,2630,3000,390,620)))
    return blend(271200,6101500,2500,1500,S,[('9273',lambda e,n:1+0*e)])
def grid(o,e0,n1,s,g=100):
    o=cv2.cvtColor(cv2.createCLAHE(2.,(6,6)).apply(o),cv2.COLOR_GRAY2BGR);H_,W_=o.shape[:2]
    for e in range(0,int(W_/s),g): x=int(e*s);cv2.line(o,(x,0),(x,H_),(0,200,255) if (e0+e)%500==0 else (90,90,0),1);cv2.putText(o,str(e0+e)[2:],(x+2,12),0,.4,(0,255,255),1)
    for n in range(0,int(H_/s),g): y=int(n*s);cv2.line(o,(0,y),(W_,y),(0,200,255) if (n1-n)%500==0 else (90,90,0),1);cv2.putText(o,str(n1-n)[3:],(2,y-2),0,.4,(0,255,255),1)
    return o
if __name__=='__main__':
    A=moana();cv2.imwrite('mosm.png',A);P=pedler();cv2.imwrite('mosp.png',P)
    cv2.imwrite('g1.jpg',grid(cv2.resize(A,None,fx=.3,fy=.3,interpolation=cv2.INTER_AREA),270400,6104200,.6));cv2.imwrite('g3.jpg',grid(cv2.resize(P,None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA),271200,6101500,.72))
