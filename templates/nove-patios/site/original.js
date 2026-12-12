import { createPhotoFade } from '../../fidelidade-assets/gallery-motion.js';

for (const card of document.querySelectorAll('button.project-card[aria-haspopup="dialog"]')) {
  const gallery = document.getElementById(card.getAttribute('aria-controls'));
  const photo = gallery.querySelector('.np-project-gallery-photo');
  const thumbnails = [...gallery.querySelectorAll('.np-project-gallery-thumbnails button')];
  const fadePhoto = createPhotoFade();
  let currentPhoto = 0;

  function showPhoto(index, instant = false) {
    currentPhoto = (index + thumbnails.length) % thumbnails.length;
    const thumbnail = thumbnails[currentPhoto];
    const image = thumbnail.querySelector('img');
    const src = image.getAttribute('src');
    fadePhoto(photo, src, () => {
      photo.src = src;
      photo.alt = image.alt;
      thumbnails.forEach(button => {
        if (button === thumbnail) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
    }, instant);
  }

  thumbnails.forEach((button, index) => button.addEventListener('click', () => showPhoto(index)));
  gallery.querySelector('[data-slide="prev"]').addEventListener('click', () => showPhoto(currentPhoto - 1));
  gallery.querySelector('[data-slide="next"]').addEventListener('click', () => showPhoto(currentPhoto + 1));
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  card.addEventListener('click', () => {
    showPhoto(0, true);
    gallery.showModal();
  });
  gallery.addEventListener('close', () => card.focus({ preventScroll: true }));
}

const motion=matchMedia('(prefers-reduced-motion: reduce)');
const menuButton=document.querySelector('.menu-toggle,.menu-button');
if(menuButton){const syncMenu=()=>{document.body.style.overflow=menuButton.getAttribute('aria-expanded')==='true'?'hidden':''};new MutationObserver(syncMenu).observe(menuButton,{attributes:true,attributeFilter:['aria-expanded']});document.querySelector('.menu-dialog')?.addEventListener('close',()=>{document.body.style.overflow=''});}
document.querySelector('#mobile-nav')?.addEventListener('click',e=>{if(e.target.closest('a'))document.body.style.overflow=''});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.style.overflow=''});

// Reference: text y20/fade, 500ms power1.out, start "65% bottom".
// Media: y40/fade scrub, start "top 90%", end "60% bottom".
const captureMotion=new URLSearchParams(location.search).has('captura');
const backgroundVideos = document.querySelectorAll('video[data-background-src]');

if (backgroundVideos.length && !captureMotion) {
  const visibleVideos = new Set();
  const syncVideo = (video) => {
    if (motion.matches || !visibleVideos.has(video)) {
      video.pause();
      return;
    }

    if (!video.hasAttribute('src')) video.src = video.dataset.backgroundSrc;
    if (video.paused) video.play().catch(() => {});
  };

  const videoObserver = new IntersectionObserver((entries) => {
    for (const { target: video, intersectionRatio } of entries) {
      if (intersectionRatio >= 0.1) visibleVideos.add(video);
      else visibleVideos.delete(video);
      syncVideo(video);
    }
  }, { threshold: 0.1 });
  backgroundVideos.forEach((video) => videoObserver.observe(video));
  motion.addEventListener('change', () => backgroundVideos.forEach(syncVideo));
}

const textCandidates=[...document.querySelectorAll('main h1,main h2,main h3,main p,main .line-link,main .button,main details')]
  .filter(el=>!el.closest('header,footer,nav,dialog,form,.project-caption,.np-side-title')&&!el.parentElement.closest('details'));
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

