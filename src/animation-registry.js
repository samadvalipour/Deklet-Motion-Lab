import { validateClip } from './animation-timeline.js';
import { waveHello } from './clip-wave-hello.js';
import { excitementBurst } from './clip-excitement-burst.js';
const ANIMATION_CLIPS=Object.freeze([waveHello,excitementBurst].map(validateClip));
const byId=new Map(ANIMATION_CLIPS.map(c=>[c.id,c]));if(byId.size!==ANIMATION_CLIPS.length)throw Error('Duplicate animation ID');
function getAnimation(id){const c=byId.get(id);if(!c)throw new RangeError('Unknown animation: '+id);return c;}
export { ANIMATION_CLIPS, getAnimation };
