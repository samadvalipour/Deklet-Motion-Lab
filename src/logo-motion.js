import { clamp, mix, smooth, TAU, REST_HEADING } from './core.js';
const LOGO_CLIPS=Object.freeze([
 {id:'logo-orbit',names:{en:'Orbit Reveal',fa:'ظهور حلقه‌ای'},duration:3.4,intent:'Arrive from far away along a contracting orbital spiral, grow and lock the logo.'},
 {id:'logo-pulse',names:{en:'Jelly Pulse Reveal',fa:'تپش ژله‌ای'},duration:2.6,intent:'A tiny jelly droplet pulses, reveals its eyes, unfurls four ribbons and locks.'},
 {id:'logo-peek',names:{en:'Playful Peek & Pop',fa:'سرک کشیدن بازیگوشانه'},duration:3.4,intent:'Peek from beyond the left edge, look around, pop out in an arc and settle.'}
].map(c=>Object.freeze({...c,group:'logo'})));
const getLogo=id=>LOGO_CLIPS.find(c=>c.id===id);
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const easeOut=t=>1-(1-clamp(t,0,1))**3;
function layoutLogo(w,h,base,visualScale){
 const size=Math.max(.001,base*visualScale),fit=Math.min(1,w*.72/(205*size),h*.76/(274*size)),s=size*fit;
 return {x:w*.5+30*s,y:h*.5-93*s,fit,w,h,r:Math.max(1,Math.min(w*.32,h*.35))};
}
// Values are viewport-relative where appropriate; the final frame is identical
// for every choreography. No stochastic motion or dependency on earlier frames.
function sampleLogo(id,t,l){
 const c=getLogo(id);if(!c)throw new RangeError('Unknown logo motion '+id);
 t=clamp(t,0,c.duration);const p={x:l.x,y:l.y,rotation:0,scale:1,stretch:0,eye:1,gazeX:0,gazeY:0,ribbons:[1,1,1,1],curl:0,alpha:1,settled:false};
 if(id==='logo-orbit'){
  const q=clamp(t/2.65,0,1),theta=-Math.PI*.82+TAU*1.25*easeOut(q),radius=l.r*(1-smooth(q));
  p.x+=Math.cos(theta)*radius;p.y+=Math.sin(theta)*radius*.76;
  p.rotation=(TAU*1.0)*smooth(q)-TAU; // unwrapped one turn, ending at original heading
  p.scale=mix(.16,1,smooth(q));p.alpha=ramp(t,0,.24);
  p.stretch=.13*Math.sin(q*TAU*2.2)*Math.sin(Math.PI*q);
  p.curl=.48*Math.sin(q*TAU*1.7)*Math.sin(Math.PI*q);
  p.gazeX=3*Math.sin(theta)*Math.sin(Math.PI*q);
  if(t>2.65){const z=clamp((t-2.65)/.4,0,1);p.stretch=.055*Math.sin(z*TAU)*(1-z);}
 }else if(id==='logo-pulse'){
  const q=ramp(t,.08,1.42),pulse=Math.sin(t*TAU*1.65)*Math.sin(Math.PI*clamp(t/1.9,0,1));
  p.scale=mix(.055,1,q)+.055*pulse;p.alpha=ramp(t,0,.18);
  p.stretch=.18*pulse;p.eye=ramp(t,.65,1.12);
  p.ribbons=p.ribbons.map((_,i)=>ramp(t,.82+i*.105,1.68+i*.105));
  p.curl=.40*Math.sin(t*5)*Math.sin(Math.PI*clamp((t-.8)/1.35,0,1));
  p.rotation=.10*Math.sin(t*5)*Math.sin(Math.PI*clamp(t/2.05,0,1));
 }else{
  const edge=-85*l.fit,peek= Math.min(l.x*.42,92*l.fit),q=ramp(t,1.15,2.7),reveal=ramp(t,.08,.54);
  const x0=mix(edge,peek,reveal)-14*l.fit*ramp(t,.76,1.02);
  p.x=mix(x0,l.x,q);
  p.y=l.y-25*l.fit*ramp(t,.12,.55)*(1-q)-l.r*.42*Math.sin(Math.PI*q);
  p.scale=mix(.68,1,q);p.rotation=(-.22*reveal+.10*Math.sin(t*8)*ramp(t,.42,.7))* (1-q)+.55*Math.sin(Math.PI*q);
  p.gazeX=5*Math.sin(t*5.5)*reveal*(1-q);p.gazeY=-2*reveal*(1-q);
  p.stretch=-.16*ramp(t,.91,1.13)*(1-ramp(t,1.13,1.38))+.19*Math.sin(Math.PI*q);
  p.curl=.42*Math.sin(Math.PI*q);p.eye=1;
 }
 // A shared 350 ms brand lock. All residual deformations are gone before
 // the hold begins. Avoid floating point drift by returning literal rest values.
 if(t>=c.duration-.35)return {...p,x:l.x,y:l.y,rotation:0,scale:1,stretch:0,eye:1,gazeX:0,gazeY:0,ribbons:[1,1,1,1],curl:0,alpha:1,settled:true};
 const finish=ramp(t,c.duration-.75,c.duration-.35);
 p.x=mix(p.x,l.x,finish);p.y=mix(p.y,l.y,finish);p.scale=mix(p.scale,1,finish);p.rotation*=1-finish;p.stretch*=1-finish;p.curl*=1-finish;p.gazeX*=1-finish;p.gazeY*=1-finish;p.eye=mix(p.eye,1,finish);p.ribbons=p.ribbons.map(v=>mix(v,1,finish));p.alpha=mix(p.alpha,1,finish);
 return p;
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
  const b=engine.body,l=layoutLogo(engine.renderer.w,engine.renderer.h,b.baseScale,engine.getCharacterScale()),p=this.frame=sampleLogo(c.id,this.time,l);
  const oldX=b.x,oldY=b.y;b.x=p.x;b.y=p.y;b.vx=seek||!dt||p.settled?0:(b.x-oldX)/dt;b.vy=seek||!dt||p.settled?0:(b.y-oldY)/dt;
  b.angle=REST_HEADING+p.rotation;b.scale=b.baseScale*l.fit*p.scale;
  b.omega=b.yaw=b.pitch=b.roll=b.turnLag=b.effort=b.depth=0;b.calm=1;
  delete b.deformation;delete b.breathing;delete b.clipShape;
  if(!p.settled)b.clipShape={sx:1/(1+p.stretch),sy:1+p.stretch};
  engine.cycle.squeeze=0;engine.cycle.phase=.02;
  const params={...engine.params,wave:0,freeTentacles:0,independentTentacles:0,waterCurrent:0,dynamicDepth:0};
  for(let i=0;i<engine.rigs.length;i++){
   const r=engine.rigs[i];r.targets(b,engine.cycle,params,0,0,p.settled,0);r.reset();
   // Broad staggered arcs on the existing ribbon skeleton. Root and collar stay
   // attached; segment lengths remain exact even during a tight curl.
   if(!p.settled&&Math.abs(p.curl)>1e-8){
    const rot=b.angle-REST_HEADING;
    for(let j=1;j<r.points.length;j++){const u=j/(r.points.length-1),a=r.points[j-1],q=r.points[j],angle=r.angles[j-1]+rot+p.curl*Math.sin(Math.PI*.5*u)*(i%2?-1:1)*(1+i*.12),len=r.lengths[j-1]*b.scale;q.x=q.ox=q.tx=a.x+Math.cos(angle)*len;q.y=q.oy=q.ty=a.y+Math.sin(angle)*len;}
   }
  }
  engine.exact=p.settled;
  if(this.time>=c.duration&&!this.held&&!this.paused&&!seek){if(this.repeat){this.time=0;this.events.push({type:'loop',id:c.id});}else{this.held=true;this.events.push({type:'end',id:c.id});}}
  if(this.events.length>128)this.events.splice(0,this.events.length-128);
 }
}
export { LOGO_CLIPS, getLogo, layoutLogo, sampleLogo, LogoMotion };
