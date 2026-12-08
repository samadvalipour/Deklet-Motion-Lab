import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED, DEFAULTS } from '../src/core.js';
import { Body, Behavior } from '../src/physics.js';
import { AutonomousMovement } from '../src/autonomous-movement.js';
test('autonomous destinations respect margins and manual ownership',()=>{
 const b=new Behavior(new Body(330,200,.85),{...DEFAULTS}),a=new AutonomousMovement();
 for(let i=0;i<1000&&!a.owner;i++)a.update(FIXED,b,true,.8,800,600,1);
 assert.ok(a.owner);assert.equal(b.target,a.owner);assert.equal(b.mode,'swim');
 assert.ok(b.target.x>=123&&b.target.x<=677&&b.target.y>=123&&b.target.y<=477);
 const manual={x:10,y:20};b.target=manual;
 a.update(FIXED,b,false,.8,800,600,1);assert.equal(b.target,manual);
});
test('stop suspension, re-enable, and small viewport handling',()=>{
 const b=new Behavior(new Body(330,200,.85),{...DEFAULTS}),a=new AutonomousMovement();
 a.update(FIXED,b,true,1,800,600);a.manual(true);
 for(let i=0;i<1800;i++)a.update(FIXED,b,true,1,800,600);
 assert.equal(b.target,null);
 a.update(FIXED,b,false,1,800,600);
 for(let i=0;i<1800&&!a.owner;i++)a.update(FIXED,b,true,1,800,600);
 assert.ok(a.owner);a.update(FIXED,b,false,1,800,600);
 assert.equal(b.target,null);assert.equal(b.mode,'idle');
 assert.equal(a.destination(b.body,100,100,1,1),null);
});
