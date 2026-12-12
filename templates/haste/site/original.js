import { galleryEasing } from '../../fidelidade-assets/gallery-motion.js';
import '../../fidelidade-assets/demo-contact.js';

const data=JSON.parse(document.querySelector('#site-data').textContent),items=new Map(data.items.map(p=>[p.id,p])),reduced=matchMedia('(prefers-reduced-motion:reduce)');
const toggle=document.querySelector('#nav-toggle'),nav=document.querySelector('#gloval-nav');
function menu(open){document.body.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.hidden=!open;if(open)nav.querySelector('a')?.focus();else toggle.focus()}
toggle.addEventListener('click',()=>menu(toggle.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!document.body.classList.contains('open'))return;const links=[toggle,...nav.querySelectorAll('a')],first=links[0],last=links.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('open');toggle.setAttribute('aria-expanded','false');nav.hidden=true}));
if(!reduced.matches){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('scrollin');observer.unobserve(entry.target)}})},{threshold:.05});document.querySelectorAll('.fade').forEach(e=>observer.observe(e))}
else document.querySelectorAll('.fade').forEach(e=>e.classList.add('scrollin'));
const signature=document.querySelector('[data-signature]');
if(signature&&!reduced.matches){
 signature.classList.add('is-pending');
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  signature.classList.replace('is-pending','is-writing');
  observer.disconnect();
 });
 observer.observe(document.querySelector('#profileDeco_start'));
}
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n),dialog=document.querySelector('#product-dialog');let opener;
const productPhoto = item => item.image ?? 'assets/original/' + item.id + '.svg';
function showProduct(id,button){const p=items.get(id);if(!p)return;opener=button;const host=document.querySelector('#product-content');host.replaceChildren();const detail=document.createElement('div');detail.className='product-detail';const image=document.createElement('img');image.src=productPhoto(p);image.alt=p.name+', imagem conceitual';const copy=document.createElement('div'),title=document.createElement('h2');title.id='product-title';title.className='ffmin';title.textContent=p.name;copy.append(title);for(const text of [money(p.price)+' · '+p.unit,p.description,'Flores e composição: '+p.ingredients,'As variedades acompanham a estação. Confirme a combinação e a disponibilidade na consulta.']){const e=document.createElement('p');e.textContent=text;copy.append(e)}const link=document.createElement('a');link.href=document.documentElement.hasAttribute('data-single-page')?'#pedido':'contato.html?produto='+p.id;if(link.hash==='#pedido'){
 link.dataset.singleOpen='pedido';
 link.setAttribute('aria-haspopup','dialog');
 link.setAttribute('aria-controls','pedido');
 link.addEventListener('click',()=>document.querySelector('#inquiry-form')?.dispatchEvent(new CustomEvent('haste:order-product',{detail:p.id})));
}link.textContent='consultar encomenda';const row=document.createElement('p');row.className='detailBtn ffmin';row.append(link);copy.append(row);detail.append(image,copy);host.append(detail);dialog.showModal();dialog.scrollTop=0}
document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',event=>{event.preventDefault();showProduct(b.dataset.product,b)}));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus()});
const selected=new URLSearchParams(location.search).get('produto');if(items.has(selected)&&document.body.dataset.page==='colecao')showProduct(selected,document.querySelector('[data-product="'+selected+'"]'));
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));let count=0;document.querySelectorAll('.flower-grid .flower-card').forEach(c=>{c.hidden=b.dataset.filter!=='Todos'&&c.dataset.category!==b.dataset.filter;if(!c.hidden)count++});document.querySelector('.gallery-count').textContent=count===1?'1 composição':count+' composições'}));
document.querySelectorAll('.accordion dt button').forEach(b=>b.addEventListener('click',()=>{const expanded=b.getAttribute('aria-expanded')!=='true',answer=document.getElementById(b.getAttribute('aria-controls'));b.setAttribute('aria-expanded',String(expanded));b.parentElement.classList.toggle('active',expanded);answer.getAnimations().forEach(a=>a.cancel());answer.hidden=false;if(reduced.matches){answer.hidden=!expanded;return}const css=getComputedStyle(answer),full={height:answer.getBoundingClientRect().height+'px',paddingTop:css.paddingTop,paddingBottom:css.paddingBottom,opacity:1},empty={height:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0};answer.style.overflow='hidden';const motion=answer.animate(expanded?[empty,full]:[full,empty],{duration:400,easing:'ease-in-out'});motion.onfinish=()=>{if((b.getAttribute('aria-expanded')==='true')===expanded)answer.hidden=!expanded;answer.style.overflow=''};motion.oncancel=()=>{answer.style.overflow=''}}));
const carousel = document.querySelector('[data-carousel]');
if (carousel) {
 const viewport = carousel.querySelector('.flower-viewport');
 const track = carousel.querySelector('.flower-track');
 const cards = [...track.children];
 const count = cards.length;
 const mobile = matchMedia('(max-width:767px)');
 let index = count;
 let width = 0;
 let motion, drag, timer;
 let suppressClick = false;

 function cloneCard(card) {
  const clone = card.cloneNode(true);
  clone.dataset.carouselClone = '';
  clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('button, a').forEach(control => { control.tabIndex = -1; });
  return clone;
 }
 track.prepend(...cards.map(cloneCard));
 track.append(...cards.map(cloneCard));

 const indicators = carousel.parentElement.querySelector('.carousel-dots');
 const dots = cards.map((card, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', card.querySelector('h3').textContent.trim());
  button.setAttribute('aria-controls', track.id);
  button.addEventListener('click', () => move(i - (index % count)));
  return button;
 });
 indicators.append(...dots);

 const step = () => width * (mobile.matches ? .7 : 1 / 3);
 function transform(offset = 0) {
  const center = mobile.matches ? width * .15 : 0;
  return 'translate3d(' + (center - index * step() + offset) + 'px,0,0)';
 }
 function settleIndex() {
  index = count + ((index % count) + count) % count;
  track.style.transform = transform();
  dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index % count)));
 }
 function move(direction) {
  if (motion || drag) return;
  const from = track.style.transform;
  index += direction;
  const to = transform();
  track.style.transform = to;
  if (reduced.matches || from === to) {
   settleIndex();
   return;
  }
  motion = track.animate([{transform:from}, {transform:to}], {duration:560, easing:galleryEasing});
  motion.onfinish = () => {
   motion = null;
   settleIndex();
  };
 }
 function reset() {
  motion?.cancel();
  motion = null;
  drag = null;
  viewport.classList.remove('is-dragging');
  width = viewport.getBoundingClientRect().width;
  settleIndex();
 }
 new ResizeObserver(reset).observe(viewport);
 reset();

 carousel.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
 });
 viewport.addEventListener('dragstart', event => event.preventDefault());
 viewport.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressClick = false;
  if (!motion) drag = {id:event.pointerId, x:event.clientX, y:event.clientY, offset:0, started:false};
 });
 viewport.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!drag.started) {
   if (Math.hypot(dx,dy) < 4) return;
   if (Math.abs(dy) > Math.abs(dx)) {
    drag = null;
    return;
   }
   viewport.setPointerCapture(event.pointerId);
   viewport.classList.add('is-dragging');
   drag.started = true;
  }
  drag.offset = Math.max(-step(), Math.min(step(), dx));
  track.style.transform = transform(drag.offset);
 });
 function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const { started, offset } = drag;
  drag = null;
  viewport.classList.remove('is-dragging');
  if (!started) return;
  suppressClick = true;
  const threshold = width * (mobile.matches ? .7 : 1) / 5;
  move(event.type === 'pointerup' && Math.abs(offset) >= threshold ? -Math.sign(offset) : 0);
 }
 viewport.addEventListener('pointerup', endDrag);
 viewport.addEventListener('pointercancel', endDrag);
 viewport.addEventListener('lostpointercapture', endDrag);
 viewport.addEventListener('pointerleave', event => {
  if (drag?.id === event.pointerId && !drag.started) drag = null;
 });
 viewport.addEventListener('click', event => {
  if (suppressClick && event.detail) {
   event.preventDefault();
   event.stopPropagation();
   return;
  }
  const button = event.target.closest('[data-carousel-clone] [data-product]');
  if (button) showProduct(button.dataset.product, button);
 }, true);
 viewport.addEventListener('focusin', event => {
  if (!event.target.matches(':focus-visible')) return;
  const card = event.target.closest('.flower-card');
  const item = cards.indexOf(card);
  if (item < 0) return;
  const rect = card.getBoundingClientRect(), view = viewport.getBoundingClientRect();
  if (rect.left >= view.left - 1 && rect.right <= view.right + 1 && !motion) return;
  index = count + item;
  reset();
 });
 const startAutoplay = () => {
  clearInterval(timer);
  if (reduced.matches) return;
  timer = setInterval(() => {
   if (!document.hidden && !carousel.matches(':hover, :focus-within') && !indicators.matches(':hover, :focus-within')) move(1);
  }, 2000);
 };
 reduced.addEventListener('change', () => {
  reset();
  startAutoplay();
 });
 startAutoplay();
}
function setupOrderPicker(form) {
 const modeButtons = [...form.querySelectorAll('[data-order-mode]')];
 const options = form.querySelector('[data-order-options]');
 const flowers = form.querySelector('.order-flowers');
 const groups = new Map([
  ['bouquets', [{category: 'Buquês', custom: false}]],
  ['arrangements', [{category: 'Arranjos', custom: false}]],
  ['custom', [{category: 'Buquês', custom: true}, {category: 'Arranjos', custom: true}]],
 ]);
 const panels = new Map();

 function card(item) {
  const label = document.createElement('label');
  label.className = 'order-card';
  const details = document.createElement('span');
  details.className = 'order-card-label';
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'product';
  input.value = item.id;
  input.defaultChecked = item.id === 'claro';
  details.append(input, document.createTextNode(item.name));
  const photo = document.createElement('img');
  photo.src = productPhoto(item);
  photo.alt = '';
  photo.loading = 'lazy';
  photo.decoding = 'async';
  photo.width = 320;
  photo.height = 320;
  const price = document.createElement('small');
  price.textContent = 'A partir de ' + money(item.price);
  label.append(photo, details, price);
  return label;
 }

 for (const [mode, sections] of groups) {
  const panel = document.createElement('div');
  panel.id = 'order-' + mode;
  panel.hidden = true;
  for (const {category, custom} of sections) {
   if (custom) {
    const heading = document.createElement('h3');
    heading.className = 'ffmin';
    heading.textContent = category + ' personalizados';
    panel.append(heading);
   }
   const grid = document.createElement('div');
   grid.className = 'order-grid';
   for (const item of items.values()) {
    if (item.category === category && Boolean(item.custom) === custom) grid.append(card(item));
   }
   panel.append(grid);
  }
  panels.set(mode, panel);
  options.append(panel);
 }

 function showMode(mode, product) {
  for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.orderMode === mode));
  for (const [key, panel] of panels) {
   panel.hidden = key !== mode;
   for (const input of panel.querySelectorAll('input')) input.disabled = panel.hidden;
  }
  const visible = [...panels.get(mode).querySelectorAll('input')];
  (visible.find(input => input.value === product) ?? visible[0]).checked = true;
  flowers.hidden = flowers.disabled = mode !== 'custom';
 }

 for (const button of modeButtons) {
  button.setAttribute('aria-controls', panels.get(button.dataset.orderMode).id);
  button.addEventListener('click', () => {
   if (button.getAttribute('aria-pressed') === 'false') showMode(button.dataset.orderMode);
  });
 }
 function selectProduct(id) {
  const product = items.get(id);
  const mode = product?.custom || id === 'personalizado' ? 'custom' :
   product?.category === 'Arranjos' ? 'arrangements' : 'bouquets';
  showMode(mode, id);
 }
 selectProduct(selected);
 form.addEventListener('haste:order-product', event => selectProduct(event.detail));
}

