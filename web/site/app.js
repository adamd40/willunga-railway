import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildRx} from './rx.js';
import {buildCar} from './cars.js';
import {buildBrill} from './brill.js';
import {buildStation} from './station.js';
import {buildTown,buildWinery,buildMVStation,buildTurntable} from './town.js';
import {Dynamics} from './phys.js';
import {buildBridge,buildNoarlunga,buildKorro} from './noarlunga.js';
import {buildOver,buildMoana,buildWings,buildPedlerBridge,buildRocks} from './moana.js';
import {buildPitRemains,buildHackham,buildYetto,buildCulvert} from './hackham.js';
import {SPECIES,leafAtlas,grow,rnd} from './flora.js';
const $=i=>document.getElementById(i),M3=THREE.MathUtils;
addEventListener('error',e=>{$('load').textContent='Could not start: '+e.message});
addEventListener('unhandledrejection',e=>{$('load').textContent='Could not start: '+(e.reason?.message||e.reason)});
const phone=matchMedia('(pointer:coarse)').matches;
// ---------- the line. Sections in one run touch each other and share one world; x east, y height above sea level, z south, from the run's first section
const SEC={morphett:{dir:'m/',name:'Morphett Vale'},hackham:{dir:'h/',name:'Hackham'},noarlunga:{dir:'n/',name:'Noarlunga'},moana:{dir:'o/',name:'Moana'},pedler:{dir:'p/',name:'Pedler Creek'},willunga:{dir:'w/',name:'Willunga',E0:276700,N0:6094000}};
const RUNS=[['morphett','hackham','noarlunga','moana','pedler'],['willunga']];
// two time layers share the code: 1950s (shown) keeps only the turntable remains; 1920s has it complete and working
const LAYER=new URLSearchParams(location.search).get('layer')==='1920s'?'1920s':'1950s';
const RG={nx:280,ny:360,step:75,E:265037.5,N:6119962.5};
async function px(u){const b=await createImageBitmap(await (await fetch(u)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=b.width;c.height=b.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);return g.getImageData(0,0,b.width,b.height).data}
const tl=new THREE.TextureLoader();
const tex=async(n,srgb,rep=true)=>{const t=await tl.loadAsync(n+'.webp');if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=phone?4:8;return t};
const names=['soil','wall','ballast','wood','grass','gum','box'];
const [rp,sky,rust,...tt]=await Promise.all([px('region.png'),tex('sky',1,false),tex('rust_col',1),...names.flatMap(n=>[tex(n+'_col',1),tex(n+'_nrm',0)])]);
const TX={};names.forEach((n,i)=>TX[n]={map:tt[2*i],normalMap:tt[2*i+1]});

const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:1.75));R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.80;
document.body.prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.3,30000);
const SUN=new THREE.Vector3(-.6682135861,.7431448255,-.0350195901).normalize();
sky.mapping=THREE.EquirectangularReflectionMapping;scene.background=sky;
{const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromEquirectangular(sky).texture;pm.dispose()}
// photo sun sits at u=0.5947: turn the sky so it lines up with the real December sun (west, 48 degrees up)
{const a=(.5947-.5)*2*Math.PI,cur=Math.atan2(Math.sin(a),Math.cos(a)),want=Math.atan2(SUN.z,SUN.x);scene.backgroundRotation.y=scene.environmentRotation.y=-(want-cur)}
scene.environmentIntensity=1.1;scene.backgroundIntensity=1.2;
scene.fog=new THREE.FogExp2(0x9fb3c4,.000105);
const sun=new THREE.DirectionalLight(0xffedd0,4.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1536:2048);Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:1,far:420});sun.shadow.bias=-.0005;sun.shadow.normalBias=.12;scene.add(sun,sun.target);
const UP=new THREE.Vector3(0,1,0),std=o=>new THREE.MeshStandardMaterial(o),wait=ms=>new Promise(r=>setTimeout(r,ms));
const o=new THREE.Object3D(),a1=new THREE.Vector3(),a2=new THREE.Vector3(),cc=new THREE.Color();
const time={value:0},rects={value:[...Array(6)].map(()=>new THREE.Vector4(1e9,1e9,1e9,1e9))};
// world state: chunks loaded now, and the run they belong to
let run=null,O=null;const live=[];
const rgH=(i,j)=>{const k=4*(M3.clamp(j,0,RG.ny-1)*RG.nx+M3.clamp(i,0,RG.nx-1));return (rp[k]*256+rp[k+1])/100-20};
const rgAt=(x,z)=>{const gi=(x+O.E-RG.E)/RG.step,gj=(RG.N-O.N+z)/RG.step,i=Math.floor(gi),j=Math.floor(gj),u=gi-i,v=gj-j;return (rgH(i,j)*(1-u)+rgH(i+1,j)*u)*(1-v)+(rgH(i,j+1)*(1-u)+rgH(i+1,j+1)*u)*v};
const chunkAt=(x,z)=>live.find(c=>c.has(x,z)),ground=(x,z)=>{const c=chunkAt(x,z);return c?c.ground(x-c.ox,z-c.oz)+c.base:rgAt(x,z)};

// ---------- ground material
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08;}
vec3 paddock(vec2 p){float a=.22;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 c=p/vec2(260.,190.);c.x+=.5*floor(mod(floor(c.y),2.));vec2 i=floor(c);float k=h21(i+4.7);
 vec3 t=k<.42?vec3(1.):k<.62?vec3(1.13,1.10,1.02):k<.78?vec3(.84,.86,.80):k<.9?vec3(.80,.70,.60):vec3(.66,.76,.56);
 vec2 e=min(fract(c),1.-fract(c))*vec2(260.,190.);return t*mix(.8,1.,smoothstep(0.,3.,min(e.x,e.y)));}`;
function groundMat(far,C){const {light=null,htex=null,ftex=null,nx=1,ny=1,ox=0,oz=0,base=0}=C||{};const m=new THREE.MeshStandardMaterial({roughness:.96,metalness:0,side:THREE.FrontSide});m.customProgramCacheKey=()=>'ground'+far+!!ftex;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:TX.grass.map},tGn:{value:TX.grass.normalMap},tS:{value:TX.soil.map},tSn:{value:TX.soil.normalMap},tW:{value:TX.wall.map},tWn:{value:TX.wall.normalMap},tL:{value:light},tH:{value:htex},tF:{value:ftex},tFs:{value:C?.fsm||null},uSize:{value:new THREE.Vector2(nx,ny)},uO:{value:new THREE.Vector3(ox,base,oz)},uR:rects});
  s.vertexShader='varying vec3 vP;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vWN=normal;');
  s.fragmentShader=(far?'#define FAR\n':'')+(ftex?'#define FIELDS\n':'')+`varying vec3 vP;varying vec3 vWN;uniform sampler2D tG,tGn,tS,tSn,tW,tWn,tL,tH,tF,tFs;uniform vec2 uSize;uniform vec3 uO;uniform vec4 uR[6];vec3 gN;float gSun=1.,gAO=1.;\n${NOISE}\n`+s.fragmentShader
  .replace('#include <map_fragment>',`
   vec3 wn=normalize(vWN),vW=vP+uO;vec2 uv=vec2(vW.x,-vW.z);float cd=distance(cameraPosition,vW);
   #ifdef FAR
    for(int i=0;i<6;i++)if(vW.x>uR[i].x&&vW.x<uR[i].z&&vW.z>uR[i].y&&vW.z<uR[i].w)discard;float td=99.;
   #else
    vec2 lu=vec2(vP.x,uSize.y+vP.z)/uSize;vec4 L=texture2D(tL,lu);gSun=L.g;gAO=L.r;float td=texture2D(tH,lu).b*25.5;
   #endif
   float n1=fbm(uv/38.),n2=vn(uv/1.7)*.6+vn(uv/.45)*.4,fr=smoothstep(12.,110.,cd);
   vec2 rv=mat2(.829,-.559,.559,.829)*uv;float sw=smoothstep(.42,.58,vn(uv/1.9+31.)*.7+n2*.3);
   vec3 g=mix(texture2D(tG,uv/2.4).rgb,texture2D(tG,rv/3.1+.37).rgb,sw),gf=texture2D(tG,uv.yx/21.).rgb;g=mix(g,mix(gf,vec3(.142,.108,.058),.45),fr*.8);
   g*=mix(vec3(.92,.90,.86),vec3(1.22,1.17,1.02),smoothstep(.3,.7,n1))*vec3(1.62,1.68,1.86);
   g=mix(g,g*vec3(.86,.97,.80),smoothstep(.56,.72,fbm(uv/90.+9.))*.55);
   #if !defined(FIELDS)||defined(FAR)
   g*=mix(vec3(1.),paddock(uv),smoothstep(18.,32.,td));
   #endif
   vec3 so=texture2D(tS,uv/3.1).rgb;so=mix(so,texture2D(tS,uv.yx/17.).rgb,fr*.6)*vec3(1.10,1.08,1.06);so=mix(vec3(dot(so,vec3(.3,.55,.15))),so,.72);
   vec3 aw=pow(abs(wn),vec3(4.));aw.y=0.;aw/=aw.x+aw.z+1e-5;
   vec2 ux=vec2(vW.z,vW.y)/3.4,uz=vec2(vW.x,vW.y)/3.4;
   vec3 wl=texture2D(tW,ux).rgb*aw.x+texture2D(tW,uz).rgb*aw.z;vec3 wf=texture2D(tW,ux*.17).rgb*aw.x+texture2D(tW,uz*.17).rgb*aw.z;wl=mix(wl,wf,.35);wl=mix(vec3(dot(wl,vec3(.3,.55,.15))),wl,.68)*vec3(1.52,1.46,1.36);
   float band=vn(vec2(vW.y*1.1+vn(uv/14.)*2.,vn(uv/30.)*3.));wl*=mix(vec3(.80,.70,.62),vec3(1.16,1.12,1.06),band);
   float sl=1.-wn.y,ww=smoothstep(.13,.27,sl+(n2-.5)*.16+(n1-.5)*.12);
   float gw=1.-smoothstep(.0,.55,smoothstep(3.0,5.4,5.9-td+(n2-.5)*2.6));gw*=1.-.55*smoothstep(.62,.8,n2*.6+n1*.5);
   #if defined(FIELDS)&&!defined(FAR)
   vec2 fj=(vec2(vn(uv/1.3),vn(uv/1.3+40.))-.5)*.7;float fc=floor(texture2D(tF,(vec2(vP.x,uSize.y+vP.z)+fj)/uSize).r*8.5+.01),tn=(texture2D(tFs,vec2(vP.x,uSize.y+vP.z)/uSize).g*255.-128.)/52.*smoothstep(6.,16.,td);tn=clamp(tn,-1.3,1.1);g*=1.+tn*vec3(.40,.39,.35);g=mix(g,so*1.25,clamp(-tn-.4,0.,1.)*.4);float nb=.8+.4*n2;
   if(fc>.5&&fc<2.5){vec2 rd=fc<1.5?vec2(.9971,.0755):vec2(-.0843,.9964);float v=dot(uv,vec2(-rd.y,rd.x))/3.3,fw=clamp(1.3-fwidth(v)*1.6,0.,1.),st=smoothstep(.17,.30,abs(fract(v)-.5));vec3 a=mix(so*1.12,g*.75,.28),b=vec3(.052,.070,.022)*nb;g=mix(mix(b,a,.42),mix(b,a,st),fw)*mix(.82,1.15,fbm(uv/60.));ww=0.;}
   else if(fc>2.5&&fc<3.5){g=so*vec3(1.95,1.78,1.5);ww=0.;}else if(fc>3.5&&fc<4.5){g=vec3(.088,.086,.083)*(.75+.5*n2);ww=0.;}else if(fc>4.5&&fc<5.5){g=mix(so*vec3(1.6,1.5,1.32),g,smoothstep(.60,.74,n1*.6+n2*.4)*.7);}
   else if(fc>5.5&&fc<6.5){g=mix(so*1.05,g*.8,.3);}else if(fc>6.5)g*=vec3(1.16,1.14,1.06);
   #endif
   vec3 c=mix(so,g,gw);c=mix(c,wl,ww);
   #ifdef FAR
    c*=.96;if(vP.y<.6){c=vec3(.035,.085,.11);}
   #endif
   diffuseColor.rgb=c;
   vec2 a=mix(texture2D(tSn,uv/3.1).xy,texture2D(tGn,uv/2.4).xy,gw)*2.-1.;vec2 b1=texture2D(tWn,ux).xy*2.-1.,b2=texture2D(tWn,uz).xy*2.-1.;
   float fade=1.-smoothstep(25.,140.,cd);
   gN=normalize(wn+vec3(a.x,0.,-a.y)*1.1*(1.-ww)*fade+(vec3(0.,b1.y,b1.x)*aw.x+vec3(b2.x,b2.y,0.)*aw.z)*1.25*ww*mix(.35,1.,fade));`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   reflectedLight.directDiffuse*=gSun;reflectedLight.directSpecular*=gSun*.4;reflectedLight.indirectDiffuse*=gAO*gAO;reflectedLight.indirectSpecular*=gAO*.4;`)};return m}
