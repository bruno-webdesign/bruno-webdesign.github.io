import '../../fidelidade-assets/demo-contact.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const classes=JSON.parse($('#ginga-data').textContent),motion=matchMedia('(prefers-reduced-motion:reduce)');
const singleRoutes = JSON.parse($('#ginga-single-routes')?.textContent ?? 'null');
const openingVideo = $('.home-video video');
if (openingVideo) {
  const syncOpeningVideo = () => {
    if (motion.matches) openingVideo.pause();
    else openingVideo.play().catch(() => {});
  };
  motion.addEventListener('change', syncOpeningVideo);
  syncOpeningVideo();
}

const spaceGallery = $('.space-gallery');
if (spaceGallery) {
  const photos = [...spaceGallery.querySelectorAll('img')];
  const previous = spaceGallery.querySelector('.space-gallery-prev');
  const next = spaceGallery.querySelector('.space-gallery-next');
  const status = spaceGallery.querySelector('[data-photo-index]');
  let index = 0;
  let pointerStart;

  function stepSpaceGallery(step) {
    const updated = Math.max(0, Math.min(index + step, photos.length - 1));
    if (updated === index) return;
    photos[index].classList.remove('is-current');
    photos[index].setAttribute('aria-hidden', 'true');
    index = updated;
    photos[index].classList.add('is-current');
    photos[index].removeAttribute('aria-hidden');
    status.textContent = `Foto ${index + 1} de ${photos.length}`;
    const focused = document.activeElement;
    previous.disabled = index === 0;
    next.disabled = index === photos.length - 1;
    if (focused === previous && previous.disabled) next.focus({preventScroll: true});
    if (focused === next && next.disabled) previous.focus({preventScroll: true});
  }

  previous.addEventListener('click', () => stepSpaceGallery(-1));
  next.addEventListener('click', () => stepSpaceGallery(1));
  spaceGallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    stepSpaceGallery(event.key === 'ArrowLeft' ? -1 : 1);
  });
  spaceGallery.addEventListener('pointerdown', event => {
    if (event.target.closest('button') || event.button !== 0) return;
    pointerStart = event.clientX;
    spaceGallery.setPointerCapture(event.pointerId);
  });
  spaceGallery.addEventListener('pointerup', event => {
    if (pointerStart === undefined) return;
    const distance = event.clientX - pointerStart;
    pointerStart = undefined;
    if (Math.abs(distance) >= 45) stepSpaceGallery(distance < 0 ? 1 : -1);
  });
  spaceGallery.addEventListener('pointercancel', () => { pointerStart = undefined; });
}

