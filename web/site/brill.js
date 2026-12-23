// SAR Brill Model 75 railcar No. 42, early 1950s: green and cream with yellow/black warning stripes and roof radiators,
// as photographed at Hallett Cove (Billett collection). Main sizes from Islington drawing D-3 (Brill body converted to camp car):
// 16.765 m over bumpers, 2.895 wide, 3.725 high. Front details from preserved No. 41. Window spacing is scaled from photos of No. 31.
// Local axes: z forward (0 = centre), y up from rail head, +x = left side. Metres.
import * as THREE from 'three';
import {tools,labelMesh,grime} from './rx.js';
const E=8.38,HW=1.4475,YB=1.07,YS=1.93,YW=2.79,YE=3.23,YR=3.725;
// half plan outline from front centre round to the side
const OUT=[[0,E],[.50,E-.02],[1.12,E-.26],[HW,E-.62]];
export function buildBrill(num='42'){
 const FL=[0];for(let i=1;i<OUT.length;i++)FL.push(FL[i-1]+Math.hypot(OUT[i][0]-OUT[i-1][0],OUT[i][1]-OUT[i-1][1]));
 const doorF=6.52,U=FL[3]+(OUT[3][1]-doorF),H0=.92,H1=YE;   // stripes run from the centre back to the front door
 const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;const g2=cv.getContext('2d');g2.fillStyle='#d9a531';g2.fillRect(0,0,2048,1024);const pu=1024/U,py=1024/(H1-H0);
 g2.fillStyle='#151310';for(const s of [1,-1])for(let k=-6;k<16;k++){const w=.205,p=.41,a=k*p,t=(H1-H0)*.62;g2.beginPath();const X=u=>1024+s*Math.max(0,u)*pu;const pts=[[a,0],[a+w,0],[a+w+t,1024],[a+t,1024]];g2.save();g2.beginPath();g2.rect(s>0?1024:0,0,1024,1024);g2.clip();g2.beginPath();pts.forEach(([u,y],i)=>i?g2.lineTo(1024+s*u*pu,y):g2.moveTo(1024+s*u*pu,y));g2.fill();g2.restore()}
 {const y=(H1-1.62)*py,x=1024+.86*pu;g2.fillStyle='#151310';g2.fillRect(x-.30*pu,y-.17*py,.6*pu,.34*py);g2.fillStyle='#ece6d6';g2.font=`bold ${.29*py|0}px Arial,sans-serif`;g2.textAlign='center';g2.textBaseline='middle';g2.save();g2.translate(x,y+4);g2.scale(pu/py*1.05,1);g2.fillText(num,0,0);g2.restore()}
 {const r=(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647})();for(let i=0;i<500;i++){g2.fillStyle=`rgba(${r()<.5?'70,52,34':'20,18,16'},${r()*.06})`;g2.beginPath();g2.ellipse(r()*2048,r()*1024,8+r()*60,20+r()*120,0,0,7);g2.fill()}const q=g2.createLinearGradient(0,620,0,1024);q.addColorStop(0,'rgba(92,70,48,0)');q.addColorStop(1,'rgba(92,70,48,.42)');g2.fillStyle=q;g2.fillRect(0,0,2048,1024)}
 const st=new THREE.CanvasTexture(cv);st.colorSpace=THREE.SRGBColorSpace;st.anisotropy=8;
 const V=(o)=>new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,...o});
 const M={paint:V({roughnessMap:grime(150,235,5),metalness:.1}),green:V({roughnessMap:grime(70,150,7),envMapIntensity:1.15,side:THREE.DoubleSide}),cream:V({roughnessMap:grime(80,160,8),side:THREE.DoubleSide}),roof:V({roughnessMap:grime(120,190,9),metalness:.35,side:THREE.DoubleSide}),
  stripe:new THREE.MeshStandardMaterial({map:st,roughness:.45}),silver:new THREE.MeshStandardMaterial({color:0xb4b3ae,roughness:.5,metalness:.55}),
  steel:new THREE.MeshStandardMaterial({color:0x4d4842,roughness:.5,metalness:.8}),tyre:new THREE.MeshStandardMaterial({color:0x5e574e,roughness:.5,metalness:.8,side:THREE.DoubleSide}),brass:new THREE.MeshStandardMaterial({color:0x9c7a3c,roughness:.4,metalness:.9}),
  inner:new THREE.MeshStandardMaterial({color:0xb9ad90,roughness:.9,side:THREE.DoubleSide}),wood:new THREE.MeshStandardMaterial({color:0x6e4526,roughness:.55}),seat:new THREE.MeshStandardMaterial({color:0x35462f,roughness:.75}),dark:new THREE.MeshStandardMaterial({color:0x100e0c,roughness:.9}),
  lens:new THREE.MeshStandardMaterial({color:0xdfe6e6,roughness:.08,metalness:.1,envMapIntensity:1.6}),glass:new THREE.MeshStandardMaterial({color:0x9fb0b0,roughness:.05,metalness:.1,transparent:true,opacity:.28,depthWrite:false,envMapIntensity:1.9,side:THREE.DoubleSide})};
 const {kit,box,cyl,lathe,shape,pipe,rivets,along,wheelset}=tools(M,{paint:[.030,.028,.027],green:[.010,.060,.036],cream:[.62,.52,.29],roof:[.40,.40,.385]},[.17,.125,.085]);
 const g=new THREE.Group(),G=new THREE.Group();G.position.y=.503;g.add(G);const K=kit();
 // flat wall panel between two plan points, uv = (distance from front centre, height) for the stripe sheet
 const quad=(m,a,b,y0,y1,ua=0,ub=0,s=1)=>{const h=new THREE.BufferGeometry(),A=[s*a[0],a[1]],B=[s*b[0],b[1]],uv=u=>.5+s*u/(2*U),v=y=>(y-H0)/(H1-H0);h.setAttribute('position',new THREE.Float32BufferAttribute([A[0],y0,A[1],B[0],y0,B[1],B[0],y1,B[1],A[0],y1,A[1]],3));h.setAttribute('uv',new THREE.Float32BufferAttribute(m==='stripe'?[uv(ua),v(y0),uv(ub),v(y0),uv(ub),v(y1),uv(ua),v(y1)]:[a[1],y0,b[1],y0,b[1],y1,a[1],y1],2));h.setIndex(s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);h.computeVertexNormals();K.put(m,h);if(m==='stripe'){const q=new THREE.BufferGeometry(),n=[-(B[1]-A[1]),(B[0]-A[0])],l=Math.hypot(...n)||1,ox=-s*.03*Math.abs(n[0])/l,oz=-.03*Math.abs(n[1])/l;q.setAttribute('position',new THREE.Float32BufferAttribute([A[0]+ox,y0,A[1]+oz,B[0]+ox,y0,B[1]+oz,B[0]+ox,y1,B[1]+oz,A[0]+ox,y1,A[1]+oz],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex([0,1,2,0,2,3]);q.computeVertexNormals();K.put('inner',q)}};
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const winFrame=(a,b,s,y0,y1,m='cream',bar=null)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),c=lerp(a,b,.5),ry=Math.atan2(s*(b[0]-a[0]),b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,o=-.012,P=[s*(c[0]-nx*-o*-1),c[1]-nz*o];
   for(const t of [0,1]){const q=lerp(a,b,t?1-.03/L:.03/L);K.put(m,box(.05,y1-y0,.06),s*q[0],(y0+y1)/2,q[1],0,ry)}K.put(m,box(.05,.06,L),s*c[0],y1-.03,c[1],0,ry);K.put(m,box(.075,.05,L+.03),s*c[0],y0+.01,c[1],0,ry);if(bar)K.put(m,box(.04,.03,L-.05),s*c[0],y0+(y1-y0)*bar,c[1],0,ry);K.put('glass',box(.006,y1-y0-.05,L-.06),s*c[0],(y0+y1)/2,c[1],0,ry)};
 const frontWall=(s)=>{for(let i=0;i<3;i++){const a=OUT[i],b=OUT[i+1],ua=FL[i],ub=FL[i+1],L=ub-ua;let w=null;if(i===0)w=[0,(L-.07)/L];if(i===1)w=[.07/L,1-.04/L];if(i===2)w=null;
    quad('stripe',a,b,H0+.13,YS,ua,ub,s);quad('stripe',a,b,YW,YE,ua,ub,s);if(!w){quad('stripe',a,b,YS,YW,ua,ub,s);continue}
    const p=lerp(a,b,w[0]),q=lerp(a,b,w[1]);if(w[0]>0)quad('cream',a,p,YS,YW,0,0,s);if(w[1]<1)quad('cream',q,b,YS,YW,0,0,s);if(i===1)winFrame(p,q,s,YS-.005,YW+.012,'cream',.62);else if(s>0)winFrame([-q[0],q[1]],q,1,YS-.005,YW+.012,'cream')}};
 for(const s of [1,-1]){frontWall(s);
  // side: cab window, luggage door, blank panel, eleven saloon windows, rear door
  const z0=OUT[3][1],S=z=>[HW,z],ud=z=>FL[3]+z0-z,cw=[7.55,6.78];
  quad('stripe',S(z0),S(doorF),H0,YS,ud(z0),ud(doorF),s);quad('stripe',S(z0),S(doorF),YW,YE,ud(z0),ud(doorF),s);quad('stripe',S(z0),S(cw[0]),YS,YW,ud(z0),ud(cw[0]),s);quad('stripe',S(cw[1]),S(doorF),YS,YW,ud(cw[1]),ud(doorF),s);winFrame(S(cw[0]),S(cw[1]),s,YS-.005,YW+.012,'cream');K.put('cream',box(.04,YW-YS,.045),s*HW,(YS+YW)/2,(cw[0]+cw[1])/2);
  const d1=doorF-1.12,rE=-E+.62,rd=[-6.72,-7.46];
  // door
  K.put('green',box(.035,YS-YB+.02,1.12),s*(HW-.05),(YS+YB)/2,doorF-.56);K.put('green',box(.035,.1,1.12),s*(HW-.05),YW-.05,doorF-.56);for(const t of [.03,.55,1.09])K.put('green',box(.045,YW-YB,.07),s*(HW-.05),(YW+YB)/2,doorF-t);for(let i=1;i<8;i++)K.put('steel',cyl(.008,YW-YS-.1,6),s*(HW-.04),(YS+YW)/2-.03,doorF-i*.14);K.put('glass',box(.006,YW-YS-.1,1.05),s*(HW-.06),(YS+YW)/2-.04,doorF-.56);for(const q of [.29,.82])K.put('green',box(.02,.5,.36),s*(HW-.03),1.5,doorF-q);
  quad('green',S(doorF),S(d1),YW,YE,0,0,s);for(const z of [doorF,d1])K.put('green',box(.09,YW-YB,.03),s*(HW-.03),(YW+YB)/2,z);
  const win=[...Array(11)].map((_,i)=>3.42-i*.90),ww=.62;
  quad('green',S(d1),S(rd[0]),YB,YS,0,0,s);quad('green',S(d1),S(rE),YW,YE,0,0,s);quad('green',S(rd[1]),S(rE),YB,YS,0,0,s);quad('cream',S(rd[1]),S(rE),YS,YW,0,0,s);
  const e=[d1,...win.flatMap(z=>[z+ww/2,z-ww/2]),rd[0]];for(let i=0;i<e.length;i+=2)quad('cream',S(e[i]),S(e[i+1]),YS,YW,0,0,s);win.forEach(z=>winFrame(S(z+ww/2),S(z-ww/2),s,YS-.005,YW+.012,'cream',.55));
  // lower skirt under the front end, tapering up behind the door
  {const h=new THREE.BufferGeometry(),x=s*HW;h.setAttribute('position',new THREE.Float32BufferAttribute([x,H0,doorF,x,H0,d1-.1,x,YB,d1-.45,x,YB+.02,doorF],3));h.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));h.setIndex(s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);h.computeVertexNormals();K.put('green',h)}
  // rear door, steps
  K.put('green',box(.03,YS-YB,.74),s*(HW-.12),(YB+YS)/2,(rd[0]+rd[1])/2);K.put('glass',box(.006,YW-YS-.06,.62),s*(HW-.12),(YS+YW)/2,(rd[0]+rd[1])/2);for(const z of rd)K.put('cream',box(.14,YW-YB,.05),s*(HW-.06),(YW+YB)/2,z);
  for(const y of [.42,.74])K.put('silver',box(.3,.03,.7),s*1.3,y,(rd[0]+rd[1])/2);for(const z of rd)K.put('silver',box(.32,.72,.02),s*1.3,.74,z);
  // mouldings, rivet rows, grab rails, mirror
  K.put('cream',box(.03,.035,doorF-rE-.02),s*(HW+.008),YS,(doorF+rE)/2-.56);K.put('green',box(.03,.035,2*E-1.24),s*(HW+.008),YW+.01,0);K.put('green',box(.05,.04,2*E-1.24),s*(HW+.014),YE,0);
  for(const y of [1.12,1.86,2.84,3.18])rivets(K,[s*(HW+.002),y,d1-.1],[s*(HW+.002),y,rE],70,s,0,0);
  for(const z of [doorF+.14,d1-.13,7.58,rd[0]+.1,rd[1]-.1])pipe(K,'paint',[[s*HW,2.28,z],[s*(HW+.07),2.25,z],[s*(HW+.07),1.38,z],[s*HW,1.35,z]],.014,12);
  // rear end facets
  const R=OUT.map(([x,z])=>[x,-z]);for(let i=0;i<3;i++){const a=R[i],b=R[i+1];quad('green',a,b,YB,YS,0,0,-s);quad('green',a,b,YW,YE,0,0,-s);if(i===2){quad('cream',a,b,YS,YW,0,0,-s);continue}const L=FL[i+1]-FL[i],p=lerp(a,b,i?.08/L:.0),q=lerp(a,b,1-.07/L);if(i)quad('cream',a,p,YS,YW,0,0,-s);quad('cream',q,b,YS,YW,0,0,-s);if(i)winFrame(p,q,-s,YS-.005,YW+.012,'cream');else if(s>0)winFrame([-q[0],q[1]],q,1,YS-.005,YW+.012,'cream')}
  // underfloor and front steps
  K.put('paint',box(.06,.2,2*E-1.6),s*1.2,1.0,-.3);for(const [z,q] of [[OUT[3][1]-.12,.42],[doorF-.56,.7]]){for(const y of [.36,.62])K.put('paint',box(.26,.025,q),s*1.3,y,z);for(const u of [q/2,-q/2])K.put('paint',box(.24,.62,.018),s*1.3,.66,z+u)}}
 K.put('paint',box(.55,.55,1.15),1.0,.62,1.9);for(const z of [.55,-.85])for(const x of [.95,1.22])K.put('paint',cyl(.13,1.2,18),x,.76,z,along);K.put('paint',box(.6,.5,1.8),-1.0,.68,.9);K.put('paint',box(2.5,.1,2*E-1.4),0,1.08,0);K.put('paint',cyl(.05,5,10),0,.62,0,along);
 // engine housing, front platform casting, cowcatcher
 {const w=.47,p=[[-w,1.2],[w,1.2],[w,1.94]];for(let i=0;i<=10;i++){const a=Math.PI*i/10;p.push([Math.cos(a)*(w-.13)+Math.sign(Math.cos(a)||1)*.13*(Math.abs(Math.cos(a))),1.97+Math.sin(a)*.17])}p.push([-w,1.94]);K.put('paint',shape(p,.46),0,0,E+.2);K.put('green',shape(p.map(([x,y])=>[x*1.03,y+.012]),.2),0,0,E+.05);
  for(const s of [1,-1])for(let i=0;i<13;i++)K.put('paint',box(.34,.028,.03),s*.21,1.30+i*.052,E+.44,.6);for(const x of [-.44,0,.44])K.put('steel',box(.03,.78,.03),x,1.64,E+.445);K.put('steel',cyl(.05,.05,16),0,2.17,E+.3)}
 {const pf=(y0,y1,off,m)=>{const o=OUT.map(([x,z])=>[x*(1+off*.5),z+off]);for(const s of [1,-1])for(let i=0;i<3;i++){const a=o[i],b=o[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),c=lerp(a,b,.5);K.put(m,box(.05,y1-y0,L+.03),s*c[0],(y0+y1)/2,c[1],0,Math.atan2(s*(b[0]-a[0]),b[1]-a[1]))}};pf(.98,1.17,.05,'silver');
  K.put('silver',box(1.25,.04,.62),0,1.18,E+.25);K.put('silver',box(1.25,.04,.62),0,.98,E+.25);for(const x of [-.62,-.41,-.2,0,.2,.41,.62])K.put('silver',box(.035,.2,.6),x,1.08,E+.25);K.put('dark',box(1.2,.16,.1),0,1.08,E+.02)}
 K.put('steel',box(.2,.22,.4),0,.86,E+.5);K.put('steel',box(.3,.28,.2),.02,.86,E+.7);pipe(K,'dark',[[.35,.95,E+.55],[.4,.7,E+.7],[.2,.48,E+.7],[-.1,.6,E+.62]],.03,20);
 {const r=(t,y,o)=>[Math.sin(t)*1.28,y,E-.75+Math.cos(t)*(1.12+o)];const N=14;for(let i=0;i<=N;i++){const t=-1.15+2.3*i/N;pipe(K,'paint',[r(t,.86,0),r(t,.22,.12)],.017,2)}for(const [y,o,q] of [[.86,0,.03],[.2,.13,.035]])pipe(K,'paint',[...Array(13)].map((_,i)=>r(-1.15+2.3*i/12,y,o)),q,26);for(const s of [1,-1])K.put('paint',box(.05,.72,.16),s*1.17,.55,E-.28)}
 // lamps, headlight, horn
 for(const s of [1,-1]){K.put('paint',box(.13,.2,.13),s*.68,1.62,E+.02);K.put('paint',cyl(.05,.08,12),s*.68,1.75,E+.02);K.put('lens',cyl(.045,.03,16),s*.68,1.62,E+.1,along);K.put('paint',box(.03,.05,.16),s*.68,1.5,E-.04)}
 K.put('paint',cyl(.19,.3,28,.16),0,YR+.12,E-.72,along);K.put('paint',lathe([[.17,0],[.205,0],[.205,.05],[.17,.05]],28),0,YR+.12,E-.59,along);K.put('lens',cyl(.17,.02,28),0,YR+.12,E-.57,along);K.put('paint',box(.05,.25,.05),0,YR-.1,E-.72);K.put('paint',box(.3,.03,.03),0,YR-.08,E-.6);
 pipe(K,'brass',[[.42,3.38,E-.18],[.42,3.3,E+.02],[.42,3.08,E+.03],[.42,2.92,E+.06]],.02,14);K.put('brass',lathe([[.02,0],[.03,.06],[.07,.12],[.075,.12]],18),.42,2.9,E+.06,1.9);
 K.put('paint',box(.09,.26,.05),HW+.1,2.45,7.62);
 // roof: domed ends, following the plan outline
 {const hwz=z=>{const a=Math.abs(z);if(a<=OUT[3][1])return HW;for(let i=3;i>0;i--)if(a<=OUT[i-1][1]&&a>=OUT[i][1])return OUT[i][0]+(OUT[i-1][0]-OUT[i][0])*(a-OUT[i][1])/(OUT[i-1][1]-OUT[i][1]);return OUT[1][0]*Math.max(0,(E-a)/.02)};
  const zs=[];for(let i=0;i<=24;i++)zs.push(-7+14*i/24);for(let i=1;i<=22;i++){const t=7+(E+.04-7)*Math.sin(i/22*Math.PI/2);zs.push(t,-t)}zs.sort((a,b)=>a-b);const N=20,pos=[],uv=[],idx=[];
  zs.forEach(z=>{const a=Math.min(Math.abs(z),E-.005),w=hwz(a)+.035,q=THREE.MathUtils.clamp((a-6.7)/(E-6.7+.02),0,1),h=(YR-YE)*Math.sqrt(1-Math.pow(q,2.6));for(let j=0;j<=N;j++){const t=-1+2*j/N,x=Math.sin(t*Math.PI/2)*w,rel=x/(HW+.035);pos.push(x,YE-.01+h*Math.pow(Math.max(0,1-Math.pow(Math.abs(rel),2.5)),.62)*Math.min(1,.02+Math.pow(1-Math.pow(Math.abs(x/w),6),.5)),z);uv.push(x,z)}});
  for(let i=0;i<zs.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1)}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));h.setIndex(idx);h.computeVertexNormals();K.put('roof',h);
  for(const z of [2.4,.2,-2,-4.2])for(const s of [1,-1]){const v=new THREE.SphereGeometry(.17,14,7,0,6.3,0,1.57);v.scale(1.5,.7,1);K.put('roof',v,s*.72,YR-.11,z,0,0,-s*.22)}
  // roof radiators over the cab
  const rad=(x,y,z,w,l,rx,rz)=>{K.put('paint',box(w,.05,l),x,y,z,rx,0,rz);const n=Math.round(l/.07);for(let i=0;i<=n;i++){const c=new THREE.BoxGeometry(w,.06,.018);c.translate(0,.045,-l/2+i*l/n);K.put('steel',c,x,y,z,rx,0,rz)}for(const q of [w/2,-w/2]){const c=new THREE.BoxGeometry(.04,.13,l+.04);c.translate(q,.02,0);K.put('silver',c,x,y,z,rx,0,rz)}};
  for(const s of [1,-1])rad(s*.78,YR+.03,5.9,.62,1.9,0,-s*.2);rad(0,YR+.12,6.95,1.5,.36,-.75,0);for(const s of [1,-1])for(const z of [5.1,6.7])K.put('silver',box(.04,.2,.04),s*1.05,YR-.05,z)}
 // interior
 K.put('dark',box(2*HW-.06,.03,2*E-1),0,1.23,0);K.put('inner',box(2*HW-.1,.02,2*E-1.5),0,3.2,0);for(const z of [4.05,-6.55])for(const s of [1,-1])K.put('wood',box(1.0,1.95,.03),s*.92,2.2,z);
 for(let i=0;i<11;i++){const z=3.42-i*.9;for(const s of [1,-1]){K.put('seat',box(.98,.13,.44),s*.9,1.66,z+.1);K.put('seat',box(.98,.62,.1),s*.9,1.98,z-.17);K.put('steel',cyl(.014,.98,8),s*.9,2.31,z-.17,0,0,along)}}
 for(const s of [1,-1])K.put('wood',box(.01,.68,11.5),s*(HW-.03),1.58,-1.4);K.put('dark',box(1.0,.75,.5),0,1.6,E-.5);K.put('steel',cyl(.02,.7,8),.65,1.75,E-.75);
 // number, SAR
 K.done(G);G.children.forEach(o=>{if(o.material===M.glass){o.castShadow=false;o.renderOrder=2}});
 for(const s of [1,-1]){let p=labelMesh('S  A  R',1.5,.24,null,'#c9a24a');p.position.set(s*(HW+.012),3.0,-1.1);p.rotation.y=s*Math.PI/2;G.add(p);p=labelMesh(num,.42,.24,null,'#c9a24a');p.position.set(s*(HW+.012),1.52,-1.1);p.rotation.y=s*Math.PI/2;G.add(p)}
 {const p=labelMesh(num,.36,.24,null,'#ece6d6');const a=OUT[1],b=OUT[2];p.position.set(-(a[0]+b[0])/2,1.55,-(a[1]+b[1])/2-.015);p.rotation.y=Math.PI+.40;G.add(p)}
 // bogies: exposed wheels in front (driving), outside frames at rear
 const wheels=[],K2=kit();for(const [c,wb,o] of [[4.935,.98,0],[-4.815,1.0665,1]]){for(const q of [wb,-wb]){const w=wheelset(.42,8,0,false);w.position.set(0,.42,c+q);w.userData.r=.42;G.add(w);wheels.push(w)}
  for(const s of [1,-1]){const x=s*(o?1.03:.68);K2.put('paint',box(.06,.2,2*wb+.5),x,.52,c);K2.put('paint',box(.1,.12,.7),x+s*.04,.75,c);for(let i=0;i<5;i++)K2.put('paint',box(.09,.014,.9-i*.13),x+s*.05,.68-i*.016,c);if(o)for(const q of [wb,-wb]){K2.put('paint',box(.2,.24,.24),s*1.07,.42,c+q);K2.put('paint',box(.03,.15,.16),s*1.18,.42,c+q)}else for(const q of [wb,-wb])K2.put('steel',cyl(.09,.2,14),s*1.0,.42,c+q,0,0,along)}K2.put('paint',box(2.0,.16,.3),0,.72,c)}K2.done(G);
 return {g,wheels,len:17.6,bog:4.875,gap:.1}}