const farMat=groundMat(true);let farMesh=null;
function buildFar(){if(farMesh){farMesh.geometry.dispose();scene.remove(farMesh)}const G={...RG,x0:RG.E-O.E,y0:RG.N-O.N},P=new Float32Array(G.nx*G.ny*3),N=new Float32Array(G.nx*G.ny*3),I=[];for(let j=0;j<G.ny;j++)for(let i=0;i<G.nx;i++){const k=(j*G.nx+i)*3,x=G.x0+i*G.step,z=-(G.y0-j*G.step);
  const inn=run.secs.some(c=>x>c.ox-40&&x<c.ox+c.D.nx+40&&z<c.oz+40&&z>c.oz-c.D.ny-40);P[k]=x;P[k+1]=rgH(i,j)-(inn?1.5:0);P[k+2]=z;const gx=(rgH(i+1,j)-rgH(i-1,j))/(2*G.step),gz=(rgH(i,j+1)-rgH(i,j-1))/(2*G.step),l=Math.hypot(gx,1,gz);N[k]=-gx/l;N[k+1]=1/l;N[k+2]=-gz/l;
  if(i<G.nx-1&&j<G.ny-1){const q=j*G.nx+i;I.push(q,q+G.nx,q+1,q+1,q+G.nx,q+G.nx+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);farMesh=new THREE.Mesh(g,farMat);scene.add(farMesh)}
const bal=std({...TX.ballast,roughness:.95,normalScale:new THREE.Vector2(1.6,1.6)});
const rm=std({map:rust,color:0xb79a88,roughness:.72,metalness:.35,side:THREE.DoubleSide}),head=std({color:0xb9b4ad,roughness:.24,metalness:1,side:THREE.DoubleSide});
// tidal river: small ripples over a dark bed, sky reflection from the environment map
const waterN=(()=>{const N=256,h=new Float32Array(N*N),r=rnd(8),W=[...Array(46)].map(()=>{const a=(r()-.5)*2.2+.5,f=2+(r()*r()*26|0);return [Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),r()*6.28,1/(f+3)]});for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const [a,b,p,m] of W)v+=Math.sin((a*x+b*y)/N*6.28318+p)*m;h[y*N+x]=v}const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],dy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x],q=2.2;d[4*i]=128-dx*127*q;d[4*i+1]=128-dy*127*q;d[4*i+2]=255;d[4*i+3]=255}const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(330,262);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t})();
const waterMat=std({color:0x39423a,roughness:.13,metalness:0,normalMap:waterN,normalScale:new THREE.Vector2(.26,.26),envMapIntensity:1.15});
// ---------- trees
const NV=3,NVIEW=8,CELL=phone?160:192,FAR=phone?70:95,la=leafAtlas();let scatter=[];
function leafMat(p){const m=std({map:la,color:p.leaf,vertexColors:true,alphaTest:.33,side:THREE.DoubleSide,roughness:.95,envMapIntensity:1.25});m.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz+=vec2(sin(uT*1.3+position.x*1.7+position.y),cos(uT*1.1+position.z*1.9))*.018*position.y*(1.-uv.y*0.);');
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.95,1.05,.55)*directionalLights[0].color*.07*pow(saturate(dot(-geometryViewDir,directionalLights[0].direction)),2.)*1.5;
   #endif`)};return m}
const vars=[];SPECIES.forEach((p,si)=>{const lm=leafMat(p),wm=std({...TX[p.bark],color:p.tint,roughness:.9});for(let v=0;v<NV;v++)vars.push({...grow(p,100*si+17*v+3),lm,wm,p,si})});
const atl=new THREE.WebGLRenderTarget(CELL*NVIEW,CELL*vars.length,{type:THREE.HalfFloatType,samples:phone?0:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
{const sc=new THREE.Scene();sc.environment=scene.environment;sc.environmentRotation.copy(scene.environmentRotation);sc.environmentIntensity=scene.environmentIntensity;
 const l=new THREE.DirectionalLight(sun.color,sun.intensity);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:90});l.shadow.normalBias=.1;sc.add(l,l.target);
 const c=new THREE.OrthographicCamera(-1,1,1,-1,.1,120);R.setRenderTarget(atl);R.setClearColor(0x5d6148,0);R.clear();R.autoClear=false;
 vars.forEach((v,i)=>{const h=v.p.h*1.22;v.size=h;const w=new THREE.Mesh(v.wood,v.wm),f=new THREE.Mesh(v.leaves,v.lm);for(const m of [w,f]){m.castShadow=m.receiveShadow=true;sc.add(m)}l.target.position.set(0,h*.45,0);l.position.copy(SUN).multiplyScalar(40).add(l.target.position);
  Object.assign(c,{left:-h/2,right:h/2,bottom:-h*.06,top:h*.94});c.updateProjectionMatrix();
  for(let a=0;a<NVIEW;a++){const t=a/NVIEW*6.28318;c.position.set(Math.sin(t)*50,0,Math.cos(t)*50);c.lookAt(0,0,0);atl.viewport.set(a*CELL,i*CELL,CELL,CELL);atl.scissor.copy(atl.viewport);atl.scissorTest=true;R.setRenderTarget(atl);R.render(sc,c)}
  sc.remove(w,f)});
 R.setRenderTarget(null);R.autoClear=true;l.dispose()}
const cap=60;vars.forEach(v=>{v.im=[new THREE.InstancedMesh(v.wood,v.wm,cap),new THREE.InstancedMesh(v.leaves,v.lm,cap)];for(const m of v.im){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m)}});
function buildScatter(){scatter=[];const r=rnd(12),cs=run.secs;for(let i=0;i<26000*cs.length&&scatter.length<(phone?2400:4200);i++){const q=cs[i%cs.length],a=r()*6.283,d=250+Math.pow(r(),1.6)*4200,x=q.ox+q.D.nx/2+Math.cos(a)*d*1.25,z=q.oz-q.D.ny/2+Math.sin(a)*d;if(cs.some(c=>x>c.ox-10&&x<c.ox+c.D.nx+10&&z<c.oz+10&&z>c.oz-c.D.ny-10))continue;
  const gi=(x+O.E-RG.E)/RG.step,gj=(RG.N-O.N+z)/RG.step;if(gi<1||gj<1||gi>RG.nx-2||gj>RG.ny-2)continue;const i0=gi|0,j0=gj|0,h=rgAt(x,z);if(h<4)continue;
  const lo=Math.min(rgH(i0-2,j0),rgH(i0+3,j0),rgH(i0,j0-2),rgH(i0,j0+3)),clump=Math.sin(x/170+Math.sin(z/230)*2)+Math.sin(z/140+Math.cos(x/310)*2);if(clump<.55&&h>lo+.3)continue;
  const k=h<lo+1?0:clump>1.4?3:r()<.5?1:2;scatter.push({v:k*NV+((r()*NV)|0),x,z,y:h-.3,s:.75+r()*.5,far:1})}}
