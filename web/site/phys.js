// Train forces in real units (kg, N, W, m/s).
// Steam: Rx, 88 tons 12 cwt with tender, 21,420 lbf tractive effort, 11 tons 8 cwt axle load (National Railway Museum, comrails).
//   Estimated: power at the rail, carriage weights. Top speed 72 km/h (45 mph) is the lower of two published figures (45 and 60 mph).
// Railcar: Brill 75, 24 tons, Winton petrol engine 186 hp (Pichi Richi Railway). Estimated: gearing losses, top speed, passenger load.
export const SPEC=[
 {loco:88600,cars:33000,TE:95300,adh:34200*9.81*.24,P:400e3,brake:.62,lag:3.2,vmax:72/3.6,start:55,CdA:12},
 {loco:24400,cars:0,load:2600,TE:15500,adh:15500,P:139e3*.8,brake:.72,lag:1.8,vmax:80/3.6,start:45,CdA:7}];
const G=9.81;
export class Dynamics{
 constructor(){this.b=0;this.f=0;this.hold=false}
 mass(k,n){const q=SPEC[k];return q.loco+q.cars*n+(q.load||0)}
 // one step: st={v,dir,notch,braking}, grade = rise over run along +s, curve = 1/radius
 step(dt,k,n,st,grade,curve){const q=SPEC[k],m=this.mass(k,n),me=m*1.06,v=st.v,a=Math.abs(v),V=a*3.6;
  // regulator and brake take time to act
  this.f+=(st.notch/5-this.f)*Math.min(1,dt/(k?0.8:1.5));if(!st.notch&&this.f<.01)this.f=0;this.b+=((st.braking?1:0)-this.b)*Math.min(1,dt/(q.lag/2.2));
  const near=Math.max(0,Math.min(1,(q.vmax-a)/.6)),pull=st.dir*Math.min(q.TE*this.f,q.adh,q.P*this.f/Math.max(a,.5))*(v*st.dir>=0?near:1);
  const g=-m*G*grade/Math.sqrt(1+grade*grade);
  // rolling, air and curve drag per tonne
  let r=m/1000*(15.5+.05*V+6500*curve)+.6*q.CdA*v*v;if(a<.3)r=Math.max(r,m/1000*q.start);
  let br=this.b*q.brake*m;
  // the driver checks the train at the line limit instead of letting it run away downhill
  if(a>q.vmax)br=Math.max(br,Math.min(1,(a-q.vmax)/.8)*q.brake*.6*m);
  const F=pull+g,stop=r+br;this.hold=false;
  if(a<.02){if(Math.abs(F)<=stop)return 0;if(st.notch&&F*st.dir<0){this.hold=true;return 0}return v+(F-Math.sign(F)*stop)/me*dt}
  const w=v+(F-Math.sign(v)*stop)/me*dt;if(w*v<0){if(Math.abs(F)<=stop)return 0;if(st.notch&&F*st.dir<0){this.hold=true;return 0}}return w}}
