const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav'),header=document.querySelector('.site-header'),photoDialog=document.querySelector('.photo-dialog');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const heroVideo = document.querySelector('.home-hero .hero-video');
if (heroVideo) {
  function syncVideoMotion() {
    if (reduced.matches) {
      if (heroVideo.hasAttribute('src')) {
        heroVideo.pause();
        heroVideo.removeAttribute('src');
        heroVideo.load();
      }
    } else {
      heroVideo.src = heroVideo.dataset.src;
    }
  }

  reduced.addEventListener('change', syncVideoMotion);
  syncVideoMotion();
}

function syncMenu(){const open=menu?.getAttribute('aria-expanded')==='true';document.body.classList.toggle('menu-open',open);document.body.style.overflow=open||photoDialog?.open?'hidden':'';document.querySelector('main').inert=open;document.querySelector('.site-footer').inert=open;if(open)nav.querySelector('a')?.focus()}
if(menu)new MutationObserver(syncMenu).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
addEventListener('resize',()=>{if(innerWidth>800&&menu?.getAttribute('aria-expanded')==='true')menu.click()});
nav?.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const all=[...nav.querySelectorAll('a,input,button')].filter(x=>x.getBoundingClientRect().width>0);if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();menu.focus()}else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();menu.focus()}});
function scrollHeader(){header?.classList.toggle('scrolled',scrollY>40)}addEventListener('scroll',scrollHeader,{passive:true});scrollHeader();
function normalizeSearch(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function bindSearch(input, results, empty) {
  const links = [...results.querySelectorAll('a')];

  input.addEventListener('input', () => {
    const query = normalizeSearch(input.value.trim());
    links.forEach((link) => { link.hidden = !normalizeSearch(link.textContent).includes(query); });
    const hasMatches = links.some((link) => !link.hidden);
    results.hidden = !query;
    empty.hidden = !query || hasMatches;
  });
}

const mobileSearch = document.querySelector('#menu-search');
if (mobileSearch) {
  const results = nav.querySelector('.menu-results');
  const empty = nav.querySelector('.menu-empty');
  bindSearch(mobileSearch, results, empty);

  const searchLink = header?.querySelector('.nav-search');
  if (searchLink) {
    const search = document.createElement('div');
    search.className = 'header-search';
    search.setAttribute('role', 'search');
    search.setAttribute('aria-label', mobileSearch.placeholder);

    const field = document.createElement('div');
    field.className = 'header-search-field';
    const input = mobileSearch.cloneNode();
    input.id = 'header-search';
    input.setAttribute('aria-label', mobileSearch.placeholder);
    field.append(input);

    const matches = results.cloneNode(true);
    const noMatches = empty.cloneNode(true);
    const dropdown = document.createElement('div');
    dropdown.className = 'header-search-results';
    dropdown.append(matches, noMatches);

    searchLink.before(search);
    search.append(searchLink, field, dropdown);
    bindSearch(input, matches, noMatches);
  }
}
if(photoDialog){
 const data=JSON.parse(document.querySelector('#gallery-data').textContent),initial=photoDialog.querySelector('.photo-main>img'),count=photoDialog.querySelector('.photo-count'),thumbs=[...photoDialog.querySelectorAll('[data-photo]')],main=photoDialog.querySelector('.photo-main');
 const viewport=document.createElement('div'),track=document.createElement('div');viewport.className='photo-viewport';track.className='photo-track';viewport.append(track);initial.replaceWith(viewport);
 [data.at(-1),...data,data[0]].forEach((p,i)=>{const img=document.createElement('img');img.src=p.src;img.alt=p.alt;img.draggable=false;if(i===0||i===data.length+1)img.setAttribute('aria-hidden','true');track.append(img)});
 let current=0,position=1,opener=null,pointer=null;
 function place(animate){track.classList.toggle('is-instant',!animate||reduced.matches);track.style.transform='translateX('+(-position*100)+'%)'}
 function describe(){count.textContent='('+String(current+1)+' / '+data.length+')';thumbs.forEach((b,n)=>b.setAttribute('aria-current',String(n===current)));[...track.children].forEach((img,n)=>img.setAttribute('aria-hidden',String(n!==current+1)))}
 function settle(){if(position===0||position===data.length+1){position=current+1;place(false)}}
 function show(i,animate=true){settle();void track.offsetWidth;const next=(i+data.length)%data.length;position=i===current+1?position+1:i===current-1?position-1:next+1;current=next;describe();place(animate);if(reduced.matches||!animate)settle()}
 track.addEventListener('transitionend',e=>{if(e.propertyName==='transform')settle()});
 document.querySelectorAll('[data-gallery-index]').forEach(b=>b.addEventListener('click',()=>{opener=b;current=Number(b.dataset.galleryIndex);position=current+1;describe();place(false);photoDialog.showModal();document.body.style.overflow='hidden';photoDialog.querySelector('.photo-close').focus()}));
 photoDialog.querySelector('.photo-close').addEventListener('click',()=>photoDialog.close());photoDialog.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus({preventScroll:true})});photoDialog.querySelector('.photo-prev').addEventListener('click',()=>show(current-1));photoDialog.querySelector('.photo-next').addEventListener('click',()=>show(current+1));thumbs.forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.photo))));
 photoDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}});
 main.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0||e.target.closest('button,a,input,select,textarea'))return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};main.setPointerCapture(e.pointerId)});
 main.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(main.hasPointerCapture(e.pointerId))main.releasePointerCapture(e.pointerId);if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1))});main.addEventListener('pointercancel',()=>pointer=null);
 reduced.addEventListener('change',()=>{place(false);settle()});describe();place(false)
}

