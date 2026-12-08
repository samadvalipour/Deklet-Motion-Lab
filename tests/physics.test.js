import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS, RIBBONS, N, FIXED} from '../src/core.js';
import {Body, Behavior, SwimCycle} from '../src/physics.js';
import {RibbonRig} from '../src/ribbon-rig.js';
test('headless physics: four ribbons, bounded link errors, redirects and finite geometry',()=>{
 const p={...DEFAULTS},b=new Body(400,300,.85),cycle=new SwimCycle(),behavior=new Behavior(b,p),rigs=RIBBONS.map(r=>new RibbonRig(r));
 for(const r of rigs){r.targets(b,cycle,p,0,0,true);r.reset();assert.equal(r.points.length,N+1);}
 for(let i=0;i<1800;i++){
  if(i%300===0){behavior.mode='swim';behavior.target={x:200+(i%900)*.5,y:i%600===0?150:430};}
  behavior.update(FIXED,cycle);
  for(const r of rigs){r.targets(b,cycle,p,i*FIXED,b.effort);r.step(FIXED,b,p);for(const q of r.geometry(b,p))assert.ok([q.x,q.y,q.nx,q.ny,q.w].every(Number.isFinite));for(let j=1;j<=N;j++){let a=r.points[j-1],q=r.points[j],l=r.lengths[j-1]*b.scale;assert.ok(Math.abs(Math.hypot(q.x-a.x,q.y-a.y)-l)/l<.12);}}
 }
});
