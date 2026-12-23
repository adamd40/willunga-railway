// Onkaparinga bridge (1930), Noarlunga station and Korro stop.
// Bridge: read from LibrariesSA photographs N4069, N4073, N4086, N4101, N4238, N4242, N4243 (1963-69) and the LiDAR banks.
//   Three riveted plate-girder deck spans, about 69 m between abutments, girders about 1.75 m deep, stiffeners about 1.5 m apart, open sleeper deck, tapered concrete piers.
// Station: N3444 (1968) and N4078 (1969); platform position and 111 m length from the 1949 aerials. Goods shed, footpath, platform ramp, colours and bridge guard rails: colour film of August 1968 (A.C. Thomas), assumed unchanged since the 1950s.
import * as THREE from 'three';
import {labelMesh} from './rx.js';
import {kitset} from './town.js';
import {rnd} from './station.js';
const ry=c=>Math.atan2(-c.z,c.x),UP=new THREE.Vector3(0,1,0);
export function buildBridge(TX,at,sideAt,ground,sa,sb,rm,head){
 const B=kitset(TX),g=new THREE.Group(),R=B.R,p=at((sa+sb)/2),a1=at(sa),a2=at(sb),d=a2.clone().sub(a1).setY(0).normalize(),w=d.clone().cross(UP),L=sb-sa,S=L/3,ang=ry(w);
 // local frame: x to the west side, z back towards Adelaide, y from the track point (rail head .503)
 B.at(p.x,p.y,p.z,ang);const ST=new THREE.MeshStandardMaterial({color:0x785648,roughness:.78,metalness:.1}),RU=new THREE.MeshStandardMaterial({color:0x6b4f3c,roughness:.8,metalness:.25});B.M.gird=ST;B.M.stiff=new THREE.MeshStandardMaterial({color:0x5f3d33,roughness:.8,metalness:.1});B.M.fade=new THREE.MeshStandardMaterial({color:0x96796a,roughness:.85,metalness:.05});B.M.rustg=RU;B.M.weath=new THREE.MeshStandardMaterial({...TX.wood,color:0xe6ddcc,roughness:.95});
 const top=.115,dep=1.75,bot=top-dep,gx=1.0;
 for(let k=0;k<3;k++){const z0=L/2-k*S-.06,z1=L/2-(k+1)*S+.06,zc=(z0+z1)/2,l=z0-z1;
  for(const s of [1,-1]){const x=s*gx;B.box('gird',.014,dep,l,x,top-dep/2,zc);for(const [y,m] of [[top-.012,'gird'],[bot+.012,'gird']]){B.box(m,.40,.024,l,x,y,zc);B.box(m,.36,.02,l*.62,x,y+(y>0?.02:-.02),zc)}
   for(const [y,h] of [[top-.075,.13],[bot+.075,.13]])for(const q of [.014,-.014])B.box('gird',.014,h,l,x+q,y,zc);
   const n=15;for(let i=0;i<=n;i++){const z=z0-.10-(l-.2)*i/n;for(const q of [1,-1]){B.box('stiff',.13,dep-.06,.016,x+q*.075,top-dep/2,z);B.box('gird',.016,dep-.3,.09,x+q*.02,top-dep/2,z+.045)}if(i===0||i===n)for(const e of [.09,-.09,.18])B.box('stiff',.13,dep-.06,.014,x+s*.075,top-dep/2,z+(i?1:-1)*e*(e>0?1:-1))}
   // faded paint patches between the stiffeners
   for(let i=0;i<n*3;i++){const h=.12+R()*.5,z=z0-.3-R()*(l-.6);B.box('fade',.004,h,.04+R()*.13,x+s*.0085,bot+.25+R()*(dep-.55-h)+h/2,z)}
   // rivet lines on the outer face: flange angles and stiffeners
   for(let z=z0-.12;z>z1+.1;z-=.115)for(const y of [top-.05,top-.105,bot+.05,bot+.105])B.put('gird',B.tk.box(.02,.026,.026),x+s*.024,y,z)
   for(let i=0;i<=n;i+=1){const z=z0-.10-(l-.2)*i/n+.055;for(let y=bot+.22;y<top-.18;y+=.13)B.put('gird',B.tk.box(.018,.024,.024),x+s*.034,y,z)}
   for(const z of [z0-.35,z1+.35])B.box('steel',.46,.09,.5,x,bot-.045,z)}
  // cross frames between the girders
  for(let i=0;i<=5;i++){const z=z0-.3-(l-.6)*i/5,D=Math.hypot(2*gx-.1,dep-.35),t=Math.atan2(dep-.35,2*gx-.1);for(const q of [1,-1])B.put('gird',B.tk.box(D,.07,.012),0,top-dep/2,z+q*.012,0,0,q*t);for(const y of [top-.16,bot+.16])B.box('gird',2*gx-.05,.08,.014,0,y,z)}}
 // sleepers straight on the girders
 const n=Math.round(L/.49);for(let i=0;i<n;i++)B.plank('timber',2.86,.25,.25,(R()-.5)*.05,.242,L/2-(i+.5)*L/n,0,(R()-.5)*.012);
 // river piers: plain concrete, longer across the line, battered all round, flat top
 const taper=(m,x0,z0,x1,z1,y0,y1,cx,cz)=>{const t=[[-x1/2,y1,z1/2],[x1/2,y1,z1/2],[x1/2,y1,-z1/2],[-x1/2,y1,-z1/2]].map(q=>[q[0]+cx,q[1],q[2]+cz]),b=[[-x0/2,y0,z0/2],[x0/2,y0,z0/2],[x0/2,y0,-z0/2],[-x0/2,y0,-z0/2]].map(q=>[q[0]+cx,q[1],q[2]+cz]);B.poly(m,t,[1,0,0]);for(let i=0;i<4;i++){const j=(i+1)%4;B.poly(m,[b[i],b[j],t[j],t[i]],i%2?[0,0,1]:[1,0,0])}};
 const wl=.25-p.y;for(const k of [1,2]){const z=L/2-k*S;taper('pier',6.5,2.45,5.5,1.6,wl-2.2,bot-.1,0,z);taper('pier',6.75,2.7,6.75,2.7,wl-2.2,wl+.12,0,z);
  // form-board lines and tide stain
  for(let y=wl+.5;y<bot-.4;y+=.62){const f=(y-wl+2.2)/(bot-.1-wl+2.2),X=6.5-f*1.0+.012,Z=2.45-f*.85+.012;B.box('stain',X,.018,Z,0,y,z)}{const f=(2.55)/(bot-.1-wl+2.2);B.box('tide',6.5-f+.02,.5,2.45-f*.85+.02,0,wl+.28,z)}
  // ladder from the pier to the deck, west side
  for(const q of [-.17,.17])B.plank('timber',.05,2.5,.05,gx+.62,bot+1.05,z+q-.5,-.0,0,.16);for(let y=0;y<7;y++)B.box('steel',.03,.03,.34,gx+.62-(y-3)*.05,bot+.1+y*.32,z-.5)}
 // abutments
 for(const e of [1,-1]){const z=e*L/2,gy=-.35;taper('pier',6.2,1.9,5.7,1.5,wl-1.2,bot-.1,0,z+e*.45);B.box('pier',5.7,dep+.32,.7,0,bot-.1+(dep+.32)/2,z+e*.62);
  for(const s of [1,-1]){B.box('pier',.62,1.95,3.4,s*2.55,-.05,z+e*2.0);B.box('pier',.7,.12,3.5,s*2.55,.98,z+e*2.0);const x0=s*2.86,y1=bot+.15;
   // wing wall: sloping wedge running out and down the bank
   const fl=2.4,sl=2.2,yb=wl-.6,za=z+e*.9,zb=z+e*2.3,zm=z+e*1.62,P=[[x0,y1,za],[x0+s*fl,y1-.1,zm],[x0+s*(fl+sl),y1-1.9,zb],[x0+s*(fl+sl),yb,zb],[x0,yb,za]],Q=P.map(q=>[q[0],q[1],q[2]+e*.6]),two=(q,d)=>{B.poly('pier',q,d);B.poly('pier',q.slice().reverse(),d)};
   for(const F of [P,Q]){two([F[0],F[1],[F[1][0],yb,F[1][2]],F[4]],[1,0,0]);two([F[1],F[2],F[3],[F[1][0],yb,F[1][2]]],[1,0,0])}for(const [i,j] of [[0,1],[1,2],[2,3]])two([P[i],P[j],Q[j],Q[i]],i===2?[0,1,0]:[1,0,0])}
  B.box('white',.16,.95,.16,4.6,.45,z+e*7.5)}
 B.flush(g);
 // rails
 for(const c of [-.833,.833])for(const [m,pw,ph,y] of [[rm,.126,.014,.379],[rm,.016,.09,.43],[head,.066,.03,.488]]){const q=new THREE.Mesh(new THREE.BoxGeometry(pw,ph,L+.4),m);q.position.set(c,y,0).applyAxisAngle(UP,ang).add(p);q.rotation.y=ang;q.receiveShadow=true;g.add(q)}
 // guard rails inside both running rails, drawn together past each abutment
 for(const c of [-1,1])for(const [dx,len,z,tl] of [[.60,L+1.6,0,0],[0,4.6,1,1],[0,4.6,-1,1]]){const h=(L+1.6)/2,A=tl?new THREE.Vector3(c*.60,0,z*h):new THREE.Vector3(c*dx,0,h),E=tl?new THREE.Vector3(c*.05,0,z*(h+4.55)):new THREE.Vector3(c*dx,0,-h),D=E.clone().sub(A),m=A.clone().add(E).multiplyScalar(.5);for(const [pw,ph,y] of [[.11,.014,.379],[.016,.085,.425],[.06,.028,.474]]){const q=new THREE.Mesh(new THREE.BoxGeometry(pw,ph,D.length()),rm);q.position.set(m.x,y,m.z).applyAxisAngle(UP,ang).add(p);q.rotation.y=ang+Math.atan2(D.x,D.z);q.receiveShadow=true;g.add(q)}}
 return g}
