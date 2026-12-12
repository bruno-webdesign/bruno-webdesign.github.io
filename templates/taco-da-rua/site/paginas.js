const pointsForm = document.querySelector('#points-demo');

if (pointsForm) {
  const amount = pointsForm.elements.namedItem('amount');
  const total = pointsForm.querySelector('output');

  function updatePoints() {
    total.value = amount.validity.valid
      ? `${20 + Math.floor(amount.valueAsNumber)} pontos`
      : 'Informe um valor entre R$ 0 e R$ 5.000.';
  }

  pointsForm.addEventListener('input', updatePoints);
  pointsForm.addEventListener('submit', event => event.preventDefault());
  updatePoints();
}

const careerForm = document.querySelector('#career-demo');

if (careerForm) {
  const name = careerForm.elements.namedItem('name');
  const status = careerForm.querySelector('[role="status"]');
  careerForm.addEventListener('input', () => {
    name.setCustomValidity('');
    status.textContent = '';
  });
  careerForm.addEventListener('submit', event => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? '' : 'Digite um nome de exemplo.');
    if (!careerForm.reportValidity()) return;
    status.textContent = 'Candidatura simulada nesta página.';
  });
  careerForm.querySelector('button[type="submit"]').disabled = false;
}


const homeFilm = document.querySelector('#home-film');

if (homeFilm) {
  const hero = homeFilm.closest('.campaign-film');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  homeFilm.addEventListener('timeupdate', () => {
    const scene = homeFilm.currentTime < 2.75 ? '1' : homeFilm.currentTime < 5.35 ? '2' : '3';
    if (hero.dataset.scene !== scene) hero.dataset.scene = scene;
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) homeFilm.pause();
  });
  if (!reducedMotion.matches) homeFilm.play().catch(() => {});
}

const promoCards = document.querySelectorAll('.home-promo > a');

if (promoCards.length && 'IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const promoObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.dataset.promoMotion = isIntersecting ? 'playing' : 'paused';
    }
  });

  for (const card of promoCards) {
    const note = card.querySelector('.home-promo-note');
    const words = note.textContent.trim().split(/\s+/);
    note.replaceChildren(...words.flatMap((word, index) => {
      const segment = document.createElement('span');
      segment.style.setProperty('--promo-word-index', index);
      segment.textContent = word;
      return index ? [' ', segment] : [segment];
    }));
    card.dataset.promoMotion = 'paused';
    promoObserver.observe(card);
  }
}

const featureStages = document.querySelectorAll('[data-feature-stage]');

if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  for (const row of document.querySelectorAll('.careers-reasons-row')) {
    const copy = row.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    row.append(copy);
    row.classList.add('is-looping');
  }
}

if (featureStages.length && 'IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const featureObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting) continue;
      if (target.matches('.club-panel-slot, .careers-team-stage, .careers-team-cast, .feature-application-art') && intersectionRatio < .18) continue;
      if (target.matches('.about-story-art') && intersectionRatio < .4) continue;
      target.dataset.featureMotion = 'playing';
      featureObserver.unobserve(target);

      if (target.matches('.careers-team-stage')) {
        const panel = target.querySelector('.careers-team');
        const cast = panel.querySelector('.careers-team-cast');
        const animations = panel.getAnimations().map(animation => animation.finished);
        Promise.allSettled(animations).then(() => featureObserver.observe(cast));
      }
    }
  }, { threshold: [0, .18, .4] });

  for (const stage of featureStages) {
    stage.dataset.featureMotion = 'paused';
    if (!stage.matches('.careers-team-cast')) featureObserver.observe(stage);
  }
}

const arrowMotion = matchMedia('(min-width: 1025px) and (prefers-reduced-motion: no-preference)');

for (const link of document.querySelectorAll('.feature-arrow-link')) {
  const arrow = link.querySelector('svg');

  function playLinkMotion() {
    if (arrowMotion.matches) link.classList.add('is-animating');
  }

  function resetLinkMotion() {
    link.classList.remove('is-animating');
  }

  link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') playLinkMotion();
  });
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) playLinkMotion();
  });
  arrow.addEventListener('animationend', resetLinkMotion);
  arrow.addEventListener('animationcancel', resetLinkMotion);
}
