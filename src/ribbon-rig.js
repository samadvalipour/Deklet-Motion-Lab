import { TAU, clamp, mix, wrap, REST_HEADING, N, CURVE_SAMPLES, ROOT_OVERLAP } from './core.js';
import { GUIDED_LINKS, distalFreedom, freeDirection, freeSpring } from './free-tentacles.js';
import { IndependentTentacle } from './independent-tentacles.js';
import { sampleCurrent, ribbonCurrentGain } from './water-current.js';
import { solveRibbonConstraints } from './ribbon-constraints.js';
import { deformBellPoint } from './soft-body.js';
import { DynamicDepth } from './dynamic-depth.js';
import { guideRibbonPose } from './expressive-pose.js';

function cat(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)}
function sampleRibbon(spec){const raw=[],p=spec.points,w=spec.width;let total=0;for(let i=0;i<p.length-1;i++)for(let j=0;j<12;j++){let t=j/12,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],x=cat(a[0],b[0],c[0],d[0],t)-157,y=cat(a[1],b[1],c[1],d[1],t)-110;if(raw.length)total+=Math.hypot(x-raw.at(-1).x,y-raw.at(-1).y);raw.push({x,y,w:mix(w[i],w[i+1],t),l:total})}let last=p.at(-1),q=raw.at(-1);total+=Math.hypot(last[0]-157-q.x,last[1]-110-q.y);raw.push({x:last[0]-157,y:last[1]-110,w:w.at(-1),l:total});let out=[],i=1;for(let j=0;j<=N;j++){let l=total*j/N;while(i<raw.length-1&&raw[i].l<l)i++;let a=raw[i-1],b=raw[i],t=(l-a.l)/(b.l-a.l||1);out.push({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),w:mix(a.w,b.w,t)})}return out}

