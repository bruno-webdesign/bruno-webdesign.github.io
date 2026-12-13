const schedule=document.querySelector('#schedule');
const images={'Danças urbanas':'ginga-urbano','Contemporâneo':'ginga-contemporaneo','Ballet adulto':'ginga-ballet'};
function decorateSchedule(){for(const row of schedule.querySelectorAll('.schedule-row')){if(row.dataset.decorated)continue;row.dataset.decorated='true';const title=row.querySelector('h3').textContent;const photo=document.createElement('img');photo.className='schedule-photo';photo.src='../../setores-v1/assets/'+images[title]+'.webp';photo.alt='Prática de '+title.toLowerCase();photo.width=600;photo.height=400;photo.loading='lazy';row.prepend(photo);}}
decorateSchedule();new MutationObserver(decorateSchedule).observe(schedule,{childList:true});
const menu=document.querySelector('.menu-toggle');
menu.addEventListener('click',()=>{document.body.style.overflow=menu.getAttribute('aria-expanded')==='true'?'hidden':'';});
document.querySelector('#mobile-nav').addEventListener('click',e=>{if(e.target.closest('a'))document.body.style.overflow='';});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.style.overflow='';});
