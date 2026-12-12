const params=new URLSearchParams(location.search),logo=['a','b','c'].includes(params.get('logo'))?params.get('logo'):'c';document.documentElement.dataset.logo=logo;
document.querySelectorAll('.brand-logo').forEach(i=>i.src=`assets/logo-${logo}-${i.dataset.color}.svg`);
if(params.has('logo'))document.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&u.pathname.endsWith('.html')&&!u.pathname.endsWith('revisao.html')){u.searchParams.set('logo',logo);a.href=u.href;}});
document.documentElement.dataset.siteReady='true';
if(params.has('captura')){document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.getAttribute('src')?i.decode().catch(()=>{}):Promise.resolve()));await document.fonts.ready;document.documentElement.dataset.captureReady='true';}
