import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleClip, validateClip } from '../src/animation-timeline.js';
import { ANIMATION_CLIPS } from '../src/animation-registry.js';
import { AnimationPlayer } from '../src/animation-player.js';
test('registry validates and endpoints are neutral',()=>{for(const c of ANIMATION_CLIPS){validateClip(c);for(const k of ['x','y','stretch','g0','g1','g2','g3','blink']){assert.equal(sampleClip(c,0)[k],0);if(!(c.exit==='travel'&&(k==='x'||k==='y')))assert.equal(sampleClip(c,c.duration)[k],0);}}});
test('player pauses, seeks, loops and cancels',()=>{const p=new AnimationPlayer(),c=ANIMATION_CLIPS[0];p.play(c,{x:400,y:250,angle:0,scale:.85},900,650);p.advance(.1);p.paused=true;p.advance(.2);assert.equal(p.time,.1);p.seek(.5);assert.equal(p.advance(.1).seek,true);p.paused=false;p.repeat=true;p.advance(c.duration);assert.equal(p.time,0);assert.ok(p.drainEvents().some(e=>e.type==='loop'));p.stop();p.advance(.3);assert.equal(p.active,false);});
