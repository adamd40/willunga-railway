// SAR Rx class 4-6-0 with six-wheel tender, as running in the early 1950s.
// Proportions measured from the 1900 Islington side view (HTSA GN06844), scaled to 4'6" drivers and 49'11" overall length;
// 1950s fittings from L.E. Bates' 1952 Tailem Bend photos and Rx 214 (1926) and preserved Rx 207.
// Local axes: z forward (0 = leading driver), y up from rail head, +x = left side. Metres.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const DRV=.686,CR=.305,Z=[0,-1.42,-3.53],ROD=2.41,CYLY=.80;
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function noiseTex(lo,hi,seed){const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=rnd(seed);g.fillStyle=`rgb(0,${(lo+hi)/2|0},0)`;g.fillRect(0,0,S,S);
 for(let i=0;i<900;i++){const x=r()*S,y=r()*S,q=3+r()*r()*46,v=lo+r()*(hi-lo)|0;for(const a of [0,-S,S])for(const b of [0,-S,S]){if(x+a<-60||x+a>S+60||y+b<-60||y+b>S+60)continue;const k=g.createRadialGradient(x+a,y+b,0,x+a,y+b,q);k.addColorStop(0,`rgba(0,${v},0,.5)`);k.addColorStop(1,`rgba(0,${v},0,0)`);g.fillStyle=k;g.fillRect(x+a-q,y+b-q,2*q,2*q)}}
 for(let i=0;i<120;i++){const x=r()*S,y=r()*S,l=20+r()*90;g.strokeStyle=`rgba(0,${hi},0,.18)`;g.lineWidth=1+r()*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*4,y+l);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
export function tools(M,base,dust){
 const kit=()=>{const bins={};const R=rnd(8);
  const put=(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
   g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));(bins[m]??=[]).push(g)};
  return {put,done(gr,shadow=true){for(const m in bins){const g=mergeGeometries(bins[m]);if(base[m]){const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),b=base[m];for(let i=0;i<p.count;i++){const y=p.getY(i),up=Math.max(0,n.getY(i)),k=Math.min(1,Math.pow(THREE.MathUtils.clamp(1-(y-.1)/1.5,0,1),1.7)*.75+up*up*.16*(y<3?1:.4)),j=.88+R()*.24;for(let q=0;q<3;q++)c[3*i+q]=(b[q]*(1-k)+dust[q]*k)*j}
     // even out noise per triangle corner so flats stay smooth
     for(let i=0;i<p.count;i+=3)for(let q=0;q<3;q++){const a=(c[3*i+q]+c[3*i+3+q]+c[3*i+6+q])/3;for(let e=0;e<3;e++)c[3*(i+e)+q]=c[3*(i+e)+q]*.25+a*.75}
     g.setAttribute('color',new THREE.BufferAttribute(c,3))}
    const o=new THREE.Mesh(g,M[m]);o.castShadow=shadow;o.receiveShadow=true;gr.add(o)}return gr}}};
 const box=(w,h,l)=>new THREE.BoxGeometry(w,h,l),cyl=(r,l,s=32,r2=r,open=false)=>new THREE.CylinderGeometry(r2,r,l,s,1,open);
 const lathe=(pts,s=40)=>new THREE.LatheGeometry((pts[0][0]===0?[...pts].reverse():pts).map(([r,y])=>new THREE.Vector2(r,y)),s);
 const shape=(pts,t,holes=[])=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));holes.forEach(h=>s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p)))));const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});g.translate(0,0,-t/2);return g};
 const pipe=(k,m,pts,r=.018,seg=0)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.15);k.put(m,new THREE.TubeGeometry(c,seg||pts.length*7,r,7))};
 const rivets=(k,a,b,n,nx,ny,nz)=>{for(let i=0;i<n;i++){const t=n<2?0:i/(n-1),g=new THREE.SphereGeometry(.0125,6,3,0,6.3,0,1.57);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(nx,ny,nz)),e=new THREE.Euler().setFromQuaternion(q);k.put('paint',g,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,e.x,e.y,e.z)}};
 const along=Math.PI/2; // cylinder axis -> z

 // ---- wheels
 function wheelset(r,n,cx,crank,phaseR=-Math.PI/2){const k=kit(),g=new THREE.Group();
  for(const s of [1,-1]){const x=s*.838,ph=s>0?0:phaseR,rot=ph;
   k.put('tyre',lathe([[r-.055,-.066],[r-.004,-.066],[r+.0,-.06],[r+.004,.03],[r+.03,.045],[r+.03,.066],[r-.055,.068]],56),x,0,0,0,0,s*Math.PI/2);
   k.put('paint',lathe([[r-.125,-.045],[r-.05,-.055],[r-.05,.055],[r-.125,.045],[r-.125,-.045]],56),x,0,0,0,0,s*Math.PI/2);
   k.put('paint',cyl(crank?.17:.1,.17,24),x,0,0,0,0,along);
   for(let i=0;i<n;i++){const a=i/n*6.2832+rot,L=r-.21,q=new THREE.CylinderGeometry(.026,.036,L,6);q.scale(.85,1,1.15);q.translate(0,.11+L/2,0);k.put('paint',q,x,0,0,a)}
   if(crank){ // crank boss toward local +z, balance weight opposite
    k.put('paint',box(.13,.2,.34),x+s*.02,-Math.sin(rot)*.15,Math.cos(rot)*.15,rot);k.put('steel',cyl(.055,.36,16),x+s*.19,-Math.sin(rot)*CR,Math.cos(rot)*CR,0,0,along);
    const w=[];for(let i=0;i<=16;i++){const a=-.95+1.9*i/16;w.push([Math.cos(a)*(r-.1),Math.sin(a)*(r-.1)])}const q=shape(w,.09);q.rotateY(Math.PI/2);k.put('paint',q,x,0,0,rot)}
   k.put('paint',cyl(.075,.05,16),x+s*.1,0,0,0,0,along)}
  k.put('paint',cyl(.075,1.7,14),0,0,0,0,0,along);return k.done(g)}

 return {kit,box,cyl,lathe,shape,pipe,rivets,along,wheelset}}
