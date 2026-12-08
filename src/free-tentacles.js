import { clamp, mix, smooth, wrap, N } from './core.js';

// Only the first two links receive additional guidance.
const GUIDED_LINKS=2;
function distalFreedom(index,amount){return amount*smooth((index-GUIDED_LINKS)/(N-GUIDED_LINKS));}
function freeDirection(body,rootAngle,depth,rootX,time){
 const phase=depth*2.8+rootX*.035;
 const sway=.76*Math.sin(time*.69+phase)+.29*Math.sin(time*.31+phase*1.7);
 const speed=Math.hypot(body.vx,body.vy);
 const trailing=speed>1e-6?wrap(Math.atan2(-body.vy,-body.vx)-rootAngle):0;
 const travel=smooth(speed/85)*.83,fan=clamp(rootX/45,-1,1)*.30;
 return rootAngle+clamp(mix(sway,clamp(trailing,-1.35,1.35),travel)+fan,-1.35,1.35);
}
function freeSpring(index,amount){
 if(index<=GUIDED_LINKS)return 1+amount*.65;
 return mix(1,.24,distalFreedom(index,amount));
}
export { GUIDED_LINKS, distalFreedom, freeDirection, freeSpring };
