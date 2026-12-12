(() => {
  import('../../../fidelidade-assets/demo-contact.js');
  const base = '/templates/alva/site/';
  const resources = base + 'about-reference/';
  const request = window.fetch.bind(window);
  const isContactPage = document.body.classList.contains('page-contato');
  const isEditorialPage = document.body.hasAttribute('data-alva-editorial');

  const preloader = document.getElementById('preloader');
  const app = document.getElementById('__nuxt');
  const isHomePage = app.hasAttribute('data-reference-home');
  let heroImage;

  const heroObserver = new MutationObserver(() => {
    const selector = isContactPage ? '.contact .small-img img[src]' : '.hero .bg-img-wrap img[src]';
    heroImage = app.querySelector(selector);
    if (!heroImage) return;
    heroObserver.disconnect();

    if (heroImage.complete) {
      finishLoading();
    } else {
      heroImage.addEventListener('load', finishLoading);
      heroImage.addEventListener('error', finishLoading);
    }
  });
  const showLoader = preloader && setTimeout(() => {
    if (heroImage?.complete) {
      finishLoading();
    } else {
      preloader.hidden = false;
    }
  }, 500);
  const hideLoader = preloader && setTimeout(finishLoading, 6500);

  function finishLoading() {
    clearTimeout(showLoader);
    clearTimeout(hideLoader);
    heroObserver.disconnect();
    heroImage?.removeEventListener('load', finishLoading);
    heroImage?.removeEventListener('error', finishLoading);
    preloader.hidden = true;
  }

  if (preloader) heroObserver.observe(app, { childList: true, subtree: true });

  window.formatAlvaAboutPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (!digits) return '';
    if (digits.length < 3) return '(' + digits;
    const ddd = digits.slice(0, 2);
    const number = digits.slice(2);
    const prefixSize = number.length > 8 ? 5 : 4;
    return '(' + ddd + ') ' + number.slice(0, prefixSize)
      + (number.length > prefixSize ? '-' + number.slice(prefixSize) : '');
  };
  window.isAlvaAboutPhone = (value) => /^[1-9]{2}(?:9\d{8}|[2-5]\d{7})$/.test(value.replace(/\D/g, ''));

  window.__NUXT__ = {
    serverRendered: false,
    config: {
      public: { dev_mode: false },
      app: { baseURL: '/', buildId: '35a2f2e9-27d4-4a03-a127-a692dd3ea963', buildAssetsDir: resources + '_nuxt/', cdnURL: '' }
    }
  };

  window.fetch = (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    const method = options?.method ?? (input instanceof Request ? input.method : 'GET');
    if (method.toUpperCase() !== 'GET' && method.toUpperCase() !== 'HEAD') {
      return Promise.resolve(new Response(JSON.stringify({ simulated: true }), {
        headers: { 'Content-Type': 'application/json' }
      }));
    }
    if (isHomePage && url.origin === location.origin && url.pathname === '/api/common-data') {
      return Promise.all(['common-data.json', 'home-data.json'].map(file =>
        request(resources + file, options).then(response => response.json())
      )).then(([data, home]) => Response.json({ ...data, ...home }));
    }
    if ((isContactPage || isEditorialPage) && url.origin === location.origin && url.pathname === '/api/common-data') {
      const files = ['common-data.json', 'contact-locations.json'];
      if (isEditorialPage) files.push('home-data.json', 'laboratory-faqs.json');
      return Promise.all(files.map(file =>
        request(resources + file, options).then(response => response.json())
      )).then(([data, locations, home, faqs]) => Response.json({
        ...data,
        ...home,
        faqs: faqs ?? data.faqs,
        locations: locations.map(location => ({
          ...location,
          whatsapp: '#contato-demonstrativo'
        }))
      }));
    }
    if (url.origin === location.origin && /^\/api\/(about-page|common-data|home-page|technology-page|laboratory-page)$/.test(url.pathname)) {
      return request(resources + url.pathname.split('/').pop() + '.json', options);
    }
    return request(input, options);
  };

  const localRoutes = new Map([
    ['/', 'index.html'],
    ['/about', 'clinica.html'],
    ['/contact', 'contato.html'],
    ['/primeira-consulta', 'tecnologia.html'],
    ['/technology', 'tecnologia.html'],
    ['/laboratory', 'laboratorio.html'],
    ['/faq', 'laboratorio.html#duvidas'],
    ['/service/esthetic-dentistry', 'estetica.html'],
    ['/service/restorative-dentistry', 'restauracao.html'],
    ['/service/preventive-care', 'prevencao.html'],
    ['/service/beyond-the-smile', 'laboratorio.html']
  ]);
  if (isEditorialPage && ['#duvidas', '#solicitacao'].includes(location.hash)) {
    const id = location.hash.slice(1);
    const observer = new MutationObserver(() => {
      const section = document.getElementById(id);
      if (!section) return;
      observer.disconnect();
      requestAnimationFrame(() => section.scrollIntoView());
    });
    observer.observe(app, { childList: true, subtree: true });
  }
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href.startsWith('/') || href.startsWith('//')) return;
    const route = new URL(href, location.origin);
    const local = localRoutes.get(route.pathname);
    if (local) link.href = base + local;
    else if (!route.pathname.startsWith(base) || !route.pathname.endsWith('.html')) return;
    event.stopImmediatePropagation();
  }, true);
})();
