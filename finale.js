(()=>{
 const root=document.getElementById('contact'),stage=root.querySelector('.final-stage'),hero=document.getElementById('top'),
 q=s=>stage.querySelector(s),work=document.querySelector('#work .lens'),
 north=q('.north'),south=q('.south'),title=q('h2'),
 nav=q('.end-nav'),foot=q('.signoff'),email=q('.address'),copy=q('.address button'),link=q('.address a'),status=q('[role=status]');
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 let active=false,h=0,base=0,last=-1,timer;
 function update(){
  const p=active?Math.max(0,Math.min(1,1+(scrollY-base)/h)):1;
  if(last===p)return;
  last=p;
  const k=ease(p/.625),spread=ease((p-.565)/.345),end=ease((p-.675)/.30);
  stage.style.opacity=p?'1':'0';
  stage.classList.toggle('arrived',p>=.69);
  work.style.scale=k&&k<1?String(1-.093*k):'';
  north.style.transform='translateY('+(-100*(1-k))+'%)';
  south.style.transform='translateY('+(100*(1-k))+'%)';
  title.style.clipPath='inset(-20% '+(50-51*spread)+'%)';
  title.firstElementChild.style.transform='translateX('+((1-spread)*24)+'%)';
  title.lastElementChild.style.transform='translateX('+((spread-1)*24)+'%)';
  for(const [el,sign] of [[email,1],[nav,-1],[foot,1]]){
   el.style.opacity=end;el.style.transform='translateY('+sign*30*(1-end)+'px)'
  }
 }
 function configure(){
  active=hero.classList.contains('immersive')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  h=stage.offsetHeight;base=root.getBoundingClientRect().top+scrollY;last=-1;update();
 }
 root.addEventListener('focusin',()=>{if(last<.94)root.scrollIntoView({behavior:'instant'})});
 copy.hidden=false;
 copy.addEventListener('click',async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText(link.textContent);ok=true}
  catch{
   const selection=getSelection(),range=document.createRange();range.selectNodeContents(link);
   selection.removeAllRanges();selection.addRange(range);
   try{ok=document.execCommand('copy')}catch{}
   if(ok)selection.removeAllRanges()
  }
  stage.classList.toggle('copied',ok);status.textContent=ok?'Email copied':'Email selected. Copy with ⌘C or Ctrl+C.';
  clearTimeout(timer);timer=setTimeout(()=>{status.textContent='';stage.classList.remove('copied')},2400)
 });
 addEventListener('scroll',update,{passive:true});addEventListener('resize',configure);addEventListener('pageshow',configure);
 new MutationObserver(configure).observe(hero,{attributes:true,attributeFilter:['class']});configure()
})();