const MAXT=12000;const bb=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
 const A=new THREE.InstancedBufferAttribute(new Float32Array(MAXT*4),4),B=new THREE.InstancedBufferAttribute(new Float32Array(MAXT),1);g.setAttribute('iP',A);g.setAttribute('iV',B);g.instanceCount=0;
 const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:null}}]),fog:true,alphaToCoverage:false,vertexShader:`attribute vec4 iP;attribute float iV;varying vec2 vU;\n#include <fog_pars_vertex>\nvoid main(){vec2 d=cameraPosition.xz-iP.xz;float a=atan(d.x,d.y);vec2 f=normalize(d);vec3 w=iP.xyz+vec3(f.y,0.,-f.x)*position.x*iP.w+vec3(0.,(position.y-.06)*iP.w,0.);
   float k=mod(floor(a/6.28318*${NVIEW}.+.5),${NVIEW}.);vU=(vec2(k,iV)+clamp(uv,.01,.99))/vec2(${NVIEW}.,${vars.length}.);vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`uniform sampler2D t;varying vec2 vU;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){vec4 c=texture2D(t,vU);if(c.a<.36)discard;gl_FragColor=vec4(c.rgb/max(c.a,.5)*1.12,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`});
 m.fragmentShader=m.fragmentShader.replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','#include <fog_fragment>\n#include <tonemapping_fragment>');
 m.uniforms.t.value=atl.texture;const q=new THREE.Mesh(g,m);q.frustumCulled=false;scene.add(q);return {g,A,B}})();
// soft ground shadow under distant trees
const dec=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'rgba(20,18,14,.62)');gr.addColorStop(.6,'rgba(20,18,14,.4)');gr.addColorStop(1,'rgba(20,18,14,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
 const q=new THREE.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);const m=new THREE.InstancedMesh(q,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),6000);m.frustumCulled=false;m.count=0;scene.add(m);return m})();
const lastB=new THREE.Vector3(1e9,0,0),mt=new THREE.Matrix4(),nn=new THREE.Vector3(),qq=new THREE.Quaternion(),sv=new THREE.Vector3();
function plant(){if(lastB.distanceToSquared(cam.position)<36)return;lastB.copy(cam.position);const cnt=vars.map(()=>0);let n=0,ds=0;
 for(const F of [...live.filter(c=>c.root.visible).map(c=>c.forest),scatter])for(const t of F){if(n>=MAXT)break;const d=Math.hypot(t.x-cam.position.x,t.z-cam.position.z);if(!t.far&&d<FAR&&cnt[t.v]<cap){mt.makeScale(t.s,t.s,t.s).setPosition(t.x,t.y,t.z);const k=cnt[t.v]++;vars[t.v].im[0].setMatrixAt(k,mt);vars[t.v].im[1].setMatrixAt(k,mt)}
  else{bb.A.setXYZW(n,t.x,t.y,t.z,vars[t.v].size*t.s);bb.B.setX(n++,t.v);if(!t.far&&ds<6000){const p=vars[t.v].p,w=p.h*t.s*.62,x=t.x-SUN.x*p.h*t.s*.62,z=t.z-SUN.z*p.h*t.s*.62;nn.set(ground(x-3,z)-ground(x+3,z),6,ground(x,z-3)-ground(x,z+3)).normalize();qq.setFromUnitVectors(UP,nn);dec.setMatrixAt(ds++,mt.compose(sv.set(x,ground(x,z)+.12,z),qq,nn.set(w*1.25,1,w)))}}}
 vars.forEach((v,i)=>v.im.forEach(m=>{m.count=cnt[i];m.instanceMatrix.needsUpdate=true}));bb.g.instanceCount=n;bb.A.needsUpdate=bb.B.needsUpdate=true;dec.count=ds;dec.instanceMatrix.needsUpdate=true}

// ==================== one section of line, built in small slices so it can load while the train is moving
async function buildChunk(C,calm){const {D,dir}=C,{nx,ny}=D,root=C.root=new THREE.Group(),bin=C.bin=[];root.position.set(C.ox,D.base,C.oz);root.visible=false;scene.add(root);let t0=performance.now();
const tick=async()=>{if(calm&&performance.now()-t0>6){await wait(12);t0=performance.now()}};
const [hp,light,fp]=await Promise.all([px(dir+'height.png'),tex(dir+'light',0,false),D.fields?px(dir+'fields.png'):null]);light.flipY=false;light.needsUpdate=true;await tick();
const Hm=new Float32Array(nx*ny),Ds=new Float32Array(nx*ny);for(let i=0;i<nx*ny;i++){Hm[i]=(hp[4*i]*256+hp[4*i+1])/200;Ds[i]=hp[4*i+2]/10;if(i%150000===0)await tick()}
const HC=(i,j)=>Hm[M3.clamp(j,0,ny-1)*nx+M3.clamp(i,0,nx-1)];
const samp=(A,x,z)=>{const i=M3.clamp(x-.5,0,nx-1.001),j=M3.clamp(ny+z-.5,0,ny-1.001),a=i|0,b=j|0,u=i-a,v=j-b,k=b*nx+a;return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+nx]*(1-u)+A[k+nx+1]*u)*v};
const ground=(x,z)=>samp(Hm,x,z);
C.ground=ground;C.base=D.base;C.nx=nx;C.ny=ny;C.light=light;
const ftex=C.ftex=fp&&new THREE.DataTexture(new Uint8Array(fp.buffer),nx,ny);if(ftex)ftex.needsUpdate=true;const fsm=C.fsm=ftex&&new THREE.DataTexture(ftex.image.data,nx,ny);if(fsm){fsm.minFilter=THREE.LinearMipmapLinearFilter;fsm.magFilter=THREE.LinearFilter;fsm.generateMipmaps=true;fsm.anisotropy=4;fsm.needsUpdate=true;bin.push(fsm)}const htex=C.htex=new THREE.DataTexture(new Uint8Array(hp.buffer),nx,ny);htex.needsUpdate=true;bin.push(light,htex);if(ftex)bin.push(ftex);

const gm=groundMat(false,C);
// tiles: full 1 m survey detail beside the track, coarser away from it
function tile(i0,j0,size,st){const n=size/st+1,W=n+2,P=new Float32Array(W*W*3),N=new Float32Array(W*W*3),I=[];
 for(let b=0;b<W;b++)for(let a=0;a<W;a++){const sk=a===0||b===0||a===W-1||b===W-1,i=Math.min(i0+M3.clamp(a-1,0,n-1)*st,nx-1),j=Math.min(j0+M3.clamp(b-1,0,n-1)*st,ny-1),k=(b*W+a)*3;
  P[k]=i===0?0:i===nx-1?nx:i+.5;P[k+1]=HC(i,j)-(sk?st*1.2:0);P[k+2]=j===0?-ny:j===ny-1?0:j+.5-ny;const s=st>2?2:1,gx=(HC(i+s,j)-HC(i-s,j))/(2*s),gz=(HC(i,j+s)-HC(i,j-s))/(2*s),l=Math.hypot(gx,1,gz);N[k]=-gx/l;N[k+1]=1/l;N[k+2]=-gz/l}
 for(let b=0;b<W-1;b++)for(let a=0;a<W-1;a++){const q=b*W+a;I.push(q,q+W,q+1,q+1,q+W,q+W+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);
 const m=new THREE.Mesh(g,gm);m.receiveShadow=true;m.castShadow=st===1;m.matrixAutoUpdate=false;root.add(m)}
const minD=(i0,j0,s)=>{let m=99;for(let j=j0;j<Math.min(j0+s,ny);j+=2)for(let i=i0;i<Math.min(i0+s,nx);i+=2)m=Math.min(m,Ds[j*nx+i]);return m};
for(let j=0;j<ny-1;j+=250)for(let i=0;i<nx-1;i+=250){await tick();if(minD(i,j,250)>25)tile(i,j,250,5);else for(let b=0;b<250&&j+b<ny-1;b+=50)for(let a=0;a<250;a+=50){await tick();const d=minD(i+a,j+b,50);tile(i+a,j+b,50,d<21?1:2)}}
const P=D.track.map(([x,y,z])=>new THREE.Vector3(x,z-D.base,-y)),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+P[i].distanceTo(P[i-1]));
const LEN=S[S.length-1];
function at(s,out=new THREE.Vector3()){s=M3.clamp(s,0,LEN);let a=0,b=S.length-1;while(b-a>1){const m=(a+b)>>1;S[m]>s?b=m:a=m}return out.lerpVectors(P[a],P[b],(s-S[a])/(S[b]-S[a]||1))}
const side=i=>new THREE.Vector3().subVectors(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)]).setY(0).normalize().cross(UP);
const sideAt=s=>new THREE.Vector3().subVectors(at(s+1),at(s-1)).setY(0).normalize().cross(UP);
function sweep(prof,mat,uvS=2,jit=0,sd=null){const k=prof.length,s0=sd?sd.a:0,s1=sd?sd.b:LEN,Q=sd?Math.ceil(s1-s0)+1:P.length*2-1,V=[],U=[],I=[],r=rnd(3);let w=[0];for(let j=1;j<k;j++)w.push(w[j-1]+Math.hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]));
 const v=new THREE.Vector3();for(let i=0;i<Q;i++){const s=s0+i*(s1-s0)/(Q-1),c=sd?.side?sd.side(s):sideAt(s);if(sd?.pos)sd.pos(s,v);else{at(s,v);if(sd)v.addScaledVector(c,sd.off(s))}if(sd)v.y+=sd.y||0;prof.forEach(([u,h],j)=>{const e=jit*(r()-.5)*(j===0||j===k-1?3:1);V.push(v.x+c.x*(u+e),v.y+h+jit*(r()-.5)*.35,v.z+c.z*(u+e));U.push(w[j]/uvS,s/uvS)})}
 for(let i=0;i<Q-1;i++)for(let j=0;j<k-1;j++){const a=i*k+j;I.push(a,a+1,a+k,a+1,a+k+1,a+k)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;root.add(m);return m}
function lay(sd){sweep([[-2.75,-.42],[-2.2,-.06],[-1.75,.22],[-1.45,.325],[-1.0,.335],[-.45,.33],[0,.325],[.45,.33],[1.0,.335],[1.45,.325],[1.75,.22],[2.2,-.06],[2.75,-.42]],bal,1.5,.09,sd);for(const c of [-.833,.833]){sweep([[c-.063,.372],[c-.063,.382],[c-.014,.40]],rm,.5,0,sd);sweep([[c-.0075,.40],[c-.0075,.468]],rm,.5,0,sd);sweep([[c-.032,.474],[c-.032,.498]],rm,.5,0,sd);sweep([[c-.031,.499],[c,.503],[c+.031,.499]],head,.5,0,sd);sweep([[c+.032,.498],[c+.032,.474]],rm,.5,0,sd);sweep([[c+.0075,.468],[c+.0075,.40]],rm,.5,0,sd);sweep([[c+.014,.40],[c+.063,.382],[c+.063,.372]],rm,.5,0,sd)}}
// station sidings (offset + = west); layout follows the 1925 plate, lengths estimated
const ss=x=>{x=M3.clamp(x,0,1);return x*x*(3-2*x)},ST=D.station,q0=z=>ST.s-z,sid=(ST?(ST.sid||[{a:q0(78),b:q0(-112),o0:0,o1:-3.96,t:38,r:1,y:-.012},{a:q0(40),b:q0(-91),o0:-3.96,o1:-10.6,t:42,r:0,y:-.024}]):[]).map(q=>({...q,off:s=>q.o0+(q.o1-q.o0)*Math.min(ss((s-q.a)/q.t),q.r?ss((q.b-s)/q.t):1)}));
await tick();if(D.bridge){lay({a:0,b:D.bridge[0]-.3,off:()=>0});await tick();lay({a:D.bridge[1]+.3,b:LEN,off:()=>0})}else lay(null);await tick();for(const q of sid){lay(q);await tick()}
// turntable lead: arc off the platform road, then straight across the table. u = distance from the points
const TT=LAYER==='1920s'&&ST?.tt||null;let tb=null;if(TT){const p0=at(TT.s),f=at(TT.s+4).sub(at(TT.s-4)).setY(0).normalize(),w=sideAt(TT.s),La=TT.R*TT.th;const pos=(u,v=new THREE.Vector3())=>{if(u<0)return at(TT.s+u,v);const a=Math.min(u,La)/TT.R,e=Math.max(0,u-La);return v.copy(p0).addScaledVector(f,TT.R*Math.sin(a)+e*Math.cos(TT.th)).addScaledVector(w,TT.R*(1-Math.cos(a))+e*Math.sin(TT.th))};
 const side=u=>pos(u+.5).sub(pos(u-.5)).setY(0).normalize().cross(UP);tb=C.tb={pos,side,s:C.s0+TT.s,Lc:La+TT.e,phase:0,ang:0,t:0};const q={a:.5,b:La+TT.e-TT.r-.14,y:-.018,off:()=>0,pos,side,sp:1};lay(q);sid.push(q)}
await tick();
{const g=new THREE.BoxGeometry(2.6,.14,.25,1,1,1),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<p.count;i++)Math.abs(n.getX(i))>.5?u.setXY(i,p.getZ(i),p.getY(i)):u.setXY(i,(p.getZ(i)+p.getY(i)*(Math.abs(n.getZ(i))>.5?1:0))/.75+.5,p.getX(i)/1.5+.5);
 const m=std({...TX.wood,roughness:.92}),pl=[];for(let i=0;i<Math.floor(LEN/.68);i++){const q=i*.68;if(!D.bridge||q<D.bridge[0]-.2||q>D.bridge[1]+.2)pl.push([q,null])}for(const q of sid)for(let s=q.a+(q.sp?15:9);s<q.b;s+=.72)pl.push([s,q]);const ns=pl.length,sl=new THREE.InstancedMesh(g,m,ns),r=rnd(9);
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n{vec2 q=vec2(float(gl_InstanceID%37)*.271,float(gl_InstanceID%53)*.393);vMapUv+=q;vNormalMapUv+=q;}')};
 for(let i=0;i<ns;i++){if(i%500===0)await tick();const q=pl[i][1],s=pl[i][0]+r()*.05;const c=q?.side?q.side(s):sideAt(s);q?.pos?q.pos(s,o.position):at(s,o.position);o.position.addScaledVector(c,(r()-.5)*.09+(q?q.off(s):0));o.position.y+=.302+r()*.012+(q?q.y:0);(q?.pos||at)(s+.5,a1);(q?.pos||at)(s-.5,a2);o.rotation.set(0,Math.atan2(a1.x-a2.x,a1.z-a2.z)+(r()-.5)*.03,(r()-.5)*.012);o.updateMatrix();sl.setMatrixAt(i,o.matrix);const b=.75+r()*.5;sl.setColorAt(i,cc.setRGB(b,b*(.95+r()*.05),b*(.9+r()*.08)))}
 sl.receiveShadow=true;root.add(sl);
 const jn=Math.floor(LEN/12.19),fp=new THREE.InstancedMesh(new THREE.BoxGeometry(.035,.062,.5),rm,jn*2);for(let i=0;i<jn*2;i++){const s=(i>>1)*12.19+5;at(s,o.position).addScaledVector(sideAt(s),i&1?.833:-.833);o.position.y+=.436;at(s+.5,a1);at(s-.5,a2);o.rotation.set(0,Math.atan2(a1.x-a2.x,a1.z-a2.z),0);o.updateMatrix();fp.setMatrixAt(i,o.matrix)}root.add(fp)}
// stand-in underbridge at the 12 m gap in the embankment
if(!ST){let s0=-1,s1=-1;for(let s=20;s<LEN-20;s++){const p=at(s);if(p.y-ground(p.x,p.z)>1.5){if(s0<0)s0=s;s1=s}}
 if(s0>0){const mid=(s0+s1)/2,L=s1-s0+5,b=new THREE.Group(),p=at(mid);at(mid+3,a1);at(mid-3,a2);b.position.copy(p);b.rotation.y=Math.atan2(a1.x-a2.x,a1.z-a2.z);
  const bx=(m,w,h,l,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;b.add(q)},st=std({map:rust,color:0x8d8078,roughness:.8,metalness:.3}),con=std({map:TX.wall.map,normalMap:TX.wall.normalMap,color:0xd8d2c8,roughness:.95});
  for(const x of [-2.1,2.1]){bx(st,.06,1.25,L,x,-.1,0);bx(st,.36,.05,L,x,.54,0);bx(st,.36,.05,L,x,-.74,0);for(let z=-L/2+.6;z<L/2;z+=1.4)bx(st,.3,1.2,.04,x,-.1,z)}bx(st,4.2,.12,L,0,-.3,0);
  const fall=p.y-ground(p.x,p.z)+1;for(const z of [-L/2,L/2])bx(con,5.6,fall,1.5,0,-.8-fall/2,z);root.add(b)}}


// ---------- boundary fences and telegraph line.
// Fence lines: offsets from the track measured on the 1949 aerials (crop and paddock edges). Post-and-wire with split timber posts, thin droppers between and stayed strainers: 1957 and 1966 photographs.
// Poles: single crossarm, slightly out of plumb; west side at Morphett Vale (1946), east side at Hackham (1966). Pole and post spacing are estimates.
await tick();
{const DF=D.fence||(D.station?{E:[[4,20],[ST.s-95,20],null,[ST.s+400,20],[LEN-3,20]],W:[[4,20],[ST.s-95,20],null,[ST.s-52,20],[LEN-3,20]]}:{E:[[4,20],[LEN-4,20]],W:[[4,20],[LEN-4,20]]}),PL=D.pole||[[25,D.station?ST.s-60:LEN-5,13.5]];
 const r=rnd(4),post=[],thin=[],str=[],stay=[],w=[],pole=[],pw=[],HW=[.2,.42,.65,.88,1.1];
 for(const [K,sg] of [['E',-1],['W',1]]){const T=DF[K];let seg=[];const runs=[];for(const q of [...T,null]){if(q)seg.push(q);else{if(seg.length>1)runs.push(seg);seg=[]}}
  for(const q of runs){const sa=q[0][0],sb=q[q.length-1][0];if(sb-sa<6)continue;const n=Math.max(2,Math.round((sb-sa)/2.75));let pr=null;for(let i=0;i<=n;i++){const s=sa+(sb-sa)*i/n;let k=0;while(k<q.length-2&&q[k+1][0]<s)k++;const f=ss((s-q[k][0])/Math.max(1,q[k+1][0]-q[k][0])),of=q[k][1]+(q[k+1][1]-q[k][1])*f,p=at(s).addScaledVector(sideAt(s),sg*of);
   if(p.x<1||p.x>nx-1||p.z>-.5||p.z<.5-ny){pr=null;continue}p.y=ground(p.x,p.z);const end=i===0||i===n;(end?str:i%2?thin:post).push(p);if(end){const e=at(s+(i?-2.1:2.1)).addScaledVector(sideAt(s),sg*of);e.y=ground(e.x,e.z);stay.push([p,e])}
   if(pr&&Math.abs(p.y-pr.y)<3)for(const h of HW)w.push(pr.x,pr.y+h,pr.z,p.x,p.y+h,p.z);pr=p}}}
 let pr=null;for(const [sa,sb,of,arms] of PL){const n=Math.max(sb>sa?1:0,Math.round((sb-sa)/60));if(sa>5&&PL.length>1&&D.station?.name==='morphett')pr=null;for(let i=0;i<=n;i++){const s=n?sa+(sb-sa)*i/n+(i&&i<n?(r()-.5)*7:0):sa,c=sideAt(s),p=at(s).addScaledVector(c,of);p.y=ground(p.x,p.z);const t=[(r()-.5)*.09,(r()-.5)*.07];if(sb>sa){pole.push([p,c,t]);if(arms===2)pole.push([p,c,t,1])}if(pr)for(const x of [-.6,-.36,.36,.6]){let l=null;for(let k=0;k<=8;k++){const t=k/8,q=new THREE.Vector3().lerpVectors(pr[0],p,t);q.addScaledVector(c,x);q.y+=6.42-4*.6*t*(1-t);if(l)pw.push(l.x,l.y,l.z,q.x,q.y,q.z);l=q}}pr=[p,c]}}
 const wm=std({...TX.wood,color:0xb3aca0,roughness:.95}),dk=std({...TX.wood,color:0x7d7164,roughness:.95}),im=(g,m,n)=>{const q=new THREE.InstancedMesh(g,m,n);q.castShadow=true;q.receiveShadow=true;q.frustumCulled=false;root.add(q);return q};
 const set=(m,L,y,tilt,sc)=>L.forEach((p,i)=>{o.position.copy(p);o.position.y+=y;o.rotation.set((r()-.5)*tilt,r()*6,(r()-.5)*tilt);const k=1+(r()-.5)*sc;o.scale.set(k,1+(r()-.5)*.12,k);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
 set(im(new THREE.CylinderGeometry(.065,.08,1.7,6),wm,post.length),post,.43,.13,.5);set(im(new THREE.CylinderGeometry(.017,.017,1.45,4),dk,thin.length),thin,.5,.1,.3);set(im(new THREE.CylinderGeometry(.11,.13,2,8),wm,str.length),str,.5,.04,.2);o.scale.set(1,1,1);
 {const m=im(new THREE.CylinderGeometry(.05,.05,1,6),wm,stay.length);stay.forEach(([p,e],i)=>{a1.copy(p);a1.y+=1.0;a2.copy(e);a2.y+=.02;o.position.addVectors(a1,a2).multiplyScalar(.5);const d=a1.sub(a2);o.quaternion.setFromUnitVectors(UP,d.clone().normalize());o.scale.set(1,d.length(),1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});o.scale.set(1,1,1)}
 const tp=im(new THREE.CylinderGeometry(.095,.14,7.4,9),dk,pole.length),ca=im(new THREE.BoxGeometry(1.45,.09,.09),dk,pole.length),ins=im(new THREE.CylinderGeometry(.035,.045,.13,7),std({color:0xe8e8e2,roughness:.2}),pole.length*4);
 pole.forEach(([p0,c,t,low],i)=>{const a=Math.atan2(-c.z,c.x),p=low?p0.clone().setY(p0.y-.62):p0;o.rotation.set(t[0],a,t[1]);o.position.set(p.x,p.y+3.0,p.z);o.updateMatrix();tp.setMatrixAt(i,o.matrix);o.rotation.set(0,a,t[1]);o.position.y=p.y+6.3;o.updateMatrix();ca.setMatrixAt(i,o.matrix);[-.6,-.36,.36,.6].forEach((x,k)=>{o.position.set(p.x+c.x*x,p.y+6.4,p.z+c.z*x);o.updateMatrix();ins.setMatrixAt(i*4+k,o.matrix)})});o.rotation.set(0,0,0);
 for(const [a,c,op] of [[w,0x6d6a66,.5],[pw,0x3a3a3a,.6]]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));root.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:c,transparent:true,opacity:op})))}}
await tick();

// ---------- Willunga station
let station=null;if(ST&&!['hackham','noarlunga','moana','pedler'].includes(ST.name)){const mv=ST.name==='morphett';const p=at(ST.s),x=sideAt(ST.s),z=new THREE.Vector3().crossVectors(x,UP),G0=new THREE.Group(),v=new THREE.Vector3();G0.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,UP,z));G0.position.copy(p);
 const a=mv?0:at(ST.s-30).y-at(ST.s+60).y;const tilt=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.atan2(a,90));G0.quaternion.multiply(tilt);G0.updateMatrixWorld(true);
 if(mv){station=buildMVStation(TX);G0.add(station);const yy=p.y+.55,W=buildWinery(TX);W.position.set(D.winery[0],yy,-D.winery[1]);W.rotation.y=.0846;root.add(W);await tick();const T=buildTown(D,TX,ground);await tick();for(const n of [11371,10186,9604,9063]){let b=0,bd=1e9;for(let s=0;s<LEN;s+=2){const d=Math.abs(-at(s).z-(n+6100000-D.N0));if(d<bd){bd=d;b=s}}const q=at(b),c=sideAt(b);T.userData.crossing(q,0,0,Math.atan2(-c.z,c.x));await tick()}T.userData.finish();root.add(T);if(!TT&&ST.tt){const T2=ST.tt,p0=at(T2.s),f=at(T2.s+4).sub(at(T2.s-4)).setY(0).normalize(),w=sideAt(T2.s),L=T2.R*Math.sin(T2.th)+T2.e*Math.cos(T2.th),W=T2.R*(1-Math.cos(T2.th))+T2.e*Math.sin(T2.th),q=buildPitRemains(TX,T2.r);q.position.copy(p0).addScaledVector(f,L).addScaledVector(w,W);C.pitAt=q.position.clone().add(root.position);root.add(q)}
  if(tb){const c=tb.pos(tb.Lc),a=tb.pos(tb.Lc+1).sub(c),q=buildTurntable(TX,TT.r);tb.c=c;tb.h=Math.atan2(a.x,a.z);tb.br=q.br;for(const g of [q.pit,q.br]){g.position.copy(c);g.rotation.y=tb.h;root.add(g)}}}
 else{station=buildStation(TX,(g,lx,lz)=>{v.set(lx,0,lz).applyMatrix4(G0.matrixWorld);return ground(v.x,v.z)-v.y});G0.add(station);const q=G0.worldToLocal(new THREE.Vector3(ST.pit[0],0,-ST.pit[1]).setY(p.y));station.userData.pit(q.x,q.z);station.userData.finish()}root.add(G0);station.w=(x,y,z)=>G0.localToWorld(new THREE.Vector3(x,y,z))}
if(ST?.name==='noarlunga'){const T=buildTown(D,TX,ground);await tick();for(const [sc,k] of D.cross){const q=at(sc),c=sideAt(sc);T.userData.crossing(q,0,0,Math.atan2(-c.z,c.x),!!k)}T.userData.finish();root.add(T);await tick();root.add(buildBridge(TX,at,sideAt,ground,...D.bridge,rm,head));await tick();root.add(buildNoarlunga(TX,at,sideAt,ground,ST));for(const y of D.korro)root.add(buildKorro(TX,at,sideAt,ground,y));
 const w=new THREE.Mesh(new THREE.PlaneGeometry(nx-4,ny-4).rotateX(-Math.PI/2),waterMat);w.position.set(nx/2,D.water-D.base,-ny/2);w.receiveShadow=true;root.add(w)}
if(ST?.name==='moana'||ST?.name==='pedler'){const T=buildTown(D,TX,ground);await tick();const fo=(K,x)=>{let q=null;for(const f of D.fence[K]){if(f&&q&&x>=q[0]&&x<=f[0])return q[1]+(f[1]-q[1])*(x-q[0])/(f[0]-q[0]);q=f}return 15};
 for(const [sc,k] of D.cross){const q=at(sc),c=sideAt(sc);T.userData.crossing(q,0,0,Math.atan2(-c.z,c.x),k===1);if(k!==1){const h=k===2?9:7;root.add(buildWings(TX,at,sideAt,ground,sc,fo('E',sc-h-1),fo('W',sc-h-1),h));await tick()}}T.userData.finish();root.add(T);await tick();
 if(D.over)root.add(buildOver(TX,at,sideAt,ground,D.over,D.base));if(ST.name==='moana')root.add(buildMoana(TX,at,sideAt,ground,ST));await tick();if(D.bridge)root.add(buildPedlerBridge(TX,at,sideAt,ground,...D.bridge,rm,head));if(D.rocks)root.add(buildRocks(TX,D.rocks,ground));await tick()}
if(ST?.name==='hackham'){const T=buildTown(D,TX,ground);await tick();for(const [sc,sk] of D.cross){const q=at(sc),c=sideAt(sc);T.userData.crossing(q,0,0,Math.atan2(-c.z,c.x)+sk*0,sk<.3)}T.userData.finish();root.add(T);root.add(buildHackham(TX,at,sideAt,ground,ST.p[0],ST.p[1]));for(const y of D.yetto)root.add(buildYetto(TX,at,sideAt,ground,y));for(const y of D.culv)root.add(buildCulvert(TX,at,sideAt,ground,y))}
await tick();
C.forest=[];{const r=rnd(77);let i=0;for(const [k,x,y,s] of D.trees){const v=k*NV+((r()*NV)|0),z=-y;C.forest.push({v,x:x+C.ox,z:z+C.oz,y:ground(x,z)-.08+D.base,s:s*(k===4?.9:1)});if(++i%300===0)await tick()}}
C.plants=[...buildGrass(C),...buildVines(C)];for(const q of C.plants){q.visible=false;scene.add(q)}
if(calm){root.visible=true;for(const q of C.plants)q.visible=true;const wasV=root;try{const tmp=new THREE.Scene();tmp.environment=scene.environment;tmp.fog=scene.fog;root.visible=true;await R.compileAsync(root,cam,scene)}catch(e){}root.visible=false;for(const q of C.plants)q.visible=false;await wait(20)}
root.visible=true;live.push(C);showRects();lastB.x=1e9}
function dropChunk(C){const i=live.indexOf(C);if(i>=0)live.splice(i,1);const keep=new Set([bal,rm,head,waterMat,...Object.values(TX).flatMap(q=>[q.map,q.normalMap]),rust]);C.root.traverse(q=>{q.geometry?.dispose();if(q.isInstancedMesh)q.dispose();for(const m of q.material?[].concat(q.material):[])if(!keep.has(m))m.dispose()});for(const q of C.plants||[]){scene.remove(q);q.geometry.dispose();q.material.dispose()}C.bin?.forEach(t=>t.dispose());scene.remove(C.root);C.root=C.plants=C.forest=C.light=C.htex=C.ftex=null;C.state=0;showRects()}
// the coarse hills are cut away exactly where detailed ground is loaded; a small overlap is kept on edges with no neighbour
function showRects(){rects.value.forEach((v,i)=>{const c=live[i];if(!c){v.set(1e9,1e9,1e9,1e9);return}const N=c.oz-c.ny,nb=z=>live.some(q=>q!==c&&(Math.abs(q.oz-z)<1||Math.abs(q.oz-q.ny-z)<1));v.set(c.ox+6,N+(nb(N)?0:6),c.ox+c.nx-6,c.oz-(nb(c.oz)?0:6))})}

// ---------- dry wallaby / spear grass tussocks, grown around the camera
const GR=phone?30:42;
function buildGrass(C){const {nx,ny,htex,light,ftex}=C,r=rnd(21),B=9,Pp=[],Nn=[],T=[],I=[];for(let b=0;b<B;b++){const a=r()*6.283,rr=r()*.07,l=.55+r()*.45,le=.12+r()*.42,w=.006+r()*.005,cx=Math.cos(a),cz=Math.sin(a),px=-cz,pz=cx,k=Pp.length/3;
  for(let q=0;q<3;q++){const t=q/2,h=l*t*(1-.18*t*le),f=rr+le*l*t*t,ww=w*(1-t*.55);for(const sg of (q<2?[-1,1]:[0])){Pp.push(cx*f+px*ww*sg,h,cz*f+pz*ww*sg);Nn.push(cx*.35,1,cz*.35);T.push(t,r())}}I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
 const n=phone?16000:42000,A=new Float32Array(n*4);for(let i=0;i<n*4;i++)A[i]=r();g.setAttribute('iO',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=n;
 const m=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});m.customProgramCacheKey=()=>'grass'+!!ftex;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tH:{value:htex},tL:{value:light},tF:{value:ftex},uT:time,uO:{value:new THREE.Vector3(C.ox,C.base,C.oz)},uN:{value:new THREE.Vector2(nx,ny)}});
  s.vertexShader=`attribute vec4 iO;uniform sampler2D tH,tL,tF;uniform vec3 uO;uniform vec2 uN;uniform float uT;varying vec3 vC;varying float vS;\n${NOISE}\nvec2 gh(ivec2 p){vec4 t=texelFetch(tH,clamp(p,ivec2(0),ivec2(uN)-1),0)*255.;return vec2((t.r*256.+t.g)/200.,t.b*.1);}\n`+s.vertexShader.replace('#include <begin_vertex>',`
   float R2=${(GR*2).toFixed(1)};vec2 c=mod(iO.xy*R2-cameraPosition.xz,R2)-R2*.5+cameraPosition.xz;vec2 g=vec2(c.x-uO.x-.5,c.y-uO.z+uN.y-.5),fg=fract(g);ivec2 ig=ivec2(floor(g));
   vec2 h0=gh(ig),h1=gh(ig+ivec2(1,0)),h2=gh(ig+ivec2(0,1)),h3=gh(ig+ivec2(1,1));vec2 hh=mix(mix(h0,h1,fg.x),mix(h2,h3,fg.x),fg.y);
   float st=max(abs(h1.x-h0.x),abs(h2.x-h0.x)),dc=length(c-cameraPosition.xz)/(R2*.5),den=fbm(c/7.);
   float k=(.24+iO.z*.46)*smoothstep(3.0,5.6,hh.y+(den-.5)*2.5)*(1.-smoothstep(.75,1.,dc))*(1.-smoothstep(.45,1.0,st+iO.w*.35))*smoothstep(.22,.55,den+iO.w*.25);
   ${ftex?'float fc=floor(texelFetch(tF,clamp(ig,ivec2(0),ivec2(uN)-1),0).r*8.5+.01);k*=fc<.5||fc>6.5?1.:fc<2.5?step(.9,iO.w)*.6:0.;':''}
   k*=step(-.5,g.x)*step(g.x,uN.x-.5)*step(-.5,g.y)*step(g.y,uN.y-.5);
   float an=iO.w*40.;vec3 q=position;q.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xz;q.xz+=uv.x*uv.x*.10*vec2(sin(uT*1.6+c.x*.35+c.y*.2),cos(uT*1.2+c.y*.4));q.xz*=1.+dc*1.6;
   vec3 transformed=vec3(c.x,hh.x-.02+uO.y,c.y)+q*k;
   vC=mix(vec3(.150,.115,.063),mix(vec3(.56,.47,.295),vec3(.45,.385,.235),iO.z),uv.x)*(.8+.45*uv.y)*mix(vec3(1.),vec3(.78,.98,.66),step(.88,iO.w));vS=texture2D(tL,vec2(c.x-uO.x,c.y-uO.z+uN.y)/uN).g;`);
  s.fragmentShader='varying vec3 vC;varying float vS;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=vS;reflectedLight.indirectDiffuse+=vC*vec3(.30,.34,.42)*(.4+.6*vS);')};
 const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.receiveShadow=true;return [q]}

// ---------- vineyards: low bush vines on the rows seen in the 1949 aerial, drawn around the camera
let vineTex=null;
function buildVines(C){const {nx,ny,htex,light,ftex}=C,out=[];if(!ftex)return out;const r=rnd(33),Pp=[],Nn=[],U=[],AC=[],I=[],vc=phone?9:15;const q=(a,b,c,d,n,u,k)=>{const i=Pp.length/3;Pp.push(...a,...b,...c,...d);for(let j=0;j<4;j++){Nn.push(...n);AC.push(k)}U.push(...u);I.push(i,i+1,i+2,i,i+2,i+3)};
 for(const t of [0,1.57]){const c=Math.cos(t)*.05,d=Math.sin(t)*.05;q([-c,-.1,-d],[c,-.1,d],[c*.7,.65,d*.7],[-c*.7,.65,-d*.7],[d*20,.2,-c*20],[0,0,0,0,0,0,0,0],-1)}
 for(let i=0;i<vc;i++){const a=r()*6.283,z=r()*2-1,s=Math.sqrt(1-z*z),x=Math.cos(a)*s*.62,y=.74+z*.36,w=Math.sin(a)*s*.42,sz=(phone?.72:.56)*(.8+r()*.5),b=r()*6.283,cx=Math.cos(b)*sz/2,cz=Math.sin(b)*sz/2,tx=(r()-.5)*sz*.8,tz=(r()-.5)*sz*.8;q([x-cx+tx,y-sz/2,w-cz+tz],[x+cx+tx,y-sz/2,w+cz+tz],[x+cx,y+sz/2,w+cz],[x-cx,y+sz/2,w-cz],[x*.55,1,w*.7],[0,0,1,0,1,1,0,1],.62+.38*(z*.5+.5)+r()*.14)}
 const vt=vineTex||=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),q=rnd(71);for(let i=0;i<120;i++){const a=q()*6.283,d=Math.sqrt(q())*195,x=256+Math.cos(a)*d,y=256+Math.sin(a)*d,z=24+q()*24,b=95+q()*95+i*.35;g.save();g.translate(x,y);g.rotate(q()*6.283);g.fillStyle=`rgb(${b*.98|0},${b*1.12|0},${b*.62|0})`;g.beginPath();for(let k=0;k<=40;k++){const t=k/40*6.283,rr=z*(.70+.20*Math.cos(5*t)+.07*Math.cos(17*t))*(Math.abs(t-3.1416)<.25?.5:1);g.lineTo(Math.cos(t)*rr,Math.sin(t)*rr)}g.fill();g.strokeStyle='rgba(225,235,170,.35)';g.lineWidth=1.2;for(let k=-2;k<3;k++){const t=k*1.2566;g.beginPath();g.moveTo(-z*.35,0);g.lineTo(Math.cos(t)*z*.8,Math.sin(t)*z*.8);g.stroke()}g.restore()}
  const im=g.getImageData(0,0,512,512),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=120;d[i+1]=138;d[i+2]=76}const t=new THREE.DataTexture(new Uint8Array(d.buffer),512,512);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})();
 const N=phone?46:74,M=Math.round(N*2/3.3),VR=N;
 for(const cl of [1,2]){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aC',new THREE.Float32BufferAttribute(AC,1));g.setIndex(I);
  const ij=new Float32Array(N*M*2);let k=0;for(let i=0;i<N;i++)for(let j=0;j<M;j++){ij[k++]=i-N/2;ij[k++]=j-(M>>1)}g.setAttribute('ij',new THREE.InstancedBufferAttribute(ij,2));g.instanceCount=N*M;
  const m=new THREE.MeshLambertMaterial({map:vt,alphaTest:.33,side:THREE.DoubleSide}),rd=cl===1?[.9971,-.0755]:[-.0843,-.9964];m.customProgramCacheKey=()=>'vine'+cl;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tH:{value:htex},tL:{value:light},tF:{value:ftex},uT:time,uO:{value:new THREE.Vector3(C.ox,C.base,C.oz)},uN:{value:new THREE.Vector2(nx,ny)}});
   s.vertexShader=`attribute vec2 ij;attribute float aC;uniform sampler2D tH,tL,tF;uniform vec3 uO;uniform vec2 uN;uniform float uT;varying float vA;varying float vS;varying float vR;\n${NOISE}\n`+s.vertexShader.replace('#include <begin_vertex>',`
    vec2 rd=vec2(${rd[0]},${rd[1]}),cd=vec2(-rd.y,rd.x);${cl===1?'':'cd=vec2(rd.y,-rd.x);'}
    vec2 id=floor(vec2(dot(cameraPosition.xz,rd)/2.0,dot(cameraPosition.xz,cd)/3.3))+ij;float h=h21(id*.137+3.1),h2=h21(id*.291+8.);vec2 c=rd*(id.x+.5+(h-.5)*.2)*2.0+cd*(id.y+${cl===1?'0.5':'0.5'})*3.3;
    ivec2 p=ivec2(floor(c.x-uO.x),floor(c.y-uO.z+uN.y));bool ok=p.x>=0&&p.y>=0&&p.x<int(uN.x)&&p.y<int(uN.y);float fc=ok?floor(texelFetch(tF,p,0).r*8.5+.01):0.;vec4 t=texelFetch(tH,p,0)*255.;float hy=(t.r*256.+t.g)/200.;
    float dc=length(c-cameraPosition.xz)/${VR}.0,k=(fc==${cl}.&&h2>.03?1.:0.)*(.8+h*.42)*(1.-smoothstep(.86,1.,dc));float an=h2*6.28;vec3 q=position;q.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xz;q.xz+=step(0.,aC)*q.y*.02*vec2(sin(uT*1.4+c.x),cos(uT*1.1+c.y));vec3 transformed=vec3(c.x,hy-.03+uO.y,c.y)+q*k;
    vA=aC;vR=h;vS=texelFetch(tL,ivec2(p/1),0).g;`);
   s.fragmentShader='varying float vA;varying float vS;varying float vR;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vA<0.){diffuseColor=vec4(.07,.05,.035,1.);}else{vec4 tx=texture2D(map,vMapUv);diffuseColor=vec4(tx.rgb*mix(vec3(.24,.34,.17),vec3(.34,.43,.21),vR)*vA,tx.a);}').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=vS;')};
  const v=new THREE.Mesh(g,m);v.frustumCulled=false;v.receiveShadow=true;out.push(v)}return out}


// ---------- the run: one track and one distance scale through all its sections
let P=[],S=[0],LEN=0,tb=null;
function at(s,out=new THREE.Vector3()){s=M3.clamp(s,0,LEN);let a=0,b=S.length-1;while(b-a>1){const m=(a+b)>>1;S[m]>s?b=m:a=m}return out.lerpVectors(P[a],P[b],(s-S[a])/(S[b]-S[a]||1))}
const sideAt=s=>new THREE.Vector3().subVectors(at(s+1),at(s-1)).setY(0).normalize().cross(UP);
const secs={};
async function openRun(id){const ids=RUNS.find(r=>r.includes(id));if(run?.ids===ids)return;for(const c of [...live])dropChunk(c);gen++;
 const cs=await Promise.all(ids.map(async k=>secs[k]||(secs[k]={id:k,...SEC[k],D:await (await fetch(SEC[k].dir+'scene.json')).json(),state:0})));for(const c of cs){c.D.E0??=c.E0;c.D.N0??=c.N0}
 O={E:cs[0].D.E0,N:cs[0].D.N0};run={ids,secs:cs};P=[];S=[0];tb=null;
 for(const c of cs){c.ox=c.D.E0-O.E;c.oz=O.N-c.D.N0;c.has=(x,z)=>x>=c.ox&&x<=c.ox+c.D.nx&&z<=c.oz&&z>=c.oz-c.D.ny;c.s0=P.length?S[S.length-1]:0;c.D.track.forEach(([x,y,z],i)=>{if(P.length&&i===0)return;const p=new THREE.Vector3(x+c.ox,z,-y+c.oz);if(P.length)S.push(S[S.length-1]+P[P.length-1].distanceTo(p));P.push(p)});c.s1=S[S.length-1]}
 LEN=S[S.length-1];buildFar();buildScatter()}
let gen=0,busy=null;
const need=(c,s)=>Math.max(c.s0-s,s-c.s1,0);
async function load(c,calm){if(c.state)return c.job;c.state=1;const g0=gen;c.job=buildChunk(c,calm).then(()=>{c.state=2;if(g0!==gen){dropChunk(c);return}if(c.tb){const p=c.tb.pos,q=c.root.position;tb={...c.tb,pos:(u,v=new THREE.Vector3())=>p(u,v).add(q),c:c.tb.c.clone().add(q)}}});return c.job}
// keep the sections ahead of and behind the train loaded, one at a time, long before they are reached
const AHEAD=phone?1300:4000,BEHIND=AHEAD+900;
function stream(){if(!run||busy)return;const f=s,c=run.secs.filter(c=>!c.state&&Math.min(need(c,f),need(c,f-total()))<AHEAD).sort((a,b)=>need(a,f)-need(b,f))[0];if(c){busy=load(c,true).catch(e=>console.error(e)).finally(()=>{busy=null});return}for(const c of [...live])if(Math.min(need(c,f),need(c,f-total()))>BEHIND)dropChunk(c)}

// ---------- trains
const M=(c,r=.6,m=.2)=>std({color:c,roughness:r,metalness:m});
const black=M(0x1b1c1e,.38,.55),red=M(0x7a1f1a,.45),maroon=M(0x5c1d1a,.4),cream=M(0xd8c9a0,.5),roof=M(0x6a6b69,.8,0),glass=M(0x11181c,.06,.3),brass=M(0xb8923a,.3,.9);
const add=(g,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const box=(g,m,w,h,l,y,z,x=0)=>add(g,new THREE.BoxGeometry(w,h,l),m,x,y,z);
const cyl=(g,m,r,l,y,z,axis='z',x=0)=>{const q=add(g,new THREE.CylinderGeometry(r,r,l,28),m,x,y,z);if(axis==='z')q.rotation.x=Math.PI/2;if(axis==='x')q.rotation.z=Math.PI/2;return q};
let wheels=[];
function wheel(g,r,z,mat){for(const x of [-.85,.85]){const w=new THREE.Group();w.position.set(x,.5+r,z);cyl(w,black,r,.13,0,0,'x');box(w,mat,.16,r*1.7,.09,0,0);box(w,mat,.16,.09,r*1.7,0,0);w.userData.r=r;g.add(w);wheels.push(w)}}
const rx=buildRx('228'),cars=[buildCar('432'),buildCar('423',true),buildCar('434')];
const brill=buildBrill('42');
let train=[],kind=0,engine,s=90,v=0,notch=0,dir=1,braking=false,flip=false,spur=false;
const rail=(s,out=new THREE.Vector3())=>spur&&s>tb.s?tb.pos(s-tb.s,out):at(s,out);
function makeTrain(){train.forEach(q=>scene.remove(q.g));wheels=[];train=kind?[brill]:[rx.loco,rx.tender,...cars];train.forEach(q=>scene.add(q.g));engine=train[0];if(kind)wheels.push(...brill.wheels);else wheels.push(...rx.wheels,...cars.flatMap(c=>c.wheels));place()}
const total=()=>train.reduce((a,c)=>a+c.len+(c.gap??.6),0);
function place(){let front=s;const f=new THREE.Vector3(),b=new THREE.Vector3();for(const c of train){const mid=front-c.len/2;rail(mid+c.bog,f);rail(mid-c.bog,b);if(flip){const t=f.clone();f.copy(b);b.copy(t)}c.g.position.addVectors(f,b).multiplyScalar(.5);c.g.lookAt(f.x-b.x+c.g.position.x,f.y-b.y+c.g.position.y,f.z-b.z+c.g.position.z);front-=c.len+(c.gap??.6)}if(tb?.phase===2)engine.g.rotateY(tb.ang)}
const puffs=[];{const tx=document.createElement('canvas');tx.width=tx.height=128;const c=tx.getContext('2d'),r=rnd(2);for(let i=0;i<26;i++){const x=64+(r()-.5)*62,y=64+(r()-.5)*62,q=14+r()*22,gr=c.createRadialGradient(x,y,0,x,y,q),b=205+r()*50|0;gr.addColorStop(0,`rgba(${b},${b},${b},.30)`);gr.addColorStop(1,`rgba(${b},${b},${b},0)`);c.fillStyle=gr;c.fillRect(0,0,128,128)}const m=new THREE.CanvasTexture(tx);m.colorSpace=THREE.SRGBColorSpace;
 for(let i=0;i<70;i++){const p=new THREE.Sprite(new THREE.SpriteMaterial({map:m,color:0xb9b9bb,transparent:true,depthWrite:false,opacity:0,rotation:r()*6}));p.userData.a=9;scene.add(p);puffs.push(p)}}
let pi=0,pt=0;function smoke(dt){pt-=dt;if(kind===0&&pt<0){pt=.34-Math.min(Math.abs(v)/80,.24);const p=puffs[pi++%puffs.length];engine.g.updateMatrixWorld();p.position.set(...rx.chimney).applyMatrix4(engine.g.matrixWorld);p.userData.a=0}
 for(const p of puffs){const a=p.userData.a+=dt;if(a>4.5){p.visible=false;continue}p.visible=true;p.position.y+=dt*(2.4-a*.4);p.position.x+=dt*.9;p.material.rotation+=dt*.15;p.scale.setScalar(1+a*2.3);p.material.opacity=(kind?0:.7)*(1-a/4.5)}}

// railcar turning: 1 runs on, 2 turns, 3 runs off. The car keeps its own front, so afterwards it faces the other way
const ez=x=>x*x*(3-2*x);
function turning(dt){const L=brill.len,on=tb.s+tb.Lc+L/2,off=tb.s-6;tb.t+=dt;
 if(tb.phase===1||tb.phase===3){const goal=tb.phase===1?on:off,d=goal-s,sg=Math.sign(d),vm=Math.min(3.4,Math.sqrt(2*.35*Math.abs(d))+.06);v+=M3.clamp(sg*vm-v,-.6*dt,.45*dt*1.4);v=sg*Math.min(Math.abs(v),vm);const st=v*dt;if(Math.abs(d)<=Math.abs(st)+.004){s=goal;v=0;if(tb.phase===1){tb.phase=2;tb.t=0}else{tb.phase=0;spur=false;dir=flip?-1:1;notch=0;resetView();return}}else s+=st;for(const w of wheels)w.rotation.x+=v*dt/w.userData.r*(flip?-1:1)}
 else if(tb.phase===2){const x=M3.clamp((tb.t-1.2)/26,0,1);tb.ang=ez(x)*Math.PI;tb.br.rotation.y=tb.h+tb.ang;if(tb.t>28.4){flip=!flip;tb.ang=0;tb.br.rotation.y=tb.h;tb.phase=3;tb.t=0}}}
function startTurn(){if(!tb||tb.phase)return;if(!kind){kind=1;makeTrain()}if(Math.abs(s-tb.s)>90||s>tb.s-1)s=tb.s-14;v=0;notch=0;braking=false;spur=true;tb.phase=1;tb.t=0;view=0;resetView();const w=sideAt(tb.s),p=innerWidth<innerHeight?1.45:1;cam.position.copy(tb.c).addScaledVector(w,15*p).addScaledVector(tb.pos(tb.Lc+1).sub(tb.c).setY(0),15*p);cam.position.y=tb.c.y+7.5*p;ctl.target.copy(tb.c);ctl.target.y+=1.6}

// ---------- cameras
const ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.51;ctl.maxDistance=2500;ctl.minDistance=5;
const VIEWS=['Follow','Cab','Trackside','Free'];let view=0,fixed=null,hold=false;const last=new THREE.Vector3(),tgt=new THREE.Vector3(),look=new THREE.Vector3();
function resetView(){ctl.enabled=view===0||view===3;cam.fov=view===1?68:52;cam.updateProjectionMatrix();fixed=null;
 if(view===0){const nose=flip?s-total()+10:s-10,sg=flip?-1:1;at(nose,tgt);tgt.y+=2.4;at(nose+40*sg,look);const d=look.sub(at(nose)).setY(0).normalize(),p=innerWidth<innerHeight?1.35:1;cam.position.copy(tgt).addScaledVector(d,27*p).addScaledVector(d.clone().cross(UP),7.5*p*sg);cam.position.y=tgt.y+2.6*p;ctl.target.copy(tgt);at(s-Math.min(total()/2,14),last);last.y+=2.4;const k=last.clone().sub(tgt);ctl.target.add(k);cam.position.add(k)}
 if(view===3){ctl.target.copy(at(s));cam.position.copy(ctl.target).add(new THREE.Vector3(70,55,90))}}
function camera(){
 if(tb?.phase&&view===0){rail(s-total()/2,tgt);tgt.y+=1.6;ctl.target.lerp(tgt,.03)}
 else if(view===0){at(s-Math.min(total()/2,14),tgt);tgt.y+=2.4;cam.position.add(look.subVectors(tgt,last));ctl.target.add(look);last.copy(tgt)}
 if(view===1){engine.g.updateMatrixWorld();kind?cam.position.set(.72,3.0,7.35):cam.position.set(1.62,3.28,-2.65);cam.position.applyMatrix4(engine.g.matrixWorld);if(tb?.phase||flip!==(dir<0))look.set(.72,1.4,60).applyMatrix4(engine.g.matrixWorld);else{at(dir>0?s+45:s-total()-45,look);look.y+=2}cam.lookAt(look)}
 if(view===2){if(!fixed||Math.abs(fixed.s-s)>110){const q=M3.clamp(s+dir*62,0,LEN),p=at(q),e=[4,-4].map(k=>p.clone().addScaledVector(sideAt(q),k)).sort((a,b)=>ground(a.x,a.z)-ground(b.x,b.z)),c=e[0];c.y=Math.max(ground(c.x,c.z),p.y)+1.7;fixed={s:q,p:c}}cam.position.copy(fixed.p);at(s-8,look);look.y+=2.4;cam.lookAt(look)}
 if(view===0||view===3){ctl.update();const g=ground(cam.position.x,cam.position.z)+1.1;if(cam.position.y<g)cam.position.y=g}}
const act={tt:startTurn,up:()=>{notch=Math.min(notch+1,5);braking=false},dn:()=>{notch=Math.max(notch-1,0)},brk:()=>{notch=0;braking=true},rev:()=>{if(!tb?.phase&&Math.abs(v)<.3){dir*=-1;fixed=null}},cam:()=>{view=(view+1)%4;resetView()},trn:()=>{if(tb?.phase){tb.phase=0;tb.ang=0;tb.br.rotation.y=tb.h;spur=false;s=tb.s-6;v=0}flip=false;dir=1;kind^=1;makeTrain();s=Math.max(s,total()+2);place();resetView()}};
for(const k of ['up','dn','brk','rev','cam','tt'])$(k)?.addEventListener('click',()=>{act[k]();ui()});
const KEYS={KeyW:'up',ArrowUp:'up',KeyS:'dn',ArrowDown:'dn',Space:'brk',KeyR:'rev',KeyC:'cam',KeyT:'trn',KeyB:'tt'};
addEventListener('keydown',e=>{const k=KEYS[e.code];if(k&&run&&(k!=='tt'||tb)){if(e.target.closest?.('#drawer')&&e.code==='Space')return;e.preventDefault();act[k]();ui()}});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
const dyn=new Dynamics(),h1=new THREE.Vector3(),h2=new THREE.Vector3(),h3=new THREE.Vector3();
// grade is the height difference between the two ends of the train; curve from its direction change
function sim(dt){if(tb?.phase){notch=0;turning(dt);return}const L=total(),f=at(s,h1),r=at(s-L,h2),grade=(f.y-r.y)/L,m=at(s-L/2,h3),ax=f.x-m.x,az=f.z-m.z,bx=m.x-r.x,bz=m.z-r.z,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1,curve=Math.abs(ax*bz-az*bx)/(la*lb)/(L/2);
 v=dyn.step(dt,kind,kind?0:cars.length,{v,dir,notch,braking},grade,curve);
 s+=v*dt;const lo=L+1,hi=LEN-1;if(s<lo){s=lo;v=0;notch=0;braking=true}if(s>hi){s=hi;v=0;notch=0;braking=true}for(const w of wheels)w.rotation.x+=v*dt/w.userData.r*(flip?-1:1);if(!kind)rx.motion()}
let prev=performance.now(),fc=0,ft=0,dpr=R.getPixelRatio();
function frame(now){const raw=(now-prev)/1000,dt=Math.min(raw,.4);prev=now;time.value+=dt;for(let q=dt;q>1e-4;q-=1/60)sim(Math.min(q,1/60));place();smoke(dt);if(!hold)camera();plant();
 const c=rail(s);const tx=170/sun.shadow.mapSize.x;c.x=Math.round(c.x/tx)*tx;c.z=Math.round(c.z/tx)*tx;sun.target.position.copy(c);sun.position.copy(c).addScaledVector(SUN,200);waterN.offset.set(time.value*.012%1,time.value*.019%1);for(const c of live)for(const q of c.plants){const x=cam.position.x-c.ox,z=cam.position.z-c.oz;q.visible=x>-80&&x<c.nx+80&&z<80&&z>-c.ny-80}R.render(scene,cam);
 // keep it smooth on slower phones by easing resolution down
 fc++;ft+=raw;if(ft>3){const f=fc/ft;fc=ft=0;if(f<26&&dpr>.85&&!hold){dpr=Math.max(.85,dpr*.85);R.setPixelRatio(dpr)}}
 $('spd').textContent=Math.round(Math.abs(v)*3.6);status()}

// ---------- places, menu and status
const PL=[
 {n:'Hallett Cove',mi:13.36},{n:'Reynella',mi:17.52},{n:'Coorara',mi:19.09},
 {n:'Morphett Vale',mi:19.98,sec:'morphett',s:c=>c.D.station.start-12,t:'Station, Emu Wines, township'},
 {n:'Yetto',mi:20.54,sec:'hackham',s:c=>c.D.yetto[0]+9,t:'Ground-level stop, Doctors Road'},
 {n:'Hackham crossing',mi:21.35,sec:'hackham',s:c=>c.D.cross[1][0]-14,t:'South Road level crossing',minor:1},
 {n:'Hackham',mi:21.43,sec:'hackham',s:c=>c.D.station.p[1]-3,t:'Station platform and pines'},
 {n:'Korro',sec:'noarlunga',s:c=>c.D.korro[0]+16,t:'Ground-level stop'},
 {n:'Onkaparinga bridge',sec:'noarlunga',s:c=>c.D.bridge[1]-4,t:'1930 girder bridge over the river',minor:1},
 {n:'Noarlunga',mi:24.21,sec:'noarlunga',s:c=>c.D.station.p[0]+66,t:'Station, siding and stock ramp'},
 {n:'Seaford Road bridge',sec:'moana',s:c=>c.D.over.s-30,t:'Road over the railway cutting',minor:1},
 {n:'Moana',mi:25.5,sec:'moana',s:c=>c.D.station.p[1]-3,t:'Timber platform and road crossing'},
 {n:'South Road crossing',sec:'pedler',s:c=>c.D.cross[1][0]-24,t:'Level crossing before the deep cutting',minor:1},
 {n:'Pedler Creek',sec:'pedler',s:c=>c.D.bridge[1]-2,t:'Steel bridge and rocky creek'},
 {n:'McLaren Vale',mi:30.18},
 {n:'Willunga',mi:34.18,sec:'willunga',s:c=>c.D.station.s+22,t:'Terminus station and yard'}];
const drawer=$('drawer'),fade=$('fade');let going=false,here=null;
const posOf=p=>{const c=run?.secs.find(c=>c.id===p.sec);if(!c)return null;const q=p.s(c);return c.s0+(q??total()+20)};
async function go(p){if(going)return;going=true;openMenu(false);fade.textContent=p.n;fade.classList.add('on');await wait(260);
 try{v=0;notch=0;braking=true;dyn.b=1;dyn.f=0;dir=1;flip=false;if(tb?.phase){tb.phase=0;spur=false}spur=false;
  const other=run?.ids!==RUNS.find(r=>r.includes(p.sec));if(other&&busy)await busy.catch(()=>{});await openRun(p.sec);const c=run.secs.find(c=>c.id===p.sec);if(!train.length)makeTrain();s=Math.max(posOf(p),total()+2);
  if(c.state===1)await c.job;else if(!c.state)await load(c,false);
  // the train may stand across a joint: load whatever is under it too
  for(const q of run.secs)if(!q.state&&(need(q,s)<160||need(q,s-total())<160)){if(busy)await busy;await load(q,false)}
  place();resetView();lastB.x=1e9;here=null;ui()}
 catch(e){console.error(e);fade.textContent='Could not load '+p.n+'. Check your connection and try again.';await wait(2500)}
 fade.classList.remove('on');going=false}
function openMenu(on){drawer.classList.toggle('on',on);drawer.inert=!on;$('menu').setAttribute('aria-expanded',on);if(on){ui();(drawer.querySelector('[aria-current]')||$('shut')).focus({preventScroll:true})}else if(document.activeElement&&drawer.contains(document.activeElement))$('menu').focus()}
$('menu').addEventListener('click',()=>openMenu(!drawer.classList.contains('on')));$('shut').addEventListener('click',()=>openMenu(false));$('veil').addEventListener('click',()=>openMenu(false));
addEventListener('keydown',e=>{if(e.code==='Escape')openMenu(false);if(e.code==='KeyM')openMenu(!drawer.classList.contains('on'))});
const list=$('places');PL.forEach(p=>{const b=document.createElement('button');b.innerHTML='<i></i><span><b></b><small></small></span>';b.querySelector('b').textContent=p.n;b.querySelector('small').textContent=p.sec?p.t:'Not built yet';if(p.minor)b.classList.add('minor');if(p.sec)b.addEventListener('click',()=>go(p));else b.disabled=true;p.b=b;list.append(b)});
// solid line on the map where the track is continuous
{let pr=null;for(const p of PL){const r=p.sec&&RUNS.findIndex(q=>q.includes(p.sec));if(p.sec&&pr===r)p.b.classList.add('joined');pr=p.sec?r:null}}
document.querySelectorAll('[data-train]').forEach(b=>b.addEventListener('click',()=>{if(+b.dataset.train!==kind)act.trn();ui()}));
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=+b.dataset.view;resetView();ui();if(innerWidth<700)openMenu(false)}));
// always-visible route strip, true to scale by the 1936 mileages
const MI0=13.36,MI1=34.18,BUILT=[[18.98,28.21],[33.05,34.35]],ypc=m=>M3.clamp((m-MI0)/(MI1-MI0)*100,0,100);
function mileOf(x){const a=PL.filter(p=>p.mi&&p.sec&&posOf(p)!==null).map(p=>[posOf(p),p.mi]);let i=a.findIndex(q=>q[0]>x);if(i<=0){const e=i?a[a.length-1]:a[0];return e[1]+(x-e[0])/1609.34}const [p,q]=[a[i-1],a[i]];return p[1]+(x-p[0])/(q[0]-p[0])*(q[1]-p[1])}
const strip=$('rail'),dot=document.createElement('b');dot.id='dot';{const add=(t,c,m)=>{const e=document.createElement(t);e.className=c;e.style.top=ypc(m)+'%';strip.append(e);return e};
 for(const [a,b] of BUILT)add('b','on',a).style.height=ypc(b)-ypc(a)+'%';for(const p of PL)if(p.mi&&!p.minor)add('i',p.sec?'':'no',p.mi);add('span','',MI0).textContent='Hallett Cove';add('span','',MI1).textContent='Willunga';strip.append(dot)}
$('strip').addEventListener('click',()=>openMenu(true));
// gradient under the train, as seen in the direction it is set to run
let grS='';function gradient(){const L=total(),g=tb?.phase?0:(at(s).y-at(s-L).y)/L*dir,n=Math.abs(g)>.001?1/Math.abs(g):0,r=n<100?Math.round(n):Math.round(n/10)*10,t=n?`${g>0?'Uphill':'Downhill'} 1 in ${r} (${(Math.abs(g)*100).toFixed(1)}%)`:'Level';if(t===grS)return;grS=t;$('grt').textContent=t;$('gr').querySelector('line').style.transform=`rotate(${n?-M3.clamp(g*1100,-28,28):0}deg)`}
function near(){let best=null,bd=1e9;for(const p of PL)if(p.sec&&!p.minor){const q=posOf(p);if(q!==null){const d=Math.abs(s-total()/2-q+20);if(d<bd){bd=d;best=p}}}return [best,bd]}
function ui(){document.querySelectorAll('[data-train]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.train===kind));document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.view===view));$('cam').textContent=VIEWS[view];$('rev').textContent=dir>0?'To Willunga':'To Adelaide';$('rev').disabled=Math.abs(v)>=.3;$('tt').hidden=!tb;if(here)for(const p of PL)p===here?p.b.setAttribute('aria-current','true'):p.b.removeAttribute('aria-current')}
let stT=0,stS='';function status(){const t=performance.now();if(t-stT<200)return;stT=t;if(!run)return;gradient();dot.style.top=ypc(mileOf(s))+'%';const [p,d]=near(),end=s>=LEN-2?'End of the track built so far':s<=total()+2?'Start of the track built so far':'';
 if(p!==here){here=p;ui()}const q=posOf(p),txt=tb?.phase?['','Turntable: running on','Turntable: turning','Turntable: running off'][tb.phase]:end||(d<150?p.n:`${(d/1000).toFixed(1)} km ${s-total()/2>q-20?'past':'before'} ${p.n}`);
 const k=txt+notch+braking+dir+dyn.hold+(Math.abs(v)>.05);if(k!==stS){stS=k;$('pos').textContent=txt;$('pw').textContent=notch?dyn.hold?'Needs more power':`Power ${notch} of 5`:braking&&Math.abs(v)>.05?'Braking':Math.abs(v)>.05?'Coasting':braking?'Stopped, brakes on':'Stopped'}
 const m=Math.abs(v)>=.3;if($('rev').disabled!==m)$('rev').disabled=m;stream()}
window.__dbg={mileOf,posOf,get run(){return run},live,get tt(){return tb},go:n=>go(PL.find(p=>p.n===n)),PL,load,step(d){sim(d);place()},cls(){return {s,v,flip,spur,dir,phase:tb?.phase,x:engine.g.position.toArray()}},R,scene,cam,THREE,vars,at,ground,sideAt,get LEN(){return LEN},atl,plan(e,n){return [e-O.E,0,O.N-n]},set(q){hold=!!q.eye;if('s'in q)s=q.s;if('kind'in q&&q.kind!==kind){kind=q.kind;makeTrain()}if('v'in q)v=q.v;if('cold'in q){dyn.b=0;dyn.f=0}if('view'in q){view=q.view;resetView()}place();if(q.eye){cam.position.set(...q.eye);cam.lookAt(...q.look);cam.fov=q.fov||52;cam.updateProjectionMatrix()}},draw(){lastB.x=1e9;frame(performance.now());return R.info.render.triangles+' tris '+R.info.render.calls+' calls'},stop(){R.setAnimationLoop(null)}};
{const w=(location.hash.match(/#([a-z-]+)/)||[])[1]||'',p=PL.find(p=>p.sec&&p.n.toLowerCase().replace(/ /g,'-')===w)||PL.find(p=>p.n==='Morphett Vale');await go(p)}
$('load').remove();window.__ready=true;
if(!location.hash.includes('still'))R.setAnimationLoop(frame);
