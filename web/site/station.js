// Willunga station yard, early 1950s.
// Position, platform edge and turntable pit: 1 m LiDAR. Building: M.B.C. view 18.5.1957, 1925 and 1916 glass plates (History Trust), 2008/2013 photos.
// Water tower proportions: National Trust photo, checked against its 25,000 gallon capacity. Goods shed and crane: scaled by eye from the 1925 plate.
// Local axes: x west from main track centre, y up from the track point (rail head .503), z north; 0 = south end of the surviving platform wall. Metres.
import * as THREE from 'three';
import {tools,labelMesh} from './rx.js';
const PT=.503+.87;export const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export function corr(){const n=document.createElement('canvas');n.width=64;n.height=4;const g=n.getContext('2d');for(let i=0;i<64;i++){const a=Math.cos(i/64*Math.PI*2)*.62;g.fillStyle=`rgb(${127+a*127|0},127,${127+Math.sqrt(1-a*a)*127|0})`;g.fillRect(i,0,1,4)}const t=new THREE.CanvasTexture(n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/.076,1);t.anisotropy=8;return t}
export function sheet(rust,seed){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=rnd(seed);g.fillStyle='#b9bab6';g.fillRect(0,0,512,512);
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){const v=172+r()*32|0;g.fillStyle=`rgb(${v},${v},${v-4})`;g.fillRect(i*64,j*128,64,128);g.fillStyle='rgba(60,50,40,.35)';g.fillRect(i*64,j*128,1.5,128);g.fillRect(i*64,j*128+126,64,2)}
 for(let i=0;i<260;i++){const x=r()*512,y=r()*512,l=20+r()*120;g.fillStyle=r()<rust?`rgba(${120+r()*40|0},${70+r()*20|0},42,${.05+r()*.16})`:`rgba(80,82,82,${r()*.12})`;g.fillRect(x,y,2+r()*9,l)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/6.1,1/7.2);t.anisotropy=8;return t}
function render(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),r=rnd(41);g.fillStyle='#b5ad9d';g.fillRect(0,0,1024,512);
 for(let i=0;i<5200;i++){const v=r();g.fillStyle=v<.5?`rgba(90,82,70,${r()*.16})`:`rgba(225,218,202,${r()*.18})`;g.beginPath();g.ellipse(r()*1024,r()*512,1+r()*4,1+r()*4,0,0,7);g.fill()}
 for(let i=0;i<150;i++){const x=r()*1024,y=512*(r()<.6?.10:.5)*(.6+r()*.6),l=30+r()*150,w=2+r()*14,q=g.createLinearGradient(0,y,0,y+l);const k=r()<.65?'60,55,48':'214,206,190';q.addColorStop(0,`rgba(${k},${.08+r()*.2})`);q.addColorStop(1,`rgba(${k},0)`);g.fillStyle=q;g.fillRect(x,y,w,l)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t}
