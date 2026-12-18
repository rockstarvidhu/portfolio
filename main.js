(() => {
const hero=document.querySelector('.hero'), canvas=document.querySelector('#stage'), toggle=document.querySelector('#motion');
if(new URLSearchParams(location.search).get('renderer')==='canvas'){window.startDimension2D();return;}
const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});
if(!gl){window.startDimension2D();return;}
const vs=`attribute vec2 p; varying vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const fs=`precision highp float;
varying vec2 uv;uniform sampler2D ink,title,matte,systemTex,phaseTex,typeSystemTex,typeTrackTex;uniform vec4 scars[12];uniform vec4 poseA,poseB;uniform vec2 size,mouse,tail;uniform vec2 origin;uniform float tension,time,energy,drag,scroll,active;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.57+n(p*2.03+9.)*.27+n(p*4.07+31.)*.11+n(p*8.17)*.05;}
float softSign(float x){return x/(1.+abs(x));}
float seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/max(dot(v,v),.0001),0.,1.));}
vec2 deform(vec2 q){float x=q.x,y=q.y;float head=1.-smoothstep(.105,.245,y), shoulder=exp(-((y-.205)*(y-.205))/.01), torso=exp(-((y-.36)*(y-.36))/.04);
 float arm=smoothstep(.18,.48,y)*(1.-smoothstep(.67,.80,y)),left=(1.-smoothstep(.22,.43,x))*arm,right=smoothstep(.63,.84,x)*arm,lower=smoothstep(.47,.94,y),ribbon=smoothstep(.65,.98,y),local=x-.53;
 float dx=head*(poseA.x-poseA.y*(y-.205)*1.5)+torso*local*poseB.y+left*poseA.w+right*poseB.x+lower*poseB.z+ribbon*.012*sin(y*15.-time*1.2);
 float dy=head*poseA.y*(x-.54)*.6667+shoulder*poseA.z*(local*1.7)+left*(poseB.w-.014*sin(time*.94))+right*(poseB.w+.013*sin(time*1.07))+lower*.010*sin(time*.83+y*8.)*sin(time*.4);
 return vec2(dx,dy)*.65;}
