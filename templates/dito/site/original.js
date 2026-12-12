const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav');
const mobileMain = nav?.querySelector('.menu-main');
const mobileFolders = [...(nav?.querySelectorAll('.folder-open') ?? [])];
let activeMobileFolder;

function resetMobileFolder() {
  if (mobileMain) mobileMain.hidden = false;
  if (!activeMobileFolder) return;
  const { trigger, panel } = activeMobileFolder;
  panel.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  activeMobileFolder = undefined;
}

for (const trigger of mobileFolders) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  const back = panel.querySelector('.folder-back');
  trigger.addEventListener('click', () => {
    activeMobileFolder = { trigger, panel };
    mobileMain.hidden = true;
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    back.focus();
  });
  back.addEventListener('click', () => {
    resetMobileFolder();
    trigger.focus();
  });
}

if (menu) new MutationObserver(() => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  document.body.style.overflow = open ? 'hidden' : '';
  if (!open) resetMobileFolder();
}).observe(menu, { attributes: true, attributeFilter: ['aria-expanded'] });

nav?.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const items = [...nav.querySelectorAll('a,button')].filter((item) => item.getClientRects().length);
  const boundary = event.shiftKey ? items[0] : items.at(-1);
  if (document.activeElement === boundary) {
    event.preventDefault();
    menu.focus();
  }
});

const desktopFolders = [...document.querySelectorAll('.desktop-nav .nav-folder')];
let activeDesktopFolder;
function closeDesktopFolder(restoreFocus = false) {
  if (!activeDesktopFolder) return;
  const { trigger, panel } = activeDesktopFolder;
  activeDesktopFolder.pinned = false;
  activeDesktopFolder = undefined;
  trigger.setAttribute('aria-expanded', 'false');
  panel.hidden = true;
  if (restoreFocus) trigger.focus();
}

for (const folder of desktopFolders) {
  const trigger = folder.querySelector('button');
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  const item = { folder, trigger, panel };
  function openFolder() {
    if (activeDesktopFolder === item) return;
    closeDesktopFolder();
    activeDesktopFolder = item;
    trigger.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
  }

  folder.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') openFolder();
  });
  folder.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && activeDesktopFolder === item && !folder.matches(':focus-within')) closeDesktopFolder();
  });
  folder.addEventListener('focusout', (event) => {
    if (activeDesktopFolder === item && !folder.contains(event.relatedTarget) && !folder.matches(':hover')) closeDesktopFolder();
  });
  trigger.addEventListener('click', () => {
    if (activeDesktopFolder === item && item.pinned) closeDesktopFolder();
    else {
      openFolder();
      item.pinned = true;
    }
  });
  trigger.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    openFolder();
    panel.querySelector('a')?.focus();
  });
}

