// Seaford Road overbridge, Moana platform, road crossing fences, Pedler Creek bridge and rocks.
// Moana: LibrariesSA 1149341 and 1149339 (1928), position from the 1959 aerial and the 1936 mileage (25.50). Whether the platform had changed by 1954 is not recorded.
// Pedler Creek bridge: LibrariesSA 1434084 (1968); its 13.8 m opening is still there in the LiDAR.
// Seaford Road bridge: place, width and angle from the 1959 aerial. No close photograph has been found, so its construction is typical, not recorded.
import * as THREE from 'three';
import {labelMesh} from './rx.js';
import {kitset} from './town.js';
import {rnd} from './station.js';
const ry=c=>Math.atan2(-c.z,c.x),UP=new THREE.Vector3(0,1,0);
const bent=(B,m,x0,z0,x1,z1,y0,y1,cx,cz)=>{const q=(x,z,y)=>[[-x/2,y,z/2],[x/2,y,z/2],[x/2,y,-z/2],[-x/2,y,-z/2]].map(p=>[p[0]+cx,p[1],p[2]+cz]),b=q(x0,z0,y0),t=q(x1,z1,y1);B.poly(m,t,[1,0,0]);for(let i=0;i<4;i++){const j=(i+1)%4;B.poly(m,[b[i],b[j],t[j],t[i]],i%2?[0,0,1]:[1,0,0])}};
export function buildOver(TX,at,sideAt,ground,ov,base){
 const B=kitset(TX),g=new THREE.Group(),R=B.R,p=at(ov.s),d=new THREE.Vector3(ov.u[0],0,-ov.u[1]),a=Math.atan2(-d.z,d.x),y=ov.dk-base,L=44,W=7.4;B.M.gird=new THREE.MeshStandardMaterial({color:0x6d675d,roughness:.75,metalness:.12});
 // local x along the road, z across it
 B.at(p.x,0,p.z,a);B.box('gravel',L,.06,W-.5,0,y+.0,0);B.box('conc',L,.24,W,0,y-.16,0);for(const z of [-2.7,-.9,.9,2.7]){B.box('gird',L-1,.52,.014,0,y-.55,z);for(const q of [-.30,-.81])B.box('gird',L-1,.025,.2,0,y+q,z)}
 for(const s of [1,-1]){B.box('conc',L,.22,.24,0,y+.06,s*(W/2-.12));const n=Math.round((L+12)/2.4);for(let i=0;i<=n;i++){const x=-(L+12)/2+i*(L+12)/n;B.plank('white',.13,1.35,.13,x,y+.55,s*(W/2-.1),(R()-.5)*.02)}for(const h of [.45,.8,1.17])B.box('white',L+12,.13,.05,0,y+h,s*(W/2-.2))}
 // piers and abutments stand square with the railway, which passes under at an angle
 const t=ry(sideAt(ov.s)),so=y-.83,w=sideAt(ov.s),dw=d.clone().normalize(),k=1/Math.abs(dw.dot(w)),len=W*k*.98;
 for(const r of [-7.6,7.6]){const q=p.clone().addScaledVector(dw,r),gy=Math.min(ground(q.x,q.z),p.y+.3);B.at(q.x,0,q.z,t);bent(B,'pier',.95,len,.75,len-.3,gy-.8,so-.3,0,0);B.box('pier',1.05,.3,len,0,so-.15,0);for(let h=gy+.7;h<so-.5;h+=.62)B.box('stain',.93-(h-gy)*.03,.016,len-.1,0,h,0)}
 for(const r of [-1,1]){const q=p.clone().addScaledVector(dw,r*18.2);B.at(q.x,0,q.z,t);const gy=ground(q.x,q.z);B.box('pier',1.1,so-Math.min(gy,so)+3.2,len+.6,0,so-(so-Math.min(gy,so)+3.2)/2,0)}
 B.flush(g);return g}