class RibbonRig {constructor(spec){this.spec=spec;this.independent=new IndependentTentacle(spec);this.dynamicDepth=new DynamicDepth(spec);this.rest=sampleRibbon(spec);this.points=this.rest.map(q=>({x:0,y:0,ox:0,oy:0,tx:0,ty:0,w:q.w}));this.lengths=this.rest.slice(1).map((q,i)=>Math.hypot(q.x-this.rest[i].x,q.y-this.rest[i].y));this.angles=this.rest.slice(1).map((q,i)=>Math.atan2(q.y-this.rest[i].y,q.x-this.rest[i].x));this.collar={x:0,y:0,w:this.rest[0].w};this.renderPoints=[this.collar,...this.points];this.edges=Array.from({length:N*CURVE_SAMPLES+3},()=>({x:0,y:0,nx:0,ny:0,w:0}));this.depth=spec.depth;this.scale=1;}
 targets(body,cycle,p,t,effort,exact=false,dt=0){let pts=this.points,r=this.rest,rot=body.angle-REST_HEADING,cs=Math.cos(rot),sn=Math.sin(rot),s=body.scale,root=r[0],yaw=body.yaw,depth=this.spec.depth;this.depth=depth*Math.cos(yaw*.85)+(root.x/42)*Math.sin(yaw)*p.perspective;this.scale=1+(this.depth*.065-Math.abs(yaw)*.045)*p.perspective;let yy=yaw*p.perspective,pp=body.pitch*p.perspective;const deformation=exact?null:body.deformation,breath=exact?null:body.breathing,bsx=(breath?.sx??1)*(exact?1:body.clipShape?.sx??1),bsy=(breath?.sy??1)*(exact?1:body.clipShape?.sy??1);
 const local=deformBellPoint(root.x*bsx,root.y*bsy,deformation);
 let ry=local.y*(1+.15*cycle.squeeze)*(1-.09*Math.abs(pp)),rx=local.x*(1-.13*cycle.squeeze)*(1-.10*Math.abs(yy))+local.y*yy*.10;let rc=Math.cos(rot+body.roll),rs=Math.sin(rot+body.roll);pts[0].tx=body.x+(rx*rc-ry*rs)*s;pts[0].ty=body.y+(rx*rs+ry*rc)*s;
 // A short render-only collar lies under the opaque bell. No additional physics links are pinned.
 let {x:cx,y:cy}=deformBellPoint(root.x*.94*bsx,(root.y-ROOT_OVERLAP)*bsy,deformation);
 let crx=cx*(1-.13*cycle.squeeze)*(1-.10*Math.abs(yy))+cy*yy*.10,cry=cy*(1+.15*cycle.squeeze)*(1-.09*Math.abs(pp));
 this.collar.x=body.x+(crx*rc-cry*rs)*s;this.collar.y=body.y+(crx*rs+cry*rc)*s;let prev=pts[0],gather=cycle.squeeze*.30*effort;
 this.dynamicDepth.update(dt,body,t,exact?0:(p.dynamicDepth??0),p.perspective);
 const freedom=exact?0:(p.freeTentacles??0)*body.calm;
 const independent=exact?0:(p.independentTentacles??0)*body.calm;
 this.independent.update(dt,body,effort,t,independent);
 const rootAngle=this.angles[0]+rot+body.roll;
 const direction=freedom>0?freeDirection(body,rootAngle,depth,root.x,t):0;
 for(let i=1;i<=N;i++){let u=i/N,lag=TAU*(cycle.phase-u*.57),wave=(Math.sin(lag+depth*.72)+.24*Math.sin(t*2.1-u*5+depth*2))*(.15+.85*u)*p.wave*(.23+.77*effort)*body.calm;let a=this.angles[i-1];if(!exact){a+=wave*(.53+.22*p.flexibility);a+=wrap(Math.PI/2-a)*gather*(.3+.7*u);a+=Math.sin(t*1.1+depth*2)*.035*u*(1-effort)*body.calm;a+=body.turnLag*.20*u;}let len=this.lengths[i-1]*s;let ang=a+rot;
 if(freedom>0){
  if(i<=GUIDED_LINKS)ang+=body.roll*freedom;
  else{
   const release=distalFreedom(i,freedom);
   const freeAngle=direction+wave*(.53+.22*p.flexibility)+.13*Math.sin(t*.92-u*3+depth*2)*u*body.calm;
   ang+=wrap(freeAngle-ang)*release;
  }
 }
 if(independent>0)ang+=this.independent.offset(i,body);
 if(!exact&&p.clipGesture){const index=['Shadow','Left','Middle','Right'].indexOf(this.spec.name),gesture=p.clipGesture['g'+index]??0;ang+=gesture*Math.sin(Math.PI*.5*u);}
 let q=pts[i];q.tx=prev.tx+Math.cos(ang)*len;q.ty=prev.ty+Math.sin(ang)*len;prev=q;}}
 reset(){for(const q of this.points){q.x=q.ox=q.tx;q.y=q.oy=q.ty;}}
 step(dt,body,p){let pts=this.points,s=body.scale,root=pts[0];if(p.clipGesture){const dx=root.tx-root.x,dy=root.ty-root.y,carry=clamp((Math.hypot(dx,dy)/dt-100)/440,0,.72);for(let i=1;i<=N;i++){const q=pts[i];q.x+=dx*carry;q.ox+=dx*carry;q.y+=dy*carry;q.oy+=dy*carry;}}root.x=root.ox=root.tx;root.y=root.oy=root.ty;const freedom=(p.freeTentacles??0)*body.calm;
 const current=(p.waterCurrent??0)*body.calm;
 const gesture=p.clipGesture,index=['Shadow','Left','Middle','Right'].indexOf(this.spec.name);
 // Two samples per ribbon per step; interpolate spatial shear along its length.
 const tip=pts[N];
 const rootFlow=current>0?sampleCurrent(p.currentTime??0,root.x,root.y,this.depth):null;
 const tipFlow=current>0?sampleCurrent(p.currentTime??0,tip.x,tip.y,this.depth):null;
 let drag=Math.exp(-dt*(3.3+4.0*p.damping+2*p.resistance)),k=28+44*(1-p.flexibility/1.5);for(let i=1;i<=N;i++){let q=pts[i],localDrag=this.independent.active?Math.pow(drag,this.independent.drag(i)):drag,vx=(q.x-q.ox)*localDrag,vy=(q.y-q.oy)*localDrag;q.ox=q.x;q.oy=q.y;let strength=k*(1.08-.40*i/N);
 if(freedom>0)strength*=freeSpring(i,freedom);
 if(this.independent.active)strength*=this.independent.stiffness(i);q.x+=vx+(q.tx-q.x)*strength*dt*dt;q.y+=vy+(q.ty-q.y)*strength*dt*dt;
 if(current>0){const gain=ribbonCurrentGain(i,current),u=i/N;q.x+=mix(rootFlow.x,tipFlow.x,u)*gain*dt*dt;q.y+=mix(rootFlow.y,tipFlow.y,u)*gain*dt*dt;}}
 // PBD constraints. Each segment keeps its rest length; smooth angular bounds avoid kinks.
 // Additional iterations are used only while free dynamics have influence.
 const passes=8+Math.ceil(12*Math.max(freedom,this.independent.strength*.65,current*.65))+(p.clipGesture?30:0);
 solveRibbonConstraints(pts,this.lengths,s,this.scale,passes,this.collar);
 if(gesture)guideRibbonPose(pts,this.lengths,s,this.scale,this.collar,gesture['lift'+index]??0,gesture['tip'+index]??0,gesture['pose'+index]??0); }