function palm(TX,x,y,z){const g=new THREE.Group(),r=rnd(44),H=2.6,tr=new THREE.CylinderGeometry(.36,.46,H,18,10),P=tr.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),h=P.getY(i),k=1+.10*Math.sin(a*8+h*9)+.06*Math.sin(h*21);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}tr.computeVertexNormals();tr.translate(0,H/2,0);const t=new THREE.Mesh(tr,new THREE.MeshStandardMaterial({...TX.box,color:0x84705a,roughness:1}));t.castShadow=t.receiveShadow=true;g.add(t);
 const V=[],N=[],C=[],I=[];for(let f=0;f<96;f++){const a=f*2.39996,u=f/96,el=1.35-u*1.75+(r()-.5)*.12,L=2.7+r()*.6,dx=Math.cos(a),dz=Math.sin(a),dead=u>.93;let px=0,py=H+.15-u*.35,ph=0,e=el;const pts=[];for(let i=0;i<=16;i++){pts.push([px,py,e]);px+=Math.cos(e)*L/16;py+=Math.sin(e)*L/16;e-=.045+i*.0065}
   for(let i=1;i<=16;i++){const [x0,y0]=pts[i-1],[x1,y1,e1]=pts[i],w=.60*Math.sin(Math.min(1,(i+1)/6)*1.57)*(1-Math.pow(i/17,3)*.65);for(const s of [1,-1])for(let q=0;q<2;q++){const t=q/2,X=x0+(x1-x0)*t,Y=y0+(y1-y0)*t,ex=X+Math.cos(e1)*w*.62,ey=Y+Math.sin(e1)*w*.62+.10*w,sx=-dz*s*w*.78,sz=dx*s*w*.78,k=V.length/3,b=.05;V.push(dx*(X-b)+0,Y,dz*(X-b), dx*(X+b*1.6),Y,dz*(X+b*1.6), dx*ex+sx,ey,dz*ex+sz);const c=dead?[.42,.34,.2]:[.20+r()*.09,.27+r()*.1,.10+r()*.04];for(let j=0;j<3;j++){N.push(-dz*s*.35,1,dx*s*.35);C.push(...c)}I.push(k,k+1,k+2)}
    const k=V.length/3,b=.02;V.push(-dz*b+dx*x0,y0,dx*b+dz*x0,dz*b+dx*x0,y0,-dx*b+dz*x0,dx*x1,y1,dz*x1);for(let j=0;j<3;j++){N.push(0,1,0);C.push(.42,.42,.22)}I.push(k,k+1,k+2)}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));q.setIndex(I);const m=new THREE.Mesh(q,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.75}));m.castShadow=true;m.receiveShadow=true;g.add(m);g.position.set(x,y,z);g.scale.setScalar(1.32);return g}
