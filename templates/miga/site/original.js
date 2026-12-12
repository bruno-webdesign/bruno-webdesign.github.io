import { createPhotoFade } from '../../fidelidade-assets/gallery-motion.js';

const data=JSON.parse(document.querySelector('#site-data').textContent);
const items=new Map(data.items.map(p=>[p.id,p])), $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const grid=document.querySelector('.product-grid'),cards=[...(grid?.querySelectorAll('.product-card') ?? [])];
const filters={categories:[],sort:'default',max:128};let inquiryText='',returnFocus=null;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const mobile=matchMedia('(max-width:699px)');
function footerLayout(){document.querySelectorAll('.footer-toggle').forEach(b=>{b.setAttribute('aria-expanded',String(!mobile.matches));$(b.getAttribute('aria-controls')).hidden=mobile.matches;});}
footerLayout();mobile.addEventListener('change',footerLayout);
document.querySelectorAll('.footer-toggle').forEach(b=>b.addEventListener('click',()=>{if(!mobile.matches)return;const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));$(b.getAttribute('aria-controls')).hidden=!open;}));
function revealFooterAnchor(hash = location.hash) {
  if (!mobile.matches || !['#como', '#sobre'].includes(hash)) return;
  const button = $(hash.slice(1)).querySelector('.footer-toggle');
  button.setAttribute('aria-expanded', 'true');
  $(button.getAttribute('aria-controls')).hidden = false;
}
addEventListener('hashchange', () => revealFooterAnchor());
document.addEventListener('click', event => {
  const link = event.target.closest('a[href="#como"], a[href="#sobre"]');
  if (link) revealFooterAnchor(link.hash);
});
revealFooterAnchor();
function connectCarousel(track, controls) {
  for (const [index, control] of controls.entries()) {
    control.addEventListener('click', () => track.scrollTo({ left: index * track.clientWidth, behavior: reduce.matches ? 'instant' : 'smooth' }));
  }
  track.addEventListener('scroll', () => {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    for (const [position, control] of controls.entries()) {
      control.setAttribute('aria-pressed', String(position === index));
    }
  }, { passive: true });
}
const factsTrack = document.querySelector('.facts-track');
if (factsTrack) connectCarousel(factsTrack, document.querySelectorAll('[data-fact]'));

const studioTrack = $('studio-gallery-track');

if (studioTrack) {
  const previousStore = document.querySelector('[data-studio-step="-1"]');
  const nextStore = document.querySelector('[data-studio-step="1"]');
  const [firstStore, secondStore] = studioTrack.children;

  function updateStudioArrows() {
    previousStore.disabled = studioTrack.scrollLeft <= 1;
    nextStore.disabled = studioTrack.scrollWidth - studioTrack.clientWidth - studioTrack.scrollLeft <= 1;
  }

  for (const button of [previousStore, nextStore]) {
    button.addEventListener('click', () => {
      const step = secondStore.offsetLeft - firstStore.offsetLeft;
      studioTrack.scrollBy({left: Number(button.dataset.studioStep) * step, behavior: reduce.matches ? 'instant' : 'smooth'});
    });
  }

  studioTrack.addEventListener('scroll', updateStudioArrows, {passive: true});
  addEventListener('resize', updateStudioArrows);
  updateStudioArrows();
}

