import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED, DEFAULTS, RIBBONS, REST_HEADING, ROOT_OVERLAP } from '../src/core.js';
import { Body, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { Breathing } from '../src/breathing.js';
import { deformBellPoint } from '../src/soft-body.js';
test('breathing is bounded, periodic, fades while swimming and resets',()=>{
 const b=new Body(0,0,.85),a=new Breathing();let lo=1,hi=1;
 for(let i=0;i<2400;i++){a.update(FIXED,b,true,1,1,1);const s=b.breathing.sy;lo=Math.min(lo,s);hi=Math.max(hi,s);assert.ok(s>=.97-1e-12&&s<=1.03+1e-12);}
 assert.ok(hi-lo>.05);
 for(let i=0;i<1200;i++)a.update(FIXED,b,false,1,1,1);
 assert.ok(!b.breathing||Math.abs(b.breathing.sy-1)<1e-6);
 a.update(FIXED,b,true,0,1,1);assert.equal(b.breathing,undefined);
});
test('breathing and elastic transforms agree at roots and hidden collars',()=>{
 const b=new Body(300,200,.85),c=new SwimCycle();b.angle=REST_HEADING;b.deformation={sx:.95,sy:1/.95,shear:.03};b.breathing={sx:1.015,sy:1.025};
 for(const spec of RIBBONS){
  const r=new RibbonRig(spec);r.targets(b,c,DEFAULTS,0,0);
  const q=deformBellPoint(r.rest[0].x*b.breathing.sx,r.rest[0].y*b.breathing.sy,b.deformation);
  const k=deformBellPoint(r.rest[0].x*.94*b.breathing.sx,(r.rest[0].y-ROOT_OVERLAP)*b.breathing.sy,b.deformation);
  assert.ok(Math.hypot(r.points[0].tx-(b.x+q.x*b.scale),r.points[0].ty-(b.y+q.y*b.scale))<1e-9);
  assert.ok(Math.hypot(r.collar.x-(b.x+k.x*b.scale),r.collar.y-(b.y+k.y*b.scale))<1e-9);
  r.targets(b,c,DEFAULTS,0,0,true);
  assert.ok(Math.abs(r.points[0].tx-(b.x+r.rest[0].x*b.scale))<1e-9);
 }
});
