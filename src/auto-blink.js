import { clamp, smooth } from './core.js';

const CLOSE=.075,HOLD=.025,OPEN=.135,DURATION=CLOSE+HOLD+OPEN;
function blinkClosure(t){
 if(t<0||t>=DURATION)return 0;
 if(t<CLOSE)return smooth(t/CLOSE);
 if(t<CLOSE+HOLD)return 1;
 return 1-smooth((t-CLOSE-HOLD)/OPEN);
}
class AutoBlink {
 constructor(){this.reset();}
 reset(){this.seed=0x3e6f291b;this.elapsed=-1;this.wait=2.8;this.doublePending=false;this.closure=0;}
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 update(dt,weight,rate){
  if(weight<=0){this.reset();return;}
  if(dt<=0)return;
  if(this.elapsed<0){
   this.wait-=dt*clamp(rate,.5,2);
   if(this.wait<=0){this.elapsed=0;}
  }else{
   this.elapsed+=dt;
   if(this.elapsed>=DURATION){
    this.elapsed=-1;
    if(this.doublePending){this.doublePending=false;this.wait=3+this.random()*3.8;}
    else if(this.random()<.14){this.doublePending=true;this.wait=.16+.08*this.random();}
    else this.wait=2.6+this.random()*4.2;
   }
  }
  this.closure=blinkClosure(this.elapsed)*clamp(weight,0,1);
 }
}
// Eye bitmap is compressed around its original center, not replaced by new eyes.
// Near full closure a small curved lid takes over the compressed highlight.
function drawBlinkEye(ctx,image,x,y,w,h,closure,lidColor){
 const c=clamp(closure,0,1),height=h*(1-.94*c),centerY=y+h*.5;
 if(c===0){ctx.drawImage(image,x,y,w,h);return;}
 const lid=smooth((c-.78)/.22);
 ctx.save();
 const alpha=ctx.globalAlpha;
 if(lid<1){ctx.globalAlpha=alpha*(1-lid);ctx.drawImage(image,x,centerY-height*.5,w,height);}
 if(lid>0){
  ctx.globalAlpha=alpha*lid;ctx.strokeStyle=lidColor;ctx.lineWidth=Math.max(1,h*.065);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x+w*.18,centerY);
  ctx.quadraticCurveTo(x+w*.50,centerY+h*.14,x+w*.82,centerY);ctx.stroke();
 }
 ctx.restore();
}
export { AutoBlink, blinkClosure, drawBlinkEye, DURATION };
