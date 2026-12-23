// Morphett Vale station, Emu Wines and township, late 1940s to early 1950s.
// Footprints and positions: 1949 SA Government aerial (survey 16, frames 24 and 25) registered to 1 m LiDAR.
// Winery elevations: D. Darian Smith photographs, State Library of SA BRG 397/2/46 (1946) and earlier ground views. Station: 1925 glass plate and 1946 aerials.
// House fronts, windows and colours are typical of the district, not individual records.
import * as THREE from 'three';
import {tools,labelMesh} from './rx.js';
import {corr,sheet,rnd} from './station.js';
function canv(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(1/rep[0],1/rep[1]);return t}
const stoneTex=()=>canv(512,512,(g)=>{const r=rnd(17);g.fillStyle='#b9ae98';g.fillRect(0,0,512,512);for(let y=0;y<512;){const h=26+r()*26;for(let x=-20;x<512;){const w=30+r()*62,v=r(),vv=r()*38,c=v<.6?[146+vv,134+vv*.95,112+vv*.85]:v<.88?[126+vv,121+vv,111+vv]:[160+vv,140+vv*.9,108+vv*.8];g.fillStyle=`rgb(${c.map(q=>q|0)})`;g.beginPath();g.roundRect(x+2,y+2,w-4,Math.min(h,512-y)-4,5);g.fill();for(let k=0;k<5;k++){g.fillStyle=`rgba(${r()<.5?'60,50,38':'230,220,196'},${r()*.14})`;g.fillRect(x+3+r()*(w-10),y+3+r()*(h-8),3+r()*12,2+r()*5)}x+=w}y+=h}},[2.6,2.6]);
const brickTex=()=>canv(512,512,(g)=>{const r=rnd(23);g.fillStyle='#a79c8c';g.fillRect(0,0,512,512);for(let j=0;j<32;j++)for(let i=-1;i<9;i++){const v=r()*36;g.fillStyle=`rgb(${128+v|0},${66+v*.6|0},${48+v*.45|0})`;g.fillRect(i*64+(j%2)*32+1.5,j*16+1.5,61,13)}},[1.92,2.75]);
const rendTex=()=>canv(512,512,(g)=>{const r=rnd(29);g.fillStyle='#fff';g.fillRect(0,0,512,512);for(let i=0;i<1500;i++){g.fillStyle=`rgba(${r()<.5?'120,104,82':'255,250,240'},${r()*.10})`;g.beginPath();g.ellipse(r()*512,r()*512,2+r()*26,2+r()*16,0,0,7);g.fill()}},[4,4]);
export function kitset(TX){
 const S=o=>new THREE.MeshStandardMaterial(o),V=o=>S({color:0xffffff,vertexColors:true,...o}),nm=corr(),rt=rendTex(),st=stoneTex(),plain=o=>S({map:rt,roughness:.92,...o}),iron=(c,r,sd,o={})=>S({map:sheet(r,sd),normalMap:nm,color:c,roughness:.55,metalness:.4,side:THREE.DoubleSide,...o});
 const M={roof:iron(0xffffff,.3,5),rust:iron(0xc9b7a4,.95,12,{metalness:.25}),red:iron(0x8f4438,.5,7,{metalness:.1,roughness:.7}),green:iron(0x5d7560,.4,8,{metalness:.1,roughness:.7}),wall:iron(new THREE.Color(1.16,1.13,1.05),.22,9,{metalness:.2,roughness:.7}),
  stone:S({map:st,roughness:.95}),brick:S({map:brickTex(),roughness:.95}),cream:plain({color:0xd9c69c}),white:plain({color:0xe9e4d6}),buff:plain({color:0xc4a87c}),grey:plain({color:0xb1ab9c}),trim:S({color:0x5a2e22,roughness:.7}),paint:V({roughness:.6}),dark:S({color:0x14120f,roughness:.95}),
  glass:S({color:0x2a3434,roughness:.08,metalness:.2,envMapIntensity:1.4}),frame:S({color:0xe2dcc9,roughness:.6}),timber:S({...TX.wood,color:0x9a8d7e,roughness:.95}),tar:S({...TX.wood,color:0x6a5f54,roughness:.95}),gravel:S({map:TX.ballast.map,normalMap:TX.ballast.normalMap,color:new THREE.Color(1.75,1.55,1.25),roughness:1}),
  steel:S({color:0x4a4641,roughness:.55,metalness:.7}),tank:plain({color:0xe8e6de,roughness:.6}),conc:plain({color:0xa9a294}),pier:plain({color:0x958b7a,roughness:.96,normalMap:TX.wall.normalMap,normalScale:new THREE.Vector2(.10,.10),side:THREE.DoubleSide}),stain:S({color:0x766d5f,roughness:1}),tide:S({color:0x4c4639,roughness:.9}),wagon:S({...TX.wood,color:0x7c5548,roughness:.9}),tyre:S({color:0x5e574e,roughness:.5,metalness:.8,side:THREE.DoubleSide}),brass:S({color:0x9c7a3c,roughness:.4,metalness:.9})};
 const tk=tools(M,{paint:[.030,.028,.027]},[.17,.125,.085]);let K=tk.kit(),T=new THREE.Matrix4();const R=rnd(31),e=new THREE.Euler(),q=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1);
 const put=(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one));g.applyMatrix4(T);K.put(m,g)};
 const box=(m,w,h,d,x,y,z,ry=0)=>{const b=tk.box(w,h,d),p=b.attributes.position,n=b.attributes.normal,u=b.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i))>.5?[p.getZ(i)+z,p.getY(i)+y]:Math.abs(n.getZ(i))>.5?[p.getX(i)+x,p.getY(i)+y]:[p.getX(i)+x,p.getZ(i)+z];u.setXY(i,...a)}put(m,b,x,y,z,0,ry)};
 const plank=(m,w,h,l,x,y,z,rx=0,ry=0,rz=0)=>{const b=tk.box(w,h,l),u=b.attributes.uv,p=b.attributes.position,n=b.attributes.normal,D=[w,h,l],a=D.indexOf(Math.max(...D)),off=R()*7;for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],N=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs),o=[0,1,2].filter(k=>k!==a),t=N[o[0]]>.5?o[1]:o[0];u.setXY(i,(N[a]>.5?c[o[0]]:c[t])/1.4+off,(N[a]>.5?c[o[1]]:c[a])/1.4+off)}put(m,b,x,y,z,rx,ry,rz)};
 const poly=(m,pts,dir=[1,0,0],s=1)=>{const P=pts.map(p=>new THREE.Vector3(...p)),d=new THREE.Vector3(...dir).normalize(),n=new THREE.Vector3();for(let i=1;i<P.length-1;i++)n.add(new THREE.Vector3().subVectors(P[i],P[0]).cross(new THREE.Vector3().subVectors(P[i+1],P[0])));n.normalize();const v=new THREE.Vector3().crossVectors(n,d),Q=P.map(p=>new THREE.Vector2(p.dot(d),p.dot(v))),f=THREE.ShapeUtils.triangulateShape(Q,[]),b=new THREE.BufferGeometry(),A=[],U=[];for(const t of f)for(const i of t){A.push(P[i].x,P[i].y,P[i].z);U.push(Q[i].x*s,Q[i].y*s)}b.setAttribute('position',new THREE.Float32BufferAttribute(A,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));b.computeVertexNormals();b.applyMatrix4(T);K.put(m,b)};
 // roofs over x -w/2..w/2, z -d/2..d/2; ridge along the longer side unless told
 const gable=(rm,wm,w,d,y,p,ax=w>=d?'x':'z',ov=.35,bm='trim')=>{const P=ax==='x'?(a,b,c)=>[a,b,c]:(a,b,c)=>[c,b,-a],L=(ax==='x'?w:d)/2,hw=(ax==='x'?d:w)/2,H=hw*p,o=ov*p,dir=ax==='x'?[1,0,0]:[0,0,1];
  for(const s of [1,-1]){const q=[P(-L-ov,y-o,s*(hw+ov)),P(L+ov,y-o,s*(hw+ov)),P(L+ov,y+H,0),P(-L-ov,y+H,0)];poly(rm,s>0?q:q.reverse(),dir);const t=[P(s*L,y,-hw),P(s*L,y,hw),P(s*L,y+H,0)];poly(wm,s>0?t.reverse():t,ax==='x'?[0,0,1]:[1,0,0]);const l=Math.hypot(hw+ov,H+o);for(const k of [1,-1]){const a=k*Math.atan2(H+o,hw+ov);if(ax==='x')plank(bm,.05,.2,l,s*(L+ov),y+(H-o)/2-.08,k*(hw+ov)/2,a);else plank(bm,l,.2,.05,k*(hw+ov)/2,y+(H-o)/2-.08,-s*(L+ov),0,0,-a)}}
  return H};
 const hip=(rm,w,d,y,p,ov=.4)=>{const W=w/2+ov,Z=d/2+ov,yy=y-ov*p*.3;if(w>=d){const H=Z*p,r=Math.max(W-Z,.02);for(const s of [1,-1]){const a=[[-W,yy,s*Z],[W,yy,s*Z],[r,yy+H,0],[-r,yy+H,0]];poly(rm,s>0?a:a.reverse(),[1,0,0]);const b=[[s*W,yy,Z],[s*W,yy,-Z],[s*r,yy+H,0]];poly(rm,s>0?b:b.reverse(),[0,0,1])}return H}
  const H=W*p,r=Math.max(Z-W,.02);for(const s of [1,-1]){const a=[[s*W,yy,Z],[s*W,yy,-Z],[s*W*0,yy+H,-r],[0,yy+H,r]];poly(rm,s>0?a:a.reverse(),[0,0,1]);const b=[[-W,yy,s*Z],[W,yy,s*Z],[0,yy+H,s*r]];poly(rm,s>0?b:b.reverse(),[1,0,0])}return H};
 return {M,tk,put,box,plank,poly,gable,hip,R,at(x,y,z,ry){T=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1))},flush(g){K.done(g);K=tk.kit()}}}
