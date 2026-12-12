const motion=matchMedia('(prefers-reduced-motion: reduce)');
const menuButton=document.querySelector('.menu-toggle,.menu-button');
if(menuButton){const syncMenu=()=>{document.body.style.overflow=menuButton.getAttribute('aria-expanded')==='true'?'hidden':''};new MutationObserver(syncMenu).observe(menuButton,{attributes:true,attributeFilter:['aria-expanded']});document.querySelector('.menu-dialog')?.addEventListener('close',()=>{document.body.style.overflow=''});}
document.querySelector('#mobile-nav')?.addEventListener('click',e=>{if(e.target.closest('a'))document.body.style.overflow=''});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.style.overflow=''});
