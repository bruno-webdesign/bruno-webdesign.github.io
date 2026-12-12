const motion=matchMedia('(prefers-reduced-motion: reduce)');
const menuButton=document.querySelector('.menu-toggle,.menu-button');
if(menuButton){const syncMenu=()=>{document.body.style.overflow=menuButton.getAttribute('aria-expanded')==='true'?'hidden':''};new MutationObserver(syncMenu).observe(menuButton,{attributes:true,attributeFilter:['aria-expanded']});document.querySelector('.menu-dialog')?.addEventListener('close',()=>{document.body.style.overflow=''});}
document.querySelector('#mobile-nav')?.addEventListener('click',e=>{if(e.target.closest('a'))document.body.style.overflow=''});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.style.overflow=''});

// Reference: text y20/fade, 500ms power1.out, start "65% bottom".
// Media: y40/fade scrub, start "top 90%", end "60% bottom".
const captureMotion=new URLSearchParams(location.search).has('captura');
const textCandidates=[...document.querySelectorAll('main h1,main h2,main h3,main p,main .line-link,main .button,main details')]
  .filter(el=>!el.closest('header,footer,nav,dialog,form')&&!el.parentElement.closest('details'));
const mediaCandidates=[...document.querySelectorAll('main img')]
  .filter(el=>!el.closest('header,footer,nav,dialog')&&!el.classList.contains('hero-image')&&!/logo-|\.svg(?:\?|$)/.test(el.getAttribute('src')||''));
const textRecords=textCandidates.map(el=>({el,state:'idle',animation:null}));
const mediaRecords=mediaCandidates.map(el=>({el,y:0,locked:false}));
let revealFrame=0,revealEnabled=false;
const textFrames=Array.from({length:51},(_,i)=>{const p=i/50,eased=1-(1-p)**2;return{offset:p,opacity:eased,translate:`0 ${20*(1-eased)}px`}});
function showText(record,instant=false){
  if(record.state==='shown')return;
  record.animation?.cancel();record.animation=null;
  if(instant){record.el.removeAttribute('data-np-text');record.state='shown';return}
  record.state='animating';
  try{
    const animation=record.el.animate(textFrames,{duration:500,easing:'linear',fill:'both'});
    record.animation=animation;
    animation.onfinish=()=>{record.el.removeAttribute('data-np-text');record.state='shown';record.animation=null;animation.cancel()};
  }catch{record.el.removeAttribute('data-np-text');record.state='shown'}
}
function updateReveals(){
  revealFrame=0;if(!revealEnabled)return;
  const height=innerHeight;
  for(const record of textRecords){
    if(record.state!=='pending'||!record.el.getClientRects().length)continue;
    const rect=record.el.getBoundingClientRect();
    if(rect.top-20+rect.height*.65<=height)showText(record,rect.bottom<0);
  }
  for(const record of mediaRecords){
    if(record.locked||!record.el.getClientRects().length)continue;
    const rect=record.el.getBoundingClientRect(),top=rect.top-record.y;
    const range=Math.max(1,rect.height*.6-height*.1);
    const progress=Math.max(0,Math.min(1,(height*.9-top)/range));
    record.y=40*(1-progress);
    record.el.style.opacity=String(progress);record.el.style.translate=`0 ${record.y}px`;
    record.el.setAttribute('data-np-progress',progress.toFixed(3));
  }
}
function queueReveals(){if(revealEnabled&&!revealFrame)revealFrame=requestAnimationFrame(updateReveals)}
function configureReveals(){
  cancelAnimationFrame(revealFrame);revealFrame=0;
  revealEnabled=!motion.matches&&!captureMotion&&typeof Element.prototype.animate==='function';
  for(const record of textRecords){
    record.animation?.cancel();record.animation=null;
    if(revealEnabled){record.state='pending';record.el.setAttribute('data-np-text','pending')}
    else{record.el.removeAttribute('data-np-text');record.state='shown'}
  }
  for(const record of mediaRecords){
    record.el.style.removeProperty('opacity');record.el.style.removeProperty('translate');
    record.el.removeAttribute('data-np-progress');record.y=0;record.locked=false;
    if(revealEnabled)record.el.setAttribute('data-np-media','');else record.el.removeAttribute('data-np-media');
  }
  updateReveals();
}
addEventListener('scroll',queueReveals,{passive:true});
addEventListener('resize',queueReveals,{passive:true});
addEventListener('pageshow',queueReveals);
document.addEventListener('toggle',queueReveals,true);
document.addEventListener('click',event=>{if(event.target.closest('[data-filter]'))queueReveals()});
mediaCandidates.forEach(el=>el.addEventListener('load',queueReveals,{once:true}));
document.addEventListener('focusin',event=>{
  for(const record of textRecords)if(record.el.contains(event.target))showText(record,true);
  for(const record of mediaRecords)if(record.el.parentElement.contains(event.target)){
    record.locked=true;record.y=0;record.el.style.opacity='1';record.el.style.translate='0 0';record.el.setAttribute('data-np-progress','1');
  }
});
motion.addEventListener('change',configureReveals);
configureReveals();
document.fonts?.ready.then(queueReveals);