// window and door on a wall facing +z at depth z
const win=(B,x,y,z,w=.95,h=1.45)=>{B.box('frame',w+.2,h+.2,.08,x,y,z);B.box('glass',w,h,.1,x,y,z+.01);B.box('frame',w,.05,.13,x,y,z+.01);B.box('frame',.04,h,.13,x,y,z+.01);B.box('frame',w+.36,.09,.2,x,y-h/2-.12,z+.03)};
const door=(B,x,z,m='trim',w=.95,h=2.1,y=0)=>{B.box('frame',w+.22,h+.12,.09,x,y+h/2+.05,z);B.box(m,w,h,.13,x,y+h/2,z)};
const WALLS=['stone','stone','cream','white','buff','stone','brick','grey'],ROOFS=['roof','roof','red','rust','roof','green','rust'];
function dwelling(B,w,d,h,i,shop){const r=rnd(100+i*37),wm=WALLS[i%WALLS.length],rm=ROOFS[(i*3+1)%ROOFS.length],vz=2.1,D=d-vz,zc=-vz/2;
 B.box('stone',w+.1,1.6,D+.1,0,-.55,zc);B.box(wm,w,h,D,0,.25+h/2,zc);const y=.25+h,H=B.hip(rm,w,D+(0),y,.62);
 // hip was centred on 0: shift by drawing wings instead
 const zf=zc+D/2,n=w>14?4:w>9?2:1,dx=w/(n+1);door(B,0,zf,['trim','green','trim'][i%3],.95,2.1,.25);for(let k=0;k<n;k++){const x=n===1?w*.3:(k-(n-1)/2)*dx*1.18+(Math.abs((k-(n-1)/2)*dx)<1?1.6:0);win(B,x,1.75,zf)}for(const s of [1,-1])for(let k=0;k<2;k++){B.box('frame',.08,1.6,1.1,s*w/2,1.75,zc+(k-.5)*D*.5);B.box('glass',.1,1.4,.9,s*w/2+s*.01,1.75,zc+(k-.5)*D*.5)}
 // verandah
 B.box('conc',w,.16,vz,0,.17,zf+vz/2);B.poly(rm,[[-w/2-.2,y-.75,zf+vz+.15],[w/2+.2,y-.75,zf+vz+.15],[w/2+.2,y-.1,zf-.05],[-w/2-.2,y-.1,zf-.05]],[1,0,0]);B.box('frame',w+.4,.16,.05,0,y-.8,zf+vz+.12);const np=Math.max(3,Math.round(w/3)+1);for(let k=0;k<np;k++){const x=-w/2+.1+k*(w-.2)/(np-1);B.box('frame',.1,y-1.0,.1,x,(y-1.0)/2+.2,zf+vz);if(!shop)for(const s of [1,-1])if(Math.abs(x+s*.3)<w/2)B.box('frame',.5,.05,.04,x+s*.27,y-1.05,zf+vz)}
 for(let k=0;k<(w>12?2:1);k++){const x=(k?1:-1)*w*.27;B.box('brick',.75,1.9+H*.5,.6,x,y+H*.45+.5,zc-D*.12);B.box('brick',.9,.18,.75,x,y+H*.45+1.4+H*.25,zc-D*.12)}
 if(r()<.8){B.put('tank',B.tk.cyl(.95,2.1,20),w/2+1.3,1.2,zc-D*.2);B.box('timber',1.7,.4,1.7,w/2+1.3,-.02,zc-D*.2)}
 if(r()<.7){const x=-w/2-3;B.box('rust',1.3,2.1,1.3,x,.95,zc-D/2-4);B.poly('rust',[[x-.8,2.0,zc-D/2-3.2],[x+.8,2.0,zc-D/2-3.2],[x+.8,2.3,zc-D/2-4.8],[x-.8,2.3,zc-D/2-4.8]])}
 if(!shop)for(let x=-w/2-3;x<=w/2+3;x+=.13){if(Math.abs(x)<.6)continue;B.box('white',.07,.95,.025,x,.45,zf+vz+4.5)}}
