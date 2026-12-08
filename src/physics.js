import { clamp, mix, smooth, wrap, REST_HEADING } from './core.js';
import { OrganicIdle } from './organic-idle.js';
import { bodyCurrent } from './water-current.js';
import { organicSqueeze, propulsionBlend, organicThrust, glideDrag } from './organic-propulsion.js';

// A continuous, asymmetric pulse. Rapid contraction, then long recovery/glide.
class SwimCycle {constructor(){this.phase=.02;this.squeeze=0;this.thrust=0;this.label='Expansion'} update(dt,effort,p){this.phase=(this.phase+dt*(.41+.52*effort)*Math.sqrt(p.speed))%1;let t=this.phase;let c=t<.22?0:t<.41?smooth((t-.22)/.19):t<.54?1-smooth((t-.41)/.13)*.20: .8*(1-smooth((t-.54)/.46));const organic=(p.organicPropulsion??0)*smooth(effort/.25);
 if(organic>0)c=mix(c,organicSqueeze(t),organic);
 this.squeeze=c*p.contraction*(.18+.82*effort);this.thrust=t>.25&&t<.55?Math.sin(Math.PI*(t-.25)/.30)**1.5:0;this.label=t<.22?'Expansion':t<.41?'Contraction':t<.55?'Propulsion':'Recovery / glide';}}

class Body {constructor(x,y,s){this.x=x;this.y=y;this.vx=0;this.vy=0;this.angle=REST_HEADING;this.omega=0;this.scale=this.baseScale=s;this.yaw=0;this.pitch=0;this.roll=0;this.turnLag=0;this.depth=0;this.effort=0;this.calm=1;}}
class Behavior {constructor(body,p){this.body=body;this.p=p;this.mode='idle';this.target=null;this.angleTarget=null;this.lookTarget=null;this.idleMotion=new OrganicIdle();}
 update(dt,cycle){let b=this.body,p=this.p;let dx=this.target?this.target.x-b.x:0,dy=this.target?this.target.y-b.y:0,dist=Math.hypot(dx,dy),vel=Math.hypot(b.vx,b.vy);let active=this.mode==='swim'&&this.target;
 const floating=this.idleMotion.update(dt,b,this.mode==='idle'&&!this.target&&this.angleTarget===null,p.organicIdle??0);
 let desired=active?Math.atan2(dy,dx):this.angleTarget??b.angle;let maxSpeed=155*p.speed,brake=125+80*p.resistance;let goalSpeed=active?Math.min(maxSpeed,Math.sqrt(2*brake*Math.max(0,dist-5)),dist*2.3):0;let effort=active?clamp((goalSpeed-vel*.36)/maxSpeed,0,1):0;effort*=p.anticipationDrive??1;b.effort=mix(b.effort,effort,1-Math.exp(-dt*4));let error=wrap(desired-b.angle);let turnK=12*p.turning,turnD=5.8*Math.sqrt(p.turning);b.omega=clamp(b.omega+(error*turnK-b.omega*turnD)*dt,-3.3*p.turning,3.3*p.turning);b.angle+=b.omega*dt;b.turnLag=mix(b.turnLag,b.omega,1-Math.exp(-dt*3));b.calm=mix(b.calm,this.mode==='settle'?0:1,1-Math.exp(-dt*2));cycle.update(dt,b.effort,p);cycle.squeeze*=b.calm;let yawGoal=clamp(Math.sin(b.angle-REST_HEADING)*.85+b.omega*.12,-1,1),pitchGoal=clamp(-Math.cos(b.angle)*.24+vel/maxSpeed*.17,-.45,.45);if(floating)pitchGoal+=this.idleMotion.pitch;
 b.yaw=mix(b.yaw,yawGoal,1-Math.exp(-dt*4));b.pitch=mix(b.pitch,pitchGoal,1-Math.exp(-dt*3));b.roll=mix(b.roll,floating?b.omega*.07+this.idleMotion.roll:b.omega*.07,1-Math.exp(-dt*5));b.scale=mix(b.scale,b.baseScale*(1+b.depth*.22),1-Math.exp(-dt*3));let drag=1.12+1.55*p.resistance;let ax=0,ay=0;if(active&&dist>2){let ux=dx/dist,uy=dy/dist;let alignment=clamp((Math.cos(error)+.25)/1.25,0,1);let drive=goalSpeed*drag*.56+cycle.thrust*maxSpeed*drag*1.5;
 const organic=propulsionBlend(p.organicPropulsion??0,dist);
 if(organic>0)drive=mix(drive,organicThrust(goalSpeed,drag,cycle.phase),organic);
 let thrust=drive*p.propulsion*alignment*clamp(dist/62,0,1);let forward=b.vx*Math.cos(b.angle)+b.vy*Math.sin(b.angle);thrust*=clamp((goalSpeed*1.25-forward)/(Math.max(25,goalSpeed*.8)),0,1);ax=Math.cos(b.angle)*thrust;ay=Math.sin(b.angle)*thrust;let cross=-Math.sin(b.angle)*b.vx+Math.cos(b.angle)*b.vy;ax+=Math.sin(b.angle)*cross*1.15;ay-=Math.cos(b.angle)*cross*1.15;if(dist<85){ax+=(ux*goalSpeed-b.vx)*2.5;ay+=(uy*goalSpeed-b.vy)*2.5;}
 if(organic>0)drag=glideDrag(drag,cycle.phase,organic);
 const anticipation=p.anticipationDrive??1;if(anticipation!==1){ax*=anticipation;ay*=anticipation;}
 }else if(this.mode==='settle')drag+=4;
 if(floating){ax+=this.idleMotion.ax;ay+=this.idleMotion.ay;}
 if(p.waterCurrent>0){const force=bodyCurrent(p.currentTime??0,p.waterCurrent,this.mode,dist,this.angleTarget!==null);ax+=force.x;ay+=force.y;}
 b.vx+=(ax-b.vx*drag)*dt;b.vy+=(ay-b.vy*drag)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(active&&dist<6&&vel<10){this.mode='idle';this.target=null;} }
}

export { Body, Behavior, SwimCycle };
