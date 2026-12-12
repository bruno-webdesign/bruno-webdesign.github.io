import { appendTemplateAreas, brandDetails, featuredCategories } from '../catalog-data.js';
import { createTemplateCard } from '../catalog-card.js';
import { bindViewerOrder, mountViewerOrder } from '../preview/viewer-order.js';
import { populateTemplatePages, templateSinglePage } from '../preview/viewer-pages.js';
import { bindViewerHelp } from '../preview/viewer-help.js';
import { cardInstallmentLabel } from '../../servicos/pricing.mjs';

const params = new URLSearchParams(location.search);
const slug = document.documentElement.dataset.template;
const status = document.querySelector('#detail-status');
const catalogReturn = document.querySelector('[data-catalog-return]');
const catalogURL = new URL('../', import.meta.url);
const previewURL = new URL('/templates/' + slug + '/previa/', location.origin);
const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0,
});
const commonTemplateFeatures = [
  'Layout adaptado para computador e celular',
  'Cores e fontes adaptadas à sua marca',
  'Aplicação dos textos e imagens que você enviar',
  'Publicação do site e conexão do domínio',
];

for (const key of ['categoria', 'plano']) {
  if (params.has(key)) {
    const value = params.get(key);
    catalogURL.searchParams.set(key, value);
    previewURL.searchParams.set(key, value);
  }
}
catalogURL.hash = 'lista-modelos';
catalogReturn.href = catalogURL;

async function readJSON(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error('Falha ao carregar ' + path);
  return response.json();
}

function renderPageLinks(pages) {
  const list = document.querySelector('#detail-pages');
  const groups = new Map();
  const groupItems = [];
  const links = [];
  for (const page of pages) {
    const link = document.createElement('a');
    link.className = 'detail-page';
    link.dataset.page = page.file;
    link.textContent = page.name;
    links.push(link);
    const item = document.createElement('li');
    item.append(link);
    if (!page.group) {
      list.append(item);
      continue;
    }
    if (!groups.has(page.group)) {
      const group = document.createElement('details');
      const label = document.createElement('summary');
      label.textContent = page.group;
      const groupList = document.createElement('ul');
      const groupItem = document.createElement('li');
      groupList.className = 'detail-pages-group';
      groupItem.className = 'detail-page-group';
      group.append(label, groupList);
      groupItem.append(group);
      groups.set(page.group, groupList);
      groupItems.push(groupItem);
    }
    groups.get(page.group).append(item);
  }
  list.append(...groupItems);
  return links;
}

function captureURL(templateSlug, file, device) {
  return new URL('./capturas/' + templateSlug + '/' + file.replace(/\.html$/, '') + '-' + device + '.webp', import.meta.url);
}

