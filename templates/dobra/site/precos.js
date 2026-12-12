import { mountDialogMotion } from './dialog-motion.js';

const sections = {
  avulsa: 'Aulas avulsas',
  pacote: 'Pacotes de aulas',
  mensal: 'Planos mensais',
  individual: 'Sessões individuais',
  presente: 'Cartões-presente',
};
const modalities = { reformer: 'Reformer', solo: 'Solo' };
const classPlans = {
  reformer: { single: 85, packages: [390, 740, 1360], monthly: [290, 540, 750] },
  solo: { single: 60, packages: [275, 520, 950], monthly: [210, 390, 540] },
};
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const products = [
  {
    id: 'primeira-aula', type: 'avulsa', modality: '', name: 'Primeira aula', price: 45, credits: 1,
    validity: '7 dias', description: 'Uma aula de apresentação para conhecer o estúdio e escolher entre reformer e solo.',
  },
  {
    id: 'individual-reformer', type: 'individual', modality: 'reformer', name: 'Reformer individual',
    price: 150, credits: 1, validity: '30 dias', description: 'Uma aula de reformer com orientação individual.',
  },
  {
    id: 'individual-solo', type: 'individual', modality: 'solo', name: 'Solo e mobilidade individual',
    price: 115, credits: 1, validity: '30 dias', description: 'Uma sessão no colchonete com orientação individual.',
  },
];

for (const [modality, plan] of Object.entries(classPlans)) {
  const label = modalities[modality];
  products.push({
    id: `avulsa-${modality}`, type: 'avulsa', modality, name: `${label} avulso`,
    price: plan.single, credits: 1, validity: '30 dias', description: `Uma aula de ${label.toLowerCase()} em grupo.`,
  });
  [5, 10, 20].forEach((credits, index) => {
    products.push({
      id: `pacote-${modality}-${credits}`, type: 'pacote', modality, name: `${credits} aulas de ${label.toLowerCase()}`,
      price: plan.packages[index], credits, validity: `${[45, 60, 120][index]} dias`,
      description: `${credits} créditos para marcar aulas em grupo nos horários disponíveis.`,
    });
  });
  [4, 8, 12].forEach((credits, index) => {
    products.push({
      id: `mensal-${modality}-${credits}`, type: 'mensal', modality, name: `${label} mensal · ${credits} aulas`,
      price: plan.monthly[index], credits, validity: '1 mês',
      description: `${credits} aulas em grupo para usar dentro do mês.`,
    });
  });
}

for (const price of [100, 150, 200, 300]) {
  products.push({
    id: `presente-${price}`, type: 'presente', modality: '', name: `Cartão-presente de R$ ${price}`,
    price, validity: '6 meses', description: 'Crédito para presentear alguém com aulas na Dobra.',
  });
}

const productsById = new Map(products.map(product => [product.id, product]));
const filters = document.querySelector('#pricing-filters');
const search = filters.elements.busca;
const filterMenus = new Map([...filters.querySelectorAll('[data-pricing-filter]')].map(menu => [
  menu.dataset.pricingFilter,
  {
    menu,
    options: [...menu.querySelectorAll('input[type="checkbox"]')],
    applied: new Set(),
    count: menu.querySelector('.pricing-filter-count'),
  },
]));
const listing = document.querySelector('#pricing-products');
const cardTemplate = document.querySelector('#pricing-card');
const giftTemplate = document.querySelector('#pricing-gift-card');
const results = document.querySelector('#pricing-results');
const empty = document.querySelector('#pricing-empty');
const details = document.querySelector('#pricing-detail');
const basket = document.querySelector('#pricing-basket');
const detailMotion = mountDialogMotion(details);
const basketMotion = mountDialogMotion(basket);
const basketList = document.querySelector('#pricing-basket-list');
const basketStorage = 'dobra.pricing.selection';

function readSelection() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(basketStorage) ?? '[]');
    return new Map(saved.filter(([id, count]) =>
      productsById.has(id) && Number.isInteger(count) && count > 0 && count <= 99));
  } catch {
    return new Map();
  }
}

const selection = readSelection();

function productPrice(product) {
  return currency.format(product.price) + (product.type === 'mensal' ? ' / mês' : '');
}

function normalize(text) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function showDetails(product, trigger) {
  details.querySelector('#pricing-detail-title').textContent = product.name;
  details.querySelector('#pricing-detail-description').textContent = product.description;
  details.querySelector('#pricing-detail-validity').textContent = `Validade ilustrativa de ${product.validity}.`;
  details.querySelector('#pricing-detail-price').textContent = productPrice(product);
  details.querySelector('#pricing-detail-add').value = product.id;
  detailMotion.open(trigger);
}

function renderCard(product) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.querySelector('[data-category]').textContent = modalities[product.modality] || 'Pilates';
  card.querySelector('[data-validity]').textContent = product.validity;
  const name = card.querySelector('[data-name]');
  name.textContent = product.name;
  name.setAttribute('aria-label', `Detalhes de ${product.name}`);
  name.addEventListener('click', () => showDetails(product, name));
  card.querySelector('[data-credits]').textContent =
    product.credits === 1 ? '1 crédito' : `${product.credits} créditos`;
  card.querySelector('[data-description]').textContent = product.description;
  const price = card.querySelector('[data-price]');
  price.textContent = currency.format(product.price);
  if (product.type === 'mensal') {
    const cadence = document.createElement('span');
    cadence.className = 'pricing-cadence';
    cadence.textContent = ' / mês';
    price.append(cadence);
  }
  const addButton = card.querySelector('.pricing-add');
  addButton.setAttribute('aria-label', `Adicionar ${product.name}`);
  addButton.addEventListener('click', () => addProduct(product, addButton));
  return card;
}