function setupOrderCalendar(date) {
 const field = date.closest('.order-date');
 const toggleCalendar = field.querySelector('.order-date-toggle');
 const calendar = field.querySelector('.order-calendar');
 const heading = calendar.querySelector('[data-calendar-month]');
 const days = calendar.querySelector('[data-calendar-days]');
 const monthButtons = [...calendar.querySelectorAll('[data-calendar-step]')];
 const monthTitle = new Intl.DateTimeFormat('pt-BR', {month: 'long', year: 'numeric'});
 const dayTitle = new Intl.DateTimeFormat('pt-BR', {dateStyle: 'full'});
 const isoDate = day => [
  day.getFullYear(),
  String(day.getMonth() + 1).padStart(2, '0'),
  String(day.getDate()).padStart(2, '0'),
 ].join('-');
 let month;

 function close(restoreFocus = false) {
  calendar.hidden = true;
  toggleCalendar.setAttribute('aria-expanded', 'false');
  if (restoreFocus) toggleCalendar.focus();
 }

 function render() {
  heading.textContent = monthTitle.format(month);
  monthButtons[0].disabled = isoDate(month).slice(0, 7) === date.min.slice(0, 7);
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  days.replaceChildren();
  for (let i = 0; i < month.getDay(); i++) days.append(document.createElement('span'));
  for (let i = 1; i <= length; i++) {
   const day = new Date(month.getFullYear(), month.getMonth(), i);
   const value = isoDate(day);
   const button = document.createElement('button');
   button.type = 'button';
   button.textContent = i;
   button.dataset.date = value;
   button.disabled = value < date.min;
   button.setAttribute('aria-label', dayTitle.format(day));
   button.setAttribute('aria-pressed', String(value === date.value));
   if (value === date.min) button.setAttribute('aria-current', 'date');
   days.append(button);
  }
 }

 toggleCalendar.hidden = false;
 toggleCalendar.addEventListener('click', () => {
  if (!calendar.hidden) {
   close(true);
   return;
  }
  const initial = date.validity.valid && date.value ? date.value : date.min;
  const [year, selectedMonth] = initial.split('-').map(Number);
  month = new Date(year, selectedMonth - 1, 1);
  render();
  calendar.hidden = false;
  toggleCalendar.setAttribute('aria-expanded', 'true');
  (days.querySelector('[aria-pressed="true"]:not(:disabled)') ?? days.querySelector('button:not(:disabled)')).focus({preventScroll: true});
 });

 for (const button of monthButtons) {
  button.addEventListener('click', () => {
   month.setMonth(month.getMonth() + Number(button.dataset.calendarStep));
   render();
   if (button.disabled) monthButtons[1].focus();
  });
 }
 days.addEventListener('click', event => {
  const button = event.target.closest('[data-date]');
  if (!button) return;
  date.value = button.dataset.date;
  date.dispatchEvent(new Event('input', {bubbles: true}));
  close(true);
 });
 field.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || calendar.hidden) return;
  event.stopPropagation();
  close(true);
 });
 field.addEventListener('focusout', event => {
  if (event.relatedTarget && !field.contains(event.relatedTarget)) close();
 });
 document.addEventListener('pointerdown', event => {
  if (!field.contains(event.target)) close();
 });
 return close;
}