export function buildTown(D,TX,groundW){
 const B=kitset(TX),g=new THREE.Group(),signs=[],face={S:0,E:Math.PI/2,N:Math.PI,W:-Math.PI/2};
 D.bld.forEach(([t,x,y,w0,d0,h,f],i)=>{const a=.08+face[f],sw=f==='E'||f==='W',w=sw?d0:w0,d=sw?w0:d0,c=Math.cos(a),s=Math.sin(a);let mn=1e9,mx=-1e9;for(const u of [-1,1])for(const v of [-1,1]){const q=groundW(x+c*u*w/2+s*v*d/2,-y-s*u*w/2+c*v*d/2);mn=Math.min(mn,q);mx=Math.max(mx,q)}
  B.at(x,mn*.4+mx*.6,-y,a);const sign=(txt,W,H,px,py,pz,bg='#d9cfb4',fg='#2a1a14')=>{const m=labelMesh(txt,W,H,bg,fg,fg);const p=new THREE.Vector3(px,py,pz).applyAxisAngle(new THREE.Vector3(0,1,0),a);m.position.set(x+p.x,mn*.4+mx*.6+p.y,-y+p.z);m.rotation.y=a;signs.push(m)};
  if(t==='house')dwelling(B,w,d,h,i,false);
  else if(t==='shop'){dwelling(B,w,d,h,i,true)}
  else if(t==='hotel'||t==='emuhotel'){dwelling(B,w,d,h,t==='emuhotel'?0:3,true);if(t==='emuhotel'){B.box('cream',5,1.5,.3,0,h+.55,d/2-.05);B.box('trim',5.3,.14,.42,0,h+1.32,d/2-.05);sign('EMU HOTEL',4.4,.7,0,h+.6,d/2+.12)}}
  else if(t==='shed'){B.box('conc',w+.05,1,d+.05,0,-.4,0);B.box('wall',w,h,d,0,h/2,0);B.gable(i%3?'roof':'rust','wall',w,d,h,.5);const L=w>=d;B.box('dark',L?3:.1,2.5,L?.1:3,L?w*.2:w/2,1.25,L?d/2:0);B.box('timber',L?1.6:.16,2.5,L?.16:1.6,L?w*.2+2.2:w/2,1.25,L?d/2:2.2)}
  else if(t==='church'||t==='hall'){const ax='z';B.box('stone',w+.3,1.4,d+.3,0,-.3,0);B.box('stone',w,h,d,0,h/2+.3,0);const H=B.gable('roof','stone',w,d,h+.3,t==='church'?1.15:.75,ax,.18,'frame');const n=t==='church'?5:4;
   for(const s of [1,-1])for(let k=0;k<n;k++){const z=(k-(n-1)/2)*d/n;B.box('frame',.1,2.5,1.05,s*w/2,2.5,z);B.box('glass',.13,2.2,.75,s*w/2,2.5,z);if(t==='church'){B.put('frame',B.tk.cyl(.53,.1,3),s*w/2,3.75,z,0,0,Math.PI/2);if(k<n)B.box('stone',.55,3.4,.5,s*(w/2+.25),1.9,z+d/n/2-.1)}}
   door(B,0,d/2,'trim',1.5,2.6,.3);if(t==='church'){B.box('stone',3,3,2.4,0,1.7,d/2+1.2);B.gable('roof','stone',3,2.4,3.2,1.0,'z',.12,'frame');door(B,0,d/2+2.4,'trim',1.4,2.4,.3);B.box('stone',.9,1.6,.7,0,h+H+.6,d/2-.35);B.box('glass',.7,1.5,.1,-2.6,3.2,d/2+.02);B.box('glass',.7,1.5,.1,2.6,3.2,d/2+.02)}else for(const s of [1,-1])win(B,s*w*.3,2.2,d/2,1,1.7)}});
 B.flush(g);
 // Scottish cemetery inside its cypress hedge
 if(D.station.name==='morphett'){const r=rnd(61);for(let i=0;i<62;i++){const e=4276+(i%12)*4.4+r()*.8,n=11020+(i/12|0)*4.4+r()*.8,x=e+270000-274000,y=n+6100000-6109050,gy=groundW(x,-y);B.at(x,gy,-y,.08+(r()-.5)*.08);const h=.7+r()*.9;if(r()<.75){B.box(r()<.5?'conc':'white',.6,h,.12,0,h/2-.05,0)}else{B.box('white',.5,.35,.5,0,.1,0);B.box('white',.14,h+.5,.12,0,h/2+.4,0);B.box('white',.6,.14,.12,0,h+.25,0)}}B.flush(g)}
 // crossing signs and timber decks at Bains Road and Wheatsheaf Road
 g.userData.crossing=(p,dx,dz,ry,plain)=>{B.at(p.x,p.y,p.z,ry);for(const x of [-1.35,-.35,.35,1.35])for(let z=-4.2;z<4;z+=2.1)B.plank('timber',.3,.09,2.05,x,.455,z+1.05);if(!plain)for(const s of [1,-1]){const x=s*6.5,z=s*5.2;B.box('white',.13,3.2,.13,x,1.6,z);for(const a of [.5,-.5])B.put('white',B.tk.box(.05,.2,1.7),x,2.9,z,a);const m=labelMesh('RAILWAY CROSSING',1.6,.22,'#ece8dc','#14120f','#14120f');const v=new THREE.Vector3(x+s*.06,2.25,z).applyAxisAngle(new THREE.Vector3(0,1,0),ry);m.position.set(p.x+v.x,p.y+v.y,p.z+v.z);m.rotation.y=ry+s*Math.PI/2;signs.push(m)}B.flush(g)};
 g.userData.finish=()=>signs.forEach(m=>g.add(m));return g}

