import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED, RIBBONS, REST_HEADING } from '../src/core.js';
import { Body, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { SoftBody, deformBellPoint } from '../src/soft-body.js';

test('elastic deformation is bounded, area-preserving, and relaxes',()=>{
 const b=new Body(0,0,.85),soft=new SoftBody();b.angle=0;
 for(let i=0;i<120;i++){b.vx+=5;soft.update(FIXED,b,b.vx-5,b.vy,1);assert.ok(Math.abs(b.deformation.sx-1)<=.065+1e-9);assert.ok(Math.abs(b.deformation.sx*b.deformation.sy-1)<1e-12);}
 assert.ok(b.deformation.sx<.99);
 for(let i=0;i<600;i++)soft.update(FIXED,b,b.vx,b.vy,1);
 assert.ok(Math.abs(b.deformation.sx-1)<1e-6);
 soft.update(FIXED,b,b.vx,b.vy,0);assert.equal(b.deformation,undefined);
});
test('all attachments share the local deformation and exact pose ignores it',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle();b.angle=REST_HEADING;
 b.deformation={sx:.95,sy:1/.95,shear:.03};
 for(const spec of RIBBONS){
  const r=new RibbonRig(spec);r.targets(b,c,DEFAULTS,0,0);
  const q=deformBellPoint(r.rest[0].x,r.rest[0].y,b.deformation);
  assert.ok(Math.abs(r.points[0].tx-(b.x+q.x*b.scale))<1e-10);
  assert.ok(Math.abs(r.points[0].ty-(b.y+q.y*b.scale))<1e-10);
  r.targets(b,c,DEFAULTS,0,0,true);
  assert.ok(Math.abs(r.points[0].tx-(b.x+r.rest[0].x*b.scale))<1e-10);
 }
});
