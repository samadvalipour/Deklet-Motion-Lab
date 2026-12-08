import { clamp, smooth } from './core.js';

// Bounded, deterministic idle motion. No random frame jitter or direct position writes.
class OrganicIdle {
 constructor(){this.reset();}
 reset(){this.anchor=null;this.elapsed=0;this.ax=this.ay=this.pitch=this.roll=0;}
 shift(dx,dy){if(this.anchor){this.anchor.x+=dx;this.anchor.y+=dy;}}
 update(dt,body,eligible,amount){
  this.ax=this.ay=this.pitch=this.roll=0;
  if(!eligible||amount<=0){this.anchor=null;this.elapsed=0;return false;}
  if(!this.anchor){
   // Wait for the glide to slow before choosing a new equilibrium.
   if(Math.hypot(body.vx,body.vy)>12||Math.abs(body.omega)>.12)return false;
   this.anchor={x:body.x,y:body.y};this.elapsed=0;
  }
  this.elapsed+=dt;
  const t=this.elapsed,fade=smooth(t/1.4)*clamp(amount,0,1);
  const scale=clamp(body.baseScale/.85,.45,1.2);
  // Incommensurate slow oscillations produce a varied, locally bounded path.
  const x=scale*fade*(6*Math.sin(.57*t)+3*Math.sin(.89*t));
  const y=scale*fade*(11*Math.sin(.73*t)+3*Math.sin(.41*t));
  // Accelerate toward a bounded target; the existing fluid drag integrates the motion.
  this.ax=clamp((this.anchor.x+x-body.x)*4,-28,28)*fade;
  this.ay=clamp((this.anchor.y+y-body.y)*4,-28,28)*fade;
  this.roll=fade*(.034*Math.sin(.63*t)+.012*Math.sin(.97*t));
  this.pitch=fade*(.042*Math.sin(.73*t+.3)+.012*Math.sin(.39*t));
  return true;
 }
}
export { OrganicIdle };
