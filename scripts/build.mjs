import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
// Explicit dependency order. This tiny offline bundler supports only named imports and export lists.
const order=['core','assets','appearance','free-tentacles','water-current','independent-tentacles','ribbon-constraints','soft-body','dynamic-depth','expressive-pose','ribbon-rig','organic-idle','organic-propulsion','physics','auto-blink','eye-tracking','eye-expressions','emotive-overlays','anticipation','autonomous-movement','breathing','renderer','animation-timeline','clip-wave-hello','clip-excitement-burst','clip-happy-dance','clip-double-take','clip-panic-escape','clip-playful-loop','clip-dizzy-spin','clip-sneaky-approach','clip-peekaboo','clip-impatient-wiggle','clip-victory-dash','clip-shake-off','animation-registry','animation-player','logo-motion','feature-manager','feature-definitions','rig-lab','deklet','i18n','rig-lab-ui','lab'];
const completed=new Set();
const modules=order.map(name=>{
 let source=read('src/'+name+'.js');
 source=source.replace(/^import \{ ([^}]+) \} from '\.\/([\w-]+)\.js';$/gm,(_,names,dep)=>{if(!completed.has(dep))throw Error('Invalid dependency order: '+name+' -> '+dep);return 'const { '+names+' } = modules['+JSON.stringify(dep)+'];';});
 let exports='';source=source.replace(/^export \{ ([^}]+) \};$/gm,(_,names)=>{exports=names;return '';});
 if(/^\s*(?:import|export)\s/m.test(source))throw Error('Unsupported module syntax: '+name);
 completed.add(name);
 return 'modules['+JSON.stringify(name)+'] = (()=>{\n'+source.trim()+'\nreturn { '+exports+' };\n})();';
});
const script="(()=>{ 'use strict'; const modules=Object.create(null);\n"+modules.join('\n\n')+'\n})();';
if(/<\/script/i.test(script))throw Error('Unsafe inline script terminator');
const html=read('src/lab.html').replace('<!-- LAB_CSS -->',()=>read('src/lab.css').trim()).replace('<!-- LAB_JS -->',()=>script);
writeFileSync(resolve(root,'index.html'),html);
