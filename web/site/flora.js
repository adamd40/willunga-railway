// Procedural South Australian trees: river red gum, SA blue gum, grey box, drooping sheoak, golden wattle.
import * as THREE from 'three';
export const SPECIES=[
 {n:'River red gum (Eucalyptus camaldulensis)',h:17,trunk:.24,rad:.62,limbs:4,spread:.95,depth:4,wander:.30,up:.10,cards:34,card:1.16,blob:1.7,cell:0,leaf:0xb4bd9c,bark:'gum',tint:0xf0e6da},
 {n:'SA blue gum (Eucalyptus leucoxylon)',h:14,trunk:.34,rad:.40,limbs:3,spread:.66,depth:4,wander:.22,up:.16,cards:32,card:0.99,blob:1.4,cell:0,leaf:0xb2bfa8,bark:'gum',tint:0xffffff},
 {n:'Grey box (Eucalyptus microcarpa)',h:11,trunk:.30,rad:.34,limbs:4,spread:.74,depth:4,wander:.22,up:.14,cards:34,card:0.79,blob:1.2,cell:1,leaf:0xa3ad80,bark:'box',tint:0xd8d4cc},
 {n:'Drooping sheoak (Allocasuarina verticillata)',h:7,trunk:.22,rad:.22,limbs:4,spread:.62,depth:4,wander:.2,up:.2,cards:32,card:0.83,blob:.75,cell:2,leaf:0xa6a684,bark:'box',tint:0x8c8278},
 {n:'Golden wattle (Acacia pycnantha)',h:3.6,trunk:.10,rad:.07,limbs:5,spread:.62,depth:3,wander:.22,up:.18,cards:29,card:0.48,blob:.5,cell:3,leaf:0xa5b370,bark:'box',tint:0x8a7a68},
 // planted trees seen in the 1946 and 1949 photographs
 {n:'Aleppo pine (Pinus halepensis), planted',h:13,trunk:.17,rad:.25,limbs:6,spread:.92,depth:3,wander:.16,up:.10,cards:54,card:1.0,blob:1.75,cell:2,leaf:0x74875a,bark:'box',tint:0x7a6a5c},
 // low fork, four to six upright limbs, open vase crown, dark bark: Darian Smith almond photographs (GN05648, GN05649, GN05798). In December: full leaf, no blossom
 {n:'Almond (Prunus dulcis), planted',h:5.2,trunk:.12,rad:.15,limbs:5,spread:.50,depth:3,wander:.14,up:.26,cards:38,card:.40,blob:.66,cell:0,leaf:0x8b9a70,bark:'box',tint:0x5e544c},
 // flat-topped, long bare stems: the trees by the Onkaparinga bridge, 1963-69 photographs
 {n:'Sugar gum (Eucalyptus cladocalyx), planted',h:16,flat:.5,trunk:.24,rad:.30,limbs:5,spread:.50,depth:4,wander:.13,up:.30,cards:30,card:.80,blob:1.5,cell:1,leaf:0x8f9f72,bark:'gum',tint:0xe9ddcd}];
