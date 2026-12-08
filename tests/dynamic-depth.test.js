import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED, RIBBONS } from '../src/core.js';
import { Body, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { DynamicDepth } from '../src/dynamic-depth.js';

test('depth profile is continuous, bounded and leaves root width unchanged',()=>{
 const b=new Body(0,0,.85),d=new DynamicDepth(RIBBONS[0]);let lo=1,hi=1;
 for(let i=0;i<3600;i++){
  d.update(FIXED,b,i*FIXED,1,1.5);
  assert.equal(d.width(0),1);
  const w=d.width(1);assert.ok(w>=.9&&w<=1.1);assert.ok(Math.abs(d.opacity())<=.07);
  lo=Math.min(lo,w);hi=Math.max(hi,w);
 }
 assert.ok(hi-lo>.05);
 d.update(FIXED,b,30,1,0);assert.equal(d.width(1),1);assert.equal(d.opacity(),0);
});
test('depth changes projected width only and exact pose resets depth',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle();
 for(const spec of RIBBONS){
  const a=new RibbonRig(spec),r=new RibbonRig(spec),p={...DEFAULTS,dynamicDepth:1};
  a.targets(b,c,DEFAULTS,0,0,true);a.reset();r.targets(b,c,p,0,0,true);r.reset();
  for(let i=0;i<1200;i++){
   const t=i*FIXED;
   a.targets(b,c,DEFAULTS,t,0,false,FIXED);a.step(FIXED,b,DEFAULTS);
   r.targets(b,c,p,t,0,false,FIXED);r.step(FIXED,b,p);
   assert.deepEqual(r.points,a.points);assert.equal(r.depth,a.depth);
  }
  r.targets(b,c,p,0,0,true);r.reset();a.targets(b,c,DEFAULTS,0,0,true);a.reset();
  assert.deepEqual(r.geometry(b,p),a.geometry(b,DEFAULTS));
 }
});