const menu=$('#menu'),menuButton=$('.menu-toggle'),header=$('nav.brand');
const menuGroups = [...menu.querySelectorAll('.menu-group > button')];
function showSubmenu(activeButton) {
  menuGroups.forEach(button => {
    const expanded = button === activeButton;
    button.setAttribute('aria-expanded', String(expanded));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !expanded;
  });
}
const sideMenu = matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
for (const button of menuGroups) {
  button.addEventListener('pointerenter', event => {
    if (sideMenu.matches && event.pointerType === 'mouse' && !menu.querySelector('.menu-submenu :focus')) showSubmenu(button);
  });
  button.addEventListener('click', event => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    showSubmenu(expanded && !(sideMenu.matches && event.detail) ? null : button);
  });
}
menu.querySelectorAll('nav > a').forEach(link => link.addEventListener('pointerenter', event => {
  if (sideMenu.matches && event.pointerType === 'mouse' && !menu.querySelector('.menu-submenu :focus')) showSubmenu();
}));
function setPageInert(inert) {
  $$('#io,.footer-newsletter,#site-footer').forEach(section => { section.inert = inert; });
}
function closeMenu(){menu.close();showSubmenu();document.body.classList.remove('menu-open');menuButton.setAttribute('aria-expanded','false');setPageInert(false);menuButton.focus({preventScroll:true});}
menuButton.addEventListener('click',()=>{if(menu.open)return closeMenu();if(searchDialog.open)closeSearch(false);menu.show();document.body.classList.add('menu-open');menuButton.setAttribute('aria-expanded','true');setPageInert(true);menu.querySelector('button,a').focus({preventScroll:true});});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(!menu.open)return;if(e.key==='Escape'){e.preventDefault();closeMenu();return;}if(e.key==='Tab'){const items=[...header.querySelectorAll('a,button'),...menu.querySelectorAll('a,button')].filter(e=>e.getBoundingClientRect().width>0),at=items.indexOf(document.activeElement);if(e.shiftKey&&at<=0){e.preventDefault();items.at(-1).focus();}else if(!e.shiftKey&&(at<0||at===items.length-1)){e.preventDefault();items[0].focus();}}});
function updateHeader(){header.classList.toggle('is-small',scrollY>20);}addEventListener('scroll',updateHeader,{passive:true});updateHeader();
let lastTrigger;function openPanel(panel,trigger){if(menu.open)closeMenu();lastTrigger=trigger;panel.showModal();panel.scrollTop=0;}
$$('.close-dialog').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$$('.panel-dialog:not(#pesquisa)').forEach(d=>d.addEventListener('close',()=>lastTrigger?.focus({preventScroll:true})));
$$('[data-school-bio]').forEach(button => button.closest('.school-person').addEventListener('click', () => {
  openPanel(document.getElementById(button.dataset.schoolBio), button);
}));
$$('[data-credits]').forEach(b=>b.addEventListener('click',()=>openPanel($('#creditos'),b)));
const searchPages=[['Início','index.html','Ginga dança adultos'],['Aulas e horários','aulas.html','turmas semana nível iniciação prática contínua'],['Modalidades','modalidades.html','dança estilo'],['Danças urbanas','urbanas.html','ritmo coreografia musicalidade'],['Contemporâneo','contemporaneo.html','chão improvisação expressão'],['Ballet adulto','ballet-adulto.html','técnica coordenação postura'],['Nossos professores','equipe.html','professores aulas danca'],['Nossos bastidores','conselho.html','equipe coordenacao recepcao planejamento gestao'],['Nosso espaço','espaco.html','estudio sala visita espaco escola'],['A escola','escola.html','Ginga escola prática'],['Primeira aula','primeira-aula.html','roupa calçado experimentar dúvidas'],['Opções e valores','opcoes-e-valores.html','preço mensalidade inscrição aula experimental nível'],['Contato','contato.html','consulta conversar']];
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const searchDialog = $('#pesquisa');
const searchToggle = $('.search-toggle');
const searchForm = $('#search-form');
const searchInput = $('#search-input');
const searchStatus = $('#search-status');
const searchResults = $('#search-results');
function clearSearchResults() {
  searchStatus.textContent = '';
  searchResults.replaceChildren();
}
searchForm.addEventListener('submit', event => {
  event.preventDefault();
  clearSearchResults();
  const term = normalize(searchInput.value.trim());
  if (!term) {
    searchStatus.textContent = 'Digite um termo para buscar.';
    searchInput.focus();
    return;
  }
  const found = searchPages.filter(([title, , keywords]) => normalize(title + ' ' + keywords).includes(term));
  searchStatus.textContent = found.length
    ? `${found.length} ${found.length === 1 ? 'página encontrada' : 'páginas encontradas'}`
    : 'Nenhuma página encontrada. Tente o nome de uma modalidade.';
  for (const [title, url] of found) {
    const link = document.createElement('a');
    link.textContent = title;
    const target = singleRoutes?.[url];
    link.href = target ? '#' + target : url;
    if (target) {
      if (document.getElementById(target)?.matches('dialog[data-single-managed]')) {
        link.dataset.singleOpen = target;
        link.setAttribute('aria-haspopup', 'dialog');
        link.setAttribute('aria-controls', target);
      }
      link.addEventListener('click', () => closeSearch());
    }
    searchResults.append(link);
  }
});
searchInput.addEventListener('input', clearSearchResults);
function closeSearch(restoreFocus = true) {
  searchDialog.close();
  searchToggle.setAttribute('aria-expanded', 'false');
  setPageInert(false);
  if (restoreFocus) searchToggle.focus({preventScroll: true});
}
document.addEventListener('keydown', event => {
  if (!searchDialog.open || event.key !== 'Escape') return;
  event.preventDefault();
  closeSearch();
});
searchToggle.addEventListener('click', () => {
  if (searchDialog.open) {
    closeSearch();
    return;
  }
  if (menu.open) closeMenu();
  searchForm.reset();
  clearSearchResults();
  searchDialog.show();
  searchDialog.scrollTop = 0;
  searchToggle.setAttribute('aria-expanded', 'true');
  setPageInert(true);
  searchInput.focus({preventScroll: true});
});