// ---------- Emu Wines. Local x along the sheds (east), z south, origin at the north-west corner of the main block
export function buildWinery(TX){
 const B=kitset(TX),g=new THREE.Group(),O=(x,z,ry=0,y=0)=>B.at(x,y,z,ry),EV=5.1,HP=.33;
 const bays=[[0,80],[0,43],[0,46],[0,73],[0,73],[0,73]],BW=100/6;
 bays.forEach(([x0,x1],i)=>{const w=x1-x0,z=BW*(i+.5);O((x0+x1)/2,z);const H=B.gable('roof','wall',w,BW,EV,HP*1.0,'x',.12);
  for(const s of [1,-1]){B.poly('wall',s>0?[[w/2,-.6,BW/2],[w/2,-.6,-BW/2],[w/2,EV,-BW/2],[w/2,EV,BW/2]]:[[-w/2,-.6,-BW/2],[-w/2,-.6,BW/2],[-w/2,EV,BW/2],[-w/2,EV,-BW/2]],[0,0,1])}
  for(const s of [1,-1])if((s<0&&(i===0||i===3))||(s>0&&(i===5||i===0||i===2||i===1))){B.poly('wall',s>0?[[-w/2,-.6,BW/2],[w/2,-.6,BW/2],[w/2,EV,BW/2],[-w/2,EV,BW/2]]:[[w/2,-.6,-BW/2],[-w/2,-.6,-BW/2],[-w/2,EV,-BW/2],[w/2,EV,-BW/2]],[1,0,0])}
  // west gable: dark window high in the gable, doors below, as in the ground photographs
  const X=-w/2-.03;B.box('trim',.08,1.5,2.5,X,EV+.35,0);B.box('glass',.1,1.25,2.2,X-.01,EV+.35,0);for(let k=-1;k<2;k++)B.box('trim',.12,1.25,.07,X-.01,EV+.35,k*.6);const dz=[4.8,-4.2,5,-4.6,4.2,-3.8][i];B.box('trim',.08,3.3,3.5,X,1.65,dz);B.box(i%2?'dark':'wall',.1,3.05,3.2,X-.01,1.52,dz);B.box('dark',.1,2.1,.05,X-.02,1.05,-dz*.35);B.box('dark',.1,2.1,.05,X-.02,1.05,-dz*.35+.95);
  // rooflights
  for(let x=-w/2+7;x<w/2-4;x+=10.5)for(const s of [1,-1])B.put('dark',B.tk.box(1.1,.06,.75),x+(i%2)*3,EV+(BW/2-3.6)*HP+.06,s*3.6,s*Math.atan(HP));
  if(i===0){B.box('wall',w-6,.5,1.5,0,EV+H+.1,0);B.gable('trim','wall',w-5,1.7,EV+H+.35,.4,'x',.1)}
  if(i===2){O(8,z);B.box('wall',6.5,1.6,4,0,EV+H+.2,0);B.gable('trim','wall',6.5,4,EV+H+1,.4,'x',.35)}});
 // valley gutters
 for(let i=1;i<6;i++){O(0,BW*i);B.box('steel',i<3?43:46,.12,.4,i<3?21.5:23,EV+.02,0)}
 // north side of the long shed: lean-tos, doors
 for(const [x,w] of [[26,6],[36,6],[60,8]]){O(x,-2.2);B.box('wall',w,2.7,4.4,0,1.35,0);B.poly('roof',[[w/2+.2,2.6,-2.5],[-w/2-.2,2.6,-2.5],[-w/2-.2,3.5,2.3],[w/2+.2,3.5,2.3]]);B.box('dark',2.2,2.2,.1,0,1.1,-2.2)}
 for(const x of [8,16,46,72]){O(x,-.03);B.box('dark',1.4,2.2,.08,0,1.1,0);B.box('trim',2.6,.1,.06,3,2.9,0)}
 // small gabled fronts on the two northern sheds
 for(const [z,d] of [[7.4,13],[24,12]]){O(-3.4,z);B.box('wall',6.8,3.6,d,0,1.8,0);B.gable('roof','wall',6.8,d,3.6,.32,'x',.2);B.box('glass',.1,.9,1.6,-3.42,3.9,0);B.box('dark',.1,2.5,2.4,-3.42,1.25,3)}
 // sign tower: plain lettering
 {O(15.5,26.5);B.box('wall',7,14,7,0,7,0);B.gable('trim','wall',7,7,14,.55,'x',.3);for(const s of [1,-1])for(const x of [-1.2,1.2])B.box('dark',.8,1.3,.1,x,11.8,s*3.52);for(const [t,y] of [['EMU',12.0],['WINES',8.6]]){const m=labelMesh(t,5.6,1.9,null,'#2b2320');m.position.set(15.5-3.53,y,26.5);m.rotation.y=-Math.PI/2;g.add(m)}}
 // still house and its water tank, brick stack
 {O(57,31);B.box('wall',10,11.4,10,0,5.7,0);B.gable('trim','wall',10,10,11.4,.62,'x',.3);for(const x of [-3,0,3]){B.box('glass',.1,1.3,2.0,-5.03,9.3,x);B.box('trim',.07,1.5,2.2,-5.0,9.3,x)}for(const x of [-2,2])B.box('glass',.1,1.5,1.4,-5.03,3.2,x);
  O(65.5,28);for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])B.box('steel',.16,8,.16,x,4,z);for(const y of [2.6,5.3])for(const s of [1,-1]){B.box('steel',2,.1,.1,0,y,s);B.box('steel',.1,.1,2,s,y,0)}B.box('steel',2.8,2.2,2.8,0,9,0)}
 {O(66,40);const b=new THREE.CylinderGeometry(1.02,1.75,24,4,12);b.rotateY(Math.PI/4);const u=b.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8,u.getY(i)*24);B.put('brick',b,0,12,0);B.box('brick',1.85,.5,1.85,0,23.7,0);B.box('brick',2.1,.35,2.1,0,24.1,0);B.box('brick',2.9,2.4,2.9,0,1.0,0);O(59,41.5);B.box('wall',11,3.8,9,0,1.9,0);B.gable('rust','wall',11,9,3.8,.3,'x',.3);B.box('dark',.1,2.8,3,5.52,1.4,0)}
 // south-east store
 {O(89.5,81);B.box('wall',14,4.6,37,0,2.3,0);B.gable('roof','wall',14,37,4.6,.36,'z',.4);for(let z=-15;z<16;z+=6)B.box('glass',.1,1,2.4,-7.03,3.3,z);B.box('dark',3.4,3.4,.1,-2,1.7,-18.52)}
 // cooling tower: slatted timber
 {O(102,50);for(const [x,z] of [[-3.6,-3],[3.6,-3],[3.6,3],[-3.6,3]])B.plank('tar',.25,9,.25,x,4.5,z);for(let y=1.6;y<9;y+=.42)for(const s of [1,-1]){B.plank('tar',7.6,.2,.05,0,y,s*3.1,s*.5);B.plank('tar',.05,.2,6.2,s*3.7,y,0,0,0,-s*.5)}B.box('conc',9,.7,7.5,0,.2,0);B.box('dark',6.8,6.8,5.4,0,5,0)}
 // twin dark-roofed store and tanks on the north side
 for(const z of [-33.6,-25.4]){O(73,z);B.box('wall',30,4.4,8.2,0,2.2,0);B.gable('trim','frame',30,8.2,4.4,.55,'x',.4);for(let k=-3;k<4;k++)B.box('trim',.08,1.8,.12,-15.03,5.2,k*1.0)}
 [[49,-34],[53,-34],[49,-29.5],[53,-29.5],[49,-25],[53,-25],[49.5,-20.5],[53.5,-20.5]].forEach(([x,z],i)=>{O(x,z);const h=4+(i%3)*.5;B.put('tank',B.tk.cyl(1.75,h,28),0,h/2+.3,0);B.put('tank',B.tk.cyl(1.77,.35,28,.2),0,h+.45,0);B.box('conc',4,.5,4,0,.1,0)});
 // manager's house
 O(19,-25.5,0);dwelling(B,16,13,3,2,false);
 // three sheds towards the railway, white pipes on trestles, black fence
 for(const [x,z,w,d,h] of [[-16,39,24,10,4.4],[-22.5,25,10.5,9.6,3.6],[-10,25,11.5,9.6,3.9]]){O(x,z);B.box('conc',w+.05,.8,d+.05,0,-.2,0);B.box('wall',w,h,d,0,h/2,0);B.gable('roof','wall',w,d,h,.4,'x',.35);B.box('trim',.08,2.7,3.2,-w/2-.02,1.35,0);B.box('wall',.1,2.5,2.9,-w/2-.04,1.3,0);B.box('dark',.12,2.5,.05,-w/2-.05,1.3,0);B.box('glass',.1,.6,1.1,-w/2-.05,h+.4,0);if(w>20)for(const k of [-6,1,8])B.box('dark',2,2.3,.1,k,1.15,d/2)}
 {O(-15,46.5);for(const z of [0,.7])B.put('tank',B.tk.cyl(.13,34,10),0,1.2,z,0,0,Math.PI/2);for(let x=-16;x<17;x+=4)B.box('timber',.12,1.2,1.1,x,.55,.35)}
 {O(-33.5,22);for(let z=-22;z<22;z+=2.4){B.plank('tar',.14,1.9,.14,0,.75,z)}for(let i=0;i<8;i++)B.plank('tar',.04,.19,44,-.06,.15+i*.2,0)}
 B.flush(g);
 // casks: rows in the yard
 {const L=B.tk.lathe([[0,-.52],[.27,-.52],[.29,-.5],[.35,-.25],[.375,0],[.35,.25],[.29,.5],[.27,.52],[0,.52]],18),wood=new THREE.MeshStandardMaterial({...TX.wood,color:0xb58d62,roughness:.85});const H=new THREE.CylinderGeometry(1,1,.06,18,1,true),iron=B.M.steel,pos=[],r=rnd(9);
  for(const z of [53,57.5,62])for(let i=0;i<30;i++)pos.push([-30+i*.86,.37,z,0]);for(const z of [53.95,58.45])for(let i=0;i<24;i++)pos.push([-29.5+i*.86,.37,z,0]);for(let i=0;i<40;i++)pos.push([-29+(i%10)*.95+r()*.15,.53,68+(i/10|0)*1.0+r()*.2,1]);
  const o=new THREE.Object3D(),m=new THREE.InstancedMesh(L,wood,pos.length),b=new THREE.InstancedMesh(H,iron,pos.length*4),c=new THREE.Color();let k=0;pos.forEach(([x,y,z,up],i)=>{o.position.set(x,y,z);o.rotation.set(up?0:Math.PI/2,up?r()*6:0,0);o.scale.set(1,1,1);o.updateMatrix();m.setMatrixAt(i,o.matrix);const v=.6+r()*.5;m.setColorAt(i,c.setRGB(v,v*.96,v*.9));const M0=o.matrix.clone();for(const [h,q] of [[-.44,.312],[-.2,.362],[.2,.362],[.44,.312]]){o.position.set(0,h,0);o.rotation.set(0,0,0);o.scale.set(q,1,q);o.updateMatrix();b.setMatrixAt(k++,o.matrix.premultiply(M0))}});for(const q of [m,b]){q.castShadow=q.receiveShadow=true;g.add(q)}}
 // boiler wood in two long heaps
 {const r=rnd(19),n=1500,m=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.16,1.5,7),new THREE.MeshStandardMaterial({...TX.box,color:0xb0a08c,roughness:1}),n),o=new THREE.Object3D();for(let i=0;i<n;i++){const s=i%2,a=r()*2-1,w=r()*2-1,h=(1-a*a)*(1-w*w*.8)*3.4;o.position.set(82+s*8+w*2.6,Math.max(.15,h-r()*.35),31+a*11);o.rotation.set(Math.PI/2+(r()-.5)*.5,r()*.9-.4,r()*3);o.scale.setScalar(.8+r()*.6);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.castShadow=m.receiveShadow=true;g.add(m);for(const s of [0,1]){const q=new THREE.Mesh(new THREE.SphereGeometry(1,20,8,0,6.3,0,1.57),B.M.tar);q.scale.set(3.4,2.9,11.4);q.position.set(82+s*8,0,31);g.add(q)}}
 return g}

