import { clamp, mix, smooth } from './core.js';
const CHANNELS=Object.freeze({x:[-600,600],y:[-450,450],rotation:[-20,20],stretch:[-.30,.30],g0:[-1.8,1.8],g1:[-1.8,1.8],g2:[-1.8,1.8],g3:[-1.8,1.8],expression:[0,4],blink:[0,1],gazeX:[-6,6],gazeY:[-4,4],...Object.fromEntries(Array.from({length:4},(_,i)=>[[`lift${i}`,[-3.8,3.8]],[`tip${i}`,[-1.2,1.2]],[`pose${i}`,[0,1]]]).flat())});
const EASE={flow:smooth,linear:t=>t,smooth,fast:t=>1-(1-t)**3,slow:t=>t**3,step:t=>t===1?1:0};
function validateClip(c){
 if(!/^[a-z][a-z0-9-]+$/.test(c.id)||!Number.isFinite(c.duration)||c.duration<=0||!c.names?.en||!c.names?.fa||!c.intent||!c.beats?.length||!c.tracks)throw Error('Invalid clip');
 let prev=-1;for(const [t,b] of c.beats){if(!Number.isFinite(t)||t<=prev||t>c.duration||!b)throw Error('Invalid beat');prev=t;}
 for(const [k,keys] of Object.entries(c.tracks)){
  if(!Object.hasOwn(CHANNELS,k)||keys.length<2||keys[0][0]!==0||keys.at(-1)[0]!==c.duration)throw Error('Invalid track '+k);
  let last=-1;for(const [t,v,e='smooth'] of keys){if(!Number.isFinite(t)||t<=last||!Number.isFinite(v)||v<CHANNELS[k][0]||v>CHANNELS[k][1]||!Object.hasOwn(EASE,e)||(k==='expression'&&(!Number.isInteger(v)||e!=='step')))throw Error('Invalid key '+k);last=t;}
  if(k!=='expression'&&k!=='rotation'&&(keys[0][1]!==0||(keys.at(-1)[1]!==0&&!(c.exit==='travel'&&(k==='x'||k==='y')))))throw Error('Non-neutral seam');
  if(k==='rotation'&&(keys[0][1]!==0||Math.abs(Math.sin(keys.at(-1)[1]/2))>1e-8))throw Error('Rotation seam');
 }
 return c;
}
// Shape-preserving Hermite slopes retain speed at monotonic intermediate keys.
function slope(keys,i){if(i===0||i===keys.length-1)return 0;const a=keys[i-1],b=keys[i],c=keys[i+1],h0=b[0]-a[0],h1=c[0]-b[0],d0=(b[1]-a[1])/h0,d1=(c[1]-b[1])/h1;if(d0*d1<=0)return 0;const w0=2*h1+h0,w1=h1+2*h0;return (w0+w1)/(w0/d0+w1/d1);}
function flow(keys,i,t){const a=keys[i-1],b=keys[i],h=b[0]-a[0],q=clamp((t-a[0])/h,0,1),q2=q*q,q3=q2*q;const m0=a[2]==='flow'?slope(keys,i-1):0,m1=(i+1<keys.length&&keys[i+1][2]==='flow')?slope(keys,i):0;return (2*q3-3*q2+1)*a[1]+(q3-2*q2+q)*h*m0+(-2*q3+3*q2)*b[1]+(q3-q2)*h*m1;}
function sampleTrack(keys,t){if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(t<=b[0])return b[2]==='flow'?flow(keys,i,t):mix(a[1],b[1],EASE[b[2]??'smooth'](clamp((t-a[0])/(b[0]-a[0]),0,1)));}return keys.at(-1)[1];}
function sampleClip(c,t){const p=Object.fromEntries(Object.keys(CHANNELS).map(k=>[k,k==='expression'?null:0]));for(const [k,keys] of Object.entries(c.tracks))p[k]=sampleTrack(keys,clamp(t,0,c.duration));return p;}
function makeClip(id,names,duration,intent,beats,tracks,options={}){const out={};for(const [k,points] of Object.entries(tracks)){const e=k==='expression'?'step':'smooth',keys=points.map(p=>[p[0],p[1],k==='expression'?'step':p[2]??e]);if(keys[0][0]!==0)keys.unshift([0,0,e]);if(keys.at(-1)[0]!==duration)keys.push([duration,options.exit==='travel'&&(k==='x'||k==='y')?keys.at(-1)[1]:0,e]);out[k]=keys;}return validateClip({id,names,duration,intent,beats,tracks:out,...options});}
export { CHANNELS, validateClip, sampleTrack, sampleClip, makeClip };
