/* VOID motion study: continuous region-weighted 2D deformation, not skeletal 3D. */
window.VoidMotion=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 // Exact critically damped response for a constant target over one frame.
 // All layers sample the same pose, even when the carbon layer is redrawn.
 let previous=-1,body,velocity;
 const rates=[21,17,14,11,10,13,7.8,9];
 function pose(t,x,y,tx,ty,active,drag){
  const dx=(x-.5)*active,dy=(y-.46)*active, vx=clamp((x-tx)*active,-.15,.15),vy=clamp((y-ty)*active,-.15,.15);
  const goal=[ .021*Math.sin(t*.82)+.065*dx-.12*vx, .070*Math.sin(t*.71)+.24*dx-.40*vx,
   .012*Math.sin(t*1.15)+.016*dy, .023*Math.sin(t*1.06)+.04*dx-.12*vx,
   .023*Math.sin(t*.91)-.04*dx-.10*vx, .021*Math.sin(t*.88),
   .034*Math.sin(t*.76)+.046*dx-.15*vx, .017*Math.sin(t*1.04)+.055*dy+.20*vy+drag*.008 ];
  const dt=t-previous;previous=t;
  if(!body||dt<0||dt>.32||t===0){body=goal;velocity=goal.map(()=>0)}
  else if(dt>0)goal.forEach((target,i)=>{
   const k=rates[i],y=body[i]-target,j=velocity[i]+k*y,e=Math.exp(-k*dt);
   body[i]=target+(y+j*dt)*e;
   velocity[i]=(velocity[i]-k*j*dt)*e
  });
  return body;
 }
 function map(x,y,p,t){
  const head=1-smooth(.105,.245,y), shoulder=Math.exp(-(((y-.205)/.10)**2)), torso=Math.exp(-(((y-.36)/.20)**2)),
   arm=smooth(.18,.48,y)*(1-smooth(.67,.80,y)), left=(1-smooth(.22,.43,x))*arm,right=smooth(.63,.84,x)*arm,
   lower=smooth(.47,.94,y), ribbon=smooth(.65,.98,y), local=(x-.53);
  const hx=x-.54,hy=y-.205;
  const dx=head*(p[0]-p[1]*hy*1.5)+torso*local*p[5]+left*p[3]+right*p[4]+lower*p[6]+ribbon*.012*Math.sin(y*15-t*1.2);
  const dy=head*p[1]*hx*.6667+shoulder*p[2]*(local*1.7)+left*(p[7]-.014*Math.sin(t*.94))+right*(p[7]+.013*Math.sin(t*1.07))+lower*.010*Math.sin(t*.83+y*8)*Math.sin(t*.4);
  return [x+dx*.65,y+dy*.65];
 }
 // Triangular mesh, shared for ink and system. Skip empty tiles; tiny overlap prevents seams.
 function mesh(img,matte){const n=18,m=28,W=img.width,H=img.height, c=document.createElement('canvas');c.width=n*3;c.height=m*3;let g=c.getContext('2d');g.drawImage(matte,0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);const a=g.getImageData(0,0,c.width,c.height).data;let cells=[];
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){let used=false;for(let yy=Math.max(0,j*3-1);yy<Math.min(c.height,j*3+4);yy++)for(let xx=Math.max(0,i*3-1);xx<Math.min(c.width,i*3+4);xx++)if(a[(yy*c.width+xx)*4+3]>0)used=true;if(used)cells.push([i,j]);}
 return {n,m,W,H,cells};}
 function prepare(M,p,t,iw,ih,pw,ph){let V=[];for(let j=0;j<=M.m;j++)for(let i=0;i<=M.n;i++){let q=map(i/M.n,j/M.m,p,t);V.push([pw/2+(q[0]-.5)*iw,ph/2+(q[1]-.5)*ih]);}return V;}
 function draw(g,img,M,V){let step=M.n+1,sw=M.W/M.n,sh=M.H/M.m;
 function tri(A,B,C,u,v,flip){ // source coordinates: right-angle triangle, possibly reversed
  const s=flip?-1:1, a=(B[0]-A[0])/(sw*s), b=(B[1]-A[1])/(sw*s), c=(C[0]-A[0])/(sh*s), d=(C[1]-A[1])/(sh*s);
  // Expand all three edges equally, including the long diagonal.
  const len=(P,Q)=>Math.hypot(P[0]-Q[0],P[1]-Q[1]);
  const l=len(B,C),r=len(A,C),t=len(A,B),sum=l+r+t;
  const x0=(l*A[0]+r*B[0]+t*C[0])/sum,y0=(l*A[1]+r*B[1]+t*C[1])/sum;
  const grow=Math.min(.25,.57*sum/Math.max(1,Math.abs(a*d-b*c)*sw*sh));
  g.save();g.beginPath();
  for(const P of [A,B,C]){
   const x=P[0]+(P[0]-x0)*grow,y=P[1]+(P[1]-y0)*grow;
   P===A?g.moveTo(x,y):g.lineTo(x,y)
  }
  g.closePath();g.clip();g.setTransform(a,b,c,d,A[0]-a*u-c*v,A[1]-b*u-d*v);
  const sx=Math.max(0,(flip?u-sw:u)-3),sy=Math.max(0,(flip?v-sh:v)-3),ex=Math.min(M.W,(flip?u:u+sw)+3),ey=Math.min(M.H,(flip?v:v+sh)+3);g.drawImage(img,sx,sy,ex-sx,ey-sy,sx,sy,ex-sx,ey-sy);g.restore(); }
 for(const [i,j] of M.cells){let A=V[j*step+i],B=V[j*step+i+1],C=V[(j+1)*step+i],D=V[(j+1)*step+i+1];tri(A,B,C,i*sw,j*sh,false);tri(D,C,B,(i+1)*sw,(j+1)*sh,true)}
 }
 // Merge stationary samples. Marks narrow as paper returns from their edges.
 function mark(list,t,x,y,angle=0){
  const last=list[list.length-1];
  if(last&&Math.hypot(last.x-x,last.y-y)<.022&&t-last.t<.22){last.t=t;return}
  list.push({x,y,t,angle});if(list.length>12)list.shift()
 }
 function recovery(age){
  const remaining=1-smooth(.06,1.32,age);
  return {radius:.091*Math.sqrt(remaining),opacity:.85*smooth(0,.62,remaining)}
 }
 return {mark,recovery,pose,map,mesh,prepare,draw};
})();
