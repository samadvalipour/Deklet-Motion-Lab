import { clamp, mix, smooth, wrap } from './core.js';
// Smooth authored local pose from the fixed collar. Exact segment lengths,
// bounded bend and curvature, independent distal gesture, no root displacement.
function guideRibbonPose(pts,lengths,scale,widthScale,collar,lift,tip,weight){
 if(weight<=1e-5)return;
 const n=pts.length-1,root=pts[0],base=Math.atan2(root.y-collar.y,root.x-collar.x);
 let natural=base,angle=base,bendPrev=0;
 const angles=[];for(let i=1;i<=n;i++){const a=pts[i-1],b=pts[i];natural+=wrap(Math.atan2(b.y-a.y,b.x-a.x)-natural);angles.push(natural);}
 for(let i=1;i<=n;i++){
  const u=i/n,desired=base+lift*smooth((u+.04)/.35)+tip*smooth((u-.62)/.38),aim=mix(angles[i-1],desired,weight);
  const w=Math.max(pts[i-1].w,pts[i].w,pts[Math.min(n,i+1)].w);
  const limit=i===1?.35:Math.min(.43,1.22*Math.min(lengths[i-1],lengths[Math.min(n-1,i)])/(w*Math.max(1,widthScale)));
  let bend=clamp(aim-angle,-limit,limit);
  if(i>1){const lo=Math.max(-limit,bendPrev-.10),hi=Math.min(limit,bendPrev+.10);if(lo<=hi)bend=clamp(bend,lo,hi);}
  const theta=angle+bend,a=pts[i-1],b=pts[i],L=lengths[i-1]*scale,x=a.x+Math.cos(theta)*L,y=a.y+Math.sin(theta)*L;
  b.ox+=x-b.x;b.oy+=y-b.y;b.x=x;b.y=y;angle=theta;bendPrev=bend;
 }
}
export { guideRibbonPose };
