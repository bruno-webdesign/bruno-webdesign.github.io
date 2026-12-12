const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const serviceContact = document.querySelector('.service-mobile-contact');
if (serviceContact) {
  const mobile = matchMedia('(max-width: 800px)');
  const form = document.querySelector('footer .form-area');
  const originalContainer = form?.parentElement;

  function placeServiceForm() {
    if (!form) return;
    const container = mobile.matches ? serviceContact : originalContainer;
    if (form.parentElement !== container) container.append(form);
    document.body.classList.toggle('service-mobile-ready', mobile.matches);
  }

  placeServiceForm();
  if (mobile.matches && location.hash === '#solicitacao') {
    requestAnimationFrame(() => form?.scrollIntoView());
  }
  mobile.addEventListener('change', placeServiceForm);
}

const menu=document.querySelector('.menu-toggle');
const panel=document.querySelector('#mobile-nav');
const closePanel=()=>{if(menu?.getAttribute('aria-expanded')==='true')menu.click();menu?.focus()};
panel?.querySelector('.menu-close')?.addEventListener('click',closePanel);
if(menu){
  new MutationObserver(()=>{
    const open=menu.getAttribute('aria-expanded')==='true';
    document.body.style.overflow=open?'hidden':'';
    if(open)panel?.querySelector('.menu-main a')?.focus();
  }).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
}
panel?.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const items=[...panel.querySelectorAll('a,button')].filter(x=>x.getBoundingClientRect().width>0);
  if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
  else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}
});
const services=document.querySelector('.services-toggle');
const dropdown=document.querySelector('#services-dropdown');
const servicesBackdrop=document.querySelector('.services-backdrop');
if(services&&dropdown){
  const isOpen=()=>services.getAttribute('aria-expanded')==='true';
  const setOpen=(open,restoreFocus=false)=>{
    services.setAttribute('aria-expanded',String(open));
    if(restoreFocus||(!open&&dropdown.contains(document.activeElement)))services.focus();
    dropdown.inert=!open;
    dropdown.hidden=!open;
    if(servicesBackdrop){
      servicesBackdrop.inert=!open;
      servicesBackdrop.hidden=!open;
    }
  };
  services.addEventListener('click',()=>setOpen(!isOpen()));
  dropdown.querySelector('.dropdown-close')?.addEventListener('click',()=>setOpen(false,true));
  document.addEventListener('click',e=>{
    if(isOpen()&&!e.target.closest('.services-toggle,.services-dropdown'))setOpen(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&isOpen())setOpen(false,true);
  });
}
const stage=document.querySelector('.home-scroll-stage');
const hero=stage?.querySelector('.hero');
const heroVideo=hero?.querySelector('.hero-photo video');
if(heroVideo&&document.documentElement.dataset.captureMode!=='true'){
  const syncPlayback=()=>{
    if(reduced.matches)heroVideo.pause();
    else heroVideo.play().catch(()=>{});
  };
  heroVideo.muted=true;
  reduced.addEventListener('change',syncPlayback);
  syncPlayback();
}
let pending=false;
const clamp=x=>Math.min(1,Math.max(0,x));
const introStatement=document.querySelector('#nosso-olhar .intro-statement');
const introLetters=[];
let lastIntroFill=-1;
function prepareIntroFill(introText){
  const walker=document.createTreeWalker(introText,NodeFilter.SHOW_TEXT);
  const textNodes=[];
  while(walker.nextNode())textNodes.push(walker.currentNode);
  for(const node of textNodes){
    const fragment=document.createDocumentFragment();
    for(const part of node.textContent.split(/(\s+)/)){
      if(!part)continue;
      if(/^\s+$/.test(part)){fragment.append(part);continue}
      const word=document.createElement('span');
      word.className='intro-fill-word';
      for(const char of part){
        const letter=document.createElement('span');
        letter.className='intro-fill-letter';
        letter.textContent=char;
        word.append(letter);
        introLetters.push(letter);
      }
      fragment.append(word);
    }
    node.replaceWith(fragment);
  }
}
function renderIntroFill(){
  if(!introStatement||reduced.matches||document.documentElement.dataset.captureMode==='true')return;
  if(!introLetters.length)introStatement.querySelectorAll('.intro-opening,.intro-continuation').forEach(prepareIntroFill);
  const progress=clamp((.9-introStatement.getBoundingClientRect().top/innerHeight)/.75);
  if(progress===lastIntroFill)return;
  lastIntroFill=progress;
  const position=(introLetters.length+2)*progress;
  introLetters.forEach((letter,index)=>{
    const fill=clamp((position-index)/3);
    letter.style.setProperty('--letter-fill',fill*100+'%');
  });
}
const introPhoto=document.querySelector('.intro-care-photo');
const carePhoto=document.querySelector('#cuidados .service-story-photo');
const homeIntro=introStatement?.closest('.intro');
const homeCare=carePhoto?.closest('.services-story');
const homeBanner=homeCare?.nextElementSibling;
const siteFooter=document.querySelector('.site-footer');
const footerBanner=siteFooter?.previousElementSibling;
const aboutOpening=document.querySelector('.about-opening');
const aboutProcess=document.querySelector('.about-process');
const aboutSteps=aboutProcess?[...aboutProcess.querySelectorAll('.about-process-steps>li')]:[];
const aboutPhotos=aboutProcess?.querySelectorAll('.about-process-media img');
let currentAboutStep=0;
const serviceOpening=document.querySelector('.service-opening');
const serviceIntro=serviceOpening?.querySelector('.service-intro');
const serviceGallery=serviceOpening?.parentElement.querySelector('.space-gallery');
const afterServiceGallery=serviceGallery?.closest('main')?.nextElementSibling;
let introPhotoFlight;
function renderIntroPhoto(){
  if(!introPhoto||!carePhoto)return;
  const allowed=innerWidth>800&&!reduced.matches&&document.documentElement.dataset.captureMode!=='true';
  const target=allowed?carePhoto.getBoundingClientRect():null;
  const distance=innerHeight*1.45;
  const moving=target&&target.top>0&&target.top<distance;
  document.documentElement.classList.toggle('intro-photo-moving',Boolean(moving));
  if(!moving){
    if(introPhotoFlight)introPhotoFlight.hidden=true;
    return;
  }
  if(!introPhotoFlight){
    introPhotoFlight=document.createElement('div');
    introPhotoFlight.className='intro-care-flight';
    introPhotoFlight.setAttribute('aria-hidden','true');
    introPhotoFlight.append(introPhoto.querySelector('img').cloneNode());
    document.body.append(introPhotoFlight);
  }
  const source=introPhoto.getBoundingClientRect();
  const progress=1-target.top/distance;
  const blend=progress*progress*(3-2*progress);
  const mix=(from,to)=>from+(to-from)*blend;
  const inset=parseFloat(getComputedStyle(introPhoto.parentElement).top)||0;
  const x=mix(source.left,target.left),y=mix(Math.max(source.top,inset),0);
  introPhotoFlight.style.transform=`translate3d(${x}px,${y}px,0)`;
  introPhotoFlight.style.width=mix(source.width,target.width)+'px';
  introPhotoFlight.style.height=mix(source.height,target.height)+'px';
  introPhotoFlight.style.setProperty('--intro-photo-shade',blend);
  introPhotoFlight.hidden=false;
}
function renderHomeTransitions(){
  if(!homeBanner||innerWidth<=800||reduced.matches||document.documentElement.dataset.captureMode==='true')return;
  const height=innerHeight;
  const introPinTop=Math.min(0,height-homeIntro.offsetHeight)+'px';
  if(homeIntro.style.getPropertyValue('--intro-pin-top')!==introPinTop){
    homeIntro.style.setProperty('--intro-pin-top',introPinTop);
  }
  const entry=element=>clamp(1-element.getBoundingClientRect().top/height);
  const introProgress=entry(homeIntro);
  const careProgress=entry(homeCare);
  const bannerProgress=entry(homeBanner);
  hero.style.setProperty('--hero-exit-y',-15*introProgress+'%');
  homeIntro.style.setProperty('--intro-exit-shade',(1-(1-clamp(careProgress*2))**2)*.5);
  homeCare.style.setProperty('--care-exit-y',20*bannerProgress+'vh');
  homeCare.style.setProperty('--care-title-exit-opacity',1-clamp(bannerProgress/.75));
}
function renderFooterTransition(){
  if(!siteFooter||innerWidth<=800||reduced.matches||document.documentElement.dataset.captureMode==='true')return;
  const height=innerHeight;
  const top=siteFooter.getBoundingClientRect().top;
  const curveProgress=clamp((height*.85-top)/(height*.95));
  siteFooter.style.setProperty('--footer-curve-scale',1+1.7*curveProgress);
  if(footerBanner?.matches('.connect-banner')){
    const progress=clamp((height-top)/(height*1.1));
    const eased=progress<.5?2*progress**2:1-2*(1-progress)**2;
    footerBanner.style.setProperty('--connect-exit-y',15*eased+'%');
  }else if(footerBanner?.matches('.patient-gallery')){
    const range=Math.min(height,footerBanner.offsetHeight);
    const progress=clamp((range-top)/(range+height*.15));
    footerBanner.style.setProperty('--patient-gallery-exit-y',15*progress+'%');
  }
}
function renderScroll(){
  pending=false;
  renderIntroFill();
  renderIntroPhoto();
  renderHomeTransitions();
  renderInternalTransitions();
  renderFooterTransition();
  if(!hero)return;
  const photo=hero.querySelector('.hero-photo'),title=hero.querySelector('.hero-title'),white=hero.querySelector('.title-white'),second=hero.querySelector('.hero-second'),meta=hero.querySelector('.hero-location'),bottom=hero.querySelector('.hero-bottom');
  if(reduced.matches||innerWidth<=800){
    for(const el of [photo,title,white,second,meta,bottom])el?.removeAttribute('style');
    hero.style.backgroundColor='';
    return;
  }
  // The previous banner's height keeps the approved hero timing independent of the new tail.
  const heroScrollRange=stage.offsetHeight-homeBanner.offsetHeight+Math.max(innerHeight*.9,600)-innerHeight;
  const p=clamp(-stage.getBoundingClientRect().top/heroScrollRange);
  const left=50*(1-p);
  photo.style.left=left+'%';photo.style.width=(100-left)+'%';
  const titleX=0;
  title.style.transform=`translateX(${titleX}px)`;
  title.style.opacity=String(1-clamp(p*4));
  white.style.clipPath=`inset(0 0 0 ${Math.max(0,left-titleX/hero.clientWidth*100)}%)`;
  const phraseProgress=clamp((p-.12)/.88);
  const phraseEnd=Math.min(0,innerWidth-second.scrollWidth)-80;
  second.style.transform=`translateX(${innerWidth*(1-phraseProgress)+phraseEnd*phraseProgress}px)`;
  second.style.top=Math.min(innerHeight*.44-hero.getBoundingClientRect().top,innerHeight-second.offsetHeight-10)+'px';
  const shade=234-Math.round(p*220);hero.style.backgroundColor=`rgb(${shade},${shade},${shade})`;
  const fade=String(1-clamp(p*3));meta.style.opacity=fade;bottom.style.opacity=fade;
}
function renderInternalTransitions(){
  if(innerWidth<=800||reduced.matches||document.documentElement.dataset.captureMode==='true')return;
  const height=innerHeight;
  if(aboutOpening){
    const progress=clamp(-aboutOpening.getBoundingClientRect().top/(height*.5));
    aboutOpening.style.setProperty('--about-photo-y',3.125*(1-progress)**2+'rem');
  }
  if(aboutProcess){
    aboutProcess.classList.add('is-animated');
    const active=Math.max(0,aboutSteps.findLastIndex(step=>step.getBoundingClientRect().top<=height*.55));
    if(active!==currentAboutStep){
      aboutPhotos[currentAboutStep].classList.remove('is-current');
      aboutPhotos[active].classList.add('is-current');
      currentAboutStep=active;
    }
  }
  if(serviceIntro){
    const progress=clamp((height-serviceIntro.getBoundingClientRect().top)/(height*.5));
    const eased=1-(1-progress)**2;
    serviceOpening.style.setProperty('--service-cover-light',eased);
    serviceOpening.style.setProperty('--service-title-spread',50*eased+'%');
  }
  if(afterServiceGallery){
    const progress=clamp((height-afterServiceGallery.getBoundingClientRect().top)/(height*1.15));
    serviceGallery.style.setProperty('--service-gallery-y',15*progress+'%');
  }
}
function scheduleScroll(){if(!pending){pending=true;requestAnimationFrame(renderScroll)}}
addEventListener('scroll',scheduleScroll,{passive:true});addEventListener('resize',renderScroll);reduced.addEventListener('change',renderScroll);renderScroll();
if(document.querySelector('main#conteudo')&&document.documentElement.dataset.captureMode!=='true'){
  const smoothWheel=matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)');
  let wheelFrame=0,wheelTarget=0,wheelStart=0,wheelTime=0;
  const stopWheel=()=>{cancelAnimationFrame(wheelFrame);wheelFrame=0;};
  const advanceWheel=now=>{
    if(!smoothWheel.matches||document.body.style.overflow==='hidden'){stopWheel();return;}
    const progress=clamp((now-wheelTime)/1200);
    const eased=progress===1?1:Math.min(1,1.001-2**(-10*progress));
    window.scrollTo({top:wheelStart+(wheelTarget-wheelStart)*eased,behavior:'instant'});
    wheelFrame=progress<1?requestAnimationFrame(advanceWheel):0;
  };
  addEventListener('wheel',event=>{
    if(!smoothWheel.matches||event.defaultPrevented||!event.cancelable||event.ctrlKey||event.shiftKey||
      Math.abs(event.deltaY)<=Math.abs(event.deltaX)||document.body.style.overflow==='hidden')return;
    const nestedScroll=event.composedPath().some(el=>el instanceof HTMLElement&&
      el!==document.body&&el!==document.documentElement&&el.scrollHeight>el.clientHeight&&
      /^(auto|scroll)$/.test(getComputedStyle(el).overflowY));
    if(nestedScroll){stopWheel();return;}
    event.preventDefault();
    const unit=event.deltaMode===1?100/6:event.deltaMode===2?innerHeight:1;
    const target=(wheelFrame?wheelTarget:scrollY)+event.deltaY*unit;
    const limit=document.documentElement.scrollHeight-innerHeight;
    wheelStart=scrollY;
    wheelTarget=Math.max(0,Math.min(limit,target));
    wheelTime=performance.now();
    if(!wheelFrame&&wheelStart!==wheelTarget)wheelFrame=requestAnimationFrame(advanceWheel);
  },{passive:false});
  for(const event of ['pointerdown','touchstart','keydown','hashchange','resize'])addEventListener(event,stopWheel);
  smoothWheel.addEventListener('change',stopWheel);
}
hero?.querySelector('.hero-scroll')?.addEventListener('click',e=>{
  if(innerWidth<=800||reduced.matches)return;
  e.preventDefault();document.querySelector('#nosso-olhar')?.scrollIntoView({behavior:'smooth'});
});
if(!reduced.matches&&document.documentElement.dataset.captureMode!=='true'&&'IntersectionObserver' in window){
  document.documentElement.classList.add('reveal-ready');
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
  }),{threshold:.12});
  document.querySelectorAll('.intro-bottom,.service-intro h2,.service-body,.indicators h2,.indicator-grid,.solution-card,.about-manifesto h2,.manifesto-body,.environment h2,.faq h2,.page-heading h1,.page-description,.treatment-index>a,.footer-form-intro h2').forEach(el=>{el.dataset.reveal='';observer.observe(el)});
}
const indicatorCarousel=document.querySelector('.indicator-carousel');
if(indicatorCarousel&&document.documentElement.dataset.captureMode!=='true'&&'IntersectionObserver' in window){
  const rail=indicatorCarousel.querySelector('.indicator-grid');
  const cards=[...rail.children];
  const copies=[...cards,...cards].map(card=>{
    const copy=card.cloneNode(true);
    copy.hidden=true;
    copy.setAttribute('aria-hidden','true');
    return copy;
  });
  rail.append(...copies);
  const slides=[...cards,...copies];
  const desktop=matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)');
  let visible=false,frame=0,previousTime=0,travel=0,step=0,center=0;
  function renderIndicators(){
    const current=2+travel;
    rail.style.translate=`${center-current*step}px 0`;
    slides.forEach((slide,index)=>{
      const distance=current-index;
      const magnitude=Math.abs(distance);
      const origin=distance>0?100+50*Math.max(0,magnitude-1):-50*Math.max(0,magnitude-1);
      slide.style.transformOrigin=`${origin}% bottom`;
      slide.style.scale=String(1-.25*Math.min(magnitude,2));
    });
  }
  function animateIndicators(now){
    if(previousTime)travel=(travel+Math.min(now-previousTime,50)*.03/step)%cards.length;
    previousTime=now;
    renderIndicators();
    frame=requestAnimationFrame(animateIndicators);
  }
  function syncIndicatorPlayback(){
    cancelAnimationFrame(frame);
    previousTime=0;
    if(visible&&desktop.matches&&step>0)frame=requestAnimationFrame(animateIndicators);
  }
  function measureIndicators(){
    if(!desktop.matches)return;
    const width=cards[0].offsetWidth;
    step=width+parseFloat(getComputedStyle(rail).columnGap);
    center=(indicatorCarousel.clientWidth-width)/2;
    renderIndicators();
  }
  function configureIndicators(){
    indicatorCarousel.classList.toggle('is-active',desktop.matches);
    copies.forEach(copy=>{copy.hidden=!desktop.matches;});
    if(desktop.matches)measureIndicators();
    else{
      rail.style.removeProperty('translate');
      slides.forEach(slide=>{slide.style.removeProperty('scale');slide.style.removeProperty('transform-origin');});
    }
    syncIndicatorPlayback();
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    syncIndicatorPlayback();
  }).observe(indicatorCarousel);
  new ResizeObserver(measureIndicators).observe(indicatorCarousel);
  desktop.addEventListener('change',configureIndicators);
  configureIndicators();
}
const patientGallery=document.querySelector('.patient-gallery');
if(patientGallery&&document.documentElement.dataset.captureMode!=='true'&&'IntersectionObserver' in window){
  const track=patientGallery.querySelector('.patient-gallery-track');
  const viewport=patientGallery.querySelector('.patient-gallery-viewport');
  const copy=track.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  track.append(copy);
  function syncPatientGallery(){
    patientGallery.classList.toggle('is-animated',!reduced.matches);
    copy.hidden=reduced.matches;
    if(!reduced.matches)viewport.scrollLeft=0;
  }
  new IntersectionObserver(([entry])=>{
    patientGallery.classList.toggle('is-visible',entry.isIntersecting);
  }).observe(patientGallery);
  reduced.addEventListener('change',syncPatientGallery);
  syncPatientGallery();
}
document.querySelectorAll('[data-space-gallery]').forEach(gallery=>{
  const controls=gallery.nextElementSibling;
  const buttons=[...controls.querySelectorAll('button')];
  const sync=()=>{buttons[0].disabled=gallery.scrollLeft<2;buttons[1].disabled=gallery.scrollLeft>=gallery.scrollWidth-gallery.clientWidth-2};
  buttons.forEach((button,i)=>button.addEventListener('click',()=>gallery.scrollBy({left:gallery.firstElementChild.getBoundingClientRect().width*(i?1:-1),behavior:reduced.matches?'instant':'smooth'})));
  gallery.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(gallery);sync();
});

