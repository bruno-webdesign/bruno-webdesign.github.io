import { invalidEmailMessage, isBrazilianPhone, isContactEmail } from '../../fidelidade-assets/contact-fields.js';

const newsletter = document.querySelector('.footer-newsletter');
if (newsletter) {
  const email = newsletter.elements.email;
  const state = newsletter.elements.estado;
  const button = newsletter.querySelector('.footer-fields > button');
  const status = newsletter.querySelector('.footer-newsletter-status');
  email.addEventListener('input', () => email.setCustomValidity(''));
  function previewNewsletter() {
    if (!newsletter.reportValidity()) return;
    if (!isContactEmail(email)) {
      email.setCustomValidity(invalidEmailMessage);
      email.reportValidity();
      return;
    }
    newsletter.reset();
    status.textContent = 'Cadastro demonstrativo concluído.';
  }
  newsletter.addEventListener('submit', (event) => {
    event.preventDefault();
    previewNewsletter();
  });
  button.addEventListener('click', previewNewsletter);
  email.disabled = state.disabled = button.disabled = false;
}

const params=new URLSearchParams(location.search),logo=['a','b','c'].includes(params.get('logo'))?params.get('logo'):'c',capture=params.has('captura');
document.querySelectorAll('.brand-logo').forEach(i=>i.src=`assets/logo-${logo}-${i.dataset.color}.svg`);
document.querySelectorAll('a[href]').forEach(a=>{const href=a.getAttribute('href');if(href.startsWith('#'))return;const u=new URL(href,location.href);if(u.origin===location.origin&&u.pathname.endsWith('.html')&&!u.pathname.includes('/instagram/')&&!/\/(revisao|mobile)\.html$/.test(u.pathname)){u.searchParams.set('logo',logo);a.href=u.href;}});
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav');
function closeMenu(){nav.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');}
menu.addEventListener('click',()=>{const open=nav.hidden;nav.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){closeMenu();menu.focus();}});
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const nights=(a,b)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(a)||!/^\d{4}-\d{2}-\d{2}$/.test(b))return 0;return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);};
const dateError=(a,b)=>!a||!b?'Escolha a data de chegada e a data de saída.':a<today()?'Escolha uma chegada a partir de hoje.':nights(a,b)<1?'A saída precisa ser depois da chegada.':nights(a,b)<2?'Escolha pelo menos duas noites de estadia.':'';
const cabins = new Map([...document.querySelectorAll('select[name="cabana"] option[data-capacity]')]
  .map((option) => [option.value, { name: option.dataset.cabinName, capacity: Number(option.dataset.capacity) }]));

