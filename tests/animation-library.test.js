import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIMATION_CLIPS, getAnimation } from '../src/animation-registry.js';
import { validateClip, sampleClip } from '../src/animation-timeline.js';
test('all twelve authored clips are distinct and sample deterministically',()=>{assert.equal(ANIMATION_CLIPS.length,12);assert.equal(new Set(ANIMATION_CLIPS.map(c=>c.id)).size,12);for(const c of ANIMATION_CLIPS){validateClip(c);assert.equal(getAnimation(c.id),c);for(let i=0;i<=100;i++){const t=c.duration*i/100,p=sampleClip(c,t);assert.deepEqual(p,sampleClip(c,t));assert.ok(Object.values(p).every(v=>v===null||Number.isFinite(v)));}}});
