// SAR wooden suburban cars, clerestory roof, end and centre loading ("313" type, 1912-24) and end-loading baggage car ("327" type).
// Main dimensions from Islington drawing D-2 (PWS, ex 313 type): 18.100 m over coupling points, 15.545 body, 12.115 bogie centres,
// 2.362 bogie wheelbase, 3.050 body width, 4.120 high. Panelling and colour from preserved red cars. Baggage car window spacing is estimated from photos.
// Local axes: z along the car (0 = centre), y up from rail head. Metres.
import * as THREE from 'three';
import {tools,labelMesh,grime} from './rx.js';
let M=null;
function mats(){return M??={
 paint:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,roughnessMap:grime(150,235,5),metalness:.1}),
 red:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,roughnessMap:grime(80,170,6),metalness:0,envMapIntensity:1.1}),
 roof:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,side:THREE.DoubleSide}),
 steel:new THREE.MeshStandardMaterial({color:0x4d4842,roughness:.5,metalness:.8}),
 tyre:new THREE.MeshStandardMaterial({color:0x5e574e,roughness:.5,metalness:.8,side:THREE.DoubleSide}),
 inner:new THREE.MeshStandardMaterial({color:0xb9a988,roughness:.9,side:THREE.DoubleSide}),
 wood:new THREE.MeshStandardMaterial({color:0x6e4526,roughness:.55}),
 seat:new THREE.MeshStandardMaterial({color:0x4a2a1c,roughness:.7}),
 dark:new THREE.MeshStandardMaterial({color:0x15100d,roughness:.9}),
 clg:new THREE.MeshStandardMaterial({color:0x1d2426,roughness:.18,metalness:.1}),
 glass:new THREE.MeshStandardMaterial({color:0x9fb0b0,roughness:.05,metalness:.1,transparent:true,opacity:.30,depthWrite:false,envMapIntensity:1.8})}}
