import { clamp, TAU } from './core.js';

// Self-directed swims use the same steering pipeline as manual commands.
// Ownership is tracked by target identity so manual requests cannot be cancelled.
class AutonomousMovement {
 constructor(){this.reset();}
 reset(suspended=false){this.seed=0x6f4bd219;this.wait=5;this.owner=null;this.age=0;this.suspended=suspended;this.wasEnabled=false;}
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 delay(){return 5+this.random()*5;}
 manual(suspended=false){this.owner=null;this.age=0;this.wait=this.delay();this.suspended=suspended;}
 cancel(behavior){
  if(this.owner&&behavior.target===this.owner){behavior.target=null;behavior.mode='idle';}
  this.owner=null;this.age=0;
 }
 destination(body,width,height,visualScale,activity){
  if(!Number.isFinite(width+height)||width<240||height<260)return null;
  // Generous margins for the head and long ribbons; no collision guarantee.
  const margin=Math.max(55,Math.min(170,145*body.scale*visualScale));
  const mx=Math.min(margin,width*.30),my=Math.min(margin,height*.31);
  const radius=(65+100*activity)*Math.max(.65,Math.min(1.2,Math.min(width,height)/480));
  for(let attempt=0;attempt<10;attempt++){
   const angle=this.random()*TAU,r=radius*(.55+.45*this.random());
   const x=clamp(body.x+Math.cos(angle)*r,mx,width-mx),y=clamp(body.y+Math.sin(angle)*r,my,height-my);
   if(Math.hypot(x-body.x,y-body.y)>35)return {x,y};
  }
  return null;
 }
 update(dt,behavior,enabled,activity,width,height,visualScale=1){
  if(!enabled){
   if(this.wasEnabled)this.cancel(behavior);
   this.wasEnabled=false;this.wait=5;return;
  }
  if(!this.wasEnabled){this.wasEnabled=true;this.suspended=false;this.wait=5;}
  if(this.owner){
   if(behavior.target!==this.owner){this.owner=null;this.age=0;this.wait=this.delay();}
   else if((this.age+=dt)>14){this.cancel(behavior);this.wait=this.delay();}
   else return;
  }
  if(this.suspended||behavior.mode!=='idle'||behavior.target||behavior.angleTarget!==null||behavior.lookTarget)return;
  if(Math.hypot(behavior.body.vx,behavior.body.vy)>18)return;
  this.wait-=Math.max(0,dt)*clamp(activity,.35,1.5);
  if(this.wait>0)return;
  const target=this.destination(behavior.body,width,height,visualScale,activity);
  this.wait=this.delay();
  if(target){this.owner=target;this.age=0;behavior.target=target;behavior.mode='swim';behavior.angleTarget=null;}
 }
}
export { AutonomousMovement };