 geometry(body,p){
 // C1 quadratic B-spline through segment midpoints; evaluate the tangent analytically.
 // The two end half-segments are linear and share the adjacent curve tangents.
 const a=this.renderPoints,e=this.edges,last=a.length-1,k=.5*body.scale*this.scale;let j=0;
 const write=(x,y,dx,dy,w,u)=>{let d=Math.hypot(dx,dy);let q=e[j++];q.x=x;q.y=y;if(d>1e-6){q.nx=-dy/d;q.ny=dx/d;}else if(j>1){q.nx=e[j-2].nx;q.ny=e[j-2].ny;}else{q.nx=1;q.ny=0;}q.w=w*k*(1+.035*p.perspective*Math.sin(u*3+body.yaw+this.depth));if(this.dynamicDepth.amount>0)q.w*=this.dynamicDepth.width(u);};
 let first=a[0],next=a[1];write(first.x,first.y,next.x-first.x,next.y-first.y,first.w,0);
 for(let i=1;i<last;i++){let l=a[i-1],q=a[i],r=a[i+1],sx=(l.x+q.x)*.5,sy=(l.y+q.y)*.5,ex=(q.x+r.x)*.5,ey=(q.y+r.y)*.5,sw=(l.w+q.w)*.5,ew=(q.w+r.w)*.5;
 for(let m=0;m<CURVE_SAMPLES;m++){let t=m/CURVE_SAMPLES,v=1-t;write(v*v*sx+2*v*t*q.x+t*t*ex,v*v*sy+2*v*t*q.y+t*t*ey,2*(v*(q.x-sx)+t*(ex-q.x)),2*(v*(q.y-sy)+t*(ey-q.y)),v*v*sw+2*v*t*q.w+t*t*ew,clamp((i-1+t-.5)/N,0,1));}}
 let l=a[last-1],r=a[last],dx=r.x-l.x,dy=r.y-l.y;write((l.x+r.x)*.5,(l.y+r.y)*.5,dx,dy,(l.w+r.w)*.5,1-.5/N);write(r.x,r.y,dx,dy,r.w,1);return e;}}

export { RibbonRig };
