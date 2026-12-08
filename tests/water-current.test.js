import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED, RIBBONS, N } from '../src/core.js';
import { Body, Behavior, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { sampleCurrent, bodyCurrent, ribbonCurrentGain } from '../src/water-current.js';

test('continuous bounded flow, spatial shear and protected root links',()=>{
 const a=sampleCurrent(3,50,100,.2),b=sampleCurrent(3+FIXED,50,100,.2);
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.2);
 assert.notDeepEqual(a,sampleCurrent(3,250,300,.2));
 for(let i=0;i<1000;i++){const f=sampleCurrent(i/10,50,100,.2);assert.ok(Math.abs(f.x)<=13&&Math.abs(f.y)<=9);}
 assert.equal(ribbonCurrentGain(1,1),0);assert.equal(ribbonCurrentGain(2,1),0);
 assert.equal(ribbonCurrentGain(N,1),5);
 assert.deepEqual(bodyCurrent(3,0,'idle',0),{x:0,y:0});
 assert.deepEqual(bodyCurrent(3,1,'swim',0),{x:0,y:0});
 assert.deepEqual(bodyCurrent(3,1,'settle',100),{x:0,y:0});
 const idle=bodyCurrent(3,1,'idle',0),swim=bodyCurrent(3,1,'swim',200);
 assert.ok(Math.abs(swim.x-idle.x*.3)<1e-12);
});
test('current alone moves body and ribbons without detaching roots',()=>{
 const b=new Body(300,200,.85),p={...DEFAULTS,wave:0,waterCurrent:1},behavior=new Behavior(b,p),c=new SwimCycle(),rigs=RIBBONS.map(s=>new RibbonRig(s));
 for(const r of rigs){r.targets(b,c,p,0,0,true);r.reset();}
 let radius=0;
 for(let i=0;i<2400;i++){
  p.currentTime=i*FIXED;behavior.update(FIXED,c);
  radius=Math.max(radius,Math.hypot(b.x-300,b.y-200));
  for(const r of rigs){r.targets(b,c,p,p.currentTime,b.effort,false,FIXED);r.step(FIXED,b,p);assert.equal(r.points[0].x,r.points[0].tx);assert.equal(r.points[0].y,r.points[0].ty);for(let j=1;j<=N;j++){const a=r.points[j-1],q=r.points[j],l=r.lengths[j-1]*b.scale;assert.ok(Number.isFinite(q.x+q.y));assert.ok(Math.abs(Math.hypot(q.x-a.x,q.y-a.y)-l)/l<.08);}}
 }
 assert.ok(radius>5&&radius<60);
});
