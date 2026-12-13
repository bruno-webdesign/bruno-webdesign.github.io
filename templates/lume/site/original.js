const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],reduced=matchMedia('(prefers-reduced-motion:reduce)'),items=JSON.parse($('#lume-items').textContent);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const overlay=$('#lume-menu'),header=$('header.header'),opener=header.querySelector('.header__menu-toggle'),closer=overlay.querySelector('.header__menu-toggle');let closing=null;
const singlePage = document.documentElement.dataset.singlePage === 'lume';
function openMenu(){clearTimeout(closing);overlay.inert=false;overlay.setAttribute('aria-hidden','false');overlay.dataset.navHidden='false';overlay.querySelector('.header__nav').setAttribute('aria-hidden','false');opener.setAttribute('aria-expanded','true');$('main').inert=true;$('footer').inert=true;header.inert=true;document.body.style.overflow='hidden';closer.focus({preventScroll:true})}
function restorePageAfterMenu() {
  $('main').inert = false;
  $('footer').inert = false;
  header.inert = false;
  opener.focus({preventScroll: true});
}

function closeMenu(onClosed) {
  const holdingForNavigation = Boolean(onClosed) && !reduced.matches;
  overlay.classList.toggle('is-routing', holdingForNavigation);
  overlay.dataset.navHidden = 'true';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.querySelector('.header__nav').setAttribute('aria-hidden', 'true');
  overlay.inert = true;
  opener.setAttribute('aria-expanded', 'false');
  if (!holdingForNavigation) restorePageAfterMenu();
  closing = setTimeout(() => {
    if (!holdingForNavigation) document.body.style.overflow = '';
    onClosed?.();
  }, reduced.matches ? 0 : holdingForNavigation ? 1000 : 1500);
}