// raised open timber platform on the Adelaide side of the crossing, left-hand (east) side when heading for Willunga
export function buildMoana(TX,at,sideAt,ground,ST){
 const B=kitset(TX),g=new THREE.Group(),R=B.R,[sa,sb]=ST.p,PT=1.30,F=-1.74,BK=-4.5,n=Math.round((sb-sa)/2.05),L=(sb-sa)/n,put=(s,y=0)=>{const p=at(s);B.at(p.x,p.y+y,p.z,ry(sideAt(s)))},low=(s,x)=>{const p=at(s).addScaledVector(sideAt(s),x);return ground(p.x,p.z)-at(s).y};
 for(let i=0;i<=n;i++){const s=sa+i*L;put(s);for(const x of [F-.12,BK+.15]){const b=low(s,x)-.35;B.plank('tar',.24,PT-.3-b,.24,x,(PT-.3+b)/2,0,(R()-.5)*.03,0,(R()-.5)*.02)}B.plank('tar',F-BK+.1,.24,.22,(F+BK)/2,PT-.2,0)}
 for(let i=0;i<n;i++){const s=sa+(i+.5)*L;put(s);for(const x of [F-.12,BK+.15]){B.plank('tar',.2,.2,L+.05,x,PT-.19,0);B.plank('tar',.1,.2,L+.05,x+(x>-3?.12:-.12),.52+(R()-.5)*.02,0,0,0,0)}
  const m=9;for(let k=0;k<m;k++)B.plank('timber',F-BK+.12,.075,L/m-.015,(F+BK)/2+(R()-.5)*.03,PT-.04+(R()-.5)*.008,(k-(m-1)/2)*L/m,0,(R()-.5)*.01)}
 // low landing and steps at the Adelaide end
 {put(sa-1.6);const b=low(sa-1.6,-3)-.3;for(const x of [F-.35,BK+.3])for(const z of [-1.1,1.1])B.plank('tar',.22,.72-b,.22,x,(.72+b)/2,z);for(let k=0;k<11;k++)B.plank('timber',2.5,.075,.23,(F+BK)/2,.76,-1.2+k*.24);for(const x of [F-.35,BK+.3])B.plank('tar',.2,.2,2.6,x,.62,0);for(let k=0;k<3;k++)B.plank('timber',1.6,.07,.3,(F+BK)/2,b+.45+k*.2,2.15-k*.32)}
 // nameboard: white with black letters on two tall posts, by the boundary fence
 const sn=sa-15,xn=-8.2,y0=low(sn,xn);put(sn);for(const z of [-1.05,1.05]){B.plank('tar',.2,1.25,.2,xn,y0+.5,z);B.box('white',.11,3.3,.11,xn+.12,y0+1.9,z)}B.box('white',.05,.76,2.9,xn+.2,y0+3.35,0);for(const h of [-.38,.38])B.box('dark',.07,.05,2.96,xn+.2,y0+3.35+h,0);for(const z of [-1.46,1.46])B.box('dark',.07,.8,.05,xn+.2,y0+3.35,z);
 {const z=-3.6;for(const e of [-.5,.5])B.box('white',.09,2,.09,xn-1,y0+.9,z+e);B.box('grey',.05,.95,1.2,xn-.94,y0+1.6,z)}
 B.flush(g);const m=labelMesh('MOANA',2.7,.68,'#ece8dc','#14120f','#ece8dc'),a=ry(sideAt(sn)),v=new THREE.Vector3(xn+.235,y0+3.35,0).applyAxisAngle(UP,a),p=at(sn);m.position.set(p.x+v.x,p.y+v.y,p.z+v.z);m.rotation.y=a+Math.PI/2;g.add(m);return g}