const consult=$('#consulta'),form=$('#consult-form'),formBox=$('.consult-form'),review=$('#consult-review'),error=$('#form-error');
const consultTitle = $('#consult-title');
const consultIntro = formBox.querySelector('h2 + p');
const consultEyebrow = formBox.querySelector('.eyebrow');
const consultSubmit = form.querySelector('button[type="submit"]');
const generalConsultCopy = [consultTitle.textContent, consultIntro.textContent, consultSubmit.textContent];
let requestedSlot;
function scrollConsultTop() {
  (consult.querySelector('.single-dialog-body') ?? consult).scrollTop = 0;
}
function showForm(){formBox.hidden=false;if(review){review.hidden=true;$('#copy-status').textContent='';}scrollConsultTop();}
function fillSlot(slot) {
  form.elements.interesse.value = slot.style;
  form.elements.horario.value = `${slot.day}, ${slot.time}`;
}
function prepareConsult(slot) {
  if (requestedSlot && !slot) form.reset();
  requestedSlot = slot;
  const copy = slot ? ['Consultar disponibilidade', 'Preencha seus dados para revisar a consulta.', 'Revisar a consulta'] : generalConsultCopy;
  [consultTitle.textContent, consultIntro.textContent, consultSubmit.textContent] = copy;
  consultEyebrow.hidden = Boolean(slot);
  form.elements.interesse.disabled = Boolean(slot);
  form.elements.horario.readOnly = Boolean(slot);
  if (slot) fillSlot(slot);
  error.hidden = true;
  form.elements.nome.removeAttribute('aria-invalid');
  showForm();
}
function openConsult(trigger, slot) {
  prepareConsult(slot);
  openPanel(consult, trigger);
}
$$('[data-consult]:not([data-single-open])').forEach(b=>b.addEventListener('click',()=>openConsult(b)));
$$('[data-consult-slot]:not([data-single-open])').forEach(b=>b.addEventListener('click',()=>openConsult(b,classes.find(c=>c.id===Number(b.dataset.consultSlot)))));
if (singleRoutes) {
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-single-open="consulta"]');
    if (trigger) prepareConsult(classes.find(slot => slot.id === Number(trigger.dataset.consultSlot)));
    if (event.target.closest('[data-ginga-faq]')) {
      requestAnimationFrame(() => {
        const faq = $('#primeira-aula[open] #first-class-faq-title');
        if (faq) faq.closest('.single-dialog-body').scrollBy({
          top: faq.getBoundingClientRect().top - faq.closest('.single-dialog-body').getBoundingClientRect().top - 16,
          behavior: 'instant',
        });
      });
    }
  }, {capture: true});
}
form.noValidate = true;
form.addEventListener('submit', event => {
  event.preventDefault();
  const name = form.elements.nome.value.trim();
  if (name.length < 2) {
    error.hidden = false;
    form.elements.nome.setAttribute('aria-invalid', 'true');
    form.elements.nome.focus();
    return;
  }
  error.hidden = true;
  form.elements.nome.removeAttribute('aria-invalid');
  const fields = new FormData(form);
  const question = fields.get('mensagem').trim();
  const details = [
    `Nome: ${name}`,
    `Modalidade: ${requestedSlot?.style ?? fields.get('interesse')}`,
    ...(requestedSlot ? [`Nível: ${requestedSlot.level}`] : []),
    `Experiência: ${fields.get('experiencia')}`,
    `Horário de interesse: ${fields.get('horario').trim() || 'Em aberto'}`,
    `Dúvidas: ${question || 'Ainda não informadas'}`,
  ];
  $('#consult-summary').textContent = ['Consulta de aula · Ginga', ...details].join('\n');
  formBox.hidden = true;
  review.hidden = false;
  $('#review-title').tabIndex = -1;
  scrollConsultTop();
  $('#review-title').focus({preventScroll: true});
});
form.elements.nome.addEventListener('input',()=>{error.hidden=true;form.elements.nome.removeAttribute('aria-invalid');});
if (review) {
  $('#edit-consult').addEventListener('click',()=>{showForm();form.elements.nome.focus({preventScroll:true});});
  $('#reset-consult').addEventListener('click',()=>{form.reset();showForm();error.hidden=true;form.elements.nome.removeAttribute('aria-invalid');form.elements.nome.focus({preventScroll:true});});
  $('#copy-consult').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#consult-summary').textContent);$('#copy-status').textContent='Resumo copiado. Nenhuma mensagem foi enviada.';}catch{$('#copy-status').textContent='Não foi possível copiar automaticamente. Selecione o resumo para copiar.';}});
}