const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=iso(new Date()),nowMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),days=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000),fmt=s=>new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(s+'T12:00:00'));
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const dayFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });
const sampleRateFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

function sampleNight(date, baseRate) {
  const day = date.getDate();
  if (day === 23) return { type: 'checkout', description: 'Só check-out' };
  if (day === 24) return { type: 'unavailable', description: 'Data indisponível' };

  const weekend = date.getDay() === 5 || date.getDay() === 6;
  const discounted = day === 6 || day === 16;
  const amount = Math.round(baseRate * (weekend ? 1.2 : 1) * (discounted ? 0.9 : 1));
  return {
    type: discounted ? 'discount' : '',
    description: discounted ? 'Desconto' : '',
    rate: sampleRateFormatter.format(amount),
  };
}

document.querySelectorAll('.preference-calendar').forEach(root => {
  const start = document.getElementById(root.dataset.start);
  const end = document.getElementById(root.dataset.end);
  if (!start || !end) return;

  const months = root.querySelector('.calendar-months');
  const status = root.querySelector('.calendar-status');
  const previous = root.querySelector('[data-calendar=prev]');
  const next = root.querySelector('[data-calendar=next]');
  const clear = root.querySelector('.calendar-clear');
  const baseRate = Number(root.dataset.sampleRate);
  const isSample = baseRate > 0;
  const oneMonth = isSample && !root.closest('.cabin-availability')
    ? matchMedia('(max-width: 600px)')
    : null;
  const startsMonday = root.dataset.weekStart === 'monday';
  const weekdays = startsMonday
    ? ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
    : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const visibleMonths = () => oneMonth?.matches ? 1 : 2;
  start.min = end.min = today;
  let month = start.value && start.value >= today ? new Date(start.value + 'T12:00:00') : nowMonth;
  month = new Date(month.getFullYear(), month.getMonth(), 1);

  function firstCheckoutOnly() {
    if (!isSample || !start.value) return '';
    const date = new Date(start.value + 'T12:00:00');
    const firstClosedMonth = date.getMonth() + Number(date.getDate() >= 23);
    return iso(new Date(date.getFullYear(), firstClosedMonth, 23));
  }

  function selectDay(value) {
    const newStart = !start.value || end.value || value < start.value;
    if (newStart) {
      start.value = value;
      end.value = '';
    } else if (value > start.value) {
      end.value = value;
    }
    (newStart ? start : end).dispatchEvent(new Event('input', { bubbles: true }));
    root.querySelector(`[data-date="${value}"]`)?.focus({ preventScroll: true });
  }

  function makeDay(date, lastCheckout) {
    const value = iso(date);
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.date = value;
    button.textContent = String(date.getDate());
    button.disabled = value < today;
    const selected = value === start.value || value === end.value;
    button.setAttribute('aria-pressed', String(selected));
    if (start.value && end.value && value > start.value && value < end.value) {
      button.classList.add('in-range');
    }

    const description = [dayFormatter.format(date)];
    if (isSample && !button.disabled) {
      const offer = sampleNight(date, baseRate);
      const selectingEnd = start.value && !end.value && value > start.value;
      button.disabled = offer.type === 'unavailable'
        || (offer.type === 'checkout' && !selectingEnd)
        || (selectingEnd && value > lastCheckout);
      if (offer.type) {
        button.classList.add(`calendar-${offer.type}`);
        description.push(offer.description);
      }
      if (offer.rate) {
        const price = document.createElement('small');
        price.className = 'calendar-price';
        price.textContent = offer.rate;
        button.append(price);
        description.push(`${offer.rate} por noite, tarifa demonstrativa`);
      }
    }

    button.setAttribute('aria-label', description.join(', '));
    button.addEventListener('click', () => selectDay(value));
    return button;
  }

  function makeMonth(date, lastCheckout) {
    const section = document.createElement('section');
    section.className = 'calendar-month';
    const title = document.createElement('h3');
    const monthName = monthFormatter.format(date);
    title.textContent = isSample ? monthName.replace(' de ', ' ') : monthName;
    const week = document.createElement('div');
    week.className = 'calendar-weekdays';
    for (const day of weekdays) {
      const span = document.createElement('span');
      span.textContent = day;
      week.append(span);
    }

    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    const offset = startsMonday ? (date.getDay() + 6) % 7 : date.getDay() || 7;
    const total = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const cells = startsMonday ? Math.ceil((offset + total) / 7) * 7 : 42;
    for (let cell = 0; cell < cells; cell++) {
      const day = cell - offset + 1;
      if (day < 1 || day > total) {
        const blank = document.createElement('span');
        blank.className = 'calendar-blank';
        blank.setAttribute('aria-hidden', 'true');
        grid.append(blank);
      } else {
        grid.append(makeDay(new Date(date.getFullYear(), date.getMonth(), day), lastCheckout));
      }
    }

    section.append(title, week, grid);
    return section;
  }

  function updateValidity(lastCheckout) {
    if (!isSample) return '';
    const first = start.value && sampleNight(new Date(start.value + 'T12:00:00'), baseRate);
    const last = end.value && sampleNight(new Date(end.value + 'T12:00:00'), baseRate);
    const startError = first && ['checkout', 'unavailable'].includes(first.type)
      ? 'Escolha outra data de check-in.'
      : '';
    const endError = last && (last.type === 'unavailable' || (lastCheckout && end.value > lastCheckout))
      ? 'Escolha um check-out que não atravesse datas indisponíveis.'
      : '';
    start.setCustomValidity(startError);
    end.setCustomValidity(endError);
    return startError || endError;
  }

  function render() {
    const lastCheckout = firstCheckoutOnly();
    const dates = Array.from({ length: visibleMonths() }, (_, index) =>
      new Date(month.getFullYear(), month.getMonth() + index, 1));
    months.replaceChildren(...dates.map(date => makeMonth(date, lastCheckout)));
    previous.disabled = month <= nowMonth;
    if (isSample) clear.disabled = !start.value && !end.value;
    const error = updateValidity(lastCheckout);
    const nights = start.value && end.value ? days(start.value, end.value) : 0;

    if (error) status.textContent = error;
    else if (start.value && end.value) {
      const count = nights === 1 ? '1 noite escolhida' : `${nights} noites escolhidas`;
      status.textContent = nights < 1
        ? 'A saída precisa ser depois da chegada.'
        : count + (nights < 2 ? ' · mínimo de 2 noites.' : '. As datas serão parte do pedido.');
    } else {
      status.textContent = start.value
        ? `Chegada em ${fmt(start.value)}. Escolha a saída.`
        : 'Escolha as datas que gostaria de consultar.';
    }
  }

  function shiftMonth(step) {
    month = new Date(month.getFullYear(), month.getMonth() + step, 1);
    render();
  }

  previous.addEventListener('click', () => shiftMonth(-1));
  next.addEventListener('click', () => shiftMonth(1));
  clear.addEventListener('click', () => {
    start.value = end.value = '';
    start.dispatchEvent(new Event('input', { bubbles: true }));
    end.dispatchEvent(new Event('input', { bubbles: true }));
    if (isSample) root.querySelector('.calendar-grid button:not(:disabled)')?.focus({ preventScroll: true });
  });

  for (const field of [start, end]) field.addEventListener('input', () => {
    if ((!isSample || field === start) && start.value && start.value >= today) {
      const selected = new Date(start.value + 'T12:00:00');
      const offset = (selected.getFullYear() - month.getFullYear()) * 12 + selected.getMonth() - month.getMonth();
      if (offset < 0 || offset >= visibleMonths()) month = new Date(selected.getFullYear(), selected.getMonth(), 1);
    }
    render();
  });

  oneMonth?.addEventListener('change', render);
  root.closest('form')?.addEventListener('reset', () => requestAnimationFrame(render));
  render();
});
const booking = document.querySelector('.booking-wrap > .booking-bar');
if (booking) {
  const bookingHome = booking.parentElement;
  const dockHost = bookingHome.parentElement;
  const dockAnchor = dockHost.querySelector('.booking-dock-anchor');
  const dateButton = booking.querySelector('.booking-dates-trigger');
  const dateLabel = booking.querySelector('.booking-date-label');
  const calendar = booking.querySelector('.hero-calendar');
  const arrival = booking.elements.chegada;
  const departure = booking.elements.saida;
  const panel = document.querySelector('.booking-dialog');
  const panelLink = document.querySelector('.mobile-booking');
  const closeButton = panel.querySelector('.booking-close');
  const mobile = matchMedia('(max-width: 800px)');

  const cabinSelect = booking.elements.destino || booking.elements.cabana;
  const cabinButton = booking.querySelector('.booking-cabin-trigger');
  const cabinLabel = cabinButton.querySelector('.booking-cabin-label');
  const cabinList = booking.querySelector('#booking-cabin-options');
  const guestSelect = booking.elements.pessoas;
  const guestButton = booking.querySelector('.booking-guests-trigger');
  const guestPicker = booking.querySelector('.booking-guest-picker');
  const guestSteps = [...guestPicker.querySelectorAll('[data-guest-step]')];
  const guestValue = guestPicker.querySelector('output');
  const guestLabel = guestButton.querySelector('.booking-guest-label');

  const cabins = { trigger: cabinButton, element: cabinList, field: cabinButton.closest('.booking-option') };
  const guests = { trigger: guestButton, element: guestPicker, field: guestButton.closest('.booking-option') };
  const dates = { trigger: dateButton, element: calendar, field: dateButton.parentElement };
  let openField = null;

  function updateDateLabel() {
    dateLabel.textContent = arrival.value
      ? fmt(arrival.value) + ' \u2014 ' + (departure.value ? fmt(departure.value) : 'Sa\u00edda')
      : 'Chegada e sa\u00edda';
  }

  function updateCabinLabel() {
    const selected = cabinSelect.options[cabinSelect.selectedIndex];
    cabinLabel.textContent = !selected.value && !mobile.matches && dockHost.classList.contains('is-booking-docked')
      ? cabinSelect.dataset.emptyLabel || 'Escolher cabana'
      : selected.text;
    for (const [index, choice] of cabinOptions.entries()) {
      choice.setAttribute('aria-pressed', String(index === cabinSelect.selectedIndex));
    }
  }

  function updateGuests() {
    guestLabel.textContent = guestSelect.options[guestSelect.selectedIndex].text;
    guestValue.value = guestSelect.value;
    for (const button of guestSteps) {
      const next = guestSelect.selectedIndex + Number(button.dataset.guestStep);
      button.setAttribute('aria-disabled', String(next < 0 || next >= guestSelect.options.length));
    }
  }

  function placeBookingField() {
    if (!openField || panel.open) return;
    const headerBottom = header.getBoundingClientRect().bottom;
    const field = openField.field.getBoundingClientRect();
    const docked = dockHost.classList.contains('is-booking-docked');
    const dockBottom = docked ? bookingHome.getBoundingClientRect().bottom : 0;
    if (openField !== dates) {
      const space = docked ? innerHeight - dockBottom : field.top - headerBottom;
      const availableHeight = Math.max(80, space - 24);
      openField.element.style.setProperty('--booking-panel-height', availableHeight + 'px');
      return;
    }

    const viewport = document.documentElement;
    const calendarHeight = calendar.offsetHeight;
    const sideGap = 16;
    const preferredLeft = field.left + (field.width - calendar.offsetWidth) / 2;
    const left = Math.max(sideGap, Math.min(preferredLeft, viewport.clientWidth - calendar.offsetWidth - sideGap));
    const edge = 8;
    const preferredTop = docked ? dockBottom + 7 : field.top - calendarHeight - 7;
    const maxTop = viewport.clientHeight - calendarHeight - edge;
    const useDocumentScroll = maxTop < edge && calendar.hasAttribute('popover');
    const top = useDocumentScroll
      ? Math.max(edge, preferredTop + window.scrollY)
      : Math.max(edge, Math.min(preferredTop, maxTop));
    calendar.classList.toggle('is-taller-than-viewport', useDocumentScroll);
    calendar.style.setProperty('--calendar-left', left + 'px');
    calendar.style.setProperty('--calendar-top', top + 'px');
    calendar.classList.toggle('is-over-header', top < headerBottom);
  }

  function updateBookingDock() {
    if (!dockAnchor) return false;
    const docked = dockAnchor.getBoundingClientRect().top <= header.getBoundingClientRect().bottom;
    if (dockHost.classList.contains('is-booking-docked') === docked) return false;
    dockHost.classList.toggle('is-booking-docked', docked);
    updateCabinLabel();
    return true;
  }

  function closeBookingField(restoreFocus = false) {
    if (!openField) return;
    const { trigger, element, field } = openField;
    openField = null;
    if (element === calendar) {
      if (calendar.hasAttribute('popover')) {
        calendar.hidePopover();
        calendar.removeAttribute('popover');
      }
      calendar.classList.remove('is-taller-than-viewport', 'is-over-header');
    }
    element.hidden = true;
    field.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  function openBookingField(item) {
    if (openField === item) return;
    closeBookingField();
    openField = item;
    item.element.hidden = false;
    item.field.classList.add('is-open');
    item.trigger.setAttribute('aria-expanded', 'true');
    if (item === dates && !panel.open && typeof calendar.showPopover === 'function') {
      calendar.setAttribute('popover', 'manual');
      calendar.showPopover();
    }
    placeBookingField();
  }

  function toggleBookingField(item) {
    if (openField === item) closeBookingField();
    else openBookingField(item);
  }

  const cabinOptions = [...cabinSelect.options].map((option) => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = option.text;
    choice.addEventListener('click', () => {
      cabinSelect.value = option.value;
      updateCabinLabel();
      closeBookingField(true);
    });
    cabinList.append(choice);
    return choice;
  });

  cabinButton.addEventListener('click', () => toggleBookingField(cabins));
  cabinButton.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    openBookingField(cabins);
    cabinOptions[cabinSelect.selectedIndex].focus();
  });

  cabinList.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const next = cabinOptions.indexOf(document.activeElement) + direction;
    cabinOptions[next]?.focus();
  });

  guestButton.addEventListener('click', () => toggleBookingField(guests));
  for (const step of guestSteps) {
    step.addEventListener('click', () => {
      if (step.getAttribute('aria-disabled') === 'true') return;
      guestSelect.selectedIndex += Number(step.dataset.guestStep);
      updateGuests();
    });
  }
  dateButton.addEventListener('click', () => toggleBookingField(dates));
  for (const field of [arrival, departure]) field.addEventListener('input', updateDateLabel);

  booking.addEventListener('reset', () => requestAnimationFrame(() => {
    closeBookingField();
    updateCabinLabel();
    updateGuests();
    updateDateLabel();
    booking.querySelector('.bar-error').hidden = true;
  }));
  booking.addEventListener('submit', () => closeBookingField());
  function closeOutsideBookingField(event) {
    if (openField && !event.composedPath().includes(openField.field)) closeBookingField();
  }
  document.addEventListener('click', closeOutsideBookingField);
  booking.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !openField) return;
    requestAnimationFrame(() => {
      if (openField && !openField.field.contains(document.activeElement)) closeBookingField();
    });
  });
  for (const root of [bookingHome, panel]) root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && openField) {
      event.preventDefault();
      closeBookingField(true);
    }
  });

  panelLink.setAttribute('aria-haspopup', 'dialog');
  panelLink.addEventListener('click', (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    panel.append(booking);
    panel.showModal();
  });
  closeButton.addEventListener('click', () => panel.close());
  panel.addEventListener('close', () => {
    closeBookingField();
    bookingHome.append(booking);
    if (mobile.matches) panelLink.focus({ preventScroll: true });
  });
  mobile.addEventListener('change', () => {
    if (panel.open) panel.close();
    else closeBookingField();
    updateCabinLabel();
  });
  addEventListener('resize', () => {
    updateBookingDock();
    placeBookingField();
  });
  addEventListener('scroll', () => {
    if (updateBookingDock() || openField === dates) placeBookingField();
  }, { passive: true });
  new ResizeObserver(() => {
    if (openField === dates) placeBookingField();
  }).observe(calendar);

  for (const field of booking.querySelectorAll('.booking-option-fallback, .booking-native-dates')) field.hidden = true;
  for (const control of booking.querySelectorAll('.booking-option-control, .booking-dates-trigger')) control.hidden = false;
  booking.classList.add('is-enhanced');
  updateCabinLabel();
  updateGuests();
  updateDateLabel();
  updateBookingDock();
}