function connectCampaignCarousel(section) {
  const track = section.querySelector('.home-campaign-track');
  const slides = [...track.children];
  const markers = [...section.querySelectorAll('.home-campaign-markers button')];
  const player = section.querySelector('.home-campaign-player');
  let active = 0;
  let paused = false;
  let inView = false;
  let effects = [];
  let touchStart;

  function updatePlayback() {
    player.hidden = reduce.matches;
    section.classList.toggle('is-playing', inView && !paused && !reduce.matches
      && !document.hidden && !track.contains(document.activeElement));
  }

  function select(index, direction) {
    if (index === active) return;

    for (const effect of effects) effect.cancel();
    for (const slide of slides) slide.classList.remove('is-leaving');

    const outgoing = slides[active];
    const incoming = slides[index];
    outgoing.classList.remove('is-current');
    outgoing.inert = true;
    incoming.classList.add('is-current');
    incoming.inert = false;
    markers[active].setAttribute('aria-current', 'false');
    markers[index].setAttribute('aria-current', 'true');
    active = index;

    if (reduce.matches) return;

    outgoing.classList.add('is-leaving');
    const timing = {duration: 800, easing: 'cubic-bezier(.4,0,.2,1)'};
    const move = (element, from, to) => element.animate(
      [{transform: `translateX(${from}%)`}, {transform: `translateX(${to}%)`}],
      timing
    );
    const exit = move(outgoing, 0, -100 * direction);
    effects = [
      exit,
      move(incoming, 100 * direction, 0),
      move(outgoing.firstElementChild, 0, 30 * direction),
      move(incoming.firstElementChild, -30 * direction, 0)
    ];
    exit.addEventListener('finish', () => outgoing.classList.remove('is-leaving'), {once: true});
  }

  function step(direction) {
    select((active + direction + slides.length) % slides.length, direction);
  }

  for (const [index, marker] of markers.entries()) {
    marker.addEventListener('click', () => select(index, Math.sign(index - active)));
    marker.addEventListener('animationend', event => {
      if (event.animationName === 'campaign-progress' && index === active) step(1);
    });
  }

  player.addEventListener('click', () => {
    paused = !paused;
    player.classList.toggle('is-paused', paused);
    player.setAttribute('aria-label', paused ? 'Retomar reprodução' : 'Pausar reprodução');
    updatePlayback();
  });

  player.parentElement.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  track.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') touchStart = event.clientX;
  }, {passive: true});
  track.addEventListener('pointercancel', () => { touchStart = undefined; });
  track.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch' || touchStart === undefined) return;
    const distance = event.clientX - touchStart;
    touchStart = undefined;
    if (Math.abs(distance) > 45) step(distance < 0 ? 1 : -1);
  }, {passive: true});

  track.addEventListener('focusin', updatePlayback);
  track.addEventListener('focusout', () => requestAnimationFrame(updatePlayback));
  document.addEventListener('visibilitychange', updatePlayback);
  reduce.addEventListener('change', updatePlayback);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .35;
    updatePlayback();
  }, {threshold: .35}).observe(section);
  updatePlayback();
}

