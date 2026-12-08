import { DEFAULTS } from './core.js';

// Register only implemented effects. Future effects add their own engine consumer.
const FEATURE_DEFINITIONS=Object.freeze([
 Object.freeze({id:'bellContraction',labelKey:'feature.bellContraction',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1.5,step:.01,default:DEFAULTS.contraction,binding:'contraction'})})}),
 Object.freeze({id:'tentacleWave',labelKey:'feature.tentacleWave',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1.5,step:.01,default:DEFAULTS.wave,binding:'wave'})})}),
 Object.freeze({id:'freeTentacles',labelKey:'feature.freeTentacles',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.85})})}),
 Object.freeze({id:'organicIdle',labelKey:'feature.organicIdle',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.75})})}),
 Object.freeze({id:'independentTentacles',labelKey:'feature.independentTentacles',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.7})})}),
 Object.freeze({id:'waterCurrent',labelKey:'feature.waterCurrent',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.65})})}),
 Object.freeze({id:'organicPropulsion',labelKey:'feature.organicPropulsion',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.8})})}),
 Object.freeze({id:'softBody',labelKey:'feature.softBody',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.65})})}),
 Object.freeze({id:'dynamicDepth',labelKey:'feature.dynamicDepth',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.65})})}),
 Object.freeze({id:'autoBlink',labelKey:'feature.autoBlink',enabled:true,transitionSeconds:.35,parameters:Object.freeze({rate:Object.freeze({labelKey:'feature.blinkRate',min:.5,max:2,step:.05,default:1})})}),
 Object.freeze({id:'eyeTracking',labelKey:'feature.eyeTracking',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.8})})}),
 Object.freeze({id:'eyeExpressions',labelKey:'feature.eyeExpressions',enabled:true,transitionSeconds:.35,parameters:Object.freeze({expression:Object.freeze({labelKey:'feature.expression',min:0,max:4,step:1,default:0,choices:Object.freeze(['expression.neutral','expression.happy','expression.surprised','expression.tired','expression.curious'])}),intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.85})})}),
 Object.freeze({id:'emotiveOverlays',labelKey:'feature.emotiveOverlays',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.7}),style:Object.freeze({labelKey:'feature.overlayStyle',min:0,max:1,step:1,default:0,choices:Object.freeze(['overlay.minimal','overlay.playful'])})})}),
 Object.freeze({id:'anticipation',labelKey:'feature.anticipation',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.8})})}),
 Object.freeze({id:'autonomousMovement',labelKey:'feature.autonomousMovement',enabled:false,transitionSeconds:.35,parameters:Object.freeze({activity:Object.freeze({labelKey:'feature.activity',min:.35,max:1.5,step:.05,default:.8})})}),
 Object.freeze({id:'breathing',labelKey:'feature.breathing',enabled:true,transitionSeconds:.35,parameters:Object.freeze({intensity:Object.freeze({labelKey:'feature.intensity',min:0,max:1,step:.01,default:.75}),rate:Object.freeze({labelKey:'feature.breathingRate',min:.5,max:1.5,step:.05,default:1})})})
]);
export { FEATURE_DEFINITIONS };
