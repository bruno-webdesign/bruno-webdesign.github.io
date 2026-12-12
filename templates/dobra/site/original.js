import { easeGalleryScroll } from '../../fidelidade-assets/gallery-motion.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.menu-toggle');
const panel = document.querySelector('#mobile-nav');
const scrim = document.querySelector('.menu-scrim');
const syncMenu = () => {
  const open = menu?.getAttribute('aria-expanded') === 'true';
  document.body.style.overflow = open ? 'hidden' : '';
  if (scrim) scrim.hidden = !open;
};
if (menu) new MutationObserver(syncMenu).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
scrim?.addEventListener('click',()=>menu?.click());
panel?.querySelector('.menu-close')?.addEventListener('click',()=>{menu?.click();menu?.focus()});
panel?.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const items=[...panel.querySelectorAll('a,button')].filter(x=>!x.hidden);
  const first=items[0],last=items.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
});
menu?.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true')panel?.querySelector('.menu-close')?.focus()});
const capture = document.documentElement.dataset.captureMode === 'true';
if (!capture) import('./wheel-scroll.js');
if(!capture && !reduced.matches && 'IntersectionObserver' in window){
  document.documentElement.classList.add('reveal-ready');
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
  }),{threshold:.12});
  document.querySelectorAll('.hero-copy,.hero-detail .button,.section-heading,.community-copy h2,.community-copy p,.community-copy .button,.page-heading>*,.course-card-copy,.editorial>*,.lesson-details>*,.first-steps>*,.come-as-copy>*').forEach(el=>{el.classList.add('reveal');observer.observe(el)});
}
document.querySelectorAll('[data-carousel]').forEach(gallery=>{
  const controls=gallery.parentElement.querySelector('.carousel-controls');
  if(!controls)return;
  const buttons=[...controls.querySelectorAll('button')],bar=controls.querySelector('.carousel-track span');
  const progressSections = document.body.dataset.page === 'estudio' ? gallery.children.length : 3;
  const sync=()=>{
    const max=gallery.scrollWidth-gallery.clientWidth;
    const progress = max > 1 ? Math.max(0, Math.min(1, gallery.scrollLeft / max)) : 0;
    if (bar) {
      bar.style.width = max > 1 ? `${100 / progressSections}%` : '100%';
      bar.style.transform = `translateX(${progress * (progressSections - 1) * 100}%)`;
    }
    buttons[0].disabled=max<2||gallery.scrollLeft<2;
    buttons[1].disabled=max<2||gallery.scrollLeft>max-2;
  };
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    const card=gallery.firstElementChild;
    const step=card.getBoundingClientRect().width+parseFloat(getComputedStyle(gallery).columnGap||0);
    animateGallery(gallery,step*(i?1:-1));
  }));
  gallery.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(gallery);sync();
});

const galleryAnimations=new WeakMap();
function animateGallery(gallery,delta){
  const previous=galleryAnimations.get(gallery);if(previous)cancelAnimationFrame(previous);
  const start=gallery.scrollLeft,target=Math.max(0,Math.min(gallery.scrollWidth-gallery.clientWidth,start+delta));
  if(reduced.matches){gallery.scrollLeft=target;return}
  const began=performance.now();gallery.classList.add('is-animating');
  function tick(now) {
    const progress = Math.min(1, (now - began) / 760);
    gallery.scrollLeft = start + (target - start) * easeGalleryScroll(progress);
    if (progress < 1 && !reduced.matches) {
      galleryAnimations.set(gallery, requestAnimationFrame(tick));
    } else {
      gallery.scrollLeft = target;
      gallery.classList.remove('is-animating');
      galleryAnimations.delete(gallery);
    }
  }
  galleryAnimations.set(gallery,requestAnimationFrame(tick));
}
document.querySelectorAll('[data-carousel]').forEach(gallery=>{
  const stop=()=>{const id=galleryAnimations.get(gallery);if(id)cancelAnimationFrame(id);galleryAnimations.delete(gallery);gallery.classList.remove('is-animating')};
  gallery.addEventListener('pointerdown',stop,{passive:true});gallery.addEventListener('wheel',stop,{passive:true});
});
const bookingForm=document.querySelector('#booking-filters');
if(bookingForm){
  try{
    const data=await(await fetch('schedule.json')).json();
    const modality=document.querySelector('#filter-modality'),day=document.querySelector('#filter-day'),period=document.querySelector('#filter-period'),search=document.querySelector('#filter-search');
    const params=new URLSearchParams(location.search),list=document.querySelector('#booking-list'),empty=document.querySelector('#empty-schedule'),count=document.querySelector('#schedule-count'),title=document.querySelector('#booking-day-title'),days=[...document.querySelectorAll('.booking-days button')];
    day.value='seg';
    for(const [input,key]of [[modality,'modalidade'],[day,'dia'],[period,'periodo']])if([...input.options].some(o=>o.value===params.get(key)))input.value=params.get(key);
    search.value=params.get('busca')||'';
    const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    function render(updateURL=true){
      const query=normalize(search.value.trim()),filtered=data.slots.filter(s=>(modality.value==='todas'||s.modality===modality.value)&&(day.value==='todos'||s.day===day.value)&&(period.value==='todos'||s.period===period.value)&&(!query||normalize(s.label+' '+s.dayName+' '+s.time).includes(query)));
      title.textContent=day.selectedOptions[0].textContent;days.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.day===day.value)));list.replaceChildren();
      for(const slot of filtered){
        const article=document.createElement('article');article.className='booking-session';const copy=document.createElement('div'),time=document.createElement('time'),h3=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('a');
        time.dateTime=slot.time;time.textContent=slot.dayName+' · '+slot.time;h3.textContent=slot.label;p.textContent='Horário do exemplo · Dobra';
        a.className='button';a.textContent='Quero experimentar';const q=new URLSearchParams({turma:slot.id,logo:document.documentElement.dataset.logo||'c'});a.href='contato.html?'+q;a.setAttribute('aria-label','Quero experimentar '+slot.label+', '+slot.dayName+', '+slot.time);
        copy.append(time,h3,p);article.append(copy,a);list.append(article);
      }
      empty.hidden=filtered.length>0;list.hidden=!filtered.length;count.textContent=filtered.length+' '+(filtered.length===1?'horário ilustrativo':'horários ilustrativos');
      if(updateURL){const url=new URL(location.href);for(const [key,value,all]of [['modalidade',modality.value,'todas'],['dia',day.value,'seg'],['periodo',period.value,'todos'],['busca',search.value.trim(),'']]){if(value===all)url.searchParams.delete(key);else url.searchParams.set(key,value)}history.replaceState(null,'',url)}
    }
    bookingForm.addEventListener('submit',e=>e.preventDefault());bookingForm.addEventListener('change',()=>render());search.addEventListener('input',()=>render());
    bookingForm.addEventListener('reset',e=>{e.preventDefault();modality.value='todas';day.value='seg';period.value='todos';search.value='';render()});
    days.forEach(button=>button.addEventListener('click',()=>{day.value=button.dataset.day;render()}));document.querySelector('#reset-empty').addEventListener('click',()=>bookingForm.reset());
    render(false);document.documentElement.dataset.scheduleReady='true';
  }catch(error){document.querySelector('#schedule-count').textContent='Não foi possível carregar a semana-modelo. Tente recarregar a página.';console.error(error)}
}
