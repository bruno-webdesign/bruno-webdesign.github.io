import { invalidEmailMessage, isBrazilianPhone, isContactEmail } from '../../fidelidade-assets/contact-fields.js';

export function setupConsultationForm(params = new URLSearchParams(location.search)) {
 const form=document.querySelector('#consultation-form');if(!form)return;
 const name=form.elements.nome,contact=form.elements.retorno,success=document.querySelector('#form-success'),error=document.querySelector('#form-error');
 const interest=params.get('interesse');
 if([...form.elements.interesse.options].some(option=>option.value===interest))form.elements.interesse.value=interest;
 function clearError(input){input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');document.querySelector('#'+input.id+'-error').textContent='';}
 function setError(input,text){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',input.id+'-error');document.querySelector('#'+input.id+'-error').textContent=text;}
 function updateMode(){const email=form.elements.meio.value==='email';document.querySelector('#contact-label').innerHTML=(email?'E-mail':'WhatsApp com DDD')+' <span>(obrigatório)</span>';contact.type=email?'email':'tel';contact.inputMode=email?'email':'numeric';contact.placeholder=email?'voce@exemplo.com':'(41) 90000-0000';contact.value='';clearError(contact);}
 form.querySelectorAll('[name=meio]').forEach(r=>r.addEventListener('change',updateMode));
 name.addEventListener('input',()=>clearError(name));contact.addEventListener('input',()=>clearError(contact));
 form.addEventListener('submit',e=>{e.preventDefault();clearError(name);clearError(contact);error.hidden=true;let first=null;
 if(name.value.trim().length<2){setError(name,'Informe seu nome para continuar.');first=name;}
 const email=form.elements.meio.value==='email';
 if(email?!isContactEmail(contact):!isBrazilianPhone(contact.value)){setError(contact,email?invalidEmailMessage:'Use o DDD e digite 11 números para celular ou 10 para telefone fixo.');first=first||contact;}
 if(first){error.textContent='Confira os campos indicados antes de enviar.';error.hidden=false;first.focus();return;}
 form.hidden=true;success.hidden=false;success.focus();});
 document.querySelector('#restart-request').addEventListener('click',()=>{form.reset();updateMode();clearError(name);error.hidden=true;success.hidden=true;form.hidden=false;name.focus();});
 document.querySelector('#whatsapp-demo')?.addEventListener('click',()=>document.querySelector('#whatsapp-message').hidden=false);
}
