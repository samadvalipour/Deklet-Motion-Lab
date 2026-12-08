import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED, DEFAULTS } from '../src/core.js';
import { EyeExpressions, EYE_EXPRESSIONS, expressionEye } from '../src/eye-expressions.js';
import { FeatureManager } from '../src/feature-manager.js';
import { FEATURE_DEFINITIONS } from '../src/feature-definitions.js';
test('five bounded profiles transition without shifting centers',()=>{
 const e=new EyeExpressions();
 assert.equal(EYE_EXPRESSIONS.length,5);
 for(let i=0;i<5;i++){
  const prev=e.values.slice();e.update(FIXED,i,1,1);
  assert.ok(e.values.every((v,j)=>Math.abs(v-prev[j])<.08));
  for(let j=0;j<240;j++)e.update(FIXED,i,1,1);
  const a=expressionEye(5,10,32,30,e,0),b=expressionEye(40,12,22,28,e,1);
  assert.ok(Math.abs(a.x+a.w/2-21)<1e-10);assert.ok(Math.abs(a.y+a.h/2-25)<1e-10);
  assert.ok(Math.abs(b.x+b.w/2-51)<1e-10);assert.ok(Math.abs(b.y+b.h/2-26)<1e-10);
  assert.ok(e.values.every(v=>v>=.48&&v<=1.14));
  if(i===4)assert.notEqual(a.h/30,b.h/28);
 }
 e.update(FIXED,4,0,1);assert.equal(e.active,false);assert.deepEqual(expressionEye(5,10,32,30,e,0),{x:5,y:10,w:32,h:30});
});
test('expression choice schema clamps and rounds enum values, retains selection on disable',()=>{
 const f=new FeatureManager(FEATURE_DEFINITIONS,{...DEFAULTS});
 const item=f.list().find(v=>v.id==='eyeExpressions');
 assert.equal(item.parameters.expression.choices.length,5);
 f.setParameter('eyeExpressions','expression',2.7);assert.equal(f.getParameter('eyeExpressions','expression'),3);
 f.set('eyeExpressions',false).advance(.35);assert.equal(f.getParameter('eyeExpressions','expression'),3);
 f.reset().advance(.35);assert.equal(f.getParameter('eyeExpressions','expression'),0);
});
