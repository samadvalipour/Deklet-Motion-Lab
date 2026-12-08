const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const REST_HEADING=-1.09, N=20, FIXED=1/120, CURVE_SAMPLES=3, ROOT_OVERLAP=12;
const DEFAULTS={speed:1,propulsion:1,contraction:.78,wave:.65,flexibility:.78,resistance:.72,damping:.72,turning:1,perspective:.68};
// Pixel coordinates traced from the supplied reference. Widths are full ribbon widths, not radii.
const RIBBONS=[
 {name:'Shadow',depth:-1.0,points:[[156,135],[149,156],[135,180],[119,203],[107,229],[96,252],[91,272],[91,285],[95,290]],width:[13,14,14,12,11,9,8,6,3],dark:true},
 {name:'Left',depth:.1,points:[[148,135],[145,147],[134,161],[115,173],[91,181],[66,190],[45,204],[31,221],[26,234],[26,240]],width:[15,17,18,20,21,19,16,11,7,4]},
 {name:'Middle',depth:.8,points:[[172,135],[171,157],[165,179],[151,198],[130,213],[103,225],[78,239],[61,257],[51,280],[52,303],[60,321],[62,325]],width:[24,24,27,31,31,29,25,20,14,10,7,4]},
 {name:'Right',depth:.55,points:[[191,138],[198,158],[202,182],[201,204],[189,225],[171,244],[148,260],[128,278],[115,298],[112,319],[116,335],[118,340]],width:[17,19,22,24,22,19,18,16,13,11,7,4]}
];

export { TAU, clamp, mix, smooth, wrap, REST_HEADING, N, FIXED, CURVE_SAMPLES, ROOT_OVERLAP, DEFAULTS, RIBBONS };
