import { ASSETS } from './assets.js';

// Palette changes are cached and only affect appearance, never physics or geometry.
const PALETTE=Object.freeze([['Lilac','#B9A0F5'],['Green','#00E676'],['Red','#FF1744'],['Yellow','#FFD600'],['Blue','#2979FF'],['Purple','#A855FF'],['Orange','#FF9100'],['Pink','#FF4081'],['Indigo','#536DFE']].map(([name,hex])=>Object.freeze({name,hex})));
function hsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;let h=0;if(d){h=max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return [h,d?d/(1-Math.abs(2*l-1)):0,l];}
function rgb(h,s,l){h=((h%360)+360)%360;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));};return [f(0),f(8),f(4)];}
function rotateColor(r,g,b,shift,protectEye=false){const [h,s,l]=hsl(r,g,b);if(s<.04||(protectEye&&l<.23))return [r,g,b];return rgb(h+shift,s,l);}
function hexRgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
class Appearance {
 constructor(){this.original={};this.images=this.original;this.color=PALETTE[0];this.shift=0;this.cache=new Map();this.gradients=new Map();this.onColorChange=null;this.loaded=false;this.ready=Promise.all(Object.keys(ASSETS).filter(k=>k!=='reference').map(k=>new Promise((resolve,reject)=>{let im=new Image();im.onload=resolve;im.onerror=reject;im.src=ASSETS[k];this.original[k]=im}))).then(()=>{this.loaded=true;this.applyColor();});}
 setColor(value){const key=String(value).toLowerCase(),choice=PALETTE.find(p=>p.name.toLowerCase()===key||p.hex.toLowerCase()===key);if(!choice)return false;this.color=choice;this.applyColor();if(this.onColorChange)this.onColorChange(choice);return true;}
 applyColor(){this.shift=this.color===PALETTE[0]?0:hsl(...hexRgb(this.color.hex))[0]-278;this.gradients.clear();if(!this.loaded)return;if(!this.shift){this.images=this.original;return;}if(this.cache.has(this.color.hex)){this.images=this.cache.get(this.color.hex);return;}const images={};for(const [key,im] of Object.entries(this.original)){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const frame=ctx.getImageData(0,0,c.width,c.height),d=frame.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const x=(i/4)%c.width,y=Math.floor(i/4/c.width),eye=key.startsWith('eye')||(key==='originalHead'&&((x-82)**2/225+(y-33)**2/196<1||(x-114)**2/100+(y-34)**2/169<1));const [r,g,b]=rotateColor(d[i],d[i+1],d[i+2],this.shift,eye);d[i]=r;d[i+1]=g;d[i+2]=b;}ctx.putImageData(frame,0,0);images[key]=c;}this.cache.set(this.color.hex,images);this.images=images;}
 tint(hex){if(!this.shift)return hex;if(!this.gradients.has(hex)){const color=rotateColor(...hexRgb(hex),this.shift).map(v=>v.toString(16).padStart(2,'0')).join('');this.gradients.set(hex,'#'+color+hex.slice(7));}return this.gradients.get(hex);}
}

export { Appearance, PALETTE };
