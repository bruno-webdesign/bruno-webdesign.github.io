import '../../fidelidade-assets/demo-contact.js';

const site=JSON.parse(document.querySelector('#site-data').textContent),items=new Map(site.items.map(i=>[i.id,i]));
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=document.documentElement.hasAttribute('data-single-page')?'taco-single-page-demo-cart-v1':'taco-original-demo-cart-v1';let cart=new Map(),notes='',toastTimer;
try{const saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved){notes=String(saved.notes||'').slice(0,800);cart=new Map((saved.lines||[]).filter(([id,q])=>items.has(id)&&Number.isInteger(q)&&q>0&&q<=20));}}catch{}
function save(){try{sessionStorage.setItem(key,JSON.stringify({lines:[...cart],notes}));}catch{}}
function tell(text){clearTimeout(toastTimer);document.querySelector('.toast').textContent=text;toastTimer=setTimeout(()=>document.querySelector('.toast').textContent='',2500);}
const menu=document.querySelector('#mobile-nav'),toggle=document.querySelector('.menu-toggle');function closeMenu(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu');}
toggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');});menu.addEventListener('click',e=>{if(e.target.closest('a,button'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();toggle.focus();}});addEventListener('resize',()=>{if(innerWidth>1024)closeMenu();});
const returnFocus=new WeakMap();function show(dialog){returnFocus.set(dialog,document.activeElement);closeMenu();for(const d of document.querySelectorAll('dialog[open]'))d.close();dialog.showModal();dialog.querySelector('.modal-surface').scrollTop=0;}
for(const d of document.querySelectorAll('dialog')){d.addEventListener('close',()=>{const origin=returnFocus.get(d);if(origin?.getClientRects().length)origin.focus({preventScroll:true});else if(innerWidth<=1024)toggle.focus({preventScroll:true});else document.querySelector('.brand').focus({preventScroll:true});});d.querySelector('[data-close]').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>show(document.getElementById(b.dataset.open))));
const cartDialog=document.querySelector('#cart-dialog'),cartLines=document.querySelector('#cart-lines'),noteField=document.querySelector('#cart-notes'),status=document.querySelector('#cart-status'),summaryBox=document.querySelector('#cart-summary-box');
function total(){return [...cart].reduce((a,[id,q])=>a+items.get(id).price*q,0);}
const cartSummary = document.querySelector('#cart-summary');
const sendCart = document.querySelector('#send-cart');

function summary() {
  const lines = [`Pedido · ${site.name}`];
  for (const [id, quantity] of cart) {
    const item = items.get(id);
    lines.push(`${quantity} × ${item.name} — ${money(item.price * quantity)}`);
  }
  lines.push(`Total de referência: ${money(total())}`);
  if (notes.trim()) lines.push(`Observações: ${notes.trim()}`);
  return lines.join('\n');
}

