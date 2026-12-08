import { clamp, smooth, N } from './core.js';
import { GUIDED_LINKS } from './free-tentacles.js';

// Deterministic continuous, reversing water flow in world coordinates.
// Body uses the broad flow; ribbons additionally sample local spatial shear.
function sampleCurrent(time,x=0,y=0,depth=0){
 const phaseX=y*.0035+depth*.55,phaseY=x*.003+depth*.43;
 return {
  x:9*Math.sin(time*.43+phaseX)+4*Math.sin(time*.81+1.2-phaseY),
  y:6*Math.sin(time*.56+1.1+phaseY)+3*Math.sin(time*.97-phaseX)
 };
}
function bodyCurrent(time,amount,mode,distance,turning=false){
 if(amount<=0||mode==='settle'||turning)return {x:0,y:0};
 // Near a user-selected destination, give steering exclusive control.
 const authority=mode==='swim'?.30*smooth(distance/100):1;
 const flow=sampleCurrent(time),gain=1.35*clamp(amount,0,1)*authority;
 return {x:flow.x*gain,y:flow.y*gain};
}
function ribbonCurrentGain(index,amount){
 return 5*clamp(amount,0,1)*smooth((index-GUIDED_LINKS)/(N-GUIDED_LINKS));
}
export { sampleCurrent, bodyCurrent, ribbonCurrentGain };