const schedule = $('#schedule');
if (schedule) {
 const filterGroups = $$('.filter-group').map(section => {
   const inputs = [...section.querySelectorAll('input[type="radio"]')];
   const summary = section.querySelector('summary');
   return {
     key: inputs[0].name.slice('filter-'.length),
     title: summary.textContent.trim(),
     summary,
     inputs,
     initial: inputs.find(input => input.defaultChecked),
   };
 });
 const selections = $('#db-selections');
 const selectionList = $('#db-selections-list');

 function filter() {
   const active = filterGroups.flatMap(group => {
     const selected = group.inputs.find(input => input.checked);
     return selected && selected !== group.initial ? [{ group, value: selected.value }] : [];
   });
   const visible = [];
   for (const row of schedule.querySelectorAll('[data-slot]')) {
     row.hidden = !active.every(({ group, value }) => row.dataset[group.key] === value);
     if (!row.hidden) visible.push(row);
   }
   for (const heading of schedule.querySelectorAll('[data-day-heading]')) {
     heading.hidden = !visible.some(row => row.dataset.day === heading.dataset.dayHeading);
   }
   const count = visible.length;
   $('#schedule-count').textContent = count + (count === 1 ? ' aula neste filtro' : ' aulas neste filtro');
   $('#no-classes').hidden = count > 0;
   selections.hidden = !active.length;
   selectionList.replaceChildren(...active.map(({ group, value }) => {
     const pill = document.createElement('span');
     pill.className = 'db-pill';
     const label = document.createElement('span');
     label.className = 'db-pill-text';
     label.textContent = group.title + ': ' + value;
     const remove = document.createElement('button');
     remove.type = 'button';
     remove.textContent = '×';
     remove.setAttribute('aria-label', 'Remover filtro ' + label.textContent);
     remove.addEventListener('click', () => {
       group.initial.checked = true;
       filter();
       group.summary.focus({ preventScroll: true });
     });
     pill.append(label, remove);
     return pill;
   }));
 }

 filterGroups.forEach(group => group.inputs.forEach(input => input.addEventListener('change', filter)));
 $('#clear-filters').addEventListener('click', () => {
   filterGroups.forEach(group => { group.initial.checked = true; });
   filter();
   filterGroups[0].summary.focus({ preventScroll: true });
 });
 const viewButtons = $$('.view-mode button');
 viewButtons.forEach(button => button.addEventListener('click', () => {
   schedule.classList.toggle('is-list', button.dataset.view === 'list');
   viewButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
 }));

 const weekButton = $('.schedule-week');
 const dateInput = $('.schedule-date input');
 const dateLabel = $('.schedule-date-label');
 const weekdays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
 const scheduleRows = [...schedule.querySelectorAll('[data-slot]')];
 const dayGroups = new Map([...schedule.querySelectorAll('[data-day-heading]')].map(heading => {
   const day = heading.dataset.dayHeading;
   return [day, [heading, ...scheduleRows.filter(row => row.dataset.day === day)]];
 }));
 const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });

 function showWeek() {
   const selected = dateInput.value;
   const start = selected ? new Date(selected + 'T12:00:00') : new Date();
   weekButton.setAttribute('aria-pressed', String(!selected));
   dateLabel.textContent = selected ? start.toLocaleDateString('pt-BR') : 'Escolher data';

   for (let offset = 0; offset < 7; offset++) {
     const date = new Date(start);
     date.setDate(start.getDate() + offset);
     const day = weekdays[date.getDay()];
     const group = dayGroups.get(day);
     if (!group) continue;
     group[0].querySelector('.current-day').textContent = `${day}, ${shortDate.format(date)}`;
     schedule.append(...group);
   }
 }

 dateInput.addEventListener('change', showWeek);
 weekButton.addEventListener('click', () => {
   dateInput.value = '';
   showWeek();
 });
 showWeek();
 filter();
}
$$('[data-modality]').forEach(button => button.addEventListener('click', () => {
  const modality = button.dataset.modality;
  $$('[data-modality]').forEach(option => {
    option.closest('li').classList.toggle('active', option === button);
    if (option.hasAttribute('aria-pressed')) option.setAttribute('aria-pressed', String(option === button));
  });
  $('#modality-cards').querySelectorAll('.grid-item').forEach(card => {
    const link = card.querySelector('a');
    const key = link.dataset.modalityCard ?? link.getAttribute('href').split('.')[0];
    card.hidden = modality !== 'todas' && key !== modality;
  });
}));

