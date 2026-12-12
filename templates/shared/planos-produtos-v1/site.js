const site=JSON.parse(document.getElementById('plan-data').textContent);
const $=id=>document.getElementById(id),items=new Map(site.items.map(item=>[item.id,item]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);
function show(dialog){for(const other of document.querySelectorAll('dialog[open]'))other.close();dialog.showModal();dialog.scrollTop=0}
function photo(p){return `<div class="product-photo" role="img" aria-label="${esc(p.name)}" style="--x:${(p.cell%3)*50}%;--y:${site.theme==='haste'?0:Math.floor(p.cell/3)*100}%"></div>`}
function detail(id){const p=items.get(id);if(!p)return;$('product-content').innerHTML=`<div class="detail-layout"><div class="detail-photo">${photo(p)}</div><div class="detail-copy"><h2 id="product-title">${esc(p.name)}</h2><span class="price">${money(p.price)}</span><p class="unit">${esc(p.unit)}</p><p>${esc(p.description)}</p><h3>${site.theme==='haste'?'Flores e composição':'Ingredientes da composição'}</h3><p>${esc(p.ingredients)}</p><p>${site.theme==='haste'?'As flores mudam com a estação. Consulte a disponibilidade e combine a composição.':'Confirme os ingredientes e informe suas restrições alimentares antes de encomendar.'}</p><button class="button" data-contact="${p.id}">${site.theme==='taco'?'Consultar este prato':'Consultar disponibilidade'} <span aria-hidden="true">↗</span></button></div></div>`;show($('product-dialog'))}
function contact(id=''){
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 if(site.plan==='essencial'){show($('plan-demo-dialog'));return}
 const form=document.querySelector('.plan-contact-form');
 if(form){const field=$('contato-assunto');if(items.has(id))field.value=id;document.querySelector('#contato').scrollIntoView({block:'start'});(items.has(id)?$('contato-mensagem'):$('contato-nome')).focus({preventScroll:true});return}
 const url=new URL(site.contactDestination,location.href);if(items.has(id))url.searchParams.set('opcao',id);location.href=url.href;
}
function closeMenu(){const button=document.querySelector('.menu-toggle');$('mobile-nav').hidden=true;button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Abrir menu')}
document.querySelector('.menu-toggle').addEventListener('click',e=>{const button=e.currentTarget,open=button.getAttribute('aria-expanded')!=='true';$('mobile-nav').hidden=!open;button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')});
$('mobile-nav').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
window.addEventListener('resize',()=>{if(innerWidth>700)closeMenu()});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;document.querySelectorAll('.product-card').forEach(card=>{card.hidden=button.dataset.filter!=='Todos'&&card.dataset.category!==button.dataset.filter;if(!card.hidden)count++});const label=document.querySelector('.filter-count');if(label)label.textContent=`${count} ${count===1?'opção':'opções'}`}));
document.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;if(button.hasAttribute('data-close'))button.closest('dialog').close();else if(button.hasAttribute('data-product'))detail(button.dataset.product);else if(button.hasAttribute('data-demo-contact'))show($('plan-demo-dialog'));else if(button.hasAttribute('data-contact'))contact(button.dataset.contact)});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
const form=document.querySelector('.plan-contact-form');
if(form){
 const option=new URLSearchParams(location.search).get('opcao');if(items.has(option))$('contato-assunto').value=option;
 form.addEventListener('submit',e=>{e.preventDefault();form.reset();const status=form.querySelector('.plan-form-status');status.hidden=false;status.textContent='Demonstração concluída. Nenhuma mensagem foi enviada ou armazenada.';status.focus()});
 form.addEventListener('input',()=>{form.querySelector('.plan-form-status').hidden=true});
}
