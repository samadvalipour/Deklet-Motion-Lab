import test from 'node:test';
import assert from 'node:assert/strict';
import { neutralPose, posePreset, desiredAngles, endpoint, solveHandle, RigLab } from '../src/rig-lab.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { RIBBONS, DEFAULTS, REST_HEADING } from '../src/core.js';
import { Body, SwimCycle } from '../src/physics.js';
test('pose presets are isolated and bounded',()=>{const a=posePreset('wave'),b=posePreset('wave');a.ribbons[1].root=0;assert.ok(b.ribbons[1].root>0);const r=new RigLab();r.setRibbon(1,'root',1000);assert.equal(r.pose.ribbons[1].root,155);r.set('physics',-1);assert.equal(r.pose.physics,0);});
test('constrained handle IK reduces reachable target error',()=>{const r=new RibbonRig(RIBBONS[1]),b=new Body(400,260,.85);r.targets(b,new SwimCycle(),DEFAULTS,0,0,true);r.reset();const p=neutralPose().ribbons[1],q=endpoint(r,desiredAngles(r,0,p,1),b.scale,20),target={x:q.x+35,y:q.y-55},v=solveHandle(r,0,p,1,b.scale,20,target);assert.ok(v.error<Math.hypot(35,55)*.65);});