function updateCartSummary() {
  summaryBox.hidden = sendCart.hidden = !cart.size;
  const message = cart.size ? summary() : '';
  cartSummary.textContent = message;
}
function renderCart(){let count=[...cart.values()].reduce((a,q)=>a+q,0);document.querySelectorAll('[data-cart-count]').forEach(e=>{e.textContent=count?String(count):'';});document.querySelectorAll('[data-cart]').forEach(e=>e.setAttribute('aria-label',`Ver meu pedido${count?', '+count+' '+(count===1?'unidade':'unidades'):''}`));cartLines.innerHTML=cart.size?[...cart].map(([id,q])=>{let p=items.get(id);return `<div class="cart-line"><div><h3>${escape(p.name)}</h3><p>${money(p.price)} por opção · ${money(p.price*q)}</p></div><div class="quantity-controls"><button data-quantity="${id}" data-delta="-1" aria-label="Diminuir ${escape(p.name)}">−</button><span aria-label="Quantidade de ${escape(p.name)}">${q}</span><button data-quantity="${id}" data-delta="1" aria-label="Aumentar ${escape(p.name)}" ${q>=20?'disabled':''}>+</button></div></div>`;}).join(''):'<p class="empty-cart">Seu pedido está vazio. Escolha um prato no cardápio.</p>';document.querySelector('#cart-total').textContent=money(total());document.querySelector('#clear-cart').disabled=!cart.size&&!notes;noteField.value=notes;updateCartSummary();}
renderCart();
document.querySelectorAll('[data-cart]').forEach(b=>b.addEventListener('click',()=>{renderCart();status.textContent='';show(cartDialog);}));
const productQuantity=document.querySelector('#product-quantity');
if(productQuantity){
  const min=Number(productQuantity.min),max=Number(productQuantity.max);
  const decrease=document.querySelector('[data-product-step="-1"]');
  const increase=document.querySelector('[data-product-step="1"]');
  function updateQuantityControls(){
    const value=productQuantity.valueAsNumber;
    decrease.disabled=value<=min;
    increase.disabled=value>=max;
  }
  for(const button of [decrease,increase]){
    button.addEventListener('click',()=>{
      const value=productQuantity.valueAsNumber;
      const next=Number.isFinite(value)?Math.trunc(value)+Number(button.dataset.productStep):min;
      productQuantity.value=String(Math.min(max,Math.max(min,next)));
      updateQuantityControls();
    });
  }
  productQuantity.addEventListener('input',updateQuantityControls);
  addEventListener('pageshow',updateQuantityControls);
  updateQuantityControls();
}
document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.add;
  const product = items.get(id);
  if (!product || (productQuantity && !productQuantity.reportValidity())) return;
  const quantity = productQuantity ? Number(productQuantity.value) : 1;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return;
  const next = (cart.get(id) || 0) + quantity;
  if (next > 20) {
    tell('O limite desta demonstração é 20 por prato. Ajuste a quantidade no pedido.');
    return;
  }
  cart.set(id, next);
  save();
  renderCart();
  tell(`${quantity} × ${product.name} no pedido`);
}));
cartLines.addEventListener('click', event => {
  const button = event.target.closest('[data-quantity]');
  if (!button) return;

  const {quantity: id, delta} = button.dataset;
  const wasFocused = document.activeElement === button;
  const next = (cart.get(id) || 0) + Number(delta);
  if (next <= 0) cart.delete(id);
  else cart.set(id, Math.min(20, next));

  save();
  renderCart();
  status.textContent = '';

  if (wasFocused) {
    const sameItem = `[data-quantity="${CSS.escape(id)}"]`;
    const focusTarget = cartLines.querySelector(`${sameItem}[data-delta="${delta}"]:not(:disabled)`)
      || cartLines.querySelector(`${sameItem}:not(:disabled)`)
      || cartLines.querySelector('[data-quantity]:not(:disabled)')
      || cartDialog.querySelector('[data-close]');
    focusTarget.focus({preventScroll: true});
  }
});
noteField.addEventListener('input',()=>{notes=noteField.value;save();updateCartSummary();document.querySelector('#clear-cart').disabled=!cart.size&&!notes;status.textContent='';});
document.querySelector('#clear-cart').addEventListener('click',()=>{cart.clear();notes='';save();renderCart();status.textContent='Pedido limpo.';});
const track=document.querySelector('.category-track');
if(track){
  const shell=track.closest('.category-shell');
  const links=[...track.querySelectorAll('[data-category-link]')];
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  let animating=false;

  function makeCopies(){
    return links.map(link=>{
      const copy=link.cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      copy.tabIndex=-1;
      copy.querySelectorAll('[id]').forEach(element=>element.removeAttribute('id'));
      return copy;
    });
  }

  track.prepend(...makeCopies());
  track.append(...makeCopies());
  track.classList.add('carousel-ready');
  const step=()=>links[0].getBoundingClientRect().width;
  const cycle=()=>links.length*step();
  const initialCategory = links.findIndex(link => link.dataset.categoryLink === location.hash.slice(1));
  const visibleCards = Math.max(1, Math.round(track.clientWidth / step()));
  const firstCard = Math.max(0, Math.min(initialCategory - Math.floor(visibleCards / 2), links.length - visibleCards));
  track.scrollLeft = cycle() + firstCard * step();

  function normalize(){
    const length=cycle();
    const offset=track.scrollLeft;
    if(offset<length-1)track.scrollLeft=offset+length;
    else if(offset>2*length-1)track.scrollLeft=offset-length;
  }

  function ease(progress){
    // CSS ease: cubic-bezier(.25,.1,.25,1).
    let low=0,high=1;
    for(let i=0;i<12;i++){
      const t=(low+high)/2;
      const x=.75*t*(1-t)+t*t*t;
      if(x<progress)low=t;
      else high=t;
    }
    const t=(low+high)/2;
    return .3*(1-t)*(1-t)*t+3*(1-t)*t*t+t*t*t;
  }

  function move(direction){
    if(animating)return;
    normalize();
    const width=step();
    const from=track.scrollLeft;
    const target=(Math.round(from/width)+direction)*width;
    if(motion.matches){
      track.scrollLeft=target;
      normalize();
      return;
    }

    animating=true;
    track.classList.add('carousel-moving');
    const start=performance.now();
    function frame(now){
      const progress=Math.min(1,(now-start)/500);
      track.scrollLeft=progress===1?target:from+(target-from)*ease(progress);
      if(progress<1){requestAnimationFrame(frame);return;}
      normalize();
      track.classList.remove('carousel-moving');
      animating=false;
    }
    requestAnimationFrame(frame);
  }

  shell.querySelector('.category-arrow.prev').addEventListener('click',()=>move(-1));
  shell.querySelector('.category-arrow.next').addEventListener('click',()=>move(1));
  track.addEventListener('scrollend',()=>{if(!animating)normalize();});
  function syncActiveCategory() {
    const category = location.hash.slice(1);
    for (const link of links) {
      if (link.dataset.categoryLink === category) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  addEventListener('hashchange', syncActiveCategory);
  syncActiveCategory();
}
const districtHero=document.querySelector('.district-hero');
if(districtHero && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const character=districtHero.querySelector('.district-hero-character');
  const heading=districtHero.querySelector('h1');
  districtHero.classList.add('district-hero-ready');
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    const titleFont=document.fonts.load('900 1em TacoCondensed',heading.getAttribute('aria-label'));
    Promise.allSettled([character.decode(),titleFont]).then(()=>districtHero.classList.add('district-hero-playing'));
  });
  observer.observe(districtHero);
}

