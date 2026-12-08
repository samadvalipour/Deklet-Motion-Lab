import { clamp, mix } from './core.js';

// Independent render layer. Neutral has no accents; expressions crossfade.
class EmotiveOverlays {
 constructor(){this.reset();}
 reset(){this.weights=[0,0,0,0,0];this.values=[0,0,0,0,0];this.playful=0;this.time=0;this.active=false;}
 update(dt,index,weight,intensity,style){
  if(weight<=0){this.reset();return;}
  const mode=Math.round(clamp(index,0,4)),response=1-Math.exp(-Math.max(0,dt)*12);
  const amount=clamp(weight,0,1)*clamp(intensity,0,1);
  this.time+=Math.max(0,dt);this.playful=mix(this.playful,clamp(style,0,1),response);
  for(let i=1;i<5;i++){
   const goal=i===mode?1:0;
   this.weights[i]=mix(this.weights[i],goal,response);
   if(Math.abs(this.weights[i]-goal)<1e-5)this.weights[i]=goal;
   this.values[i]=this.weights[i]*amount;
  }
  this.active=this.values.some(v=>v>1e-5);
 }
}
function drawEmotiveOverlays(ctx,state,tint,eyeShift=0,eyeY=0){
 if(!state?.active)return;
 const base=ctx.globalAlpha,shift=clamp(eyeShift*.22,-2,2),rise=clamp(eyeY*.30,-1.5,1.5);
 const happy=state.values[1],surprised=state.values[2],tired=state.values[3],curious=state.values[4],playful=state.playful,t=state.time;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 function line(alpha,color,width,points){
  if(alpha<=1e-5)return;
  ctx.globalAlpha=base*clamp(alpha,0,1);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(points[0],points[1]);
  if(points.length===4)ctx.lineTo(points[2],points[3]);else ctx.quadraticCurveTo(points[2],points[3],points[4],points[5]);
  ctx.stroke();
 }
 function oval(alpha,color,x,y,rx,ry){
  if(alpha<=1e-5)return;
  ctx.globalAlpha=base*clamp(alpha,0,1);ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
 }
 function sparkle(alpha,x,y,r){
  if(alpha<=1e-5)return;
  ctx.globalAlpha=base*clamp(alpha,0,1);ctx.fillStyle='#FFF2BD';ctx.beginPath();
  ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);
  ctx.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);ctx.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);
  ctx.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);ctx.closePath();ctx.fill();
 }
 const brow=tint('#48205F'),soft=tint('#703B90');
 // Cheeks are fixed to the bell, while brows follow a fraction of the gaze.
 if(happy>1e-5){
  for(const [x,y,rx,ry] of [[-8,5,8,3.7],[49,7,6.5,3]]){
   oval(happy*.24,'#FF76AB',x,y,rx,ry);oval(happy*.20,'#FF9ABC',x,y,rx*.68,ry*.7);
  }
  line(happy*.66,brow,1.7,[4+shift,-28+rise,12+shift,-33+rise,21+shift,-28+rise]);
  sparkle(happy*(.55+.35*playful),-13,-19,2.6+.8*playful);
  sparkle(happy*playful*(.72+.20*Math.sin(t*3)),65,-38+Math.sin(t*2)*1.4,4.4);
 }
 if(surprised>1e-5){
  line(surprised*.92,brow,1.9,[3+shift,-31+rise,12+shift,-37+rise,22+shift,-31+rise]);
  line(surprised*.76,brow,1.5,[35+shift,-27+rise,41+shift,-31+rise,47+shift,-26+rise]);
  const a=surprised*(.68+.32*playful),y=-39+Math.sin(t*3)*playful*1.5;
  line(a,'#FFE3A0',2,[68,y-7,68,y+1]);oval(a,'#FFE3A0',68,y+5,1.2,1.2);
  line(surprised*playful*.8,'#FFE3A0',1.6,[60,y-4,56,y-9]);
 }
 if(tired>1e-5){
  line(tired*.66,soft,1.4,[4+shift,3+rise,12+shift,6+rise,20+shift,3+rise]);
  line(tired*.58,soft,1.2,[37+shift,4+rise,43+shift,7+rise,49+shift,4+rise]);
  line(tired*.55,brow,1.5,[5+shift,-24+rise,12+shift,-25+rise,20+shift,-23+rise]);
  const y=-40+Math.sin(t*1.6)*1.8,a=tired*playful*.7;
  line(a,'#E7D8FF',1.7,[60,y,66,y]);line(a,'#E7D8FF',1.7,[66,y,60,y+7]);line(a,'#E7D8FF',1.7,[60,y+7,66,y+7]);
 }
 if(curious>1e-5){
  line(curious*.9,brow,1.9,[3+shift,-30+rise,12+shift,-37+rise,22+shift,-29+rise]);
  line(curious*.72,brow,1.5,[35+shift,-23+rise,41+shift,-24+rise,47+shift,-22+rise]);
  const a=curious*(.68+.32*playful),y=-41+Math.sin(t*2.2)*playful*1.5;
  line(a,'#E7D8FF',1.9,[63,y-3,68,y-10,72,y-3]);line(a,'#E7D8FF',1.9,[72,y-3,72,y+1,67,y+3]);
  line(a,'#E7D8FF',1.9,[67,y+3,67,y+6]);oval(a,'#E7D8FF',67,y+10,1.15,1.15);
 }
 ctx.restore();
}
export { EmotiveOverlays, drawEmotiveOverlays };
