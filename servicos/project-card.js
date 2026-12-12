'use strict';
// Follow the existing selector without changing packages, totals or saved choices.
(() => {
  const card=document.querySelector('.pricing-project-card');
  const title=document.querySelector('.pricing-art h3');
  const tabs=document.querySelector('.path-tabs');
  const image=card?.querySelector('img');
  if(!card||!image||!title||!tabs)return;
  const content={
    sites:{label:'Web design',colors:'azul e violeta',first:'Seu negócio.',last:'Na web.',src:'/servicos/assets/project-card/site-blue.webp'},
    identidade:{label:'Marca',colors:'tons de verde',first:'Sua marca.',last:'Com identidade.',src:'/servicos/assets/project-card/marca-green.png'},
    marca:{label:'Marca + site',colors:'rosa e violeta',first:'Sua marca.',last:'Bem apresentada.',src:'/servicos/assets/project-card/marca-pink.webp'},
    divulgacao:{label:'Divulgação',colors:'laranja e amarelo',first:'Sua próxima',last:'campanha.',src:'/servicos/assets/project-card/divulgacao-orange.webp'}
  };
  // Decode a service card only when requested, preserving the visible card during a switch.
  const ready=new Map();
  function prepare(id){
    if(!ready.has(id)){
      const preload=new Image();preload.src=content[id].src;
      ready.set(id,preload.decode().then(()=>true,()=>false));
    }
    return ready.get(id);
  }
  let currentPath;
  async function update(){
    const selected=tabs.querySelector('[aria-pressed="true"]');
    const id=selected?.dataset.path;
    const item=content[id];
    if(!item||currentPath===id)return;
    currentPath=id;
    if(!await prepare(id)||currentPath!==id)return;
    image.src=item.src;
    image.alt=`Cartão de ${item.label}: ${item.colors}.`;
    card.dataset.path=id;
    const first=document.createTextNode(item.first);
    const line=document.createElement('br');
    const last=document.createElement('em');last.textContent=item.last;
    title.replaceChildren(first,line,last);
  }
  new MutationObserver(update).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  update();
})();

