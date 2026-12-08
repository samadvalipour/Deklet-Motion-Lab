import test from 'node:test';
import assert from 'node:assert/strict';
import { Deklet, CHARACTER_SCALE } from '../src/deklet.js';
import { Renderer } from '../src/renderer.js';

test('visual character size is bounded, chainable and independent of physics',()=>{
 const engine=Object.create(Deklet.prototype);
 engine.characterScale=CHARACTER_SCALE.default;
 engine.body={x:50,y:30,scale:.85,baseScale:.85,vx:3,vy:4};
 engine.behavior={target:{x:150,y:150}};
 const body=JSON.stringify(engine.body),behavior=JSON.stringify(engine.behavior);
 assert.equal(engine.getCharacterScale(),1);
 assert.equal(engine.setCharacterScale(1.6),engine);
 assert.equal(engine.getCharacterScale(),1.6);
 engine.setCharacterScale(99);assert.equal(engine.getCharacterScale(),2);
 engine.setCharacterScale(-1);assert.equal(engine.getCharacterScale(),.5);
 engine.setCharacterScale(NaN);assert.equal(engine.getCharacterScale(),.5);
 engine.setCharacterScale(Infinity);assert.equal(engine.getCharacterScale(),.5);
 assert.equal(JSON.stringify(engine.body),body);assert.equal(JSON.stringify(engine.behavior),behavior);
});

test('renderer applies a shared transform to head and ribbons, preserving canvas stack',()=>{
 const calls=[];let stack=0;
 const ctx={setTransform(){},clearRect(){},save(){stack++},restore(){stack--},translate(x,y){calls.push(['translate',x,y])},scale(x,y){calls.push(['scale',x,y])}};
 const renderer=Object.create(Renderer.prototype);Object.assign(renderer,{ctx,w:500,h:400,dpr:1,order:[],debug:false});
 renderer.ribbon=()=>calls.push(['ribbon',stack]);renderer.head=()=>calls.push(['head',stack]);
 const engine={body:{x:50,y:30},params:{},behavior:{target:null},rigs:[{depth:0}],getCharacterScale:()=>1.5};
 renderer.draw(engine);
 assert.deepEqual(calls,[['translate',50,30],['scale',1.5,1.5],['translate',-50,-30],['ribbon',1],['head',1]]);
 assert.equal(stack,0);
});