function setupOrderQuantity(quantity) {
 const controls = [...quantity.parentElement.querySelectorAll('[data-quantity-step]')];
 const min = Number(quantity.min);
 const max = Number(quantity.max);

 function update() {
  controls[0].setAttribute('aria-disabled', String(quantity.valueAsNumber === min));
  controls[1].setAttribute('aria-disabled', String(quantity.valueAsNumber === max));
 }
 for (const control of controls) {
  control.hidden = false;
  control.addEventListener('click', () => {
   if (control.getAttribute('aria-disabled') === 'true') return;
   const value = quantity.valueAsNumber;
   const step = Number(control.dataset.quantityStep);
   const next = Number.isFinite(value) ? Math.round(value) + step : min;
   quantity.value = Math.min(max, Math.max(min, next));
   quantity.dispatchEvent(new Event('input', {bubbles: true}));
  });
 }
 quantity.addEventListener('input', update);
 update();
}

function renderOrderSummary(summary, product, flowers, facts) {
 const photo = summary.querySelector('[data-review-photo]');
 photo.src = productPhoto(product);
 summary.querySelector('[data-review-product]').textContent = product.name;

 const flowerGroup = summary.querySelector('[data-review-flowers]');
 const flowerList = flowerGroup.querySelector('ul');
 flowerGroup.hidden = flowers.length === 0;
 flowerList.replaceChildren();
 for (const flower of flowers) {
  const item = document.createElement('li');
  const name = document.createElement('span');
  name.textContent = flower.value;
  const thumbnail = flower.closest('.order-card').querySelector('.order-flower-photo');
  item.append(thumbnail.cloneNode(), name);
  flowerList.append(item);
 }

 const factList = summary.querySelector('[data-review-facts]');
 factList.replaceChildren();
 for (const [label, value] of facts) {
  const fact = document.createElement('div');
  const term = document.createElement('dt');
  term.textContent = label;
  const description = document.createElement('dd');
  description.textContent = value;
  fact.append(term, description);
  factList.append(fact);
 }
}

