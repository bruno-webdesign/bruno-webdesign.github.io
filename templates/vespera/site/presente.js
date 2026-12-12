const dialog = document.querySelector('#gift-summary');
const price = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const wholePrice = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
});
const boxPrice = 35;
const tabs = [...document.querySelectorAll('.gift-tab:not(:disabled)')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const cartButton = document.querySelector('.gift-cart-trigger');
const cartCount = cartButton.querySelector('.gift-cart-count');
const summaryItems = dialog.querySelector('[data-summary-items]');
const itemTemplate = document.querySelector('#gift-summary-item');
const productForms = [...document.querySelectorAll('.gift-product-form')];
const cartStorageKey = 'vespera-presente-carrinho';
let openingMotion;
let summaryClosing = false;

function physicalCartItem(selection) {
  const form = productForms.find((product) => product.dataset.giftProduct === selection?.product);
  if (!form) return null;
  const { product, quantity, box } = selection;
  const unitValue = Number(form.dataset.credit);
  if (box && ![...form.elements.caixa.options].some((option) => option.value === box)) return null;
  const boxTotal = box ? boxPrice * quantity : 0;
  const total = unitValue * quantity + boxTotal;
  if (!Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(total)) return null;

  return {
    product, quantity, box, unitValue, total,
    title: `${quantity} × ${form.dataset.title}`,
    option: box ? `Caixa ${box} · ${price.format(boxTotal)}` : 'Sem caixa para presente',
  };
}

function loadGiftCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartStorageKey));
    return Array.isArray(saved) ? saved.map(physicalCartItem).filter(Boolean) : [];
  } catch {
    return [];
  }
}

const giftCart = loadGiftCart();

function updateCartCount() {
  const quantity = giftCart.reduce((sum, item) => sum + BigInt(item.quantity), 0n);
  cartCount.hidden = quantity === 0n;
  cartCount.textContent = quantity > 99n ? '99+' : String(quantity);
  cartButton.setAttribute('aria-label', quantity === 0n ? 'Carrinho vazio'
    : `Carrinho, ${quantity} ${quantity === 1n ? 'cartão' : 'cartões'}`);
}

function saveGiftCart() {
  try {
    const selection = giftCart.map(({ product, quantity, box }) => ({ product, quantity, box }));
    sessionStorage.setItem(cartStorageKey, JSON.stringify(selection));
  } catch {
    // The cart remains available while the page is open.
  }
  updateCartCount();
}

function selectTab(tab) {
  for (const other of tabs) {
    const active = other === tab;
    other.setAttribute('aria-selected', String(active));
    other.tabIndex = active ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    const targets = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const target = tabs[targets[event.key]];
    selectTab(target);
    target.focus();
  });
});

function moveSummary(from, to) {
  return dialog.animate({ transform: [from, to] }, {
    duration: 350,
    easing: getComputedStyle(dialog).getPropertyValue('--ease').trim(),
    fill: 'both',
  });
}

function renderSummaryItem({ title, unitValue, option = '', details = [], total }, index, removable) {
  const item = itemTemplate.content.firstElementChild.cloneNode(true);
  item.querySelector('[data-summary-title]').textContent = title;
  item.querySelector('[data-summary-value]').textContent = price.format(unitValue);
  item.querySelector('[data-summary-subtotal]').textContent = price.format(total);
  const remove = item.querySelector('[data-summary-remove]');
  remove.hidden = !removable;
  remove.dataset.summaryRemove = String(index);
  remove.setAttribute('aria-label', `Remover ${title}`);

  const optionText = item.querySelector('[data-summary-option]');
  optionText.textContent = option;
  optionText.hidden = !option;

  const detailList = item.querySelector('[data-summary-details]');
  const rows = details.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const definition = document.createElement('dd');
    term.textContent = label;
    definition.textContent = value;
    row.append(term, definition);
    return row;
  });
  detailList.replaceChildren(...rows);
  detailList.hidden = !rows.length;
  return item;
}

function renderSummary(items, total, removable = false) {
  summaryItems.replaceChildren(...items.map((item, index) => renderSummaryItem(item, index, removable)));
  dialog.querySelector('[data-summary-empty]').hidden = items.length > 0;
  dialog.querySelector('[data-summary-total]').textContent = price.format(total);
}

function renderGiftCart() {
  const total = giftCart.reduce((sum, item) => sum + BigInt(item.total), 0n);
  renderSummary(giftCart, total, true);
}

function openSummary() {
  dialog.showModal();
  if (!reducedMotion.matches) openingMotion = moveSummary('translateX(100%)', 'translateX(0)');
}

updateCartCount();
cartButton.addEventListener('click', () => {
  renderGiftCart();
  openSummary();
});