function renderGiftCard(product) {
  const card = giftTemplate.content.firstElementChild.cloneNode(true);
  card.querySelector('[data-name]').textContent = product.name;
  card.querySelector('[data-price]').textContent = currency.format(product.price);
  card.querySelector('[data-gift-value]').textContent = `R$ ${product.price}`;
  const face = card.querySelector('.pricing-gift-face');
  face.querySelector('img').src = `assets/logo-${document.documentElement.dataset.logo || 'c'}-branco.svg`;
  face.setAttribute('aria-label', `Detalhes de ${product.name}`);
  face.addEventListener('click', () => showDetails(product, face));
  return card;
}

function isFilterActive({ applied, options }) {
  return applied.size > 0 && applied.size < options.length;
}

function matchesFilter(name, value) {
  const filter = filterMenus.get(name);
  return !isFilterActive(filter) || filter.applied.has(value);
}

function renderProducts() {
  const query = normalize(search.value.trim());
  const visible = products.filter(product => {
    const words = normalize([
      product.name, product.description, sections[product.type], modalities[product.modality],
    ].join(' '));
    return matchesFilter('tipo', product.type) &&
      (matchesFilter('modalidade', product.modality) || product.id === 'primeira-aula') &&
      words.includes(query);
  });

  listing.replaceChildren();
  for (const [type, name] of Object.entries(sections)) {
    const group = visible.filter(product => product.type === type);
    if (!group.length) continue;
    const section = document.createElement('section');
    const title = document.createElement('h3');
    const grid = document.createElement('div');
    section.className = 'pricing-group';
    section.dataset.type = type;
    title.id = `precos-${type}`;
    title.textContent = name;
    section.setAttribute('aria-labelledby', title.id);
    grid.className = type === 'presente' ? 'pricing-gift-grid' : 'pricing-grid';
    grid.append(...group.map(type === 'presente' ? renderGiftCard : renderCard));
    section.append(title, grid);
    listing.append(section);
  }
  results.textContent = visible.length === 1 ? '1 opção' : `${visible.length} opções`;
  empty.hidden = visible.length > 0;
}

function saveSelection() {
  try {
    sessionStorage.setItem(basketStorage, JSON.stringify([...selection]));
  } catch {
    // The current page still retains the selection if storage is unavailable.
  }
}

function addProduct(product, trigger) {
  const quantity = selection.get(product.id) ?? 0;
  selection.set(product.id, Math.min(quantity + 1, 99));
  saveSelection();
  renderBasket();
  basketMotion.open(trigger);
}

function renderBasket() {
  let total = 0;
  basketList.replaceChildren();
  for (const [id, quantity] of selection) {
    const product = productsById.get(id);
    total += product.price * quantity;
    const row = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = `${quantity} × ${product.name} · ${currency.format(product.price * quantity)}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'pricing-basket-remove';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', `Remover uma unidade de ${product.name}`);
    remove.addEventListener('click', () => {
      if (quantity === 1) selection.delete(id);
      else selection.set(id, quantity - 1);
      saveSelection();
      renderBasket();
      (basketList.querySelector('button') || basket.querySelector('form button')).focus();
    });
    row.append(text, remove);
    basketList.append(row);
  }
  document.querySelector('#pricing-basket-empty').hidden = selection.size > 0;
  document.querySelector('#pricing-basket-total').hidden = selection.size === 0;
  document.querySelector('#pricing-contact').hidden = selection.size === 0;
  document.querySelector('#pricing-total-amount').textContent = currency.format(total);
}

for (const filter of filterMenus.values()) {
  const { menu, options, count } = filter;
  const trigger = menu.querySelector('summary');
  const toggle = menu.querySelector('.pricing-filter-toggle');
  const confirm = menu.querySelector('.pricing-filter-confirm');
  const syncToggle = () => {
    toggle.textContent = options.every(option => option.checked) ? 'Desmarcar todos' : 'Selecionar todos';
  };

  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    options.forEach(option => { option.checked = filter.applied.has(option.value); });
    syncToggle();
  });
  menu.addEventListener('change', syncToggle);
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    trigger.focus();
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  toggle.addEventListener('click', () => {
    const check = options.some(option => !option.checked);
    options.forEach(option => { option.checked = check; });
    syncToggle();
  });
  confirm.addEventListener('click', () => {
    filter.applied = new Set(options.filter(option => option.checked).map(option => option.value));
    count.textContent = isFilterActive(filter) ? ` (${filter.applied.size})` : '';
    menu.open = false;
    trigger.focus();
    renderProducts();
  });
}

document.addEventListener('click', event => {
  const openMenu = filters.querySelector('.pricing-filter-menu[open]');
  if (openMenu && !openMenu.contains(event.target)) openMenu.open = false;
});

search.addEventListener('input', renderProducts);
filters.addEventListener('submit', event => event.preventDefault());
filters.addEventListener('reset', event => {
  event.preventDefault();
  search.value = '';
  for (const { menu, options, applied, count } of filterMenus.values()) {
    menu.open = false;
    applied.clear();
    count.textContent = '';
    options.forEach(option => { option.checked = false; });
  }
  renderProducts();
  search.focus();
});
document.querySelector('#pricing-detail-add').addEventListener('click', async event => {
  const product = productsById.get(event.currentTarget.value);
  if (await detailMotion.close()) addProduct(product, document.activeElement);
});

renderProducts();
