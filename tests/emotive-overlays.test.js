import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED } from '../src/core.js';
import { EmotiveOverlays, drawEmotiveOverlays } from '../src/emotive-overlays.js';

function mock(){
 const calls=[],ctx={globalAlpha:1,save(){calls.push(['save']);},restore(){calls.push(['restore']);}};
 for(const name of ['beginPath','moveTo','lineTo','quadraticCurveTo','ellipse','closePath','fill','stroke'])ctx[name]=(...args)=>calls.push([name,...args]);
 return {ctx,calls};
}
test('neutral and disabled states draw nothing; switching crossfades',()=>{
 const s=new EmotiveOverlays(),{ctx,calls}=mock();
 drawEmotiveOverlays(ctx,s,c=>c);assert.equal(calls.length,0);
 for(let i=0;i<120;i++)s.update(FIXED,1,1,.7,0);
 assert.ok(s.values[1]>.69);s.update(FIXED,2,1,.7,0);
 assert.ok(s.values[1]>0&&s.values[2]>0);
 for(let i=0;i<240;i++)s.update(FIXED,0,1,.7,0);
 assert.equal(s.active,false);drawEmotiveOverlays(ctx,s,c=>c);assert.equal(calls.length,0);
 s.update(FIXED,2,1,1,1);s.update(FIXED,2,0,1,1);
 assert.equal(s.active,false);assert.equal(s.time,0);
});
test('four expressions draw distinct bounded vector accents and playful adds marks',()=>{
 const traces=[];
 for(let mode=1;mode<=4;mode++){
  const s=new EmotiveOverlays();
  for(let i=0;i<240;i++)s.update(FIXED,mode,1,1,0);
  const a=mock();drawEmotiveOverlays(a.ctx,s,c=>c,9,5);
  assert.equal(a.calls[0][0],'save');assert.equal(a.calls.at(-1)[0],'restore');
  assert.ok(a.calls.length>5);
  for(const call of a.calls)for(const n of call.slice(1))assert.ok(Number.isFinite(n)&&Math.abs(n)<100);
  traces.push(JSON.stringify(a.calls));
  for(let i=0;i<240;i++)s.update(FIXED,mode,1,1,1);
  const b=mock();drawEmotiveOverlays(b.ctx,s,c=>c,9,5);assert.ok(b.calls.length>=a.calls.length);
 }
 assert.equal(new Set(traces).size,4);
});
