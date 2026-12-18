(()=>{
 const root=document.querySelector('.piece.yugma'), q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],
  title=q('.identity'),jewel=q('.jewel'),grove=q('.grove'),light=q('.canopy'),shine=q('#shine'),
  wings=all('.wing'),stars=all('.spark'),stage=q('.theatre'),screen=q('.screen'),fan=q('.suite'),covers=all('.cover'),
  button=q('button'),dialog=document.querySelector('#yugma-info'),video=dialog.querySelector('video'),
  portrait=matchMedia('(max-aspect-ratio:1/1)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const curve=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 let saved=0,last=-1,tilt=0,small,reach,fanScale;
 function measure(){
  small=portrait.matches;
  reach=small?-21:24*root.offsetWidth/stage.offsetWidth-21;
  fanScale=small?Math.min(1.65,root.offsetHeight*.42/(stage.offsetWidth*.347)):Math.min(.91*root.offsetWidth/stage.offsetWidth,root.offsetHeight*.65/(stage.offsetWidth*.347));
  last=-1
 }
 function draw(p){
  if(small)p*=.73;
  if(p===last)return;last=p;
  const phase=(a,b)=>curve((p-a)/(b-a)),split=phase(.09,.49),spread=phase(.31,.65),settle=small?0:phase(.65,.97),full=small?0:phase(.71,1);
  title.style.opacity=small?1:1-phase(.59,.8);
  title.style.scale=1-.09*settle;
  jewel.style.opacity=1-phase(.24,.48);
  jewel.style.translate=(-50+tilt*1.4)+'% -50%';
  light.style.transform='translateX('+(-9+tilt*2+21*p)+'%) skewX(-39deg)';
  grove.style.opacity=1-.93*full;
  shine.setAttribute('gradientTransform','translate('+phase(0,.42)*1510+' 0)');
  wings.forEach((el,i)=>{const side=i?1:-1;el.style.transform='translateX('+side*split*339+'px) rotate('+side*split*16+'deg)'});
  stars.forEach((el,i)=>el.style.transform='translateY('+split*(i?1:-1)*75+'px) scale('+(1+.48*Math.sin(Math.PI*split))+')');
  stage.style.visibility=p>.14?'visible':'hidden';
  const show=phase(.14,.445);
  fan.style.opacity=show*(small?1:1-phase(.94,1));
  fan.style.transform='translate('+(reach*(1-settle))+'%,'+(small?0:1)*(1-settle)+'%) scale('+((.34+.66*show)*fanScale*(1-settle)+settle)+')';
  const sway=tilt*spread*(1-settle);
  covers.forEach((c,i)=>{
   const side=i===0?-1:i===1?1:0,fold=1-spread;
   c.style.transform='translate('+(side*(-208*fold)+sway*(i===2?14:5))+'px,'+((i===2?40:-10)*fold)+'px) rotate('+(-side*fold*5+sway*(i===2 ? .65 : -.25))+'deg)'
  });
  screen.style.transform=fan.style.transform;
  screen.style.opacity=full;
  screen.style.maskImage=full===1?'none':'linear-gradient(108deg,transparent '+(66-110*full)+'%,black '+(102-110*full)+'%)';
 }
 window.yugmaScene=p=>draw(window.DimensionAir.paused?1:p);
 window.yugmaScene.measure=measure;
 function lean(n){if(!fine.matches||small||window.DimensionAir.paused||last<0||last>=.96)return;tilt=n;const p=last;last=-1;draw(p)}
 root.addEventListener('pointermove',e=>lean((e.clientX/innerWidth-.5)*2),{passive:true});
 root.addEventListener('pointerleave',()=>lean(0));
 root.onclick=e=>{if(dialog.open||e.target.closest("a"))return;saved=scrollY;dialog.showModal();dialog.scrollTop=0};
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{video.pause();button.focus({preventScroll:true});scrollTo({top:saved,behavior:'instant'})});
})();
