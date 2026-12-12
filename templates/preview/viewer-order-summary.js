import { addonQuantity, addonQuantityLimit, calculateSelection, cardInstallmentLabel, partCost, projectPayments } from '../../servicos/pricing.mjs';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = cents => currency.format(cents / 100);
const addonLabel = ({ addon, quantity }) => addon.quantity ? `${quantity} × ${addon.title}` : addon.title;

function addonMessage(items, formatPrice) {
  return items.map(item => `• *${item.addon.title}* · ${formatPrice(item)}\n${item.addon.description}`).join('\n\n');
}

export function bindOrderSummary(templateName, phone) {
  const dialog = document.querySelector('#viewer-order-summary');
  const scroll = dialog.querySelector('.viewer-summary-scroll');
  const catalog = JSON.parse(document.querySelector('#viewer-template-addons').textContent);
  catalog.paths = [{ id: 'template', options: [{ id: 'template', parts: ['template'] }] }];
  const list = dialog.querySelector('.viewer-summary-addons');
  const addonTemplate = document.querySelector('#viewer-summary-addon');
  const priceTemplate = document.querySelector('#viewer-summary-price');
  const updatedPrices = dialog.querySelector('.viewer-summary-updated-prices');
  const installments = dialog.querySelector('.viewer-summary-installments');
  const monthlyPrice = dialog.querySelector('.viewer-summary-monthly-price');
  const addedFeatures = dialog.querySelector('.viewer-summary-added');
  const size = dialog.querySelector('#viewer-summary-size');
  const base = dialog.querySelector('#viewer-summary-base');
  const included = dialog.querySelector('#viewer-summary-pages');
  const pageChoice = dialog.querySelector('#viewer-summary-page-choice');
  const totals = dialog.querySelector('.viewer-summary-totals');
  const projectTotal = dialog.querySelector('#viewer-summary-total');
  const monthlyRow = dialog.querySelector('#viewer-summary-monthly-row');
  const monthlyTotal = dialog.querySelector('#viewer-summary-monthly');
  const materials = dialog.querySelector('#viewer-summary-materials');
  const paymentTerms = dialog.querySelector('#viewer-summary-payment');
  const contact = dialog.querySelector('.viewer-summary-contact');
  let selection;

  dialog.querySelector('#viewer-summary-title').textContent = templateName;

  const items = catalog.addons.map(addon => {
    const card = addonTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector('strong').textContent = addon.title;
    card.querySelector('.viewer-summary-addon-description').textContent = addon.description;
    const price = card.querySelector('.viewer-summary-addon-price');
    const checkbox = card.querySelector('input');
    const stepper = card.querySelector('.viewer-summary-quantity');
    const count = stepper.querySelector('.viewer-summary-count');
    const subtotal = stepper.querySelector('.viewer-summary-subtotal');
    const decrease = stepper.querySelector('[data-step="-1"]');
    const increase = stepper.querySelector('[data-step="1"]');
    const rule = addon.quantity;
    const item = { addon, checkbox, price, quantity: addonQuantity(addon), unitCents: 0, monthlyCents: 0, updateQuantity };

    function updateQuantity() {
      if (!rule) return;
      stepper.hidden = !checkbox.checked;
      count.value = String(item.quantity);
      subtotal.textContent = money(item.unitCents * item.quantity);
      decrease.disabled = item.quantity <= rule.min;
      increase.disabled = item.quantity >= addonQuantityLimit(addon);
    }

    if (rule) {
      stepper.setAttribute('aria-label', `Quantidade de ${addon.title}`);
      decrease.setAttribute('aria-label', `Diminuir quantidade de ${addon.title}`);
      increase.setAttribute('aria-label', `Aumentar quantidade de ${addon.title}`);
      stepper.addEventListener('click', event => {
        const button = event.target.closest('[data-step]');
        if (!button || button.disabled) return;
        item.quantity = addonQuantity(addon, item.quantity + Number(button.dataset.step));
        updateQuantity();
        updateTotals();
      });
    }

    checkbox.addEventListener('change', () => {
      updateQuantity();
      updateTotals();
    });
    list.append(card);
    return item;
  });

  function priceRow(value, recurring = false) {
    const row = priceTemplate.content.firstElementChild.cloneNode(true);
    const [whole, fraction] = value.toLocaleString('pt-BR', {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    }).split(',');
    row.querySelector('.viewer-summary-price-whole').textContent = whole;
    row.querySelector('.viewer-summary-price-fraction').textContent = fraction ?? '';
    row.querySelector('.viewer-summary-price-cents').hidden = !fraction;
    row.querySelector('.viewer-summary-price-term').hidden = !recurring;
    return row;
  }

  function updateTotals() {
    const extras = items.filter(item => item.checkbox.checked);
    const hasExtras = extras.length > 0;
    const { initial, monthly, initialSaving, monthlySaving } = calculateSelection(catalog, {
      path: 'template',
      package: 'template',
      addons: extras.map(item => item.addon.id),
      quantities: Object.fromEntries(extras.map(item => [item.addon.id, item.quantity])),
    }, { now: selection.now });
    const buysBrand = extras.some(item => item.addon.id === 'marca');
    const buysTexts = extras.some(item => item.addon.id === 'textos');
    materials.textContent = [
      'Você envia as informações do negócio e as imagens.',
      buysBrand ? 'Aplico ao site a identidade criada para você.' : 'Você também envia sua identidade visual.',
      buysTexts ? 'Escrevo os textos selecionados. Você envia o conteúdo das demais páginas ou seções.' : 'Você envia os textos. A redação está disponível em Complementos.',
    ].join(' ');
    const { entry, delivery } = projectPayments(initial);
    paymentTerms.textContent = `No Pix, 50% de entrada (${currency.format(entry)}) e 50% na entrega (${currency.format(delivery)}).`;

    updatedPrices.replaceChildren(priceRow(initial));
    updatedPrices.hidden = !hasExtras;
    installments.textContent = cardInstallmentLabel(initial);
    monthlyPrice.replaceChildren(...(monthly ? [priceRow(monthly, true)] : []));
    monthlyPrice.hidden = !monthly;
    addedFeatures.replaceChildren(...extras.map(item => {
      const entry = document.createElement('li');
      const note = document.createElement('small');
      note.textContent = 'Adicionado ao pedido';
      const feature = item.addon.quantity ? addonLabel(item) : item.addon.feature ?? item.addon.title;
      entry.append(feature, note);
      return entry;
    }));
    addedFeatures.hidden = !hasExtras;
    totals.hidden = !hasExtras;
    projectTotal.textContent = currency.format(initial);
    monthlyRow.hidden = !monthly;
    monthlyTotal.textContent = `${currency.format(monthly)}/mês`;

    const projectAddons = extras.filter(item => item.unitCents);
    const recurringAddons = extras.filter(item => item.monthlyCents);
    const siteLines = [
      `*Site com template ${templateName}*`,
      selection.tier.maxPages === 1
        ? '• Uma página inicial adaptada do template.'
        : `• ${selection.label} à minha escolha entre as disponíveis no template.`,
      '• Adaptação das cores, das fontes e do conteúdo à minha marca.',
      buysTexts
        ? '• Aplicação das imagens e dos demais textos que eu enviar.'
        : '• Aplicação dos textos e das imagens que eu enviar.',
      '• Site adaptado para computador e celular.',
      '• Publicação do site e conexão do meu domínio.',
    ];
    if (projectAddons.length) siteLines.push(`Valor do site · ${currency.format(selection.tier.price)}`);

    const sections = ['Oi, Bruno! Quero seguir com esta seleção para o meu site.', siteLines.join('\n')];
    if (projectAddons.length) {
      const projectPrice = item => {
        const subtotal = money(item.unitCents * item.quantity);
        return item.addon.quantity ? `${item.quantity} × ${money(item.unitCents)} = ${subtotal}` : subtotal;
      };
      sections.push(`*Complementos do projeto*\n${addonMessage(projectAddons, projectPrice)}`);
    }

    const projectPayment = [
      `*Total do projeto · ${currency.format(initial)}*`,
      `• Cartão · ${cardInstallmentLabel(initial)}`,
      `• Pix · ${currency.format(entry)} na entrada e ${currency.format(delivery)} na entrega.`,
    ];
    if (initialSaving) projectPayment.push(`• Desconto já aplicado ao total · ${currency.format(initialSaving)}`);
    sections.push(projectPayment.join('\n'));

    if (recurringAddons.length) {
      const recurring = [
        `*Serviços mensais*\n${addonMessage(recurringAddons, item => `${money(item.monthlyCents)}/mês`)}`,
        `*Total mensal · ${currency.format(monthly)}/mês*`,
      ];
      if (monthlySaving) recurring.push(`Desconto já aplicado à mensalidade · ${currency.format(monthlySaving)}/mês`);
      sections.push(recurring.join('\n\n'));
    }

    const whatsapp = new URL(`https://wa.me/${phone}`);
    whatsapp.searchParams.set('text', sections.join('\n\n'));
    contact.href = whatsapp.href;
  }

  function fitSummaryHeight() {
    if (!dialog.open) return;

    const scrollTop = scroll.scrollTop;
    dialog.setAttribute('data-measuring', '');
    dialog.style.removeProperty('block-size');
    dialog.style.blockSize = `${dialog.getBoundingClientRect().height}px`;
    dialog.removeAttribute('data-measuring');
    scroll.scrollTop = scrollTop;
  }

  window.addEventListener('resize', fitSummaryHeight);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  return (tier, label) => {
    const now = Date.now();
    selection = { tier, label, now };
    catalog.packages.template = { price: tier.price };
    size.textContent = label;
    included.textContent = label;
    const pageCount = tier.minPages === tier.maxPages ? label : `de ${label}`;
    pageChoice.hidden = tier.maxPages === 1;
    pageChoice.textContent = pageChoice.hidden ? '' : `Você pode escolher ${pageCount} entre as páginas disponíveis neste template.`;
    base.textContent = tier.price.toLocaleString('pt-BR');

    for (const item of items) {
      const { addon } = item;
      const cost = partCost(catalog, addon.id, { now });
      item.unitCents = Math.round((addon.quantity?.price ?? cost.initial) * 100);
      item.monthlyCents = Math.round(cost.monthly * 100);
      const prices = [
        item.unitCents && `Pagamento único · + ${money(item.unitCents)}`,
        item.monthlyCents && `Mensalidade · + ${money(item.monthlyCents)}/mês`,
      ].filter(Boolean);
      item.price.textContent = addon.quantity
        ? `${money(item.unitCents)} ${addon.quantity.unit} · mínimo de ${addon.quantity.min}`
        : prices.join(' · ');
      item.updateQuantity();
    }
    updateTotals();
    dialog.showModal();
    fitSummaryHeight();
    scroll.scrollTop = 0;
  };
}
