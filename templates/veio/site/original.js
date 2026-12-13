import { showContactFeedback } from '../../fidelidade-assets/demo-contact.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const singleGallery = $('#veio-single-gallery');

function showTemplateSurface(dialog, trigger) {
 if (dialog.hasAttribute('data-single-managed')) {
  trigger.dispatchEvent(new CustomEvent('single-surface-open', { bubbles: true, detail: dialog.id }));
 } else if (!dialog.open) {
  dialog.showModal();
 }
}
// Keep a keyboard-focused photo CTA in view after the browser's native scroll.
document.addEventListener('focusin',event=>{
 const cta=event.target.closest?.('.original-photo-cta');
 if(!cta)return;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(document.activeElement!==cta)return;
  const box=cta.getBoundingClientRect(),edge=24;
  const delta=box.top<edge?box.top-edge:box.bottom>innerHeight-edge?box.bottom-innerHeight+edge:0;
  if(delta)window.scrollBy({top:delta,behavior:'instant'});
 }));
});
const menu=$('.menu-toggle'),mobile=$('#mobile-nav');
function closeMenu(focus=false){mobile.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');document.body.style.overflow='';if(focus)menu.focus()}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';mobile.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');document.body.style.overflow=open?'hidden':'';if(open)mobile.querySelector('a').focus()});
mobile.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
mobile.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const links=[...mobile.querySelectorAll('a')];if(e.shiftKey&&document.activeElement===links[0]){e.preventDefault();menu.focus()}else if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();menu.focus()}});
const services=$('.nav-services>button'),servicesMenu=$('#services-menu');
const servicesGroup=services.parentElement;
let servicesOpenedByHover=false;
function setServicesOpen(open,byHover=false){
 servicesMenu.hidden=!open;
 services.setAttribute('aria-expanded',String(open));
 servicesOpenedByHover=byHover;
}
services.addEventListener('click',()=>setServicesOpen(servicesMenu.hidden||servicesOpenedByHover));
servicesGroup.addEventListener('pointerenter',event=>{
 if(event.pointerType==='mouse'&&servicesMenu.hidden)setServicesOpen(true,true);
});
servicesGroup.addEventListener('pointerleave',event=>{
 if(event.pointerType==='mouse'&&!servicesMenu.contains(document.activeElement))setServicesOpen(false);
});
servicesGroup.addEventListener('focusout',event=>{
 if(!servicesGroup.contains(event.relatedTarget)&&!servicesGroup.matches(':hover'))setServicesOpen(false);
});
document.addEventListener('click',event=>{
 if(!servicesGroup.contains(event.target))setServicesOpen(false);
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 if(!mobile.hidden)closeMenu(true);
 if(servicesMenu.contains(document.activeElement))services.focus();
 setServicesOpen(false);
});
addEventListener('resize',()=>{if(innerWidth>767)closeMenu()});
$$('header a[href], footer a[href]').forEach(link => {
 const url = new URL(link.href);
 if (url.pathname === location.pathname && (!singleGallery || url.hash === '#inicio')) {
  link.setAttribute('aria-current', 'page');
 }
});

