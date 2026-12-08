import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED } from '../src/core.js';
import { AutoBlink, blinkClosure, drawBlinkEye, DURATION } from '../src/auto-blink.js';

test('asymmetric blink envelope closes and reopens continuously',()=>{
 assert.equal(blinkClosure(-1),0);assert.equal(blinkClosure(0),0);
 assert.equal(blinkClosure(.075),1);assert.equal(blinkClosure(.09),1);
 assert.equal(blinkClosure(DURATION),0);
 assert.ok(blinkClosure(.04)>.5);assert.ok(blinkClosure(.16)>.5);
});
test('scheduler varies intervals, supports doubles, and frequency affects count',()=>{
 function sample(rate){const b=new AutoBlink(),starts=[];let prev=0;
  for(let i=0;i<120*120;i++){b.update(FIXED,1,rate);assert.ok(b.closure>=0&&b.closure<=1);if(b.closure>0&&prev===0)starts.push(i*FIXED);prev=b.closure;}
  return starts;
 }
 const a=sample(1),fast=sample(2),slow=sample(.5);
 assert.ok(a.length>15&&fast.length>a.length&&slow.length<a.length);
 const intervals=a.slice(1).map((t,i)=>t-a[i]);
 assert.ok(intervals.some(t=>t<1));assert.ok(intervals.some(t=>t>4));
 const b=new AutoBlink();for(let i=0;i<345;i++)b.update(FIXED,1,1);
 assert.ok(b.closure>0);b.update(FIXED,0,1);assert.equal(b.closure,0);assert.equal(b.elapsed,-1);
});
test('open sprites are unchanged and closed lids replace sprites',()=>{
 const calls=[],ctx={globalAlpha:1,drawImage:(...a)=>calls.push(['image',...a]),save(){},restore(){},beginPath(){},moveTo(){},quadraticCurveTo(){},stroke(){calls.push(['stroke']);}};
 const im={};
 drawBlinkEye(ctx,im,5,10,32,30,0,'#341049');
 assert.deepEqual(calls,[['image',im,5,10,32,30]]);
 calls.length=0;drawBlinkEye(ctx,im,5,10,32,30,.5,'#341049');
 assert.ok(calls[0][5]<30);assert.equal(calls[0][3]+calls[0][5]/2,25);
 calls.length=0;drawBlinkEye(ctx,im,5,10,32,30,1,'#341049');assert.deepEqual(calls,[['stroke']]);
});