document.querySelectorAll('.preference-form').forEach(form=>{const logo=document.createElement('input');logo.type='hidden';logo.name='logo';const p=new URLSearchParams(location.search).get('logo');logo.value=['a','b','c'].includes(p)?p:'c';form.append(logo);form.addEventListener('submit',e=>{const a=form.elements.chegada.value,b=form.elements.saida.value,error=form.querySelector('.preference-error');let message=!a||!b?'Escolha chegada e saída para continuar.':a<today?'Escolha uma chegada a partir de hoje.':days(a,b)<2?'Escolha pelo menos duas noites de estadia.':'';error.hidden=!message;error.textContent=message;if(message){e.preventDefault();form.elements.chegada.focus()}})});
document.documentElement.dataset.originalReady='true';


const footerGroups=[...document.querySelectorAll('.footer-group')],comparisonOverview=document.querySelector('.comparison-overview'),mobileGroups=matchMedia('(max-width:800px)');
function layoutGroups() {
  for (const group of footerGroups) {
    group.open = !mobileGroups.matches;
    group.querySelector('summary').tabIndex = mobileGroups.matches ? 0 : -1;
  }
  if (comparisonOverview) comparisonOverview.open = !mobileGroups.matches;
}
mobileGroups.addEventListener('change',layoutGroups);layoutGroups();

