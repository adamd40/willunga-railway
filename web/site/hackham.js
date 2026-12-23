// Hackham platform, Yetto stop, culvert, and the turntable remains at Morphett Vale.
// Hackham: 1960s photograph (sleeper-faced platform on rail or timber posts, white two-post nameboard, pines behind). Its side and place are read from that photo with the 1949 aerial and the 1936 mileage; its length is an estimate.
// Yetto: "small galvanised shed and bench" at ground level, from the Coast to Vines sign on the site; size and side of the line are estimates.
import * as THREE from 'three';
import {labelMesh} from './rx.js';
import {kitset} from './town.js';
const ry=(c)=>Math.atan2(-c.z,c.x);   // turns local +x to the west side of the line
export function buildHackham(TX,at,sideAt,ground,sa,sb){
 const B=kitset(TX),g=new THREE.Group(),R=B.R,PT=1.303,n=Math.round((sb-sa)/1.45),L=(sb-sa)/n,F=-1.74,BK=-5.4,q=(s,x,y)=>{const p=at(s).addScaledVector(sideAt(s),x);return [p.x,p.y+y,p.z]};
 for(let i=0;i<n;i++){const s=sa+(i+.5)*L,p=at(s),a=ry(sideAt(s));B.at(p.x,p.y,p.z,a);
  for(let k=0;k<6;k++)B.plank('tar',.09,.205,L+.03,F-.06+(R()-.5)*.02,.13+k*.21+(R()-.5)*.012,0,0,(R()-.5)*.012);
  B.plank('timber',.3,.09,L+.02,F-.08,PT-.02+(R()-.5)*.012,0);B.plank('tar',.08,1.1,L+.03,BK,PT-.6,0)}
 for(let i=0;i<=n;i++){const s=sa+i*L,p=at(s);B.at(p.x,p.y,p.z,ry(sideAt(s)));B.plank('tar',.17,1.5+R()*.05,.19,F+.05,.56,0,0,(R()-.5)*.08,(R()-.5)*.03)}
 for(const s of [sa,sb]){const p=at(s);B.at(p.x,p.y,p.z,ry(sideAt(s)));for(let k=0;k<6;k++)B.plank('tar',F-BK,.205,.09,(F+BK)/2,.13+k*.21,0)}
 B.at(0,0,0,0);for(let i=0;i<n;i++){const s=sa+i*L;B.poly('gravel',[q(s,F-.22,PT),q(s,BK,PT-.02),q(s+L,BK,PT-.02),q(s+L,F-.22,PT)].reverse(),[1,0,0],.7);B.poly('gravel',[q(s,F-.22,PT),q(s,BK,PT-.02),q(s+L,BK,PT-.02),q(s+L,F-.22,PT)],[1,0,0],.7)}
 // nameboard
 const s=sa+(sb-sa)*.52,p=at(s),a=ry(sideAt(s));B.at(p.x,p.y,p.z,a);for(const z of [-.62,.62])B.box('white',.12,2.5,.12,-4.7,PT+1.2,z);B.box('white',.05,.42,1.62,-4.63,PT+2.2,0);B.box('white',.16,.05,1.7,-4.66,PT+2.44,0);
 B.flush(g);const m=labelMesh('HACKHAM',1.56,.36,'#e9e5d8','#14120f','#e9e5d8'),v=new THREE.Vector3(-4.595,PT+2.2,0).applyAxisAngle(new THREE.Vector3(0,1,0),a);m.position.set(p.x+v.x,p.y+v.y,p.z+v.z);m.rotation.y=a+Math.PI/2;g.add(m);return g}
export function buildYetto(TX,at,sideAt,ground,s){
 const B=kitset(TX),g=new THREE.Group(),p=at(s),c=sideAt(s),a=ry(c),b=p.clone().addScaledVector(c,-5.2);B.at(b.x,ground(b.x,b.z)+.02,b.z,a);
 B.box('conc',2,.12,2.9,0,.0,0);B.box('wall',.05,2.05,2.8,-.9,1.05,0);for(const e of [1,-1])B.box('wall',1.8,2.1,.05,0,1.07,e*1.4);B.poly('roof',[[1.15,2.42,-1.6],[1.15,2.42,1.6],[-1.05,2.05,1.6],[-1.05,2.05,-1.6]].reverse(),[0,0,1]);for(const e of [1,-1])B.box('timber',.09,2.35,.09,.88,1.17,e*1.36);B.plank('timber',.36,.05,2.5,-.62,.46,0);for(const e of [-1,0,1])B.box('timber',.3,.42,.06,-.62,.22,e*1.1);
 B.plank('timber',.1,2.4,.1,2.2,1.2,3.4);B.box('white',.04,.3,1.2,2.27,2.15,3.4);B.flush(g);
 const m=labelMesh('YETTO',1.14,.26,'#e9e5d8','#14120f','#e9e5d8'),v=new THREE.Vector3(2.3,2.15,3.4).applyAxisAngle(new THREE.Vector3(0,1,0),a);m.position.set(b.x+v.x,ground(b.x,b.z)+v.y+.02,b.z+v.z);m.rotation.y=a+Math.PI/2;g.add(m);return g}