function show(dialog){if(!document.querySelector('dialog[open]'))returnFocus=document.activeElement;for(const other of document.querySelectorAll('dialog[open]'))other.close();document.querySelector('.site-header').classList.remove('is-hidden');if(dialog.id==='menu-dialog')openMenuPanel(dialog);else dialog.showModal();dialog.scrollTop=0;}
for(const dialog of document.querySelectorAll('dialog')){dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});dialog.addEventListener('close',()=>{if(dialog.id==='menu-dialog')document.querySelector('.menu-toggle').setAttribute('aria-expanded','false');if(!document.querySelector('dialog[open]')&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});}
function filter(){let visible=cards.filter(c=>(!filters.categories.length||filters.categories.includes(c.dataset.category))&&Number(c.dataset.price)<=filters.max);for(const c of cards)c.hidden=!visible.includes(c);let ordered=[...visible];if(filters.sort==='price-asc')ordered.sort((a,b)=>Number(a.dataset.price)-Number(b.dataset.price));if(filters.sort==='price-desc')ordered.sort((a,b)=>Number(b.dataset.price)-Number(a.dataset.price));if(filters.sort==='name')ordered.sort((a,b)=>items.get(a.dataset.id).name.localeCompare(items.get(b.dataset.id).name,'pt-BR'));for(const c of [...ordered,...cards.filter(c=>!visible.includes(c))])grid.append(c);document.querySelector('.filter-count').textContent=`${visible.length} ${visible.length===1?'produto':'produtos'}`;document.querySelector('.mobile-count').textContent=`(${visible.length})`;document.querySelector('.empty-result').hidden=!!visible.length;document.querySelector('.collection-cover').hidden=!visible.length||!!filters.categories.length||filters.max<128||filters.sort!=='default';document.querySelectorAll('.category-bar [data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category==='Todos'?!filters.categories.length:filters.categories.length===1&&filters.categories[0]===b.dataset.category)));}
function setCategory(category, animate = true) {
  const updateCategory = () => {
    filters.categories = category === 'Todos' ? [] : [category];
    for (const option of document.querySelectorAll('#filter-form [name=category]')) {
      option.checked = filters.categories.includes(option.value);
    }
    filter();
  };
  if (animate) animateCollection(updateCategory);
  else updateCategory();
}
function clear(){animateCollection(()=>{filters.categories=[];filters.sort='default';filters.max=128;$('filter-form').reset();$('price-output').textContent=money(128);filter();});}
const singlePage = document.documentElement.hasAttribute('data-single-page');
function inquiry(id){const field=$('sweet-page')?.dataset.sweet===id?$('product-quantity'):null;if(field&&!field.reportValidity())return;const quantity=field?.valueAsNumber??1;$('inquiry-product').value=items.has(id)?id:'';$('inquiry-form').elements.quantity.value=Math.min(50,Math.max(1,quantity));$('inquiry-form').hidden=false;$('inquiry-result').hidden=true;$('inquiry-status').textContent='';inquiryText='';show($('inquiry-dialog'));}
document.addEventListener('click',e=>{const button=e.target.closest('button, a[data-inquiry]');if(!button)return;if(button.hasAttribute('data-close'))button.closest('dialog').close();else if(button.hasAttribute('data-inquiry')){e.preventDefault();inquiry(button.dataset.inquiry);}else if(button.hasAttribute('data-open'))show($(button.dataset.open));else if(button.classList.contains('menu-toggle')){show($('menu-dialog'));button.setAttribute('aria-expanded','true');}else if(button.hasAttribute('data-category'))setCategory(button.dataset.category);else if(button.hasAttribute('data-menu-category')){$('menu-dialog').close();document.querySelector('.vitrine').scrollIntoView({behavior:'instant'});setCategory(button.dataset.menuCategory);}else if(button.hasAttribute('data-clear'))clear();else if(button.hasAttribute('data-layout'))changeLayout(button);else if(button.hasAttribute('data-step')){const input=$('product-quantity');input.value=Math.max(1,Math.min(50,Number(input.value)+Number(button.dataset.step)));updateQuantity();}else if(button.hasAttribute('data-announcement'))announce(Number(button.dataset.announcement));});

const layoutControls = document.querySelectorAll('.layout-control button');
let requestedLayout = grid?.dataset.layout || 'grid';
let collectionTransition;
let pendingCollectionUpdate;

function animateCollection(update, container = grid) {
  collectionTransition?.skipTransition();
  pendingCollectionUpdate?.();

  if (reduce.matches) {
    update();
    return;
  }
  if (!document.startViewTransition || !CSS.supports('view-transition-name', 'match-element')) {
    update();
    container.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    return;
  }

  function applyUpdate() {
    if (pendingCollectionUpdate !== applyUpdate) return;
    pendingCollectionUpdate = undefined;
    update();
  }
  pendingCollectionUpdate = applyUpdate;

  const root = document.documentElement;
  root.classList.add('miga-collection-changing');
  const transition = document.startViewTransition(applyUpdate);
  collectionTransition = transition;
  transition.ready.catch(() => {});
  transition.finished.then(() => {
    if (collectionTransition !== transition) return;
    root.classList.remove('miga-collection-changing');
    collectionTransition = undefined;
  });
}

function changeLayout(button) {
  const layout = button.dataset.layout;
  if (requestedLayout === layout) return;
  requestedLayout = layout;
  animateCollection(() => {
    grid.dataset.layout = layout;
    for (const control of layoutControls) {
      control.setAttribute('aria-pressed', String(control === button));
    }
  });
}

function updateQuantity(){const input=$('product-quantity');if(!input)return;document.querySelector('[data-step="-1"]').disabled=Number(input.value)<=1;document.querySelector('[data-step="1"]').disabled=Number(input.value)>=50;}
document.addEventListener('input',e=>{if(e.target.id==='product-quantity')updateQuantity();});
$('menu-dialog').addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))$('menu-dialog').close();});
$('filter-form')?.addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.currentTarget);$('filter-dialog').close();animateCollection(()=>{filters.categories=form.getAll('category');filters.sort=form.get('sort');filters.max=Number(form.get('maxPrice'));filter();});});
$('filter-form')?.elements.maxPrice.addEventListener('input',e=>{$('price-output').textContent=money(Number(e.target.value));});
const linkedCategory = new URLSearchParams(location.search).get('categoria');
if (grid && data.categories.includes(linkedCategory)) setCategory(linkedCategory, false);

