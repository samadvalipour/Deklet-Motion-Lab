import { clamp, mix, smooth } from './core.js';

// Visual-only depth; never writes simulation coordinates, lengths or base depth.
class DynamicDepth {
 constructor(spec){this.phase=spec.depth*2.7+spec.points[0][0]*.041;this.reset();}
 reset(){this.near=0;this.far=0;this.amount=0;}
 update(dt,body,time,amount,perspective){
  if(amount<=0||perspective<=0){this.reset();return;}
  this.amount=clamp(amount,0,1)*clamp(perspective,0,1.5)*body.calm;
  const a=this.phase,t=time,rate=1-Math.exp(-Math.max(0,dt)*4);
  const near=.22*Math.sin(t*.64+a)+.15*body.yaw;
  const far=.55*Math.sin(t*.53+a+.8)+.23*Math.sin(t*.91+a*1.3)+.20*body.turnLag;
  this.near=mix(this.near,clamp(near,-.4,.4),rate);
  this.far=mix(this.far,clamp(far,-1,1),rate);
 }
 offset(u){return this.amount*mix(this.near,this.far,smooth(u))*smooth(u);}
 width(u){return 1+clamp(this.offset(u)*.095,-.10,.10);}
 opacity(){return clamp(this.offset(.65)*.065,-.07,.07);}
}
export { DynamicDepth };