const locationCards = document.querySelectorAll('.location-card');

if (locationCards.length && 'IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < .16) continue;
      observer.unobserve(target);
      const person = target.querySelector('.location-art img');
      person.decode().catch(() => {}).then(() => {
        target.classList.replace('location-art-waiting', 'location-art-entering');
      });
    }
  }, { threshold: .16 });

  for (const card of locationCards) {
    card.classList.add('location-art-waiting');
    observer.observe(card);
  }
}

const footerLocations = document.querySelector('.footer-locations');

if (footerLocations && 'IntersectionObserver' in window) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const label = footerLocations.textContent.trim();
  const names = [label, 'Batel', 'Centro', 'Água Verde', 'Juvevê', 'Santa Felicidade', 'Mercês'];
  const track = document.createElement('span');
  track.className = 'footer-location-names';
  track.setAttribute('aria-hidden', 'true');
  const words = names.map(name => {
    const word = document.createElement('span');
    word.className = 'footer-location-name';
    word.textContent = name;
    return word;
  });
  track.append(...words);
  words[0].classList.add('is-current');
  footerLocations.replaceChildren(track);

  let visible = false;
  let timer;
  let current = 0;

  function resetNames() {
    clearTimeout(timer);
    words.forEach(word => word.classList.remove('is-current', 'is-entering', 'is-leaving'));
    current = 0;
    words[current].classList.add('is-current');
  }

  function advanceName() {
    track.querySelector('.is-leaving')?.classList.remove('is-leaving');
    words[current].classList.remove('is-current', 'is-entering');
    words[current].classList.add('is-leaving');
    current = (current + 1) % words.length;
    words[current].classList.add('is-current', 'is-entering');
    if (current !== 0) timer = setTimeout(advanceName, 1000);
  }

  function updateNames() {
    resetNames();
    if (visible && motion.matches) timer = setTimeout(advanceName, 1000);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateNames();
  }).observe(footerLocations);
  motion.addEventListener('change', updateNames);
}

await document.fonts.ready;
const eagerImages = [...document.images].filter(image => image.loading !== 'lazy');
await Promise.allSettled(eagerImages.map(image => image.decode()));
const atlasPath = 'assets/original/pratos-recortados.png';
if (document.querySelector(`image[href="${atlasPath}"]`)) {
  const atlas = new Image();
  atlas.src = atlasPath;
  await atlas.decode().catch(() => {});
}
document.documentElement.dataset.siteReady = 'true';
