import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED } from '../src/core.js';
import { Body } from '../src/physics.js';
import { Anticipation } from '../src/anticipation.js';
test('anticipation leads with steering, ramps thrust, and does not delay cancellation',()=>{
 const b=new Body(0,0,.85),a=new Anticipation(),t={x:200,y:100};
 assert.equal(a.update(FIXED,b,t,1,.8),0);
 let prev=0;for(let i=0;i<120;i++){const v=a.update(FIXED,b,t,1,.8);assert.ok(v>=prev&&v<=1);prev=v;}
 assert.equal(prev,1);assert.equal(a.update(FIXED,b,null,1,.8),1);
 assert.equal(a.update(FIXED,b,{x:3,y:4},1,1),1);
 assert.equal(a.update(FIXED,b,t,0,1),1);
 assert.equal(a.update(FIXED,b,t,1,0),1);
});
test('redirects while moving have shorter preparation than launches',()=>{
 const b=new Body(0,0,.85),a=new Anticipation(),t={x:200,y:100};
 a.update(FIXED,b,t,1,1);const rest=a.duration;a.reset();b.vx=130;
 a.update(FIXED,b,t,1,1);assert.ok(a.duration<rest*.4);
});
