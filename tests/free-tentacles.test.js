import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED, RIBBONS, N } from '../src/core.js';
import { Body, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { distalFreedom, freeSpring } from '../src/free-tentacles.js';

test('two guided links, increasing freedom and weaker distal attraction',()=>{
 assert.equal(distalFreedom(1,1),0);assert.equal(distalFreedom(2,1),0);
 assert.ok(distalFreedom(3,1)>0);assert.equal(distalFreedom(N,1),1);
 assert.ok(freeSpring(1,1)>1);assert.ok(freeSpring(N,1)<.3);
});
test('zero freedom and exact reference pose retain legacy targets',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle();
 for(const spec of RIBBONS){
  const a=new RibbonRig(spec),r=new RibbonRig(spec);
  a.targets(b,c,DEFAULTS,1,0);r.targets(b,c,{...DEFAULTS,freeTentacles:0},1,0);
  assert.deepEqual(a.points,r.points);
  a.targets(b,c,DEFAULTS,0,0,true);r.targets(b,c,{...DEFAULTS,freeTentacles:1},0,0,true);
  assert.deepEqual(a.points,r.points);
 }
});
test('idle free tips vary even with wave off and roots stay attached',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle(),p={...DEFAULTS,wave:0,freeTentacles:1};
 for(const spec of RIBBONS){
  const r=new RibbonRig(spec);r.targets(b,c,p,0,0,true);r.reset();
  let min=Infinity,max=-Infinity;
  for(let i=0;i<2400;i++){
   r.targets(b,c,p,i*FIXED,0);r.step(FIXED,b,p);
   assert.equal(r.points[0].x,r.points[0].tx);assert.equal(r.points[0].y,r.points[0].ty);
   const tip=r.points[N];min=Math.min(min,tip.x);max=Math.max(max,tip.x);
   for(let j=1;j<=N;j++){
    const a=r.points[j-1],q=r.points[j],len=r.lengths[j-1]*b.scale;
    assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.y));
    assert.ok(Math.abs(Math.hypot(q.x-a.x,q.y-a.y)-len)/len<.08);
   }
  }
  assert.ok(max-min>10);
 }
});
