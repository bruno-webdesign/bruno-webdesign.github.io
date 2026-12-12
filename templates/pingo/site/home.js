import { invalidEmailMessage, isContactEmail } from '../../fidelidade-assets/contact-fields.js';
import { attachPointerShift } from './pointer-shift.js';
import { setupServiceVideos } from './service-carousel.js?v=pingo-videos-servicos';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = document.documentElement.classList.contains('capture');

setupServiceVideos(reducedMotion, captureMode);

const benefitCarousel = document.querySelector('.home-benefits-carousel');
const benefitStage = document.querySelector('#home-benefits-slides');
const benefitSlides = [...benefitStage.children];
const benefitControls = benefitCarousel.querySelector('.home-benefits-controls');
const benefitStatus = benefitCarousel.querySelector('.home-benefits-status');
const benefitCount = benefitSlides.length;
const benefitInterval = 5500;
let activeBenefit = 0;
let benefitTimer;
let benefitsInView = false;
let benefitsHovered = false;
let benefitTouch;

function setBenefitPosition(slide, position) {
  slide.dataset.benefitPosition = position;
  slide.style.setProperty('--benefit-position', position);
}

function drawBenefitSlides(direction) {
  // Move the offscreen photo to the entering side before it fades into view.
  const entering = benefitSlides[(activeBenefit + 2 * direction + benefitCount) % benefitCount];
  const outerPosition = 3 * direction;
  if (Number(entering.dataset.benefitPosition) === -outerPosition) {
    entering.dataset.resetting = '';
    setBenefitPosition(entering, outerPosition);
    entering.querySelector('.home-benefit-photo').getBoundingClientRect();
    delete entering.dataset.resetting;
  }

  benefitSlides.forEach((slide, index) => {
    const position = (index - activeBenefit + benefitCount + 2) % benefitCount - 2;
    setBenefitPosition(slide, position === 3 ? -outerPosition : position);
    slide.setAttribute('aria-hidden', String(index !== activeBenefit));
  });
}

function syncBenefitTimer() {
  clearTimeout(benefitTimer);
  if (!benefitsInView || benefitsHovered || benefitTouch || document.hidden || captureMode ||
      reducedMotion.matches || benefitCarousel.matches(':focus-within')) return;

  benefitTimer = setTimeout(() => moveBenefits(1), benefitInterval);
}

function moveBenefits(direction, announce = false) {
  activeBenefit = (activeBenefit + direction + benefitCount) % benefitCount;
  drawBenefitSlides(direction);

  if (announce) {
    const title = benefitSlides[activeBenefit].querySelector('h3').textContent;
    benefitStatus.textContent = `${activeBenefit + 1} de ${benefitCount}. ${title}`;
  }

  syncBenefitTimer();
}

drawBenefitSlides(1);
benefitStage.dataset.enhanced = '';
benefitControls.hidden = false;

for (const button of benefitControls.querySelectorAll('button')) {
  button.addEventListener('click', () => moveBenefits(Number(button.dataset.benefitStep), true));
}

benefitCarousel.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  moveBenefits(event.key === 'ArrowLeft' ? -1 : 1, true);
});

benefitCarousel.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  benefitsHovered = true;
  syncBenefitTimer();
});

benefitCarousel.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  benefitsHovered = false;
  syncBenefitTimer();
});

benefitStage.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary) return;
  benefitTouch = { id: event.pointerId, x: event.clientX, y: event.clientY };
  syncBenefitTimer();
});

benefitStage.addEventListener('pointermove', event => {
  if (event.pointerId !== benefitTouch?.id || reducedMotion.matches) return;
  const x = event.clientX - benefitTouch.x;
  const y = event.clientY - benefitTouch.y;
  if (Math.abs(x) < 8 || Math.abs(x) <= Math.abs(y)) return;

  benefitStage.dataset.dragging = '';
  benefitStage.style.setProperty('--benefit-drag', `${x}px`);
});

function finishBenefitTouch(event) {
  if (event.pointerId !== benefitTouch?.id) return;
  const x = event.clientX - benefitTouch.x;
  const y = event.clientY - benefitTouch.y;
  const swiped = event.type === 'pointerup' && Math.abs(x) > 36 && Math.abs(x) > Math.abs(y);
  benefitTouch = undefined;
  delete benefitStage.dataset.dragging;
  benefitStage.style.removeProperty('--benefit-drag');

  if (swiped) moveBenefits(x < 0 ? 1 : -1, true);
  else syncBenefitTimer();
}

benefitStage.addEventListener('pointerup', finishBenefitTouch);
benefitStage.addEventListener('pointercancel', finishBenefitTouch);
benefitCarousel.addEventListener('focusin', syncBenefitTimer);
benefitCarousel.addEventListener('focusout', () => requestAnimationFrame(syncBenefitTimer));
document.addEventListener('visibilitychange', syncBenefitTimer);
reducedMotion.addEventListener('change', syncBenefitTimer);
new IntersectionObserver(([entry]) => {
  benefitsInView = entry.intersectionRatio >= .2;
  syncBenefitTimer();
}, { threshold: .2 }).observe(benefitStage);

for (const tile of document.querySelectorAll('.home-service-link, .story-collage-frame, a.home-location-card')) {
  attachPointerShift(tile, tile.classList.contains('story-collage-frame') ? 40 : 20);
}

const newsletter = document.querySelector('#home-newsletter');
if (newsletter) {
  const email = document.querySelector('#home-news-email');
  const newsletterStatus = document.querySelector('#home-news-status');

  newsletter.addEventListener('input', () => {
    email.setCustomValidity('');
    newsletterStatus.textContent = '';
  });

  newsletter.addEventListener('submit', event => {
    event.preventDefault();
    if (!isContactEmail(email)) {
      email.setCustomValidity(invalidEmailMessage);
      email.reportValidity();
      return;
    }

    newsletter.reset();
    newsletterStatus.textContent = 'Inscrição de demonstração concluída.';
  });
}
