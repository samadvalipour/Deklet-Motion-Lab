import test from 'node:test';
import assert from 'node:assert/strict';
import { LOGO_CLIPS, layoutLogo, sampleLogo } from '../src/logo-motion.js';
test('all logo variants have a deterministic common final pose',()=>{const l=layoutLogo(900,650,.85,1);assert.equal(LOGO_CLIPS.length,3);const ends=LOGO_CLIPS.map(c=>sampleLogo(c.id,c.duration,l));assert.deepEqual(ends[0],ends[1]);assert.deepEqual(ends[1],ends[2]);for(const c of LOGO_CLIPS)for(let i=0;i<=100;i++){const t=c.duration*i/100,p=sampleLogo(c.id,t,l);assert.deepEqual(p,sampleLogo(c.id,t,l));assert.ok([p.x,p.y,p.rotation,p.scale,p.stretch,p.eye,p.alpha,...p.ribbons].every(Number.isFinite));}});
test('small stages fit the final logo',()=>{const l=layoutLogo(360,280,.85,2);assert.ok(l.fit<1);assert.ok(l.fit>0);});