const sweetPhotos = [...document.querySelectorAll('[data-sweet-photo]')];
const sweetThumbnails = document.querySelectorAll('[data-sweet-thumbnail]');
const fadeSweetPhoto = createPhotoFade();
for (const thumbnail of sweetThumbnails) {
  thumbnail.addEventListener('click', () => {
    const previous = sweetPhotos.find(photo => !photo.hidden);
    const selected = sweetPhotos.find(photo => photo.dataset.sweetPhoto === thumbnail.dataset.sweetThumbnail);
    if (!selected) return;
    fadeSweetPhoto(previous, selected.getAttribute('src'), () => {
      for (const photo of sweetPhotos) photo.hidden = photo !== selected;
      for (const option of sweetThumbnails) option.setAttribute('aria-pressed', String(option === thumbnail));
    });
  });
}

const searchInput = $('search-input');
const searchSuggestions = document.querySelector('.search-suggestions');

function renderSearch() {
  const query = normalize(searchInput.value.trim());
  searchSuggestions.hidden = Boolean(query);
  const found = query ? data.items.filter(item =>
    normalize(`${item.name} ${item.description} ${item.ingredients}`).includes(query)
  ) : [];
  $('search-status').textContent = query
    ? found.length === 1 ? '1 doce encontrado' : `${found.length} doces encontrados`
    : '';
  $('search-results').innerHTML = found.map(item => `<a class="search-result" ${singlePage ? `href="#detalhes-${item.id}" data-single-open="detalhes-${item.id}" aria-haspopup="dialog" aria-controls="detalhes-${item.id}"` : `href="doce-${item.id}.html"`}><img src="assets/produtos-original/${item.id}.webp" alt="" width="512" height="512"><span><h3>${escape(item.name)}</h3><span class="price">${money(item.price)}</span></span></a>`).join('');
}

searchInput.addEventListener('input', renderSearch);
searchSuggestions.addEventListener('click', event => {
  const button = event.target.closest('[data-search-term]');
  if (!button) return;
  searchInput.value = button.dataset.searchTerm;
  searchInput.focus();
  renderSearch();
});

const date=$('inquiry-form').elements.date,today=new Date();date.min=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
$('inquiry-form').addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.currentTarget),p=items.get(form.get('product'));inquiryText=[`Consulta para ${data.name}`,`Opção: ${p?p.name:'Quero uma sugestão'}`,`Quantidade: ${form.get('quantity')}`,`Data desejada: ${String(form.get('date')).split('-').reverse().join('/')}`,p?`Preço de referência por opção: ${money(p.price)}`:'',String(form.get('notes')).trim()?`Observações: ${String(form.get('notes')).trim()}`:'','Aguardando confirmação de disponibilidade e valor.'].filter(Boolean).join('\n');$('inquiry-summary').textContent=inquiryText;$('inquiry-form').hidden=true;$('inquiry-result').hidden=false;$('inquiry-status').textContent='Resumo preparado. Nenhuma mensagem foi enviada.';$('copy-inquiry').focus();});
$('copy-inquiry').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(inquiryText);$('inquiry-status').textContent='Copiado. Você pode colar o resumo em uma conversa.';}catch{$('inquiry-status').textContent='Não foi possível copiar automaticamente. Selecione o resumo e copie.';}});
$('edit-inquiry').addEventListener('click',()=>{$('inquiry-form').hidden=false;$('inquiry-result').hidden=true;$('inquiry-product').focus();});
const messages = [
  'Encomendas: consulte com pelo menos 48 horas de antecedência',
  'Bolos, tortas e doces: confira as porções antes de escolher',
  'Retirada: combine o período na confirmação da encomenda'
];
const announcementText = $('announcement-text');
let message = 0;
let requestedMessage = 0;
let announcementChanging = false;

