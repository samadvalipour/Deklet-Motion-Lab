import { DEFAULTS } from './core.js';

// Register only implemented effects. Future effects add their own engine consumer.
const FEATURE_DEFINITIONS=Object.freeze([
 Object.freeze({id:'bellContraction',labelKey:'feature.bellContraction',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1.5,step:.01,default:DEFAULTS.contraction,binding:'contraction'})})}),
 Object.freeze({id:'tentacleWave',labelKey:'feature.tentacleWave',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1.5,step:.01,default:DEFAULTS.wave,binding:'wave'})})}),
 Object.freeze({id:'dynamicPerspective',labelKey:'feature.dynamicPerspective',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1.4,step:.01,default:DEFAULTS.perspective,binding:'perspective'})})})
]);
export { FEATURE_DEFINITIONS };
