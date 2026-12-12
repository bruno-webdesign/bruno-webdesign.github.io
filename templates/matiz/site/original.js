import { createPhotoFade } from '../../fidelidade-assets/gallery-motion.js';
import '../../fidelidade-assets/demo-contact.js';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
 const syncHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 28);
 addEventListener('scroll', syncHeader, { passive: true });
 addEventListener('pageshow', syncHeader);
 syncHeader();
}
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#mobile-nav');
if (menuButton && nav) {
 const backdrop = nav.querySelector('.menu-backdrop');
 const content = nav.querySelector('.menu-content');
 const headerSocial = document.querySelector('.site-header .header-social');
 const headerIcons = [...headerSocial.querySelectorAll('a, span')];
 const footerIcons = [...nav.querySelectorAll('.menu-social a, .menu-social span')];
 const links = [...nav.querySelectorAll('a')];
 const [firstLink] = links;
 const lastLink = links.at(-1);
 const pageContent = [document.querySelector('main'), document.querySelector('.site-footer')].filter(Boolean);
 const rows = [...nav.querySelectorAll('.menu-line')];
 const topDivider = rows[0].querySelector('.menu-divider').cloneNode();
 topDivider.classList.add('menu-divider--top');
 rows[0].prepend(topDivider);
 const dividers = [...nav.querySelectorAll('.menu-divider')];
 const captions = [...menuButton.querySelectorAll('.menu-caption')];
 const easeOut = 'cubic-bezier(.25,.46,.45,.94)';
 const easeInOut = 'cubic-bezier(.645,.045,.355,1)';
 const motion = new Map();
 let previousOverflow = '';

 function splitText(element, pieces, className) {
  element.replaceChildren(...pieces.map(piece => {
   if (/^\s+$/.test(piece)) return document.createTextNode(piece);
   const span = document.createElement('i');
   span.className = className;
   span.style.fontStyle = 'normal';
   span.textContent = piece;
   return span;
  }));
  return [...element.children];
 }

 const words = rows.map(row => [...row.querySelectorAll('a')].flatMap(link =>
  splitText(link, link.textContent.split(/(\s+)/).filter(Boolean), 'menu-word')
 ));
 const [menuLetters, closeLetters] = captions.map(label =>
  splitText(label, [...label.textContent], 'menu-character')
 );

 function animate(element, from, to, duration, delay = 0, easing = easeOut) {
  const previous = motion.get(element);
  if (previous?.playState === 'running') {
   const current = getComputedStyle(element);
   from = { transform: current.transform, opacity: current.opacity };
  }
  previous?.cancel();
  const animation = element.animate([from, to], { duration, delay, easing, fill: 'both' });
  motion.set(element, animation);
  return animation;
 }

 function move(elements, fromY, toY, duration, delay, stagger) {
  const origin = { transform: `translateY(${fromY}px)`, opacity: fromY === 0 ? 1 : 0 };
  const destination = { transform: `translateY(${toY}px)`, opacity: toY === 0 ? 1 : 0 };
  elements.forEach((element, index) =>
   animate(element, origin, destination, duration, delay + index * stagger)
  );
 }

 function toggleAnimation(open) {
  const background = animate(backdrop,
   { transform: open ? 'translateY(100%)' : 'translateY(0)' },
   { transform: open ? 'translateY(0)' : 'translateY(-100%)' },
   open ? 380 : 460, open ? 0 : 715, open ? easeOut : easeInOut
  );
  move(headerIcons, open ? 0 : 90, open ? -90 : 0, 365, open ? 125 : 285, 34);
  move(footerIcons, open ? 90 : 0, open ? 0 : -90, 380, open ? 215 : 0, 34);
  move(open ? menuLetters : closeLetters, 0, -20, 350, 0, 22);
  move(open ? closeLetters : menuLetters, 20, 0, 350, open ? 30 : 155, 25);
  words.forEach((row, index) =>
   move(row, open ? 90 : 0, open ? 0 : -90, 420, (open ? 420 : 340) + index * 75, 17)
  );
  const collapsed = { transform: 'scaleX(0)', opacity: 0 };
  const full = { transform: 'scaleX(1)', opacity: 1 };
  dividers.forEach((line, index) =>
   animate(line, open ? collapsed : full, open ? full : collapsed, 400,
    (open ? 580 : 300) + index * 36, easeInOut)
  );
  return background;
 }

 function setMenu(open) {
  if (open === (menuButton.getAttribute('aria-expanded') === 'true')) return;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  headerSocial.inert = open;

  if (open) {
   siteHeader.classList.add('is-menu-open');
   if (nav.hidden) {
    previousOverflow = document.body.style.overflow;
    nav.hidden = false;
    content.scrollTop = 0;
   }
   nav.inert = false;
   document.body.style.overflow = 'hidden';
   pageContent.forEach(element => { element.inert = true; });
   firstLink.focus({ preventScroll: true });
  } else {
   menuButton.focus({ preventScroll: true });
   nav.inert = true;
  }

  function finishClose() {
   nav.hidden = true;
   siteHeader.classList.remove('is-menu-open');
   document.body.style.overflow = previousOverflow;
   pageContent.forEach(element => { element.inert = false; });
   motion.forEach(animation => animation.cancel());
   motion.clear();
  }

  if (reduced.matches) {
   motion.forEach(animation => animation.cancel());
   motion.clear();
   if (!open) finishClose();
   return;
  }
  const background = toggleAnimation(open);
  if (!open) background.finished.then(finishClose, () => {});
 }

 menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
 nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
 });
 document.addEventListener('keydown', event => {
  if (menuButton.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') {
   event.preventDefault();
   setMenu(false);
  }
  if (event.key !== 'Tab') return;
  const active = document.activeElement;
  if (active === menuButton || (event.shiftKey ? active === firstLink : active === lastLink)) {
   event.preventDefault();
   (active === menuButton ? (event.shiftKey ? lastLink : firstLink) : menuButton).focus();
  }
 });
}
const footerDialog = document.querySelector('.matiz-footer-dialog');
if (footerDialog) {
 const footerPanels = [...footerDialog.querySelectorAll('section')];
 document.querySelectorAll('[data-footer-panel]').forEach(button => {
  button.addEventListener('click', () => {
   const selected = document.getElementById(button.dataset.footerPanel);
   footerPanels.forEach(panel => { panel.hidden = panel !== selected; });
   footerDialog.setAttribute('aria-labelledby', selected.querySelector('h2').id);
   footerDialog.showModal();
  });
 });
}

