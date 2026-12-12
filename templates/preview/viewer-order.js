import { bindOrderSummary } from './viewer-order-summary.js';

const pageLabel = count => `${count} ${count === 1 ? 'página' : 'páginas'}`;
export const templateTierLabel = ({ minPages, maxPages }) =>
  minPages === maxPages ? pageLabel(maxPages) : `${minPages} a ${pageLabel(maxPages)}`;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function reveal(element, delay = 0) {
  const id = 'viewer-order-reveal';
  element.getAnimations().find(animation => animation.id === id)?.cancel();
  if (reducedMotion.matches) return;

  element.animate(
    [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { id, duration: 240, delay, easing: 'cubic-bezier(.2, .65, .35, 1)', fill: 'backwards' },
  );
}

function tierCard(tier) {
  const card = document.createElement('label');
  card.className = 'viewer-order-plan';

  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'viewer-order-plan';
  input.value = String(tier.maxPages);

  const limit = document.createElement('strong');
  limit.className = 'viewer-order-limit';
  limit.textContent = templateTierLabel(tier);
  card.append(input, limit);
  return card;
}

export async function mountViewerOrder(after) {
  const sourceURL = new URL('index.html', import.meta.url);
  const response = await fetch(sourceURL);
  if (!response.ok) throw new Error('Opções do template indisponíveis');
  const source = document.createElement('template');
  source.innerHTML = await response.text();
  const panel = source.content.querySelector('#viewer-order');
  const summary = source.content.querySelector('#viewer-order-summary');
  for (const image of summary.querySelectorAll('img[src]')) {
    image.src = new URL(image.getAttribute('src'), sourceURL);
  }
  after.after(panel);
  document.body.append(
    summary,
    source.content.querySelector('#viewer-summary-price'),
    source.content.querySelector('#viewer-summary-addon'),
    source.content.querySelector('#viewer-template-addons'),
  );
}

export function bindViewerOrder(template, tiers, showTierPreview, {
  expanded = false,
  trigger = document.querySelector('#template-interest'),
  footerTrigger,
} = {}) {
  const panel = document.querySelector('#viewer-order');
  const cards = panel.querySelector('.viewer-order-plans');
  const prompt = panel.querySelector('.viewer-order-prompt');
  const price = panel.querySelector('.viewer-order-price');
  const priceAmount = price.querySelector('.viewer-order-amount');
  const submit = panel.querySelector('.viewer-order-submit');
  const openSummary = bindOrderSummary(template.name, panel.dataset.whatsappPhone);
  let selectedTier;

  cards.append(...tiers.map(tierCard));

  cards.addEventListener('change', event => {
    const tier = tiers.find(tier => tier.maxPages === Number(event.target.value));
    if (!tier) return;

    selectedTier = tier;
    showTierPreview(tier);
    const firstSelection = price.hidden;
    priceAmount.textContent = tier.price.toLocaleString('pt-BR');
    prompt.hidden = true;
    price.hidden = false;
    submit.hidden = false;
    reveal(price);
    if (firstSelection) reveal(submit, 45);
  });
  submit.addEventListener('click', () => {
    if (selectedTier) openSummary(selectedTier, templateTierLabel(selectedTier));
  });

  function setExpanded(expanded) {
    trigger.setAttribute('aria-expanded', String(expanded));
    footerTrigger?.setAttribute('aria-expanded', String(expanded));
    panel.toggleAttribute('data-expanded', expanded);
    if (!expanded) trigger.focus({ preventScroll: true });
    panel.inert = !expanded;
  }

  function closeOnEscape(event) {
    if (event.key !== 'Escape' || event.defaultPrevented || !panel.hasAttribute('data-expanded')) return;
    setExpanded(false);
  }

  trigger.addEventListener('click', () => setExpanded(!panel.hasAttribute('data-expanded')));
  trigger.addEventListener('keydown', closeOnEscape);
  if (footerTrigger) {
    footerTrigger.addEventListener('click', () => {
      setExpanded(true);
      trigger.focus({ preventScroll: true });
      trigger.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
    footerTrigger.addEventListener('keydown', closeOnEscape);
  }
  panel.addEventListener('keydown', closeOnEscape);
  panel.querySelector('.viewer-order-close').addEventListener('click', () => setExpanded(false));
  trigger.hidden = false;
  if (expanded) setExpanded(true);
}

