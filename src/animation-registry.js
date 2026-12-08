import { validateClip } from './animation-timeline.js';
import { waveHello } from './clip-wave-hello.js';
import { excitementBurst } from './clip-excitement-burst.js';
import { happyDance } from './clip-happy-dance.js';
import { doubleTake } from './clip-double-take.js';
import { panicEscape } from './clip-panic-escape.js';
import { playfulLoop } from './clip-playful-loop.js';
import { dizzySpin } from './clip-dizzy-spin.js';
import { sneakyApproach } from './clip-sneaky-approach.js';
import { peekaboo } from './clip-peekaboo.js';
import { impatientWiggle } from './clip-impatient-wiggle.js';
import { victoryDash } from './clip-victory-dash.js';
import { shakeOff } from './clip-shake-off.js';
const ANIMATION_CLIPS=Object.freeze([waveHello,excitementBurst,happyDance,doubleTake,panicEscape,playfulLoop,dizzySpin,sneakyApproach,peekaboo,impatientWiggle,victoryDash,shakeOff].map(validateClip));
const byId=new Map(ANIMATION_CLIPS.map(c=>[c.id,c]));if(byId.size!==ANIMATION_CLIPS.length)throw Error('Duplicate animation ID');
function getAnimation(id){const c=byId.get(id);if(!c)throw new RangeError('Unknown animation: '+id);return c;}
export { ANIMATION_CLIPS, getAnimation };
