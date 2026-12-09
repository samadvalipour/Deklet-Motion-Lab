import { clamp, mix, REST_HEADING, N, FIXED, DEFAULTS, RIBBONS } from './core.js';
import { Appearance } from './appearance.js';
import { Renderer } from './renderer.js';
import { Body, Behavior, SwimCycle } from './physics.js';
import { RibbonRig } from './ribbon-rig.js';
import { FeatureManager } from './feature-manager.js';
import { FEATURE_DEFINITIONS } from './feature-definitions.js';
import { SoftBody } from './soft-body.js';
import { AutoBlink } from './auto-blink.js';
import { EyeTracking } from './eye-tracking.js';
import { EyeExpressions, EYE_EXPRESSIONS } from './eye-expressions.js';
import { EmotiveOverlays } from './emotive-overlays.js';
import { Anticipation } from './anticipation.js';
import { AutonomousMovement } from './autonomous-movement.js';
import { Breathing } from './breathing.js';
import { AnimationPlayer } from './animation-player.js';
import { ANIMATION_CLIPS, getAnimation } from './animation-registry.js';
import { LOGO_CLIPS, getLogo, LogoMotion } from './logo-motion.js';
import { RigLab } from './rig-lab.js';

const CHARACTER_SCALE=Object.freeze({min:.5,max:2,default:1,step:.01});