const form=document.querySelector('#inquiry-form');if(form){const review=document.querySelector('#inquiry-review'),summary=document.querySelector('#inquiry-summary'),error=document.querySelector('#form-error');setupOrderPicker(form);const p=form.elements.product,date=form.elements.date,q=form.elements.quantity,notes=form.elements.notes;const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');date.min=today;const closeCalendar=setupOrderCalendar(date);setupOrderQuantity(q);
function clearErrors(){[date,q].forEach(e=>{e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby');document.getElementById(e.id+'-error').textContent=''});error.hidden=true}
form.addEventListener('input',clearErrors);form.addEventListener('submit',e=>{e.preventDefault();clearErrors();let first;const invalid=(field,message)=>{field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',field.id+'-error');document.getElementById(field.id+'-error').textContent=message;first??=field};if(!date.value||date.value<today||!date.validity.valid)invalid(date,'Escolha uma data a partir de hoje.');if(!q.value||!Number.isInteger(Number(q.value))||Number(q.value)<1||Number(q.value)>50)invalid(q,'Informe uma quantidade inteira entre 1 e 50.');if(first){error.textContent='Confira os campos indicados.';error.hidden=false;first.focus();return}
const orderDetails = new FormData(form);
const product = items.get(p.value);
const flowers = [...form.querySelectorAll('.order-flowers:not([disabled]) input:checked')];
const [year,month,day] = date.value.split('-');
const facts = [
 ['Data de preferência', [day,month,year].join('/')],
 ['Quantidade', q.value],
 ['Nome', orderDetails.get('customer-name').trim() || 'A informar'],
 ['Forma de pagamento', orderDetails.get('payment-method') || 'A definir'],
 ['Detalhes do pedido', notes.value.trim() || 'A conversar'],
];
renderOrderSummary(summary, product, flowers, facts);
closeCalendar();review.showModal();review.scrollTop=0});
document.querySelector('#close-inquiry').addEventListener('click',()=>review.close());document.querySelector('#edit-inquiry').addEventListener('click',()=>review.close());}
await document.fonts.ready;await Promise.all([...document.querySelectorAll('.hd_logo img,.mvArea img')].map(i=>i.decode().catch(()=>{})));document.documentElement.dataset.siteReady='true';

const mapElement = document.querySelector('[data-haste-map]');
const leaflet = window.L;
if (mapElement && leaflet) {
 const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();

  const location = [-25.4325, -49.2725];
  const map = leaflet.map(mapElement, { scrollWheelZoom: false, zoomControl: false }).setView(location, 14);
  leaflet.control.zoom({
   position: 'topright',
   zoomInTitle: 'Aproximar',
   zoomOutTitle: 'Afastar',
  }).addTo(map);
  map.attributionControl.setPrefix(false);
  leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
   maxZoom: 19,
   attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">Contribuidores do OpenStreetMap</a>',
  }).addTo(map);
  leaflet.marker(location, {
   interactive: false,
   keyboard: false,
   icon: leaflet.divIcon({
    className: 'haste-map-pin',
    iconSize: [28, 32],
    iconAnchor: [14, 30],
    tooltipAnchor: [0, -29],
   }),
  }).bindTooltip('Haste Flores', {
   permanent: true, direction: 'top', opacity: 1, className: 'haste-map-label',
  }).addTo(map);
 }, { rootMargin: '200px' });
 observer.observe(mapElement);
}