function setupGallery(template, pages, homeCapture) {
  const stage = document.querySelector('#detail-stage');
  const desktopCapture = document.querySelector('#detail-desktop-capture');
  const desktopScroll = document.querySelector('#detail-desktop-scroll');
  const mobileCapture = document.querySelector('#detail-mobile-capture');
  const phone = document.querySelector('.detail-phone');
  const phoneTime = document.querySelector('#detail-phone-time');
  const picker = document.querySelector('#template-page');
  const count = document.querySelector('#detail-gallery-count');
  const previewLinks = document.querySelectorAll('[data-detail-preview]');
  const deviceButtons = document.querySelectorAll('.detail-devices [data-device]');
  const pageLinks = renderPageLinks(pages);
  const home = pages.find(page => page.file === template.home);
  const galleryPages = [
    home ?? { name: 'Início', file: template.home },
    ...pages.filter(page => page.file !== template.home),
  ];
  let index = 0;
  let lastRegularIndex = 0;
  let swipeStart;

  populateTemplatePages(picker, home ? pages : [...pages, galleryPages[0]]);

  function showPage(position) {
    index = (position + galleryPages.length) % galleryPages.length;
    const page = galleryPages[index];
    if (page.file !== templateSinglePage.file) lastRegularIndex = index;
    const device = stage.dataset.device;
    const isMobile = device === 'celular';
    const showDesktopHome = !isMobile && page.file === template.home && Boolean(homeCapture?.frames?.length);
    desktopCapture.hidden = isMobile || showDesktopHome;
    desktopScroll.hidden = !showDesktopHome;
    if (showDesktopHome) {
      if (!desktopScroll.firstElementChild) {
        desktopScroll.setAttribute('aria-label', 'Home completa de ' + template.name + '. Role para ver todas as seções.');
        for (const [index, frame] of homeCapture.frames.entries()) {
          const image = document.createElement('img');
          image.className = 'detail-capture';
          image.width = homeCapture.width;
          image.height = frame.height;
          image.alt = index === 0 ? template.name + ' · Início da home' : '';
          image.draggable = false;
          image.decoding = 'async';
          if (index > 0) image.loading = 'lazy';
          image.src = new URL('./capturas/' + slug + '/home-desktop/' + frame.file, import.meta.url);
          desktopScroll.append(image);
        }
      }
      desktopScroll.scrollTop = 0;
    } else {
      const image = isMobile ? mobileCapture : desktopCapture;
      image.alt = template.name + ' · ' + page.name;
      image.src = captureURL(slug, page.file, device);
    }
    picker.value = page.file;
    count.textContent = (index + 1) + ' de ' + galleryPages.length;

    previewURL.searchParams.set('pagina', page.file);
    for (const link of previewLinks) link.href = previewURL;
  }

  function showDevice(device) {
    const isMobile = device === 'celular';
    stage.dataset.device = device;
    phone.hidden = !isMobile;
    const time = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format();
    phoneTime.textContent = time;
    phoneTime.dateTime = time;
    for (const button of deviceButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.device === device));
    }
    previewURL.searchParams.set('dispositivo', device);
    for (const link of pageLinks) {
      const pageURL = new URL(previewURL);
      pageURL.searchParams.set('pagina', link.dataset.page);
      link.href = pageURL;
    }
    showPage(index);
  }

  for (const button of deviceButtons) {
    button.addEventListener('click', () => showDevice(button.dataset.device));
  }
  document.querySelector('#detail-previous').addEventListener('click', () => showPage(index - 1));
  document.querySelector('#detail-next').addEventListener('click', () => showPage(index + 1));
  picker.addEventListener('change', () => showPage(galleryPages.findIndex(page => page.file === picker.value)));
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !event.isPrimary || desktopScroll.contains(event.target)) return;
    swipeStart = { x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', event => {
    if (!swipeStart || !event.isPrimary) return;
    const x = event.clientX - swipeStart.x;
    const y = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y)) showPage(index + (x < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { swipeStart = undefined; });

  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    phone.style.setProperty('--phone-scale', width / (402 * 1260 / 1152));
  }).observe(phone);
  showDevice(window.matchMedia('(max-width: 760px)').matches ? 'celular' : 'desktop');
  return ({ maxPages }) => {
    const singleIndex = galleryPages.findIndex(page => page.file === templateSinglePage.file);
    if (maxPages === 1 && index !== singleIndex) showPage(singleIndex);
    if (maxPages > 1 && index === singleIndex) showPage(lastRegularIndex);
  };
}

function setupRelatedTemplates(templates, category) {
  const track = document.querySelector('#detail-related-track');
  const previous = document.querySelector('#detail-related-previous');
  const next = document.querySelector('#detail-related-next');
  const requestedPlan = params.get('plano');
  const plan = ['essencial', 'sob-medida', 'completo'].includes(requestedPlan) ? requestedPlan : 'essencial';
  const sameCategory = new Set(category?.projects);
  const otherSlugs = Object.keys(templates)
    .filter(id => id !== slug && Object.hasOwn(brandDetails, id))
    .sort((a, b) => Number(sameCategory.has(b)) - Number(sameCategory.has(a)));

  for (const id of otherSlugs) {
    const item = document.createElement('li');
    const detailURL = new URL('/templates/' + id + '/', location.origin);
    detailURL.search = catalogURL.search;
    item.append(createTemplateCard({
      ...brandDetails[id], id, plan, href: detailURL, heading: 'h3',
    }));
    track.append(item);
  }

  function updateArrows() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  function scrollCards(direction) {
    const width = track.firstElementChild.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    track.scrollBy({ left: direction * (width + gap), behavior });
  }

  previous.addEventListener('click', () => scrollCards(-1));
  next.addEventListener('click', () => scrollCards(1));
  track.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(track);
}

