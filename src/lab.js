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
for(const choice of PALETTE){const button=document.createElement("button");button.type="button";button.style.setProperty("--swatch",choice.hex);button.title=t("color."+choice.name)+" · "+choice.hex;button.setAttribute("aria-label",button.title);button.addEventListener("click",()=>deklet.setColor(choice.hex));$("palette").append(button);swatches.push([button,choice]);}function syncColor(choice){for(const [button,item] of swatches){button.setAttribute("aria-pressed",String(choice===item));button.title=t("color."+item.name)+" · "+item.hex;button.setAttribute("aria-label",button.title);}$("colorName").textContent=t("color."+choice.name);$("colorHex").textContent=choice.hex;}deklet.onColorChange(syncColor);syncColor(deklet.getColor());const inputs={};const config=[['speed','param.speed',.3,2.3],['propulsion','param.propulsion',.2,2],['contraction','param.contraction',0,1.5],['wave','param.wave',0,1.5],['flexibility','param.flexibility',.15,1.5],['resistance','param.resistance',0,1.6],['damping','param.damping',0,1.6],['turning','param.turning',.2,2.2],['perspective','param.perspective',0,1.4]];
const controlGroups={speed:'bodyControls',propulsion:'bodyControls',contraction:'bodyControls',turning:'bodyControls',wave:'tentacleControls',flexibility:'tentacleControls',resistance:'environmentControls',damping:'environmentControls',perspective:'environmentControls'};
for(const [k,name,min,max] of config){let div=document.createElement('div');div.className='control';let label=document.createElement('label'),text=document.createElement('span'),out=document.createElement('output'),input=document.createElement('input');text.textContent=t(name);text.dataset.i18n=name;input.type='range';input.id='param-'+k;label.htmlFor=input.id;input.min=min;input.max=max;input.step='.01';input.value=deklet.getParameter(k);out.value=Number(input.value).toFixed(2);label.append(text,out);input.addEventListener('input',()=>{deklet.setParameter(k,Number(input.value));out.value=Number(input.value).toFixed(2)});div.append(label,input);$(controlGroups[k]).append(div);inputs[k]={input,out};}
const sizeInput=$('characterSize'),sizeOutput=$('characterSizeValue');
sizeInput.min=CHARACTER_SCALE.min;sizeInput.max=CHARACTER_SCALE.max;sizeInput.step=CHARACTER_SCALE.step;
function syncCharacterSize(){const value=deklet.getCharacterScale();if(Number(sizeInput.value)!==value)sizeInput.value=value;sizeOutput.value=Math.round(value*100)+'%';}
sizeInput.addEventListener('input',()=>{deklet.setCharacterScale(Number(sizeInput.value));syncCharacterSize();});
syncCharacterSize();
function reset(){deklet.setCharacterScale(CHARACTER_SCALE.default);syncCharacterSize();deklet.setColor("Lilac");for(let k in DEFAULTS){deklet.setParameter(k,DEFAULTS[k]);inputs[k].input.value=DEFAULTS[k];inputs[k].out.value=DEFAULTS[k].toFixed(2)}}
new ResizeObserver(()=>{let r=canvas.getBoundingClientRect();const size=deklet.getSize();if(Math.abs(r.width-size.width)>1||Math.abs(r.height-size.height)>1)deklet.resize(r.width,r.height)}).observe($('stage'));
let demo=false,step=0,lastDemo=0;function nextDemo(){let {width:w,height:h}=deklet.getSize(),targets=[[.73,.31],[.73,.70],[.28,.69],[.27,.29],[.51,.39]];let v=targets[step++%targets.length];deklet.swimTo(w*v[0],h*v[1]);lastDemo=performance.now();}function endDemo(){demo=false;$('demo').textContent=t('demo');}
canvas.addEventListener('pointerdown',e=>{endDemo();let r=canvas.getBoundingClientRect();deklet.swimTo(e.clientX-r.left,e.clientY-r.top)});$('demo').onclick=()=>{if(demo){endDemo();deklet.stop()}else{demo=true;step=0;$('demo').textContent=t('endDemo');nextDemo()}};$('stop').onclick=()=>{endDemo();deklet.stop()};$('pose').onclick=()=>{endDemo();deklet.restoreOriginalPose()};$('idle').onclick=()=>{endDemo();deklet.idle()};$('pause').onclick=()=>{deklet.setRunning(!deklet.isRunning());$('pause').textContent=t(deklet.isRunning()?'pause':'resume')};$('reset').onclick=reset;$('rig').onchange=e=>deklet.setDebug(e.target.checked);$('refImage').src=ASSETS.reference;$('referenceToggle').onchange=e=>$('reference').classList.toggle('open',e.target.checked);
function renderStatus(state=deklet.getState()){syncCharacterSize();$('fps').textContent=t('fps',{value:Math.round(state.fps)});$('phase').textContent=t(state.exact?'pose':phaseKeys[state.phase]??'phase.expansion');$('phaseProgress').style.width=(state.exact?0:state.phaseProgress*100)+'%';$('velocity').textContent=Math.round(state.speed);$('error').textContent=(state.maxLinkError*100).toFixed(1)+'%';$('state').textContent=t(state.exact?'state.reference':!state.running?'state.paused':state.mode==='swim'?'state.swim':state.speed>8?'state.glide':'state.idle');}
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
