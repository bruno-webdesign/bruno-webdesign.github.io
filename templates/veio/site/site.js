const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const menu=$('.menu-toggle'),mobile=$('#mobile-nav');
function closeMenu(){mobile.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');}
menu.onclick=()=>{const open=menu.getAttribute('aria-expanded')!=='true';mobile.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');};
mobile.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
const services=$('.nav-services>button'),servicesMenu=$('#services-menu');
services.onclick=()=>{servicesMenu.hidden=!servicesMenu.hidden;services.setAttribute('aria-expanded',String(!servicesMenu.hidden));};
document.addEventListener('click',e=>{if(!e.target.closest('.nav-services')){servicesMenu.hidden=true;services.setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();servicesMenu.hidden=true;services.setAttribute('aria-expanded','false');}});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const slides=$$('.hero-images img');let slide=0,paused=reduced.matches;
function showSlide(index){slide=(index+slides.length)%slides.length;slides.forEach((im,i)=>im.classList.toggle('active',i===slide));$('#hero-count').textContent=(slide+1)+' / '+slides.length;}
$('[data-hero-prev]').onclick=()=>showSlide(slide-1);$('[data-hero-next]').onclick=()=>showSlide(slide+1);
const pause=$('[data-hero-pause]');
function pauseLabel(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Retomar troca de fotografias':'Pausar troca de fotografias');}
pause.onclick=()=>{paused=!paused;pauseLabel();};pauseLabel();
reduced.addEventListener('change',e=>{paused=e.matches;pauseLabel();});
setInterval(()=>{if(!paused&&!document.hidden&&scrollY<$('.hero').offsetHeight)showSlide(slide+1);},8500);
const track=$('.gallery-track');
function scrollGallery(direction){const step=track.querySelector('button').getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap);track.scrollBy({left:direction*step,behavior:reduced.matches?'instant':'smooth'});}
$('[data-gallery-prev]').onclick=()=>scrollGallery(-1);$('[data-gallery-next]').onclick=()=>scrollGallery(1);
const oldAsset='../../setores-v1/assets/';
const photos={
 'cozinha-ilha':{src:'assets/cozinha-ilha.webp',title:'Cozinha com ilha',alt:'Cozinha branca com ilha central e piso de madeira',credit:'C.L. Russell',source:'https://www.pexels.com/photo/interior-design-of-kitchen-in-house-20773076/'},
 'cozinha-clara':{src:'assets/cozinha-clara.webp',title:'Cozinha clara',alt:'Cozinha clara com bancada e armários',credit:'Smart Renovations',source:'https://www.pexels.com/photo/modern-white-kitchen-with-large-island-and-sink-31913354/'},
 'armario':{src:'assets/armario.webp',title:'Armário e closet',alt:'Closet de madeira com prateleiras, cabideiros e gavetas',credit:'Max Vakhtbovych',source:'https://www.pexels.com/photo/empty-wooden-closet-8146143/'},
 'banheiro':{src:'assets/banheiro.webp',title:'Banheiro',alt:'Banheiro iluminado com bancada e cuba',credit:'Max Vakhtbovych',source:'https://www.pexels.com/photo/elegant-looking-bathroom-7746620/'},
 'veio-detalhe':{src:oldAsset+'veio-detalhe.webp',title:'Cozinha de madeira',alt:'Marcenaria de madeira em cozinha integrada',credit:'Dilruba Sarıçimen',source:'https://www.pexels.com/photo/brown-wooden-kitchen-counters-and-cabinets-7451232/'},
 'veio-cozinha':{src:oldAsset+'veio-cozinha.webp',title:'Armários e armazenamento',alt:'Armários de madeira ao redor da bancada da cozinha',credit:'Lisa Anna',source:'https://www.pexels.com/photo/wooden-counters-and-cupboards-in-kitchen-19878509/'},
 'veio-madeira':{src:oldAsset+'veio-madeira.webp',title:'Detalhes da marcenaria',alt:'Armários de madeira com bancada escura',credit:'Alexander F Ungerer',source:'https://www.pexels.com/photo/modern-kitchen-interior-with-wood-cabinets-30673264/'},
 'veio-oficina':{src:oldAsset+'veio-oficina.webp',title:'Trabalho na oficina',alt:'Trabalho manual em madeira na bancada',credit:'cottonbro studio',source:'https://www.pexels.com/photo/carpenter-working-at-workshop-7480453/'}
};
function modal(id,title,body,extra=''){
 const el=document.createElement('dialog');el.id=id;el.className=extra;el.setAttribute('aria-labelledby',id+'-title');
 el.innerHTML=`<div class="dialog-head"><h2 id="${id}-title">${title}</h2><button class="dialog-close" aria-label="Fechar janela">×</button></div>${body}`;
 document.body.append(el);el.querySelector('.dialog-close').onclick=()=>el.close();
 let down=false;const outside=e=>{const r=el.getBoundingClientRect();return e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 el.addEventListener('pointerdown',e=>{down=outside(e);});el.addEventListener('click',e=>{if(down&&outside(e))el.close();down=false;});return el;
}
const galleryKeys=[...new Set($$('[data-gallery]').map(e=>e.dataset.gallery))];let current=0;
const gallery=modal('image-detail','Galeria de ambientes','<figure><img id="image-large" alt=""><figcaption><div><p id="image-caption"></p><p id="image-credit"></p></div><div class="image-nav"><button id="image-prev" aria-label="Imagem anterior">←</button><button id="image-next" aria-label="Próxima imagem">→</button></div></figcaption></figure>','image-dialog');
function showPhoto(index){current=(index+galleryKeys.length)%galleryKeys.length;const p=photos[galleryKeys[current]];$('#image-detail-title').textContent=p.title;$('#image-large').src=p.src;$('#image-large').alt=p.alt;$('#image-caption').textContent=p.title;$('#image-credit').textContent='Fotografia ilustrativa: '+p.credit+' / Pexels';if(!gallery.open)gallery.showModal();}
$$('[data-gallery]').forEach(b=>b.onclick=()=>showPhoto(galleryKeys.indexOf(b.dataset.gallery)));
$('#image-prev').onclick=()=>showPhoto(current-1);$('#image-next').onclick=()=>showPhoto(current+1);
gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(current-1);}if(e.key==='ArrowRight'){e.preventDefault();showPhoto(current+1);}});
const credits=modal('credits','Fotografias e créditos',`<div class="dialog-content"><p>As imagens deste projeto autoral são ilustrativas e licenciadas pelo Pexels. Não representam projetos, clientes ou equipe real da Veio.</p><ul class="credits-list">${Object.values(photos).map(p=>`<li><a href="${p.source}" target="_blank" rel="noopener">${escape(p.title)} — ${escape(p.credit)} ↗</a></li>`).join('')}</ul><p class="license"><a href="https://www.pexels.com/license/" target="_blank" rel="noopener">Licença das fotografias ↗</a></p></div>`);
$$('[data-credits]').forEach(b=>b.onclick=()=>credits.showModal());
const consultation=modal('consult','Conte sobre o seu espaço','<div class="dialog-content"><p>O ambiente, as medidas que você tiver e o que precisa resolver já ajudam a começar.</p><form class="consult-form"><label class="wide-field">Como podemos chamar você?<input name="nome" required maxlength="90" autocomplete="given-name" placeholder="Seu nome"></label><label>Ambiente<select name="ambiente"><option>Cozinha</option><option>Despensa</option><option>Banheiro</option><option>Armário</option><option>Estante ou painel</option><option>Outro ambiente</option></select></label><label>Medidas aproximadas<input name="medidas" placeholder="Ex.: parede com 3 m de largura"></label><label>Prazo desejado<input name="prazo" placeholder="Pode estar em aberto"></label><label>Bairro ou região<input name="regiao" placeholder="Onde fica o imóvel?"></label><label class="wide-field">O que precisa caber no projeto?<textarea name="observacoes" maxlength="1400" placeholder="Escreva com as suas palavras."></textarea></label><p class="form-note">Nesta demonstração, você prepara um resumo para copiar. Nenhuma mensagem é enviada.</p><button class="outline" type="submit">PREPARAR RESUMO</button></form><div class="summary-box" hidden><label for="consult-summary">Seu resumo</label><textarea id="consult-summary" readonly></textarea><button class="outline" id="copy-summary">COPIAR RESUMO</button><p id="copy-status" role="status"></p></div></div>');
$$('[data-consult]').forEach(b=>b.onclick=()=>{if(b.dataset.consult)consultation.querySelector('[name=ambiente]').value=b.dataset.consult;consultation.querySelector('.summary-box').hidden=true;$('#copy-status').textContent='';consultation.showModal();});
const labels={nome:'Nome',ambiente:'Ambiente',medidas:'Medidas',prazo:'Prazo',regiao:'Região',observacoes:'Observações'};
consultation.querySelector('form').addEventListener('submit',e=>{e.preventDefault();$('#consult-summary').value='Veio Marcenaria — consulta\n\n'+[...new FormData(e.currentTarget)].filter(([,v])=>String(v).trim()).map(([k,v])=>labels[k]+': '+String(v).trim()).join('\n')+'\n\nResumo demonstrativo. Aguarda confirmação do atendimento.';consultation.querySelector('.summary-box').hidden=false;$('#consult-summary').focus();});
$('#copy-summary').onclick=async()=>{try{await navigator.clipboard.writeText($('#consult-summary').value);$('#copy-status').textContent='Resumo copiado. Nenhuma mensagem foi enviada.';}catch{$('#consult-summary').focus();$('#consult-summary').select();$('#copy-status').textContent='O texto está selecionado para você copiar.';}};
document.body.dataset.ready='true';