export const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function leafAtlas(){
 const S=1024,C=S/2,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d',{willReadFrequently:true}),r=rnd(5);
 const leaf=(x,y,a,L,W,bend,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(W,L*.25,W*.8+bend,L*.7,bend,L);g.bezierCurveTo(bend*.3-W*.5,L*.7,-W*.9,L*.3,0,0);g.fill();
  g.strokeStyle='rgba(240,240,205,.35)';g.lineWidth=.9;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(bend*.1,L*.5,bend,L);g.stroke();g.restore()};
 const shade=(b,s)=>{const v=b+(r()-.5)*s,w=(r()-.5)*24;return `rgb(${v+w+4|0},${v+8|0},${v-26-w|0})`};
 for(let k=0;k<4;k++){const ox=(k%2)*C,oy=(k>>1)*C;g.save();g.beginPath();g.rect(ox+3,oy+3,C-6,C-6);g.clip();g.translate(ox+C/2,oy+8);g.lineCap='round';
  if(k===2){for(let i=0;i<120;i++){const x=(r()-.5)*C*.42,L=C*(.45+r()*.5),e=x*1.9+(r()-.5)*70;g.strokeStyle=shade(168,90);g.lineWidth=1.3+r()*1.5;g.beginPath();g.moveTo(x*.35,r()*C*.22);g.quadraticCurveTo(x*1.4,L*.35,e,L);g.stroke()}}
  else{const tw=k===3?6:6;for(let t=0;t<tw;t++){const a=(r()-.5)*1.9,L=C*(.45+r()*.42);let x=(r()-.5)*C*.25,y=r()*30,d=a;g.strokeStyle='rgb(128,96,70)';
    for(let i=0;i<9;i++){const nx=x+Math.sin(d)*L/9,ny=y+Math.cos(d)*L/9;g.lineWidth=2.6-i*.22;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;d*=.9;
     for(let q=0;q<2;q++){const LL=k===0?C*(.15+r()*.1):k===1?C*(.12+r()*.07):C*(.12+r()*.07),W=k===0?4.6+r()*3:k===1?6+r()*4:8+r()*5;leaf(x,y,-d*.35+(r()-.5)*(k===3?2.6:1.5),LL,W,(r()-.5)*(k===3?34:26),shade(k===3?172:176,80))}}}}
  g.restore()}
 const im=g.getImageData(0,0,S,S),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=136;d[i+1]=140;d[i+2]=108}
 const t=new THREE.DataTexture(new Uint8Array(d.buffer),S,S);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
