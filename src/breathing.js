import { TAU, clamp, mix, smooth } from './core.js';

// Slow expansion during rest, independent of the swimming pulse and Soft Body.
// The same local scale is applied to the head and its attachment coordinates.
class Breathing {
 constructor(){this.reset();}
 reset(body){this.phase=0;this.envelope=0;if(body)delete body.breathing;}
 update(dt,body,idle,weight,intensity,rate){
  if(weight<=0){this.reset(body);return;}
  if(dt<=0)return;
  const speed=Math.hypot(body.vx,body.vy);
  const target=idle?(1-smooth(speed/35))*(1-smooth(body.effort/.4))*body.calm:0;
  this.envelope=mix(this.envelope,target,1-Math.exp(-dt*3));
  this.phase=(this.phase+dt*TAU*.25*clamp(rate,.5,1.5))%TAU;
  const amplitude=this.envelope*clamp(weight,0,1)*clamp(intensity,0,1);
  const wave=Math.sin(this.phase)*amplitude;
  if(Math.abs(amplitude)<1e-7){delete body.breathing;return;}
  const shape=body.breathing??(body.breathing={sx:1,sy:1});
  shape.sx=1+.018*wave;shape.sy=1+.030*wave;
 }
}
export { Breathing };
