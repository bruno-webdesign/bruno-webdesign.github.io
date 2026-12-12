import { brandDetails, featuredCategories } from './catalog-data.js';
import { createTemplateCard, templateCover } from './catalog-card.js';
const catalog=JSON.parse(document.querySelector('#client-catalog-data').textContent);
const listedProjects = catalog.projects.filter(project => project.id !== 'modo');
const grid=document.querySelector('#client-models'),result=document.querySelector('#catalog-result');
const search=document.querySelector('#model-search');
const filterPill = document.querySelector('#catalog-filter-pill');
const filterPillLabel = filterPill.firstElementChild;
const query=new URLSearchParams(location.search);
const plan=Object.hasOwn(catalog.plans,query.get('plano'))?query.get('plano'):'essencial';
const useFullPreview = document.documentElement.dataset.templateViewer === 'public';
const searchKey=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR');
const heroStrip = document.querySelector('.catalog-hero-result .work-strip-inner');
const heroStripGroup = document.createElement('div');
heroStripGroup.className = 'work-strip-group';
for (const project of listedProjects) {
  const tile = document.createElement('div');
  tile.className = 'work-strip-tile work-strip-art';
  const image = document.createElement('img');
  image.src = templateCover(project.id, plan);
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  tile.append(image);
  heroStripGroup.append(tile);
}
heroStrip.append(heroStripGroup, heroStripGroup.cloneNode(true));

const categories = featuredCategories.map(category => ({
  ...category,
  value: 'categoria-' + category.id,
  models: category.projects.map(id => listedProjects.find(project => project.id === id)).filter(Boolean),
})).filter(category => category.models.length);
const previousCategories = new Map([
  ['categoria-hospedagem', 'categoria-arquitetura'],
  ['categoria-pets', 'categoria-comercio-servicos'],
]);

function listUrl(value = '') {
  const url = new URL(location.href);
  url.hash = 'lista-modelos';
  url.searchParams.delete('segmento');
  if (value) url.searchParams.set('categoria', value);
  else url.searchParams.delete('categoria');
  return url;
}

const categoryGrid = document.querySelector('.catalog-category-grid');
for (const category of categories) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.className = 'catalog-category-card';
  link.href = listUrl(category.value);
  link.dataset.category = category.value;

  const label = document.createElement('span');
  label.className = 'catalog-category-name';
  label.textContent = category.name;
  const media = document.createElement('span');
  media.className = 'catalog-category-media';
  for (const screenshot of category.previews) {
    const strip = document.createElement('span');
    strip.className = 'catalog-category-strip';
    const image = document.createElement('img');
    image.src = 'category-previews/' + screenshot + '.jpg';
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    strip.append(image);
    media.append(strip);
  }
  link.append(media, label);
  item.append(link);
  categoryGrid.append(item);
}

const categoryCards = categoryGrid.querySelectorAll('.catalog-category-card');
const categoryScrollMotion = matchMedia('(max-width: 767px) and (hover: none) and (prefers-reduced-motion: no-preference)');
let categoryScrollFrame = 0;

function scheduleCategoryScrollUpdate() {
  if (categoryScrollFrame) return;
  categoryScrollFrame = requestAnimationFrame(() => {
    categoryScrollFrame = 0;
    const center = innerHeight / 2;
    for (const card of categoryCards) {
      const { top, bottom } = card.getBoundingClientRect();
      card.classList.toggle('catalog-category-scroll-active', categoryScrollMotion.matches && top <= center && center < bottom);
    }
  });
}

function updateCategoriesOnScroll() {
  if (categoryScrollMotion.matches) scheduleCategoryScrollUpdate();
}

window.addEventListener('scroll', updateCategoriesOnScroll, { passive: true });
window.addEventListener('resize', updateCategoriesOnScroll);
categoryScrollMotion.addEventListener('change', scheduleCategoryScrollUpdate);
scheduleCategoryScrollUpdate();

function render(){
 const info=catalog.plans[plan],term=searchKey(search.value.trim());
 const filters = new URLSearchParams(location.search);
 const requestedFilter = filters.get('categoria') ?? filters.get('segmento');
 const requestedCategory = previousCategories.get(requestedFilter) ?? requestedFilter;
 const selectedCategory = categories.find(category => category.value === requestedCategory);
 const selectedProject = listedProjects.find(project => project.id === requestedCategory);
 const categoryFilter = selectedCategory?.value ?? selectedProject?.id ?? '';
 const filterName = selectedCategory?.name ?? selectedProject?.sector ?? '';
 filterPillLabel.textContent = filterName;
 filterPill.hidden = !filterName;
 if (filterName) filterPill.setAttribute('aria-label', 'Remover filtro: ' + filterName);
 for (const link of categoryGrid.querySelectorAll('.catalog-category-card')) {
  if (link.dataset.category === categoryFilter) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
 }
 const projects = listedProjects.filter(project => {
  const matchesCategory = selectedCategory ? selectedCategory.models.includes(project) : !categoryFilter || project.id === categoryFilter;
  const areas = brandDetails[project.id]?.areas ?? [];
  const keywords = [project.name, project.sector, ...areas].join(' ');
  return matchesCategory && (!term || searchKey(keywords).includes(term));
 });
 const cards=projects.map(project=>{
  const brand = brandDetails[project.id] ?? {
    name: project.name, areas: [project.sector],
  };
  let href = '/templates/';
  if (useFullPreview) {
    const detailParams = new URLSearchParams();
    if (categoryFilter) detailParams.set('categoria', categoryFilter);
    if (query.has('plano')) detailParams.set('plano', plan);
    href = '/templates/' + project.id + '/' + (detailParams.size ? '?' + detailParams : '');
  }
  return createTemplateCard({
    ...brand, id: project.id, plan, href,
    actionLabel: useFullPreview ? 'Ver detalhes' : 'Ver prévia',
    actionContext: useFullPreview ? '' : ' (' + info.name + ')',
    opensInNewTab: !useFullPreview,
  });
 });
 if(!cards.length){const empty=document.createElement('p');empty.className='catalog-empty';empty.textContent='Nenhum template com esse filtro. Experimente outro nome ou categoria.';cards.push(empty)}
 grid.replaceChildren(...cards);result.textContent=projects.length===1?'1 template para conhecer.':projects.length+' templates para conhecer.';
}
filterPill.addEventListener('click', () => {
  history.pushState(history.state, '', listUrl());
  render();
  search.focus({ preventScroll: true });
});
search.addEventListener('input', render);
window.addEventListener('popstate', render);
render();
