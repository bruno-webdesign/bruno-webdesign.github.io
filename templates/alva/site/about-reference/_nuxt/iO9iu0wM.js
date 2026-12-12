import{a as y}from"./COkvdYZ_.js";import{d as x,c as M,o as a,e as n,i as s,F as f,r as w,n as T,t,j as _,C as v,k as $,h as m,f as k,N,O as V,m as H,J as mounted}from"./C3LIzMiL.js";import S from"./Cur9xlOm.js";import{_ as I}from"./Det75Epw.js";const P={class:"contact",id:"localizacao","aria-label":"Filiais fictícias da Alva"},O={class:"static-content"},j={class:"h3 title"},q=["innerHTML"],z=["href"],Q={class:"small-img"},R=["src"],W={class:"mob-img-details"},X=["href"],G={class:"mob-hours"},J={class:"c3"},K={class:"c2"},U={class:"hover-content"},Y={class:"bg"},Z=["src"],ss={class:"content"},os={class:"title-wrap"},ts={class:"h2 marquee"},as=["innerHTML"],ns=["href"],es={class:"bottom"},cs={class:"wrap-work-hours"},rs={key:0,class:"work-hours"},_s={class:"days c3"},ls=["innerHTML"],is={key:1,class:"work-hours"},ds={class:"days c3"},hs=["innerHTML"],ps=x({__name:"Contact",setup(b){const{locations:r}=M();return(u,e)=>{const c=N,l=V;return a(),n("section",P,[e[1]||(e[1]=s("h1",{class:"h1 mob title-mob"},"Nossas filiais",-1)),(a(!0),n(f,null,w(k(r).slice(0,3),(o,i)=>{var d,h,p;return a(),n("article",{key:i,class:T(["work-place",`n${i+1}`])},[s("div",O,[s("h3",j,t(o.title),1),s("span",{class:"c2 address",innerHTML:o.address.name},null,8,q),s("a",{class:"h5 phone branch-whatsapp",href:o.whatsapp,tabindex:-1},t(o.phone),9,["href"]),_(c,{to:o.address.link,external:"",target:"_blank",class:"mob-map-link p2_link","aria-label":`Ver o bairro ${o.title} no mapa`},{default:v(()=>e[0]||(e[0]=[$(" Ver no mapa ")])),_:2},1032,["to"]),s("div",Q,[s("img",{src:o.image.medium,alt:"Imagem ilustrativa da filial",class:"inner-img"},null,8,R),s("div",W,[s("a",{class:"h4 branch-whatsapp",href:o.whatsapp,"aria-label":`WhatsApp ${o.title} ${o.phone}`},t(o.phone),9,["href","aria-label"]),s("div",G,[(a(!0),n(f,null,w(o.workHours,(g,C)=>(a(),n("div",{key:C,class:"wrap-hour"},[s("p",J,t(g.day),1),s("p",K,t(g.hour),1)]))),128))])])])]),s("div",U,[s("div",Y,[s("img",{src:o.image.normal,alt:"Imagem ilustrativa da filial",class:"inner-img main-img"},null,8,Z)]),s("div",ss,[s("div",os,[s("h3",ts,t(o.title),1)]),s("span",{class:"p2 address",innerHTML:o.address.name},null,8,as),s("a",{class:"h5 hover-phone branch-whatsapp",href:o.whatsapp,"aria-label":`WhatsApp ${o.title} ${o.phone}`},t(o.phone),9,["href","aria-label"]),s("div",es,[s("div",cs,[o.workHours[0]?(a(),n("div",rs,[s("span",_s,t((d=o.workHours[0])==null?void 0:d.day),1),s("span",{class:"time c2",innerHTML:o.workHours[0].hour},null,8,ls)])):m("",!0),o.workHours[1]?(a(),n("div",is,[s("span",ds,t((h=o.workHours[1])==null?void 0:h.day),1),s("span",{class:"time c2",innerHTML:(p=o.workHours[1])==null?void 0:p.hour},null,8,hs)])):m("",!0)]),_(c,{to:o.address.link,external:"",target:"_blank","hover-link-container":"",class:"phone-bottom","aria-label":`Ver o bairro ${o.title} no mapa`},{default:v(()=>[_(l,{text:"Ver no mapa",class:"map-btn"},{icon:()=>s("span",{class:"map-pin","aria-hidden":"true"})})]),_:2},1032,["to"])])])])],2)}),128))])}}}),us=H(ps,[["__scopeId","data-v-f51d99a6"]]),ms={class:"page",id:"conteudo"},ks=x({__name:"contact",async setup() {
  y({
    title: "Contato | Alva Odontologia",
    description: "Conheça as três filiais fictícias da Alva em Curitiba."
  });
  mounted(() => {
    if (location.hash === "#solicitacao" || location.hash === "#localizacao") {
      requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
    }
  });
  return () => {
    a();
    return n("main", ms, [
      _(us),
      _(S, {
        bgImage: "./about-reference/images/contact/contato.webp",
        text: "Agende sua consulta com nossa equipe"
      }),
      _(I)
    ]);
  };
}}),xs=H(ks,[["__scopeId","data-v-16aa89b6"]]);export{xs as default};