const capture=new URLSearchParams(location.search).has('captura');
if(!capture&&!reduced.matches){
 document.documentElement.classList.add('matiz-reveal-ready');
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}},{threshold:.12});
 function splitRevealWords(element) {
  const words = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  for (const node of texts) {
   const fragment = document.createDocumentFragment();
   for (const token of node.textContent.split(/(\s+)/)) {
    if (!token.trim()) {
     fragment.append(token);
     continue;
    }
    const word = document.createElement('span');
    word.className = 'reveal-word';
    word.textContent = token;
    word.style.setProperty('--word', words.length);
    words.push(word);
    fragment.append(word);
   }
   node.replaceWith(fragment);
  }
  return words;
 }
 document.querySelectorAll('.intro h2,.shape-hair-preview h2,.service-details>h2,.statement h2,.visit-steps>h2,.studio-method-title').forEach(heading => {
  splitRevealWords(heading);
  observer.observe(heading);
 });
 const methodLead = document.querySelector('.studio-method-lead');
 if (methodLead) {
  const words = splitRevealWords(methodLead);
  const indexLines = () => {
   const positions = words.map(word => word.offsetTop);
   let line = 0;
   words.forEach((word, index) => {
    if (index && positions[index] !== positions[index - 1]) line += 1;
    word.style.setProperty('--line', line);
   });
  };
  indexLines();
  new ResizeObserver(indexLines).observe(methodLead);
  document.fonts.ready.then(indexLines);
  observer.observe(methodLead);
 }
 document.querySelectorAll('.intro-description,.intro-links>a,.editorial>div>*,.shape-hair-preview .teaser-grid>a,.article-track article,.service-menu h2,.service-menu-list>li,.shape-opening h1,.shape-opening>.text-link,.service-details article,.visit-steps li').forEach(e=>{e.classList.add('matiz-reveal');observer.observe(e)});
 document.querySelectorAll('.footer-photo-pair, .footer-round').forEach(photo => {
  photo.classList.add('matiz-reveal');
  observer.observe(photo);
 });
 // Observe the stable box, not its translated children clipped by overflow.
 const footerObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.querySelectorAll('.matiz-reveal').forEach(e=>e.classList.add('is-visible'));footerObserver.unobserve(entry.target)}},{threshold:.12});
 document.querySelectorAll('.footer-shape-copy').forEach(box=>{box.querySelectorAll(':scope > *').forEach(e=>e.classList.add('matiz-reveal'));footerObserver.observe(box)});
 const mosaic=document.querySelector('.shape-mosaic');
 if(mosaic){let scheduled=false;const update=()=>{scheduled=false;const y=Math.max(0,-mosaic.getBoundingClientRect().top+144.66),travel=Math.min(innerWidth*.85,y*.42);mosaic.querySelectorAll('[data-mosaic]').forEach((row,i)=>row.style.setProperty('--row-x',(i===1?travel*.5:-travel)+'px'))};addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',update);update()}
}
const slider=document.querySelector('[data-service-carousel]');
if(slider){const buttons=[...slider.parentElement.querySelectorAll('.service-slider-controls button')];const sync=()=>{const max=slider.scrollWidth-slider.clientWidth;buttons[0].disabled=slider.scrollLeft<2;buttons[1].disabled=slider.scrollLeft>=max-2};buttons.forEach((button,i)=>button.addEventListener('click',()=>slider.scrollBy({left:slider.clientWidth*(i?1:-1),behavior:reduced.matches?'instant':'smooth'})));slider.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(slider);sync();slider.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();buttons[e.key==='ArrowRight'?1:0].click()}})}

