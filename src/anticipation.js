import { clamp, smooth, wrap } from './core.js';

// A brief steering and gaze lead before thrust builds. Never delays stopping.
class Anticipation {
 constructor(){this.reset();}
 reset(){this.target=null;this.elapsed=0;this.duration=0;this.drive=1;}
 update(dt,body,target,weight,intensity){
  if(!target||weight<=0||intensity<=0){this.reset();return 1;}
  if(target!==this.target){
   this.target=target;this.elapsed=0;
   const dx=target.x-body.x,dy=target.y-body.y,dist=Math.hypot(dx,dy);
   const speed=Math.hypot(body.vx,body.vy),angle=Math.abs(wrap(Math.atan2(dy,dx)-body.angle));
   this.duration=dist<35?0:clamp(intensity,0,1)*(.18+.22*smooth(angle/Math.PI))*(1-.75*smooth(speed/120));
  }
  this.elapsed+=Math.max(0,dt);
  if(this.duration<=0){this.drive=1;return 1;}
  const ramp=.12;
  this.drive=1-clamp(weight,0,1)*(1-smooth((this.elapsed-this.duration)/ramp));
  return this.drive;
 }
}
export { Anticipation };
