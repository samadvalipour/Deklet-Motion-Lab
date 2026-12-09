import test from 'node:test';
import assert from 'node:assert/strict';
import { FeatureManager } from '../src/feature-manager.js';
import { FEATURE_DEFINITIONS } from '../src/feature-definitions.js';
import { DEFAULTS } from '../src/core.js';
test('baseline, independent toggles, bounded transitions, reversal, reset and parameter retention',()=>{
 const params={...DEFAULTS},f=new FeatureManager(FEATURE_DEFINITIONS,params);
 assert.equal(f.weight('tentacleWave'),1);assert.equal(f.weight('bellContraction'),1);
 f.set('tentacleWave',false);f.advance(.175);assert.equal(f.weight('tentacleWave'),.5);
 assert.equal(f.weight('bellContraction'),1);
 f.set('tentacleWave',true);assert.equal(f.weight('tentacleWave'),.5);
 f.advance(.175);assert.equal(f.weight('tentacleWave'),.75);
 f.advance(.175);assert.equal(f.weight('tentacleWave'),1);
 f.setParameter('tentacleWave','intensity',1.2);
 assert.equal(params.wave,1.2);
 f.set('tentacleWave',false).advance(.35);assert.equal(f.isActive('tentacleWave'),false);
 assert.equal(f.getParameter('tentacleWave','intensity'),1.2);
 f.reset().advance(.35);assert.equal(f.weight('tentacleWave'),1);assert.equal(params.wave,DEFAULTS.wave);
 assert.throws(()=>f.set('missing',true),RangeError);assert.throws(()=>f.set('tentacleWave','true'),TypeError);
 assert.throws(()=>f.setParameter('tentacleWave','intensity',NaN),TypeError);
 f.setParameter('tentacleWave','intensity',99);assert.equal(params.wave,1.5);
});
test('unbound future feature parameters, instant transitions and registry validation',()=>{
 const f=new FeatureManager([{id:'example',labelKey:'example',transitionSeconds:0,parameters:{amount:{labelKey:'amount',min:0,max:1,default:.5,step:.1}}}]);
 assert.equal(f.isActive('example'),false);f.set('example',true);assert.equal(f.weight('example'),1);
 f.setParameter('example','amount',.8);assert.equal(f.get('example').parameters.amount,.8);
 f.reset();assert.equal(f.weight('example'),0);assert.equal(f.getParameter('example','amount'),.5);
 assert.throws(()=>f.register({id:'example',labelKey:'example'}));
 assert.throws(()=>f.advance(-1),RangeError);
});

test('dynamic perspective preserves intensity and is independent of depth',()=>{
 const params={...DEFAULTS},f=new FeatureManager(FEATURE_DEFINITIONS,params);
 assert.equal(params.perspective,.68);
 assert.equal(f.weight('dynamicPerspective'),1);
 f.setParameter('dynamicPerspective','intensity',1.2);
 f.set('dynamicPerspective',false).advance(.175);
 assert.equal(f.weight('dynamicPerspective'),.5);
 assert.equal(f.weight('dynamicDepth'),1);
 f.advance(.175);assert.equal(params.perspective*f.weight('dynamicPerspective'),0);
 f.set('dynamicPerspective',true).advance(.35);
 assert.equal(params.perspective*f.weight('dynamicPerspective'),1.2);
 f.reset().advance(.35);assert.equal(params.perspective,.68);
});