// ---------- Morphett Vale station. Local x west from track centre, y from track point, z north; 0 = north end of the raised platform
export function buildMVStation(TX){
 const B=kitset(TX),g=new THREE.Group(),PT=1.373,R=B.R;B.at(0,0,0,0);
 const zA=-84,zB=0,xF=1.72,xB=6.6,flat=(x0,x1,a,b,y)=>B.poly('gravel',[[x0,y,a],[x0,y,b],[x1,y,b],[x1,y,a]],[1,0,0],.7);flat(xF+.2,xB,zA,zB,PT);
 for(const [a,b] of [[zB,zB+9],[zA,zA-7]]){const p=[[xF+.2,PT,a],[xF+.2,.36,b],[xB,.36,b],[xB,PT,a]];B.poly('gravel',b>a?p:p.reverse(),[1,0,0],.7);const t=[[xF+.05,PT,a],[xF+.05,0,a],[xF+.05,0,b],[xF+.05,.36,b]];B.poly('tar',b>a?t.reverse():t,[0,0,1],.7);const u=b>a?[[xB,PT,a],[xB,0,a],[xB,0,b],[xB,.36,b]]:[[xB,.36,b],[xB,0,b],[xB,0,a],[xB,PT,a]];B.poly('tar',u,[0,0,1],.7)}
 for(let z=zA;z<zB-.1;z+=3){B.plank('timber',.27,.1,2.988,xF+.125+(R()-.5)*.012,PT-.03,z+1.5);for(let i=0;i<6;i++)B.plank('tar',.05,.205,2.99,xF+.07,.15+i*.21+(R()-.5)*.008,z+1.5);B.plank('tar',.05,1.5,2.99,xB,PT-.77,z+1.5)}
 for(let z=zA;z<=zB;z+=1.5)B.plank('tar',.15,1.6,.15,xF+.17,.5,z);
 // rail-post fence behind the platform
 for(let z=zA;z<=zB;z+=2.4)B.box('white',.1,1.15,.1,xB-.12,PT+.55,z);for(const y of [.45,.95])B.box('white',.05,.09,84,xB-.12,PT+y,-42);
 // ground level apron joining platform to the office
 flat(xF+.1,6.4,9,33,.40);
 // booking office: vertical iron, gable to the north, roof carried out over the track side (1925 plate)
 {B.at(4.4,.36,24.5,0);B.box('wall',4.3,3.0,7.4,.55,1.5,0);const y=3.0,H=1.75,a=-4.15,b=4.15;B.poly('roof',[[3.1,y-.15,a],[3.1,y-.15,b],[.55,y+H,b],[.55,y+H,a]].reverse(),[0,0,1]);B.poly('roof',[[-3.0,y-.55,a],[-3.0,y-.55,b],[.55,y+H,b],[.55,y+H,a]],[0,0,1]);
  for(const [z,s] of [[a+.42,-1],[b-.42,1]]){const t=[[-1.6,y,z],[2.7,y,z],[.55,y+H-.1,z]];B.poly('wall',s>0?t:t.reverse(),[1,0,0]);for(const [x0,y0] of [[3.1,y-.15],[-3.0,y-.55]]){const L=Math.hypot(x0-.55,y+H-y0);B.plank('trim',L,.2,.05,(x0+.55)/2,(y0+y+H)/2-.08,z+s*.44,0,0,x0>.55?-Math.atan2(y+H-y0,x0-.55):Math.atan2(y+H-y0,.55-x0))}B.box('trim',.08,1.5,.08,.55,y+H+.35,z+s*.44);B.box('trim',.9,.07,.06,.55,y+H-.35,z+s*.46)}
  for(const z of [-3.4,-1,1.4,3.6])B.plank('trim',1.5,.08,.07,-2.2,y-.75,z,0,0,-.62);const X=-1.62;B.box('trim',.08,2.2,1.05,X,1.1,1.6);B.box('trim',.08,1.3,1.3,X,1.7,-1.2);B.box('glass',.1,1.1,1.1,X-.01,1.7,-1.2);B.box('trim',.35,.06,1.4,X-.12,1.0,-1.2);B.box('trim',.45,.06,2.2,X-.3,.45,3.0+.1);B.box('brick',.55,1.5,.55,1.9,y+1.3,-1.5);B.put('tank',B.tk.cyl(.8,1.9,20),3.9,1.0,2.2)}
 // waiting shelter on the platform, open to the track
 {B.at(5.0,PT,-33,0);B.box('wall',.06,2.5,7.2,1.35,1.25,0);for(const s of [1,-1])B.box('wall',2.7,2.4,.06,0,1.2,s*3.6);B.poly('roof',[[1.65,2.45,-3.9],[1.65,2.45,3.9],[-1.75,2.95,3.9],[-1.75,2.95,-3.9]].reverse(),[0,0,1]);for(const z of [-3.6,-1.2,1.2,3.6])B.box('trim',.1,2.8,.1,-1.35,1.4,z);B.box('trim',.05,.22,7.9,-1.72,2.85,0);B.box('trim',.45,.06,6.6,.95,.45,0);for(const z of [-2.6,0,2.6])B.box('trim',.4,.42,.06,.95,.22,z)}
 B.at(0,0,0,0);for(const z of [-13.4,-9.0])B.plank('timber',.12,3.1,.12,5.8,PT+1.35,z);B.box('white',.06,.6,4.7,5.8,PT+2.45,-11.2);const signs=[1,-1].map(s=>{const m=labelMesh('MORPHETT VALE',4.5,.5,'#e9e5d8','#14120f','#e9e5d8');m.position.set(5.8+s*.034,PT+2.45,-11.2);m.rotation.y=s*Math.PI/2;return m});
 for(const z of [-4,-52]){B.box('white',.09,3.2,.09,5.9,PT+1.6,z);B.box('steel',.5,.03,.03,5.9,PT+2.9,z);B.put('white',B.tk.cyl(.17,.34,4,.1),5.9,PT+3.38,z,0,.78);B.put('steel',B.tk.cyl(.03,.2,4,.2),5.9,PT+3.65,z,0,.78)}
 // goods platform and shed, east side of the goods siding
 {const a=-52,b=-10,w=-10.0,e=-16.6,h=1.5;B.poly('gravel',[[e,h,a],[e,h,b],[w,h,b],[w,h,a]],[1,0,0],.7);B.poly('gravel',[[e,h,b],[e,.3,b+8],[w,.3,b+8],[w,h,b]],[1,0,0],.7);for(let z=a;z<b;z+=3)for(let i=0;i<7;i++){B.plank('tar',.06,.21,2.99,w,.12+i*.215,z+1.5);B.plank('tar',.06,.21,2.99,e,.12+i*.215,z+1.5)}for(let z=a;z<=b;z+=1.5)B.plank('tar',.16,1.6,.16,w-.1,.6,z);for(let i=0;i<7;i++)B.plank('tar',6.6,.21,.06,(w+e)/2,.12+i*.215,a);
  B.poly('tar',[[w,h,b],[w,0,b],[w,.3,b+8]].reverse(),[0,0,1]);B.poly('tar',[[e,h,b],[e,0,b],[e,.3,b+8]],[0,0,1]);
  B.at(-13.4,h,-45.5,0);for(const s of [1,-1])B.box('wall',5,3.0,.06,0,1.5,s*4.8);B.box('wall',.06,3.0,9.6,-2.5,1.5,0);for(const z of [-3.6,3.6])B.box('wall',.06,3.6,2.4,2.5,1.8,z);B.box('dark',.05,3.2,4.8,2.35,1.6,0);B.box('dark',4.8,.04,9.4,0,.03,0);B.poly('roof',[[2.9,3.75,-5.1],[2.9,3.75,5.1],[-2.9,2.95,5.1],[-2.9,2.95,-5.1]].reverse(),[0,0,1]);B.box('trim',.05,.24,10.2,2.9,3.65,0);for(const s of [1,-1])B.poly('wall',s>0?[[-2.5,3,4.8],[2.5,3,4.8],[2.5,3.7,4.8]]:[[2.5,3.7,-4.8],[2.5,3,-4.8],[-2.5,3,-4.8]],[1,0,0])}
 // wagons on the goods siding: a covered van and an open
 {const X=-8.2,wag=(z,L,H,van,m)=>{B.at(X,.503,z,0);B.box(m,2.5,H,L,0,1.12+H/2,0);if(!van)B.box('dark',2.3,.02,L-.2,0,1.13+H,0);for(let y=.2;y<H;y+=.2)for(const s of [1,-1])B.box('dark',.01,.012,L,s*1.256,1.12+y,0);for(const s of [1,-1])for(let k=0;k<=L/1.6;k++)B.box('steel',.05,H+.1,.08,s*1.28,1.12+H/2,-L/2+.05+k*(L-.1)/Math.floor(L/1.6));if(van){const q=new THREE.CylinderGeometry(2.1,2.1,L+.3,18,1,false,-.65,1.3);q.rotateX(Math.PI/2);q.rotateZ(Math.PI);B.put('conc',new THREE.CylinderGeometry(2.05,2.05,L+.3,20,1).rotateX(Math.PI/2).scale(.64,.26,1),0,1.12+H,0);for(const s of [1,-1]){B.box('steel',.06,H-.2,1.7,s*1.3,1.12+H/2,0);B.box('steel',.05,.06,3.6,s*1.33,1.12+H-.1,.8)}}
   B.box('paint',2.3,.24,L,0,1.0,0);for(const s of [1,-1]){B.box('steel',.24,.24,.5,0,.86,s*(L/2+.2));}const bg=L>8?[-(L/2-1.6),L/2-1.6]:[0],wb=L>8?.85:1.6;for(const c of bg)for(const k of [wb,-wb]){for(const s of [1,-1]){B.put('tyre',B.tk.cyl(.42,.13,28),s*.838,.42,c+k,0,0,Math.PI/2);B.put('tyre',B.tk.cyl(.45,.03,28),s*.76,.42,c+k,0,0,Math.PI/2);B.box('paint',.12,.3,.36,s*1.02,.45,c+k);B.box('paint',.08,.5,.1,s*1.02,.75,c+k)}B.put('paint',B.tk.cyl(.07,1.7,10),0,.42,c+k,0,0,Math.PI/2)}};wag(22,10.4,2.25,true,'wagon');wag(12.6,6.2,1.05,false,'wagon')}
 B.flush(g);signs.forEach(m=>g.add(m));return g}

