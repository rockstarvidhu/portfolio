/* VOID / SYSTEM 02 — hand-plotted filament sculpture.
   Coordinates are registered against the master matte, in a 320×480 space.
   Each bundle is a curved surface with its own cross-section, engraved tracks,
   rib spacing and edge highlights. No image model or external texture is used. */
window.buildVoidSystem=function(matte){
 const canvas=document.createElement('canvas');canvas.width=matte.width;canvas.height=matte.height;
 const pulseTracks=[];
 const c=canvas.getContext('2d'), W=320,H=480, sx=canvas.width/W,sy=canvas.height/H;
 c.scale(sx,sy);c.lineJoin='round';c.lineCap='round';
 const bg=c.createLinearGradient(70,20,240,440);bg.addColorStop(0,'#4b5052');bg.addColorStop(.22,'#252a2d');bg.addColorStop(.55,'#0c1012');bg.addColorStop(1,'#323739');c.fillStyle=bg;c.fillRect(0,0,W,H);
 // Interior light falls on the left shoulder, cranium, and lower curled surface.
 function light(x,y,rx,ry,color){c.save();c.translate(x,y);c.scale(rx,ry);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 light(158,51,50,75,'#89918b66');light(128,125,65,76,'#bbc3bc42');light(155,282,54,100,'#828f9055');
 function stroke(p,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(typeof p==='string'?new Path2D(p):p)}
 function ellipse(x,y,rx,ry,rot,fill,edge,w=.45){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
 function dot(x,y,r,col){ellipse(x,y,r,r,0,col)}
 // Catmull–Rom interpolation through authored centreline/width knots.
 function curve(knots){let out=[];for(let j=0;j<knots.length-1;j++){let p0=knots[Math.max(0,j-1)],p1=knots[j],p2=knots[j+1],p3=knots[Math.min(knots.length-1,j+2)];let steps=Math.max(10,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])*1.8));for(let i=0;i<steps;i++){let t=i/steps,t2=t*t,t3=t2*t;out.push([0,1,2].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))} }out.push(knots[knots.length-1]);return out.map((v,i)=>{let p=out[Math.max(0,i-1)],q=out[Math.min(i+1,out.length-1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;return {x:v[0],y:v[1],r:Math.max(.35,v[2]),nx:dy/l,ny:-dx/l}})}
 function pt(p,u){return [p.x+p.nx*p.r*u,p.y+p.ny*p.r*u]}
 function pathBetween(s,u,v){let p=new Path2D();s.forEach((z,i)=>{let [x,y]=pt(z,u);i?p.lineTo(x,y):p.moveTo(x,y)});for(let i=s.length-1;i>=0;i--){let [x,y]=pt(s[i],v);p.lineTo(x,y)}p.closePath();return p}
 function rail(s,u,col,w){let p=new Path2D();s.forEach((z,i)=>{let [x,y]=pt(z,typeof u==='function'?u(i/s.length):u);i?p.lineTo(x,y):p.moveTo(x,y)});stroke(p,col,w)}
 const metal=['#131719','#24292b','#3d4446','#616a6b','#929c9c','#b8c0bc','#d3d8d1','#b4bdb8','#7b8685','#515b5e','#333d40','#242c30','#161c1e','#101416'];
 const dark=['#0c1011','#13191a','#202829','#333d3e','#4c5858','#697676','#87918d','#697676','#4b5758','#364042','#263031','#1a2225','#111718','#0c1011'];
 const pale=['#252b2d','#41494b','#657072','#939f9e','#c3cbc5','#e1e4da','#eef0e5','#d1d8d0','#a0adab','#748282','#4e5c60','#384448','#263236','#1c2528'];
 function ribbon(knots,{palette=metal,tracks=5,ribs=0,edge=true,shadow=true}={}){let s=curve(knots),shape=pathBetween(s,-1,1);if(shadow){c.save();c.shadowColor='#000b';c.shadowBlur=5*sx;c.shadowOffsetX=1.1*sx;c.shadowOffsetY=2*sx;c.fillStyle='#101416';c.fill(shape);c.restore()}
 c.fillStyle=palette[0];c.fill(shape);for(let i=0;i<palette.length;i++){let a=-1+2*i/palette.length,b=-1+2*(i+1)/palette.length+.008;c.fillStyle=palette[i];c.fill(pathBetween(s,a,b))}
 if(ribs){for(let i=3;i<s.length-4;i+=ribs){let p=s[i],a=pt(p,-.86),b=pt(p,.86),mid=[p.x+p.ny*p.r*.20,p.y-p.nx*p.r*.20];let line=new Path2D();line.moveTo(...a);line.quadraticCurveTo(...mid,...b);stroke(line,'#080c0d80',.6);if(i%(ribs*4)===3)stroke(line,'#d4dcd288',.48)}}
 for(let j=1;j<=tracks;j++){let u=-.78+1.56*j/(tracks+1);rail(s,u,j%3===0?'#e0e5dc80':'#0b111270',j%3===0?.36:.42)}
 if(pulseTracks.length<32&&s.length>65){
   // Use the same engraved rail geometry as the sculpture itself.
   let u=tracks>=5?.26:0;let points=s.map(z=>pt(z,u));let distance=0;let offset=(pulseTracks.length*.381966)%1;
   let samples=points.map((v,i)=>{if(i)distance+=Math.hypot(v[0]-points[i-1][0],v[1]-points[i-1][1]);return {x:v[0],y:v[1],phase:distance/135+offset}});
   pulseTracks.push(samples);
 }
 if(edge){rail(s,-.96,'#d5ddd7a0',.35);rail(s,.96,'#05090bb0',.55)}return s;}
 function seam(path){stroke(path,'#070a0b',2.25);stroke(path,'#a5b0ae',.62)}
 // Secondary head shell and a split set of curved lamellae follow the tilted cranium.
 ribbon([[176,21,11],[185,29,13],[179,46,12],[167,57,10],[165,75,7],[176,96,7]],{palette:dark,tracks:5,ribs:11});
 ribbon([[171,22,5],[157,35,8],[156,49,7],[160,61,4],[162,77,4],[169,96,4]],{palette:pale,tracks:3,ribs:12});
 ribbon([[188,25,3],[193,35,4],[183,48,4],[173,57,2],[171,72,2],[179,94,3]],{palette:metal,tracks:2});
 // Neck conduits converge into an articulated thoracic column.
 ribbon([[164,65,4],[162,85,7],[170,104,9],[176,130,10],[165,161,11],[161,191,10],[152,219,8],[145,248,7]],{palette:metal,tracks:5,ribs:9});
 // Arms have independent, tapered flexure bundles. Joint sleeves are placed on their mapped centre-lines.
 ribbon([[141,98,10],[113,112,11],[101,143,10],[87,177,9],[68,200,7],[53,236,6],[48,251,4],[48,278,1.6]],{palette:dark,tracks:4,ribs:13});
 ribbon([[131,103,5],[109,128,6],[99,155,5],[78,190,4],[62,218,4],[49,246,2.8],[44,269,1.7]],{palette:pale,tracks:3,ribs:12});
 ribbon([[147,111,4],[125,136,6],[117,158,4],[97,180,3],[73,208,3],[58,237,2],[52,254,1.7]],{palette:metal,tracks:3});
 ribbon([[190,103,12],[203,127,10],[204,154,8],[211,182,8],[225,204,7],[242,228,6],[257,258,5],[255,284,4],[250,311,2]],{palette:dark,tracks:5,ribs:13});
 ribbon([[195,113,6],[200,145,5],[204,173,4],[222,199,4.8],[239,225,4.2],[255,260,3],[251,285,2],[248,309,1.3]],{palette:pale,tracks:3,ribs:12});
 ribbon([[198,148,3],[211,175,3],[219,194,2],[238,226,2],[259,269,2],[260,291,1.2]],{palette:metal,tracks:2});
 // Thoracic structure: overlapping curved ribs, widening and folding into a side seam.
 for(let i=0;i<9;i++){let y=94+i*10.2, bulge=Math.sin((i+1)/10*Math.PI);ribbon([[167,y,3.3],[145-bulge*8,y-6,3.4],[125-bulge*7,y+4,3.7],[116-bulge*9,y+23,1.2]],{palette:i%3===0?pale:metal,tracks:2,shadow:true});ribbon([[173,y+2,3.4],[191+bulge*5,y+4,3.6],[201+bulge*4,y+18,3.4],[193+bulge*2,y+29,1]],{palette:i%3===0?pale:metal,tracks:2,shadow:true})}
 // The sternum is a compact nested bearing, not a luminous sci-fi reactor.
 c.save();c.translate(167,135);c.rotate(-.29);ellipse(0,0,14,23,0,'#090d0f','#697573',.8);ellipse(0,0,11,19,0,'#30393b','#d0d5c9',.65);ellipse(0,0,8.5,15.8,0,'#101719','#768383',.65);for(let k=0;k<24;k++){let a=k*Math.PI/12;stroke(`M${Math.cos(a)*9.4} ${Math.sin(a)*16.4} L${Math.cos(a)*11} ${Math.sin(a)*19}`,'#d0d7ce',.43)}ellipse(0,0,5.7,11,0,'#596665','#e1e6dc',.7);ellipse(-1,-2,3,7,0,'#192326','#bbc7c1',.4);stroke('M0 -7 L0 7','#e4e9df',.75);c.restore();
 // Lower body transitions from a coherent engineered spine into unspooling filaments.
 ribbon([[170,157,15],[178,193,17],[157,235,18],[146,277,17],[155,316,15],[143,352,11],[128,386,8],[124,420,4],[140,454,1]],{palette:dark,tracks:7,ribs:14});
 ribbon([[163,177,7],[156,211,9],[132,245,10],[114,280,7],[105,318,5],[118,351,3],[117,378,3],[109,405,1]],{palette:pale,tracks:4,ribs:13});
 ribbon([[181,189,8],[180,224,9],[162,263,10],[179,294,8],[184,326,6],[164,354,5],[148,379,4],[134,417,2],[142,462,1]],{palette:metal,tracks:5,ribs:12});
 ribbon([[160,220,7],[146,249,7],[139,284,8],[144,318,7],[130,357,6],[119,389,5],[119,414,3],[143,462,.7]],{palette:pale,tracks:4,ribs:15});
 ribbon([[174,270,3],[160,310,4],[154,341,3],[135,376,3],[128,413,1.6],[143,468,.5]],{palette:dark,tracks:2});
 // Fine branched routes on the hand surfaces; restrained contact points.
 for(let i=0;i<4;i++){stroke(`M49 250 Q${43+i*2} 263 ${42+i*3} ${279+i*3}`,'#bfcac4',.48);stroke(`M255 279 Q${251+i*2} 294 ${244+i*3} ${306+i*3}`,'#bfcac4',.48)}
 for(let [x,y,rx,ry,r] of [[106,143,6,3,-.7],[67,201,5.3,2.6,-.9],[51,245,3.9,2.3,-1],[208,175,6,3,.9],[240,227,5,2.8,1],[257,269,4,2.3,1]]){ellipse(x,y,rx,ry,r,'#182022','#899693',.55);ellipse(x,y,rx*.53,ry*.55,r,'#616e6c','#c7d0c7',.35)}
 // Discrete fine-grained etching. The grain is deterministic and baked only once.
 c.setTransform(1,0,0,1,0,0);let im=c.getImageData(0,0,canvas.width,canvas.height),z=72357;for(let i=0;i<im.data.length;i+=4){z=(Math.imul(z,1664525)+1013904223)>>>0;let n=((z>>>24)-127.5)*.10;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n;}c.putImageData(im,0,0);
 // Shared alpha ensures zero registration drift between both artwork states.
 c.globalCompositeOperation='destination-in';c.drawImage(matte,0,0);c.globalCompositeOperation='source-over';
 // A phase texture encodes authored routes for the GPU. Cos/sin encoding avoids
 // interpolation seams where a travelling pulse wraps around its cycle.
 const phaseMap=document.createElement('canvas');phaseMap.width=640;phaseMap.height=960;
 const pc=phaseMap.getContext('2d');pc.scale(2,2);pc.lineCap='round';
 // Red/green encode phase; blue distinguishes the bright core from its dark contrast bed.
 for(const [width,core] of [[3.7,0],[1.9,255]]){pc.lineWidth=width;
 for(const track of pulseTracks){for(let i=1;i<track.length;i++){let a=track[i-1],b=track[i],phase=(a.phase+b.phase)*Math.PI;let r=Math.round(127.5+127.5*Math.cos(phase)),g=Math.round(127.5+127.5*Math.sin(phase));pc.strokeStyle=`rgb(${r},${g},${core})`;pc.beginPath();pc.moveTo(a.x,a.y);pc.lineTo(b.x,b.y);pc.stroke()}}}
 canvas.phaseMap=phaseMap;
 // Longer asymmetric packets: silver-white head, tapered tail, dark contrast bed.
 // Batch segments by intensity to avoid accumulating opacity at tiny joins.
 canvas.paintPulses=function(ctx,t){ctx.save();ctx.scale(ctx.canvas.width/320,ctx.canvas.height/480);ctx.lineCap='round';ctx.lineJoin='round';
   const bins=Array.from({length:10},()=>new Path2D());
   for(const track of pulseTracks){for(let i=1;i<track.length;i++){let a=track[i-1],b=track[i],delta=(a.phase+b.phase)*.5-t*.34;delta-=Math.floor(delta+.5);let width=delta<0?.28:.075;let k=Math.max(0,1-Math.abs(delta)/width);k=k*k*(3-2*k);let level=Math.round(k*9);if(!level)continue;let p=bins[level];p.moveTo(a.x,a.y);p.lineTo(b.x,b.y)}}
   for(let i=1;i<10;i++){ctx.lineWidth=3.7;ctx.strokeStyle=`rgba(8,12,15,${(.88*i/9).toFixed(3)})`;ctx.stroke(bins[i])}
   for(let i=1;i<10;i++){ctx.lineWidth=1.9;ctx.strokeStyle=`rgba(250,252,241,${(i/9).toFixed(3)})`;ctx.stroke(bins[i])}
   ctx.restore()};
 return canvas;
};