const bouquetGallery = document.querySelector('.bouquet-gallery');
if (bouquetGallery) {
 const viewport = bouquetGallery.querySelector('.bouquet-gallery-viewport');
 const track = viewport.querySelector('ul');
 const photos = [...track.children];
 const clonePhotos = () => photos.map(photo => {
  const clone = photo.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  return clone;
 });
 track.prepend(...clonePhotos());
 track.append(...clonePhotos());

 let cycle = 0;
 let visible = false;
 let lastTime = 0;
 let distance = 0;
 let frame = 0;
 let drag;

 function wrap() {
  if (!cycle) return;
  const position = viewport.scrollLeft;
  if (position >= 2 * cycle) viewport.scrollLeft = position - cycle;
  if (position < cycle) viewport.scrollLeft = position + cycle;
 }

 new ResizeObserver(() => {
  cycle = photos[0].offsetLeft - track.firstElementChild.offsetLeft;
  viewport.scrollLeft = cycle;
 }).observe(viewport);

 viewport.addEventListener('scroll', wrap, {passive: true});
 viewport.addEventListener('dragstart', event => event.preventDefault());
 viewport.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  drag = {id: event.pointerId, x: event.clientX};
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('is-dragging');
 });
 viewport.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  viewport.scrollLeft += drag.x - event.clientX;
  drag.x = event.clientX;
  wrap();
 });
 viewport.addEventListener('lostpointercapture', () => {
  drag = null;
  viewport.classList.remove('is-dragging');
 });

 function advance(time) {
  frame = 0;
  const elapsed = lastTime ? Math.min(time - lastTime, 32) : 0;
  lastTime = time;
  if (!document.hidden && !drag && !viewport.matches(':focus-visible, :active')) {
   distance += elapsed * .06;
   const pixels = Math.floor(distance);
   if (pixels) viewport.scrollLeft += pixels;
   distance -= pixels;
  }
  frame = requestAnimationFrame(advance);
 }

 function syncPlayback() {
  cancelAnimationFrame(frame);
  lastTime = 0;
  if (visible && !reduced.matches) frame = requestAnimationFrame(advance);
 }

 reduced.addEventListener('change', syncPlayback);
 new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncPlayback();
 }).observe(viewport);
}

