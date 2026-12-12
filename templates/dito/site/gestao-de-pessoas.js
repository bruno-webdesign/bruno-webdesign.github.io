const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const capture = document.documentElement.classList.contains('capture');

const motionObserver = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) target.toggleAttribute('data-in-view', isIntersecting);
});

for (const button of document.querySelectorAll('[data-rh-pause]')) {
  const section = button.closest('.rh-motion');
  const updateControl = () => { button.hidden = capture || reducedMotion.matches; };

  motionObserver.observe(section);
  reducedMotion.addEventListener('change', updateControl);
  updateControl();

  button.addEventListener('click', () => {
    const paused = section.toggleAttribute('data-paused');
    button.setAttribute('aria-label', `${paused ? 'Retomar' : 'Pausar'} animação ${button.dataset.rhPause}`);
  });
}

const viewport = document.querySelector('.rh-carousel-viewport');
const track = viewport.querySelector('.rh-carousel-track');
const cards = [...track.children];
const controls = document.querySelector('.rh-carousel-controls');
const status = document.querySelector('[data-rh-carousel-status]');
const buffer = 3;

// Repeat the edge cards so that the next two positions stay visible when the carousel wraps.
function cloneCards(items) {
  return items.map(item => {
    const clone = item.cloneNode(true);
    clone.inert = true;
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  });
}

track.prepend(...cloneCards(cards.slice(-buffer)));
track.append(...cloneCards(cards.slice(0, buffer)));
const positions = [...track.children];
let current = buffer;
let destination = null;
let settleTimer;
let previousWidth = viewport.clientWidth;

function stepWidth() {
  return positions[1].getBoundingClientRect().left - positions[0].getBoundingClientRect().left;
}

function scrollToCard(index, smooth = false) {
  viewport.scrollTo({ left: index * stepWidth(), behavior: smooth && !reducedMotion.matches && !capture ? 'smooth' : 'instant' });
}

function nearestCard() {
  return Math.round(viewport.scrollLeft / stepWidth());
}

function originalPosition(index) {
  return buffer + (index - buffer + cards.length) % cards.length;
}

function finishScroll() {
  const reached = nearestCard();
  current = originalPosition(reached);
  destination = null;
  if (reached !== current) scrollToCard(current);
  status.textContent = cards[current - buffer].querySelector('h3').textContent;
}

function changeLevel(direction) {
  const index = destination ?? nearestCard();
  const original = originalPosition(index);
  if (original !== index) scrollToCard(original);
  destination = original + direction;
  scrollToCard(destination, true);
}

viewport.addEventListener('scroll', () => {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(finishScroll, 150);
}, { passive: true });

viewport.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  changeLevel(event.key === 'ArrowLeft' ? -1 : 1);
});

for (const button of controls.querySelectorAll('button')) {
  button.addEventListener('click', () => changeLevel(Number(button.dataset.rhShift)));
}

new ResizeObserver(() => {
  const width = viewport.clientWidth;
  if (!width || width === previousWidth) return;
  previousWidth = width;
  clearTimeout(settleTimer);
  destination = null;
  scrollToCard(current);
}).observe(viewport);

scrollToCard(current);
controls.hidden = false;

const assessment = document.querySelector('#avaliacao-rh');
const openAssessment = document.querySelector('[data-rh-assess]');
const form = assessment.querySelector('form');
const result = assessment.querySelector('.rh-assessment-result');
const resultTitle = result.querySelector('h3');
const nextSteps = [
  'Escolha um tipo de pedido que chega toda semana. Registre por onde entra, quem responde e quanto tempo o pedido espera.',
  'Reúna as pessoas de referência de duas áreas. Escolham uma demanda em comum e combinem quem decide quando houver conflito de prioridade.',
  'Dê à próxima missão um prazo e uma entrega verificável. Reserve espaço na agenda da equipe e confira o resultado com quem pediu.',
  'Mapeie as habilidades disponíveis para uma missão real e experimente montar um grupo a partir desse mapa.',
  'Escolha um sinal de mudança, como um aumento no tempo de contratação. Teste uma resposta em uma área e compartilhe o que aprender antes de ampliar.',
];

if (!openAssessment.disabled && typeof assessment.showModal === 'function') {
  openAssessment.hidden = false;
  openAssessment.addEventListener('click', () => {
    assessment.returnValue = '';
    assessment.showModal();
  });
}

assessment.querySelector('.rh-assessment-close').addEventListener('click', () => assessment.close());
assessment.addEventListener('close', () => {
  const destination = assessment.returnValue === 'relatorio'
    ? document.querySelector('#rh-relatorio')
    : openAssessment;
  destination.focus({ preventScroll: true });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const answers = [...new FormData(form).values()].map(Number).sort((a, b) => a - b);
  const level = answers[1] - 1;
  resultTitle.textContent = cards[level].querySelector('h3').textContent;
  result.querySelector('p').textContent = nextSteps[level];
  form.hidden = true;
  result.hidden = false;
  resultTitle.focus({ preventScroll: true });
  assessment.scrollTop = 0;
});

result.querySelector('a').addEventListener('click', () => assessment.close('relatorio'));
result.querySelector('[data-rh-retry]').addEventListener('click', () => {
  form.reset();
  result.hidden = true;
  form.hidden = false;
  form.querySelector('select').focus();
});