const giftBand = document.querySelector('.gift-band');
if (giftBand) {
  const word = giftBand.querySelector('.gift-band-word');
  const words = ['Aventura', 'Tempo', 'Experiências', 'Relaxamento'];
  let current = 0;
  let length = words[0].length;
  let deleting = true;
  let visible = false;
  let timeout;

  function typeGiftWord() {
    const fullWord = words[current];
    word.dataset.typing = 'active';
    length += deleting ? -1 : 1;
    word.textContent = fullWord.slice(0, length);

    let delay = deleting ? 70 : 150;
    if (length === 0) {
      current = (current + 1) % words.length;
      deleting = false;
      delay = 150;
    } else if (!deleting && length === fullWord.length) {
      deleting = true;
      word.dataset.typing = 'pause';
      delay = 1000;
    }
    timeout = setTimeout(typeGiftWord, delay);
  }

  function syncGiftTyping() {
    clearTimeout(timeout);
    if (reduced.matches || !visible) {
      current = 0;
      length = words[0].length;
      deleting = true;
      word.textContent = words[0];
      delete word.dataset.typing;
      return;
    }
    word.dataset.typing = 'pause';
    timeout = setTimeout(typeGiftWord, 1000);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncGiftTyping();
  }).observe(word.parentElement);
  reduced.addEventListener('change', syncGiftTyping);
}