export function grow(p,seed){
 const r=rnd(seed),V=new THREE.Vector3(),P=[],N=[],U=[],I=[],lp=[],ln=[],lu=[],li=[],terms=[];
 const tube=(pts,rad,sides)=>{const b=P.length/3;let t0=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),len=0;
  pts.forEach((q,i)=>{t0.subVectors(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]).normalize();u.set(1,0,.13).cross(t0).normalize();v.crossVectors(t0,u);if(i)len+=q.distanceTo(pts[i-1]);
   const R=rad[i];for(let k=0;k<=sides;k++){const a=k/sides*6.2832,c=Math.cos(a),s=Math.sin(a),nx=u.x*c+v.x*s,ny=u.y*c+v.y*s,nz=u.z*c+v.z*s;P.push(q.x+nx*R,q.y+ny*R,q.z+nz*R);N.push(nx,ny,nz);U.push(k/sides*Math.max(1,Math.round(rad[0]*4)),len/1.6)}});
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<sides;k++){const a=b+i*(sides+1)+k,c=a+sides+1;I.push(a,a+1,c,a+1,c+1,c)}};
 const branch=(o,d,L,R,dep)=>{const n=dep===0?6:5,pts=[o.clone()],rad=[dep===0?R*1.45:R];d=d.clone();const q=o.clone();
  for(let i=1;i<=n;i++){d.x+=(r()-.5)*p.wander*(dep?1.3:.6);d.z+=(r()-.5)*p.wander*(dep?1.3:.6);d.y+=(r()-.5)*p.wander*.6+(dep?p.up*.55:0);d.normalize();q.addScaledVector(d,L/n);pts.push(q.clone());rad.push(R*(1-.42*i/n)*(dep===0&&i===1?1.05:1))}
  tube(pts,rad,dep===0?9:dep===1?7:dep===2?5:3);
  if(dep>=p.depth){terms.push(q.clone(),pts[2].clone());return}
  const kids=dep===0?p.limbs:2+(r()<.55?1:0),a0=r()*6.28;
  for(let k=0;k<kids;k++){const at=dep===0?pts[n-(k%2)]:pts[k===0?n:2+((r()*(n-1))|0)],az=a0+k*6.283/kids+(r()-.5)*.8,sp=(dep===0?p.spread:.75)*(.65+r()*.6);
   const e=new THREE.Vector3(Math.cos(az),0,Math.sin(az)),nd=d.clone().multiplyScalar(Math.cos(sp)).addScaledVector(e.addScaledVector(d,-e.dot(d)).normalize(),Math.sin(sp)).normalize();
   branch(at,nd,L*(dep===0?1.05*(.3/p.trunk)*.62+.25:.72)*(.8+r()*.4),rad[n]*(dep===0?.78:.74),dep+1)}
  if(dep>=2)terms.push(q.clone())};
 branch(new THREE.Vector3(0,-.25,0),new THREE.Vector3((r()-.5)*.25,1,(r()-.5)*.25).normalize(),p.h*p.trunk,p.rad*(.85+r()*.3),0);
 if(p.flat){let T=0;terms.forEach(t=>T=Math.max(T,t.y));const m=(x,y,z)=>{const t=Math.max(0,y/T),Y=y<0?y:T*(t<.42?t*1.6:.672+(t-.42)*.62),q=1+Math.max(0,t-.35)*p.flat;return [x*q,Y,z*q]};for(let i=0;i<P.length;i+=3){const a=m(P[i],P[i+1],P[i+2]);P[i]=a[0];P[i+1]=a[1];P[i+2]=a[2]}for(let i=terms.length-1;i>=0;i--){const t=terms[i],h=t.y/T;const a=m(t.x,t.y,t.z);if(h<.60)terms.splice(i,1);else t.set(...a)}}
 let top=0;const c=new THREE.Vector3();terms.forEach(t=>{top=Math.max(top,t.y);c.add(t)});c.multiplyScalar(1/terms.length);const k=p.h/(top+p.blob*.6);
 const col=[];terms.forEach(t=>{const cl=.82+r()*.3;for(let i=0;i<p.cards;i++){const a=r()*6.283,z=r()*2-1,m=p.blob*Math.cbrt(r()),s=Math.sqrt(1-z*z),x=t.x+Math.cos(a)*s*m,y=t.y+z*m*(p.flat?.34:.6)+p.card*.3,w=t.z+Math.sin(a)*s*m;
   const sz=p.card*(.7+r()*.6),az=r()*6.283,sx=Math.cos(az)*sz*.5,sw=Math.sin(az)*sz*.5,tx=(r()-.5)*sz*1.3,tz=(r()-.5)*sz*1.3,b=lp.length/3;
   lp.push(x-sx,y,w-sw,x+sx,y,w+sw,x+sx+tx,y-sz,w+sw+tz,x-sx+tx,y-sz,w-sw+tz);
   V.set((x-t.x)/p.blob*.8+(x-c.x)/p.h*1.6,(y-t.y)/p.blob*.8+(y-c.y)/p.h*2+.25,(w-t.z)/p.blob*.8+(w-c.z)/p.h*1.6);V.x+=(r()-.5)*.6;V.y+=(r()-.5)*.5;V.z+=(r()-.5)*.6;V.normalize();
   const dep=THREE.MathUtils.clamp(Math.hypot(x-t.x,y-t.y,w-t.z)/p.blob,0,1),ao=(.62+.38*dep)*cl*(.7+.3*THREE.MathUtils.clamp((y-c.y)/(top-c.y+.1)+.7,0,1));
   const cu=(p.cell%2)*.5,cv=(p.cell>>1)*.5,f=r()<.5;for(let q=0;q<4;q++){ln.push(V.x,V.y,V.z);col.push(ao,ao,ao)}const l=cu+.004,R=cu+.496;lu.push(f?R:l,cv+.004,f?l:R,cv+.004,f?l:R,cv+.496,f?R:l,cv+.496);li.push(b,b+1,b+2,b,b+2,b+3)}});
 const mk=(a,b,u,i,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(i);g.scale(k,k,k);return g};
 return {wood:mk(P,N,U,I),leaves:mk(lp,ln,lu,li,col)}}