export function buildNoarlunga(TX,at,sideAt,ground,ST){
 const B=kitset(TX);B.M.weath=new THREE.MeshStandardMaterial({...TX.wood,color:0xf0e6d4,roughness:.95});const g=new THREE.Group(),R=B.R,[sa,sb]=ST.p,PT=1.303,pe=sa+(ST.ph||sb-sa),n=Math.round((pe-sa)/1.9),L=(pe-sa)/n,F=1.74,BK=5.2,pt=(s,x)=>at(s).addScaledVector(sideAt(s),x),q=(s,x,y)=>{const p=pt(s,x);return [p.x,at(s).y+y,p.z]},put=(s,x,y=0)=>{const p=pt(s,x);B.at(p.x,at(s).y+y,p.z,ry(sideAt(s)))},low=(s,x)=>{const p=pt(s,x);B.at(p.x,ground(p.x,p.z),p.z,ry(sideAt(s)))};
 // timber-faced platform, west side
 for(let i=0;i<n;i++){const s=sa+(i+.5)*L;put(s,0);for(let k=0;k<6;k++)B.plank('tar',.08,.205,L+.03,F+.06+(R()-.5)*.02,.13+k*.21+(R()-.5)*.012,0,0,(R()-.5)*.012);B.plank('timber',.32,.09,L+.02,F+.10,PT-.02+(R()-.5)*.01,0)}
 for(let i=0;i<=n;i++){put(sa+i*L,0);B.plank('tar',.2,1.45,.2,F-.05,.55,0,0,(R()-.5)*.06,(R()-.5)*.02)}
 for(const s of [sa]){put(s,0);for(let k=0;k<6;k++)B.plank('tar',BK-F,.205,.09,(F+BK)/2,.13+k*.21,0)}
 B.at(0,0,0,0);for(let i=0;i<n;i++){const s=sa+i*L,Q=[q(s,F+.25,PT),q(s,BK,PT-.03),q(s+L,BK,PT-.03),q(s+L,F+.25,PT)];B.poly('gravel',Q,[1,0,0],.7);B.poly('gravel',Q.slice().reverse(),[1,0,0],.7)}
 // gravel ramp down from the platform, and the footpath over the line
 B.M.sea=B.M.green.clone();B.M.sea.color.set(0xaebfa8);B.M.fascia=new THREE.MeshStandardMaterial({color:0x93a890,roughness:.7});B.at(0,0,0,0);{const rp=x=>x<84?PT:PT-(x-84)/11.5*(PT-.36);for(let x=84;x<106;x+=1.5){const e=Math.min(106,x+1.5),y=k=>k<95.5?rp(k):.36,Q=[q(sa+x,1.95,y(x)-(x<84.1?0:.03)),q(sa+x,5.4,y(x)),q(sa+e,5.4,y(e)),q(sa+e,1.95,y(e)-.03)];B.poly('gravel',Q,[1,0,0],.7);B.poly('gravel',Q.slice().reverse(),[1,0,0],.7)}}
 put(sa+98,0);B.box('gravel',1.44,.05,2.3,0,.462,0);for(const e of [1,-1])B.box('gravel',1.3,.05,2.3,e*1.56,.43,0,0);B.box('gravel',2.2,.05,2.1,-3.2,.33,0)
 // shelter shed near the Adelaide end: upright iron walls painted pale green, doorway to the track by its south corner, window, red hipped iron roof with a small gable
 {const s=sa+23;put(s,3.72,PT);const W=2.7,D=5.4,h=2.5;B.box('conc',W+.05,.12,D+.05,0,.0,0);const wall='sea';B.box(wall,.07,h,D,W/2,h/2,0);for(const e of [1,-1])B.box(wall,W,h,.07,0,h/2,e*D/2);B.box(wall,.07,h,D-1.75,-W/2,h/2,.8);B.box(wall,.07,.45,1.6,-W/2,h-.22,-1.9);B.box(wall,.07,h,.16,-W/2,h/2,-D/2+.08);B.box('dark',.02,h-.02,D-.1,W/2-.05,h/2,0);for(const e of [1,-1])B.box('dark',W-.1,h-.02,.02,0,h/2,e*(D/2-.05));B.box('dark',W-.1,.02,D-.1,0,.075,0);B.box('dark',W-.1,.02,D-.1,0,h-.03,0);
  for(const x of [1,-1])for(const e of [1,-1])B.box('fascia',.1,h,.1,x*W/2,h/2,e*D/2);B.box('frame',.1,1.25,.72,-W/2-.02,1.55,1.75);B.box('glass',.12,1.05,.5,-W/2-.025,1.55,1.75);B.plank('timber',.38,.05,D-.5,W/2-.35,.46,0);
  const o=.42,X=W/2+o,Z=D/2+o,yy=h-.1,H=1.08,r=Z-X*.62;for(const e of [1,-1]){const a=[[e*X,yy,Z],[e*X,yy,-Z],[0,yy+H,-r],[0,yy+H,r]];B.poly('red',e>0?a:a.reverse(),[0,0,1]);const b=[[-X,yy,e*Z],[X,yy,e*Z],[X*.42,yy+H*.58,e*(Z-(Z-r)*.58)],[-X*.42,yy+H*.58,e*(Z-(Z-r)*.58)]];B.poly('red',e>0?b:b.reverse(),[1,0,0]);const t=[[-X*.42,yy+H*.58,e*(r+.28)],[X*.42,yy+H*.58,e*(r+.28)],[0,yy+H,e*(r+.28)]];B.poly('white',e>0?t:t.reverse(),[1,0,0]);for(const u of [1,-1])B.plank('white',.05,.13,X*.50,u*X*.21,yy+H*.79,e*(r+.30),0,Math.PI/2,0);B.box('fascia',.08,.13,2*Z,e*X,yy,0);B.box('fascia',2*X,.13,.08,0,yy,e*Z)}}
 // nameboard, black with white letters
 const sn=sa+43;put(sn,3.0,PT);for(const e of [-.98,.98])B.box('white',.13,2.05,.2,0,1.02,e);B.box('paint',.07,.70,2.75,-.02,2.36,0);
 // low edge beside the siding, stock ramp and race, goods shed
 const z0=sa+4,edge=-9.2-1.75;for(let s=z0;s<sb-12;s+=2.6){put(s+1.3,edge);B.plank('timber',.22,.42,2.58,0,.28,0,(R()-.5)*.01)}
 {const s=sa+9;put(s,edge-2.6);const up=1.45;for(const e of [1,-1]){const x=e*1.25;for(let i=0;i<5;i++){const z=-4+i*2,h=up*(1-i/4)*.95;B.plank('weath',.16,1.35+h+.5,.16,x,(1.35+h)/2-.1,z)}for(let k=0;k<4;k++)B.plank('weath',.05,.15,8.15,x+e*.1,up*.5+.42+k*.3,0,Math.atan(up*.95/8),0)}for(let i=0;i<34;i++){const t=i/33;B.plank('weath',2.45,.07,.235,0,.12+up*.95*(1-t)+.12,-4+8*t,Math.atan(up*.95/8))}for(const x of [-.8,.8])B.plank('timber',.16,1.5,.16,x,.7,-3.9);for(let k=0;k<4;k++)B.plank('weath',2.5,.15,.05,0,.45+k*.3,4.1);
  for(const [x0,z1,x1,z2] of [[-1.25,4,-8,4.5],[-8,4.5,-8,17],[-8,17,1.25,17],[1.25,17,1.25,4]]){const l=Math.hypot(x1-x0,z2-z1),a=Math.atan2(x1-x0,z2-z1),c=Math.round(l/2.4);for(let i=0;i<=c;i++)B.plank('weath',.17,1.9,.17,x0+(x1-x0)*i/c,.7,z1+(z2-z1)*i/c);for(let k=0;k<4;k++)B.plank('weath',.05,.14,l,(x0+x1)/2,.35+k*.32,(z1+z2)/2,0,a)}}
 // goods shed: pale green iron, gable to the line of the track, roof carried down over the track side on struts
 {const s=sa+104,x=7.9,p=pt(s,x),W=4.0,D=8,yw=3.25,k=.42,rg=yw+k*W/2,tx=-W/2-2.1,ty=yw-k*2.1,bx=W/2+.35,by=yw-k*.35,Z=D/2+.3;B.at(p.x,at(s).y+.22,p.z,ry(sideAt(s)));B.box('conc',W+.06,.6,D+.06,0,-.22,0);
  B.box('sea',.06,yw,D,W/2,yw/2,0);for(const [z,l] of [[2.6,2.8],[-2.6,2.8]])B.box('sea',.06,yw,l,-W/2,yw/2,z);B.box('sea',.06,.75,2.4,-W/2,yw-.37,0);B.box('dark',.05,2.5,2.4,-W/2+.06,1.25,0);B.box('fascia',.07,2.45,1.25,-W/2-.05,1.24,1.75);
  for(const e of [1,-1]){B.box('sea',W,yw-.1,.06,0,(yw-.1)/2,e*D/2);const G=[[-W/2,yw-.1,e*D/2],[W/2,yw-.1,e*D/2],[W/2,yw,e*D/2],[0,rg,e*D/2],[-W/2,yw,e*D/2]];B.poly('sea',e>0?G:G.reverse(),[1,0,0]);B.box('fascia',W+.04,.09,.05,0,yw-.08,e*(D/2+.04));B.box('dark',.55,.42,.05,0,rg-.62,e*(D/2+.02));for(let i=0;i<4;i++)B.box('fascia',.55,.03,.07,0,rg-.78+i*.11,e*(D/2+.03));
   for(const u of [1,-1])B.box('fascia',.09,yw,.09,u*W/2,yw/2,e*D/2);
   // barge boards and the strut under the overhang
   const bar=(x0,y0,x1,y1,h)=>B.plank('fascia',Math.hypot(x1-x0,y1-y0),h,.05,(x0+x1)/2,(y0+y1)/2,e*Z,0,0,Math.atan2(y1-y0,x1-x0));bar(tx,ty-.03,0,rg-.03,.18);bar(0,rg-.03,bx,by-.03,.18);
   B.plank('fascia',2.1,.1,.08,-W/2-1.05,ty-.06,e*(D/2-.05),0,0,-.02)}
  B.plank('fascia',2.1,.1,.08,-W/2-1.05,ty-.06,0,0,0,-.02);
  B.poly('roof',[[tx,ty,Z],[0,rg,Z],[0,rg,-Z],[tx,ty,-Z]],[0,0,1]);B.poly('roof',[[bx,by,-Z],[0,rg,-Z],[0,rg,Z],[bx,by,Z]],[0,0,1]);B.box('roof',.36,.03,2*Z,0,rg+.02,0);B.box('fascia',.05,.13,2*Z,tx,ty-.05,0)}
 B.flush(g);const lb=(s,x,y,off)=>{for(const e of [1,-1]){const m=labelMesh('NOARLUNGA',2.7,.66,'#14120f','#f0ece0','#14120f'),a=ry(sideAt(s)),v=new THREE.Vector3(-.02-e*.042,2.36,0).applyAxisAngle(UP,a),p=pt(s,x);m.position.set(p.x+v.x,at(s).y+y+v.y,p.z+v.z);m.rotation.y=a-e*Math.PI/2;g.add(m)}};lb(sn,3.0,PT);
 {const p=pt(sa+34,-4.7);g.add(palm(TX,p.x,ground(p.x,p.z)-.05,p.z))}return g}
// Korro: ground-level stop, no period photograph found. Only a post sign is shown.
export function buildKorro(TX,at,sideAt,ground,s){const B=kitset(TX),g=new THREE.Group(),p=at(s).addScaledVector(sideAt(s),-4.6),y=ground(p.x,p.z),a=ry(sideAt(s));B.at(p.x,y,p.z,a);for(const z of [-.5,.5])B.plank('weath',.1,2.4,.1,0,1.2,z);B.box('white',.04,.32,1.35,.07,2.15,0);B.plank('weath',.9,.12,4.5,1.5,.06,0);B.flush(g);const m=labelMesh('KORRO',1.28,.28,'#e9e5d8','#14120f','#e9e5d8'),v=new THREE.Vector3(.095,2.15,0).applyAxisAngle(UP,a);m.position.set(p.x+v.x,y+v.y,p.z+v.z);m.rotation.y=a+Math.PI/2;g.add(m);return g}
