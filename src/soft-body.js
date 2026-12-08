import { clamp } from './core.js';

// A lightweight elastic affine bell deformation. Its determinant is one:
// stretching one axis compensates on the other, preserving projected area.
class SoftBody {
 constructor(){this.reset();}
 reset(body){this.stretch=this.shear=this.stretchVelocity=this.shearVelocity=0;if(body)delete body.deformation;}
 update(dt,body,previousVx,previousVy,amount){
  if(amount<=0){this.reset(body);return;}
  if(dt<=0)return;
  const ax=(body.vx-previousVx)/dt,ay=(body.vy-previousVy)/dt;
  const cs=Math.cos(body.angle),sn=Math.sin(body.angle);
  const forward=ax*cs+ay*sn,lateral=-ax*sn+ay*cs;
  const targetStretch=clamp(-forward/2200,-.055,.055);
  const targetShear=clamp(lateral/2800+body.omega*.009,-.04,.04);
  // Damped spring response at the engine's fixed 120 Hz step.
  this.stretchVelocity+=(targetStretch-this.stretch)*78*dt-this.stretchVelocity*13*dt;
  this.shearVelocity+=(targetShear-this.shear)*65*dt-this.shearVelocity*12*dt;
  this.stretch=clamp(this.stretch+this.stretchVelocity*dt,-.065,.065);
  this.shear=clamp(this.shear+this.shearVelocity*dt,-.045,.045);
  const weight=clamp(amount,0,1)*body.calm,sx=1+this.stretch*weight;
  const d=body.deformation??(body.deformation={sx:1,sy:1,shear:0});
  d.sx=sx;d.sy=1/sx;d.shear=this.shear*weight;
 }
}
// Both head renderer and attachment targets apply this same local transform.
function deformBellPoint(x,y,deformation){
 return deformation?{x:x*deformation.sx+y*deformation.shear,y:y*deformation.sy}:{x,y};
}
export { SoftBody, deformBellPoint };
