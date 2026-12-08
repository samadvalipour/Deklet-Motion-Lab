import { clamp, wrap } from './core.js';

// Limit variation of signed bend, not bend itself. Broad arcs stay free.
const MAX_CURVATURE_DELTA=.12, EPS=1e-8;
function projectLength(pts,lengths,s,i){
 const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||EPS;
 const c=(d-lengths[i-1]*s)/d,wa=i===1?0:.5,wb=1-wa;
 a.x+=dx*c*wa;a.y+=dy*c*wa;b.x-=dx*c*wb;b.y-=dy*c*wb;
}
// Symmetric gradient projection of a three-point bend, with fixed root.
function projectBend(pts,lengths,widthScale,i){
 const a=pts[i-1],b=pts[i],c=pts[i+1],x=b.x-a.x,y=b.y-a.y,u=c.x-b.x,v=c.y-b.y;
 const aa=x*x+y*y,bb=u*u+v*v;if(aa<EPS||bb<EPS)return;
 const angle=Math.atan2(x*v-y*u,x*u+y*v),limit=Math.min(.48,1.45*Math.min(lengths[i-1],lengths[i])/(Math.max(a.w,b.w,c.w)*Math.max(1,widthScale)));
 const error=angle-clamp(angle,-limit,limit);if(Math.abs(error)<1e-6)return;
 const ax=-y/aa,ay=x/aa,cx=-v/bb,cy=u/bb,bx=-ax-cx,by=-ay-cy,wa=i===1?0:1;
 const den=wa*(ax*ax+ay*ay)+bx*bx+by*by+cx*cx+cy*cy,k=-error/den*.85;
 a.x+=wa*k*ax;a.y+=wa*k*ay;b.x+=k*bx;b.y+=k*by;c.x+=k*cx;c.y+=k*cy;
}
// Four-point gradient of theta2 - 2*theta1 + theta0.
// Only excess signed curvature variation is corrected.
function projectCurvature(pts,i){
 const a=pts[i-1],b=pts[i],c=pts[i+1],d=pts[i+2],x=b.x-a.x,y=b.y-a.y,u=c.x-b.x,v=c.y-b.y,m=d.x-c.x,n=d.y-c.y;
 const aa=x*x+y*y,bb=u*u+v*v,cc=m*m+n*n;if(Math.min(aa,bb,cc)<EPS)return;
 const delta=wrap(Math.atan2(u*n-v*m,u*m+v*n)-Math.atan2(x*v-y*u,x*u+y*v)),error=delta-clamp(delta,-MAX_CURVATURE_DELTA,MAX_CURVATURE_DELTA);
 if(Math.abs(error)<1e-6)return;
 const ax=y/aa,ay=-x/aa,bx=-y/aa-2*v/bb,by=x/aa+2*u/bb,cx=2*v/bb+n/cc,cy=-2*u/bb-m/cc,dx=-n/cc,dy=m/cc,wa=i===1?0:1;
 const den=wa*(ax*ax+ay*ay)+bx*bx+by*by+cx*cx+cy*cy+dx*dx+dy*dy,k=-error/den*.85;
 a.x+=wa*k*ax;a.y+=wa*k*ay;b.x+=k*bx;b.y+=k*by;c.x+=k*cx;c.y+=k*cy;d.x+=k*dx;d.y+=k*dy;
}
// Keep the first physical segment compatible with the hidden attachment collar.
// The root and collar stay fixed; only excessive tangent mismatch is corrected.
function projectCollar(pts,lengths,s,collar){
 const a=pts[0],b=pts[1],x=a.x-collar.x,y=a.y-collar.y,u=b.x-a.x,v=b.y-a.y;
 const angle=Math.atan2(x*v-y*u,x*u+y*v),error=angle-clamp(angle,-.45,.45);
 if(Math.abs(error)<1e-6)return;
 const theta=Math.atan2(v,u)-error*.85,L=lengths[0]*s;
 b.x=a.x+Math.cos(theta)*L;b.y=a.y+Math.sin(theta)*L;
}
function solveRibbonConstraints(pts,lengths,s,widthScale,passes,collar){
 const n=pts.length-1;
 // Alternate traversal to avoid the previous one-sided downstream correction.
 for(let pass=0;pass<passes;pass++){
  const reverse=pass%2===1;
  if(collar)projectCollar(pts,lengths,s,collar);
  for(let j=1;j<=n;j++)projectLength(pts,lengths,s,reverse?n+1-j:j);
  for(let j=1;j<n;j++)projectBend(pts,lengths,widthScale,reverse?n-j:j);
  for(let j=1;j<n-1;j++)projectCurvature(pts,reverse?n-1-j:j);
 }
 for(let i=1;i<=n;i++)projectLength(pts,lengths,s,i);
}
export { MAX_CURVATURE_DELTA, solveRibbonConstraints };
