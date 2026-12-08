import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, FIXED, RIBBONS, N, wrap } from '../src/core.js';
import { Body, Behavior, SwimCycle } from '../src/physics.js';
import { RibbonRig } from '../src/ribbon-rig.js';
import { MAX_CURVATURE_DELTA, solveRibbonConstraints } from '../src/ribbon-constraints.js';

function delta(points){
 let previousAngle=null,previousBend=null,max=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],q=points[i],angle=Math.atan2(q.y-a.y,q.x-a.x);
  if(previousAngle!==null){const bend=wrap(angle-previousAngle);if(previousBend!==null)max=Math.max(max,Math.abs(wrap(bend-previousBend)));previousBend=bend;}
  previousAngle=angle;
 }
 return max;
}
test('four-point projection reduces severe zigzag while preserving root',()=>{
 const pts=Array.from({length:21},(_,i)=>({x:i*10,y:i%2?3:0,w:8})),before=delta(pts);
 solveRibbonConstraints(pts,Array(20).fill(Math.hypot(10,3)),1,1,30);
 assert.equal(pts[0].x,0);assert.equal(pts[0].y,0);assert.equal(MAX_CURVATURE_DELTA,.12);
 assert.ok(delta(pts)<.25&&delta(pts)<before*.25);
});
test('idle and swim curvature remains smooth while retaining free tip motion',()=>{
 for(const moving of [false,true]){
  const b=new Body(330,200,.85),p={...DEFAULTS,freeTentacles:.85,independentTentacles:.7,organicIdle:.75,waterCurrent:.65,organicPropulsion:.8},behavior=new Behavior(b,p),cycle=new SwimCycle(),rigs=RIBBONS.map(s=>new RibbonRig(s)),ranges=rigs.map(()=>[Infinity,-Infinity]);
  for(const r of rigs){r.targets(b,cycle,p,0,0,true);r.reset();}
  for(let i=0;i<3600;i++){
   if(moving&&i%600===0){behavior.mode='swim';const [x,y]=[[600,120],[400,420],[100,350],[160,140],[320,200],[550,250]][i/600];behavior.target={x,y};}
   p.currentTime=(i+1)*FIXED;behavior.update(FIXED,cycle);
   for(const [k,r] of rigs.entries()){
    r.targets(b,cycle,p,p.currentTime,b.effort,false,FIXED);r.step(FIXED,b,p);
    assert.ok(delta(r.points)<.24);
    const g=r.geometry(b,p);
    for(let j=1;j<g.length;j++){
     const a=g[j-1],q=g[j],dx=q.x-a.x,dy=q.y-a.y;
     if(Math.hypot(dx,dy)<1e-8)continue;
     for(const side of [-1,1]){
      const ex=dx+side*(q.nx*q.w-a.nx*a.w),ey=dy+side*(q.ny*q.w-a.ny*a.w);
      assert.ok(ex*dx+ey*dy>=-1e-8,'offset edge folds');
     }
    }
    assert.equal(r.points[0].x,r.points[0].tx);assert.equal(r.points[0].y,r.points[0].ty);
    for(let j=1;j<=N;j++){const a=r.points[j-1],q=r.points[j],len=r.lengths[j-1]*b.scale;assert.ok(Number.isFinite(q.x+q.y));assert.ok(Math.abs(Math.hypot(q.x-a.x,q.y-a.y)-len)/len<.08);}
    const x=r.points[N].x-b.x;ranges[k][0]=Math.min(ranges[k][0],x);ranges[k][1]=Math.max(ranges[k][1],x);
   }
  }
  for(const [lo,hi] of ranges)assert.ok(hi-lo>25);
 }
});
