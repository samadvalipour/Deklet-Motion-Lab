import { clamp, mix, smooth } from './core.js';
const CHANNELS=Object.freeze({x:[-220,220],y:[-180,180],rotation:[-20,20],stretch:[-.18,.18],g0:[-1.8,1.8],g1:[-1.8,1.8],g2:[-1.8,1.8],g3:[-1.8,1.8],expression:[0,4],blink:[0,1]});
const EASE={linear:t=>t,smooth,fast:t=>1-(1-t)**3,slow:t=>t**3,step:t=>t===1?1:0};
function validateClip(c){
 if(!/^[a-z][a-z0-9-]+$/.test(c.id)||!Number.isFinite(c.duration)||c.duration<=0||!c.names?.en||!c.names?.fa||!c.intent||!c.beats?.length||!c.tracks)throw Error('Invalid clip');
 let prev=-1;for(const [t,b] of c.beats){if(!Number.isFinite(t)||t<=prev||t>c.duration||!b)throw Error('Invalid beat');prev=t;}
 for(const [k,keys] of Object.entries(c.tracks)){
  if(!Object.hasOwn(CHANNELS,k)||keys.length<2||keys[0][0]!==0||keys.at(-1)[0]!==c.duration)throw Error('Invalid track '+k);
  let last=-1;for(const [t,v,e='smooth'] of keys){if(!Number.isFinite(t)||t<=last||!Number.isFinite(v)||v<CHANNELS[k][0]||v>CHANNELS[k][1]||!Object.hasOwn(EASE,e)||(k==='expression'&&(!Number.isInteger(v)||e!=='step')))throw Error('Invalid key '+k);last=t;}
  if(k!=='expression'&&k!=='rotation'&&(keys[0][1]!==0||keys.at(-1)[1]!==0))throw Error('Non-neutral seam');
  if(k==='rotation'&&(keys[0][1]!==0||Math.abs(Math.sin(keys.at(-1)[1]/2))>1e-8))throw Error('Rotation seam');
 }
 return c;
}
function sampleTrack(keys,t){if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(t<=b[0])return mix(a[1],b[1],EASE[b[2]??'smooth'](clamp((t-a[0])/(b[0]-a[0]),0,1)));}return keys.at(-1)[1];}
function sampleClip(c,t){const p={x:0,y:0,rotation:0,stretch:0,g0:0,g1:0,g2:0,g3:0,expression:null,blink:0};for(const [k,keys] of Object.entries(c.tracks))p[k]=sampleTrack(keys,clamp(t,0,c.duration));return p;}
function makeClip(id,names,duration,intent,beats,tracks){const out={};for(const [k,points] of Object.entries(tracks)){const e=k==='expression'?'step':'smooth',keys=points.map(p=>[p[0],p[1],k==='expression'?'step':p[2]??e]);if(keys[0][0]!==0)keys.unshift([0,0,e]);if(keys.at(-1)[0]!==duration)keys.push([duration,0,e]);out[k]=keys;}return validateClip({id,names,duration,intent,beats,tracks:out});}
export { CHANNELS, validateClip, sampleTrack, sampleClip, makeClip };