class Deklet {constructor(canvas){this.characterScale=CHARACTER_SCALE.default;this.params={...DEFAULTS};this.features=new FeatureManager(FEATURE_DEFINITIONS,this.params);this.effectiveParams={...this.params};this.appearance=new Appearance();this.renderer=new Renderer(canvas,this.appearance);this.body=new Body(0,0,.85);this.cycle=new SwimCycle();this.rigs=RIBBONS.map(r=>new RibbonRig(r));this.behavior=new Behavior(this.body,this.effectiveParams);this.time=0;this.exact=false;this.running=true;this.acc=0;this.fps=60;this.last=0;this.ready=this.appearance.ready;this.resize(canvas.clientWidth,canvas.clientHeight,true);this.restoreOriginalPose();this.exact=false;this.ready.then(()=>requestAnimationFrame(this.frame.bind(this)));}
 resize(w,h,first=false){let oldW=this.renderer.w,oldH=this.renderer.h;this.renderer.resize(w,h);let s=clamp(Math.min(w/650,h/520),.50,1.03)*.86;this.body.baseScale=s;if(first){this.body.x=w*.52;this.body.y=h*.38;this.body.scale=s;}else{let dx=(w-oldW)*.5,dy=(h-oldH)*.5;this.body.x+=dx;this.body.y+=dy;this.behavior.idleMotion.shift(dx,dy);this.animation?.shift(dx,dy);for(let r of this.rigs)for(let q of r.points){q.x+=dx;q.ox+=dx;q.y+=dy;q.oy+=dy;}}if(this.logoMotion?.clip)this.logoMotion.update(0,this);if(this.rigLab?.active)this.rigLab.update(0,this,true);}
 swimTo(x,y){if(!Number.isFinite(x+y))return this;this.stopAnimation();this.exact=false;this.autonomousMovement.manual();this.behavior.target={x,y};this.behavior.mode='swim';this.behavior.angleTarget=null;return this;}
 turnTo(angle){if(!Number.isFinite(angle))return this;this.stopAnimation();this.exact=false;this.autonomousMovement.manual(true);this.behavior.target=null;this.behavior.mode='idle';this.behavior.angleTarget=angle;return this;}
 lookAt(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return this;this.exact=false;this.behavior.lookTarget={x,y};return this;}
 clearLook(){this.behavior.lookTarget=null;return this;}
 setEyeExpression(name){const index=EYE_EXPRESSIONS.indexOf(name);if(index<0)throw new RangeError('Unknown eye expression: '+name);this.features.setParameter('eyeExpressions','expression',index);return this;}
 getEyeExpression(){return EYE_EXPRESSIONS[this.features.getParameter('eyeExpressions','expression')];}
 setColor(value){this.appearance.setColor(value);return this;}
 setSpeed(v){this.params.speed=clamp(Number(v)||1,.25,2.5);return this;}
 setDepth(v){this.exact=false;this.body.depth=clamp(Number(v)||0,-1,1);return this;}
 stop(){this.stopAnimation();this.exact=false;this.autonomousMovement.manual(true);this.behavior.mode='idle';this.behavior.target=null;this.behavior.angleTarget=null;return this;}
 idle(){this.stop();this.autonomousMovement.manual(false);return this;}
 settle(){this.stop();this.behavior.mode='settle';return this;}
 restoreOriginalPose(){this.rigLab??=new RigLab();this.rigLab.exit(this);this.logoMotion??=new LogoMotion();this.logoMotion.clear();this.animation??=new AnimationPlayer();this.animation.clear();this.animation.events=[];delete this.body.clipShape;this.effectiveParams.clipGesture=null;this.breathing??=new Breathing();this.breathing.reset(this.body);this.autonomousMovement??=new AutonomousMovement();this.autonomousMovement.reset(true);this.autonomousMovement.wasEnabled=this.features.isEnabled('autonomousMovement');this.anticipation??=new Anticipation();this.anticipation.reset();this.emotiveOverlays??=new EmotiveOverlays();this.emotiveOverlays.reset();this.eyeExpressions??=new EyeExpressions();this.eyeExpressions.reset();this.features.setParameter('eyeExpressions','expression',0);this.eyeTracking??=new EyeTracking();this.eyeTracking.reset();this.autoBlink??=new AutoBlink();this.autoBlink.reset();this.behavior.idleMotion.reset();this.softBody??=new SoftBody();this.softBody.reset(this.body);let b=this.body;b.vx=b.vy=b.omega=b.yaw=b.pitch=b.roll=b.turnLag=b.effort=0;b.angle=REST_HEADING;b.depth=0;b.calm=1;b.scale=b.baseScale;this.behavior.target=this.behavior.angleTarget=this.behavior.lookTarget=null;this.behavior.mode='idle';this.cycle.phase=.02;this.cycle.squeeze=0;this.exact=true;for(let r of this.rigs){r.targets(b,this.cycle,this.params,0,0,true);r.reset();}return this;}
 listAnimations(){return [...ANIMATION_CLIPS,...LOGO_CLIPS].map(c=>({id:c.id,names:c.names,duration:c.duration,intent:c.intent,group:c.group??'character'}));}
 playAnimation(id,{speed=this.animation.speed,repeat=false}={}){this.rigLab?.exit(this);const logo=getLogo(id);if(logo){this.animation.clear();this.animation.events=[];this.effectiveParams.clipGesture=null;this.behavior.target=this.behavior.angleTarget=null;this.behavior.mode='idle';this.autonomousMovement.manual(true);this.running=true;this.logoMotion.play(logo,{speed,repeat});this.logoMotion.update(0,this);return this;}const clip=getAnimation(id);this.stopLogoMotion();this.logoMotion.drainEvents();this.exact=false;this.running=true;this.behavior.target=this.behavior.angleTarget=null;this.behavior.mode='idle';this.autonomousMovement.manual(true);this.animation.setSpeed(speed);this.animation.repeat=Boolean(repeat);this.animation.play(clip,this.body,this.renderer?.w??800,this.renderer?.h??600,this.characterScale??1);return this;}
 stopLogoMotion(){if(this.logoMotion?.clip){this.logoMotion.stop();this.exact=false;const b=this.body;b.x=clamp(b.x,0,this.renderer.w);b.y=clamp(b.y,0,this.renderer.h);b.scale=b.baseScale;b.vx=b.vy=b.omega=0;b.angle=REST_HEADING;delete b.clipShape;this.softBody.reset(b);this.breathing.reset(b);this.behavior.idleMotion.reset();for(const r of this.rigs){r.targets(b,this.cycle,this.params,0,0,true);r.reset();}}return this;}
 stopAnimation(){this.rigLab?.exit(this);this.stopLogoMotion();this.animation?.stop();return this;}
 pauseAnimation(value=true){if(this.logoMotion?.active){this.logoMotion.paused=Boolean(value);return this;}if(this.animation.clip)this.animation.paused=Boolean(value);return this;}
 seekAnimation(time){if(this.logoMotion?.clip){this.logoMotion.seek(time);this.logoMotion.update(0,this);return this;}this.animation.seek(time);if(!this.running&&this.animation.pendingSeek)this.update(FIXED);return this;}
 setAnimationSpeed(v){this.logoMotion?.setSpeed(v);this.animation.setSpeed(v);return this;}
 setAnimationRepeat(v){if(this.logoMotion)this.logoMotion.repeat=Boolean(v);this.animation.repeat=Boolean(v);return this;}
 getAnimationState(){return this.logoMotion?.clip?this.logoMotion.state():this.animation.state();}
 drainAnimationEvents(){return [...this.animation.drainEvents(),...(this.logoMotion?.drainEvents()??[])];}
 enterRigLab(){if(this.rigLab.active)return this;this.stopAnimation();this.animation.clear();this.animation.events=[];this.logoMotion.clear();this.autonomousMovement.manual(true);this.running=true;this.rigLab.enter(this);return this;}
 exitRigLab(){if(this.rigLab.active){this.rigLab.exit(this);this.restoreOriginalPose();}return this;}
 getColor(){return this.appearance.color;}
 onColorChange(listener){this.appearance.onColorChange=listener;return this;}
 getParameter(key){return this.params[key];}
 setParameter(key,value){if(Object.hasOwn(DEFAULTS,key)&&Number.isFinite(value))this.params[key]=value;return this;}
 // Visual size is independent of the simulation scale and viewport size.
 setCharacterScale(value){if(Number.isFinite(value))this.characterScale=clamp(value,CHARACTER_SCALE.min,CHARACTER_SCALE.max);if(this.logoMotion?.clip)this.logoMotion.update(0,this);return this;}
 getCharacterScale(){return this.characterScale;}
 getSize(){return {width:this.renderer.w,height:this.renderer.h};}
 isAutonomousSwimming(){return Boolean(this.autonomousMovement.owner&&this.behavior.target===this.autonomousMovement.owner);}
 setRunning(value){this.running=Boolean(value);return this;}
 isRunning(){return this.running;}
 setDebug(value){this.renderer.debug=Boolean(value);return this;}
 getState(){const b=this.body;let max=0;for(const r of this.rigs)for(let i=1;i<=N;i++){const a=r.points[i-1],q=r.points[i],l=r.lengths[i-1]*b.scale;max=Math.max(max,Math.abs(Math.hypot(q.x-a.x,q.y-a.y)-l)/l);}return {fps:this.fps,exact:this.exact,running:this.running,mode:this.behavior.mode,phase:this.cycle.label,phaseProgress:this.cycle.phase,speed:Math.hypot(b.vx,b.vy),maxLinkError:max};}
 update(dt){
  if(this.rigLab?.active){this.rigLab.update(dt,this);return;}
  if(this.logoMotion?.clip){if(!this.logoMotion.paused||this.logoMotion.pendingSeek)this.logoMotion.update(dt,this);return;}
  if(this.exact||this.animation.paused&&!this.animation.pendingSeek)return;
  this.features.advance(dt);
  // Preserve the public base parameters; only simulation consumers see weighted values.
  const p=Object.assign(this.effectiveParams,this.params);
  p.contraction*=this.features.weight('bellContraction');
  p.wave*=this.features.weight('tentacleWave');
  p.freeTentacles=this.features.weight('freeTentacles')*this.features.getParameter('freeTentacles','intensity');
  p.organicIdle=this.features.weight('organicIdle')*this.features.getParameter('organicIdle','intensity');
  p.independentTentacles=this.features.weight('independentTentacles')*this.features.getParameter('independentTentacles','intensity');
  p.waterCurrent=this.features.weight('waterCurrent')*this.features.getParameter('waterCurrent','intensity');
  p.organicPropulsion=this.features.weight('organicPropulsion')*this.features.getParameter('organicPropulsion','intensity');
  p.softBody=this.features.weight('softBody')*this.features.getParameter('softBody','intensity');
  p.dynamicDepth=this.features.weight('dynamicDepth')*this.features.getParameter('dynamicDepth','intensity');
  const previousVx=this.body.vx,previousVy=this.body.vy;
  this.time+=dt;p.currentTime=this.time;
  const anim=this.animation.advance(dt);delete this.body.clipShape;p.clipGesture=null;const previousPose=anim?{x:this.body.x,y:this.body.y,angle:this.body.angle}:null;
  if(!this.animation.active&&!anim)this.autonomousMovement.update(dt,this.behavior,this.features.isEnabled('autonomousMovement'),this.features.getParameter('autonomousMovement','activity'),this.renderer?.w??0,this.renderer?.h??0,this.getCharacterScale()??1);
  p.anticipationDrive=this.anticipation.update(dt,this.body,this.behavior.mode==='swim'?this.behavior.target:null,this.features.weight('anticipation'),this.features.getParameter('anticipation','intensity'));
  this.behavior.update(dt,this.cycle);
  if(anim){this.animation.apply(this.body,anim,dt,previousPose);p.clipGesture=anim.pose;if(!anim.release){this.body.yaw=clamp(Math.sin(this.body.angle-REST_HEADING)*.85,-1,1);this.body.roll=0;this.body.turnLag=0;}}
  this.softBody.update(dt,this.body,previousVx,previousVy,p.softBody);
  this.breathing.update(dt,this.body,this.behavior.mode==='idle'&&this.behavior.angleTarget===null,this.features.weight('breathing'),this.features.getParameter('breathing','intensity'),this.features.getParameter('breathing','rate'));
  this.autoBlink.update(dt,this.features.weight('autoBlink'),this.features.getParameter('autoBlink','rate'));
  this.eyeTracking.update(dt,this.body,this.behavior.lookTarget??this.behavior.target,this.features.weight('eyeTracking'),this.features.getParameter('eyeTracking','intensity'));
  this.eyeExpressions.update(dt,anim?.pose.expression??this.features.getParameter('eyeExpressions','expression'),this.features.weight('eyeExpressions'),this.features.getParameter('eyeExpressions','intensity'));
  this.emotiveOverlays.update(dt,anim?.pose.expression??this.features.getParameter('eyeExpressions','expression'),this.features.weight('emotiveOverlays'),this.features.getParameter('emotiveOverlays','intensity'),this.features.getParameter('emotiveOverlays','style'));
  for(const r of this.rigs){r.targets(this.body,this.cycle,p,this.time,this.body.effort,false,dt);if(anim?.seek){r.reset();r.step(dt,this.body,p);}else r.step(dt,this.body,p);}
 }
 frame(now){if(!this.last)this.last=now;let dt=clamp((now-this.last)/1000,0,.05);this.last=now;if(dt>0)this.fps=mix(this.fps,1/dt,.05);if(this.running){this.acc+=dt;while(this.acc>=FIXED){this.update(FIXED);this.acc-=FIXED;}}this.renderer.draw(this);requestAnimationFrame(this.frame.bind(this));}}

export { Deklet, CHARACTER_SCALE };