// Source settings: fade300ms, slide5000ms, slow20s zoom. Reduced motion pauses it.
const slides=$$('.original-hero-images img');
if(slides.length>1){
 const hero=$('.original-hero');
 let slide=0;
 setInterval(()=>{
  if(reduced.matches||document.hidden||scrollY>=hero.offsetHeight)return;
  slides[slide].classList.remove('active');
  slide=(slide+1)%slides.length;
  slides[slide].classList.add('active');
 },5000);
}
const track=$('.gallery-track');
if(track){
 const originals=[...track.querySelectorAll(':scope>button')],n=originals.length;
 function clone(b){const c=b.cloneNode(true);c.tabIndex=-1;c.setAttribute('aria-hidden','true');c.dataset.galleryClone='true';return c}
 originals.slice().reverse().forEach(b=>track.prepend(clone(b)));originals.forEach(b=>track.append(clone(b)));
 const step=()=>originals[0].getBoundingClientRect().width+24;
 let drag=null,settling=null,ignorePointerClick=false;
 function stopSettling(){
  settling?.cancel();
  settling=null;
  track.classList.remove('is-sliding');
 }
 function reset(){
  drag=null;
  stopSettling();
  track.scrollTo({left:n*step(),behavior:'instant'});
 }
 function wrapGallery(){
  const cycle=n*step(),left=track.scrollLeft;
  if(left>=2*cycle-1)track.scrollTo({left:left-cycle,behavior:'instant'});
  else if(left<cycle-1)track.scrollTo({left:left+cycle,behavior:'instant'});
 }
 function settleGallery(target){
  const start=track.scrollLeft;
  if(reduced.matches||Math.abs(target-start)<1){
   track.scrollLeft=target;
   stopSettling();
   wrapGallery();
   return;
  }
  // Use the browser's ease curve for the reference's 500 ms slide transition.
  const animation=track.animate([],{duration:500,easing:'ease',fill:'both'});
  settling=animation;
  function update(){
   if(settling!==animation)return;
   const progress=animation.effect.getComputedTiming().progress;
   track.scrollLeft=start+(target-start)*progress;
   if(progress<1)requestAnimationFrame(update);
   else{
    stopSettling();
    wrapGallery();
   }
  }
  requestAnimationFrame(update);
 }
 track.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  ignorePointerClick=false;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp,start:null};
 });
 addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  const dx=drag.x-event.clientX,dy=drag.y-event.clientY;
  if(drag.start===null){
   if(Math.hypot(dx,dy)<5)return;
   if(Math.abs(dy)>Math.abs(dx)){
    drag=null;
    return;
   }
   stopSettling();
   track.classList.add('is-sliding');
   track.scrollTo({left:track.scrollLeft,behavior:'instant'});
   drag.start=track.scrollLeft;
   track.setPointerCapture(event.pointerId);
   ignorePointerClick=true;
  }
  drag.position=drag.start+dx;
  const cycle=n*step();
  track.scrollLeft=cycle+((drag.position%cycle+cycle)%cycle);
 });
 function endDrag(event){
  if(!drag||drag.id!==event.pointerId)return;
  const gesture=drag;
  drag=null;
  if(gesture.start===null)return;
  const distance=step(),position=gesture.position/distance;
  let index=Math.round(position);
  if(event.type==='pointerup'&&event.timeStamp-gesture.time<=300){
   const moved=gesture.position-gesture.start;
   if(moved!==0)index=Math.floor(position)+(moved>0?1:0);
  }
  // The visible copy may have wrapped while dragging. Settle in that copy.
  settleGallery(track.scrollLeft+index*distance-gesture.position);
 }
 addEventListener('pointerup',endDrag);
 addEventListener('pointercancel',endDrag);
 track.addEventListener('lostpointercapture',event=>{if(event.target===track)endDrag(event)});
 track.addEventListener('dragstart',event=>event.preventDefault());
 track.addEventListener('click',event=>{
  if(!ignorePointerClick||event.detail===0)return;
  event.preventDefault();
  event.stopPropagation();
 },true);
 function scrollGallery(direction){
  if(drag||settling)return;
  track.scrollBy({left:direction*step(),behavior:reduced.matches?'instant':'smooth'});
 }
 track.addEventListener('scrollend',()=>{if(!drag&&!settling)wrapGallery()});
 track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();scrollGallery(e.key==='ArrowLeft'?-1:1)}});
 new ResizeObserver(reset).observe(track);requestAnimationFrame(reset);
 setInterval(()=>{const r=track.getBoundingClientRect();if(!reduced.matches&&!document.hidden&&!track.matches(':hover')&&!track.matches(':focus-within')&&r.top<innerHeight&&r.bottom>0)scrollGallery(1)},5000)
}
// Same400ms single-open accordion as the observed source; native summary semantics.
$$('.e-n-accordion').forEach(group=>{
 const details=[...group.querySelectorAll(':scope>details')],running=new WeakMap();
 function toggle(d,open){
  running.get(d)?.cancel();const body=[...d.children].find(e=>e.tagName!=='SUMMARY'),summary=d.querySelector('summary');
  summary.setAttribute('aria-expanded',String(open));if(!body||reduced.matches){d.open=open;return}
  const wasOpen=d.open,start=wasOpen?body.getBoundingClientRect().height:0;d.open=true;const end=open?body.scrollHeight:0;
  const animation=body.animate([{height:start+'px',opacity:wasOpen?1:0},{height:end+'px',opacity:open?1:0}],{duration:400,easing:'ease-in-out'});running.set(d,animation);
  animation.onfinish=()=>{d.open=open;running.delete(d)}
 }
 details.forEach((d,i)=>{const summary=d.querySelector('summary');summary.setAttribute('aria-expanded',String(d.open));summary.addEventListener('click',e=>{e.preventDefault();const open=!d.open;if(open)details.filter(other=>other!==d&&other.open).forEach(other=>toggle(other,false));toggle(d,open)});summary.addEventListener('keydown',e=>{let next;if(e.key==='ArrowDown')next=(i+1)%details.length;if(e.key==='ArrowUp')next=(i-1+details.length)%details.length;if(e.key==='Home')next=0;if(e.key==='End')next=details.length-1;if(next!==undefined){e.preventDefault();details[next].querySelector('summary').focus()}if(e.key==='Escape'&&d.open){e.preventDefault();toggle(d,false)}})})
});