void main(){vec2 u=vec2(uv.x,1.-uv.y);float aspect=size.x/size.y;vec2 a=vec2(aspect,1.);vec2 p=u*a;vec2 m=mouse*a;vec2 t=tail*a;float z=time*.30;
vec2 gc=vec2((.5+(mouse.x-.5)*.023*active)*aspect,.457+(mouse.y-.5)*.012*active+sin(time*.85)*.014);
vec2 gdelta=p-gc;float gravity=exp(-dot(gdelta,gdelta)/.19);float twist=gravity*(.29+.075*sin(time*.63)+.17*(mouse.x-.5)*active);float pull=1.+gravity*(.34+.11*drag);
vec2 fieldP=gc+vec2(gdelta.x*cos(twist)-gdelta.y*sin(twist),gdelta.x*sin(twist)+gdelta.y*cos(twist))*pull;
if(tension>0.){vec2 delta=p-origin*a;fieldP+=delta*tension*.82*exp(-dot(delta,delta)*6.);}
float fog=fb(fieldP*2.8+vec2(z*.23,-z*.18));
float warp=fb(p*7.+vec2(z*.55,-z*.4));float detail=fb(p*23.+vec2(z*.22,0.));
vec3 paper=${window.DimensionNoir?"vec3(.0)":"vec3(.796,.784,.753)"};vec3 black=${window.DimensionNoir?"vec3(.94)":"vec3(.082,.086,.09)"};vec3 blue=vec3(.10,.22,.93);
float grain=hash(floor(u*size)+floor(time*16.)*vec2(19.,47.))-.5;
float nearPointer=exp(-length(p-m)*4.)*active;
vec2 drift=vec2(fb(fieldP*3.+vec2(z*.5,-z*.3)),fb(fieldP*3.+vec2(-z*.4,z*.35)+19.));
vec2 bend=fieldP+1.35*(drift-.5)+nearPointer*.12*vec2(sin(p.y*18.-time),cos(p.x*16.+time));
float current=fb(bend*3.6+vec2(z*.18,-z*.11));
float flow=fb(bend*6.1+vec2(warp*.35, current*.5)+vec2(z*.28,-z*.25));
float cloud=smoothstep(.35,.64,current);float coherence=fb(bend*2.6+vec2(15.1,-8.2));float contour=pow(max(0.,sin((flow+(coherence-.5)*.22)*36.)),9.)*mix(.50,1.,smoothstep(.25,.75,coherence));
float ridge=pow(max(0.,sin((current+flow*.28+(coherence-.5)*.15)*25.)),5.);
vec3 col=paper+(fog-.5)*.235+(current-.5)*.270+grain*.145;
col-=contour*(.063+.090*cloud+nearPointer*.09+gravity*.031);col-=ridge*.039;
float dust=1.-smoothstep(.09,.24,length(fract(bend*112.)-.5));col-=dust*cloud*.085;
${window.DimensionNoir?"float tone=clamp(.018-dot(col,vec3(.3333))*.22,.0,.11);col=vec3(tone);":""}
float h=aspect<.8?.73:.925;float w=h*.6666667*1.16/aspect;
vec2 center=vec2(.5+(mouse.x-.5)*.022*active,.457+(mouse.y-.5)*.014*active+sin(time*.85)*.014);
vec2 rel=(u-center)*a;float angle=sin(time*.66)*.019+(mouse.x-.5)*.075*active;mat2 R=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));rel=R*rel;
vec2 original=rel/vec2(w*aspect,h)+.5;vec2 q=original-deform(original);q=original-deform(q);q=original-deform(q);
float bounds=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
float dissolution=smoothstep(.30,.70,scroll);float fragments=fb(q*vec2(14.,23.)+vec2(time*.09,0.));float keep=1.-smoothstep(1.-dissolution*1.1,1.10-dissolution*1.1,fragments);// Area sample the fine ink when the source is larger than its screen footprint.
vec2 tap=.25*max(vec2(0.),1./(size*vec2(w,h))-vec2(.5/1024.,.5/1536.));
float A=texture2D(ink,q).a;
if(bounds>.5 && tap.y>.0001){
 vec2 diag=vec2(tap.x,-tap.y);
 A=.25*(texture2D(ink,q+tap).a+texture2D(ink,q-tap).a+texture2D(ink,q+diag).a+texture2D(ink,q-diag).a);
}
A*=bounds*keep;float M=texture2D(matte,q).a*bounds*keep;
float td=u.x-.5;float tdx=u.x-mouse.x;float tg=exp(-td*td/.04);float tv=mouse.y-.465;float tn=exp(-tdx*tdx/.0196-tv*tv/.0676)*active;float ty=tg*(.0045+.0025*sin(time*.75))*sin(td*10.+time*.52)+tn*(.011*softSign((mouse.y-.465)*9.)+.007*sin(tdx*19.+time*1.2)+drag*.018*softSign(tdx*22.));
vec2 titleUV=u+vec2((mouse.x-.5)*.012*active,-ty);float T=texture2D(title,titleUV).a*(1.-smoothstep(.23,.68,scroll));
col=mix(col,black,T);
col=mix(col,${window.DimensionNoir?"vec3(.085)+grain*.025":"vec3(.83,.81,.77)+grain*.08"},M);col=mix(col,black,A);
vec2 trail=mix(m,t,clamp(.20+drag*.65,0.,1.));float dist=mix(length((p-m)*vec2(.90,1.)),seg(p,m,trail),clamp(.28+drag*.64,0.,1.));float radius=.116+energy*.080+drag*.060;float close=sqrt(active);float edge=radius*close-dist+close*((warp-.5)*.17+(detail-.5)*.045);
float reveal=smoothstep(-.014,.008,edge)*active;
float scarEdge=0.;for(int i=0;i<12;i++){vec4 s=scars[i];vec2 sp=s.xy*a;float se=s.z-length((p-sp)*vec2(.85,1.))+(warp-.5)*.11+(detail-.5)*.04;float weight=s.w;reveal=max(reveal,smoothstep(-.012,.006,se)*weight);scarEdge=max(scarEdge,exp(-abs(se)*120.)*weight);}
vec2 dotp=fract(bend*106.)-.5;float dots=1.-smoothstep(.12,.25,length(dotp));vec3 alt=vec3(.072,.077,.084)+fog*.085+grain*.11+dots*.025+contour*.03;vec4 typeS=texture2D(typeSystemTex,titleUV);float typeTrack=texture2D(typeTrackTex,titleUV).a;
float typePhase=time*.34-abs(titleUV.x-.5)*2.15+.16;float typeDelta=fract(typePhase+.5)-.5;
float typePulse=1.-smoothstep(0.,typeDelta<0.? .075:.23,abs(typeDelta));
vec3 typeColor=mix(typeS.rgb,vec3(.937,.973,.984),typeTrack*typePulse*.98);
alt=mix(alt,typeColor,T);vec4 S=texture2D(systemTex,q);vec4 phase=texture2D(phaseTex,q);vec2 wave=vec2(cos(time*.34*6.2831853),sin(time*.34*6.2831853));vec2 ph=phase.rg*2.-1.;float delta=atan(ph.y*wave.x-ph.x*wave.y,dot(ph,wave))/6.2831853;float span=delta<0.? .28:.075;float pulse=1.-smoothstep(0.,span,abs(delta));pulse*=phase.a;vec3 systemColor=mix(S.rgb,vec3(.031,.047,.059),pulse*.88);systemColor=mix(systemColor,vec3(.980,.988,.945),pulse*phase.b);alt=mix(alt,systemColor+grain*.055,S.a*bounds*keep);col=mix(col,alt,reveal); // no outline, no ambient fissure
gl_FragColor=vec4(col,1.);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
try{const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['ink','title','matte','systemTex','phaseTex','typeSystemTex','typeTrackTex','poseA','poseB','scars[0]','size','mouse','tail','origin','tension','time','energy','drag','scroll','active'].map(k=>[k,gl.getUniformLocation(pr,k)]));
function tex(unit,source){gl.activeTexture(gl.TEXTURE0+unit);const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);return tx;}
const titleCanvas=document.createElement('canvas'),ctx=titleCanvas.getContext('2d');let titleTex,typeSystemTex,typeTrackTex,ready=false;const img=new Image(),matteImg=new Image();const scarData=new Float32Array(48),scarList=[];let lastScar=0;
function resize(){const d=Math.min(devicePixelRatio||1,1.5,1600/hero.clientWidth,Math.sqrt(1500000/(hero.clientWidth*hero.clientHeight)));canvas.width=Math.round(hero.clientWidth*d);canvas.height=Math.round(hero.clientHeight*d);gl.viewport(0,0,canvas.width,canvas.height);titleCanvas.width=canvas.width;titleCanvas.height=canvas.height;const w=titleCanvas.width,h=titleCanvas.height;window.DimensionType.raster(titleCanvas,'#fff');if(titleTex)gl.deleteTexture(titleTex);titleTex=tex(1,titleCanvas);let titleSystem=window.DimensionType.structure(titleCanvas);if(typeSystemTex)gl.deleteTexture(typeSystemTex);if(typeTrackTex)gl.deleteTexture(typeTrackTex);typeSystemTex=tex(5,titleSystem.art);typeTrackTex=tex(6,titleSystem.tracks);if(ready)render();}
let mx=.72,my=.48,x=mx,y=my,tx=x,ty=y,en=0,eTarget=0,dr=0,dTarget=0,ac=0,aTarget=0,down=false,sc=0,elapsed=0,last=0,raf=0;const mq=matchMedia('(prefers-reduced-motion: reduce)');let paused=mq.matches,visible=true;
function render(){window.DimensionAir?.publish(elapsed,x,y,ac,dr,"webgl");const pose=window.VoidMotion.pose(elapsed,x,y,tx,ty,ac,dr);gl.uniform4fv(U.poseA,pose.slice(0,4));gl.uniform4fv(U.poseB,pose.slice(4,8));gl.uniform1i(U.ink,0);gl.uniform1i(U.title,1);gl.uniform1i(U.matte,2);gl.uniform1i(U.systemTex,3);gl.uniform1i(U.phaseTex,4);gl.uniform1i(U.typeSystemTex,5);gl.uniform1i(U.typeTrackTex,6);scarData.fill(0);scarList.forEach((s,i)=>{const m=VoidMotion.recovery(elapsed-s.t);scarData.set([s.x,s.y,m.radius,m.opacity],i*4)});gl.uniform4fv(U['scars[0]'],scarData);gl.uniform2f(U.size,canvas.width,canvas.height);gl.uniform2f(U.mouse,x,y);gl.uniform2f(U.tail,tx,ty);gl.uniform1f(U.time,elapsed);gl.uniform2f(U.origin,window.DimensionAir.ox,window.DimensionAir.oy);gl.uniform1f(U.tension,window.DimensionAir?.tension||0);gl.uniform1f(U.energy,en);gl.uniform1f(U.drag,dr);gl.uniform1f(U.active,ac);gl.uniform1f(U.scroll,0);gl.drawArrays(gl.TRIANGLES,0,6);}
function loop(ms){raf=0;if(!ready||paused||!visible||document.hidden)return;let dt=last?Math.min((ms-last)/1000,.05):.016;last=ms;elapsed=Math.max(elapsed,window.DimensionAir?.time||0)+dt;while(scarList.length&&elapsed-scarList[0].t>1.32)scarList.shift();if(down&&elapsed-lastScar>.046){lastScar=elapsed;VoidMotion.mark(scarList,elapsed,x,y);}let k=1-Math.exp(-dt*9);x+=(mx-x)*k;y+=(my-y)*k;const lag=1-Math.exp(-dt*3.9);tx+=(x-tx)*lag;ty+=(y-ty)*lag;if(!down&&aTarget)eTarget=.32+(eTarget-.32)*Math.exp(-dt*6);en+=(eTarget-en)*k;dr+=(dTarget-dr)*k*.6;ac+=(aTarget-ac)*(1-Math.exp(-dt*(aTarget?11:5.4)));if(hero.getBoundingClientRect().bottom>0)render();if(!paused)raf=requestAnimationFrame(loop);}
function pointer(e){if(paused)return;const r=hero.getBoundingClientRect();let nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;let speed=Math.hypot(nx-mx,ny-my);if(aTarget===0&&ac<.08){x=tx=nx;y=ty=ny;speed=0;}mx=nx;my=ny;eTarget=down?1:Math.min(.78,.32+speed*6);aTarget=1;}
canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerdown',e=>{if(paused)return;down=true;dTarget=1;pointer(e);if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId)});function release(e){down=false;dTarget=0;eTarget=.32;if(e&&e.pointerType!=='mouse')aTarget=0;}canvas.addEventListener('pointerup',e=>{release(e);const r=canvas.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)aTarget=0;});canvas.addEventListener('lostpointercapture',()=>release());window.addEventListener('blur',()=>{release();aTarget=0});canvas.addEventListener('pointercancel',()=>{release();aTarget=0});canvas.addEventListener('pointerleave',()=>{if(!down){aTarget=0;eTarget=0;}});
function scroll(){sc=paused?0:Math.max(0,Math.min(1,window.scrollY/hero.clientHeight));if(ready&&paused)render();}window.addEventListener('scroll',scroll,{passive:true});
function setPaused(v){paused=v;window.DimensionAir?.pause(v);toggle.textContent=v?'Resume motion':'Pause motion';toggle.setAttribute('aria-pressed',String(v));cancelAnimationFrame(raf);last=0;if(v){scarList.length=0;lastScar=0;ac=en=dr=sc=aTarget=eTarget=dTarget=0;down=false;elapsed=0;if(ready)render();}else if(ready&&visible&&!document.hidden){scroll();raf=requestAnimationFrame(loop);}}toggle.addEventListener('click',()=>setPaused(!paused));mq.addEventListener('change',e=>setPaused(e.matches));
Promise.all([new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=window.VOID_ASSET}),new Promise((res,rej)=>{matteImg.onload=res;matteImg.onerror=rej;matteImg.src=window.VOID_MATTE})]).then(()=>{tex(0,img);tex(2,matteImg);let system=window.buildVoidSystem(matteImg);tex(3,system);tex(4,system.phaseMap);ready=true;hero.classList.add('ready');hero.dataset.renderer='webgl';resize();setPaused(paused);render();}).catch(()=>window.startDimension2D());window.addEventListener('resize',resize);window.addEventListener('dimension-fonts',resize);function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(ready&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(loop)}new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()}).observe(hero);document.addEventListener('visibilitychange',sync);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);hero.classList.remove('ready');toggle.hidden=true;hero.dataset.renderer='static-context-lost';});
}catch(e){console.error('Dimension shader:',e);window.startDimension2D();}
})();