summaryItems.addEventListener('click', (event) => {
  const remove = event.target.closest('[data-summary-remove]');
  if (!remove || summaryClosing) return;
  const index = Number(remove.dataset.summaryRemove);
  giftCart.splice(index, 1);
  saveGiftCart();
  renderGiftCart();
  const nextRemove = summaryItems.querySelectorAll('[data-summary-remove]')[Math.min(index, giftCart.length - 1)];
  (nextRemove ?? dialog.querySelector('.gift-summary-close')).focus();
});

async function closeSummary() {
  if (!dialog.open || summaryClosing) return;
  summaryClosing = true;
  const currentPosition = getComputedStyle(dialog).transform;
  openingMotion?.cancel();
  openingMotion = undefined;

  const closingMotion = reducedMotion.matches ? null : moveSummary(currentPosition, 'translateX(100%)');
  if (closingMotion) await closingMotion.finished.catch(() => {});

  dialog.close();
  closingMotion?.cancel();
  summaryClosing = false;
}

for (const eventName of ['submit', 'cancel']) {
  dialog.addEventListener(eventName, (event) => {
    event.preventDefault();
    closeSummary();
  });
}

dialog.addEventListener('click', (event) => {
  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) closeSummary();
});

for (const form of productForms) {
  const { quantidade, incluirCaixa, caixa } = form.elements;
  const unitCredit = Number(form.dataset.credit);
  const buttons = form.querySelectorAll('[data-quantity-step]');
  const decrease = form.querySelector('[data-quantity-step="-1"]');
  const boxPicker = form.querySelector('.gift-box-picker');
  const submit = form.querySelector('.gift-submit');

  function updateOptions() {
    const quantity = quantidade.valueAsNumber;
    const unitTotal = unitCredit + (incluirCaixa.checked ? boxPrice : 0);
    const validQuantity = Number.isSafeInteger(quantity * unitTotal) && quantidade.validity.valid;
    decrease.disabled = !(validQuantity && quantity > 1);
    boxPicker.hidden = caixa.disabled = !incluirCaixa.checked;
    submit.disabled = !validQuantity;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const current = quantidade.validity.valid && Number.isSafeInteger(quantidade.valueAsNumber)
        ? quantidade.valueAsNumber : 1;
      quantidade.valueAsNumber = Math.max(1, current + Number(button.dataset.quantityStep));
      updateOptions();
    });
  }
  form.addEventListener('input', updateOptions);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const item = physicalCartItem({
      product: form.dataset.giftProduct,
      quantity: quantidade.valueAsNumber,
      box: incluirCaixa.checked ? caixa.value : '',
    });
    if (!item) return;
    giftCart.push(item);
    saveGiftCart();
    renderGiftCart();
    openSummary();
  });
  updateOptions();
}

for (const form of document.querySelectorAll('.gift-personal-form')) {
  const { valor, valorPersonalizado, destinatario, dedicatoria } = form.elements;
  const customField = form.querySelector('.gift-custom-value');
  const submit = form.querySelector('.gift-submit');
  const preview = destinatario ? document.querySelector('.gift-digital-paper') : null;

  function amount() {
    return valor.value === 'outro' ? valorPersonalizado.valueAsNumber : Number(valor.value);
  }

  function updatePersonalization() {
    const isCustom = valor.value === 'outro';
    customField.hidden = valorPersonalizado.disabled = !isCustom;
    valorPersonalizado.required = isCustom;
    const credit = amount();
    const validAmount = credit >= 1 && Number.isSafeInteger(Math.round(credit * 100))
      && valorPersonalizado.validity.valid;
    submit.disabled = !validAmount;
    if (!preview) return;

    preview.querySelector('[data-gift-recipient]').textContent =
      destinatario.value.trim() || 'Para quem você quer presentear';
    preview.querySelector('[data-gift-message]').textContent =
      dedicatoria.value.trim() || 'Seu recado aparece aqui.';
    const previewPrice = Number.isInteger(credit) ? wholePrice : price;
    preview.querySelector('[data-gift-credit]').textContent = validAmount ? previewPrice.format(credit) : 'Valor a definir';
    form.querySelector('[data-gift-counter]').textContent = `${dedicatoria.value.length}/${dedicatoria.maxLength}`;
  }

  form.addEventListener('input', updatePersonalization);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const details = [];
    if (destinatario?.value.trim()) details.push(['Para', destinatario.value.trim()]);
    if (dedicatoria?.value.trim()) details.push(['Dedicatória', dedicatoria.value.trim()]);
    const total = amount();
    renderSummary([{ title: form.dataset.giftFormat, unitValue: total, details, total }], total);
    openSummary();
  });
  updatePersonalization();
}