// white cattle guards and wing fences where a public road crosses (Moana 1928, Pedler Creek 1960s)
export function buildWings(TX,at,sideAt,ground,sc,fE,fW,half){
 const B=kitset(TX),g=new THREE.Group(),R=B.R;
 for(const e of [1,-1]){const s=sc+e*half,p=at(s),c=sideAt(s);B.at(p.x,p.y,p.z,ry(c));const low=x=>{const q=p.clone().addScaledVector(c,x);return ground(q.x,q.z)-p.y};
  B.box('dark',2.7,.05,1.9,0,.15,0);for(let k=0;k<13;k++){const x=-1.26+k*.21;if(Math.abs(Math.abs(x)-.833)<.1)continue;B.plank('timber',.07,.16,2.1,x,.32,0)}
  for(const [sg,f] of [[-1,fE],[1,fW]]){const n=Math.max(2,Math.round((f-4.2)/2.3));for(let i=0;i<=n;i++){const x=sg*(4.2+(f-4.2)*i/n),b=low(x);B.plank('white',.14,1.55,.14,x,b+.6,0,(R()-.5)*.03,0,(R()-.5)*.03);if(i){const x0=sg*(4.2+(f-4.2)*(i-1)/n),b0=low(x0),l=Math.hypot(x-x0,b-b0);for(const h of [.55,1.2])B.plank('white',l,.14,.045,(x+x0)/2,(b+b0)/2+h,.08,0,0,Math.atan2((b-b0)*sg,Math.abs(x-x0)))}}
   // sloping wing beside the rails
   const b=low(sg*4.2),l=Math.hypot(2.3,.75);for(const h of [.42,.8,1.2]){const y1=b+h,y2=.25+h*.35;B.plank('white',Math.hypot(2.3,y1-y2),.13,.045,sg*3.05,(y1+y2)/2,.08,0,0,sg*Math.atan2(y1-y2,2.3))}for(const x of [1.95,2.7,3.45])B.plank('white',.1,.45+(x-1.9)*.42,.1,sg*x,.3+(x-1.9)*.16,0)}}
 B.flush(g);return g}
export function buildPedlerBridge(TX,at,sideAt,ground,sa,sb,rm,head){
 const B=kitset(TX),g=new THREE.Group(),R=B.R,a1=at(sa),a2=at(sb),p=a1.clone().add(a2).multiplyScalar(.5),d=a2.clone().sub(a1).setY(0).normalize(),w=d.clone().cross(UP),L=sb-sa,ang=ry(w);B.at(p.x,p.y,p.z,ang);
 B.M.gird=new THREE.MeshStandardMaterial({color:0x785648,roughness:.78,metalness:.1});B.M.stiff=new THREE.MeshStandardMaterial({color:0x5f3d33,roughness:.8,metalness:.1});B.M.pier=B.M.pier.clone();B.M.pier.color.set(0xaaa18f);B.M.streak=new THREE.MeshStandardMaterial({color:0x6f675a,roughness:1});B.M.rstn=new THREE.MeshStandardMaterial({color:0x94704f,roughness:1});
 const top=.115,dep=1.6,bot=top-dep,gl=L+.7,low=(x,z)=>{const q=new THREE.Vector3(x,0,z).applyAxisAngle(UP,ang).add(p);return ground(q.x,q.z)-p.y};
 for(const s of [1,-1]){const x=s;B.box('gird',.014,dep,gl,x,top-dep/2,0);for(const y of [top-.012,bot+.012]){B.box('gird',.36,.024,gl,x,y,0);B.box('gird',.32,.02,gl*.6,x,y+(y>0?.02:-.02),0)}for(const [y,h] of [[top-.07,.12],[bot+.07,.12]])for(const q of [.014,-.014])B.box('gird',.014,h,gl,x+q,y,0);
  // stiffeners: closer together towards the ends, as in the 1968 photograph
  const Z=[.12,.5,1.0];for(let z=2.1;z<gl/2+.01;z+=1.17)Z.push(z);for(const q0 of Z)for(const e of [1,-1]){const z=e*(gl/2-q0);for(const q of [1,-1])B.box('stiff',.12,dep-.06,.016,x+q*.07,top-dep/2,z);for(let y=bot+.2;y<top-.16;y+=.14)B.put('gird',B.tk.box(.018,.024,.024),x+s*.03,y,z+.05)}
  for(let z=-gl/2+.1;z<gl/2;z+=.115)for(const y of [top-.05,top-.1,bot+.05,bot+.1])B.put('gird',B.tk.box(.02,.026,.026),x+s*.024,y,z)}
 for(let i=0;i<=4;i++){const z=-gl/2+.3+(gl-.6)*i/4,D=Math.hypot(1.9,dep-.35),t=Math.atan2(dep-.35,1.9);for(const q of [1,-1])B.put('gird',B.tk.box(D,.07,.012),0,top-dep/2,z+q*.012,0,0,q*t)}
 const n=Math.round((L+1)/.47);for(let i=0;i<n;i++)B.plank('timber',2.75,.25,.25,(R()-.5)*.07,.242,(L+1)/2-(i+.5)*(L+1)/n,0,(R()-.5)*.012);
 // tall plain concrete abutments with sloping wing walls
 for(const e of [1,-1]){const z=e*L/2,yb=low(0,0)-1.2;bent(B,'pier',5.9,1.7,5.3,1.3,yb,bot-.03,0,z+e*.72);B.box('pier',5.3,dep+.05,.6,0,bot+dep/2,z+e*1.05);for(let y=bot-.7;y>yb+1.2;y-=.75)B.box('stain',5.34+(bot-y)*.09,.018,1.32+(bot-y)*.06,0,y,z+e*.72);
  // dark runs of water and rust below the bearings (1968 colour film)
  for(let i=0;i<16;i++){const rs=i<4,x=rs?(i<2?-1:1)*(1+(R()-.5)*.3):(R()-.5)*4.9,h=rs?.7+R()*1.1:.8+R()*2.2,ym=bot-.04-h/2,sl=.2/(bot-.03-yb);B.put(rs?'rstn':'streak',B.tk.box(.03+R()*(rs?.08:.13),h,.012),x,ym,z+e*.72-e*(.65+(bot-ym)*sl+.004),-e*Math.atan(sl))}
  for(const s of [1,-1]){B.box('pier',.5,.42,1.5,s*2.4,.2,z+e*1.3);const l=9.4,x0=s*2.6,z0=z-e*.06,x1=x0+s*l,z1=z-e*.06,yt=bot+dep+.02,y1=yt-l/1.32,f=(x,y,zz,k)=>[x,y,zz+e*k*1.0],W=[f(x0,yt,z0,0),f(x1,y1,z1,0),f(x1,yb,z1,0),f(x0,yb,z0,0)],V=[f(x0,yt,z0,1),f(x1,y1,z1,1),f(x1,yb,z1,1),f(x0,yb,z0,1)];for(const P of [W,V,[W[0],W[1],V[1],V[0]],[W[1],W[2],V[2],V[1]]]){B.poly('pier',P,[1,0,0],.3);B.poly('pier',P.slice().reverse(),[1,0,0],.3)}}}
 B.flush(g);for(const c of [-.833,.833])for(const [m,pw,ph,y] of [[rm,.126,.014,.379],[rm,.016,.09,.43],[head,.066,.03,.488]]){const q=new THREE.Mesh(new THREE.BoxGeometry(pw,ph,L+.7),m);q.position.set(c,y,0).applyAxisAngle(UP,ang).add(p);q.rotation.y=ang;q.receiveShadow=true;g.add(q)}
 return g}