const oldAsset='../../setores-v1/assets/';
const photos={
 'cozinha-ilha':{src:'assets/cozinha-ilha.webp',title:'Cozinha com ilha',alt:'Cozinha branca com ilha central e piso de madeira',credit:'C.L. Russell / Pexels',source:'https://www.pexels.com/photo/interior-design-of-kitchen-in-house-20773076/'},
 'cozinha-clara':{src:'assets/cozinha-clara.webp',title:'Cozinha clara',alt:'Cozinha clara com bancada e armários',credit:'Smart Renovations / Pexels',source:'https://www.pexels.com/photo/modern-white-kitchen-with-large-island-and-sink-31913354/'},
 'armario':{src:'assets/armario.webp',title:'Armário e closet',alt:'Closet de madeira com prateleiras, cabideiros e gavetas',credit:'Max Vakhtbovych / Pexels',source:'https://www.pexels.com/photo/empty-wooden-closet-8146143/'},
 'banheiro':{src:'assets/banheiro.webp',title:'Banheiro',alt:'Banheiro iluminado com bancada e cuba',credit:'Max Vakhtbovych / Pexels',source:'https://www.pexels.com/photo/elegant-looking-bathroom-7746620/'},
 'veio-detalhe':{src:oldAsset+'veio-detalhe.webp',title:'Cozinha de madeira',alt:'Marcenaria de madeira em cozinha integrada',credit:'Dilruba Sarıçimen / Pexels',source:'https://www.pexels.com/photo/brown-wooden-kitchen-counters-and-cabinets-7451232/'},
 'veio-cozinha':{src:oldAsset+'veio-cozinha.webp',title:'Armários e armazenamento',alt:'Armários de madeira ao redor da bancada da cozinha',credit:'Lisa Anna / Pexels',source:'https://www.pexels.com/photo/wooden-counters-and-cupboards-in-kitchen-19878509/'},
 'veio-madeira':{src:oldAsset+'veio-madeira.webp',title:'Detalhes da marcenaria',alt:'Armários de madeira com bancada escura',credit:'Alexander F Ungerer / Pexels',source:'https://www.pexels.com/photo/modern-kitchen-interior-with-wood-cabinets-30673264/'},
 'veio-oficina':{src:oldAsset+'veio-oficina.webp',title:'Trabalho na oficina',alt:'Trabalho manual em madeira na bancada',credit:'cottonbro studio / Pexels',source:'https://www.pexels.com/photo/carpenter-working-at-workshop-7480453/'},
 'banheiro-detalhe':{src:'assets/original/banheiro-detalhe.png',title:'Estudo de gabinete para banheiro',alt:'Visualização conceitual de gabinete de madeira junto à janela',credit:'Visualização gerada com Imagen a partir da fotografia de Max Vakhtbovych / Pexels'},
 'armario-detalhe':{src:'assets/original/armario-detalhe.png',title:'Estudo de gavetas no closet',alt:'Visualização conceitual de gavetas no closet de madeira',credit:'Visualização gerada com Imagen a partir da fotografia de Max Vakhtbovych / Pexels'},
 'contato-paineis':{src:'assets/original/contato-paineis.webp',title:'Painéis de marcenaria na seção de contato',alt:'Painéis foscos, janela alta e cadeira de madeira',credit:'Imagem gerada com ImageGen para este estudo'},
 'fundadores-veio':{src:'assets/original/fundadores-veio.webp',title:'Marina Avelar e Caio Nogueira',alt:'Retrato dos fundadores fictícios da Veio',credit:'Imagem gerada com ImageGen para este estudo'},
 'serra-contornos':{src:'assets/original/serra-contornos.webp',title:'Contornos de serra na página Sobre',alt:'Desenho de linhas de morros',credit:'Imagem gerada com ImageGen para este estudo'},
 'abordagem-bancada':{src:'assets/original/abordagem-bancada.webp',title:'Bancada de pedra na seção Nossa abordagem',alt:'Bancada de pedra escura com torneira e armários de madeira',credit:'Imagem gerada com ImageGen para este estudo'},
 'caio-nogueira':{src:'assets/original/caio-nogueira.webp',title:'Retrato individual de Caio Nogueira',alt:'Marceneiro fictício da Veio',credit:'Imagem gerada com ImageGen para este estudo'},
 'marina-avelar':{src:'assets/original/marina-avelar.webp',title:'Retrato individual de Marina Avelar',alt:'Designer fictícia da Veio',credit:'Imagem gerada com ImageGen para este estudo'},
 'marcenaria-clara':{src:'assets/original/marcenaria-clara.webp',title:'Marcenaria clara em Peças, encaixes e acabamentos',alt:'Cozinha com armários em madeira clara',credit:'Edição com ImageGen a partir da fotografia de Lisa Anna / Pexels',source:'https://www.pexels.com/photo/wooden-counters-and-cupboards-in-kitchen-19878509/'},
 'estrada-serra':{src:'assets/original/estrada-serra.webp',title:'Estrada inspirada na Serra do Mar',alt:'Paisagem ilustrativa com estrada e morros',credit:'Imagem gerada com ImageGen para este estudo'},
 'costa-parana':{src:'assets/original/costa-parana.webp',title:'Paisagem inspirada no litoral do Paraná',alt:'Praia ao entardecer',credit:'Imagem gerada com ImageGen para este estudo'}
};
function modal(id,title,body,extra=''){
 const managed = document.getElementById(id);
 if (managed?.hasAttribute('data-single-managed')) {
  managed.querySelector('.single-dialog-body').insertAdjacentHTML('afterbegin', body);
  return managed;
 }
 const el=document.createElement('dialog');el.id=id;el.className=extra;el.setAttribute('aria-labelledby',id+'-title');el.innerHTML=`<div class="dialog-head"><h2 id="${id}-title">${title}</h2><button class="dialog-close" aria-label="Fechar janela">×</button></div>${body}`;document.body.append(el);el.querySelector('.dialog-close').addEventListener('click',()=>el.close());
 let down=false;const outside=e=>{const r=el.getBoundingClientRect();return e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};el.addEventListener('pointerdown',e=>{down=outside(e)});el.addEventListener('click',e=>{if(down&&outside(e))el.close();down=false});return el
}
const photoGrid = $('.original-gallery-grid');
if (photoGrid && !reduced.matches && 'IntersectionObserver' in window) {
 const photoObserver = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
   if (!isIntersecting) continue;
   photoObserver.unobserve(target);
   const reveal = () => target.classList.add('is-photo-visible');
   target.querySelector('img').decode().then(reveal, reveal);
  }
 });
 photoGrid.classList.add('has-photo-reveal');
 photoGrid.querySelectorAll('button[data-gallery]').forEach(button => {
  photoObserver.observe(button);
  button.addEventListener('focus', () => button.classList.add('is-photo-visible'), { once: true });
 });
}

