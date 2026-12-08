import { DEFAULTS } from './core.js';
import { ASSETS } from './assets.js';
import { PALETTE } from './appearance.js';
import { Deklet, CHARACTER_SCALE } from './deklet.js';
import { LOCALES, normalizeLocale, translate } from './i18n.js';

const $=id=>document.getElementById(id),canvas=$('canvas'),deklet=new Deklet(canvas);window.deklet=deklet;const swatches=[];
const LANGUAGE_KEY='deklet.motionLab.language';
let locale='en';try{locale=normalizeLocale(localStorage.getItem(LANGUAGE_KEY));}catch{}
const t=(key,values)=>translate(locale,key,values);
const phaseKeys={'Expansion':'phase.expansion','Contraction':'phase.contraction','Propulsion':'phase.propulsion','Recovery / glide':'phase.recovery'};
for(const choice of PALETTE){const button=document.createElement("button");button.type="button";button.style.setProperty("--swatch",choice.hex);button.title=t("color."+choice.name)+" · "+choice.hex;button.setAttribute("aria-label",button.title);button.addEventListener("click",()=>deklet.setColor(choice.hex));$("palette").append(button);swatches.push([button,choice]);}function syncColor(choice){for(const [button,item] of swatches){button.setAttribute("aria-pressed",String(choice===item));button.title=t("color."+item.name)+" · "+item.hex;button.setAttribute("aria-label",button.title);}$("colorName").textContent=t("color."+choice.name);$("colorHex").textContent=choice.hex;}deklet.onColorChange(syncColor);syncColor(deklet.getColor());const inputs={};const config=[['speed','param.speed',.3,2.3],['propulsion','param.propulsion',.2,2],['flexibility','param.flexibility',.15,1.5],['resistance','param.resistance',0,1.6],['damping','param.damping',0,1.6],['turning','param.turning',.2,2.2],['perspective','param.perspective',0,1.4]];
const controlGroups={speed:'bodyControls',propulsion:'bodyControls',turning:'bodyControls',flexibility:'tentacleControls',resistance:'environmentControls',damping:'environmentControls',perspective:'environmentControls'};
for(const [k,name,min,max] of config){let div=document.createElement('div');div.className='control';let label=document.createElement('label'),text=document.createElement('span'),out=document.createElement('output'),input=document.createElement('input');text.textContent=t(name);text.dataset.i18n=name;input.type='range';input.id='param-'+k;label.htmlFor=input.id;input.min=min;input.max=max;input.step='.01';input.value=deklet.getParameter(k);out.value=Number(input.value).toFixed(2);label.append(text,out);input.addEventListener('input',()=>{deklet.setParameter(k,Number(input.value));out.value=Number(input.value).toFixed(2)});div.append(label,input);$(controlGroups[k]).append(div);inputs[k]={input,out};}
// Render controls from the registered engine schema, not a hard-coded feature list.
const featureControls=[];
for(const feature of deklet.features.list()){
 const card=document.createElement('div');card.className='feature-card';
 const label=document.createElement('label');label.className='feature-toggle';
 const text=document.createElement('span');text.dataset.i18n=feature.labelKey;text.textContent=t(feature.labelKey);
 const toggle=document.createElement('input');toggle.type='checkbox';toggle.setAttribute('role','switch');
 label.append(text,toggle);card.append(label);
 toggle.addEventListener('change',()=>{deklet.features.set(feature.id,toggle.checked);syncFeatures();});
 const parameters=[];
 for(const [key,schema] of Object.entries(feature.parameters)){
  const group=document.createElement('div');group.className='control feature-parameter';
  const row=document.createElement('label'),name=document.createElement('span'),out=document.createElement('output'),input=document.createElement(schema.choices?'select':'input');
  name.dataset.i18n=schema.labelKey;name.textContent=t(schema.labelKey);
  input.id='feature-'+feature.id+'-'+key;row.htmlFor=input.id;
  if(schema.choices){
   for(const [index,token] of schema.choices.entries()){const option=document.createElement('option');option.value=String(index);option.dataset.i18n=token;option.textContent=t(token);input.append(option);}
   input.addEventListener('change',()=>{deklet.features.setParameter(feature.id,key,Number(input.value));syncFeatures();});
   row.append(name);
  }else{
   input.type='range';input.min=schema.min;input.max=schema.max;input.step=schema.step;
   input.addEventListener('input',()=>{deklet.features.setParameter(feature.id,key,Number(input.value));syncFeatures();});
   row.append(name,out);
  }
  group.append(row,input);card.append(group);parameters.push({key,input,out,group,choices:schema.choices});
 }
 $('featureControls').append(card);featureControls.push({id:feature.id,toggle,parameters});
}
function syncFeatures(){
 for(const {id,toggle,parameters} of featureControls){
  const state=deklet.features.get(id);toggle.checked=state.enabled;
  for(const {key,input,out,group,choices} of parameters){
   const value=state.parameters[key];
   if(Number(input.value)!==value)input.value=value;
   if(!choices)out.value=value.toFixed(2);input.disabled=!state.enabled;group.classList.toggle('inactive',!state.enabled);
  }
 }
}
syncFeatures();
const sizeInput=$('characterSize'),sizeOutput=$('characterSizeValue');
sizeInput.min=CHARACTER_SCALE.min;sizeInput.max=CHARACTER_SCALE.max;sizeInput.step=CHARACTER_SCALE.step;
function syncCharacterSize(){const value=deklet.getCharacterScale();if(Number(sizeInput.value)!==value)sizeInput.value=value;sizeOutput.value=Math.round(value*100)+'%';}
sizeInput.addEventListener('input',()=>{deklet.setCharacterScale(Number(sizeInput.value));syncCharacterSize();});
syncCharacterSize();
function reset(){deklet.features.reset();syncFeatures();deklet.setCharacterScale(CHARACTER_SCALE.default);syncCharacterSize();deklet.setColor("Lilac");for(let k in DEFAULTS){deklet.setParameter(k,DEFAULTS[k]);if(inputs[k]){inputs[k].input.value=DEFAULTS[k];inputs[k].out.value=DEFAULTS[k].toFixed(2)}}}
new ResizeObserver(()=>{let r=canvas.getBoundingClientRect();const size=deklet.getSize();if(Math.abs(r.width-size.width)>1||Math.abs(r.height-size.height)>1)deklet.resize(r.width,r.height)}).observe($('stage'));
let demo=false,step=0,lastDemo=0;function nextDemo(){let {width:w,height:h}=deklet.getSize(),targets=[[.73,.31],[.73,.70],[.28,.69],[.27,.29],[.51,.39]];let v=targets[step++%targets.length];deklet.swimTo(w*v[0],h*v[1]);lastDemo=performance.now();}function endDemo(){demo=false;$('demo').textContent=t('demo');}
canvas.addEventListener('pointerdown',e=>{endDemo();let r=canvas.getBoundingClientRect();deklet.swimTo(e.clientX-r.left,e.clientY-r.top)});$('demo').onclick=()=>{if(demo){endDemo();deklet.stop()}else{demo=true;step=0;$('demo').textContent=t('endDemo');nextDemo()}};$('stop').onclick=()=>{endDemo();deklet.stop()};$('pose').onclick=()=>{endDemo();deklet.restoreOriginalPose()};$('idle').onclick=()=>{endDemo();deklet.idle()};$('pause').onclick=()=>{deklet.setRunning(!deklet.isRunning());$('pause').textContent=t(deklet.isRunning()?'pause':'resume')};$('reset').onclick=reset;$('rig').onchange=e=>deklet.setDebug(e.target.checked);$('refImage').src=ASSETS.reference;$('referenceToggle').onchange=e=>$('reference').classList.toggle('open',e.target.checked);
function renderStatus(state=deklet.getState()){syncFeatures();syncCharacterSize();$('fps').textContent=t('fps',{value:Math.round(state.fps)});$('phase').textContent=t(state.exact?'pose':phaseKeys[state.phase]??'phase.expansion');$('phaseProgress').style.width=(state.exact?0:state.phaseProgress*100)+'%';$('velocity').textContent=Math.round(state.speed);$('error').textContent=(state.maxLinkError*100).toFixed(1)+'%';$('state').textContent=t(state.exact?'state.reference':!state.running?'state.paused':state.mode==='swim'?'state.swim':state.speed>8?'state.glide':'state.idle');}
function applyLanguage(value){
 locale=normalizeLocale(value);
 document.documentElement.lang=locale;document.documentElement.dir=LOCALES[locale].dir;
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
 document.querySelectorAll('[data-i18n-alt]').forEach(el=>el.setAttribute('alt',t(el.dataset.i18nAlt)));
 $('language').value=locale;
 $('demo').textContent=t(demo?'endDemo':'demo');$('pause').textContent=t(deklet.isRunning()?'pause':'resume');
 syncColor(deklet.getColor());renderStatus();
 try{localStorage.setItem(LANGUAGE_KEY,locale);}catch{}
}
$('collapseSections').addEventListener('click',()=>{document.querySelectorAll('.side details.panel').forEach(panel=>{panel.open=false;});});
$('language').addEventListener('change',e=>applyLanguage(e.target.value));
applyLanguage(locale);
setInterval(()=>{const state=deklet.getState();renderStatus(state);if(demo&&state.running&&(state.mode==='idle'||performance.now()-lastDemo>9000))nextDemo()},150);