// ---------- Brill railcar turntable, Morphett Vale (installed 1924, partly removed 1952).
// Position and lead: 1946 aerial oblique (State Library BRG 397/2/46) and 1949 vertical. Bridge, pit lining and fittings are a typical small hand-worked table, not recorded detail.
// Origin at the centre, y from the track point (rail head .503), z along the lead.
export function buildTurntable(TX,r){
 const B=kitset(TX),pit=new THREE.Group(),br=new THREE.Group(),R=B.R,F=-.82;B.at(0,0,0,0);
 const ring=(m,r0,r1,y,seg=72,a=Math.PI*2,s=0)=>{const g=new THREE.RingGeometry(r0,r1,seg,1,s,a),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1.4,p.getY(i)/1.4);g.rotateX(-Math.PI/2);B.put(m,g,0,y,0)};
 const wall=(m,rr,y0,y1,inw)=>{const g=new THREE.CylinderGeometry(rr,rr,y1-y0,72,1,true),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*rr*6.283,u.getY(i)*(y1-y0));if(inw){const q=g.index.array;for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}g.computeVertexNormals()}B.put(m,g,0,(y0+y1)/2,0)};
 const floor=new THREE.Mesh(new THREE.CircleGeometry(r+.2,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:TX.soil.map,normalMap:TX.soil.normalMap,roughness:1,color:new THREE.Color(1.25,1.15,1)}));{const u=floor.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*7,u.getY(i)*7)}floor.position.y=F;floor.receiveShadow=true;pit.add(floor);
 wall('conc',r+.12,F-.1,.36,true);ring('conc',r+.12,r+.52,.36);wall('conc',r+.52,-.4,.36,false);ring('gravel',r+.5,r+2.7,.285);
 // bearer ring for the end rollers, on short sleepers
 for(let i=0;i<40;i++){const a=i/40*Math.PI*2;B.plank('timber',.22,.12,.95,Math.sin(a)*(r-.95),F+.05,Math.cos(a)*(r-.95),0,a)}
 for(const [w,h,y] of [[.10,.012,.115],[.022,.07,.155],[.055,.03,.20]]){const g=new THREE.TorusGeometry(1,.5,4,96);const p=g.attributes.position;const t=new THREE.LatheGeometry([[r-.95-w/2,y],[r-.95+w/2,y],[r-.95+w/2,y+h],[r-.95-w/2,y+h],[r-.95-w/2,y]].map(q=>new THREE.Vector2(...q)),96);B.put('steel',t,0,F,0);g.dispose()}
 B.box('conc',2.1,.5,2.1,0,F+.05,0);B.put('steel',B.tk.cyl(.62,.16,28),0,F+.36,0);
 // approach rail ends sit on a timber sill; locking bar socket
 for(const s of [1,-1]){B.plank('timber',2.9,.2,.3,0,.31,s*(r+.32))}
 B.flush(pit);
 // ---- bridge
 const L=2*r-.06;B.at(0,0,0,0);
 for(const s of [1,-1]){const x=s*.80,N=24,top=.34,dep=t=>.30+.42*Math.pow(Math.max(0,1-Math.abs(t)),.75);const pts=[];for(let i=0;i<=N;i++){const t=-1+2*i/N;pts.push([x,top-dep(t),t*L/2])}pts.push([x,top,L/2],[x,top,-L/2]);for(const q of [.008,-.008]){const P=pts.map(([a,b,c])=>[a+q,b,c]);B.poly('paint',q>0?P.slice().reverse():P,[0,0,1])}
  B.box('paint',.24,.02,L,x,top,0);for(let i=0;i<N;i++){const t0=-1+2*i/N,t1=t0+2/N,y0=top-dep(t0),y1=top-dep(t1);B.put('paint',B.tk.box(.24,.02,Math.hypot(L/N,y1-y0)+.01),x,(y0+y1)/2,(t0+t1)/4*L,-Math.atan2(y1-y0,L/N))}
  for(let i=1;i<N;i+=2){const t=-1+2*i/N,d=dep(t);B.box('paint',.20,d-.02,.018,x,top-d/2,t*L/2)}
  // rail
  B.box('steel',.13,.014,L,s*.833,.385+.055,0);B.box('steel',.016,.07,L,s*.833,.46,0);B.box('tyre',.066,.03,L,s*.833,.488,0);
  // end rollers
  for(const e of [1,-1]){B.put('tyre',B.tk.cyl(.17,.11,24),s*.80,F+.40,e*(r-.95),0,0,Math.PI/2);for(const q of [-.1,.1])B.box('paint',.02,.42,.24,s*.80+q,F+.55,e*(r-.95))}}
 for(let z=-L/2+.7;z<L/2;z+=1.52)for(const y of [.18,-.02])B.box('paint',1.5,.07,.07,0,y,z);B.box('paint',1.62,.34,.55,0,.08,0);B.put('steel',B.tk.cyl(.33,.5,22,.24),0,F+.66,0);
 for(let z=-L/2+.18;z<L/2;z+=.62)B.plank('timber',2.5,.075,.22,0,.393,z+(R()-.5)*.03);
 for(const s of [1,-1])for(let i=0;i<3;i++)for(let k=0;k<4;k++)B.plank('timber',.2,.05,L/4-.015,s*(1.0+i*.21)+s*.06,.455,-L/2+L/8+k*L/4);
 for(let i=0;i<4;i++)for(let k=0;k<4;k++)B.plank('timber',.2,.05,L/4-.015,-.42+i*.28,.455,-L/2+L/8+k*L/4);
 // push poles at both ends on opposite sides, and a locking bar
 for(const e of [1,-1]){const x=e*1.75;B.plank('timber',.13,.13,2.9,x,.98,e*(r+.35),0,0);for(const z of [r-.95,r-.2])B.box('steel',.06,.62,.07,e*1.38,.72,e*z);for(const z of [r-.95,r-.2])B.box('steel',.46,.05,.07,e*1.56,.98,e*z);B.box('steel',.07,.05,1.0,-e*.35,.51,e*(r-.35));B.box('steel',.05,.3,.05,-e*.35,.64,e*(r-.75))}
 B.flush(br);return {pit,br}}
