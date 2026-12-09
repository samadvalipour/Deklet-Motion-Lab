import { clamp, mix, smooth, wrap, TAU, REST_HEADING } from './core.js';

const LOGO_CLIPS=Object.freeze([
 {id:'logo-orbit',names:{en:'Spiral Approach',fa:'شنای مارپیچی از عمق'},duration:4.3,intent:'Swim along a contracting spiral with tangent-led heading, approach from depth and settle.'},
 {id:'logo-pulse',names:{en:'Depth Approach',fa:'نزدیک شدن از عمق'},duration:3.8,intent:'Approach bell-first from depth, pitch to reveal the face and trailing ribbons.'},
 {id:'logo-peek',names:{en:'Curious Entrance',fa:'ورود کنجکاوانه'},duration:4.2,intent:'Peek, scan, recoil, propel along an arc, overshoot and settle.'}
].map(c=>Object.freeze({...c,group:'logo'})));
const getLogo=id=>LOGO_CLIPS.find(c=>c.id===id);
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
// Monotone progress, alternating propulsion and glide; zero speed at ends.
function swim(q){q=clamp(q,0,1);return smooth(q)+.018*Math.sin(TAU*3*q)*Math.sin(Math.PI*q)**2;}
const bez=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;};
function layoutLogo(w,h,base,visualScale){
 const size=Math.max(.001,base*visualScale),fit=Math.min(1,w*.72/(205*size),h*.76/(274*size)),s=size*fit;
 return {x:w*.5+30*s,y:h*.5-93*s,fit,w,h,s,r:Math.max(1,Math.min(w*.34,h*.37))};
}
function path(id,t,l){
 let x=l.x,y=l.y,z=0,top=0;
 if(id==='logo-orbit'){
  const q=swim(t/3.28),theta=REST_HEADING+Math.PI-TAU*1.08*(1-q),r=l.r*(1-q);
  x+=r*Math.cos(theta);y+=r*Math.sin(theta)*.72;z=6.4*(1-q)**1.55;top=.52*(1-ramp(t,.35,2.65));
 }else if(id==='logo-pulse'){
  const q=swim(t/2.92),turn=ramp(t,1.25,2.68);
  z=8.5*(1-q)**1.65;top=1-turn;
  x+=l.r*(-.16*(1-q)+.17*Math.sin(Math.PI*q)*turn);
  y+=l.r*(-.13*(1-q)-.09*Math.sin(Math.PI*q));
 }else{
  const left=-90*l.s,peek=-19*l.s,look=ramp(t,.12,.66),recoil=ramp(t,1.19,1.49);
  const a=swim((t-1.49)/1.52),settle=ramp(t,3.01,3.73);
  const start=mix(left,peek,look)-24*l.s*recoil,overshoot=Math.min(l.w*.12,l.r*.36);
  x=bez(start,start+l.r*.55,l.x+overshoot,l.x+overshoot,a);
  y=bez(l.y+7*l.s,l.y-l.r*.65,l.y-l.r*.4,l.y+7*l.s,a);
  x=mix(x,l.x,settle);y=mix(y,l.y,settle);z=.55*(1-a);top=.1*(1-a)*look;
 }
 return {x,y,z,top};
}
function velocity(id,t,l){const c=getLogo(id),a=Math.max(0,t-1/240),b=Math.min(c.duration,t+1/240),p=path(id,a,l),q=path(id,b,l),d=Math.max(1e-8,b-a);return {x:(q.x-p.x)/d,y:(q.y-p.y)/d,z:(q.z-p.z)/d};}
function heading(id,t,l){
 if(id==='logo-orbit'){
  const q=swim(t/3.28),theta=REST_HEADING+Math.PI-TAU*1.08*(1-q);
  // Analytic tangent of the projected contracting spiral, including radial contraction.
  const k=TAU*1.08*(1-q),dx=-Math.cos(theta)-k*Math.sin(theta),dy=.72*(-Math.sin(theta)+k*Math.cos(theta));
  const ref=theta+Math.atan2(k,-1),direction=ref+wrap(Math.atan2(dy,dx)-ref);
  return mix(direction-REST_HEADING,TAU,ramp(t,2.92,3.58));
 }
 if(id==='logo-pulse')return .13*Math.sin(Math.PI*ramp(t,1.2,2.9));
 const peek=-.18*ramp(t,.15,.65)+.10*Math.sin((t-.5)*6)*ramp(t,.5,.8)*(1-ramp(t,1.15,1.49));
 if(t<=1.49)return peek;
 const v=velocity(id,Math.min(t,2.88),l),lead=wrap(Math.atan2(v.y,v.x)-REST_HEADING);
 return mix(peek,lead,ramp(t,1.49,1.75))*(1-ramp(t,2.74,3.60));
}
function sampleLogo(id,t,l){
 const c=getLogo(id);if(!c)throw new RangeError('Unknown logo motion '+id);
 t=clamp(t,0,c.duration);const p=path(id,t,l),v=velocity(id,t,l),speed=Math.hypot(v.x,v.y),rotation=heading(id,t,l),settle=ramp(t,c.duration-.95,c.duration-.35);
 const stroke=(.075*Math.sin(TAU*2.05*t)-.025*Math.sin(TAU*4.1*t))*ramp(t,0,.17)*(1-settle);
 let stretch=stroke*clamp((speed+Math.abs(v.z)*35)/95,0,1),gazeX=0,gazeY=0;
 if(id==='logo-peek'){
  stretch-=.18*ramp(t,1.16,1.45)*(1-ramp(t,1.49,1.76));
  gazeX=4.4*Math.sin((t-.47)*6)*ramp(t,.42,.68)*(1-ramp(t,1.17,1.49));gazeY=-1.8*ramp(t,.43,.75)*(1-ramp(t,1.18,1.49));
 }else if(id==='logo-pulse'){gazeX=2.2*Math.sin(Math.PI*ramp(t,1.72,2.85));gazeY=-1.5*Math.sin(Math.PI*ramp(t,1.72,2.85));}
 else gazeX=2.4*Math.sin(rotation)*(1-settle);
 const scale=1/(1+p.z);
 const result={x:p.x,y:p.y,rotation,scale,stretch,eye:1,gazeX,gazeY,ribbons:[1,1,1,1],curl:0,alpha:1,top:p.top,trail:1-settle,settled:false};
 if(t>=c.duration-.35)return {...result,x:l.x,y:l.y,rotation:0,scale:1,stretch:0,gazeX:0,gazeY:0,top:0,trail:0,settled:true};
 result.x=mix(result.x,l.x,settle);result.y=mix(result.y,l.y,settle);result.scale=mix(result.scale,1,settle);result.rotation=id==='logo-orbit'?mix(result.rotation,TAU,settle):result.rotation*(1-settle);result.top*=1-settle;result.stretch*=1-settle;result.gazeX*=1-settle;result.gazeY*=1-settle;
 return result;
}
// Follow-through is derived from past travel direction, not a global sine
// rotation. Angle reconstruction preserves the original link lengths.
function followRibbon(r,b,c,t,l,p,index){
 const n=r.points.length-1,root=r.points[0],base=Math.atan2(root.y-r.collar.y,root.x-r.collar.x),rot=b.angle-REST_HEADING;
 let a=base,bendPrev=0;const angles=[];
 for(let j=1;j<=n;j++){
  const u=j/n,delay=(.055+.38*u)*(1+.075*index),v=velocity(c.id,Math.max(0,t-delay),l),speed=Math.hypot(v.x,v.y);
  const rest=r.angles[j-1]+rot,back=Math.atan2(-v.y,-v.x),lag=wrap(back-rest),weight=p.trail*ramp(speed,4,105)*smooth(u)*.84*(1-p.top*.8);
  const pulse=.10*Math.sin(TAU*1.65*(t-delay)+index*.8)*Math.sin(Math.PI*u)*p.trail*ramp(speed,2,30);
  const desired=rest+clamp(lag,-2.4,2.4)*weight+pulse,w=Math.max(r.points[j-1].w,r.points[j].w,r.points[Math.min(n,j+1)].w);
  const limit=j===1?.36:Math.min(.43,1.22*Math.min(r.lengths[j-1],r.lengths[Math.min(n-1,j)])/(w*Math.max(1,r.scale)));
  let bend=clamp(wrap(desired-a),-limit,limit);
  if(j>1){const lo=Math.max(-limit,bendPrev-.10),hi=Math.min(limit,bendPrev+.10);if(lo<=hi)bend=clamp(bend,lo,hi);}
  a+=bend;angles.push(a);bendPrev=bend;
 }
 for(let j=1;j<=n;j++){
  const rest=r.angles[j-1]+rot,theta=rest+wrap(angles[j-1]-rest)*p.trail,prev=r.points[j-1],q=r.points[j],len=r.lengths[j-1]*b.scale;
  q.x=q.ox=q.tx=prev.x+Math.cos(theta)*len;q.y=q.oy=q.ty=prev.y+Math.sin(theta)*len;
 }
}
class LogoMotion{
 constructor(){this.clear();this.speed=1;this.repeat=false;}
 clear(){this.clip=null;this.time=0;this.paused=false;this.held=false;this.frame=null;this.events=[];this.pendingSeek=false;}
 get active(){return Boolean(this.clip&&!this.held);}
 play(clip,{speed=1,repeat=false}={}){this.clear();this.clip=clip;this.setSpeed(speed);this.repeat=Boolean(repeat);this.events.push({type:'start',id:clip.id});}
 setSpeed(v){if(Number.isFinite(v))this.speed=clamp(v,.25,1.5);}
 seek(t){if(this.clip&&Number.isFinite(t)){this.time=clamp(t,0,this.clip.duration);this.pendingSeek=true;this.held=false;}}
 stop(){if(this.clip)this.events.push({type:'stop',id:this.clip.id});this.clip=null;this.frame=null;this.held=false;this.paused=false;this.pendingSeek=false;}
 state(){return {id:this.active?this.clip.id:null,time:this.time,duration:this.clip?.duration??0,paused:this.paused,active:this.active,speed:this.speed,repeat:this.repeat,held:this.held};}
 drainEvents(){return this.events.splice(0);}
 update(dt,engine){
  if(!this.clip)return;
  const c=this.clip,seek=this.pendingSeek;this.pendingSeek=false;
  if(!this.held&&!this.paused&&!seek)this.time=Math.min(c.duration,this.time+dt*this.speed);
  const b=engine.body,l=layoutLogo(engine.renderer.w,engine.renderer.h,b.baseScale,engine.getCharacterScale()),p=this.frame=sampleLogo(c.id,this.time,l),v=velocity(c.id,this.time,l);
  b.x=p.x;b.y=p.y;b.vx=seek||p.settled?0:v.x*this.speed;b.vy=seek||p.settled?0:v.y*this.speed;
  b.angle=REST_HEADING+p.rotation;b.scale=b.baseScale*l.fit*p.scale;
  b.omega=b.yaw=b.pitch=b.roll=b.turnLag=b.effort=b.depth=0;b.calm=1;
  delete b.deformation;delete b.breathing;delete b.clipShape;
  if(!p.settled)b.clipShape={sx:1/(1+p.stretch),sy:1+p.stretch};
  engine.cycle.squeeze=0;engine.cycle.phase=.02;
  const params={...engine.params,wave:0,freeTentacles:0,independentTentacles:0,waterCurrent:0,dynamicDepth:0};
  for(let i=0;i<engine.rigs.length;i++){
   const r=engine.rigs[i];r.targets(b,engine.cycle,params,0,0,p.settled,0);r.reset();
   if(!p.settled&&p.trail>1e-5)followRibbon(r,b,c,this.time,l,p,i);
  }
  engine.exact=p.settled;
  if(this.time>=c.duration&&!this.held&&!this.paused&&!seek){if(this.repeat){this.time=0;this.events.push({type:'loop',id:c.id});}else{this.held=true;this.events.push({type:'end',id:c.id});}}
  if(this.events.length>128)this.events.splice(0,this.events.length-128);
 }
}
export { LOGO_CLIPS, getLogo, layoutLogo, sampleLogo, LogoMotion };
