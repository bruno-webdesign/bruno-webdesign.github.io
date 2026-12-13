const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#mobile-nav');
function menuState(){const open=menu.getAttribute('aria-expanded')==='true';menu.textContent=open?'Fechar':'Menu';document.body.style.overflow=open?'hidden':'';}
menu.addEventListener('click',menuState);nav.addEventListener('click',()=>{requestAnimationFrame(menuState);});document.addEventListener('keydown',e=>{if(e.key==='Escape')requestAnimationFrame(menuState);});
const about=document.querySelector('#sobre'),aboutDialog=document.createElement('dialog');aboutDialog.className='lume-about-dialog';aboutDialog.setAttribute('aria-labelledby','lume-bio-title');about.querySelector('h2').id='lume-bio-title';
const close=document.createElement('button');close.className='dialog-close';close.textContent='Fechar ×';close.setAttribute('aria-label','Fechar apresentação do estúdio');aboutDialog.append(close,about);document.body.append(aboutDialog);close.onclick=()=>aboutDialog.close();
nav.querySelector('[data-biography]').addEventListener('click',e=>{e.preventDefault();aboutDialog.showModal();});
const intro=document.createElement('div');intro.className='lume-intro';intro.setAttribute('aria-label','Filme de apresentação');intro.innerHTML='<video muted playsinline preload="metadata" poster="../../setores-v1/assets/lume-filme.jpg?v=2"><source src="../../setores-v1/assets/lume-filme.mp4" type="video/mp4"></video><p>Fotografia e filme</p><div class="intro-wordmark" aria-hidden="true">LUME</div><button>Pular introdução ↘</button>';
document.body.append(intro);const video=intro.querySelector('video');let introClosed=false;
function closeIntro(){if(introClosed)return;introClosed=true;video.pause();intro.classList.remove('playing');intro.setAttribute('hidden','');}
intro.querySelector('button').onclick=closeIntro;video.addEventListener('ended',closeIntro);video.addEventListener('error',closeIntro);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeIntro();});
let seen=false;try{seen=sessionStorage.getItem('lume-reference-intro')==='seen';}catch{}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!seen){intro.classList.add('playing');video.muted=true;video.play().then(()=>{try{sessionStorage.setItem('lume-reference-intro','seen');}catch{}}).catch(closeIntro);}else closeIntro();