export function buildStation(TX,groundAt){
 const V=o=>new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,...o}),S=o=>new THREE.MeshStandardMaterial(o),nm=corr();
 const M={board:V({roughness:.8}),trim:V({roughness:.7}),timber:S({...TX.wood,color:0x8f8375,roughness:.95}),tarred:S({...TX.wood,color:0x857a6d,roughness:.95}),
  roof:S({map:sheet(.35,5),normalMap:nm,roughness:.5,metalness:.55,side:THREE.DoubleSide}),iron:S({map:sheet(.75,9),normalMap:nm,color:0xcfc8bd,roughness:.65,metalness:.4,side:THREE.DoubleSide}),
  gravel:S({map:TX.ballast.map,normalMap:TX.ballast.normalMap,color:new THREE.Color(1.75,1.55,1.25),roughness:1}),conc:S({map:render(),roughness:.95,side:THREE.DoubleSide}),
  steel:S({color:0x4a4641,roughness:.55,metalness:.7}),glass:S({color:0x26302f,roughness:.08,metalness:.2,envMapIntensity:1.5}),white:S({color:0xe6e2d6,roughness:.6}),dark:S({color:0x15120f,roughness:.95}),door:V({roughness:.6}),lamp:S({color:0xdedbd0,roughness:.35,side:THREE.DoubleSide}),blind:S({color:0xb8ab8c,roughness:.9}),sack:S({color:0x9c875f,roughness:1})};
 const {kit,box,cyl,lathe,shape,pipe,along}=tools(M,{board:[.56,.44,.255],trim:[.115,.052,.034],door:[.50,.40,.24]},[.30,.23,.15]);
 const g=new THREE.Group(),K=kit(),R=rnd(31);
 // timber with texture running along the length, uv in metres
 const plank=(m,w,h,l,x,y,z,rx=0,ry=0,rz=0)=>{const b=box(w,h,l),u=b.attributes.uv,p=b.attributes.position,n=b.attributes.normal,D=[w,h,l],a=D.indexOf(Math.max(...D)),off=R()*7;for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],N=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs),o=[0,1,2].filter(q=>q!==a),t=N[o[0]]>.5?o[1]:o[0];u.setXY(i,N[a]>.5?c[o[0]]/1.4+off:c[t]/1.4+off,N[a]>.5?c[o[1]]/1.4:c[a]/1.4+off)}K.put(m,b,x,y,z,rx,ry,rz)};
 // flat polygon in 3D; uv metres: u along dir, v up the slope
 const poly=(m,pts,dir,s=1)=>{const P=pts.map(p=>new THREE.Vector3(...p)),d=new THREE.Vector3(...dir).normalize(),n=new THREE.Vector3();for(let i=1;i<P.length-1;i++)n.add(new THREE.Vector3().subVectors(P[i],P[0]).cross(new THREE.Vector3().subVectors(P[i+1],P[0])));n.normalize();const v=new THREE.Vector3().crossVectors(n,d),q=P.map(p=>new THREE.Vector2(p.dot(d),p.dot(v))),f=THREE.ShapeUtils.triangulateShape(q,[]),b=new THREE.BufferGeometry(),A=[],U=[];for(const t of f)for(const i of t){A.push(P[i].x,P[i].y,P[i].z);U.push(q[i].x*s,q[i].y*s)}b.setAttribute('position',new THREE.Float32BufferAttribute(A,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));b.computeVertexNormals();K.put(m,b)};
 const quad=(m,x0,x1,z0,z1,y,s=.7)=>poly(m,[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],[1,0,0],s);

 // ---------- platform: gravel surface, timber face and coping (as 1925 and 1957)
 const zA=-32,zB=43,xF=1.72,xB=9.6;quad('gravel',xF+.2,xB,zA,zB,PT);
 for(const [z0,z1] of [[zA,zA-10],[zB,zB+7]]){const p=[[xF+.2,PT,z0],[xF+.2,.10,z1],[xB,.10,z1],[xB,PT,z0]];poly('gravel',z1>z0?p:p.reverse(),[1,0,0],.7);const t=[[xF+.05,PT,z0],[xF+.05,.0,z0],[xF+.05,.0,z1],[xF+.05,.10,z1]];poly('tarred',z1>z0?t.reverse():t,[0,0,1],.7);const L=Math.hypot(PT-.1,z1-z0);plank('timber',.26,.1,L,xF+.12,(PT+.1)/2,(z0+z1)/2,Math.atan2(PT-.1,Math.abs(z1-z0))*Math.sign(z1-z0));
  poly('tarred',z1>z0?[[xB,PT,z0],[xB,-.2,z0],[xB,-.2,z1]]:[[xB,PT,z0],[xB,-.2,z1],[xB,-.2,z0]],[0,0,1],.7)}
 for(let z=zA;z<zB-.1;z+=3){const L=Math.min(3,zB-z);plank('timber',.27,.1,L-.012,xF+.125+(R()-.5)*.012,PT-.03,z+L/2);for(let i=0;i<6;i++)plank('tarred',.05,.205,L-.01,xF+.07,.15+i*.21+(R()-.5)*.008,z+L/2)}
 for(let z=zA;z<=zB;z+=1.875)plank('tarred',.15,PT+.25,.15,xF+.17,PT/2-.2,z);

 // ---------- station building
 const X0=5.1,X1=11.6,Z0=10,Z1=27,WH=3.05,Y0=PT+.08;
 // weatherboard wall from a to b (outward normal to the right of a->b seen from above), openings [centre, width, sill, head, kind]
 const wall=(ax,az,bx,bz,ops,h=WH)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,nx=uz,nz=-ux,ry=Math.atan2(ux,uz),pt=(u,o)=>[ax+ux*u+nx*o,az+uz*u+nz*o],BH=.165,n=Math.ceil(h/BH);
  const put=(m,w,hh,l,u,y,o,rz=0)=>{const [x,z]=pt(u,o);const q=box(w,hh,l);q.rotateZ(rz);K.put(m,q,x,y,z,0,ry)};
  for(let i=0;i<n;i++){const y=Y0+(i+.5)*BH;if(y>Y0+h)break;let sp=[[0,L]];for(const [c,w,a,b] of ops)if(y>Y0+a-.02&&y<Y0+b+.02)sp=sp.flatMap(([p,q])=>[[p,Math.min(q,c-w/2)],[Math.max(p,c+w/2),q]].filter(([p,q])=>q-p>.04));for(const [p,q] of sp){const k=q-p>5?2:1;for(let e=0;e<k;e++){const l=(q-p)/k;put('board',.022,BH+.022,l-(k>1?.004:0),p+l*(e+.5),y,.012,-Math.sign(1)*.085)}}}
  for(const u of [.0,L])put('trim',.13,h,.13,u,Y0+h/2,-.02);put('trim',.05,.24,L,L/2,Y0-.04,.03);put('trim',.045,.16,L,L/2,Y0+h-.06,.03);
  for(const [c,w,a,b,k] of ops){const H=b-a,y=Y0+(a+b)/2;for(const q of [-1,1])put('trim',.07,H+.14,.10,c+q*(w/2+.02),y,.025);put('trim',.075,.12,w+.24,c,Y0+b+.05,.028);
   if(k==='win'){put('trim',.12,.06,w+.26,c,Y0+a-.03,.05);put('glass',.01,H,w,c,y,-.05);put('blind',.01,H*.34,w,c,Y0+b-H*.17,-.075);for(const q of [-1,1])put('trim',.05,H,.05,c+q*(w/2-.03),y,-.02);for(const yy of [a+.03,(a+b)/2,b-.03])put('trim',.05,.05,w,c,Y0+yy,-.015);put('trim',.03,H,.025,c,y,-.025)}
   else{const m=k==='pale'?'door':'trim';put(m,.045,H,w,c,y,-.03);if(k==='pale'){for(const q of [.25,.75])for(const e of [-.22,.22])put('trim',.012,H*.36,w*.32,c+e*w,Y0+a+H*q,-.004)}else for(let e=1;e<7;e++)put('dark',.012,H,.008,c-w/2+e*w/7,y,-.006);put('steel',.05,.05,.1,c+w*.38,Y0+a+1.02,.01)}}};
 wall(X0,Z1,X0,Z0,[[2.6,1.0,.85,2.55,'win'],[4.9,1.0,0,2.45,'trim'],[7.4,1.0,.85,2.55,'win'],[10.3,1.0,.85,2.55,'win'],[15.2,.95,0,2.45,'pale']]);
 wall(X0,Z0,X1,Z0,[[1.25,.95,0,2.25,'trim'],[2.9,.95,0,2.25,'pale']]);wall(X1,Z0,X1,Z1,[[3,.9,.9,2.4,'win'],[8.5,.95,0,2.4,'trim'],[13,.9,.9,2.4,'win']]);wall(X1,Z1,X0,Z1,[[3.2,.95,.9,2.4,'win']]);
 for(const z of [13.2,16.2,18.4,21,25.6])K.put('trim',box(.05,WH,.11),X0-.03,Y0+WH/2,z);
 K.put('dark',box(X1-X0-.35,WH,Z1-Z0-.35),(X0+X1)/2,Y0+WH/2,(Z0+Z1)/2);
 {const o=.38,yE=Y0+WH+.02,cx=(X0+X1)/2,hs=(X1-X0)/2+o,T=Math.tan(.60),H=hs*T,h1=H*.66,i1=h1/T,a=Z0-o,b=Z1+o,k=hs*(1-h1/H),lo=.32; // hipped roof with a gablet at each end
  for(const s of [1,-1]){const E=[[cx+s*hs,yE,a],[cx+s*k,yE+h1,a+i1],[cx+s*k,yE+h1,a+i1-lo],[cx,yE+H,a+i1-lo],[cx,yE+H,b-i1+lo],[cx+s*k,yE+h1,b-i1+lo],[cx+s*k,yE+h1,b-i1],[cx+s*hs,yE,b]];poly('roof',s>0?E.reverse():E,[0,0,1])}
  for(const [z,d] of [[a,1],[b,-1]]){const E=[[cx-hs,yE,z],[cx+hs,yE,z],[cx+k,yE+h1,z+d*i1],[cx-k,yE+h1,z+d*i1]];poly('roof',d>0?E.reverse():E,[1,0,0]);const zg=z+d*i1;K.put('dark',shape([[-k,0],[k,0],[0,H-h1]],.02),cx,yE+h1,zg+d*.02);for(let q=0;q<5;q++){const y=.08+q*.15,w=(1-y/(H-h1))*k;if(w>.05)K.put('trim',box(2*w,.09,.02),cx,yE+h1+y,zg,d*.6)}
   for(const s of [1,-1]){const L=Math.hypot(k,H-h1)+.1;K.put('trim',box(L,.16,.04),cx+s*k/2,yE+(h1+H)/2-.05,zg-d*lo,0,0,-s*Math.atan2(H-h1,k));const A=new THREE.Vector3(cx+s*hs,yE,z),B=new THREE.Vector3(cx+s*k,yE+h1,zg);pipe(K,'roof',[A.toArray(),B.toArray()],.07,2)}}
  pipe(K,'roof',[[cx,yE+H,a+i1-lo],[cx,yE+H,b-i1+lo]],.09,2);for(const z of [a+i1+1.4,b-i1-1.4]){K.put('roof',cyl(.13,.5,14),cx,yE+H+.2,z);K.put('roof',cyl(.02,.18,14,.24),cx,yE+H+.52,z)}
  for(const s of [1,-1])K.put('steel',cyl(.065,b-a,8),cx+s*(hs+.05),yE-.03,(a+b)/2,along);for(const z of [a-.05,b+.05])K.put('steel',cyl(.065,2*hs,8),cx,yE-.03,z,0,0,along);for(const [x,z] of [[X1+.08,Z0+.1],[X1+.08,Z1-.1]])K.put('steel',cyl(.045,WH,8),x,Y0+WH/2,z);
  // platform canopy, reaching past the north end
  const c0=Z0+.3,c1=Z1+2.4,xi=X0-.02,xo=2.35,yi=Y0+WH-.02,yo=Y0+WH-.36;poly('roof',[[xi,yi,c1],[xo,yo,c1],[xo,yo,c0],[xi,yi,c0]],[0,0,1]);K.put('trim',box(.045,.26,c1-c0),xo,yo-.05,(c0+c1)/2);for(const z of [c0,c1])K.put('trim',box(Math.hypot(xi-xo,yi-yo),.2,.04),(xi+xo)/2,(yi+yo)/2-.07,z,0,0,Math.atan2(yi-yo,xi-xo));K.put('steel',cyl(.055,c1-c0,8),xo-.06,yo+.02,(c0+c1)/2,along);
  for(let z=c0+.2;z<=c1;z+=1.7){K.put('trim',box(xi-xo,.09,.06),(xi+xo)/2,(yi+yo)/2-.1,z,0,0,Math.atan2(yi-yo,xi-xo));if(z<Z1)K.put('trim',box(1.75,.07,.06),X0-.78,Y0+WH-.83,z,0,0,-.72)}
  K.put('blind',box(xi-xo-.1,.01,c1-c0-.1),(xi+xo)/2,(yi+yo)/2-.05,(c0+c1)/2,0,0,Math.atan2(yi-yo,xi-xo))}
 K.put('white',box(.02,.5,.72),X0-.07,Y0+1.9,22.1);K.put('blind',box(.012,.42,.3),X0-.085,Y0+1.9,21.95);K.put('blind',box(.012,.42,.3),X0-.085,Y0+1.9,22.28);
 for(const z of [14.4,23.3]){for(const y of [.42,.62,.78])K.put('trim',box(y<.5?.36:.04,y<.5?.04:.11,1.9),X0-(y<.5?.38:.2),PT+y,z);for(const q of [-.8,.8])K.put('trim',box(.36,.42,.06),X0-.38,PT+.21,z+q)}
 // luggage barrow
 {const z=28.4,x=4.2;K.put('trim',box(.62,.05,1.5),x,PT+.42,z);for(const s of [-1,1]){K.put('steel',cyl(.17,.05,16),x+s*.33,PT+.17,z+.4,0,0,along);K.put('trim',box(.05,.05,.9),x+s*.27,PT+.72,z-1.05,-.6)}K.put('trim',box(.05,.36,.05),x,PT+.2,z-.6);K.put('timber',box(.45,.4,.6),x,PT+.65,z+.2)}
 // ---------- name board, lamps, pole
 for(const z of [-13.4,-10.6])plank('timber',.12,3.1,.12,5.9,PT+1.35,z);K.put('white',box(.06,.6,3.3),5.9,PT+2.45,-12);for(const s of [1,-1]){K.put('dark',box(.075,.045,3.36),5.9,PT+2.45+s*.3,-12)}
 const signs=[];for(const s of [1,-1]){const m=labelMesh('WILLUNGA',3.1,.5,'#e9e5d8','#14120f','#e9e5d8');m.position.set(5.9+s*.034,PT+2.45,-12);m.rotation.y=s*Math.PI/2;signs.push(m)}
 const pole=(x,z,h,lampY)=>{K.put('timber',cyl(.15,h,12,.1),x,PT+h/2-.3,z);for(const y of [h-.5,h-1.15]){plank('timber',2.3,.1,.09,x,PT+y,z+.12);for(const q of [-1.05,-.62,.62,1.05])K.put('white',cyl(.03,.13,8,.045),x+q,PT+y+.12,z+.12)}for(const s of [1,-1])pipe(K,'steel',[[x,PT+h-1.75,z+.12],[x+s*.6,PT+h-1.2,z+.13]],.014,2);if(lampY){pipe(K,'steel',[[x,PT+lampY,z],[x-1.0,PT+lampY+.04,z],[x-1.35,PT+lampY-.02,z],[x-1.38,PT+lampY-.18,z]],.022,16);K.put('lamp',lathe([[.03,.12],[.07,.1],[.27,.0],[.265,-.012]],24),x-1.38,PT+lampY-.3,z);K.put('lamp',new THREE.SphereGeometry(.055,10,8),x-1.38,PT+lampY-.33,z)}};
 pole(7.1,3.2,8.6,5.6);pole(8.2,34.5,8.2,0);
 for(const [z,h] of [[-24,0],[38,0]]){K.put('white',cyl(.05,3.3,10,.04),6.2,PT+1.6,z);K.put('steel',box(.5,.03,.03),6.2,PT+2.9,z);K.put('lamp',cyl(.17,.34,4,.1),6.2,PT+3.42,z,0,.78);K.put('steel',cyl(.03,.2,4,.2),6.2,PT+3.69,z,0,.78)}
 // galvanised rainwater barrels beside the pole
 for(const [x,z,y] of [[6.35,4.0,0],[6.35,4.0,.86]]){K.put('steel',lathe([[0,0],[.27,0],[.31,.2],[.325,.43],[.31,.66],[.27,.85],[0,.85]],24),x,PT+y,z);for(const q of [.14,.3,.56,.72])K.put('iron',cyl(.325-Math.abs(q-.43)*.12,.035,24),x,PT+y+q,z)}
 // paling fence, and post and wire behind the building
 for(let z=zA+1;z<Z0-1.4;z+=.105){const h=1.05+R()*.05;K.put('tarred',box(.02,h,.075),10.0,PT+h/2-.02,z,(R()-.5)*.03)}for(const y of [.3,.8])plank('tarred',.07,.07,Z0-2.4-zA,10.06,PT+y,(zA+Z0-.4)/2);
 // ---------- goods shed: track runs through the west bay, loading floor in the east bay
 {const w=-8.1,e=-19,a=-22.5,b=-6.5,ey=5.0,rx=-13.4,ry=7.35,fl=1.55,ov=.5,sl=(ry-ey)/(w-rx),se=(ry-ey)/(rx-e);
  poly('iron',[[w+ov,ey-ov*sl,a-ov],[w+ov,ey-ov*sl,b+ov],[rx,ry,b+ov],[rx,ry,a-ov]].reverse(),[0,0,1]);poly('iron',[[e-2.2,ey-2.2*se*.8,a-ov],[e-2.2,ey-2.2*se*.8,b+ov],[rx,ry,b+ov],[rx,ry,a-ov]],[0,0,1]);pipe(K,'iron',[[rx,ry+.03,a-ov],[rx,ry+.03,b+ov]],.1,2);
  const n=4;for(let i=0;i<=n;i++){const z=a+(b-a)*i/n;for(const x of [w,rx,e])plank('timber',.2,(x===rx?ry:ey)+.4,.2,x===rx?-13.05:x,((x===rx?ry-.45:ey)-.4)/2,z);for(const [x0,y0,x1,y1] of [[w,ey-.1,rx,ry-.12],[e,ey-.1,rx,ry-.12]]){const L=Math.hypot(x1-x0,y1-y0);plank('timber',L,.18,.09,(x0+x1)/2,(y0+y1)/2-.05,z,0,0,Math.atan2(y1-y0,x1-x0)-(x1<x0?Math.PI:0))}plank('timber',w-e,.2,.1,(w+e)/2,ey-.05,z)}
  poly('iron',[[w+.1,1.95,a],[w+.1,1.95,b],[w+.1,ey,b],[w+.1,ey,a]],[0,0,1]);poly('iron',[[e-.1,.0,a],[e-.1,.0,b],[e-.1,ey,b],[e-.1,ey,a]].reverse(),[0,0,1]);for(const y of [2.0,3.5])plank('timber',.08,.1,b-a,w+.02,y,(a+b)/2);
  K.put('trim',box(.06,2.6,2.8),e-.16,fl+1.3,(a+b)/2);for(let i=-3;i<4;i++)K.put('dark',box(.02,2.6,.012),e-.2,fl+1.3,(a+b)/2+i*.4);
  for(const [z,s] of [[a-.02,-1],[b+.02,1]]){const top=x=>x>rx?ry-(x-rx)*sl:ry-(rx-x)*se,A=[[-12.95,fl-1.5],[-12.95,4.2]];for(let i=0;i<=12;i++){const t=i/12;A.push([-12.95+t*(w+12.95-.12),4.2+Math.sin(t*Math.PI)*.75])}A.push([w,4.2],[w,ey],[rx,ry],[e,ey],[e,fl-1.5]);const P=A.map(([x,y])=>[x,y,z]);poly('iron',s>0?P.reverse():P,[1,0,0]);
   for(const [x0,x1] of [[w+ov,rx],[e-2.2,rx]]){const y0=x0>rx?ey-ov*sl:ey-2.2*se*.8,L=Math.hypot(x1-x0,ry-y0);plank('trim',L,.2,.05,(x0+x1)/2,(y0+ry)/2-.05,z+s*(ov+.02),0,0,Math.atan2(ry-y0,x1-x0)-(x1<x0?Math.PI:0))}}
  // floor
  for(let z=a+.1;z<b;z+=.2)plank('timber',6.0,.06,.19,-15.95,fl-.03,z);for(let z=a;z<=b;z+=1.6)plank('tarred',.16,fl+.3,.16,-12.95,fl/2-.2,z);for(let i=0;i<4;i++)plank('tarred',.05,.3,b-a,-12.9,.18+i*.34,(a+b)/2);
  const r=rnd(5);for(let i=0;i<26;i++){const k=new THREE.SphereGeometry(.5,10,6);k.scale(.82,.32,.5);K.put('sack',k,-17.6+(i%3)*.75+(r()-.5)*.1,fl+.16+((i/9|0))*.27,a+2+((i/3|0)%3)*.55+(r()-.5)*.1,0,r()*.3)}for(const [x,z,q] of [[-15,-9,.8],[-15.9,-9.2,.7],[-15.4,-10.2,.6],[-14.2,-15,.9]])plank('timber',q,q*.8,q*1.1,x,fl+q*.4,z,0,r())}
 // ---------- crane platform and hand crane
 {const a=-46,b=-34,e=-19,w=-12.9,h=1.55;for(let z=a+.1;z<b;z+=.21)plank('timber',w-e,.07,.2,(w+e)/2,h-.035,z);for(const [x,l] of [[w,1],[e,1]])for(let i=0;i<5;i++)plank('tarred',.12,.28,b-a,x,.12+i*.3,(a+b)/2);for(const z of [a,b])for(let i=0;i<5;i++)plank('tarred',w-e,.28,.12,(w+e)/2,.12+i*.3,z);
  const C=[-15.3,-40],q=new THREE.Group(),k=kit(),bx=(m,...d)=>k.put(m,box(...d));k.put('steel',cyl(.75,.12,28),0,.06,0);k.put('steel',cyl(.2,2.5,18,.14),0,1.3,0);k.put('steel',cyl(.24,.12,18),0,2.55,0);
  const J=6.6,t=.24;for(const s of [1,-1]){k.put('timber',box(.15,J,.2),s*.2,.55+J/2*Math.cos(t),.35+J/2*Math.sin(t),t);k.put('steel',box(.045,1.5,.62),s*.33,1.0,.05);pipe(k,'steel',[[s*.12,2.55,0],[s*.16,.55+J*Math.cos(t)-.1,.35+J*Math.sin(t)-.1]],.022,2)}
  const tx=.35+J*Math.sin(t),ty=.55+J*Math.cos(t);k.put('steel',cyl(.24,.09,22),0,ty,tx,0,0,along);pipe(k,'steel',[[0,1.35,.25],[0,ty+.1,tx-.22]],.012,2);pipe(k,'steel',[[0,ty,tx+.24],[0,2.4,tx+.24]],.012,2);k.put('steel',new THREE.TorusGeometry(.09,.025,8,18,4.6),0,2.28,tx+.24,0,Math.PI/2);
  k.put('steel',cyl(.17,.55,20),0,1.35,.12,0,0,along);for(const [r,x,y,z] of [[.52,.42,1.35,.12],[.15,.42,.95,-.42]]){k.put('steel',new THREE.TorusGeometry(r,.035,8,40),x,y,z,0,Math.PI/2);for(let i=0;i<6;i++)k.put('steel',box(.03,r*2,.04),x,y,z,i*Math.PI/6)}for(const s of [1,-1]){k.put('steel',box(.03,.42,.05),s*.62,1.1,-.42,s*.5);k.put('timber',cyl(.022,.3,8),s*.78,1.28,-.32,0,0,along)}k.put('steel',cyl(.02,1.3,8),0,.95,-.42,0,0,along);k.done(q);q.position.set(C[0],h,C[1]);q.rotation.y=2.4;g.add(q);
  const r=rnd(77);for(let i=0;i<14;i++)plank('timber',.22,.13,2.5,-18.2+(i%5)*.26,h+.08+(i/5|0)*.14,-44.2,0,Math.PI/2*0+(r()-.5)*.08)}
 // ---------- water column, tower, pit rim, buffer stops
 const gy=(x,z)=>groundAt(g,x,z);
 {const x=3.0,z=-72,y=gy(x,z);K.put('conc',box(.9,.3,.9),x,y+.05,z);K.put('steel',lathe([[.22,0],[.22,.12],[.13,.2],[.12,2.9],[.17,2.95],[.17,3.1],[.11,3.2],[.11,3.75],[0,3.8]],20),x,y+.15,z);pipe(K,'steel',[[x,y+3.62,z],[x,y+3.75,z+.5],[x,y+3.75,z+2.1],[x,y+3.62,z+2.35],[x,y+3.2,z+2.4]],.085,20);K.put('dark',cyl(.1,.8,12,.08),x,y+2.75,z+2.4);K.put('steel',new THREE.TorusGeometry(.2,.02,8,20),x+.2,y+1.3,z,0,Math.PI/2)}
 {const x=-7,z=-333,y=gy(x,z)-.15;K.put('conc',lathe([[2.62,0],[2.62,.5],[2.58,.55],[2.55,6.75],[2.72,6.95],[3.08,7.12],[3.17,7.35],[3.17,10.8],[3.22,10.85],[3.22,11.45],[3.17,11.5],[3.17,11.75],[3.0,11.75],[3.0,11.4]],64),x,y,z);K.put('dark',cyl(2.98,.05,48),x,y+11.35,z);
  for(const [a,yy,w,h] of [[.1,1.0,.95,2.0],[.1,6.0,.55,.85]]){const px=x+Math.sin(a)*2.56,pz=z+Math.cos(a)*2.56;K.put('white',box(w+.36,h+.34,.16),px,y+yy,pz,0,a);K.put('dark',box(w,h,.2),px,y+yy-.02,pz,0,a)}
  const a=-.62,cx=Math.sin(a),cz=Math.cos(a);for(const [r0,y0,y1] of [[2.75,.2,6.6],[3.38,6.4,12.6]]){for(const s of [-.22,.22])K.put('steel',box(.05,y1-y0,.05),x+cx*r0+cz*s,y+(y0+y1)/2,z+cz*r0-cx*s,0,a);for(let q=y0+.2;q<y1-(y1>12?1:0);q+=.3)K.put('steel',cyl(.013,.44,6),x+cx*r0,y+q,z+cz*r0,0,a,along)}const p=-.85;pipe(K,'steel',[[x+Math.sin(p)*2.72,y,z+Math.cos(p)*2.72],[x+Math.sin(p)*2.72,y+6.7,z+Math.cos(p)*2.72],[x+Math.sin(p)*3.3,y+7.1,z+Math.cos(p)*3.3],[x+Math.sin(p)*3.3,y+11.9,z+Math.cos(p)*3.3]],.055,30)}
 g.userData.pit=(px,pz)=>{const k=kit(),y=[0,1,2,3,4,5,6,7].map(i=>groundAt(g,px+Math.cos(i*.785)*10.4,pz+Math.sin(i*.785)*10.4)).sort((a,b)=>a-b)[4];k.put('conc',lathe([[9.15,-1.2],[9.15,.06],[9.55,.06],[9.55,-.6]],72),px,y,pz);k.put('conc',cyl(1.1,.5,24),px,y-1.35,pz);k.done(g)};
 const stop=(x,z)=>{for(const s of [-1,1]){plank('timber',.26,1.75,.26,x+s*.84,.62,z);plank('timber',.22,2.2,.2,x+s*.84,.45,z-.85,.85)}plank('timber',2.7,.36,.28,x,1.42,z+.2);K.put('white',box(2.7,.03,.29),x,1.61,z+.2)};stop(0,-294.2);stop(-10.6,-92);
 g.userData.finish=()=>{K.done(g);signs.forEach(m=>g.add(m))};
 return g}