async function announce(delta) {
  requestedMessage = (requestedMessage + delta + messages.length) % messages.length;
  if (announcementChanging) return;

  announcementChanging = true;
  try {
    while (message !== requestedMessage) {
      let exit;
      if (!reduce.matches) {
        exit = announcementText.animate(
          [{opacity: 1, transform: 'translateY(0)'}, {opacity: 0, transform: 'translateY(-10px)'}],
          {duration: 250, easing: 'cubic-bezier(.55,.055,.675,.19)', fill: 'forwards'}
        );
        await exit.finished;
      }

      message = requestedMessage;
      announcementText.textContent = messages[message];
      exit?.cancel();

      if (!reduce.matches) {
        await announcementText.animate(
          [{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'translateY(0)'}],
          {duration: 400, easing: 'cubic-bezier(.215,.61,.355,1)'}
        ).finished;
      }
    }
  } finally {
    announcementChanging = false;
  }
}
setInterval(()=>{if(!reduce.matches&&!document.hidden&&!document.querySelector('dialog[open]')&&!document.querySelector('.announcement:hover,.announcement:focus-within'))announce(1);},6000);
const siteHeader = document.querySelector('.site-header');
const homeHero = document.querySelector('.home-hero');
const headerHero = homeHero ?? document.querySelector('.house-film-screen');

function updateHeroHeader() {
  if (!headerHero) return;
  const overHero = headerHero.getBoundingClientRect().bottom > siteHeader.offsetHeight;
  siteHeader.classList.toggle('is-over-hero', overHero);
}

if (headerHero) {
  updateHeroHeader();
  addEventListener('resize', updateHeroHeader);
}

const mobileHome = document.querySelector('.home-mobile');

if (mobileHome) {
  const mobileSections = [...mobileHome.querySelectorAll('.home-mobile-scene')];
  const mobileLinks = [...mobileHome.querySelectorAll('.home-mobile-nav a')];
  const mobileHashTargets = {
    '#destaques': '#miga-mobile-destaques',
    '#campanhas': '#miga-mobile-destaques',
    '#encomendas': '#miga-mobile-encomendas',
    '#retirada': '#miga-mobile-retirada',
  };
  if (singlePage) delete mobileHashTargets['#destaques'];

  function revealMobileHomeAnchor() {
    const target = mobileHashTargets[location.hash];
    if (mobile.matches && target) document.querySelector(target)?.scrollIntoView();
  }

  revealMobileHomeAnchor();
  addEventListener('hashchange', revealMobileHomeAnchor);

  if ('IntersectionObserver' in window) {
    const visibleSections = new Map();
    const sectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) visibleSections.set(entry.target, entry.intersectionRatio);
      const active = mobileSections.reduce((best, section) =>
        (visibleSections.get(section) ?? 0) > (visibleSections.get(best) ?? 0) ? section : best);
      for (const link of mobileLinks) {
        if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, { threshold: [0, .25, .5, .75] });

    for (const section of mobileSections) sectionObserver.observe(section);
  }
}

