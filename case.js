(()=>{
 const dialog=document.getElementById('rove-info');
 const find=s=>dialog.querySelector(s), list=s=>Array.from(dialog.querySelectorAll(s));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const wide=matchMedia('(min-width: 741px) and (min-height: 600px)');
 const motion=()=>!reduce.matches&&!window.DimensionAir?.paused&&document.getElementById('motion')?.getAttribute('aria-pressed')!=='true';
 const zoom=find('.rs-zoom'),preview=zoom.querySelector('img');
 const edit=find('.rs-edit'),change=find('.rs-change'),routes=list('.rs-switch button');
 const screens=list('.rs-step button'),copy=list('.rs-step>div');
 let active=-1,frame=0;
 function reveal(group,i,animate){
   const previous=group.find(b=>b.classList.contains('show'));
   group.forEach((b,j)=>{
     b.getAnimations?.().forEach(a=>a.cancel());
     b.inert=j!==i;
     b.style.visibility=(i===j||b===previous)?'visible':'hidden';
     b.style.zIndex=i===j?'2':'1';
     b.classList.toggle('show',i===j)
   });
   const next=group[i];
   if(previous&&previous!==next){
     if(previous.contains(document.activeElement))next.focus({preventScroll:true});
     if(animate&&motion()&&next.animate){
       const forward=group.indexOf(previous)<i;
       const wipe=next.animate([{clipPath:forward?'inset(100% 0 0)':'inset(0 0 100%)'},{clipPath:'inset(0)'}],{duration:460,easing:'cubic-bezier(.2,.72,.2,1)'});
       wipe.onfinish=()=>{if(!previous.classList.contains('show'))previous.style.visibility='hidden'}
     }else previous.style.visibility='hidden'
   }
 }
 function setRoute(short,animate){
   edit.classList.toggle('short',short);
   find('.rs-edit strong').textContent=short?'2 hr 46 min free':'1 hr 55 min free';
   find('.rs-edit p').textContent=short?'Skipping the last café saves 45 minutes there and six on foot. That’s 51 minutes back.':'Three stops and 20 minutes of walking. Skip Juniper to see what changes.';
   change.firstChild.nodeValue=short?'Add Juniper back ':'Skip Juniper ';
   change.lastElementChild.textContent=short?'+':'−';
   reveal(routes,short?1:0,animate)
 }
 change.onclick=()=>setRoute(!edit.classList.contains('short'),true);
 function render(){
   frame=0;
   if(!dialog.open||!dialog.classList.contains('scroll-story'))return;
   const mid=dialog.clientHeight*.53;
   const i=copy.reduce((n,el,j)=>el.getBoundingClientRect().top<mid?j:n,0);
   if(active!==i){reveal(screens,i,active!==-1);active=i}
   const progress=Math.min(1,dialog.scrollTop/dialog.clientHeight);
   find('.rs-cover .rs-pair').style.transform='translateY('+(progress*7)+'svh)';
   find('.rs-cover h2').style.transform='scale('+(1-progress*.11)+')';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 function layout(){
   const linked=wide.matches&&motion()&&CSS.supports('position','sticky');
   dialog.classList.toggle('scroll-story',linked);
   if(!linked){
     screens.forEach(el=>{
       el.getAnimations?.().forEach(a=>a.cancel());
       el.inert=false;el.style.cssText='';el.classList.remove('show')
     });
     find('.rs-cover .rs-pair').style.transform='';find('.rs-cover h2').style.transform='';
     active=-1
   }
   render()
 }
 list('.rs-shot').forEach(b=>b.onclick=()=>{
   const img=b.querySelector('img');
   preview.src=img.src;preview.alt=img.alt;zoom.showModal();zoom.scrollTop=0
 });
 zoom.querySelector('button').onclick=()=>zoom.close();
 zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
 find('.rs-end button').onclick=()=>dialog.close();
 new MutationObserver(()=>{
   if(dialog.open){
     setRoute(false,false);layout();
     dialog.addEventListener('scroll',schedule,{passive:true});
     window.addEventListener('resize',layout);reduce.addEventListener('change',layout);
     if(motion()&&dialog.animate){
       const opts={duration:640,easing:'cubic-bezier(.22,.74,.18,1)'};
       dialog.animate([{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],opts);
       list('.rs-cover .rs-shot').forEach((el,i)=>el.animate([{transform:'translateY('+(i?26:-26)+'%)'},{transform:'none'}],opts))
     }
   }else{
     dialog.removeEventListener('scroll',schedule);window.removeEventListener('resize',layout);
     reduce.removeEventListener('change',layout);cancelAnimationFrame(frame);frame=0;active=-1
   }
 }).observe(dialog,{attributes:true,attributeFilter:['open']})
})();
