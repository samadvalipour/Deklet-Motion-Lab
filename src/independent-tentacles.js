import { clamp, mix, smooth, N } from './core.js';
import { GUIDED_LINKS } from './free-tentacles.js';

// Distinct deterministic profiles: the short/light ribbon responds faster,
// while longer ribbons exhibit delayed, more persistent motion.
const PROFILES=Object.freeze({
 Shadow:Object.freeze({phase:.2,rate:1.08,response:.13,amplitude:.78,stiffness:1.12,drag:.92}),
 Left:Object.freeze({phase:1.85,rate:.86,response:.22,amplitude:1.02,stiffness:1.02,drag:.98}),
 Middle:Object.freeze({phase:3.6,rate:.65,response:.36,amplitude:1.15,stiffness:.84,drag:1.07}),
 Right:Object.freeze({phase:5.15,rate:.77,response:.29,amplitude:1.05,stiffness:.92,drag:1.02})
});
class IndependentTentacle {
 constructor(spec){this.profile=PROFILES[spec.name]??PROFILES.Middle;this.reset();}
 reset(){this.active=false;this.turn=0;this.effort=0;this.strength=0;this.time=0;}
 update(dt,body,effort,time,amount){
  if(amount<=0){if(this.active)this.reset();return;}
  const p=this.profile;
  if(!this.active){this.turn=body.turnLag;this.effort=effort;this.active=true;}
  const response=1-Math.exp(-Math.max(0,dt)/p.response);
  this.turn=mix(this.turn,body.turnLag,response);
  this.effort=mix(this.effort,effort,response);
  this.strength=clamp(amount,0,1);this.time=time;
 }
 release(index){return this.strength*smooth((index-GUIDED_LINKS)/(N-GUIDED_LINKS));}
 offset(index,body){
  const r=this.release(index);if(r===0)return 0;
  const u=index/N,p=this.profile,t=this.time;
  const sway=p.amplitude*(.29*Math.sin(t*p.rate+p.phase-u*2.8)+.11*Math.sin(t*(p.rate*.43)+p.phase*.73+u*1.9));
  const lag=clamp((this.turn-body.turnLag)*.18,-.28,.28);
  return r*(sway*(1-.45*this.effort)+lag);
 }
 stiffness(index){return mix(1,this.profile.stiffness,this.release(index));}
 drag(index){return mix(1,this.profile.drag,this.release(index));}
}
export { PROFILES, IndependentTentacle };