function setupDetailBar(template) {
  const intro = document.querySelector('.detail-intro');
  const actions = intro.querySelector('.detail-actions-links');
  const bar = document.querySelector('.detail-bar');
  bar.querySelector('.detail-bar-thumb').src = captureURL(slug, template.home, 'desktop');

  function updateVisibility() {
    bar.inert = actions.getBoundingClientRect().bottom > 0;
  }

  window.addEventListener('scroll', updateVisibility, { passive: true });
  new ResizeObserver(updateVisibility).observe(intro);
  updateVisibility();
}

async function start() {
  if (!Object.hasOwn(brandDetails, slug)) {
    status.textContent = 'Escolha um template no catálogo para ver os detalhes.';
    return;
  }
  const [templates, offer, desktopHomes] = await Promise.all([
    readJSON('../preview/templates.json'),
    readJSON('/servicos/oferta-templates.json'),
    readJSON('./capturas/desktop-homes.json').catch(() => ({})),
    mountViewerOrder(document.querySelector('.detail-intro')),
  ]);
  const template = templates[slug];
  const category = featuredCategories.find(entry => entry.projects.includes(slug));
  if (category) {
    const categoryLink = document.querySelector('#detail-category');
    const categoryURL = new URL(catalogURL);
    categoryURL.searchParams.set('categoria', 'categoria-' + category.id);
    categoryLink.href = categoryURL;
    categoryLink.textContent = category.name;
    categoryLink.hidden = false;
  }
  document.title = template.name + ' · Templates | Bruno Nascimento';
  for (const label of document.querySelectorAll('[data-detail-name]')) label.textContent = template.name;
  const { areas, description, features } = brandDetails[slug];
  appendTemplateAreas(document.querySelector('#detail-areas'), areas);
  document.querySelector('#detail-description').textContent = description;
  const list = document.querySelector('#detail-features');
  for (const feature of [...commonTemplateFeatures, ...features]) {
    const item = document.createElement('li');
    item.textContent = feature;
    list.append(item);
  }

  const licenseDialog = document.querySelector('#detail-license-dialog');
  const licenseLink = document.querySelector('#detail-license-open');
  licenseLink.addEventListener('click', () => {
    licenseDialog.showModal();
    licenseDialog.scrollTop = 0;
  });
  licenseDialog.addEventListener('close', () => licenseLink.focus({ preventScroll: true }));

  const tiers = offer.faixas.map((tier, index) => ({
    minPages: index === 0 ? 1 : offer.faixas[index - 1].maxPages + 1,
    ...tier,
  }));
  const initialPrice = tiers[0].price;
  document.querySelector('#detail-price').textContent = money.format(initialPrice);
  document.querySelector('#detail-bar-installments').textContent = cardInstallmentLabel(initialPrice);
  const showTierPreview = setupGallery(template, [templateSinglePage, ...template.pages], desktopHomes[slug]);
  bindViewerOrder(template, tiers, showTierPreview, {
    trigger: document.querySelector('#detail-order-link'),
    footerTrigger: document.querySelector('.detail-bar [data-detail-order]'),
  });
  bindViewerHelp(slug, template, tiers);
  setupRelatedTemplates(templates, category);
  document.querySelector('#template-detail').hidden = false;
  status.hidden = true;
  setupDetailBar(template);
}

start().catch(() => {
  status.textContent = 'Não foi possível carregar os detalhes. Volte ao catálogo e tente novamente.';
});
