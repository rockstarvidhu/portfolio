(()=>{
 const work=document.querySelector('#work'), lens=work.querySelector('.lens'), sheet=document.querySelector('.sheet');
 const words=sheet.querySelector('.headlines');

 const tabs=[...work.querySelectorAll('[data-index]')], pieces=[...work.querySelectorAll('.piece')];
 const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>x*x*(3-2*x);
 let stride,firstWidth,lastWidth,start,h,w,wide,enabled,active=-1,anchor,lastY;
 function layout(){
  enabled=document.querySelector('#top').classList.contains('immersive');
  h=sheet.offsetHeight;w=sheet.offsetWidth;
  wide=enabled&&w>h&&h>=390&&w>=720;
  work.classList.toggle('crossing',wide);
  stride=tabs[1].offsetLeft-tabs[0].offsetLeft;firstWidth=tabs[0].offsetWidth;lastWidth=tabs[1].offsetWidth;
  start=work.getBoundingClientRect().top+scrollY;
  anchor=window.DimensionAir.period;
  window.roveScene.measure();window.yugmaScene.measure();active=-1;lastY=null;draw()
 }
 function draw(){

  const y=scrollY-start, p=enabled?clamp((1+y/h-.135)/.865):1;
  const entering=p>0&&p<1;
  const pos=Math.max(-h,Math.min(y,wide?3.75*h:3.48*h));
  if(pos===lastY)return;
  lastY=pos;
  for(const stop of words.querySelectorAll('.stop'))stop.style.visibility=entering?'hidden':'';
  const retreat=entering?ease(clamp(p*1.6))*w*.46:0;
  words.style.translate=entering?-retreat+'px 0':'';
  if(entering){
   const a=anchor, move=ease(clamp(p*1.6));
   const x=a.x*(1-move)+w*.55*move, top=a.y*(1-move)+h*.52*move;
   const r=Math.max(2,a.r)+Math.min(w,h)*.054*move+Math.hypot(w,h)*.78*ease(clamp((p-.23)/.77))**1.65;
   lens.style.clipPath='circle('+r+'px at '+x+'px '+top+'px)';
   lens.style.background='radial-gradient(circle at '+x+'px '+top+'px, black '+(r-2)+'px, white '+(r-1)+'px)';
   lens.firstElementChild.style.clipPath='circle('+Math.max(0,r-2-8*(1-move))+'px at '+x+'px '+top+'px)';
   sheet.style.opacity=1-ease(clamp((p-.07)/.46))
  }else{
   lens.style.clipPath=enabled&&p===0?'inset(100%)':'';
   lens.style.background=lens.firstElementChild.style.clipPath='';
   if(enabled&&y>=0)sheet.style.opacity=0;else if(enabled&&y>=-h&&y<0)sheet.style.opacity=1
  }
  const t=wide?ease(clamp((y/h-1.32)/1.19)):0;
  window.yugmaScene(enabled?clamp((y/h-(wide?2.61:2.38))/.90):0);
  window.roveScene.render(enabled?clamp((y/h-.12)/.98):0,t);
  if(wide){
   lens.style.setProperty('--project-x',stride*t+'px');
   lens.style.setProperty('--project-width',firstWidth+(lastWidth-firstWidth)*t+'px')
  }
  lens.style.setProperty('--slide',(-100*t)+'%');
  // Fractional scaling during the exit can sample the adjoining Rove panel.
  pieces[0].style.opacity=wide&&t===1?'0':'';
  lens.style.setProperty('--route',ease(clamp((p-.36)/.64))-1);
  pieces.forEach((el,i)=>el.style.setProperty('--drift',(wide?(t-i)*15:0)+'%'));
  const next=wide?Number(t>=.5):-2;
  if(next!==active){
   active=next;
   pieces.forEach((el,i)=>{
    el.inert=wide&&active!==i;
    tabs[i].setAttribute('aria-current',String(active===i))
   })
  }
 }
 work.addEventListener('focusin',e=>{
  if(e.target!==work&&scrollY<start-1&&e.target.matches(':focus-visible'))scrollTo({top:start,behavior:'instant'})
 });
 function select(i){scrollTo({top:start+i*2.56*h,behavior:'smooth'})}
 tabs.forEach((el,i)=>el.onclick=()=>select(i));
 work.addEventListener('keydown',e=>{
  if(wide&&!document.querySelector('dialog[open]')&&['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();const i=Number(e.key==='ArrowRight');tabs[i].focus({preventScroll:true});select(i)
  }
 });
 addEventListener('scroll',draw,{passive:true});
 new MutationObserver(layout).observe(document.querySelector('#top'),{attributes:true,attributeFilter:['class']});
 addEventListener('resize',layout);addEventListener('pageshow',layout);layout()
})();
