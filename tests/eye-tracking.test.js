import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED, REST_HEADING } from '../src/core.js';
import { Body } from '../src/physics.js';
import { EyeTracking, gazeOffset, combineGaze } from '../src/eye-tracking.js';
test('gaze is bounded, local to the head and neutral without target',()=>{
 const b=new Body(100,100,.85);b.angle=REST_HEADING;
 assert.deepEqual(gazeOffset(b,{x:1000,y:100}),{x:5,y:0});
 b.angle+=Math.PI/2;const g=gazeOffset(b,{x:1000,y:100});
 assert.ok(Math.abs(g.x)<1e-10);assert.ok(Math.abs(g.y+3.2)<1e-10);
 assert.deepEqual(gazeOffset(b,null),{x:0,y:0});assert.deepEqual(gazeOffset(b,{x:NaN,y:0}),{x:0,y:0});
});
test('tracking smooths reversals and returns to neutral',()=>{
 const b=new Body(100,100,.85),g=new EyeTracking();
 g.update(FIXED,b,{x:1000,y:100},1,1);assert.ok(g.x>0&&g.x<1);
 for(let i=0;i<120;i++)g.update(FIXED,b,{x:1000,y:100},1,1);
 assert.ok(g.x>4.99&&g.x<=5);
 const prev=g.x;g.update(FIXED,b,{x:-1000,y:100},1,1);
 assert.ok(g.x<prev&&g.x>0);
 for(let i=0;i<120;i++)g.update(FIXED,b,null,1,1);
 assert.ok(Math.abs(g.x)<.001);
 g.update(FIXED,b,null,0,1);assert.equal(g.x,0);assert.equal(g.weight,0);
});
test('feature weight blends to the old explicit gaze',()=>{
 assert.deepEqual(combineGaze(3,2,{weight:0,x:5,y:-2}),{x:3,y:2});
 assert.deepEqual(combineGaze(3,2,{weight:.5,x:5,y:-2}),{x:4,y:0});
 assert.deepEqual(combineGaze(3,2,{weight:1,x:5,y:-2}),{x:5,y:-2});
});