export const labelMesh=(txt,w,h,bg,fg,bd)=>{const c=document.createElement('canvas');c.width=512;c.height=512*h/w|0;const g=c.getContext('2d');if(bg){g.fillStyle=bd;g.fillRect(0,0,c.width,c.height);g.fillStyle=bg;g.fillRect(9,9,c.width-18,c.height-18)}g.fillStyle=fg;g.font=`bold ${c.height*.74|0}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,c.height*.54,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6,transparent:!bg}))};
export const grime=noiseTex;
export function buildRx(number='228'){
 const M={paint:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,roughnessMap:noiseTex(80,190,1),metalness:.15,envMapIntensity:1.25}),
  soot:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,roughnessMap:noiseTex(165,240,2),metalness:.1}),
  steel:new THREE.MeshStandardMaterial({color:0x9c968c,roughness:.34,metalness:.92}),
  tyre:new THREE.MeshStandardMaterial({color:0x5e574e,roughness:.5,metalness:.8,side:THREE.DoubleSide}),
  brass:new THREE.MeshStandardMaterial({color:0xb58b3e,roughness:.35,metalness:.95}),
  copper:new THREE.MeshStandardMaterial({color:0x4a3a30,roughness:.6,metalness:.6}),
  coal:new THREE.MeshStandardMaterial({color:0x1c1c1e,roughness:.7,metalness:.05,flatShading:true}),
  glass:new THREE.MeshStandardMaterial({color:0xdfe6e6,roughness:.08,metalness:.1,envMapIntensity:1.6}),
  dark:new THREE.MeshStandardMaterial({color:0x060606,roughness:.95})};
 const base={paint:[.034,.034,.036],soot:[.060,.055,.050]},dust=[.17,.125,.085];
 const {kit,box,cyl,lathe,shape,pipe,rivets,along,wheelset}=tools(M,base,dust);
 const loco=new THREE.Group(),L=new THREE.Group();L.position.y=.503;loco.add(L);
 const K=kit(),BY=2.19,BR=.755;
 // boiler, smokebox, firebox
 K.put('paint',cyl(BR,3.86,64,BR,true),0,BY,0,along);
 K.put('soot',cyl(.785,1.45,64,.785,true),0,BY,2.61,along);K.put('soot',cyl(.785,.02,64,.755),0,BY,1.885,along);
 K.put('soot',lathe([[0,.05],[.5,.045],[.62,.03],[.64,0],[.785,0],[.8,-.012],[.8,-.05]],64),0,BY,3.335,along);
 rivets(K,[0,0,0],[0,0,0],0,0,0,1);for(let i=0;i<36;i++){const a=i/36*6.283;K.put('soot',new THREE.SphereGeometry(.013,6,3,0,6.3,0,1.57),Math.cos(a)*.725,BY+Math.sin(a)*.725,3.336,along)}
 for(const y of [.27,-.27]){K.put('soot',box(1.02,.055,.022),-.07,BY+y,3.375);K.put('soot',cyl(.03,.12,10),-.62,BY+y,3.375)}
 K.put('soot',cyl(.075,.05,20),0,BY,3.4,along);K.put('steel',cyl(.022,.12,10),0,BY,3.46,along);K.put('steel',box(.03,.3,.02),0,BY-.12,3.5);K.put('steel',box(.03,.22,.02),.03,BY-.1,3.47,0,0,.35);
 for(const z of [1.86,.95,.05,-.9,-1.82])K.put('paint',cyl(BR+.007,.05,64,BR+.007,true),0,BY,z,along);
 {const s=[];const w=.80,t=BY+.79;for(let i=0;i<=24;i++){const a=Math.PI*i/24;s.push([Math.cos(a)*w,BY+.02+Math.pow(Math.sin(a),.86)*(t-BY-.02)])}s.push([-w,1.62],[-.74,1.25],[.74,1.25],[w,1.62]);const g=shape(s,2.5);K.put('paint',g,0,0,-3.13)}
 for(const s of [1,-1])for(const z of [-2.1,-2.45,-2.8])K.put('brass',cyl(.026,.04,8),s*.715,BY+.45,z,0,0,s*1.05);
 // saddle and chimney (1950s stovepipe)
 K.put('soot',box(1.1,.42,1.05),0,1.33,2.5);K.put('soot',lathe([[.42,-.06],[.36,.0],[.30,.05],[.262,.13],[.25,.3],[.25,1.09],[.262,1.09],[.262,1.13],[.225,1.13],[.215,1.1],[.215,.6]],40),0,BY+.765,2.26);
 K.put('dark',cyl(.215,.01,24),0,BY+1.5,2.26);
 // dome
 K.put('paint',lathe([[.50,-.12],[.47,-.02],[.42,.05],[.365,.13],[.352,.22],[.35,.56],[.335,.67],[.29,.77],[.21,.84],[.11,.876],[.03,.884],[.028,.905],[0,.91]],48),0,BY+.735,0);
 // headlight with number boxes, on its bracket
 K.put('soot',box(.42,.05,.5),0,BY+.82,2.98);for(const s of [1,-1])K.put('soot',box(.04,.16,.3),s*.15,BY+.75,2.98);
 K.put('soot',cyl(.275,.4,40,.25),0,BY+1.12,2.98,-along);K.put('soot',lathe([[.27,0],[.295,0],[.295,.05],[.27,.05]],40),0,BY+1.12,3.15,along);K.put('soot',cyl(.03,.12,10),0,BY+1.42,2.95);
 K.put('glass',lathe([[0,.03],[.12,.025],[.22,.01],[.27,0]],36),0,BY+1.12,3.17,along);
 for(const s of [1,-1])K.put('soot',box(.12,.2,.36),s*.31,BY+1.1,2.93);
 // safety valves, whistle, turbo generator
 for(const z of [-2.18,-2.42]){K.put('paint',cyl(.085,.12,18),0,BY+.84,z);K.put('brass',lathe([[.05,0],[.05,.2],[.085,.22],[.085,.27],[.06,.3],[0,.3]],18),0,BY+.88,z)}
 K.put('brass',lathe([[.02,0],[.02,.14],[.05,.15],[.05,.33],[.02,.37],[0,.37]],16),.24,BY+.78,-2.55);
 K.put('soot',cyl(.14,.34,24),.42,BY+.86,-2.35,along);K.put('soot',cyl(.17,.06,24),.42,BY+.86,-2.3,along);K.put('soot',box(.2,.1,.3),.4,BY+.7,-2.35);pipe(K,'soot',[[.42,BY+.98,-2.2],[.42,BY+1.12,-2.2],[.42,BY+1.2,-2.12]],.03);
 pipe(K,'soot',[[-.3,BY+.8,-2.05],[-.42,BY+.9,-1.95],[-.62,BY+.62,-1.75],[-.76,BY+.2,-1.72],[-.77,BY-.25,-1.72]],.045,40);pipe(K,'soot',[[.3,BY+.8,-2.05],[.42,BY+.9,-1.95],[.62,BY+.62,-1.75],[.76,BY+.2,-1.72],[.77,BY-.25,-1.72]],.045,40);
 // handrails and long pipes
 for(const s of [1,-1]){pipe(K,'steel',[[s*.80,BY+.3,-2.85],[s*.80,BY+.3,2.7],[s*.79,BY+.33,3.25],[s*.71,BY+.42,3.4],[s*.6,BY+.565,3.42],[s*.45,BY+.69,3.42],[s*.24,BY+.79,3.42],[0,BY+.825,3.42]],.017,70);
  for(const z of [-2.4,-1.4,-.4,.6,1.6,2.6])K.put('steel',cyl(.02,.09,8),s*.76,BY+.285,z,0,0,-s*1.2);
  pipe(K,'soot',[[s*.775,BY+.14,-2.85],[s*.775,BY+.14,1.8],[s*.83,BY+.02,2.0],[s*.83,1.3,2.05]],.02,60)}
 pipe(K,'copper',[[.79,BY+.02,-2.85],[.79,BY+.02,.8],[.9,BY-.02,1.3],[1.02,BY+.05,1.55]],.012,50);
 // footplate, valance, splashers with sandboxes
 const FY=1.16;K.put('paint',box(2.75,.03,8.75),0,FY,-.38);for(const s of [1,-1]){K.put('paint',box(.03,.16,8.75),s*1.36,FY-.085,-.38);rivets(K,[s*1.376,FY-.05,3.9],[s*1.376,FY-.05,-4.6],58,s,0,0);
  const a=[];for(let i=0;i<=10;i++){const q=Math.PI/2*i/10;a.push([.62-.42*(1-Math.sin(q)),FY+.37*Math.sin(q)*0+.36*(1-Math.cos(q))])}
  const sp=[[.62,FY]];for(let i=1;i<=12;i++){const q=i/12*Math.PI/2;sp.push([.12+.5*Math.cos(q),FY+.33*Math.sin(q)])}for(let i=0;i<=12;i++){const q=Math.PI/2+i/12*Math.PI/2;sp.push([-1.54+.5*Math.cos(q),FY+.33*Math.sin(q)])}
  const g=shape(sp,.30);g.rotateY(-Math.PI/2);K.put('paint',g,s*.93,0,0);K.put('paint',box(.3,.26,.72),s*.93,FY+.45,-.62);K.put('paint',box(.34,.025,.76),s*.93,FY+.59,-.62);K.put('paint',cyl(.05,.03,12),s*.93,FY+.61,-.62);
  const g2=shape([[-2.92,FY],[-2.92,FY+.3],[-3.1,FY+.33],[-4.1,FY+.33],[-4.15,FY]].map(p=>p),.26);g2.rotateY(-Math.PI/2);K.put('paint',g2,s*.95,0,0);
  // frames, springs, brake hangers
  K.put('paint',box(.03,.62,8.3),s*.62,.83,-.45);for(const z of Z){for(let i=0;i<5;i++)K.put('paint',box(.09,.014,.9-i*.15),s*.7,1.02-i*.015,z);K.put('paint',box(.1,.24,.22),s*.7,DRV,z);K.put('paint',box(.05,.62,.07),s*.835,.72,z+.77);K.put('paint',box(.09,.34,.09),s*.835,.62,z+.735)}
  K.put('paint',box(.05,.035,4.6),s*.6,.34,-1.6);
  // cylinders and motion brackets
  K.put('paint',cyl(.335,.78,40),s*1.09,CYLY,2.32,along);for(const z of [1.915,2.725]){K.put('paint',cyl(.35,.035,40),s*1.09,CYLY,z,along);for(let i=0;i<12;i++){const q=i/12*6.283;K.put('steel',cyl(.014,.03,6),s*1.09+Math.cos(q)*.29,CYLY+Math.sin(q)*.29,z+(z>2?.03:-.03),along)}}
  K.put('paint',lathe([[0,.1],[.12,.09],[.17,.03],[.18,0]],24),s*1.09,CYLY,2.74,along);K.put('soot',box(.35,.42,.7),s*.83,1.0,2.32);
  K.put('steel',cyl(.075,.12,18),s*1.09,CYLY,1.85,along);for(const y of [.13,-.13])K.put('steel',box(.075,.045,1.2),s*1.09,CYLY+y,1.25);K.put('paint',box(.38,.4,.05),s*.86,CYLY+.12,.62);K.put('paint',box(.1,.42,.06),s*1.09,CYLY+.02,.63);
  for(const z of [2.0,2.62])K.put('copper',cyl(.013,.16,8),s*1.12,.42,z);
  // steps
  for(const [z,d] of [[-4.55,.36]]){K.put('paint',box(.02,.75,d),s*1.2,.78,z);for(const y of [.45,.8])K.put('paint',box(.24,.025,d),s*1.3,y,z)}
  K.put('paint',box(.02,.5,.05),s*1.28,.9,3.55);K.put('paint',box(.28,.02,.22),s*1.28,.66,3.55);
  // bogie frame
  K.put('paint',box(.04,.2,2.55),s*.66,.52,2.3);K.put('paint',box(.09,.16,1.2),s*.68,.62,2.3)}
 K.put('paint',box(1.3,.25,.6),0,.55,2.3);K.put('paint',box(1.15,.5,2.0),0,.72,-2.5);
 // buffer beam, auto coupler, slotted cowcatcher
 K.put('paint',shape([[-1.42,.88],[1.42,.88],[1.42,1.22],[1.36,1.28],[-1.36,1.28],[-1.42,1.22]],.09),0,0,4.02);for(const s of [1,-1]){rivets(K,[s*.55,1.2,4.066],[s*1.34,1.2,4.066],6,0,0,1);rivets(K,[s*.55,.95,4.066],[s*1.34,.95,4.066],6,0,0,1);K.put('dark',cyl(.045,.01,16),s*1.1,1.08,4.07,along)}
 K.put('paint',box(.5,.34,.16),0,1.0,4.12);K.put('soot',box(.2,.24,.42),0,.98,4.32);K.put('soot',box(.34,.3,.2),.03,.98,4.52);K.put('soot',cyl(.075,.34,14),.14,.98,4.6);K.put('soot',cyl(.02,.42,8),0,1.12,4.5);pipe(K,'soot',[[.02,1.13,4.56],[.5,1.12,4.3],[1.3,1.0,4.14],[1.38,.8,4.14]],.012,30);
 for(const s of [1,-1])pipe(K,'dark',[[s*.42,1.12,4.08],[s*.42,1.17,4.3],[s*.4,.95,4.38],[s*.36,.72,4.32]],.03,24);
 {const f=(w,h,rows,n)=>{const H=[];for(let a=0;a<rows;a++)for(let b=0;b<n;b++){const x=-w/2+.1+(w-.2)*b/(n-1),y=.12+a*(h-.2)/(rows-.4),q=[];for(let i=0;i<=8;i++){const t=Math.PI*i/8;q.push([x+Math.cos(t)*.026,y+.05+Math.sin(t)*.026])}for(let i=0;i<=8;i++){const t=Math.PI+Math.PI*i/8;q.push([x+Math.cos(t)*.026,y-.03+Math.sin(t)*.026])}H.push(q)}return shape([[-w/2,0],[w/2,0],[w/2-.03,h],[-w/2+.03,h]],.018,H)};
  K.put('paint',f(1.7,.66,3,11),0,.13,4.22,-.2);for(const s of [1,-1])K.put('paint',f(.66,.66,3,5),s*.98,.13,3.95,0,s*1.02,0);K.put('paint',box(1.75,.05,.05),0,.13,4.24)}
 // lamp irons, front handrail posts, tool box
 for(const s of [1,-1]){K.put('steel',cyl(.014,.95,8),s*.86,1.65,3.75);K.put('paint',cyl(.13,.7,20),s*.62,1.42,3.35,along)}K.put('paint',box(.42,.2,.62),1.06,FY+.12,2.55);K.put('paint',box(.46,.03,.66),1.06,FY+.235,2.55);
 // Westinghouse pump, left side
 {const x=1.06,z=1.62;K.put('soot',cyl(.135,.36,28),x,1.95,z);K.put('soot',cyl(.15,.03,28),x,2.14,z);K.put('soot',cyl(.15,.03,28),x,1.765,z);K.put('soot',cyl(.055,.14,14),x,1.7,z);K.put('soot',cyl(.15,.03,28),x,1.625,z);K.put('soot',cyl(.14,.34,28),x,1.45,z);for(let i=0;i<6;i++)K.put('soot',cyl(.16,.012,28),x,1.33+i*.05,z);K.put('soot',cyl(.15,.03,28),x,1.27,z);K.put('soot',cyl(.06,.14,14),x,2.2,z);K.put('brass',cyl(.138,.018,28),x,2.1,z);K.put('soot',box(.06,.7,.3),.88,1.75,z);
  pipe(K,'copper',[[x,2.27,z],[x-.05,2.4,z-.1],[.8,2.5,z-.3],[.72,2.62,.9]],.02,30);pipe(K,'soot',[[x+.1,1.5,z+.1],[x+.12,1.35,z+.3],[x-.1,1.2,z+.5],[.7,1.25,z+.7]],.025,24)}
 // reach rod
 K.put('paint',box(.03,.06,1.35),.99,1.66,-2.35,-.2);
 // cab
 {const w=1.19;for(const s of [1,-1]){const lo=[[-2.89,1.17],[-2.89,2.13],[-2.94,2.17]],pts=[];pts.push([-2.89,1.17],[-2.89,2.1]);for(let i=0;i<=14;i++){const t=i/14;pts.push([-3.0-.33*Math.sin(Math.min(1,t*1.5)*Math.PI/2)+.36*Math.pow(Math.max(0,t-.62)/.38,2),2.13+t*1.2])}for(let i=14;i>=0;i--){const t=i/14;pts.push([-4.5+.24*Math.sin(Math.min(1,t*1.4)*Math.PI/2)-.3*Math.pow(Math.max(0,t-.6)/.4,2),2.13+t*1.2])}pts.push([-4.61,2.1],[-4.61,1.17]);
   const g=shape(pts,.022);g.rotateY(-Math.PI/2);K.put('paint',g,s*w,0,0);K.put('paint',box(.035,.035,1.74),s*(w+.012),2.12,-3.75);K.put('paint',box(.03,.95,.03),s*(w+.012),1.65,-2.9);K.put('paint',box(.03,.95,.03),s*(w+.012),1.65,-4.6);
   rivets(K,[s*(w+.012),1.24,-2.98],[s*(w+.012),1.24,-4.53],20,s,0,0);K.put('steel',cyl(.016,2.0,8),s*w,2.35,-4.95);K.put('steel',cyl(.014,.8,8),s*(w+.05),1.7,-4.68)}
  const arc=(r0,y0,hw)=>{const a=[];for(let i=0;i<=20;i++){const x=hw-2*hw*i/20;a.push([x,y0+r0*(1-Math.pow(x/hw,2))])}return a};
  const win=s=>{const q=[];for(const [x,y] of [[.62,2.66],[1.03,2.66],[1.03,3.12],[.8,3.2],[.66,3.14]])q.push([s*x,y]);return s>0?q:q.reverse()};
  K.put('paint',shape([[w,1.17],...arc(.2,3.33,w),[-w,1.17]],.022,[win(1),win(-1)]),0,0,-2.9);
  const out=arc(.22,3.36,1.42),inn=arc(.22,3.325,1.42).reverse();K.put('paint',shape([...out,...inn],2.5),0,0,-4.02);for(const z of [-2.79,-5.25])K.put('paint',shape([...arc(.22,3.375,1.43),...arc(.22,3.29,1.43).reverse()],.03),0,0,z);K.put('paint',box(.5,.05,.6),0,3.62,-3.9);
  K.put('paint',box(2.34,.05,1.8),0,1.3,-3.8);
  // backhead: gauges, regulator, reverser wheel
  K.put('soot',box(1.4,1.35,.06),0,2.05,-4.4);for(const [x,y,r] of [[-.2,3.0,.09],[.02,3.05,.075],[.22,2.98,.06]]){K.put('brass',cyl(r,.05,20),x,y,-4.36,along);K.put('glass',cyl(r*.85,.055,20),x,y,-4.365,along)}K.put('steel',box(.62,.04,.03),0,2.62,-4.47,0,0,.12);K.put('soot',cyl(.24,.05,24),0,1.72,-4.44,along);K.put('steel',new THREE.TorusGeometry(.2,.016,8,24),.62,2.0,-4.5);K.put('steel',box(.38,.02,.02),.62,2.0,-4.5);for(const x of [-.45,-.3,.3,.45])K.put('copper',cyl(.014,.8,8),x,2.4,-4.46)}
 K.done(L);
 // number plates
 const label=(txt,w,h,bg,fg,bd)=>{const c=document.createElement('canvas');c.width=256;c.height=256*h/w|0;const g=c.getContext('2d');g.fillStyle=bd;g.fillRect(0,0,c.width,c.height);g.fillStyle=bg;g.fillRect(9,9,c.width-18,c.height-18);g.fillStyle=fg;g.font=`bold ${c.height*.72|0}px "Arial Narrow",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,c.height*.54,220);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.5,metalness:.15}))};
 for(const s of [1,-1]){let p=label(number,.42,.2,'#6b1512','#c9a65a','#b48c46');p.position.set(s*1.206,1.72,-3.75);p.rotation.y=s*Math.PI/2;L.add(p);p=label(number,.32,.16,'#0b0b0c','#e6e2d6','#2a2a2a');p.position.set(s*.372,BY+1.1,2.93);p.rotation.y=s*Math.PI/2;L.add(p)}
 // running wheels and motion
 const wheels=[],drv=[];Z.forEach(z=>{const w=wheelset(DRV,14,0,true);w.position.set(0,DRV,z);w.userData.r=DRV;L.add(w);wheels.push(w);drv.push(w)});
 for(const z of [1.36,3.24]){const w=wheelset(.464,10,0,false);w.position.set(0,.464,z);w.userData.r=.464;L.add(w);wheels.push(w)}
 const rods=[];for(const s of [1,-1]){const c=new THREE.Group(),k=kit();for(const z of Z){k.put('steel',cyl(.095,.075,20),0,0,z,0,0,along);k.put('brass',cyl(.06,.08,16),0,0,z,0,0,along)}for(const [a,b] of [[Z[0],Z[1]],[Z[1],Z[2]]])k.put('steel',box(.035,.095,Math.abs(a-b)-.15),0,0,(a+b)/2);k.done(c);L.add(c);
  const m=new THREE.Group(),k2=kit();{const g=shape([[0,-.075],[ROD,-.05],[ROD,.05],[0,.075]],.035);g.rotateY(-Math.PI/2);k2.put('steel',g)}k2.put('steel',box(.075,.2,.24),0,0,0);k2.put('brass',cyl(.07,.085,16),0,0,0,0,0,along);k2.put('steel',cyl(.075,.07,16),0,0,ROD,0,0,along);k2.done(m);L.add(m);
  const h=new THREE.Group(),k3=kit();k3.put('steel',box(.1,.23,.3));k3.put('steel',cyl(.032,1.05,14),0,0,.6,along);k3.done(h);L.add(h);rods.push({s,c,m,h})}
 const motion=()=>{const t=drv[0].rotation.x;for(const {s,c,m,h} of rods){const a=t+(s>0?0:-Math.PI/2),y=DRV-CR*Math.sin(a),z=CR*Math.cos(a);c.position.set(s*.995,y,z);const bz=Z[1]+z,dy=CYLY-y,dz=Math.sqrt(ROD*ROD-dy*dy);m.position.set(s*1.09,y,bz);m.rotation.x=-Math.atan2(dy,dz);h.position.set(s*1.09,CYLY,bz+dz)}};motion();
 for(const o of L.children)o.position.z+=.08; motion.off=.08;
 const mo=()=>{motion();for(const {c,m,h} of rods){c.position.z+=.08;m.position.z+=.08;h.position.z+=.08}};mo();

 // ---- six-wheel tender (228 at Willunga 18.5.1957; proportions from GN06844), local z=0 at centre
 const tender=new THREE.Group(),T=new THREE.Group();T.position.y=.503;tender.add(T);const k=kit(),hw=1.25,zf=2.76,zr=-2.32,tl=zf-zr,zm=(zf+zr)/2,top=2.44;
 {const pr=[[-hw,1.36],[hw,1.36],[hw,top-.13]];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pr.push([hw+.12*(1-Math.cos(a)),top-.13+.13*Math.sin(a)])}pr.push([hw+.1,top+.012]);for(let i=6;i>=0;i--){const a=i/6*Math.PI/2;pr.push([hw-.02+.12*(1-Math.cos(a)),top-.13+.13*Math.sin(a)])}pr.push([hw-.02,1.95],[-hw+.02,1.95]);const n=pr.length;pr.slice(2,n-2).reverse().forEach(([x,y])=>pr.push([-x,y]));k.put('paint',shape(pr,tl),0,0,zm)}
 k.put('paint',box(2*hw,.95,.025),0,1.88,zr+.012);k.put('paint',shape([[-hw,top-.13],[hw,top-.13],[hw+.12,top],[-hw-.12,top]],.03),0,0,zr-.03,-.12);k.put('paint',box(2*hw-.04,.6,.03),0,2.15,zf-.5);
 k.put('paint',box(2*hw-.05,.04,1.05),0,2.3,zr+.55);k.put('paint',box(1.5,.34,.5),0,2.55,zr+.34);k.put('paint',box(1.56,.03,.56),0,2.73,zr+.34);k.put('paint',cyl(.24,.12,24),-.75,2.38,zr+.85);
 const ell=(cx,cy,a,b)=>{const q=[];for(let i=0;i<24;i++){const t=i/24*6.2832;q.push([cx+Math.cos(t)*a,cy+Math.sin(t)*b])}return q};
 const wz=[1.88,.26,-1.30];
 for(const s of [1,-1]){const g=shape([[zr+.02,1.26],[zr+.02,.42],[zr+.35,.42],[zr+.55,.36],[zf-.45,.36],[zf-.05,.6],[zf-.05,1.26]],.035,[ell(2.38,.80,.24,.13),ell(1.02,.80,.44,.18),ell(-.55,.80,.44,.18)]);g.rotateY(-Math.PI/2);k.put('paint',g,s*1.12,0,0);
  rivets(k,[s*1.252,1.42,zf-.1],[s*1.252,1.42,zr+.1],46,s,0,0);rivets(k,[s*1.252,2.22,zf-.1],[s*1.252,2.22,zr+.1],46,s,0,0);
  for(const z of wz){k.put('paint',box(.16,.26,.24),s*1.18,.52,z);k.put('paint',box(.03,.18,.17),s*1.27,.52,z);k.put('paint',box(.05,.34,.05),s*1.16,.82,z);for(let i=0;i<7;i++)k.put('paint',box(.09,.014,1.0-i*.12),s*1.17,1.06-i*.016,z)}
  k.put('steel',cyl(.016,.95,8),s*1.3,1.75,zf+.08);for(const y of [.5,.85])k.put('paint',box(.3,.03,.34),s*1.2,y,zf-.05);k.put('paint',box(.02,.62,.34),s*1.06,.8,zf-.05)}
 k.put('paint',box(2.62,.13,tl+.16),0,1.29,zm);k.put('paint',box(1.9,.5,3.6),0,.98,.3);k.put('paint',box(2.65,.36,.08),0,1.06,zr-.1);k.put('soot',box(.2,.24,.4),0,.98,zr-.3);k.put('soot',box(.34,.3,.2),0,.98,zr-.52);
 k.put('soot',cyl(.12,.26,20),.6,2.66,zr+.02,along);k.put('glass',cyl(.1,.02,20),.6,2.66,zr-.12,along);
 {const r=rnd(31),Lp=(x,z)=>1.95+.72*Math.max(0,1-Math.pow(Math.abs(x)/1.2,2.4))*Math.max(0,1-Math.pow(Math.abs(z-.55)/1.85,3))+.04;for(let i=0;i<620;i++){const x=(r()-.5)*2.1,z=.5+(r()-.5)*3.2,q=.07+r()*r()*.13,g=new THREE.DodecahedronGeometry(q,0);g.scale(1,.7+r()*.4,.8+r()*.5);k.put('coal',g,x,Lp(x,z)-q*.3+r()*.06,z,r()*6,r()*6,r()*6)}k.put('coal',box(2.4,.4,3.3),0,1.85,.5)}
 k.done(T);for(const z of wz){const w=wheelset(.5,10,0,false);w.position.set(0,.5,z);w.userData.r=.5;T.add(w);wheels.push(w)}
 // vehicle centres: loco spans +4.65..-4.75, tender 5.9 m over drawgear
 return {loco:{g:loco,len:9.35,bog:2.4,gap:.12},tender:{g:tender,len:5.75,bog:1.6,gap:.05},wheels,motion:mo,chimney:[0,.503+4.12,2.34]}}