document.querySelectorAll('.matiz-articles .article-track').forEach(articleTrack => {
 const [first, second] = articleTrack.children;
 const section = articleTrack.closest('.matiz-articles');
 const previousArticle = section.querySelector('[data-articles-prev]');
 const nextArticle = section.querySelector('[data-articles-next]');
 if (!second || !previousArticle || !nextArticle) return;

 const syncArticleControls = () => {
  const end = articleTrack.scrollWidth - articleTrack.clientWidth;
  previousArticle.disabled = articleTrack.scrollLeft < 2;
  nextArticle.disabled = articleTrack.scrollLeft >= end - 2;
 };
 const moveArticle = direction => {
  const step = second.offsetLeft - first.offsetLeft;
  articleTrack.scrollBy({ left: direction * step, behavior: reduced.matches ? 'instant' : 'smooth' });
 };
 previousArticle.addEventListener('click', () => moveArticle(-1));
 nextArticle.addEventListener('click', () => moveArticle(1));
 articleTrack.addEventListener('scroll', syncArticleControls, { passive: true });
 articleTrack.addEventListener('keydown', event => {
  if (event.target !== articleTrack || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  moveArticle(event.key === 'ArrowRight' ? 1 : -1);
 });
 new ResizeObserver(syncArticleControls).observe(articleTrack);
 syncArticleControls();
});

const resultLinks = [...document.querySelectorAll('.article-track a[aria-haspopup="dialog"][aria-controls]')];
document.querySelectorAll('dialog.studio-results-dialog').forEach(resultsDialog => {
 const links = resultLinks.filter(link => link.getAttribute('aria-controls') === resultsDialog.id);
 if (!links.length) return;
 const photo = resultsDialog.querySelector('img');
 const title = resultsDialog.querySelector('h2');
 const position = resultsDialog.querySelector('.studio-results-position');
 const fadePhoto = createPhotoFade();
 let current = 0;
 let opener;
 const thumbnails = [];
 if (resultsDialog.hasAttribute('data-single-surface')) {
  const strip = document.createElement('div');
  strip.className = 'single-photo-thumbnails';
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'Miniaturas');
  links.forEach((link, index) => {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'article-thumb';
   button.setAttribute('aria-label', `Mostrar foto ${index + 1}`);
   const image = document.createElement('img');
   image.src = link.href;
   image.alt = '';
   image.loading = 'lazy';
   button.append(image);
   button.addEventListener('click', () => showResult(index));
   strip.append(button);
   thumbnails.push(button);
  });
  resultsDialog.querySelector('.studio-results-viewer').append(strip);
 }

 function showResult(index, instant = false) {
  current = (index + links.length) % links.length;
  const link = links[current];
  fadePhoto(photo, link.href, () => {
   photo.src = link.href;
   photo.alt = link.querySelector('img').alt;
   title.textContent = link.querySelector('h3').textContent;
   position.textContent = `${current + 1} de ${links.length}`;
   thumbnails.forEach((button, position) => {
    if (position === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
   });
  }, instant);
 }

 links.forEach((link, index) => {
  link.addEventListener('click', event => {
   if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
   event.preventDefault();
   opener = link;
   showResult(index, true);
   resultsDialog.showModal();
  });
 });
 resultsDialog.querySelector('[data-result-prev]').addEventListener('click', () => showResult(current - 1));
 resultsDialog.querySelector('[data-result-next]').addEventListener('click', () => showResult(current + 1));
 resultsDialog.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  showResult(current + (event.key === 'ArrowRight' ? 1 : -1));
 });
 resultsDialog.addEventListener('click', event => {
  if (event.target === resultsDialog) resultsDialog.close();
 });
 resultsDialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
});

