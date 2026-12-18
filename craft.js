(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const quiet=()=>reduced.matches||window.DimensionAir?.paused;
 const hero=$('.hero'),stage=$('#stage'),end=$('.final-stage'),dot=$('.dotback'),point=$('.fullstop');
 // Keep the system pointer until a working renderer has picked up the gesture.
 function explore(e){
   if(e.pointerType!=='mouse'||quiet()||!hero.classList.contains('ready'))return;
   hero.classList.add('explored');
   if(fine.matches)stage.classList.add('ink-pointer')
 }
 stage.addEventListener('pointermove',explore,{passive:true});
 stage.addEventListener('pointerleave',()=>stage.classList.remove('ink-pointer'));
 const revert=()=>stage.classList.remove('ink-pointer');
 addEventListener('blur',revert);reduced.addEventListener('change',revert);
 new MutationObserver(revert).observe($('#motion'),{attributes:true,attributeFilter:['aria-pressed']});
 const inks=all('.yinks button'),identity=$('.yidentity');
 inks.forEach((b,i)=>b.onclick=()=>{
   inks.forEach(x=>x.setAttribute('aria-pressed',x===b));identity.dataset.ink=i;
 });
 // Measure in the settled SVG's own coordinate system, independent of reveal transforms.
 function marker(){
  const svg=point.ownerSVGElement,box=svg.viewBox.baseVal;
  const line=$('#contact-title'),b=line.getBoundingClientRect(),c=end.getBoundingClientRect();
  const x=b.right-c.left-svg.clientWidth*(1-5224/box.width);
  const y=(getComputedStyle(line).display==='flex'?b.top+b.height/2-svg.clientHeight/2:b.bottom-svg.clientHeight)-c.top+svg.clientHeight*1337/box.height;
  dot.style.left=x+'px';dot.style.top=y+'px'
 }
 new ResizeObserver(marker).observe($('#contact-title'));marker();
 dot.hidden=false;dot.onclick=()=>$('.back').click();
 function reset(){point.style.removeProperty('translate')}
 end.addEventListener('pointermove',e=>{
  if(!fine.matches||quiet()||e.pointerType!=='mouse')return;
  const b=dot.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  const force=Math.max(0,1-Math.hypot(x,y)/92)*.22;
  point.style.translate=x*force+'px '+y*force+'px'
 },{passive:true});
 end.addEventListener('pointerleave',reset);reduced.addEventListener('change',reset);
 let cleanup;
 window.returnInk=()=>{
  if(quiet()||!end.classList.contains('arrived'))return;
  cleanup?.();reset();
  const rect=point.getBoundingClientRect(),cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
  const copy=end.cloneNode(true);copy.inert=true;copy.setAttribute('aria-hidden','true');
  copy.querySelector('h2').classList.add('return-title');copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  copy.classList.add('shrink-paper');copy.classList.remove('copied');document.body.append(copy);
  const origin=cx+'px '+cy+'px';
  const move='translate('+(innerWidth*.5-cx)+'px,'+(innerHeight*.41-cy)+'px)';
  const timing={duration:960,easing:'cubic-bezier(.53,.08,.24,1)',fill:'forwards'};
  // Keep the clipping surface fixed to avoid exposing square panel edges.
  const animator=copy.animate([
   {clipPath:'circle('+Math.hypot(innerWidth,innerHeight)+'px at '+origin+')'},
   {clipPath:'circle('+rect.width*.56+'px at 50% 41%)',offset:.91},
   {clipPath:'circle(0px at 50% 41%)'}
  ],timing);
  const type=copy.querySelector('.salutation');type.style.transformOrigin=origin;
  type.animate([{transform:'translate(0,0) scale(1)'},{transform:move+' scale(.18)',offset:.91},{transform:move+' scale(0)'}],timing);
  for(const item of copy.querySelectorAll('.end-nav,.address,.signoff'))item.animate([{opacity:1},{opacity:0}],{duration:190,fill:'forwards'});
  const controller=new AbortController();
  cleanup=()=>{controller.abort();copy.remove();cleanup=null};
  animator.onfinish=cleanup;
  for(const name of ['wheel','touchstart','pointerdown','resize','keydown','pagehide'])addEventListener(name,cleanup,{passive:true,signal:controller.signal});
  reduced.addEventListener('change',cleanup,{signal:controller.signal})
 };
})();