if (homeHero) {
  const featured = document.querySelector('.home-featured-grid');
  const featuredCards = featured.querySelectorAll('.product-card');
  const featuredControls = document.querySelectorAll('[data-featured-category]');
  const featuredAll = document.querySelector('.home-featured-all');
  for (const control of featuredControls) {
    control.addEventListener('click', () => {
      animateCollection(() => {
        const category = control.dataset.featuredCategory;
        let visible = 0;
        for (const card of featuredCards) {
          const show = category ? card.dataset.category === category : card.hasAttribute('data-home-highlight');
          card.hidden = !show;
          if (show) visible++;
        }
        for (const option of featuredControls) option.setAttribute('aria-pressed', String(option === control));
        $('home-featured-status').textContent = `${visible} ${visible === 1 ? 'doce' : 'doces'}`;
        if (!singlePage) featuredAll.href = category ? `doces.html?categoria=${encodeURIComponent(category)}#vitrine` : 'doces.html#vitrine';
      }, featured);
    });
  }
  for (const section of document.querySelectorAll('.home-campaigns')) {
    connectCampaignCarousel(section);
  }

  const collections = homeHero.querySelector('.home-collections');
  const heroCursor = homeHero.querySelector('.home-hero-cursor');

  function hideHeroCursor() {
    collections.classList.remove('has-hero-cursor');
    heroCursor?.classList.remove('is-visible');
  }

  function moveHeroCursor(event) {
    if (!heroCursor || event.pointerType !== 'mouse') return;
    heroCursor.style.left = `${event.clientX}px`;
    heroCursor.style.top = `${event.clientY}px`;
    heroCursor.classList.add('is-visible');
    collections.classList.add('has-hero-cursor');
  }

  for (const link of collections.querySelectorAll('[data-home-collection]')) {
    const showCollection = () => { homeHero.dataset.activeCollection = link.dataset.homeCollection; };
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') showCollection();
      moveHeroCursor(event);
    });
    link.addEventListener('pointermove', moveHeroCursor);
    link.addEventListener('pointerleave', hideHeroCursor);
    link.addEventListener('focus', showCollection);
  }
  collections.addEventListener('pointerleave', () => { delete homeHero.dataset.activeCollection; });
  collections.addEventListener('focusout', event => {
    if (!collections.contains(event.relatedTarget)) delete homeHero.dataset.activeCollection;
  });
  function followVitrineLink() {
    if (singlePage || (location.hash !== '#vitrine' && !new URLSearchParams(location.search).has('categoria'))) return;
    const target = new URL('doces.html', location.href);
    target.search = location.search;
    target.hash = 'vitrine';
    location.replace(target);
  }
  followVitrineLink();
  addEventListener('hashchange', followVitrineLink);
}
const announcement = document.querySelector('.announcement');
const pageScroll = document.scrollingElement;
let headerScrollAnchor = Math.max(0, scrollY);

addEventListener('scroll', () => {
  updateHeroHeader();
  const maxScroll = pageScroll.scrollHeight - pageScroll.clientHeight;
  const y = Math.max(0, Math.min(scrollY, maxScroll));
  if (y <= announcement.offsetHeight || document.querySelector('dialog[open]')) {
    siteHeader.classList.remove('is-hidden');
    headerScrollAnchor = y;
    return;
  }

  // Keep the current state through minor scroll changes, including the end of momentum scrolling.
  const hidden = siteHeader.classList.contains('is-hidden');
  headerScrollAnchor = hidden ? Math.max(headerScrollAnchor, y) : Math.min(headerScrollAnchor, y);
  if (Math.abs(y - headerScrollAnchor) < 8) return;

  siteHeader.classList.toggle('is-hidden', !hidden);
  headerScrollAnchor = y;
}, { passive: true });
await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})));document.documentElement.dataset.siteReady='true';

const menuPanel=$('menu-dialog'),menuShade=document.querySelector('.menu-shade'),menuButton=document.querySelector('.menu-toggle');
function menuPosition(){document.documentElement.style.setProperty('--menu-top',document.querySelector('.site-header').getBoundingClientRect().bottom+'px')}
function openMenuPanel(dialog){document.body.classList.add('menu-panel-open');menuPosition();menuShade.hidden=false;document.querySelector('main').inert=true;document.querySelector('.site-footer').inert=true;dialog.show();menuButton.setAttribute('aria-label','Fechar menu');requestAnimationFrame(()=>dialog.querySelector('.menu-categories :is(button,a)').focus())}
function closeMenuPanel(){document.body.classList.remove('menu-panel-open');menuShade.hidden=true;document.querySelector('main').inert=false;document.querySelector('.site-footer').inert=false;menuButton.setAttribute('aria-label','Abrir menu');menuButton.setAttribute('aria-expanded','false')}
menuPanel.addEventListener('close',closeMenuPanel);menuShade.addEventListener('click',()=>menuPanel.close());
document.addEventListener('click',e=>{if(menuPanel.open&&e.target.closest('.menu-toggle')){e.preventDefault();e.stopImmediatePropagation();menuPanel.close();menuButton.focus()}},true);
document.addEventListener('keydown',e=>{if(!menuPanel.open)return;if(e.key==='Escape'){e.preventDefault();menuPanel.close();menuButton.focus();return}if(e.key==='Tab'){const controls=[menuButton,...menuPanel.querySelectorAll('button,a[href]')].filter(e=>e.getBoundingClientRect().height>0);const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
addEventListener('resize',()=>{if(menuPanel.open)menuPosition()});
