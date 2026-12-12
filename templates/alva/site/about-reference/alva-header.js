(() => {
  // Menu and treatments panel behavior from the Alva header.
 const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav');
 const closeMenu=()=>{if(!menu)return;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');nav.hidden=true;document.body.classList.remove('menu-open');};
 menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.hidden=!open;document.body.classList.toggle('menu-open',open);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
 nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
const panel=document.querySelector('#mobile-nav');
const closePanel=()=>{if(menu?.getAttribute('aria-expanded')==='true')menu.click();menu?.focus()};
panel?.querySelector('.menu-close')?.addEventListener('click',closePanel);
if(menu){
  new MutationObserver(()=>{
    const open=menu.getAttribute('aria-expanded')==='true';
    document.body.style.overflow=open?'hidden':'';
    if(open)panel?.querySelector('.menu-main a')?.focus();
  }).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
}
panel?.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const items=[...panel.querySelectorAll('a,button')].filter(x=>x.getBoundingClientRect().width>0);
  if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
  else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}
});
const services=document.querySelector('.services-toggle');
const dropdown=document.querySelector('#services-dropdown');
const servicesBackdrop=document.querySelector('.services-backdrop');
if(services&&dropdown){
  const isOpen=()=>services.getAttribute('aria-expanded')==='true';
  const setOpen=(open,restoreFocus=false)=>{
    services.setAttribute('aria-expanded',String(open));
    if(restoreFocus||(!open&&dropdown.contains(document.activeElement)))services.focus();
    dropdown.inert=!open;
    dropdown.hidden=!open;
    if(servicesBackdrop){
      servicesBackdrop.inert=!open;
      servicesBackdrop.hidden=!open;
    }
  };
  services.addEventListener('click',()=>setOpen(!isOpen()));
  dropdown.querySelector('.dropdown-close')?.addEventListener('click',()=>setOpen(false,true));
  document.addEventListener('click',e=>{
    if(isOpen()&&!e.target.closest('.services-toggle,.services-dropdown'))setOpen(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&isOpen())setOpen(false,true);
  });
}
})();