addEventListener('pageshow', event => {
  if (!event.persisted || !overlay.classList.contains('is-routing')) return;
  overlay.style.transition = 'none';
  overlay.classList.remove('is-routing');
  overlay.getBoundingClientRect();
  overlay.style.transition = '';
  document.body.style.overflow = '';
  restorePageAfterMenu();
});
opener.addEventListener('click',openMenu);closer.addEventListener('click',()=>closeMenu());overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeMenu()}if(e.key==='Tab'){const controls=[...overlay.querySelectorAll('a,button')].filter(x=>x.getBoundingClientRect().width>0);if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus()}}});
for (const link of overlay.querySelectorAll('.header__nav a.nav__link')) {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (singlePage && link.getAttribute('href')?.startsWith('#')) return;
    event.preventDefault();

    const destination = new URL(link.href);
    const samePage = destination.pathname === location.pathname
      || (document.body.classList.contains('page--home') && destination.pathname === location.pathname + 'index.html');
    if (samePage) {
      window.scrollTo({top: 0, behavior: 'instant'});
      closeMenu();
      return;
    }
    closeMenu(() => {
      if (!reduced.matches) {
        try { sessionStorage.setItem('lume-menu-arrival', destination.href); } catch {}
      }
      location.assign(destination.href);
    });
  });
}
if (singlePage) overlay.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (overlay.dataset.navHidden === 'false') closeMenu();
  document.body.style.overflow = '';
});
if (singlePage) {
  const projectGallery = $('#luz-de-janela [data-single-gallery]');
  projectGallery?.addEventListener('click', event => {
    if (!event.target.closest('[data-single-thumb]')) return;
    projectGallery.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
  });
}
if (document.body.classList.contains('page--home')) {
  const updateHeader = () => document.body.classList.toggle('has-scrolled', scrollY > 0);
  addEventListener('scroll', updateHeader, {passive: true});
  updateHeader();
}
const projectHero = $('.lume-project-hero');
const newsletter = $('.lume-newsletter-form');
newsletter?.addEventListener('submit', event => {
  event.preventDefault();
  $('.lume-newsletter-status').textContent = 'As inscrições ainda não estão abertas.';
});
const footerTime = $('.lume-footer-time');
if (footerTime) {
  const clock = new Intl.DateTimeFormat('pt-BR', {timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit'});
  const updateClock = () => { footerTime.dateTime = clock.format(new Date()); footerTime.textContent = footerTime.dateTime; };
  updateClock();
  setInterval(updateClock, 15000);
}
const instagramHandle = $('.lume-instagram-handle');
overlay.querySelector('a[href="#lume-instagram"]')?.addEventListener('click', () => closeMenu());
if (instagramHandle) {
  const preview = $('#lume-instagram-preview');
  const placePreview = (x, y) => {
    preview.style.left = `${Math.max(57, Math.min(innerWidth - 57, x))}px`;
    preview.style.top = `${Math.max(57, Math.min(innerHeight - 57, y))}px`;
  };
  const togglePreview = open => {
    preview.classList.toggle('is-visible', open);
    instagramHandle.setAttribute('aria-expanded', String(open));
  };
  instagramHandle.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    placePreview(event.clientX, event.clientY);
    togglePreview(true);
  });
  instagramHandle.addEventListener('pointerleave', () => togglePreview(false));
  instagramHandle.addEventListener('click', event => {
    if (event.pointerType === 'mouse' && instagramHandle.matches(':hover')) return;
    const box = instagramHandle.getBoundingClientRect();
    placePreview(box.left + box.width / 2, box.top - 60);
    togglePreview(!preview.classList.contains('is-visible'));
  });
  instagramHandle.addEventListener('blur', () => togglePreview(false));
  instagramHandle.addEventListener('keydown', event => {
    if (event.key === 'Escape') togglePreview(false);
  });
}
for(const im of $$('.lume-main-image')){if(im.complete)im.classList.add('image-ready');else im.addEventListener('load',()=>im.classList.add('image-ready'),{once:true})}
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('animated');observer.unobserve(e.target)}}),{threshold:.12});$$('.project-content__description,.footer,.lume-project-page .project-navbar').forEach(e=>observer.observe(e));
const newsMarkers = $$('.lume-news-grid > article:nth-child(odd)');
if (newsMarkers.length) {
  const markerObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('news-marker-pending', 'news-marker-revealed');
      markerObserver.unobserve(entry.target);
    }
  });
  for (const article of newsMarkers) {
    article.classList.add('news-marker-pending');
    markerObserver.observe(article);
  }
}
const listing = $('.project-listing');
if (listing) {
  const filterBar = $('.project-filter');
  const filterToggle = $('.project-filter__toggle');
  const options = $$('.lume-filter-option');
  const buttons = $$('button[data-category]');
  const all = [...listing.children];
  const seal = $('.roundel');
  const breakpoint = matchMedia('(max-width:1019px)');
  let filterOpen = false;
  let category = '';
  let unfilteredGap = 0;

  function firstPhotoGap() {
    const filterBottom = filterBar.getBoundingClientRect().bottom;
    const photos = listing.querySelectorAll('.project-listing__item-image');
    return Math.min(...Array.from(photos, photo => photo.getBoundingClientRect().top)) - filterBottom;
  }

  function alignFilteredGallery() {
    if (!category) return;
    const gap = firstPhotoGap();
    if (!Number.isFinite(gap)) return;
    const offset = Number.parseFloat(listing.style.marginBlockStart) || 0;
    const adjustment = unfilteredGap - gap;
    if (Math.abs(adjustment) > .1) listing.style.marginBlockStart = `${offset + adjustment}px`;
  }

  function filterLayout() {
    filterToggle.setAttribute('aria-hidden', String(!breakpoint.matches));
    filterToggle.closest('li').setAttribute('aria-hidden', String(!breakpoint.matches));
    options.forEach(option => option.setAttribute('aria-hidden', String(breakpoint.matches && !filterOpen)));
    filterToggle.setAttribute('aria-expanded', String(filterOpen));
    const text = filterOpen ? 'Fechar filtros' : 'Filtrar trabalhos';
    filterToggle.querySelector('span').textContent = text;
    filterToggle.querySelector('span').dataset.title = text;
    alignFilteredGallery();
  }

  function filter(value) {
    if (!category) unfilteredGap = firstPhotoGap();
    category = category === value ? '' : value;
    buttons.forEach(button => {
      const active = button.dataset.category === category;
      button.setAttribute('aria-checked', String(active));
      button.setAttribute('aria-pressed', String(active));
    });
    const visible = all.filter(item => !category || item.dataset.category === category);
    listing.classList.toggle('is-filtered', Boolean(category));
    listing.replaceChildren(...visible);
    $('#lume-count').textContent = visible.length + (visible.length === 1 ? ' imagem' : ' imagens');
    seal.toggleAttribute('hidden', Boolean(category));
    listing.style.marginBlockStart = '';
    alignFilteredGallery();
  }

  buttons.forEach(button => button.addEventListener('click', () => filter(button.dataset.category)));
  filterToggle.addEventListener('click', () => {
    filterOpen = !filterOpen;
    filterLayout();
  });
  breakpoint.addEventListener('change', filterLayout);
  const galleryResize = new ResizeObserver(alignFilteredGallery);
  galleryResize.observe(listing);
  galleryResize.observe(filterBar);
  filterLayout();
}
$('#scroll-down')?.addEventListener('click', () => {
  const gallery = $('#imagem');
  const behavior = reduced.matches ? 'instant' : 'smooth';
  if (projectHero) {
    const top = Math.ceil(scrollY + gallery.getBoundingClientRect().top) + 1;
    window.scrollTo({top, behavior});
    return;
  }
  gallery.scrollIntoView({behavior});
});
for (const link of $$('[data-share-param]')) {
  const sharePage = new URL(location.pathname, location.origin);
  const destination = new URL(link.href);
  destination.searchParams.set(link.dataset.shareParam, sharePage.href);
  link.href = destination.href;
}
const relatedTrack = $('#lume-related-track');
if (relatedTrack) {
  const controls = $('.lume-related-controls');
  const [previous, next] = controls.querySelectorAll('[data-related-step]');
  const updateControls = () => {
    const end = relatedTrack.scrollWidth - relatedTrack.clientWidth;
    controls.hidden = end <= 1;
    previous.disabled = relatedTrack.scrollLeft <= 1;
    next.disabled = relatedTrack.scrollLeft >= end - 1;
  };
  const move = direction => {
    const [first, second] = relatedTrack.children;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    relatedTrack.scrollBy({left: direction * step, behavior: reduced.matches ? 'instant' : 'smooth'});
  };
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  relatedTrack.addEventListener('keydown', event => {
    if (event.target !== relatedTrack || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  relatedTrack.addEventListener('scroll', updateControls, {passive: true});
  new ResizeObserver(updateControls).observe(relatedTrack);
  updateControls();
}
const heroFilm=$('.lume-banner-film');if(heroFilm){function filmMode(){if(reduced.matches)heroFilm.pause();else heroFilm.play().catch(()=>{})}const videoObserver=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&!reduced.matches)heroFilm.play().catch(()=>{});else heroFilm.pause()});videoObserver.observe(heroFilm);reduced.addEventListener('change',filmMode);filmMode()}
function modal(id,title,html){
  const managed = document.getElementById(id);
  if (managed?.hasAttribute('data-single-managed')) {
    managed.querySelector('.single-dialog-body').insertAdjacentHTML('afterbegin', html);
    managed.querySelector('h2').tabIndex = -1;
    return managed;
  }
  const d=document.createElement('dialog');d.id=id;d.className='lume-dialog';d.setAttribute('aria-labelledby',id+'-title');d.innerHTML='<div class="lume-dialog-head"><h2 id="'+id+'-title" tabindex="-1">'+title+'</h2><button class="lume-dialog-close" aria-label="Fechar janela">×</button></div><div class="lume-dialog-content">'+html+'</div>';document.body.append(d);d.querySelector('.lume-dialog-close').addEventListener('click',()=>d.close());return d
}
const generatedEditorialNote = $('[data-generated-editorial-note]')?.textContent;
const credits=modal('lume-credits','Imagens e créditos','<p>Imagens ilustrativas licenciadas pelo Pexels, sem representar clientes, equipe ou trabalhos realizados pela Lume.</p>'+(listing ? '<p>Sete imagens adicionais da galeria foram geradas para este estudo.</p>' : '')+(generatedEditorialNote ? '<p>'+esc(generatedEditorialNote)+'</p>' : '')+'<ul class="lume-credits-list">'+items.map(p=>'<li><a href="'+p.source+'" target="_blank" rel="noopener">'+esc(p.title)+' — '+esc(p.credit)+'</a></li>').join('')+'</ul><a href="https://www.pexels.com/license/" target="_blank" rel="noopener">Licença das imagens</a>');$$('[data-credits]').forEach(b=>b.addEventListener('click',()=>credits.showModal()));
const consultation=modal('lume-consult','Vamos falar da produção','<p>Conte a ideia, os formatos de que precisa e quando pretende produzir.</p><form class="lume-consult-form"><label class="lume-wide">Como podemos chamar você?<input name="nome" required maxlength="90" autocomplete="given-name" placeholder="Seu nome"></label><label>O que você precisa?<select name="interesse"><option>Retratos</option><option>Editorial ou campanha</option><option>Filme curto</option><option>Foto e filme</option></select></label><label>Quando pretende produzir?<input name="prazo" maxlength="150" placeholder="Data ou período, se souber"></label><label class="lume-wide">Onde as imagens vão aparecer?<input name="uso" maxlength="200" placeholder="Ex.: site, campanha, redes sociais"></label><label class="lume-wide">Conte um pouco da ideia<textarea name="observacoes" maxlength="1400" placeholder="Escreva com as suas palavras."></textarea></label><p class="lume-form-note lume-wide">Demonstração local. Você prepara um resumo para copiar; nenhuma mensagem é enviada.</p><button class="lume-btn lume-wide" type="submit">Preparar resumo</button></form><section class="lume-summary" hidden><h3>Seu briefing</h3><label for="lume-summary">Resumo para a conversa</label><textarea id="lume-summary" readonly></textarea><div class="lume-summary-actions"><button class="lume-btn" id="lume-copy">Copiar resumo</button><button class="lume-btn" id="lume-edit">Editar</button><button class="lume-btn" id="lume-reset">Limpar e recomeçar</button></div><p id="lume-copy-status" role="status"></p></section>');
const form=consultation.querySelector('form'),summary=consultation.querySelector('.lume-summary'),nameField=form.elements.nome;function frameDialog(){(consultation.querySelector('.single-dialog-body') ?? consultation).scrollTo({top:0,behavior:'instant'});consultation.querySelector('h2').focus({preventScroll:true})}function edit(){form.hidden=false;summary.hidden=true;frameDialog()}
if (singlePage) consultation.addEventListener('beforetoggle', event => {
  if (event.newState !== 'open') return;
  form.hidden = false;
  summary.hidden = true;
});
$$('[data-consult]').forEach(b=>b.addEventListener('click',()=>{if(overlay.dataset.navHidden==='false'){closeMenu();clearTimeout(closing);document.body.style.overflow=''}edit();consultation.showModal();frameDialog()}));nameField.addEventListener('input',()=>nameField.setCustomValidity(''));
const fieldNames={nome:'Nome',interesse:'Produção',prazo:'Período',uso:'Uso das imagens',observacoes:'Ideia'};form.addEventListener('submit',e=>{e.preventDefault();if(nameField.value.trim().length<2){nameField.setCustomValidity('Informe como podemos chamar você.');nameField.reportValidity();return}$('#lume-summary').value='Briefing — Lume Foto & Filme\n\n'+[...new FormData(form)].filter(([,v])=>String(v).trim()).map(([k,v])=>fieldNames[k]+': '+String(v).trim()).join('\n')+'\n\nDemonstração local. Nenhuma mensagem foi enviada.';form.hidden=true;summary.hidden=false;$('#lume-copy-status').textContent='';frameDialog()});$('#lume-edit').addEventListener('click',edit);$('#lume-reset').addEventListener('click',()=>{form.reset();nameField.setCustomValidity('');$('#lume-summary').value='';$('#lume-copy-status').textContent='';edit()});$('#lume-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#lume-summary').value);$('#lume-copy-status').textContent='Resumo copiado. Nenhuma mensagem foi enviada.'}catch{$('#lume-summary').focus();$('#lume-summary').select();$('#lume-copy-status').textContent='O resumo está selecionado para você copiar.'}});
if(document.body.classList.contains('page--home')){let seen=false;try{seen=sessionStorage.getItem('lume-reference-intro')==='seen'}catch{}if(!seen&&!reduced.matches){const intro=document.createElement('div');intro.className='lume-intro';intro.setAttribute('aria-label','Filme de apresentação');intro.innerHTML='<video muted playsinline preload="metadata" poster="../../setores-v1/assets/lume-filme.jpg?v=2"><source src="../../setores-v1/assets/lume-filme.mp4" type="video/mp4"></video><div class="lume-intro-content"><p>Fotografia e filme</p>'+header.querySelector('.header__logo .logo').outerHTML+'</div><button>Pular introdução</button>';document.body.append(intro);const v=intro.querySelector('video');function closeIntro(){v.pause();intro.hidden=true;try{sessionStorage.setItem('lume-reference-intro','seen')}catch{}}intro.querySelector('button').addEventListener('click',closeIntro);v.addEventListener('ended',closeIntro);v.addEventListener('error',closeIntro);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!intro.hidden)closeIntro()});reduced.addEventListener('change',e=>{if(e.matches)closeIntro()});v.muted=true;v.play().catch(closeIntro)}}
document.documentElement.dataset.originalReady='true';