const bouquetPriceBand = document.querySelector('.bouquet-price-band');
if (bouquetPriceBand) {
 const content = bouquetPriceBand.querySelector('.price-section');
 const thumbnail = content.querySelector('.bouquet-sizes img');

 function alignBouquetPricePanel() {
  const photo = thumbnail.getBoundingClientRect();
  const contentTop = content.getBoundingClientRect().top;
  // Measure from the content so its entrance animation does not shift the panel.
  const midpoint = content.offsetTop + photo.top - contentTop + photo.height / 2;
  bouquetPriceBand.style.setProperty('--bouquet-panel-height', midpoint + 'px');
 }

 const observer = new ResizeObserver(alignBouquetPricePanel);
 observer.observe(content);
 observer.observe(thumbnail);
 alignBouquetPricePanel();
}

const lessonSwitch = document.querySelector('.haste-school-switch');
if (lessonSwitch) {
 const buttons = [...lessonSwitch.querySelectorAll('button')];
 function showLesson(active) {
  for (const button of buttons) {
   button.setAttribute('aria-pressed', String(button === active));
   document.getElementById(button.getAttribute('aria-controls')).hidden = button !== active;
  }
 }
 for (const button of buttons) button.addEventListener('click', () => showLesson(button));
 showLesson(buttons[0]);
 lessonSwitch.hidden = false;
}
