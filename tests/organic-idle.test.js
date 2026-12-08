import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED } from '../src/core.js';
import { Body, Behavior, SwimCycle } from '../src/physics.js';
import { OrganicIdle } from '../src/organic-idle.js';

test('idle drift stays bounded for two minutes and does not change heading',()=>{
 const p={...DEFAULTS,organicIdle:1},b=new Body(300,200,.85),behavior=new Behavior(b,p),cycle=new SwimCycle(),angle=b.angle;
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<14400;i++){
  behavior.update(FIXED,cycle);lo=Math.min(lo,b.y);hi=Math.max(hi,b.y);
  assert.ok(Math.hypot(b.x-300,b.y-200)<20);assert.equal(b.angle,angle);
 }
 assert.ok(hi-lo>10);
});
test('swim, explicit turn, settle, and off release idle attraction',()=>{
 const p={...DEFAULTS,organicIdle:1},b=new Body(300,200,.85),behavior=new Behavior(b,p),cycle=new SwimCycle();
 for(let i=0;i<600;i++)behavior.update(FIXED,cycle);
 assert.ok(behavior.idleMotion.anchor);
 behavior.mode='swim';behavior.target={x:600,y:250};behavior.update(FIXED,cycle);
 assert.equal(behavior.idleMotion.anchor,null);assert.equal(behavior.idleMotion.ax,0);
 behavior.mode='idle';behavior.target=null;behavior.angleTarget=0;
 behavior.update(FIXED,cycle);assert.equal(behavior.idleMotion.anchor,null);
 behavior.mode='settle';behavior.angleTarget=null;behavior.update(FIXED,cycle);
 assert.equal(behavior.idleMotion.anchor,null);
 p.organicIdle=0;behavior.mode='idle';behavior.update(FIXED,cycle);
 assert.equal(behavior.idleMotion.anchor,null);
});
test('resize shifts idle anchor and reset clears it',()=>{
 const idle=new OrganicIdle(),b=new Body(300,200,.85);
 idle.update(FIXED,b,true,1);idle.shift(50,-30);
 assert.deepEqual(idle.anchor,{x:350,y:170});
 idle.reset();assert.equal(idle.anchor,null);assert.equal(idle.elapsed,0);
});
