import { clamp, mix } from './core.js';

// Each profile changes the original eye sprites about their existing centers.
// Values: near-eye width/height, far-eye width/height.
const EYE_EXPRESSIONS=Object.freeze(['neutral','happy','surprised','tired','curious']);
const PROFILES=Object.freeze([
 Object.freeze([1,1,1,1]),
 Object.freeze([1.04,.66,1.04,.66]),
 Object.freeze([1.045,1.14,1.04,1.11]),
 Object.freeze([.98,.48,.98,.48]),
 Object.freeze([1.025,1.08,.98,.72])
]);
class EyeExpressions {
 constructor(){this.reset();}
 reset(){this.current=[1,1,1,1];this.values=[1,1,1,1];this.active=false;}
 update(dt,index,weight,intensity){
  if(weight<=0){this.reset();return;}
  const goal=PROFILES[Math.round(clamp(index,0,PROFILES.length-1))]??PROFILES[0];
  const response=1-Math.exp(-Math.max(0,dt)*12),amount=clamp(weight,0,1)*clamp(intensity,0,1);
  for(let i=0;i<4;i++){
   this.current[i]=mix(this.current[i],goal[i],response);
   if(Math.abs(this.current[i]-goal[i])<1e-5)this.current[i]=goal[i];
   this.values[i]=mix(1,this.current[i],amount);
  }
  this.active=this.values.some(v=>Math.abs(v-1)>1e-5);
 }
}
function expressionEye(x,y,w,h,expression,index){
 if(!expression?.active)return {x,y,w,h};
 const width=w*expression.values[index*2],height=h*expression.values[index*2+1];
 return {x:x+(w-width)/2,y:y+(h-height)/2,w:width,h:height};
}
export { EYE_EXPRESSIONS, EyeExpressions, expressionEye };