function capacityError(cabinId, guests) {
  const cabin = cabins.get(cabinId);
  if (cabin && guests > cabin.capacity) {
    return `A cabana ${cabin.name} recebe até ${cabin.capacity} pessoas. Escolha outra cabana ou ajuste o grupo.`;
  }
  return '';
}
document.querySelectorAll('input[type="date"]').forEach(i=>i.min=today());
const bar=document.querySelector('.booking-bar');if(bar){const l=document.createElement('input');l.type='hidden';l.name='logo';l.value=logo;bar.append(l);bar.addEventListener('submit',e=>{const a=bar.elements.chegada.value,b=bar.elements.saida.value,c=bar.elements.cabana?.value,n=Number(bar.elements.pessoas.value);let error=capacityError(c,n);if((a||b)&&!error)error=dateError(a,b);if(error){e.preventDefault();const el=bar.querySelector('.bar-error');el.hidden=false;el.textContent=error;}else bar.querySelector('.bar-error').hidden=true;});}
const compareFeatures=[...document.querySelectorAll('.compare-feature')];if(compareFeatures.length){const mq=matchMedia('(min-width:761px)'),arrange=()=>compareFeatures.forEach((d,i)=>d.open=mq.matches||i===0);arrange();mq.addEventListener('change',arrange);}
const form=document.querySelector('#stay-form');if(form){
 const $=id=>document.getElementById(id),review=$('request-review'),success=$('request-success');
 const requestDialog = form.closest('.stay-request-dialog');
 if (requestDialog) {
   const openRequest = () => {
     if (location.hash === '#pedido' && !requestDialog.open) requestDialog.showModal();
   };
   window.addEventListener('hashchange', openRequest);
   requestDialog.addEventListener('close', () => {
     if (location.hash !== '#pedido') return;
     const url = new URL(location.href);
     url.hash = '';
     history.replaceState(history.state, '', url);
   });
   openRequest();
 }
 const allowed={cabana:['',...cabins.keys()],pessoas:['1','2','3','4']};
 for(const id of ['cabana','pessoas','chegada','saida']){const value=params.get(id);if(value!==null&&(allowed[id]?allowed[id].includes(value):/^\d{4}-\d{2}-\d{2}$/.test(value)))$(id).value=value;}
 function status(){const n=nights($('chegada').value,$('saida').value);document.querySelector('.night-status').textContent=n>0?`${n} ${n===1?'noite escolhida':'noites escolhidas'}${n<2?' · mínimo de 2 noites.':'. As datas serão parte do pedido.'}`:'Escolha as datas para ver o número de noites.';if($('chegada').value)$('saida').min=$('chegada').value;}
 ['chegada','saida'].forEach(id=>$(id).addEventListener('input',status));status();
 function mode(){const email=form.elements.meio.value==='email';$('return-label').textContent=email?'E-mail (obrigatório)':'WhatsApp com DDD (obrigatório)';$('retorno').type=email?'email':'tel';$('retorno').inputMode=email?'email':'numeric';$('retorno').autocomplete=email?'email':'tel';$('retorno').placeholder=email?'voce@exemplo.com':'(51) 90000-0000';$('retorno').value='';$('retorno-error').textContent='';$('retorno').removeAttribute('aria-invalid');}
 form.querySelectorAll('[name="meio"]').forEach(i=>i.addEventListener('change',mode));
 const fmt=s=>new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(s+'T12:00:00'));
 function move(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:capture?'instant':'smooth'});}
 function setError(field,id,message){$(id).textContent=message;$(field).setAttribute('aria-invalid',String(Boolean(message)));}
 form.addEventListener('submit',e=>{e.preventDefault();const c=$('cabana').value,p=Number($('pessoas').value),a=$('chegada').value,b=$('saida').value,n=$('nome').value.trim(),r=$('retorno').value.trim(),m=form.elements.meio.value;
  const errs={pessoas:capacityError(c,p),datas:dateError(a,b),nome:n.length<2?'Informe seu nome.':'',retorno:m==='email'?isContactEmail($('retorno'))?'':invalidEmailMessage:isBrazilianPhone(r)?'':'Use o DDD e digite 11 números para celular ou 10 para telefone fixo.'};
  setError('pessoas','pessoas-error',errs.pessoas);setError('chegada','datas-error',errs.datas);$('saida').setAttribute('aria-invalid',String(Boolean(errs.datas)));setError('nome','nome-error',errs.nome);setError('retorno','retorno-error',errs.retorno);
  const first=Object.keys(errs).find(k=>errs[k]);$('form-error').hidden=!first;if(first){$('form-error').textContent='Confira os campos indicados antes de revisar.';$(first==='datas'?'chegada':first).focus();return;}
  const items=[['Cabana',cabins.get(c)?.name||'Escolher depois'],['Hóspedes',String(p)],['Chegada',fmt(a)],['Saída',fmt(b)],['Período',`${nights(a,b)} noites`],['Nome',n],[m==='email'?'E-mail':'WhatsApp',r],['Observações',$('observacoes').value.trim()||'Nenhuma']];
  $('request-summary').replaceChildren(...items.map(([k,v])=>{const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;div.append(dt,dd);return div;}));form.hidden=true;review.hidden=false;move(review);
 });
 $('edit-request').addEventListener('click',()=>{review.hidden=true;form.hidden=false;$('cabana').focus({preventScroll:true});form.scrollIntoView({block:'start',behavior:capture?'instant':'smooth'});});
 $('confirm-request').addEventListener('click',()=>{review.hidden=true;success.hidden=false;move(success);});
 $('restart-request').addEventListener('click',()=>{success.hidden=true;review.hidden=true;form.hidden=false;form.reset();['pessoas','chegada','saida','nome','retorno'].forEach(id=>$(id).removeAttribute('aria-invalid'));['pessoas-error','datas-error','nome-error','retorno-error'].forEach(id=>$(id).textContent='');$('form-error').hidden=true;mode();status();$('cabana').focus({preventScroll:true});form.scrollIntoView({block:'start',behavior:capture?'instant':'smooth'});});
}
if(capture)document.querySelectorAll('img').forEach(i=>i.loading='eager');
await Promise.all([...document.images].filter(i=>capture||i.loading!=='lazy'||i.complete).map(i=>i.decode().catch(()=>{})));await document.fonts.ready;
document.documentElement.dataset.siteReady='true';if(capture){document.documentElement.dataset.captureReady='true';if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView({block:'start',behavior:'instant'});}}