const galleryTriggers = $$('[data-gallery]');
const homeGalleryKeys = galleryTriggers.map(button => button.dataset.gallery);
const galleryKeys = [...new Set(singleGallery ? [...JSON.parse(singleGallery.textContent), ...homeGalleryKeys] : homeGalleryKeys)];
const galleryCount = galleryKeys.length;
const gallerySpacing = 100;
let currentPhoto = 0;
let photoPosition = 0;
let photoDrag = null;
const galleryChevron = '<svg viewBox="0 0 25 25" aria-hidden="true"><path d="M8.8 4.7 16.4 12.3 8.8 20.3" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const gallery=modal('image-detail','Galeria de ambientes',`
 <figure>
  <div class="image-strip"></div>
  <figcaption><p id="image-caption"></p><p id="image-credit"></p></figcaption>
 </figure>
 <div class="image-nav">
  <button id="image-prev" aria-label="Imagem anterior">${galleryChevron}</button>
  <button id="image-next" aria-label="Próxima imagem">${galleryChevron}</button>
 </div>
${singleGallery ? '<div class="veio-photo-thumbs" role="group" aria-label="Miniaturas"></div>' : ''}
`,'image-dialog');
const imageStrip = gallery.querySelector('.image-strip');
imageStrip.style.setProperty('--image-spacing', gallerySpacing + 'px');
// The extra slides let the end of the gallery slide into the beginning, and vice versa.
const slideKeys = galleryCount > 1 ? [galleryKeys.at(-1), ...galleryKeys, galleryKeys[0]] : galleryKeys;
const photoSlides = slideKeys.map(key => {
 const slide = document.createElement('div');
 const image = document.createElement('img');
 slide.className = 'image-slide';
 slide.setAttribute('aria-hidden', 'true');
 image.alt = photos[key].alt;
 image.draggable = false;
 slide.append(image);
 return slide;
});
imageStrip.append(...photoSlides);
gallery.querySelector('.image-nav').hidden = galleryCount < 2;
const thumbnailRail = gallery.querySelector('.veio-photo-thumbs');
const thumbnails = thumbnailRail ? galleryKeys.map((key, index) => {
 const button = document.createElement('button');
 const image = document.createElement('img');
 button.type = 'button';
 button.setAttribute('aria-label', 'Mostrar foto ' + (index + 1) + ' · ' + photos[key].title);
 image.src = photos[key].src;
 image.alt = '';
 image.loading = 'lazy';
 image.decoding = 'async';
 button.append(image);
 button.addEventListener('click', () => {
  if (currentPhoto === index) return;
  showPhoto(index);
  if (!reduced.matches) imageStrip.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
 });
 return button;
}) : [];
thumbnailRail?.append(...thumbnails);

function positionPhoto(animate = false, offset = 0) {
 imageStrip.classList.toggle('is-sliding', animate && !reduced.matches);
 imageStrip.style.transform = `translate3d(calc(${-photoPosition * 100}% + ${offset - photoPosition * gallerySpacing}px),0,0)`;
}
function loadPhotoSlide(index) {
 const image = photoSlides[index].firstElementChild;
 if (!image.hasAttribute('src')) image.src = photos[slideKeys[index]].src;
}
function selectPhotoSlide() {
 const previous = imageStrip.querySelector('#image-large');
 previous?.parentElement.setAttribute('aria-hidden', 'true');
 previous?.removeAttribute('id');
 const slide = photoSlides[photoPosition];
 slide.removeAttribute('aria-hidden');
 slide.firstElementChild.id = 'image-large';
 for (let i = Math.max(0, photoPosition - 1); i <= Math.min(photoSlides.length - 1, photoPosition + 1); i++) {
  loadPhotoSlide(i);
 }
 if (galleryCount > 1 && (photoPosition <= 1 || photoPosition >= galleryCount)) {
  [0, 1, galleryCount, galleryCount + 1].forEach(loadPhotoSlide);
 }
}
function updatePhotoCaption() {
 const photo = photos[galleryKeys[currentPhoto]];
 const title = $('#image-detail-title');
 if (title) title.textContent = photo.title;
 $('#image-caption').textContent = (currentPhoto + 1) + ' / ' + galleryCount + ' · ' + photo.title;
 $('#image-credit').textContent = photo.credit;
 thumbnails.forEach((button, index) => {
  if (index === currentPhoto) button.setAttribute('aria-current', 'true');
  else button.removeAttribute('aria-current');
 });
}
function wrapPhotoPosition() {
 const normalPosition = currentPhoto + 1;
 if (photoPosition === normalPosition) return;
 photoPosition = normalPosition;
 selectPhotoSlide();
 positionPhoto();
 // Apply the repositioning before starting another transition.
 imageStrip.getBoundingClientRect();
}
function changePhoto(direction) {
 if (galleryCount < 2 || photoDrag) return;
 wrapPhotoPosition();
 currentPhoto = (currentPhoto + direction + galleryCount) % galleryCount;
 photoPosition += direction;
 selectPhotoSlide();
 updatePhotoCaption();
 positionPhoto(true);
 if (reduced.matches) wrapPhotoPosition();
}
function showPhoto(index) {
 currentPhoto = index;
 photoPosition = currentPhoto + Number(galleryCount > 1);
 selectPhotoSlide();
 updatePhotoCaption();
 positionPhoto();
}

if (singleGallery) gallery.addEventListener('beforetoggle', event => {
 if (event.newState === 'open' && !imageStrip.querySelector('#image-large')) showPhoto(0);
});
galleryTriggers.forEach(button => button.addEventListener('click', () => {
 showPhoto(galleryKeys.indexOf(button.dataset.gallery));
 showTemplateSurface(gallery, button);
}));
$('#image-prev').addEventListener('click', () => changePhoto(-1));
$('#image-next').addEventListener('click', () => changePhoto(1));
gallery.addEventListener('keydown', event => {
 if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
 event.preventDefault();
 changePhoto(event.key === 'ArrowLeft' ? -1 : 1);
});
imageStrip.addEventListener('transitionend', event => {
 if (gallery.open && !photoDrag && event.propertyName === 'transform') wrapPhotoPosition();
});

const photoStage = imageStrip.parentElement;
photoStage.addEventListener('pointerdown', event => {
 if (galleryCount < 2 || reduced.matches || !event.isPrimary || event.button !== 0) return;
 photoDrag = { id:event.pointerId, x:event.clientX, y:event.clientY, time:event.timeStamp, offset:0, distance:0, started:false };
});
gallery.addEventListener('pointermove', event => {
 if (photoDrag?.id !== event.pointerId) return;
 const dx = event.clientX - photoDrag.x;
 const dy = event.clientY - photoDrag.y;
 const step = imageStrip.getBoundingClientRect().width + gallerySpacing;
 if (!photoDrag.started) {
  if (Math.hypot(dx, dy) < 5) return;
  if (Math.abs(dx) < Math.abs(dy)) {
   photoDrag = null;
   return;
  }
  wrapPhotoPosition();
  const x = new DOMMatrixReadOnly(getComputedStyle(imageStrip).transform).m41;
  photoDrag.offset = x + photoPosition * step;
  photoDrag.started = true;
  photoStage.setPointerCapture(event.pointerId);
 }
 photoDrag.distance = dx;
 positionPhoto(false, Math.max(-step, Math.min(step, dx + photoDrag.offset)));
});
function finishPhotoDrag(event) {
 if (photoDrag?.id !== event.pointerId) return;
 const { started, distance, time } = photoDrag;
 photoDrag = null;
 if (!started) return;
 const step = imageStrip.getBoundingClientRect().width + gallerySpacing;
 const threshold = event.timeStamp - time <= 300 ? 5 : step / 2;
 if (event.type === 'pointerup' && Math.abs(distance) >= threshold) changePhoto(distance < 0 ? 1 : -1);
 else positionPhoto(true);
}
gallery.addEventListener('pointerup', finishPhotoDrag);
gallery.addEventListener('pointercancel', finishPhotoDrag);
photoStage.addEventListener('lostpointercapture', finishPhotoDrag);
gallery.addEventListener('close', () => { photoDrag = null; });
const credits=modal('credits','Imagens e créditos',`<div class="dialog-content"><p>Fotografias ilustrativas do Pexels e duas visualizações de marcenaria geradas para este projeto autoral. Não representam obras, clientes ou equipe real da Veio.</p><ul class="credits-list">${Object.values(photos).map(p=>`<li>${p.source?`<a href="${p.source}" target="_blank" rel="noopener">${escape(p.title)} — ${escape(p.credit)} ↗</a>`:escape(p.title+' — '+p.credit)}</li>`).join('')}</ul><p class="license"><a href="https://www.pexels.com/license/" target="_blank" rel="noopener">Licença das fotografias do Pexels ↗</a></p></div>`);$$('[data-credits]').forEach(b=>b.addEventListener('click',()=>credits.showModal()));
const consultation = modal('consult', 'Conte sobre o seu espaço', `
<div class="dialog-content">
  <p>O ambiente, as medidas que você tiver e o que precisa resolver já ajudam a começar.</p>
  <form class="consult-form" method="dialog">
    <label class="wide-field">
      Como podemos chamar você?
      <input name="nome" required maxlength="90" autocomplete="given-name" placeholder="Seu nome">
    </label>
    <label>
      Ambiente
      <select name="ambiente">
        <option>Cozinha</option><option>Despensa</option><option>Banheiro</option>
        <option>Armário</option><option>Estante ou painel</option><option>Outro ambiente</option>
      </select>
    </label>
    <label>
      Medidas aproximadas
      <input name="medidas" maxlength="150" placeholder="Ex.: parede com 3 m de largura">
    </label>
    <label>
      Prazo desejado
      <input name="prazo" maxlength="100" placeholder="Pode estar em aberto">
    </label>
    <label>
      Bairro ou região
      <input name="regiao" maxlength="100" placeholder="Onde fica o imóvel?">
    </label>
    <label class="wide-field">
      O que precisa caber no projeto?
      <textarea name="observacoes" maxlength="1400" placeholder="Escreva com as suas palavras."></textarea>
    </label>
    <button class="outline" type="submit">ENVIAR SOLICITAÇÃO</button>
  </form>
</div>`);

const form = consultation.querySelector('form');
const nameField = form.elements.nome;

$$('[data-consult]').forEach(button => button.addEventListener('click', () => {
  closeMenu();
  if (button.dataset.consult) form.elements.ambiente.value = button.dataset.consult;
  showTemplateSurface(consultation, button);
  (consultation.querySelector('.single-dialog-body') ?? consultation).scrollTo({top: 0, behavior: 'instant'});
}));

nameField.addEventListener('input', () => nameField.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (nameField.value.trim().length < 2) {
    nameField.setCustomValidity('Informe como podemos chamar você.');
    nameField.reportValidity();
    return;
  }
  showContactFeedback(form);
});
document.body.dataset.ready='true';