// typical concrete pipe culvert with headwalls where the bank crosses the creek
export function buildCulvert(TX,at,sideAt,ground,s){
 const B=kitset(TX),g=new THREE.Group(),p=at(s),c=sideAt(s);
 for(const e of [1,-1]){let x=6,y=1e9;for(let d=5;d<20;d+=.5){const q=p.clone().addScaledVector(c,e*d),h=ground(q.x,q.z);if(h<y-.02){y=h;x=d}}const q=p.clone().addScaledVector(c,e*(x-.6));B.at(q.x,y,q.z,ry(c)+(e<0?Math.PI:0));B.box('conc',.4,2.1,4.6,0,.6,0);B.box('conc',.55,.16,4.8,0,1.7,0);B.put('dark',B.tk.cyl(.62,.06,24),.2,.62,0,0,0,Math.PI/2);for(const w of [1,-1])B.box('conc',1.5,1.2,.3,.7,.1,w*2.1)}
 B.flush(g);return g}
// Morphett Vale turntable as it stood after the 1952 partial removal: no bridge, no lead, lining broken and pit half filled.
// That it was partly removed is recorded; exactly what was left is not, so this is a plausible reconstruction.
export function buildPitRemains(TX,r){
 const B=kitset(TX),g=new THREE.Group(),R=B.R,F=-.62;B.at(0,0,0,0);
 const soil=new THREE.MeshStandardMaterial({map:TX.soil.map,normalMap:TX.soil.normalMap,roughness:1,color:new THREE.Color(.95,.95,.92)}),grs=new THREE.MeshStandardMaterial({map:TX.grass.map,normalMap:TX.grass.normalMap,roughness:1,color:new THREE.Color(1.55,1.55,1.6)});
 const dish=(m,rad,y,seg,sd,amp)=>{const N=56,P=[],U=[],I=[];rad.forEach((q,j)=>{for(let i=0;i<=N;i++){const a=i/N*6.28318,k=Math.sin(a*3+sd+j)*.5+Math.sin(a*7+sd*2+j*1.7)*.3,rr=q+(j&&j<rad.length-1?k*.25:0);P.push(Math.sin(a)*rr,y[j]+k*amp*(j<rad.length-1?1:0),Math.cos(a)*rr);U.push(Math.sin(a)*rr/2,Math.cos(a)*rr/2)}});for(let j=0;j<rad.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));b.setIndex(I);b.computeVertexNormals();const q=new THREE.Mesh(b,m);q.receiveShadow=true;g.add(q)};
 dish(grs,[0,2.2,r-2.6],[F+.1,F+.06,F],56,1,.07);dish(soil,[r-2.7,r-1.2,r-.1,r+.7],[F,F+.05,F+.34,.3],56,4,.06);dish(grs,[r+.35,r+1.4,r+2.9],[.31,.33,.31],56,6,.05);
 // lining still standing on part of the ring
 const arc=(a0,a1,h)=>{for(let a=a0;a<a1;a+=.075){const y=h+(R()-.5)*.2;B.put('conc',B.tk.box(.36,y+.9,(r+.3)*.077),Math.sin(a)*(r+.3),(y-.9)/2,Math.cos(a)*(r+.3),(R()-.5)*.03,a+Math.PI/2+(R()-.5)*.02,0)}};
 arc(.55,1.25,.42);arc(1.25,1.9,.22);arc(2.8,3.55,.12);arc(4.35,5.0,.36);arc(5.0,5.75,.05);
 for(let i=0;i<34;i++){const a=R()*6.28,q=r-.2-R()*1.6,s=.12+R()*.34;B.put('conc',B.tk.box(s*1.4,s*.7,s),Math.sin(a)*q,F+.22+R()*.12,Math.cos(a)*q,R()*.8,R()*6,R()*.8)}
 // centre block with its four holding-down bolts, a few rotten bearers
 B.box('conc',2.1,.75,2.1,0,F+.02,0,.3);for(const x of [-.5,.5])for(const z of [-.5,.5])B.put('steel',B.tk.cyl(.02,.22,8),x,F+.48,z);
 for(let i=0;i<9;i++){const a=.4+i*.66+R()*.2;B.plank('tar',.22,.12,.95,Math.sin(a)*(r-1.5),F+.13,Math.cos(a)*(r-1.5),(R()-.5)*.12,a+(R()-.5)*.5)}
 // grass growing in the pit
 {const V=[],I=[];for(let i=0;i<420;i++){const a=R()*6.28,q=Math.sqrt(R())*(r-.4),x=Math.sin(a)*q,z=Math.cos(a)*q,h=.2+R()*.4,b=R()*6.28;if(Math.hypot(x,z)<1.5)continue;for(let k=0;k<5;k++){const t=b+k*1.26,j=V.length/3,l=.05+R()*.14;V.push(x+Math.cos(t+1.57)*.012,F+.02,z+Math.sin(t+1.57)*.012,x-Math.cos(t+1.57)*.012,F+.02,z-Math.sin(t+1.57)*.012,x+Math.cos(t)*l,F+h,z+Math.sin(t)*l);I.push(j,j+1,j+2)}}const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(V,3));b.setIndex(I);b.setAttribute('normal',new THREE.Float32BufferAttribute(V.map((_,i)=>i%3===1?1:0),3));g.add(new THREE.Mesh(b,new THREE.MeshLambertMaterial({color:0xc9b57c,side:THREE.DoubleSide})))}
 B.flush(g);return g}