const careStage=document.querySelector('.care-stage');
const carePanels=[...document.querySelectorAll('.care-viewport>.service-story')];
const careMenuItems=careStage?.querySelectorAll('.story-menu li');
let carePending=false;
function renderCare(){
 carePending=false;if(!careStage)return;
 const animated=innerWidth>800&&!reduced.matches;
 document.documentElement.classList.toggle('care-scroll-ready',animated);
 if(!animated){
   for(const item of carePanels){
     item.classList.remove('is-active');item.removeAttribute('aria-hidden');item.inert=false;
     item.style.removeProperty('--care-photo-inset');
   }
   return;
 }
 const progress=Math.min(carePanels.length-1,Math.max(0,-careStage.getBoundingClientRect().top/innerHeight));
 const index=Math.min(carePanels.length-1,Math.floor(progress));
 const mix=index===carePanels.length-1?0:clamp((progress-index-.55)/.45);
 const active=mix<.5?index:Math.min(index+1,carePanels.length-1);
 careMenuItems.forEach((item,i)=>{
   if(i===active)item.setAttribute('aria-current','true');
   else item.removeAttribute('aria-current');
 });
 carePanels.forEach((item,i)=>{
   item.classList.toggle('is-active',i===active);item.setAttribute('aria-hidden',String(i!==active));item.inert=i!==active;
   const reveal=i===index?1:i===index+1?mix:0;
   item.style.setProperty('--care-photo-inset',`${(1-reveal)*100}%`);
 });
}
function scheduleCare(){if(!carePending){carePending=true;requestAnimationFrame(renderCare)}}
addEventListener('scroll',scheduleCare,{passive:true});addEventListener('resize',renderCare);reduced.addEventListener('change',renderCare);renderCare();
