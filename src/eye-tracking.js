import { clamp, mix, REST_HEADING } from './core.js';

// World-space target becomes a bounded gaze in the local bell coordinate system.
function gazeOffset(body,target){
 if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.y))return {x:0,y:0};
 const dx=target.x-body.x,dy=target.y-body.y,angle=body.angle-REST_HEADING+body.roll,cs=Math.cos(angle),sn=Math.sin(angle);
 const distance=Math.hypot(dx,dy),den=Math.max(55,distance);
 return {x:clamp((dx*cs+dy*sn)/den,-1,1)*5,y:clamp((-dx*sn+dy*cs)/den,-1,1)*3.2};
}
class EyeTracking {
 constructor(){this.reset();}
 reset(){this.x=0;this.y=0;this.weight=0;}
 update(dt,body,target,weight,intensity){
  if(weight<=0){this.reset();return;}
  const goal=gazeOffset(body,target),response=1-Math.exp(-Math.max(0,dt)*12);
  this.x=mix(this.x,goal.x*clamp(intensity,0,1),response);
  this.y=mix(this.y,goal.y*clamp(intensity,0,1),response);
  this.weight=clamp(weight,0,1);
 }
}
// Legacy explicit lookAt remains available with tracking off. The new gaze
// replaces (rather than stacks on) that offset during the feature transition.
function combineGaze(legacyX,legacyY,tracking){
 const weight=tracking?.weight??0;
 if(weight<=0)return {x:legacyX,y:legacyY};
 return {x:mix(legacyX,tracking.x,weight),y:mix(legacyY,tracking.y,weight)};
}
export { EyeTracking, gazeOffset, combineGaze };
