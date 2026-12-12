import { setupConsultationForm } from "./consultation-form.js";

(()=>{
 const params=new URLSearchParams(location.search),logo=['a','b','c'].includes(params.get('logo'))?params.get('logo'):'c';
 if(params.has('captura')){document.querySelectorAll('img').forEach(i=>i.loading='eager');Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>document.documentElement.dataset.captureReady='true');}
 document.documentElement.dataset.logo=logo;
 document.querySelectorAll('.brand-logo').forEach(img=>img.src=`assets/logo-${logo}-${img.dataset.color}.svg`);
 if(params.has('logo'))document.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&u.pathname.endsWith('.html')&&!u.pathname.endsWith('revisao.html')){u.searchParams.set('logo',logo);a.href=u.href;}});
 const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav');
 const closeMenu=()=>{if(!menu)return;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');nav.hidden=true;document.body.classList.remove('menu-open');};
 menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.hidden=!open;document.body.classList.toggle('menu-open',open);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
 nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 const tabs=[...document.querySelectorAll('[data-treatment]')];
 function showTreatment(slug){for(const tab of tabs){const selected=tab.dataset.treatment===slug;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;}document.querySelectorAll('[data-treatment-image]').forEach(fig=>fig.hidden=fig.dataset.treatmentImage!==slug);}
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>showTreatment(tab.dataset.treatment));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%tabs.length;if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();showTreatment(tabs[next].dataset.treatment);tabs[next].focus();}});});
 setupConsultationForm(params);
})();
