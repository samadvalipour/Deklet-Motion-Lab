import { clamp, smooth, wrap, mix } from './core.js';
import { sampleClip } from './animation-timeline.js';
class AnimationPlayer {
 constructor(){this.speed=1;this.repeat=false;this.events=[];this.clear();}
 clear(){this.clip=null;this.time=0;this.paused=false;this.release=null;this.anchor=null;this.last=null;this.pendingSeek=false;this.entry=null;}
 play(clip,body,w,h,scale=1){
  const previous=this.last&&this.active?this.last:null;
  this.clip=clip;this.time=0;this.paused=false;this.release=null;this.pendingSeek=false;this.events=[];
  const extent=k=>Math.max(0,...(clip.tracks[k]??[]).map(v=>Math.abs(v[1])));
  const margin=Math.min(100,65*body.scale*scale),ax=Math.max(0,Math.min(body.x-margin,w-margin-body.x)),ay=Math.max(0,Math.min(body.y-margin,h-margin-body.y));
  this.anchor={x:body.x,y:body.y,angle:body.angle,travel:Math.min(1,extent('x')?ax/extent('x'):1,extent('y')?ay/extent('y'):1)};
  if(clip.stageEdge==='left')this.anchor.travelX=Math.max(0,(body.x-24)/Math.max(1,extent('x')));
  this.entry=previous?{pose:previous,elapsed:0}:null;this.last=sampleClip(clip,0);this.events.push({type:'start',id:clip.id});
 }
 setSpeed(v){if(Number.isFinite(v))this.speed=clamp(v,.25,1.5);}
 seek(t){if(this.clip&&Number.isFinite(t)){this.time=clamp(t,0,this.clip.duration);this.pendingSeek=true;this.entry=null;}}
 stop(){if(this.clip){this.release={pose:this.last??sampleClip(this.clip,this.time),elapsed:0};this.events.push({type:'stop',id:this.clip.id});this.clip=null;this.paused=false;this.pendingSeek=false;this.entry=null;}}
 get active(){return Boolean(this.clip||this.release);}
 shift(dx,dy){if(this.anchor){this.anchor.x+=dx;this.anchor.y+=dy;}}
 drainEvents(){return this.events.splice(0);}
 state(){return {id:this.clip?.id??null,time:this.time,duration:this.clip?.duration??0,paused:this.paused,active:this.active,speed:this.speed,repeat:this.repeat};}
 advance(dt){
  if(this.release){const r=this.release;r.elapsed+=dt;const w=1-smooth(r.elapsed/.28);if(w<=0){this.release=null;this.last=null;return null;}const pose={...r.pose,x:0,y:0,rotation:0,expression:w>.5?r.pose.expression:null};for(const k of ['stretch','g0','g1','g2','g3','blink'])pose[k]*=w;this.last=pose;return {pose,release:true};}
  if(!this.clip)return null;
  const c=this.clip,seek=this.pendingSeek,before=this.time;this.pendingSeek=false;
  if(!this.paused&&!seek)this.time=Math.min(c.duration,this.time+dt*this.speed);
  if(!seek)for(const [t,beat] of c.beats)if(t>before&&t<=this.time)this.events.push({type:'beat',id:c.id,beat});
  const pose=sampleClip(c,this.time);
  if(this.entry){this.entry.elapsed+=dt;const w=smooth(this.entry.elapsed/.2);for(const k of ['stretch','g0','g1','g2','g3','blink'])pose[k]=mix(this.entry.pose[k],pose[k],w);if(w>=1)this.entry=null;}
  this.last=pose;
  if(this.time>=c.duration&&!this.paused&&!seek){if(this.repeat){this.time=0;this.events.push({type:'loop',id:c.id});}else{this.events.push({type:'end',id:c.id});this.clip=null;}}
  if(this.events.length>128)this.events.splice(0,this.events.length-128);
  return {pose,release:false,seek};
 }
 apply(body,frame,dt,previous){
  const p=frame.pose;if(!frame.release){const a=this.anchor,x=a.x+p.x*(a.travelX??a.travel),y=a.y+p.y*a.travel,angle=a.angle+p.rotation;body.vx=frame.seek?0:clamp((x-previous.x)/dt,-320,320);body.vy=frame.seek?0:clamp((y-previous.y)/dt,-320,320);body.omega=frame.seek?0:clamp(wrap(angle-previous.angle)/dt,-6,6);body.x=x;body.y=y;body.angle=angle;}
  body.clipShape={sx:1/(1+p.stretch),sy:1+p.stretch};
 }
}
export { AnimationPlayer };
