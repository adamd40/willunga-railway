import numpy as np,base64,json,sys
d=sys.argv[1]; H=np.load(d+'/pedler_dem.npy').astype(np.float32); T=np.load(d+'/pedler_track.npy')
ny,nx=H.shape
for r,c in np.argwhere(H<-100):
    w=H[max(r-15,0):r+16,max(c-15,0):c+16]; H[r,c]=np.median(w[w>-100]) if (w>-100).any() else 0
dist=np.full(H.shape,99,np.float32); bed=np.zeros_like(H)
Y,X=np.mgrid[0:ny,0:nx]; X=X+0.5; Y=ny-Y-0.5
for x,y,z in T:
    c=int(x); r=int(ny-y); r0,r1,c0,c1=max(r-11,0),min(r+12,ny),max(c-11,0),min(c+12,nx)
    q=np.hypot(X[r0:r1,c0:c1]-x,Y[r0:r1,c0:c1]-y); m=q<dist[r0:r1,c0:c1]; dist[r0:r1,c0:c1][m]=q[m]; bed[r0:r1,c0:c1][m]=z
w=np.clip((9-dist)/4,0,1)*(np.abs(H-bed)<1.2); H=H*(1-w)+(bed-0.18)*w
S=3; base=float(np.floor(H.min()))
G=H[1::S,1::S]                      # sample centres at x=1.5+3i, y=ny-1.5-3j
q=np.round((G-base)*100).astype('<u2')
data=dict(nx=q.shape[1],ny=q.shape[0],step=S,x0=1.5,y0=ny-1.5,base=base,
  h=base64.b64encode(q.tobytes()).decode(),
  t=[[round(float(a),2),round(float(b),2),round(float(c-base),2)] for a,b,c in T[::2]])
html=open('app.html').read().replace('/*DATA*/null',json.dumps(data,separators=(',',':')))
open(sys.argv[2],'w').write(html); print(len(html), q.shape)
