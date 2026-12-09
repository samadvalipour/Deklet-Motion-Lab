import { clamp, mix, smooth, wrap, REST_HEADING } from './core.js';

const RIG_CHANNELS=Object.freeze({yaw:[-1,1,0],pitch:[-1,1,0],roll:[-180,180,0],stretch:[-.25,.25,0],gazeX:[-6,6,0],gazeY:[-4,4,0],blink:[0,1,0],blend:[0,1,1],physics:[0,1,.65]});
const RAD=Math.PI/180;
const RIBBON_CHANNELS=Object.freeze({root:[-155,155],middle:[-155,155],tip:[-155,155]});
const PRESETS=Object.freeze({
 neutral:{},wave:{roll:-7,gazeX:-3,ribbons:[{}, {root:130,middle:45,tip:-30},{},{}]},
 gather:{stretch:-.17,ribbons:[{root:55,middle:65,tip:20},{root:65,middle:65,tip:10},{root:-60,middle:-65,tip:-20},{root:-70,middle:-60,tip:-15}]},
 reach:{roll:12,gazeX:4,ribbons:[{}, {},{root:-65,middle:-25,tip:20},{root:-105,middle:-40,tip:18}]},
 celebrate:{stretch:.14,ribbons:[{root:20,middle:30},{root:125,middle:40,tip:-15},{root:-95,middle:-55,tip:12},{root:-125,middle:-40,tip:15}]}
});
function neutralPose(){return {...Object.fromEntries(Object.entries(RIG_CHANNELS).map(([k,v])=>[k,v[2]])),ribbons:Array.from({length:4},()=>({root:0,middle:0,tip:0}))};}
function posePreset(name){const p=neutralPose(),v=PRESETS[name];if(!v)throw new RangeError('Unknown pose '+name);for(const k of Object.keys(RIG_CHANNELS))if(Number.isFinite(v[k]))p[k]=v[k];if(v.ribbons)for(let i=0;i<4;i++)Object.assign(p.ribbons[i],v.ribbons[i]);return p;}
function constrainAngle(r,i,prev,bend,desired){
 const n=r.points.length-1,w=Math.max(r.points[i-1].w,r.points[i].w,r.points[Math.min(n,i+1)].w);
 const limit=i===1?.35:Math.min(.43,1.18*Math.min(r.lengths[i-1],r.lengths[Math.min(n-1,i)])/(w*Math.max(1,r.scale)));
 let d=clamp(wrap(desired-prev),-limit,limit);
 if(i>1){const lo=Math.max(-limit,bend-.10),hi=Math.min(limit,bend+.10);if(lo<=hi)d=clamp(d,lo,hi);}
 return d;
}
// Pure FK: controls describe broad, overlapping curvature zones, not hard hinges.
function desiredAngles(r,rot,controls,blend,trail=0,phase=0){
 const n=r.points.length-1,root=r.points[0],base=Math.atan2(root.ty-r.collar.y,root.tx-r.collar.x),out=[];
 let a=base,d=0;
 for(let i=1;i<=n;i++){
  const u=i/n,rest=r.angles[i-1]+rot,
   offset=RAD*blend*(controls.root*smooth(u/.28)+controls.middle*smooth((u-.18)/.45)+controls.tip*smooth((u-.58)/.42)),
   goal=rest+offset+trail*smooth(u)+phase*Math.sin(Math.PI*u);
  d=constrainAngle(r,i,a,d,goal);a+=d;out.push(a);
 }
 return out;
}
function endpoint(r,angles,scale,index){let x=r.points[0].tx,y=r.points[0].ty;for(let j=0;j<index;j++){x+=Math.cos(angles[j])*r.lengths[j]*scale;y+=Math.sin(angles[j])*r.lengths[j]*scale;}return {x,y};}
// Bounded coordinate-descent IK over three curvature controls. The target is
// best-effort, with the same length and curvature constraints as forward posing.
function solveHandle(r,rot,controls,blend,scale,index,target){
 const keys=index<r.lengths.length*.7?['root','middle']:['root','middle','tip'];
 const best={...controls},cost=p=>{const q=endpoint(r,desiredAngles(r,rot,p,blend),scale,index);return (q.x-target.x)**2+(q.y-target.y)**2;};
 let error=cost(best);
 for(const step of [48,24,12,6,3,1,.25]){
  for(let pass=0;pass<3;pass++)for(const key of keys){
   let winner=best[key],score=error;
   for(const direction of [-1,1]){const candidate={...best,[key]:clamp(best[key]+direction*step,...RIBBON_CHANNELS[key])},v=cost(candidate);if(v<score){score=v;winner=candidate[key];}}
   best[key]=winner;error=score;
  }
 }
 return {controls:best,error:Math.sqrt(error)};
}
class RigLab {
 constructor(){this.active=false;this.pose=neutralPose();this.current=neutralPose();this.memory=[];this.selected=1;this.target=null;this.drive=false;this.showHandles=true;this.ikError=null;this.phase=0;}
 enter(e){
  if(this.active)return;
  this.active=true;this.current=neutralPose();this.memory=[];this.phase=0;this.target=null;this.ikError=null;
  const b=e.body;b.x=e.renderer.w*.5+30*b.baseScale*e.getCharacterScale();b.y=e.renderer.h*.5-75*b.baseScale*e.getCharacterScale();
  b.angle=REST_HEADING;b.vx=b.vy=b.omega=0;b.scale=b.baseScale;
  e.behavior.target=e.behavior.angleTarget=e.behavior.lookTarget=null;e.behavior.mode='idle';e.behavior.idleMotion.reset();e.softBody.reset(b);e.breathing.reset(b);e.cycle.squeeze=0;
  e.exact=false;this.update(0,e,true);
 }
 exit(e){if(!this.active)return;this.active=false;this.target=null;this.memory=[];delete e.body.clipShape;e.effectiveParams.clipGesture=null;e.behavior.target=e.behavior.angleTarget=null;e.behavior.mode='idle';e.behavior.idleMotion.reset();}
 set(k,v){if(!Object.hasOwn(RIG_CHANNELS,k)||!Number.isFinite(v))return;const [min,max]=RIG_CHANNELS[k];this.pose[k]=clamp(v,min,max);}
 setRibbon(i,k,v){if(!Number.isInteger(i)||i<0||i>3||!Object.hasOwn(RIBBON_CHANNELS,k)||!Number.isFinite(v))return;this.pose.ribbons[i][k]=clamp(v,...RIBBON_CHANNELS[k]);}
 preset(name){const {physics,blend}=this.pose;this.pose=posePreset(name);this.pose.physics=physics;this.pose.blend=blend;this.ikError=null;}
 setTarget(x,y){if(Number.isFinite(x+y)){this.target={x,y};this.drive=true;}}
 setDrive(v){this.drive=Boolean(v);if(!v)this.target=null;}
 handles(e){return e.rigs.flatMap((r,i)=>[Math.floor(r.lengths.length*.5),r.lengths.length].map(j=>({ribbon:i,index:j,x:r.points[j].x,y:r.points[j].y})));}
 drag(e,ribbon,index,x,y){const r=e.rigs[ribbon];if(!r||!Number.isFinite(x+y)||![Math.floor(r.lengths.length*.5),r.lengths.length].includes(index))return;
  this.selected=ribbon;this.pose.blend=1;const rot=e.body.angle-REST_HEADING+e.body.roll;
  const result=solveHandle(r,rot,this.pose.ribbons[ribbon],1,e.body.scale,index,{x,y});this.pose.ribbons[ribbon]=result.controls;this.ikError=result.error;
 }
 update(dt,e,instant=false){
  const p=this.pose,c=this.current,b=e.body,rate=instant?1:1-Math.exp(-dt*14);
  for(const k of Object.keys(RIG_CHANNELS))c[k]=mix(c[k],p[k],rate);
  for(let i=0;i<4;i++)for(const k of Object.keys(RIBBON_CHANNELS))c.ribbons[i][k]=mix(c.ribbons[i][k],p.ribbons[i][k],rate);
  this.phase+=dt;
  const params={...e.params,organicIdle:0,waterCurrent:0,independentTentacles:0,freeTentacles:0,dynamicDepth:0,wave:0};
  if(this.drive&&(this.target||Math.hypot(b.vx,b.vy)>1)){
   e.effectiveParams=Object.assign(e.effectiveParams,params);e.behavior.p=e.effectiveParams;
   e.behavior.target=this.target;e.behavior.mode=this.target?'swim':'idle';e.behavior.update(dt,e.cycle);this.target=e.behavior.target;
  }else{b.vx=b.vy=b.omega=b.turnLag=b.effort=0;e.cycle.squeeze=0;}
  b.scale=b.baseScale;b.yaw=c.yaw*c.blend;b.pitch=c.pitch*c.blend;b.roll=c.roll*RAD*c.blend;b.calm=1;
  const stretch=c.stretch*c.blend;b.clipShape={sx:1/(1+stretch),sy:1+stretch};
  delete b.deformation;delete b.breathing;
  e.effectiveParams.clipGesture={gazeX:c.gazeX*c.blend,gazeY:c.gazeY*c.blend,blink:c.blink*c.blend};
  e.exact=false;
  const rot=b.angle-REST_HEADING+b.roll,speed=Math.hypot(b.vx,b.vy);
  for(let i=0;i<4;i++){
   const r=e.rigs[i];r.targets(b,e.cycle,params,0,0,true,0);
   // targets(exact=false) shares the exact same head squash/roll transform.
   r.targets(b,e.cycle,params,0,0,false,0);
   const root=r.points[0],controls=c.ribbons[i],motion=wrap(Math.atan2(-b.vy,-b.vx)-(r.angles.at(-1)+rot)),trail=clamp(motion,-1.8,1.8)*smooth(speed/110)*c.physics*.65;
   const neutral=Object.values(controls).every(v=>Math.abs(v*c.blend)<1e-8)&&Math.abs(trail)<1e-8&&Math.abs(rot)<1e-8;
   const target=neutral?r.angles.slice():desiredAngles(r,rot,controls,c.blend,trail,.07*c.physics*smooth(speed/45)*Math.sin(this.phase*5-i*.9));
   const state=this.memory[i]??(this.memory[i]=target.map(a=>({a,v:0})));
   root.x=root.ox=root.tx;root.y=root.oy=root.ty;
   let a=Math.atan2(root.y-r.collar.y,root.x-r.collar.x),d=0;
   for(let j=1;j<r.points.length;j++){
    const m=state[j-1],goal=target[j-1],u=j/r.lengths.length,old=m.a;
    if(instant||c.physics<.001){m.a=goal;m.v=0;}
    else{const hz=mix(19,7.5-1.5*u,c.physics);m.v+=(wrap(goal-m.a)*hz*hz-2*hz*m.v)*dt;m.a+=m.v*dt;}
    const natural=neutral&&Math.abs(wrap(m.a-goal))<1e-6;
    if(natural){m.a=goal;d=wrap(m.a-a);}else{d=constrainAngle(r,j,a,d,m.a);const constrained=a+d;if(Math.abs(wrap(constrained-m.a))>.025)m.v*=.35;m.a=constrained;}
    const prev=r.points[j-1],q=r.points[j],len=r.lengths[j-1]*b.scale;
    q.ox=q.x;q.oy=q.y;q.x=prev.x+Math.cos(m.a)*len;q.y=prev.y+Math.sin(m.a)*len;q.tx=q.x;q.ty=q.y;a=m.a;
   }
  }
 }
}
export { RIG_CHANNELS, RIBBON_CHANNELS, PRESETS, neutralPose, posePreset, desiredAngles, endpoint, solveHandle, RigLab };