const carousel=$('.ginga-carousel');if(carousel){
 const track=$('.ginga-carousel-track'),originals=[...track.children],dots=$$('[data-slide]');let current=0,drag=null,suppressClick=false;
 const prev=originals.at(-1).cloneNode(true),next=originals[0].cloneNode(true);[prev,next].forEach(e=>{e.setAttribute('aria-hidden','true');e.inert=true;});track.prepend(prev);track.append(next);
 track.querySelectorAll('img,a').forEach(e=>e.draggable=false);carousel.addEventListener('dragstart',e=>e.preventDefault());
 function slideOffset(index) {
   const cell = originals[0].getBoundingClientRect().width;
   const step = originals[1].getBoundingClientRect().left - originals[0].getBoundingClientRect().left;
   return (carousel.getBoundingClientRect().width - cell) / 2 - (index + 1) * step;
 }
 function position(animate = true) {
   track.style.transition = animate && !motion.matches ? '' : 'none';
   track.style.transform = `translateX(${slideOffset(current)}px)`;
   dots.forEach((button, index) => button.setAttribute('aria-pressed', String(index === ((current + originals.length) % originals.length))));
 }
 function settle(){if(current<0||current>=originals.length){current=(current+originals.length)%originals.length;position(false);}}
 function go(delta){settle();current+=delta;position();if(motion.matches)settle();}
 track.addEventListener('transitionend', event => {
   if (event.target === track && event.propertyName === 'transform') settle();
 });
 $('.carousel-prev').addEventListener('click',()=>go(-1));$('.carousel-next').addEventListener('click',()=>go(1));dots.forEach(b=>b.addEventListener('click',()=>{current=Number(b.dataset.slide);position();}));
 carousel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1);}if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}});
 carousel.addEventListener('pointerdown', event => {
   if (!event.isPrimary || event.button !== 0) return;
   suppressClick = false;
   if (event.target.closest('button')) return;
   drag = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: null };
 });
 carousel.addEventListener('pointermove', event => {
   if (event.pointerId !== drag?.id) return;
   const dx = event.clientX - drag.x;
   if (drag.offset === null) {
     if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(event.clientY - drag.y)) return;
     settle();
     drag.offset = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
     drag.min = slideOffset(current + 1);
     drag.max = slideOffset(current - 1);
     track.style.transition = 'none';
     carousel.setPointerCapture(event.pointerId);
     carousel.classList.add('is-dragging');
   }
   const offset = Math.min(drag.max, Math.max(drag.min, drag.offset + dx));
   track.style.transform = `translateX(${offset}px)`;
 });
 function finishDrag(event) {
   if (event.pointerId !== drag?.id) return;
   const moved = drag.offset !== null;
   const dx = event.clientX - drag.x;
   drag = null;
   if (!moved) return;
   carousel.classList.remove('is-dragging');
   if (event.type === 'pointerup') {
     suppressClick = true;
     if (Math.abs(dx) >= 40) {
       go(dx < 0 ? 1 : -1);
       return;
     }
   }
   position();
 }
 for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
   carousel.addEventListener(event, finishDrag);
 }
 carousel.addEventListener('pointerleave', event => {
   if (event.pointerId === drag?.id && drag.offset === null) drag = null;
 });
 carousel.addEventListener('click', event => {
   if (!suppressClick || !event.detail) return;
   event.preventDefault();
   event.stopPropagation();
   suppressClick = false;
 }, true);
 function refreshCarousel() {
   drag = null;
   carousel.classList.remove('is-dragging');
   settle();
   position(false);
 }
 addEventListener('resize', refreshCarousel);
 motion.addEventListener('change', refreshCarousel);
 position(false);
 await document.fonts.ready;
 refreshCarousel();
}
if(new URLSearchParams(location.search).has('captura')){$$('img').forEach(i=>i.loading='eager');await Promise.all($$('img').map(i=>i.decode().catch(()=>{})));}
await document.fonts.ready;document.documentElement.dataset.ready='true';
