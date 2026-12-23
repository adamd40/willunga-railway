import numpy as np,cv2,math,sys,json
from scipy import ndimage as nd
B='/mnt/user-data/uploads/dev/willunga-railway/blender/build/'; T='/tmp/ph/tex/'; O='/home/claude/pr/site/'
H=np.load(B+'pedler_dem_full.npy').astype(np.float32); K=np.load(B+'pedler_track.npy'); R=np.load(B+'region_25m.npy')
ny,nx=H.shape
# distance to track + formation
Y,X=np.mgrid[0:ny,0:nx]; X=X+.5; Y=ny-Y-.5
from scipy.spatial import cKDTree
d,i=cKDTree(K[:,:2]).query(np.c_[X.ravel(),Y.ravel()]); d=d.reshape(H.shape).astype(np.float32); bed=K[i,2].reshape(H.shape)
near=np.abs(H-bed)<1.6
w=np.clip((5.2-d)/1.8,0,1); w=w*w*(3-2*w)*near
H=H*(1-w)+(bed-.12)*w
base=float(math.floor(H.min()))-1
# sun: Adelaide, December, ~48 deg altitude, just north of west
alt=math.radians(48); az=math.radians(273); sx,sy,sz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)  # east,north,up
def shift(a,dx,dy): # sample a at (col+dx,row+dy)
    M=np.float32([[1,0,-dx],[0,1,-dy]]); return cv2.warpAffine(a,M,(nx,ny),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
vis=np.full(H.shape,9.,np.float32)
for s in np.r_[np.arange(1,20,1),np.arange(20,90,3)]:
    vis=np.minimum(vis,(H+s*sz/math.cos(alt)-shift(H,sx/math.cos(alt)*s,-sy/math.cos(alt)*s))/(0.12*s+0.25))
sun=cv2.GaussianBlur(np.clip(vis+.5,0,1),(0,0),.7)
ao=np.zeros_like(H)
for k in range(16):
    a=k*math.pi/8; hz=np.zeros_like(H)
    for s in (1.5,3,5,8,13,20,32): hz=np.maximum(hz,(shift(H,math.cos(a)*s,math.sin(a)*s)-H)/s)
    ao+=1/(1+hz*hz)
ao/=16
q=np.round((H-base)*200).astype(np.uint16)
cv2.imwrite(O+'height.png',np.dstack([np.clip(d*10,0,255).astype(np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9])
cv2.imwrite(O+'light.webp',np.dstack([np.zeros_like(q,np.uint8),(sun*255).astype(np.uint8),(ao*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,88])
# region 75 m
S=3; r=R.reshape(360,3,280,3); 
with np.errstate(all='ignore'):
    import warnings; warnings.simplefilter('ignore'); r=np.nanmean(r.transpose(0,2,1,3).reshape(360,280,9),2)
nan=np.isnan(r); lab,n=nd.label(nan); sea=np.isin(lab,np.unique(lab[:,0][lab[:,0]>0]))
idx=nd.distance_transform_edt(nan,return_distances=False,return_indices=True); r=r[tuple(idx)]
r[sea]=-8; r[(r<.3)&~sea]=.3
q=np.round((r+20)*100).astype(np.uint16)
cv2.imwrite(O+'region.png',np.dstack([np.zeros(q.shape,np.uint8),(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]))
# planting, by landform
rng=np.random.default_rng(7)
f=H[::2,::2]; lo=nd.minimum_filter(f,61); tpi=f-nd.uniform_filter(f,75); gy,gx=np.gradient(nd.gaussian_filter(f,2),2); slope=np.hypot(gx,gy)
creek=(f-lo<3.0)&(tpi<-1.8); print('creek share',creek.mean())
dd=d[::2,::2]; cl=nd.gaussian_filter(rng.standard_normal(f.shape),22); cl/=cl.std()
trees=[];occ=[]
def put(kind,n,prob,gap):
    c=0
    for _ in range(n*60):
        if c>=n: break
        a,b=rng.integers(3,f.shape[0]-3),rng.integers(3,f.shape[1]-3)
        if rng.random()>prob[a,b] : continue
        x,y=b*2+rng.random()*2,ny-a*2-rng.random()*2
        if any((x-u)**2+(y-v)**2<max(gap,g)**2 for u,v,g in occ): continue
        occ.append((x,y,gap)); trees.append([kind,round(x,1),round(y,1),round(float(rng.uniform(.72,1.2)),2),round(float(rng.uniform(0,6.28)),2)]); c+=1
    print(kind,c)
far=lambda m:(dd>m)*1.
put(0,130,creek*far(13),8)                                          # river red gum: creek flats
put(1,95,((~creek)&(tpi<.8)&(cl>.5)&(slope<.35))*.8*far(15),9)      # SA blue gum
put(2,120,((~creek)&(cl<-.5)&(slope<.4))*.8*far(14),8)              # grey box
put(3,85,((slope>.12)&(tpi>.2)&(cl>-.4))*.8*far(12),6)              # drooping sheoak
put(4,190,((slope>.08)|creek)*.6*(cl>-.2)*far(7.5),3)               # golden wattle
json.dump(dict(nx=nx,ny=ny,base=base,sun=[sx,sz,-sy],region=dict(nx=280,ny=360,step=75,x0=265000+37.5-271700,y0=6120000-37.5-6100250),
  trees=trees,track=[[round(float(a),2),round(float(b),2),round(float(c),3)] for a,b,c in K[::2]]),open(O+'scene.json','w'),separators=(',',':'))
# ---- textures
def rd(n,s): return cv2.resize(cv2.imread(T+n+'.jpg'),(s,s),interpolation=cv2.INTER_AREA)
def wr(n,a,q=82): cv2.imwrite(O+n+'.webp',np.clip(a,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def tone(a,rgb,sat=.5,gain=1):  # shift mean colour to target, keep part of its own variation
    a=a.astype(np.float32); g=a.mean(2,keepdims=True); a=g+(a-g)*sat; return a/a.reshape(-1,3).mean(0)*np.float32(rgb[::-1])*gain
aoM=lambda n,s:(rd(n+'_ao',s)[...,:1]/255.)
wr('soil_col',rd('dry_ground_rocks_col',1024)*(.45+.55*aoM('dry_ground_rocks',1024))); wr('soil_nrm',rd('dry_ground_rocks_nrm',1024),86)
wr('wall_col',tone(rd('excavated_soil_wall_col',1024),(150,112,78),.9)*(.4+.6*aoM('excavated_soil_wall',1024))); wr('wall_nrm',rd('excavated_soil_wall_nrm',1024),86)
b=tone(rd('gravel_stones_col',1024),(124,113,101),.3); b=b.mean()+(b-b.mean())*.62; wr('ballast_col',tone(b,(124,113,101),1)*(.3+.7*aoM('gravel_stones',1024))); wr('ballast_nrm',rd('gravel_stones_nrm',1024),86)
wr('wood_col',tone(rd('rough_wood_col',1024),(112,96,82),.7)*(.4+.6*aoM('rough_wood',1024))); wr('wood_nrm',rd('rough_wood_nrm',1024))
wr('rust_col',rd('rust_coarse_01_col',512)); wr('gum_col',tone(rd('bark_bluegum_col',1024),(172,158,140),.8)); wr('gum_nrm',rd('bark_bluegum_nrm',512)); wr('box_col',tone(rd('eucalyptus_bark_col',1024),(122,112,102),.5)); wr('box_nrm',rd('eucalyptus_bark_nrm',512))
sky=cv2.resize(cv2.imread('/tmp/ph/sky.jpg'),(4096,2048),interpolation=cv2.INTER_AREA); wr('sky',sky,80)
l=cv2.GaussianBlur(cv2.imread('/tmp/ph/sky_1k.hdr',-1).sum(2),(0,0),2); a,b=np.unravel_index(l.argmax(),l.shape); print('sun u,v',b/l.shape[1],a/l.shape[0],'alt',90-180*a/l.shape[0])
# dry grass thatch, tileable: 2.4 m
import cairocffi as c
S=1536; s=c.ImageSurface(c.FORMAT_ARGB32,S,S); g=c.Context(s); hs=c.ImageSurface(c.FORMAT_ARGB32,S,S); hg=c.Context(hs)
sl=cv2.cvtColor(np.clip(tone(rd('dry_ground_rocks_col',S),(104,84,56),.6)*(.5+.5*aoM('dry_ground_rocks',S)),0,255).astype(np.uint8),cv2.COLOR_BGR2BGRA)
g.set_source_surface(c.ImageSurface.create_for_data(bytearray(sl.tobytes()),c.FORMAT_ARGB32,S,S)); g.paint(); hg.set_source_rgb(.1,.1,.1); hg.paint()
pal=np.array([(196,172,118),(178,150,96),(212,192,144),(150,122,76),(164,146,104),(128,108,66),(140,134,86)])/255.
N=30000
clump=nd.gaussian_filter(rng.standard_normal((64,64)),2.2,mode='wrap'); clump/=clump.std()
for k in range(N):
    x,y=rng.random(2)*S
    if clump[int(y/S*64),int(x/S*64)]<rng.normal(-.8,.7): continue
    L=rng.gamma(4,14); a=rng.random()*6.283; q=rng.normal(0,.35); z=k/N; col=pal[rng.integers(len(pal))]*(.42+.58*z)*rng.uniform(.85,1.1); wd=rng.uniform(1.0,2.6)
    for ox in (0,-S,S):
        for oy in (0,-S,S):
            u,v=x+ox,y+oy
            if u<-160 or v<-160 or u>S+160 or v>S+160: continue
            for ct,cc in ((g,col),(hg,(.15+.85*z,)*3)):
                ct.set_source_rgb(*np.clip(cc,0,1)); ct.set_line_width(wd); ct.move_to(u,v); ct.curve_to(u+L*.35*math.cos(a),v+L*.35*math.sin(a),u+L*.7*math.cos(a+q),v+L*.7*math.sin(a+q),u+L*math.cos(a+2*q),v+L*math.sin(a+2*q)); ct.stroke()
A=lambda t:np.frombuffer(t.get_data(),np.uint8).reshape(S,S,4)[...,:3].astype(np.float32)
im=A(s); h=cv2.GaussianBlur(np.tile(A(hs)[...,0],(1,1)),(0,0),1.1,borderType=cv2.BORDER_REFLECT)/255
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*3.2; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*3.2; n=np.dstack([-gx,gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
wr('grass_col',cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)); wr('grass_nrm',cv2.resize((n[...,::-1]*.5+.5)*255,(1024,1024),interpolation=cv2.INTER_AREA),86)
print('mean grass',im.reshape(-1,3).mean(0)[::-1])