document.addEventListener('click', (event) => {
  if (activeDesktopFolder && !activeDesktopFolder.folder.contains(event.target)) closeDesktopFolder();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeDesktopFolder) closeDesktopFolder(activeDesktopFolder.folder.contains(document.activeElement));
});
const desktop = matchMedia('(min-width: 801px)');
desktop.addEventListener('change', () => {
  closeDesktopFolder();
  if (desktop.matches && menu?.getAttribute('aria-expanded') === 'true') menu.click();
});
for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const slides = [...carousel.querySelectorAll('[data-carousel-slide]')];
  const previous = carousel.querySelector('[data-carousel-prev]');
  const next = carousel.querySelector('[data-carousel-next]');
  const status = carousel.querySelector('[data-carousel-status]');
  const loop = carousel.dataset.carousel === 'loop';
  const animated = carousel.hasAttribute('data-carousel-transition');
  let outgoing;
  let current = 0;

  function move(direction) {
    const candidate = current + direction;
    const index = loop ? (candidate + slides.length) % slides.length : candidate;
    if (index < 0 || index >= slides.length || index === current) return;

    if (animated && !reduced.matches) {
      outgoing?.removeAttribute('data-carousel-leaving');
      outgoing = slides[current];
      outgoing.dataset.carouselLeaving = '';
      outgoing.setAttribute('aria-hidden', 'true');
      carousel.dataset.carouselDirection = direction > 0 ? 'next' : 'previous';
    }

    slides[current].hidden = true;
    current = index;
    if (animated) slides[current].removeAttribute('aria-hidden');
    slides[current].hidden = false;
    previous.disabled = !loop && current === 0;
    next.disabled = !loop && current === slides.length - 1;
    if (status) status.textContent = `${current + 1} de ${slides.length}`;
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });

  const track = carousel.querySelector('.testimonial-track');
  let touchStart;
  track?.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  track?.addEventListener('pointerup', (event) => {
    if (touchStart?.id !== event.pointerId) return;
    const horizontal = event.clientX - touchStart.x;
    const vertical = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(horizontal) < 45 || Math.abs(horizontal) <= Math.abs(vertical)) return;
    move(horizontal < 0 ? 1 : -1);
  });
  track?.addEventListener('pointercancel', () => { touchStart = undefined; });
}
if (!reduced.matches && !new URLSearchParams(location.search).has('captura')) {
  const phrasesByTarget = new Map();
  const wordCounts = new Map();
  const textBlock = `h1, h2, h3, h4, h5, h6, p, a, button, li, dt, dd, summary,
    figcaption, legend, label, th, td, small, blockquote, .ticker-track > span, .priority-table strong`;
  document.documentElement.classList.add('reveal-ready');

  for (const region of document.querySelectorAll('main#conteudo, .closing:not(main *), .site-header, #mobile-nav, .site-footer')) {
    const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (/[\p{L}\p{N}]/u.test(walker.currentNode.textContent)) nodes.push(walker.currentNode);
    }

    for (const node of nodes) {
      const parent = node.parentElement;
      if (parent.closest('select, input, textarea, script, style, svg, output, [role="alert"], [role="status"], p[aria-live]')) continue;
      const block = parent.closest(textBlock);
      if (!block || !region.contains(block) || block.closest('[data-block-reveal]')) continue;

      const target = block.closest('.testimonial-track') || block;
      const phrase = document.createElement('span');
      phrase.className = 'word-reveal-text';
      let wordIndex = wordCounts.get(block) || 0;
      for (const part of node.textContent.split(/(\s+)/u)) {
        if (!part.trim()) {
          phrase.append(part);
          continue;
        }

        const mask = document.createElement('span');
        mask.className = 'reveal-word';
        const word = document.createElement('span');
        word.textContent = part;
        word.style.setProperty('--word-delay', `${wordIndex * 20}ms`);
        mask.append(word);
        phrase.append(mask);
        wordIndex++;
      }
      wordCounts.set(block, wordIndex);
      node.replaceWith(phrase);

      if (!phrasesByTarget.has(target)) phrasesByTarget.set(target, []);
      phrasesByTarget.get(target).push(phrase);
      target.dataset.wordReveal = '';
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;

      observer.unobserve(target);
      const reveal = () => {
        target.classList.add('is-visible');
        phrasesByTarget.get(target)?.forEach(phrase => phrase.classList.add('is-visible'));
      };
      const photo = target.matches('.photo-grain') ? target.querySelector('img') : null;
      if (photo && !photo.complete) {
        photo.addEventListener('load', reveal, { once: true });
        photo.addEventListener('error', reveal, { once: true });
      } else {
        reveal();
      }
    }
  }, { threshold: .1 });

  document.querySelectorAll(`
    [data-word-reveal], [data-block-reveal], .original-heading, .page-index main .photo-grain,
    .impact-wordmarks, .service-opening > figure, .work-page .photo-grain, .case-feature .photo-grain,
    .page-a-dito main .photo-grain, .work-video
  `).forEach(element => {
    element.dataset.reveal = '';
    observer.observe(element);
  });
}

const workVideo = document.querySelector('.work-video video');
const workVideoPlay = document.querySelector('[data-work-video-play]');
if (workVideo && workVideoPlay) {
  const showPlay = () => { workVideoPlay.hidden = false; };
  workVideoPlay.addEventListener('click', () => {
    workVideo.play().then(() => workVideo.focus({ preventScroll: true })).catch(() => {
      workVideoPlay.hidden = true;
      workVideo.focus({ preventScroll: true });
    });
  });
  workVideo.addEventListener('play', () => { workVideoPlay.hidden = true; });
  workVideo.addEventListener('pause', showPlay);
  workVideo.addEventListener('ended', showPlay);
  showPlay();
}

// Present the complete new form state below the fixed header, before its title.
const contactForm02=document.querySelector('#contact-form');
if(contactForm02){
 const review02=document.querySelector('#request-review'),success02=document.querySelector('#request-success');let stateFrame02;
 const alignContactState02=()=>{cancelAnimationFrame(stateFrame02);stateFrame02=requestAnimationFrame(()=>{
  const state=!success02.hidden?success02:!review02.hidden?review02:document.querySelector('.contact-section');
  const focus=state===review02||state===success02?state.querySelector('h2'):contactForm02.querySelector('#nome');
  if(focus.matches('h2'))focus.setAttribute('tabindex','-1');
  if (state.closest('dialog[data-single-surface]')) {
   focus.focus();
   return;
  }
  focus.focus({preventScroll:true});
  const gap=document.querySelector('.site-header').getBoundingClientRect().bottom+24;
  scrollTo({top:Math.max(0,state.getBoundingClientRect().top+scrollY-gap),behavior:'instant'});
 })};
 const contactWatcher02=new MutationObserver(alignContactState02);
 [contactForm02,review02,success02].forEach(state=>contactWatcher02.observe(state,{attributes:true,attributeFilter:['hidden']}));
}

const editorialCollection = document.querySelector('[data-editorial-collection]');
if (editorialCollection) {
  const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const topic = new URLSearchParams(location.search).get('assunto')?.trim();
  if (topic) {
    const query = normalize(topic);
    let count = 0;
    for (const article of editorialCollection.querySelectorAll('[data-editorial-item]')) {
      const categories = [...article.querySelectorAll('.artigos-meta a')];
      article.hidden = !categories.some((category) => normalize(category.textContent.trim()) === query);
      if (!article.hidden) count++;
    }
    const filter = editorialCollection.querySelector('.artigos-filtro');
    filter.querySelector('[role="status"]').textContent = count === 1 ? '1 artigo' : `${count} artigos`;
    filter.hidden = false;
  }
}