export function buildRocks(TX,rocks,ground){
 const g=new THREE.Group(),r=rnd(55),o=new THREE.Object3D(),c=new THREE.Color(),K=3,m=new THREE.MeshStandardMaterial({color:0xffffff,normalMap:TX.wall.normalMap,roughness:.95});
 for(let k=0;k<K;k++){const b=new THREE.IcosahedronGeometry(.5,2),p=b.attributes.position,u=[];const n=[...Array(9)].map(()=>[new THREE.Vector3(r()-.5,r()-.5,r()-.5).normalize(),.24+r()*.16]),v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const [q,h] of n){const t=v.dot(q);if(t>h)v.addScaledVector(q,h-t)}p.setXYZ(i,v.x*1.25,v.y*.75,v.z);u.push(v.x+v.y*.4,v.z+v.y*.7)}b.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));b.computeVertexNormals();
  const L=rocks.filter((_,i)=>i%K===k),q=new THREE.InstancedMesh(b,m,L.length);L.forEach(([x,y,s],i)=>{o.position.set(x,ground(x,-y)+s*.08,-y);o.rotation.set((r()-.5)*.7,r()*6.28,(r()-.5)*.7);o.scale.set(s*(.8+r()*.8),s*(.7+r()*.5),s*(.8+r()*.6));o.updateMatrix();q.setMatrixAt(i,o.matrix);const t=.50+r()*.28;q.setColorAt(i,c.setRGB(t,t*.95,t*.85))});q.castShadow=q.receiveShadow=true;q.frustumCulled=false;g.add(q)}
 return g}