// The project-name wipe uses the same 9s expo.out envelope as the reference.
const nameRecords=[...document.querySelectorAll('[data-np-project-title]')].map(el=>({el,card:el.closest('.project-card,.portfolio-card'),start:null,done:false}));
const sideRecords=[...document.querySelectorAll('[data-np-side]')].map(el=>({el,done:false}));
let nameFrame=0;
function paintNames(now){
 nameFrame=0;let running=false;
 for(const record of nameRecords){
  if(record.start===null||record.done)continue;
  const progress=Math.min(1,(now-record.start)/9000);
  const eased=progress===1?1:1-2**(-10*progress);
  record.el.style.setProperty('--np-wipe',`${100*eased}%`);
  if(progress===1){record.done=true;record.el.classList.remove('np-title-wipe');record.el.style.removeProperty('--np-wipe')}
  else running=true;
 }
 if(running)nameFrame=requestAnimationFrame(paintNames);
}
function triggerNames(){
 if(motion.matches||captureMotion)return;
 for(const record of nameRecords){
  if(record.start!==null||!record.card.getClientRects().length)continue;
  const box=record.card.getBoundingClientRect();
  if(box.top+box.height*.45<=innerHeight*.95){record.start=performance.now();if(!nameFrame)nameFrame=requestAnimationFrame(paintNames)}
 }
 for(const record of sideRecords){
  if(record.done||!record.el.getClientRects().length)continue;
  if(record.el.getBoundingClientRect().top<=innerHeight*.8){
   record.done=true;record.el.removeAttribute('data-np-side-pending');
   record.el.querySelector('.np-side-circle')?.animate([{opacity:0,scale:0},{opacity:1,scale:1}],{duration:500,delay:300,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
   record.el.querySelector('.np-side-text')?.animate([{opacity:0,translate:'0 -20px'},{opacity:1,translate:'0 0'}],{duration:2000,delay:300,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  }
 }
}
function configureNames(){
 cancelAnimationFrame(nameFrame);nameFrame=0;
 for(const record of nameRecords){record.start=null;record.done=motion.matches||captureMotion;record.el.style.removeProperty('--np-wipe');record.el.classList.toggle('np-title-wipe',!record.done)}
 for(const record of sideRecords){record.done=motion.matches||captureMotion;record.el.toggleAttribute('data-np-side-pending',!record.done)}
 triggerNames();
}
addEventListener('scroll',triggerNames,{passive:true});addEventListener('resize',triggerNames,{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('[data-filter]'))requestAnimationFrame(triggerNames)});
document.addEventListener('focusin',e=>{const card=e.target.closest('.project-card,.portfolio-card');if(card){const record=nameRecords.find(r=>r.card===card);if(record){record.done=true;record.el.classList.remove('np-title-wipe')}}});
motion.addEventListener('change',configureNames);configureNames();

// Modal navigation follows the reference's light panel and gradual entrance.
const npMenu=document.querySelector('#menu-dialog');
const npMenuButton=document.querySelector('.menu-button');
const contactDrawer = document.querySelector('.np-contact-drawer');
const contactLinks = 'a[aria-controls="projeto"]';
let contactTrigger;

function openContact(trigger) {
 if (contactDrawer.open) return;
 contactTrigger = trigger;
 contactDrawer.showModal();
}

if (contactDrawer) {
 for (const link of document.querySelectorAll(contactLinks)) {
  link.addEventListener('click', event => {
   if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
   event.preventDefault();
   openContact(link);
  });
 }
 function openContactFromFragment() {
  if (location.hash === '#projeto') openContact();
 }
 window.addEventListener('hashchange', openContactFromFragment);
 openContactFromFragment();
 contactDrawer.addEventListener('close', () => contactTrigger?.focus({ preventScroll: true }));
}

let npMenuClosing=false;
function npShowMenu(){
 if(!npMenu||npMenu.open)return;
 npMenu.showModal();npMenuButton.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';
 if(!motion.matches){
  npMenu.animate([{opacity:0,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0 0 0% 0)'}],{duration:650,easing:'cubic-bezier(.22,1,.36,1)'});
  npMenu.querySelectorAll('.np-menu-primary a,.np-menu-secondary').forEach((el,i)=>el.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:600,delay:120+i*35,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));
 }
 npMenu.querySelector('[data-close]').focus({preventScroll:true});
}
async function npHideMenu(destination,onClose){
 if(!npMenu?.open||npMenuClosing)return;npMenuClosing=true;
 if(!motion.matches){const a=npMenu.animate([{opacity:1},{opacity:0}],{duration:350,easing:'ease-in'});try{await a.finished}catch{}}
 npMenu.close();npMenuClosing=false;npMenuButton.setAttribute('aria-expanded','false');document.body.style.overflow='';
 if(onClose)onClose();else if(destination)location.href=destination;else npMenuButton.focus({preventScroll:true});
}
npMenuButton?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();npShowMenu()},{capture:true});
npMenu?.addEventListener('click',e=>{
 const close=e.target.closest('[data-close]');const link=e.target.closest('a[href]');
 if(close){e.preventDefault();e.stopImmediatePropagation();npHideMenu();}
 else if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
  e.preventDefault();
  e.stopImmediatePropagation();
  if (contactDrawer && link.matches(contactLinks)) npHideMenu(null, () => openContact(npMenuButton));
  else npHideMenu(link.href);
 }
},{capture:true});
npMenu?.addEventListener('cancel',e=>{e.preventDefault();npHideMenu()});
