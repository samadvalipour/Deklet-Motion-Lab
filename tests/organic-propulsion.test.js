import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED } from '../src/core.js';
import { Body, Behavior, SwimCycle } from '../src/physics.js';
import { organicSqueeze, organicPulse, propulsionBlend, organicThrust, glideDrag } from '../src/organic-propulsion.js';

test('pulse peaks during contraction; recovery is low drive and low drag',()=>{
 assert.equal(organicPulse(.22),0);assert.equal(organicPulse(.33),1);assert.equal(organicPulse(.51),0);
 assert.equal(organicSqueeze(.43),1);assert.equal(organicSqueeze(.96),0);
 assert.ok(organicSqueeze(.33)>0&&organicSqueeze(.33)<1);
 assert.ok(organicThrust(100,2,.33)>10*organicThrust(100,2,.75));
 assert.equal(glideDrag(2,.33,1),2);assert.equal(glideDrag(2,.75,1),1.44);
 assert.equal(propulsionBlend(1,15),0);assert.equal(propulsionBlend(1,105),1);assert.equal(propulsionBlend(0,200),0);
});
test('propulsion reaches target without bypassing visual contraction switch',()=>{
 const b=new Body(0,0,.85),p={...DEFAULTS,organicPropulsion:1,contraction:0},behavior=new Behavior(b,p),cycle=new SwimCycle();
 b.angle=0;behavior.mode='swim';behavior.target={x:500,y:0};
 for(let i=0;i<3600&&behavior.mode==='swim';i++){behavior.update(FIXED,cycle);assert.equal(cycle.squeeze,0);assert.ok(Number.isFinite(b.x+b.y+b.vx+b.vy));}
 assert.equal(behavior.mode,'idle');assert.ok(Math.hypot(b.x-500,b.y)<6.5);
});
test('idle without motion retains legacy cycle when effort is zero',()=>{
 const a=new SwimCycle(),b=new SwimCycle();
 for(let i=0;i<1200;i++){a.update(FIXED,0,DEFAULTS);b.update(FIXED,0,{...DEFAULTS,organicPropulsion:1});assert.deepEqual(a,b);}
});
