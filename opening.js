(()=>{
 const root=document.querySelector('.piece.rove'),q=s=>root.querySelector(s),
   artwork=q('.art'),headline=q('h3'),intro=q('.credit>div'),button=q('.credit button'),
   scene=q('.arrival'),summit=q('.summit'),front=q('#front'),lines=q('.lines'),
   story=q('.story'),logo=q('.wordmark'),copy=q('.story p'),
   detail=document.querySelector('#rove-info');
 const smooth=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)};
 // One contour centred on the sun. Scale it without rebuilding the SVG path on scroll.
 front.setAttribute('d','M'+Array.from({length:128},(_,i)=>{
  const a=i*Math.PI/64,r=750*(1+.065*Math.sin(5*a)+.046*Math.cos(8*a+.3)+.018*Math.sin(13*a));
  return (r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)
 }).join('L')+'Z');
 let dx,dy,bx,by,prev,slide,saved,portrait;
 function measure(){
  dx=summit.offsetLeft+summit.offsetWidth*431.5/540-artwork.offsetLeft-artwork.offsetWidth*475/560;
  dy=summit.offsetTop+summit.offsetHeight*101/510-artwork.offsetTop-artwork.offsetHeight*56/296;
  portrait=matchMedia('(max-aspect-ratio:11/10)').matches;
  bx=story.offsetLeft-button.offsetParent.offsetLeft-button.offsetLeft;
  by=portrait?story.offsetTop+story.offsetHeight+12-button.offsetParent.offsetTop-button.offsetTop:0;
  prev=slide=-1;
 }
 function render(p,t){
  if(t!==slide){
   scene.style.setProperty('--dusk',Math.min(1,t*6));
   summit.style.translate=(t*10)+'% 0';
   story.style.translate=(-t*12)+'% '+(portrait?'0':'-50%');
   slide=t;
  }
  if(p===prev)return;
  prev=p;
  const zoom=smooth(p/.64),land=smooth((p-.25)/.58),fade=smooth((p-.32)/.35),aim=smooth(p/.28);
  artwork.style.transform='translate('+dx*aim+'px,'+dy*aim+'px) scale('+(1+1.7*zoom)+')';
  artwork.style.opacity=1-fade;
  const exit=smooth(p/.35);
  headline.style.opacity=intro.style.opacity=1-exit;
  headline.style.transform='translateX('+(-exit*17)+'%)';
  scene.style.visibility=p>.25?'visible':'hidden';
  summit.style.transform='scale('+(1+.55*(1-land))+')';
  lines.style.opacity=smooth((p-.53)/.35);
  front.setAttribute('transform','translate(431.5 101) scale('+land+')');
  [logo,copy].forEach((el,i)=>{
   const k=smooth((p-.45-i*.11)/.34);
   el.style.opacity=k;el.style.transform='translateY('+(1-k)*34+'px)';
  });
  const move=smooth((p-.27)/.39);
  button.style.opacity=1-smooth((p-.08)/.18)+smooth((p-.66)/.30);
  button.style.pointerEvents=p>.24&&p<.7?"none":"";
  button.style.transform='translate('+move*bx+'px,'+move*by+'px)';
 }
 function open(){
  if(detail.open)return;
  saved=scrollY;detail.showModal();detail.scrollTop=0
 }
 [button,artwork,headline,scene].forEach(el=>el.onclick=open);
 detail.querySelector('button').onclick=()=>detail.close();
 detail.addEventListener('close',()=>{
  button.focus({preventScroll:true});scrollTo({top:saved,behavior:'instant'})
 });
 window.roveScene={measure,render}
})();
