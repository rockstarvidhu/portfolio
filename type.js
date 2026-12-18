/* Shared title raster for both renderers. The visible glyphs sit behind the character matte. */
(()=>{
const name='VIDHU VINOD.';
const family='"Archivo", "Arial Black", "Helvetica Neue", "DejaVu Sans", Arial, sans-serif';
function raster(canvas,color){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);ctx.save();ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=color;
 function metrics(fs){ctx.font=`900 ${fs}px ${family}`;if('fontStretch' in ctx)ctx.fontStretch='semi-condensed';if('fontKerning' in ctx)ctx.fontKerning='normal';if('letterSpacing' in ctx)ctx.letterSpacing=`${-.045*fs}px`;return ctx.measureText(name).width;}
 let fs=Math.min(w*.18,h*.24),tw=metrics(fs);fs*=Math.min(1,w*.90/tw);tw=metrics(fs);
 ctx.fillText(name,(w-tw)/2,h*.465);ctx.restore();
}
const softSign=x=>x/(1+Math.abs(x));
function offset(u,px,py,t,active,drag){
 const d=u-.5,dx=u-px,center=Math.exp(-Math.pow(d/.20,2)),near=Math.exp(-Math.pow(dx/.14,2)-Math.pow((py-.465)/.26,2))*active;
 // An almost settled idle field; local elastic deflection only where the visitor approaches.
 return center*(.0045+.0025*Math.sin(t*.75))*Math.sin(d*10+t*.52)+near*(.011*softSign((py-.465)*9)+.007*Math.sin(dx*19+t*1.2)+drag*.018*softSign(dx*22));
}

// Build machined contours from the actual glyph alpha. No external texture,
// and no geometry extends outside the original letterforms.
function structure(mask){
 const W=mask.width,H=mask.height,c=mask.getContext('2d'),source=c.getImageData(0,0,W,H).data;
 const make=()=>{const a=document.createElement('canvas');a.width=W;a.height=H;return a;};
 const art=make(),tracks=make(),ag=art.getContext('2d'),tg=tracks.getContext('2d');
 const output=ag.createImageData(W,H),signal=tg.createImageData(W,H),d=new Float32Array(W*H);
 let top=H,bottom=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,a=source[i*4+3];d[i]=a>=128?1e6:0;
  if(a>=128){top=Math.min(top,y);bottom=Math.max(bottom,y);}
 }
 if(bottom<=top)return {art,tracks};
 // Chamfer distance to the nearest counter or exterior boundary, including holes.
 const s=Math.SQRT2,unit=Math.max(.65,(bottom-top)/130);
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;d[i]=Math.min(d[i],d[i-1]+1,d[i-W]+1,d[i-W-1]+s,d[i-W+1]+s);}
 for(let y=H-2;y>=1;y--)for(let x=W-2;x>=1;x--){const i=y*W+x;d[i]=Math.min(d[i],d[i+1]+1,d[i+W]+1,d[i+W-1]+s,d[i+W+1]+s);}
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 const line=(v,period,width)=>clamp(1-Math.abs(v-period*Math.round(v/period))/width);
 for(let y=top-1;y<=bottom+1;y++){if(y<=0||y>=H-1)continue;for(let x=1;x<W-1;x++){
  const i=y*W+x,j=i*4,a=source[j+3];if(!a)continue;
  const r=d[i]/unit, gx=d[i+1]-d[i-1],gy=d[i+W]-d[i-W],normal=Math.hypot(gx,gy);
  const light=normal>.01?(-gx*.56-gy*.83)/normal:0;
  // The contours run along individual letter boundaries and around the counters.
  const outer=clamp(1-Math.abs(r-1.3)/1.1),bevel=clamp(1-Math.abs(r-3.1)/1.8);
  const rail=line(r-6,9,.85)*clamp((r-3)/2);
  const deep=line(r-9,9,1.15)*clamp((r-5)/2);
  // Cross braces run between the rails; they are clipped to the real glyph.
  const xx=x/unit,yy=(y-top)/unit;
  const ribA=line(xx+yy*.67,14,1.25),ribB=line(xx-yy*.67,14,.9);
  const brace=Math.max(ribA,ribB)*clamp((r-3.4)/3.0),joint=ribA*ribB*clamp((r-4)/3);
  const panel=clamp((r-10)/10),micro=((Math.imul(x,374761393)^Math.imul(y,668265263))>>>24)/255;
  // Directional machined bevel: broad graphite faces, shadowed channels,
  // a thin lit lip and recessed braces. Avoid a uniformly white wireframe.
  const lip=clamp(1-Math.abs(r-1.0)/.85),rimShadow=clamp(1-Math.abs(r-4.4)/1.7);
  const railShadow=line(r-7.7,9,1.7)*clamp((r-4)/2);
  const facet=clamp(.5+light*.5),brush=Math.sin(y*.89+x*.032)*1.7;
  let value=70+panel*19+bevel*(22+light*49)+lip*(57+facet*71)-rimShadow*24+rail*112-railShadow*28-deep*15+brace*44+joint*24+(micro-.5)*7+brush;
  output.data[j]=clamp(value,0,255);output.data[j+1]=clamp(value+5,0,255);output.data[j+2]=clamp(value+8,0,255);output.data[j+3]=a;
  signal.data[j]=signal.data[j+1]=signal.data[j+2]=255;
  signal.data[j+3]=Math.round(a*Math.max(rail,brace*.24)*clamp((r-3)/3));
 }}
 ag.putImageData(output,0,0);tg.putImageData(signal,0,0);
 return {art,tracks};
}
// Phase-lock the outward travelling signal to the existing body pulse clock.
function lightTracks(ctx,structure,time){
 const W=structure.art.width,H=structure.art.height;
 ctx.clearRect(0,0,W,H);ctx.drawImage(structure.art,0,0);
 const scratch=structure.scratch||(structure.scratch=document.createElement('canvas'));
 if(scratch.width!==W||scratch.height!==H){scratch.width=W;scratch.height=H;}
 const sg=scratch.getContext('2d');sg.clearRect(0,0,W,H);
 const grad=sg.createLinearGradient(0,0,W,0),stops=96;
 for(let i=0;i<=stops;i++){const u=i/stops,phase=time*.34-Math.abs(u-.5)*2.15+.16;
  const delta=phase-Math.round(phase),span=delta<0?.075:.23,x=clampLocal(Math.abs(delta)/span);
  const intensity=(1-x*x*(3-2*x))*.98;
  grad.addColorStop(u,`rgba(239,248,251,${intensity.toFixed(3)})`);
 }
 sg.fillStyle=grad;sg.fillRect(0,0,W,H);sg.globalCompositeOperation='destination-in';sg.drawImage(structure.tracks,0,0);sg.globalCompositeOperation='source-over';ctx.drawImage(scratch,0,0);
}
function clampLocal(v){return Math.min(1,Math.max(0,v));}
window.DimensionType={raster,offset,structure,lightTracks};
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@90,700..900&family=Space+Grotesk:wght@400..600&display=swap';
const root=document.documentElement;root.dataset.fonts='fallback';sheet.addEventListener('load',async()=>{try{const faces=await Promise.all([document.fonts.load('900 64px Archivo',name),document.fonts.load('400 16px "Space Grotesk"','Work About Contact')]);root.dataset.fonts=faces.every(x=>x.length>0&&x.every(f=>f.status==='loaded'))?'loaded':'fallback';window.dispatchEvent(new Event('dimension-fonts'));}catch{root.dataset.fonts='fallback';}});sheet.addEventListener('error',()=>{root.dataset.fonts='fallback'});document.head.append(sheet);
})();