export function buildCar(num,baggage=false){
 const m=mats(),{kit,box,cyl,shape,pipe,wheelset,along}=tools(m,{paint:[.034,.031,.029],red:[.140,.031,.018],roof:[.040,.039,.038]},[.17,.125,.085]);
 const g=new THREE.Group(),G=new THREE.Group();G.position.y=.503;g.add(G);const K=kit(),B=7.772,W=1.525,Y0=1.15,YT=3.30;
 // window layout: [centre z]
 const eight=[7.32,6.42,5.53,4.64,3.74,2.83,1.92,1.03],win=baggage?[...eight.slice(0,6),-3.74,-4.64,-5.53,-6.42,-7.32]:[...eight,...eight.map(z=>-z)],door=baggage?[.05,1.15]:[0,1.09];
 const wb=2.14,wt=2.79,ww=.52,[dz,dw]=door;
 for(const s of [1,-1]){const x=s*W;
  // panels below, above and between windows
  const seg=(z0,z1,y0,y1,mt='red',t=.035,dx=0)=>K.put(mt,box(t,y1-y0,z1-z0),x+s*dx,(y0+y1)/2,(z0+z1)/2);
  seg(-B,dz-dw/2,Y0,wb);seg(dz+dw/2,B,Y0,wb);seg(-B,dz-dw/2,wt,YT);seg(dz+dw/2,B,wt,YT);seg(dz-dw/2,dz+dw/2,3.12,YT);
  const e=[-B,...win.flatMap(z=>[z-ww/2,z+ww/2]),dz-dw/2,dz+dw/2,B].sort((a,b)=>a-b);for(let i=0;i<e.length;i+=2)seg(e[i],e[i+1],wb,wt);
  // battens, waist and letterboard mouldings, window frames
  const bat=z=>K.put('red',box(.018,YT-.28-Y0,.045),x+s*.024,(Y0+YT-.28)/2,z);
  win.forEach(z=>{bat(z-ww/2-.055);bat(z+ww/2+.055);for(const q of [1,-1])K.put('red',box(.03,wt-wb,.04),x+s*.004,(wb+wt)/2,z+q*(ww/2-.02));K.put('red',box(.03,.045,ww),x+s*.004,wt-.02,z);K.put('red',box(.03,.04,ww-.05),x-s*.006,(wb+wt)/2+.05,z);K.put('red',box(.06,.035,ww+.1),x+s*.03,wb-.005,z);K.put('glass',box(.006,wt-wb,ww),x-s*.012,(wb+wt)/2,z)});
  if(baggage)for(let z=-3.1;z<2.5;z+=.42)if(Math.abs(z-dz)>dw/2+.08)bat(z);
  for(const [y,h,t] of [[YT-.27,.03,.03],[YT-.06,.05,.045],[Y0+.03,.06,.03]])for(const [a,b] of [[-B,dz-dw/2],[dz+dw/2,B]])K.put('red',box(t,h,b-a),x+s*.02,y,(a+b)/2);
  for(const z of [B,-B])K.put('red',box(.06,YT-Y0,.07),x+s*.012,(YT+Y0)/2,z-Math.sign(z)*.03);
  // doorway arch, steps, grab rails
  if(!baggage){const a=[[-dw/2,3.16],[dw/2,3.16],[dw/2,2.86]];for(let i=0;i<=12;i++){const q=Math.PI*i/12;a.push([Math.cos(q)*dw/2,2.86+Math.sin(q)*.27])}a.push([-dw/2,2.86]);const h=shape(a,.035);h.rotateY(Math.PI/2);K.put('red',h,x,0,dz);
   for(const q of [1,-1])K.put('steel',cyl(.016,.75,8),x+s*.07,1.9,dz+q*(dw/2+.09))}
  else{K.put('red',box(.03,1.96,dw),x-s*.03,2.14,dz);for(let i=-2;i<=2;i++)K.put('red',box(.012,1.9,.03),x-s*.012,2.14,dz+i*.25);K.put('red',box(.014,.06,dw),x-s*.012,2.1,dz);K.put('steel',box(.02,.14,.03),x,2.0,dz-dw/2+.1);K.put('steel',cyl(.016,.75,8),x+s*.07,1.9,dz+dw/2+.09)}
  K.put('paint',box(.3,.035,dw),x+s*.02,.86,dz);K.put('paint',box(.04,.3,dw),x-s*.1,1.0,dz);
  for(const q of [1,-1]){K.put('steel',cyl(.016,.75,8),x-s*.02,1.9,q*(B+.07));for(const y of [.42,.8])K.put('paint',box(.34,.035,.55),s*1.28,y,q*(B+.42));for(const u of [-.25,.25])K.put('paint',box(.02,.7,.03),s*1.42,.76,q*(B+.42)+u)}
  // solebar, trussing
  K.put('paint',box(.09,.24,16.9),s*1.36,1.03,0);for(const q of [1,-1]){pipe(K,'paint',[[s*1.2,.9,q*4.2],[s*1.2,.52,q*1.77]],.022,4);K.put('paint',box(.09,.42,.09),s*1.2,.72,q*1.77)}pipe(K,'paint',[[s*1.2,.52,1.77],[s*1.2,.52,-1.77]],.022,2);
  // underfloor boxes
  K.put('paint',box(.45,.42,1.3),s*1.1,.70,s*3.0);}
 K.put('paint',cyl(.19,1.5,20),.45,.68,-2.8,along);K.put('paint',cyl(.15,.5,18),-.4,.68,2.6,along);K.put('paint',box(2.7,.12,15.4),0,1.08,0);
 // interior: floor, partitions, seats, ceiling
 K.put('dark',box(2*W-.05,.03,2*B),0,Y0+.04,0);K.put('inner',box(2*W-.06,.02,2*B-.05),0,3.28,0);
 const parts=baggage?[2.42,-3.2]:[dw/2+.03,-dw/2-.03];for(const z of parts){for(const s of [1,-1])K.put('wood',box(1.05,2.1,.03),s*.98,2.22,z);K.put('wood',box(.95,.25,.03),0,3.15,z)}
 for(const z of win){if(parts.some(q=>Math.abs(q-z)<.35))continue;for(const s of [1,-1]){K.put('seat',box(1.0,.12,.42),s*.96,1.62,z+.2);K.put('seat',box(1.0,.78,.09),s*.96,1.98,z+.43);K.put('wood',box(1.02,.05,.11),s*.96,2.39,z+.43);K.put('wood',box(.03,.9,.45),s*.45,1.75,z+.25)}}
 for(const s of [1,-1])for(const [a,b] of [[-B+.05,dz-dw/2-.02],[dz+dw/2+.02,B-.05]])K.put('wood',box(.01,.9,b-a),s*(W-.03),1.66,(a+b)/2);
 // ends and platforms
 for(const q of [1,-1]){const z=q*(B-.02);for(const s of [1,-1]){K.put('red',box(.42,YT-Y0,.035),s*1.31,(YT+Y0)/2,z);K.put('red',box(.22,YT-Y0,.035),s*.5,(YT+Y0)/2,z);K.put('red',box(.5,wb-Y0,.035),s*.86,(wb+Y0)/2,z);K.put('red',box(.5,YT-wt,.035),s*.86,(YT+wt)/2,z);K.put('glass',box(.5,wt-wb,.006),s*.86,(wb+wt)/2,z);for(const u of [.6,1.12])K.put('red',box(.04,wt-Y0,.02),s*u,(wt+Y0)/2,z+q*.02)}
  K.put('red',box(.8,YT-3.12,.035),0,(YT+3.12)/2,z);K.put('red',box(.76,.95,.04),0,1.65,z-q*.03);K.put('red',box(.14,1.0,.04),.31,2.6,z-q*.03);K.put('red',box(.14,1.0,.04),-.31,2.6,z-q*.03);K.put('glass',box(.5,.95,.006),0,2.6,z-q*.03);
  K.put('wood',box(2.9,.05,.86),0,1.17,q*(B+.43));K.put('paint',box(2.95,.2,.09),0,1.04,q*(B+.86));
  for(const s of [1,-1]){pipe(K,'paint',[[s*1.35,1.2,q*(B+.84)],[s*1.35,2.0,q*(B+.84)],[s*1.28,2.08,q*(B+.84)],[s*.5,2.08,q*(B+.84)],[s*.43,2.0,q*(B+.84)],[s*.43,1.2,q*(B+.84)]],.018,30);for(const u of [.75,1.05])K.put('paint',cyl(.011,.88,6),s*u,1.63,q*(B+.84));K.put('paint',box(.03,.03,.9),s*.43,2.05,q*(B+1.02))}
  K.put('paint',cyl(.09,.03,20),1.12,2.1,q*(B+.6));K.put('paint',cyl(.018,.95,8),1.12,1.62,q*(B+.6));
  K.put('wood',box(.8,.03,.5),0,1.2,q*(B+1.08));K.put('steel',box(.2,.22,.4),0,.9,q*(B+.98));K.put('steel',box(.32,.28,.2),q*.03,.9,q*(B+1.18))}
 // clerestory roof
 {const lowY=x=>3.30+.36*(1-Math.pow(Math.abs(x)/1.62,2.1)),st=[],pos=[],idx=[];const Z=8.56;for(let i=0;i<=60;i++){const t=i/60;st.push(-Z+2*Z*t)}[...Array(10)].forEach((_,i)=>{for(const q of [1,-1])st.push(q*(Z-.02-i*.055))});for(let i=0;i<14;i++)for(const q of [1,-1])st.push(q*(7.1+i*.07));st.sort((a,b)=>a-b);
  const xs=[1.62,1.6,1.45,1.25,1.05,.88,.86,.80,.6,.3,0],cols=2*xs.length-1;
  st.forEach(z=>{const a=Math.abs(z),c=THREE.MathUtils.clamp((8.05-a)/.85,0,1),cl=c*c*(3-2*c),d=a>7.95?Math.sqrt(Math.max(0,1-Math.pow((a-7.95)/.63,2))):1;
   for(let j=0;j<cols;j++){const s=j<xs.length?1:-1,x=xs[j<xs.length?j:cols-1-j]*s,ax=Math.abs(x);let y=j===0||j===cols-1?3.265:lowY(x);y=3.265+(y-3.265)*(.12+.88*d);if(ax<.87){const top=3.985+.135*(1-Math.pow(ax/.86,2));y=ax>.855?y+(3.975-y)*cl*.0+ (cl>0?(3.975-y)*cl:0):y+(top-y)*cl}pos.push(x,y,z)}});
  for(let i=0;i<st.length-1;i++)for(let j=0;j<cols-1;j++){const a=i*cols+j,b=a+cols;idx.push(a,a+1,b,a+1,b+1,b)}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));h.setIndex(idx);const f=h.toNonIndexed();f.computeVertexNormals();
  // smooth along the car, keep the clerestory edges crisp
  h.computeVertexNormals();const n=h.attributes.normal,fn=f.attributes.normal,ix=h.index;for(let i=0;i<ix.count;i++){const v=ix.getX(i),k=fn.getX(i)*n.getX(v)+fn.getY(i)*n.getY(v)+fn.getZ(i)*n.getZ(v);if(k>.86)fn.setXYZ(i,n.getX(v),n.getY(v),n.getZ(v))}
  K.put('roof',f);
  for(const s of [1,-1]){K.put('red',box(.012,.23,14.2),s*.875,3.83,0);for(let i=0;i<20;i++)K.put('clg',box(.012,.13,.52),s*.884,3.835,-6.75+i*.7105);K.put('roof',box(.09,.025,14.3),s*.9,3.965,0);K.put('roof',box(.05,.05,17.0),s*1.6,3.285,0);for(let i=0;i<4;i++)K.put('steel',cyl(.05,.12,10),s*1.15,3.62,-5.4+i*3.6)}
  for(const q of [1,-1])for(const s of [1,-1])pipe(K,'paint',[[s*1.36,2.05,q*(B+.84)],[s*1.36,3.28,q*(B+.76)]],.016,3)}
 // bogies
 const wheels=[];for(const c of [6.0575,-6.0575]){for(const s of [1,-1]){const h=shape([[-1.62,.50],[-1.62,.72],[-1.45,.80],[1.45,.80],[1.62,.72],[1.62,.50],[1.4,.50],[1.32,.38],[1.05,.38],[.95,.55],[.5,.62],[.42,.48],[-.42,.48],[-.5,.62],[-.95,.55],[-1.05,.38],[-1.32,.38],[-1.4,.50]],.045);h.rotateY(-Math.PI/2);K.put('paint',h,s*1.03,0,c);
   for(const q of [1.181,-1.181]){K.put('paint',box(.2,.26,.25),s*1.08,.47,c+q);K.put('paint',box(.03,.17,.18),s*1.19,.47,c+q);for(const u of [.26,-.26])for(let i=0;i<4;i++)K.put('paint',cyl(.055,.024,12),s*1.08,.60+i*.05,c+q+u)}
   for(const u of [-.3,0,.3])for(let i=0;i<5;i++)K.put('paint',cyl(.05,.022,12),s*1.1,.52+i*.045,c+u);K.put('paint',box(.12,.07,.85),s*1.1,.78,c)}
  K.put('paint',box(2.1,.2,.4),0,.78,c);for(const q of [1.62,-1.62])K.put('paint',box(2.0,.09,.09),0,.66,c+q)
  for(const q of [1.181,-1.181]){const w=wheelset(.457,10,0,false);w.position.set(0,.457,c+q);w.userData.r=.457;G.add(w);wheels.push(w)}}
 K.done(G);
 G.children.forEach(o=>{if(o.material===m.glass){o.castShadow=false;o.renderOrder=2}});
 for(const s of [1,-1]){let p=labelMesh(num,.36,.16,null,'#d8d0bf');p.position.set(s*(W+.036),1.5,s*7.32);p.rotation.y=s*Math.PI/2;G.add(p);if(baggage){p=labelMesh('BAGGAGE',.8,.17,'#d9c48c','#2a1a12','#3b2418');p.position.set(s*(W+.05),3.15,dz-.95);p.rotation.y=s*Math.PI/2;G.add(p)}}
 return {g,wheels,len:18.1,bog:6.0575,gap:0}}
