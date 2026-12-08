import { clamp, mix, smooth } from './core.js';

// The contraction's rising edge creates the jet; recovery is mostly passive.
// A small continuous drive retains steering authority between pulses.
function organicSqueeze(phase){
 return phase<.22?0:phase<.43?smooth((phase-.22)/.21):phase<.96?1-smooth((phase-.43)/.53):0;
}
function organicPulse(phase){
 return phase<=.22||phase>=.51?0:phase<.33?smooth((phase-.22)/.11):1-smooth((phase-.33)/.18);
}
function propulsionBlend(amount,distance){return clamp(amount,0,1)*smooth((distance-20)/85);}
function organicThrust(goalSpeed,drag,phase){return goalSpeed*drag*(.12+4.3*organicPulse(phase));}
function glideDrag(drag,phase,blend){return drag*mix(1,.72+.28*organicPulse(phase),blend);}
export { organicSqueeze, organicPulse, propulsionBlend, organicThrust, glideDrag };
