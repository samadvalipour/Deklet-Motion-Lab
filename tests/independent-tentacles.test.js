import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED, RIBBONS, N } from '../src/core.js';
import { Body, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { IndependentTentacle, PROFILES } from '../src/independent-tentacles.js';

test('distinct deterministic profiles preserve two guided links',()=>{
 const b=new Body(300,200,.85);
 const r=RIBBONS.map(s=>new IndependentTentacle(s));
 assert.equal(new Set(Object.values(PROFILES).map(p=>p.rate)).size,4);
 for(const q of r){q.update(FIXED,b,0,3,1);assert.equal(q.offset(1,b),0);assert.equal(q.offset(2,b),0);assert.equal(q.stiffness(2),1);assert.equal(q.drag(2),1);}
 assert.equal(new Set(r.map(q=>q.offset(N,b))).size,4);
 b.turnLag=1;for(const q of r)q.update(FIXED,b,1,3+FIXED,1);
 assert.equal(new Set(r.map(q=>q.turn)).size,4);
 for(const q of r){q.update(FIXED,b,0,4,0);assert.equal(q.active,false);assert.equal(q.offset(N,b),0);}
});
test('independent motion works alone, with attached roots and finite lengths',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle(),p={...DEFAULTS,wave:0,freeTentacles:0,independentTentacles:1};
 for(const spec of RIBBONS){
  const r=new RibbonRig(spec);r.targets(b,c,p,0,0,true);r.reset();
  let min=Infinity,max=-Infinity;
  for(let i=0;i<2400;i++){
   r.targets(b,c,p,i*FIXED,0,false,FIXED);r.step(FIXED,b,p);
   assert.equal(r.points[0].x,r.points[0].tx);assert.equal(r.points[0].y,r.points[0].ty);
   const tip=r.points[N];min=Math.min(min,tip.x);max=Math.max(max,tip.x);
   for(let j=1;j<=N;j++){const a=r.points[j-1],q=r.points[j],l=r.lengths[j-1]*b.scale;assert.ok(Number.isFinite(q.x+q.y));assert.ok(Math.abs(Math.hypot(q.x-a.x,q.y-a.y)-l)/l<.08);}
  }
  assert.ok(max-min>10);
 }
});
test('reference pose resets individual dynamics',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle(),r=new RibbonRig(RIBBONS[0]),p={...DEFAULTS,independentTentacles:1};
 r.targets(b,c,p,3,0,false,FIXED);assert.equal(r.independent.active,true);
 r.targets(b,c,p,0,0,true);assert.equal(r.independent.active,false);
 const q=new RibbonRig(RIBBONS[0]);q.targets(b,c,DEFAULTS,0,0,true);
 assert.deepEqual(r.points,q.points);
});
