import { clamp, smooth, wrap, mix } from './core.js';
import { sampleClip, CHANNELS } from './animation-timeline.js';
class AnimationPlayer {
 constructor(){this.speed=1;this.repeat=false;this.events=[];this.clear();}
 clear(){this.clip=null;this.time=0;this.paused=false;this.release=null;this.anchor=null;this.last=null;this.pendingSeek=false;this.entry=null;this.reanchor=false;this.viewport=null;this.prepare=null;}
 play(clip,body,w,h,scale=1){
  const previous=this.last&&this.active?this.last:null;
  this.clip=clip;this.time=0;this.paused=false;this.release=null;this.pendingSeek=false;this.events=[];
  this.viewport={w,h,scale};this.fit(clip,body);this.reanchor=false;
  this.entry=previous?{pose:previous,elapsed:0}:null;this.last=sampleClip(clip,0);this.events.push({type:'start',id:clip.id});
 }
 // Fit the complete authored envelope, rather than suppressing both directions
 // when the character starts against an edge. Relocate smoothly before playback.
 fit(clip,body){
  const {w,h,scale}=this.viewport;
  const fitAxis=(k,pos,size)=>{
   const values=(clip.tracks[k]??[]).map(v=>v[1]),lo=Math.min(0,...values),hi=Math.max(0,...values);
   if(hi-lo<1e-8)return {center:pos,travel:1};
   const margin=Math.min(110,65*body.scale*scale,size*.22);
   const mag=clamp((size-2*margin)/(hi-lo),0,1);
   const candidate=sign=>{const a=Math.min(sign*lo,sign*hi)*mag,b=Math.max(sign*lo,sign*hi)*mag;return {center:clamp(pos,margin-a,Math.max(margin-a,size-margin-b)),travel:sign*mag};};
   const a=candidate(1),b=candidate(-1);
   return Math.abs(b.center-pos)+4<Math.abs(a.center-pos)?b:a;
  };
  const ax=fitAxis('x',body.x,w),ay=fitAxis('y',body.y,h);
  if(clip.stageEdge==='left'){ax.center=body.x;const min=Math.min(-1,...(clip.tracks.x??[]).map(v=>v[1]));ax.travel=Math.max(0,(body.x+72*body.scale*scale)/-min);}
  this.anchor={x:ax.center,y:ay.center,angle:body.angle,travelX:ax.travel,travelY:ay.travel};
  const distance=Math.hypot(ax.center-body.x,ay.center-body.y);
  this.prepare=distance>1e-5?{x:body.x,y:body.y,elapsed:0,duration:Math.max(.32,distance/180)}:null;
 }
 setSpeed(v){if(Number.isFinite(v))this.speed=clamp(v,.25,1.5);}
 seek(t){if(this.clip&&Number.isFinite(t)){this.time=clamp(t,0,this.clip.duration);this.pendingSeek=true;this.entry=null;this.prepare=null;}}
 stop(){if(this.clip){this.release={pose:this.last??sampleClip(this.clip,this.time),elapsed:0};this.events.push({type:'stop',id:this.clip.id});this.clip=null;this.paused=false;this.pendingSeek=false;this.entry=null;this.prepare=null;}}
 get active(){return Boolean(this.clip||this.release);}
 shift(dx,dy){if(this.anchor){this.anchor.x+=dx;this.anchor.y+=dy;}if(this.prepare){this.prepare.x+=dx;this.prepare.y+=dy;}}
 drainEvents(){return this.events.splice(0);}
 state(){return {id:this.clip?.id??null,time:this.time,duration:this.clip?.duration??0,paused:this.paused,preparing:Boolean(this.prepare),active:this.active,speed:this.speed,repeat:this.repeat};}
 advance(dt){
  if(this.release){const r=this.release;r.elapsed+=dt;const w=1-smooth(r.elapsed/.28);if(w<=0){this.release=null;this.last=null;return null;}const pose={...r.pose,x:0,y:0,rotation:0,expression:w>.5?r.pose.expression:null};for(const k of Object.keys(CHANNELS))if(!['x','y','rotation','expression'].includes(k))pose[k]*=w;this.last=pose;return {pose,release:true};}
  if(!this.clip)return null;
  const c=this.clip,seek=this.pendingSeek,before=this.time;this.pendingSeek=false;
  if(this.prepare&&!seek){const r=this.prepare;if(!this.paused)r.elapsed+=dt;const w=smooth(r.elapsed/r.duration),pose=sampleClip(c,0);pose.expression=null;if(this.entry){this.entry.elapsed+=dt;const k=1-smooth(this.entry.elapsed/.2);for(const channel of Object.keys(CHANNELS))if(!['x','y','rotation','expression'].includes(channel))pose[channel]=(this.entry.pose[channel]??0)*k;if(k<=0)this.entry=null;}this.last=pose;const position={x:mix(r.x,this.anchor.x,w),y:mix(r.y,this.anchor.y,w)};if(w>=1)this.prepare=null;return {pose,position,release:false,seek:false};}
  if(!this.paused&&!seek)this.time=Math.min(c.duration,this.time+dt*this.speed);
  if(!seek)for(const [t,beat] of c.beats)if(t>before&&t<=this.time)this.events.push({type:'beat',id:c.id,beat});
  const pose=sampleClip(c,this.time);
  if(this.entry){this.entry.elapsed+=dt;const w=smooth(this.entry.elapsed/.2);for(const k of Object.keys(CHANNELS))if(!['x','y','rotation','expression'].includes(k))pose[k]=mix(this.entry.pose[k]??0,pose[k],w);if(w>=1)this.entry=null;}
  this.last=pose;
  if(this.time>=c.duration&&!this.paused&&!seek){if(this.repeat){this.time=0;this.reanchor=true;this.events.push({type:'loop',id:c.id});}else{this.events.push({type:'end',id:c.id});this.clip=null;}}
  if(this.events.length>128)this.events.splice(0,this.events.length-128);
  return {pose,release:false,seek};
 }
 apply(body,frame,dt,previous){
  const p=frame.pose;if(!frame.release){const a=this.anchor,x=frame.position?.x??(a.x+p.x*a.travelX),y=frame.position?.y??(a.y+p.y*a.travelY),angle=a.angle+p.rotation*(Math.sign(a.travelX*a.travelY)||1);body.vx=frame.seek?0:(x-previous.x)/dt;body.vy=frame.seek?0:(y-previous.y)/dt;body.omega=frame.seek?0:wrap(angle-previous.angle)/dt;body.x=x;body.y=y;body.angle=angle;if(this.reanchor&&this.clip){this.fit(this.clip,body);this.reanchor=false;}}
  body.clipShape={sx:1/(1+p.stretch),sy:1+p.stretch};
 }
}
export { AnimationPlayer };
