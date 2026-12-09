import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
test('sidebar has seven independent disclosures and stable control IDs',()=>{
 const html=read('lab.html');
 const panels=[...html.matchAll(/<details class="panel" id="([^"]+)"( open)?>/g)];
 assert.deepEqual(panels.map(m=>m[1]),['rigLabPanel','animationPanel','appearancePanel','motionPanel','featuresPanel','behaviorPanel','diagnosticsPanel']);
 assert.deepEqual(panels.filter(m=>m[2]).map(m=>m[1]),['rigLabPanel','appearancePanel']);
 assert.equal((html.match(/<\/details>/g)||[]).length,7);
 for(const id of ['animationChoice','animationPlay','animationPause','animationStop','animationReplay','animationPrevious','animationNext','animationTimeline','animationSpeed','animationRepeat','animationAll','demo','pause','stop','pose','idle','reset','rig','referenceToggle','palette','characterSize','phase','velocity','error','bodyControls','tentacleControls','environmentControls','collapseSections'])assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,id);
 assert.ok(read('lab.js').includes('$(controlGroups[k]).append(div)'));
});
