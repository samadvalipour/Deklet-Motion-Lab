// Engine-side feature state. No DOM, translation, storage or renderer dependency.
const clamp01=n=>Math.max(0,Math.min(1,n));
class FeatureManager {
 constructor(definitions=[],boundParameters={}){
  this._records=new Map();this._bound=boundParameters;
  for(const definition of definitions)this.register(definition);
 }
 register(definition){
  const {id,labelKey,enabled=false,transitionSeconds=.35,parameters={}}=definition;
  if(typeof id!=='string'||!id||this._records.has(id))throw new Error('Invalid or duplicate feature: '+id);
  if(typeof labelKey!=='string'||!labelKey||typeof enabled!=='boolean'||!Number.isFinite(transitionSeconds)||transitionSeconds<0)throw new TypeError('Invalid feature definition: '+id);
  const schema={},values={};
  for(const [key,p] of Object.entries(parameters)){
   if(![p.min,p.max,p.default,p.step].every(Number.isFinite)||p.min>p.max||p.default<p.min||p.default>p.max||p.step<=0||typeof p.labelKey!=='string')throw new TypeError('Invalid feature parameter: '+id+'.'+key);
   if(p.binding!==undefined&&!Object.hasOwn(this._bound,p.binding))throw new Error('Unknown parameter binding: '+p.binding);
   if(p.choices!==undefined&&(!Array.isArray(p.choices)||p.min!==0||p.step!==1||p.max!==p.choices.length-1||!Number.isInteger(p.default)||!p.choices.every(x=>typeof x==='string'&&x)))throw new TypeError('Invalid choices: '+id+'.'+key);
   schema[key]=Object.freeze({...p,...(p.choices?{choices:Object.freeze([...p.choices])}:{})});values[key]=p.default;
  }
  this._records.set(id,{id,labelKey,defaultEnabled:enabled,enabled,transitionSeconds,schema:Object.freeze(schema),values,weight:enabled?1:0,from:enabled?1:0,elapsed:transitionSeconds});
  return this;
 }
 _record(id){const r=this._records.get(id);if(!r)throw new RangeError('Unknown feature: '+id);return r;}
 list(){return Array.from(this._records.values(),r=>({id:r.id,labelKey:r.labelKey,parameters:r.schema}));}
 get(id){const r=this._record(id);return {id,enabled:r.enabled,weight:r.weight,parameters:Object.fromEntries(Object.keys(r.schema).map(key=>[key,this.getParameter(id,key)]))};}
 isEnabled(id){return this._record(id).enabled;}
 weight(id){return this._record(id).weight;}
 isActive(id){return this.weight(id)>0||this.isEnabled(id);}
 set(id,enabled){
  const r=this._record(id);if(typeof enabled!=='boolean')throw new TypeError('Feature state must be boolean');
  if(r.enabled===enabled)return this;
  r.enabled=enabled;r.from=r.weight;r.elapsed=0;
  if(r.transitionSeconds===0){r.weight=enabled?1:0;}
  return this;
 }
 toggle(id){return this.set(id,!this.isEnabled(id));}
 getParameter(id,key){
  const r=this._record(id);if(!Object.hasOwn(r.schema,key))throw new RangeError('Unknown feature parameter: '+id+'.'+key);
  const p=r.schema[key];return p.binding===undefined?r.values[key]:this._bound[p.binding];
 }
 setParameter(id,key,value){
  const r=this._record(id);if(!Object.hasOwn(r.schema,key))throw new RangeError('Unknown feature parameter: '+id+'.'+key);
  if(!Number.isFinite(value))throw new TypeError('Feature parameter must be finite');
  const p=r.schema[key];let n=Math.max(p.min,Math.min(p.max,value));if(p.choices)n=Math.round(n);
  if(p.binding===undefined)r.values[key]=n;else this._bound[p.binding]=n;
  return this;
 }
 advance(dt){
  if(!Number.isFinite(dt)||dt<0)throw new RangeError('Invalid feature time step');
  for(const r of this._records.values()){
   const target=r.enabled?1:0;
   if(r.weight===target)continue;
   r.elapsed+=dt;
   const u=r.transitionSeconds===0?1:clamp01(r.elapsed/r.transitionSeconds),s=u*u*(3-2*u);
   r.weight=u===1?target:r.from+(target-r.from)*s;
  }
  return this;
 }
 reset(){
  for(const r of this._records.values()){
   this.set(r.id,r.defaultEnabled);
   for(const [key,p] of Object.entries(r.schema))this.setParameter(r.id,key,p.default);
  }
  return this;
 }
}
export { FeatureManager };
