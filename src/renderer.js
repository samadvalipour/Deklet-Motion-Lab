import { TAU, clamp, REST_HEADING } from './core.js';
import { drawBlinkEye } from './auto-blink.js';
import { combineGaze } from './eye-tracking.js';
import { expressionEye } from './eye-expressions.js';
import { drawEmotiveOverlays } from './emotive-overlays.js';

// Canvas renderer: smooth continuous paths, no 3D tentacle geometry or prerecorded frames.
function edgePath(ctx,e,a,b){let n=e.length;function px(i,f){return e[i].x+e[i].nx*e[i].w*f}function py(i,f){return e[i].y+e[i].ny*e[i].w*f}function side(f,rev){let first=rev?n-1:0;ctx.lineTo(px(first,f),py(first,f));for(let j=1;j<n-1;j++){let i=rev?n-1-j:j,k=rev?i-1:i+1;ctx.quadraticCurveTo(px(i,f),py(i,f),(px(i,f)+px(k,f))*.5,(py(i,f)+py(k,f))*.5);}let last=rev?0:n-1;ctx.lineTo(px(last,f),py(last,f))}ctx.beginPath();ctx.moveTo(px(0,a),py(0,a));side(a,false);let tip=e[n-1],prev=e[n-2],dl=Math.hypot(tip.x-prev.x,tip.y-prev.y)||1,cap=tip.w*.75;ctx.quadraticCurveTo(tip.x+(tip.x-prev.x)/dl*cap,tip.y+(tip.y-prev.y)/dl*cap,px(n-1,b),py(n-1,b));side(b,true);ctx.closePath();}
class Renderer {constructor(canvas,appearance){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.appearance=appearance;this.debug=false;this.w=0;this.h=0;this.dpr=1;this.order=[];}
 resize(w,h){this.w=w;this.h=h;this.dpr=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(w*this.dpr);this.canvas.height=Math.round(h*this.dpr);}
 ribbon(r,body,p,opacity=1){let c=this.ctx,e=r.geometry(body,p),a=r.points[0],b=e[e.length-1],d=r.depth,back=r.spec.dark,depthAlpha=r.dynamicDepth?.opacity()??0;let grad=c.createLinearGradient(a.x,a.y,b.x,b.y);if(back){grad.addColorStop(0,this.appearance.tint('#471083'));grad.addColorStop(.5,this.appearance.tint('#511292'));grad.addColorStop(1,this.appearance.tint('#482078'));}else{grad.addColorStop(0,this.appearance.tint('#4e0799'));grad.addColorStop(.25,this.appearance.tint('#7010b8'));grad.addColorStop(.55,this.appearance.tint('#a427eb'));grad.addColorStop(.8,this.appearance.tint('#bb3ff2'));grad.addColorStop(1,this.appearance.tint('#a42ce0'));}c.save();c.globalAlpha=opacity*(back?clamp(.83+depthAlpha,.76,.90):clamp(.95+d*.05+depthAlpha,.82,1));edgePath(c,e,-1,1);c.fillStyle=grad;c.fill();if(!back){let g=c.createLinearGradient(a.x,a.y,b.x,b.y);g.addColorStop(0,this.appearance.tint('#6921ba00'));g.addColorStop(.19,this.appearance.tint('#8e27d02b'));g.addColorStop(.48,this.appearance.tint('#e48cf3e8'));g.addColorStop(.67,this.appearance.tint('#f1a8f6'));g.addColorStop(.86,this.appearance.tint('#dc69f3a8'));g.addColorStop(1,this.appearance.tint('#ba43eb35'));c.fillStyle=g;c.globalAlpha*=.36;edgePath(c,e,-.50,.96);c.fill();edgePath(c,e,-.29,.91);c.fill();c.globalAlpha=opacity*clamp(.95+d*.05+depthAlpha,.82,1);edgePath(c,e,-.05,.83);c.fill();let g2=c.createLinearGradient(a.x,a.y,b.x,b.y);g2.addColorStop(0,this.appearance.tint('#f1a8ff00'));g2.addColorStop(.43,this.appearance.tint('#e8a3ff20'));g2.addColorStop(.66,this.appearance.tint('#f5b4ff75'));g2.addColorStop(1,this.appearance.tint('#e8a3ff00'));edgePath(c,e,.60,.91);c.fillStyle=g2;c.fill();}c.restore();}
 head(body,cycle,p,look,exact,blink=0,tracking=null,expression=null,overlays=null,clip=null,eyeReveal=1){let c=this.ctx,im=this.appearance.images,s=body.scale,yaw=exact?0:body.yaw*p.perspective,pitch=exact?0:body.pitch*p.perspective,rot=body.angle-REST_HEADING+body.roll,con=exact?0:cycle.squeeze;let sx=s*(1-.13*con)*(1-.10*Math.abs(yaw)),sy=s*(1+.15*con)*(1-.09*Math.abs(pitch));c.save();c.translate(body.x,body.y);c.rotate(rot);c.transform(sx,0,yaw*.10*s,sy,0,0);
 const deformation=exact?null:body.deformation;
 if(deformation)c.transform(deformation.sx,0,deformation.shear,deformation.sy,0,0);
 const breath=exact?null:body.breathing;if(breath)c.transform(breath.sx,0,0,breath.sy,0,0);
 const shape=exact?null:body.clipShape;if(shape)c.transform(shape.sx,0,0,shape.sy,0,0);
 let legacyX=0,legacyY=0;if(look){let dx=look.x-body.x,dy=look.y-body.y,cs=Math.cos(rot),sn=Math.sin(rot);legacyX=clamp((dx*cs+dy*sn)/100,-1,1)*3;legacyY=clamp((-dx*sn+dy*cs)/100,-1,1)*2;}const gaze=combineGaze(legacyX,legacyY,exact?null:tracking);let eyeShift=yaw*11+gaze.x,eyeY=pitch*8+gaze.y;
 if(tracking?.weight>0&&!exact){const weight=tracking.weight;eyeShift=eyeShift+(clamp(eyeShift,-9,9)-eyeShift)*weight;eyeY=eyeY+(clamp(eyeY,-5,5)-eyeY)*weight;}if(clip&&!exact){eyeShift=clamp(eyeShift+(clip.gazeX??0),-10,10);eyeY=clamp(eyeY+(clip.gazeY??0),-6,6);}if(exact||(eyeReveal===1&&blink===0&&!expression?.active&&Math.abs(eyeShift)+Math.abs(eyeY)<.65))c.drawImage(im.originalHead,-70,-44);else{c.drawImage(im.head,-70,-44);let eyeScale1=1-yaw*.12,eyeScale2=1+yaw*.13;const lid=blink>0?this.appearance.tint('#341049'):null;const e1=expressionEye(-4+eyeShift+(32-32*eyeScale1)*.5,-26+eyeY,32*eyeScale1,30,expression,0),e2=expressionEye(33+eyeShift*.72+(22-22*eyeScale2)*.5,-24+eyeY*.8,22*eyeScale2,28,expression,1);
 c.save();c.globalAlpha*=eyeReveal;drawBlinkEye(c,im.eye1,e1.x,e1.y,e1.w,e1.h,blink,lid);drawBlinkEye(c,im.eye2,e2.x,e2.y,e2.w,e2.h,blink,lid);c.restore();}
 if(!exact&&overlays?.active)drawEmotiveOverlays(c,overlays,hex=>this.appearance.tint(hex),eyeShift,eyeY);
 c.restore();}
 drawLogo(engine){
  const c=this.ctx,b=engine.body,p=engine.params,f=engine.logoMotion.frame,scale=engine.getCharacterScale(),top=f.top??0,rot=b.angle-REST_HEADING;
  c.save();c.translate(b.x,b.y);c.scale(scale,scale);c.translate(-b.x,-b.y);
  this.order.length=0;for(const r of engine.rigs)this.order.push(r);this.order.sort((a,b)=>a.depth-b.depth);
  // Project the trailing plane behind the opaque bell. Full links are retained.
  c.save();c.translate(b.x,b.y);c.rotate(rot);c.scale(1-.65*top,1-.94*top);c.rotate(-rot);c.translate(-b.x,-b.y);
  for(const r of this.order)this.ribbon(r,b,p);c.restore();
  if(top<=1e-6)this.head(b,engine.cycle,p,null,f.settled,0,null,null,null,f,1);
  else this.logoPitchHead(engine,top,rot);
  c.restore();
 }
 // Illustrated 2.5D cap proxy; the eyes are occluded by the rolling horizon,
 // not animated as independently fading layers.
 logoPitchHead(engine,top,rot){
  const c=this.ctx,b=engine.body,f=engine.logoMotion.frame,s=b.scale,cut=-45+91*top;
  c.save();c.translate(b.x,b.y);c.rotate(rot);c.scale(s,s);c.beginPath();c.rect(-90,cut,180,100);c.clip();c.scale(1/s,1/s);c.rotate(-rot);c.translate(-b.x,-b.y);
  this.head(b,engine.cycle,engine.params,null,false,0,null,null,null,f,1);c.restore();
  c.save();c.translate(b.x,b.y);c.rotate(rot);c.scale(s,s);
  const squash=b.clipShape;if(squash)c.transform(squash.sx,0,0,squash.sy,0,0);
  const low=-43+89*top,mid=(-43+low)*.5,ry=Math.max(.01,(low+43)*.5);
  c.globalAlpha*=Math.min(1,top/.16);
  c.beginPath();c.ellipse(0,mid,68,ry,-.04,0,TAU);c.clip();
  const tint=hex=>this.appearance.tint(hex),g=c.createRadialGradient(-24,mid-ry*.5,3,9,mid,Math.max(70,ry));
  g.addColorStop(0,tint('#e5b5ff'));g.addColorStop(.31,tint('#b877f4'));g.addColorStop(.73,tint('#8c35d8'));g.addColorStop(1,tint('#4b146e'));
  c.fillStyle=g;c.fillRect(-85,mid-ry-8,170,2*ry+16);
  c.fillStyle=tint('#f5dcff');c.globalAlpha*=.82;c.beginPath();c.ellipse(-24,mid-ry*.43,25,Math.max(1,ry*.14),-.32,0,TAU);c.fill();
  c.restore();
 }
 drawRigLab(engine){
  const c=this.ctx,b=engine.body,p=engine.params,r=engine.rigLab,scale=engine.getCharacterScale();
  c.save();c.translate(b.x,b.y);c.scale(scale,scale);c.translate(-b.x,-b.y);
  this.order.length=0;for(const ribbon of engine.rigs)this.order.push(ribbon);this.order.sort((a,b)=>a.depth-b.depth);
  for(const ribbon of this.order)this.ribbon(ribbon,b,p);
  this.head(b,engine.cycle,p,null,false,engine.effectiveParams.clipGesture?.blink??0,null,null,null,engine.effectiveParams.clipGesture,1);
  if(r.showHandles){
   const ribbon=engine.rigs[r.selected];c.lineWidth=1.4/scale;c.strokeStyle='#b9a0f5';c.setLineDash([3/scale,4/scale]);c.beginPath();ribbon.points.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();c.setLineDash([]);
   for(const h of r.handles(engine)){const selected=h.ribbon===r.selected;c.beginPath();c.arc(h.x,h.y,(selected?5.5:3.8)/scale,0,TAU);c.fillStyle=selected?'#e4ff83':'#b9a0f5';c.globalAlpha=selected?1:.62;c.fill();c.strokeStyle='#20182c';c.lineWidth=1.2/scale;c.stroke();}
  }
  c.restore();
  if(r.target){c.save();c.strokeStyle='#b9a0f5';c.lineWidth=1;c.beginPath();c.arc(r.target.x,r.target.y,8,0,TAU);c.stroke();c.restore();}
 }
 draw(engine){let c=this.ctx,b=engine.body,p=engine.params;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);if(engine.rigLab?.active){this.drawRigLab(engine);return;}if(engine.logoMotion?.frame){this.drawLogo(engine);return;}if(engine.behavior.target&&!engine.isAutonomousSwimming?.()){let t=engine.behavior.target;c.save();c.strokeStyle='#bba0e58c';c.lineWidth=1;c.beginPath();c.arc(t.x,t.y,8,0,TAU);c.stroke();c.beginPath();c.moveTo(t.x-13,t.y);c.lineTo(t.x-6,t.y);c.moveTo(t.x+6,t.y);c.lineTo(t.x+13,t.y);c.moveTo(t.x,t.y-13);c.lineTo(t.x,t.y-6);c.moveTo(t.x,t.y+6);c.lineTo(t.x,t.y+13);c.stroke();c.restore();}
// Scale the entire character around its bell center; leave physics and target marker in world coordinates.
c.save();const scale=engine.getCharacterScale();if(scale!==1){c.translate(b.x,b.y);c.scale(scale,scale);c.translate(-b.x,-b.y);}
this.order.length=0;for(let r of engine.rigs)this.order.push(r);this.order.sort((a,b)=>a.depth-b.depth);for(let r of this.order)this.ribbon(r,b,p);this.head(b,engine.cycle,p,engine.behavior.lookTarget,engine.exact,Math.max(engine.autoBlink?.closure??0,engine.effectiveParams?.clipGesture?.blink??0),engine.eyeTracking,engine.eyeExpressions,engine.emotiveOverlays,engine.effectiveParams?.clipGesture);if(this.debug){c.save();c.lineWidth=1;c.strokeStyle='#d3ffb5';c.fillStyle='#ddffc8';for(let r of engine.rigs){c.beginPath();r.points.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();for(let q of r.points){c.beginPath();c.arc(q.x,q.y,2,0,TAU);c.fill();}}c.strokeStyle='#f8d6ff';c.beginPath();c.arc(b.x,b.y,7,0,TAU);c.moveTo(b.x,b.y);c.lineTo(b.x+Math.cos(b.angle)*75,b.y+Math.sin(b.angle)*75);c.stroke();c.restore();}c.restore();if(this.debug){c.save();c.strokeStyle='#6cdbff';c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+b.vx*.5,b.y+b.vy*.5);c.stroke();c.restore();}}
}

export { Renderer };
