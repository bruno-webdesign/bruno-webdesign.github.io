import { invalidEmailMessage, isBrazilianPhone, isContactEmail } from '../../fidelidade-assets/contact-fields.js';

const socialDialog = document.querySelector('#social-dialog');
if (socialDialog) {
  const title = socialDialog.querySelector('h2');
  for (const button of document.querySelectorAll('[data-social-channel]')) {
    button.addEventListener('click', () => {
      title.textContent = button.getAttribute('aria-label') ?? button.textContent.trim();
      socialDialog.showModal();
    });
  }
}

const params=new URLSearchParams(location.search),logo=['a','b','c'].includes(params.get('logo'))?params.get('logo'):'c';
document.documentElement.dataset.logo=logo;document.querySelectorAll('.brand-logo').forEach(i=>i.src=`assets/logo-${logo}-${i.dataset.color}.svg`);
if(params.has('logo'))document.querySelectorAll('a[href]').forEach(a=>{const url=new URL(a.getAttribute('href'),location.href);if(url.origin===location.origin&&url.pathname.endsWith('.html')){url.searchParams.set('logo',logo);a.href=url.href;}});
if(params.has('captura')){document.querySelectorAll('img').forEach(i=>i.loading='eager');Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>document.documentElement.dataset.captureReady='true');}
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav');
const closeMenu=()=>{menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Abrir menu');if(nav)nav.hidden=true;};
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.hidden=!open;});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
const schedule=document.querySelector('#schedule-filters'),form=document.querySelector('#trial-form');
if(schedule||form){
 const data=await(await fetch('schedule.json')).json(),slots=data.slots,byId=new Map(slots.map(s=>[s.id,s])),labels=Object.fromEntries(data.modalities.map(m=>[m.id,m.name]));
 const sessionLabel=s=>`${s.dayName} · ${s.time} · ${s.label}`;
 if(schedule){
  const modality=document.querySelector('#filter-modality'),day=document.querySelector('#filter-day'),period=document.querySelector('#filter-period');
  for(const [input,key]of [[modality,'modalidade'],[day,'dia'],[period,'periodo']])if([...input.options].some(o=>o.value===params.get(key)))input.value=params.get(key);
  const week=document.querySelector('#week-grid'),empty=document.querySelector('#empty-schedule'),count=document.querySelector('#schedule-count');
  function renderSchedule(updateURL=true){const filtered=slots.filter(s=>(modality.value==='todas'||s.modality===modality.value)&&(day.value==='todos'||s.day===day.value)&&(period.value==='todos'||s.period===period.value));week.replaceChildren();for(const d of data.days){const list=filtered.filter(s=>s.day===d.id);if(!list.length)continue;const section=document.createElement('section');section.className='day-column';const heading=document.createElement('h2');heading.textContent=d.name;const ul=document.createElement('ul');for(const s of list){const li=document.createElement('li'),a=document.createElement('a');a.className='session '+s.modality;const q=new URLSearchParams({turma:s.id});if(params.has('logo'))q.set('logo',logo);a.href='contato.html?'+q;a.setAttribute('aria-label',`Quero experimentar ${s.label}, ${s.dayName}, ${s.time}`);const time=document.createElement('time');time.dateTime=s.time;time.textContent=s.time;const type=document.createElement('span');type.className='session-type';type.textContent=s.label;const action=document.createElement('span');action.className='session-action';action.textContent='Quero experimentar';const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');action.append(arrow);a.append(time,type,action);li.append(a);ul.append(li);}section.append(heading,ul);week.append(section);}week.classList.toggle("single-day",week.children.length===1);empty.hidden=filtered.length!==0;week.hidden=!filtered.length;count.textContent=filtered.length===1?'1 horário no exemplo desta semana.':`${filtered.length} horários no exemplo desta semana.`;
   if(updateURL){const url=new URL(location.href);for(const [key,value,all]of [['modalidade',modality.value,'todas'],['dia',day.value,'todos'],['periodo',period.value,'todos']]){if(value===all)url.searchParams.delete(key);else url.searchParams.set(key,value);}history.replaceState(null,'',url);}}
  schedule.addEventListener('change',()=>renderSchedule());schedule.addEventListener('submit',e=>e.preventDefault());schedule.addEventListener('reset',()=>{modality.value='todas';day.value='todos';period.value='todos';renderSchedule();});document.querySelector('#reset-empty').addEventListener('click',()=>schedule.reset());renderSchedule(false);document.documentElement.dataset.scheduleReady='true';
 }
 if(form){
  const modality=form.elements.modalidade,slot=form.elements.turma,name=form.elements.nome,contact=form.elements.retorno,review=document.querySelector('#request-review'),success=document.querySelector('#request-success'),error=document.querySelector('#form-error'),summary=document.querySelector('#preference-summary');
  const existingModalities = new Set([...modality.options].map(option => option.value));
  for (const item of data.modalities) {
    if (!existingModalities.has(item.id)) modality.add(new Option(item.name, item.id));
  }
  function updatePreference(){const selected=byId.get(slot.value);summary.textContent=selected?'Sua preferência: '+sessionLabel(selected)+'. A escolha não reserva uma aula.':'Você pode combinar outro horário na conversa.';}
  function fillSlots(preferred=slot.value){const filtered=slots.filter(s=>modality.value==='ajuda'||s.modality===modality.value);slot.replaceChildren();const other=document.createElement('option');other.value='outro';other.textContent='Outro horário / combinar na conversa';slot.append(other);for(const s of filtered){const option=document.createElement('option');option.value=s.id;option.textContent=sessionLabel(s);slot.append(option);}slot.value=filtered.some(s=>s.id===preferred)?preferred:'outro';updatePreference();}
  const initial=byId.get(params.get('turma'));if(initial)modality.value=initial.modality;else if(labels[params.get('modalidade')])modality.value=params.get('modalidade');fillSlots(initial?.id||'outro');
  modality.addEventListener('change',()=>fillSlots());slot.addEventListener('change',()=>{const chosen=byId.get(slot.value);if(chosen&&modality.value==='ajuda'){modality.value=chosen.modality;fillSlots(chosen.id);}else updatePreference();});
  function clearError(input){input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');document.getElementById(input.id+'-error').textContent='';}
  function setError(input,message){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',input.id+'-error');document.getElementById(input.id+'-error').textContent=message;}
  function changeReturn(){const email=form.elements.meio.value==='email';document.querySelector('#return-label').innerHTML=(email?'E-mail':'WhatsApp com DDD')+' <span>(obrigatório)</span>';contact.value='';contact.type=email?'email':'tel';contact.inputMode=email?'email':'numeric';contact.placeholder=email?'voce@exemplo.com':'(41) 90000-0000';clearError(contact);}
  form.querySelectorAll('[name=meio]').forEach(r=>r.addEventListener('change',changeReturn));name.addEventListener('input',()=>clearError(name));contact.addEventListener('input',()=>clearError(contact));
  form.addEventListener('submit',e=>{e.preventDefault();error.hidden=true;clearError(name);clearError(contact);let first=null;if(name.value.trim().length<2){setError(name,'Informe seu nome para continuar.');first=name;}const email=form.elements.meio.value==='email';if(email?!isContactEmail(contact):!isBrazilianPhone(contact.value)){setError(contact,email?invalidEmailMessage:'Use o DDD e digite 11 números para celular ou 10 para telefone fixo.');first=first||contact;}if(first){error.textContent='Confira os campos indicados antes de revisar.';error.hidden=false;first.focus();return;}const selected=byId.get(slot.value),dl=document.querySelector('#request-summary');dl.replaceChildren();for(const [label,value]of [['Nome',name.value.trim()],['Modalidade',labels[modality.value]||'Quero ajuda para escolher'],['Horário',selected?sessionLabel(selected):'Outro horário / combinar na conversa'],[email?'E-mail':'WhatsApp',contact.value.trim()]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}form.hidden=true;review.hidden=false;review.focus();});
  document.querySelector('#edit-request').addEventListener('click',()=>{review.hidden=true;form.hidden=false;name.focus();});document.querySelector('#confirm-request').addEventListener('click',()=>{review.hidden=true;success.hidden=false;success.focus();});document.querySelector('#restart-request').addEventListener('click',()=>{form.reset();fillSlots('outro');changeReturn();clearError(name);error.hidden=true;success.hidden=true;form.hidden=false;name.focus();});document.documentElement.dataset.formReady='true';
  const agenda = document.querySelector('#agenda');
  if (agenda) {
    try {
      const { mountAgenda } = await import('./agenda.js?v=mobile-2');
      const request = document.querySelector('#solicitacao');
      const showRequest = () => {
        request.hidden = false;
        request.focus();
      };
      mountAgenda(agenda, data, {
        initialModality: initial?.modality || params.get('modalidade'),
        initialSlot: initial,
      });
      request.hidden = !initial && location.hash !== '#solicitacao';
      addEventListener('hashchange', () => {
        if (location.hash === '#solicitacao') showRequest();
      });
    } catch (error) {
      agenda.querySelector('#agenda-count').textContent = 'Não foi possível carregar a agenda. Recarregue a página para tentar de novo.';
      console.error(error);
    }
  }
 }
}
