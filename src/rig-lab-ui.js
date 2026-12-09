import { RIG_CHANNELS, RIBBON_CHANNELS, PRESETS } from './rig-lab.js';
// All controls and handle dragging are live; never mutate the normal feature
// manager or animation registry. The lab can be closed without changing presets.
function mountRigLab(engine,canvas,$,t,onEnter){
 const r=engine.rigLab,fields=[],selector=$('rigRibbon'),preset=$('rigPreset');
 for(const name of Object.keys(PRESETS)){const o=document.createElement('option');o.value=name;o.dataset.i18n='riglab.pose.'+name;o.textContent=t(o.dataset.i18n);preset.append(o);}
 for(let i=0;i<4;i++){const o=document.createElement('option');o.value=String(i);o.dataset.i18n='riglab.ribbon'+i;o.textContent=t(o.dataset.i18n);selector.append(o);}selector.value=String(r.selected);
 function add(parent,key,bounds,read,write,step){
  const row=document.createElement('div');row.className='control';
  const label=document.createElement('label'),name=document.createElement('span'),out=document.createElement('output'),input=document.createElement('input');
  name.dataset.i18n='riglab.'+key;name.textContent=t(name.dataset.i18n);input.id='riglab-'+key;label.htmlFor=input.id;input.type='range';input.min=bounds[0];input.max=bounds[1];input.step=step;label.append(name,out);row.append(label,input);$(parent).append(row);
  input.oninput=()=>{activate();write(Number(input.value));preset.value='';refresh();};fields.push({input,out,read,step});
 }
 function activate(){if(!r.active){onEnter();engine.enterRigLab();}engine.setRunning(true);}
 for(const [k,bounds] of Object.entries(RIG_CHANNELS))add(['blend','physics'].includes(k)?'rigBlendControls':'rigHeadControls',k,bounds,()=>r.pose[k],v=>r.set(k,v),k==='roll'?1:.01);
 for(const [k,bounds] of Object.entries(RIBBON_CHANNELS))add('rigRibbonControls',k,bounds,()=>r.pose.ribbons[r.selected][k],v=>r.setRibbon(r.selected,k,v),1);
 $('rigEnter').onclick=()=>{if(r.active)engine.exitRigLab();else activate();refresh();};
 $('rigNeutral').onclick=()=>{activate();r.preset('neutral');preset.value='neutral';refresh();};
 preset.onchange=()=>{activate();if(Object.hasOwn(PRESETS,preset.value))r.preset(preset.value);refresh();};
 selector.onchange=()=>{r.selected=Number(selector.value);refresh();};
 $('rigDrive').onchange=()=>{activate();r.setDrive($('rigDrive').checked);refresh();};
 $('rigHandles').onchange=()=>{r.showHandles=$('rigHandles').checked;refresh();};
 let drag=null;
 const point=e=>{const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,b=engine.body,s=engine.getCharacterScale();return {x,y,wx:b.x+(x-b.x)/s,wy:b.y+(y-b.y)/s};};
 function pointerDown(e){
  if(!r.active)return false;
  const p=point(e),s=engine.getCharacterScale();let best=null,distance=14;
  if(r.showHandles)for(const h of r.handles(engine)){const d=Math.hypot(h.x-p.wx,h.y-p.wy)*s;if(d<distance){best=h;distance=d;}}
  if(best){drag=best;r.selected=best.ribbon;canvas.setPointerCapture?.(e.pointerId);engine.setRunning(true);refresh();}
  else if(r.drive){r.setTarget(p.x,p.y);engine.setRunning(true);}
  return true;
 }
 canvas.addEventListener('pointermove',e=>{if(!r.active||!drag)return;const p=point(e);r.drag(engine,drag.ribbon,drag.index,p.wx,p.wy);preset.value='';refresh();});
 function end(){drag=null;}canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
 function refresh(){
  $('rigEnter').textContent=t(r.active?'riglab.exit':'riglab.enter');$('rigDrive').checked=r.drive;$('rigHandles').checked=r.showHandles;selector.value=String(r.selected);
  $('rigLabStatus').textContent=t(r.active?'riglab.active':'riglab.inactive');
  $('rigIKError').textContent=r.ikError===null?'—':r.ikError.toFixed(1)+' px';
  for(const f of fields){const v=f.read();if(Math.abs(Number(f.input.value)-v)>.001)f.input.value=v;f.out.value=v.toFixed(f.step===1?0:2);}
 }
 refresh();return {pointerDown,refresh};
}
export { mountRigLab };
