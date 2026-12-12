const carousel = document.querySelector('.dobra-offer');
const viewport = carousel.querySelector('.offer-viewport');
const track = carousel.querySelector('.offer-track');
const slides = [...track.children];
const dots = [...carousel.querySelectorAll('.offer-position button')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const capture = document.documentElement.dataset.captureMode === 'true';
const cycleDelay = 5000;
const transitionFallback = 2100;
const padding = 3;

track.prepend(...slides.slice(-padding).map(slide => slide.cloneNode(true)));
track.append(...slides.slice(0, padding).map(slide => slide.cloneNode(true)));
const cards = [...track.children];
let position = padding;
let moving = false;
let onScreen = false;
let autoplayTimer;
let transitionTimer;
let pointer;
let ignoreClickUntil = 0;

function slideIndex() {
  return (position - padding + slides.length) % slides.length;
}

function placeTrack(dragOffset = 0) {
  const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  track.style.setProperty('--offer-offset', `${-position * step + dragOffset}px`);
}

function updateControls() {
  const visible = Number(getComputedStyle(viewport).getPropertyValue('--offer-columns'));
  cards.forEach((card, index) => {
    const offscreen = index < position || index >= position + visible;
    card.inert = offscreen;
    card.setAttribute('aria-hidden', String(offscreen));
  });
  dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === slideIndex())));
}

function scheduleAutoplay() {
  clearTimeout(autoplayTimer);
  if (capture || motion.matches || !onScreen || pointer || document.hidden || viewport.contains(document.activeElement)) return;
  autoplayTimer = setTimeout(() => move(position + 1), cycleDelay);
}

function finishTransition() {
  const focused = document.activeElement;
  clearTimeout(transitionTimer);
  moving = false;
  track.classList.remove('is-moving');
  position = padding + slideIndex();
  placeTrack();
  updateControls();
  if (viewport.contains(focused) && focused.closest('.offer-card')?.inert) {
    cards[position].querySelector('.offer-card-image').focus({ preventScroll: true });
  }
}

function move(target) {
  if (moving) return;
  position = target;
  if (motion.matches || capture) {
    finishTransition();
  } else {
    moving = true;
    track.classList.add('is-moving');
    placeTrack();
    transitionTimer = setTimeout(finishTransition, transitionFallback);
  }
  dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === slideIndex())));
  scheduleAutoplay();
}

track.addEventListener('transitionend', event => {
  if (event.target === track && event.propertyName === 'transform') finishTransition();
});
carousel.querySelector('.offer-prev').addEventListener('click', () => move(position - 1));
carousel.querySelector('.offer-next').addEventListener('click', () => move(position + 1));
dots.forEach((dot, index) => dot.addEventListener('click', () => {
  if (index !== slideIndex()) move(index + padding);
}));
carousel.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  move(position + (event.key === 'ArrowLeft' ? -1 : 1));
});
viewport.addEventListener('pointerdown', event => {
  if (moving || !event.isPrimary || event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  scheduleAutoplay();
});

viewport.addEventListener('pointermove', event => {
  if (pointer?.id !== event.pointerId) return;
  const x = event.clientX - pointer.x;
  const y = event.clientY - pointer.y;
  if (!pointer.dragging && (Math.abs(x) < 10 || Math.abs(y) > Math.abs(x))) return;
  if (!pointer.dragging) viewport.setPointerCapture(event.pointerId);
  pointer.dragging = true;
  placeTrack(x);
});

function finishDrag(event) {
  if (pointer?.id !== event.pointerId) return;
  const { dragging, x } = pointer;
  pointer = undefined;
  const distance = event.clientX - x;
  if (dragging) {
    ignoreClickUntil = performance.now() + 350;
    const offset = event.type === 'pointerup' && Math.abs(distance) >= 45 ? Math.sign(-distance) : 0;
    move(position + offset);
  }
  scheduleAutoplay();
}

viewport.addEventListener('pointerup', finishDrag);
viewport.addEventListener('pointercancel', finishDrag);
viewport.addEventListener('pointerleave', event => {
  if (!pointer?.dragging) finishDrag(event);
});
viewport.addEventListener('click', event => {
  if (event.detail && performance.now() < ignoreClickUntil) event.preventDefault();
}, true);
viewport.addEventListener('focusin', scheduleAutoplay);
viewport.addEventListener('focusout', () => queueMicrotask(scheduleAutoplay));
viewport.addEventListener('dragstart', event => event.preventDefault());
document.addEventListener('visibilitychange', scheduleAutoplay);
motion.addEventListener('change', () => {
  if (moving && motion.matches) finishTransition();
  scheduleAutoplay();
});

viewport.classList.add('is-enhanced');
carousel.querySelector('.offer-navigation').hidden = false;
carousel.querySelector('.offer-footer').hidden = false;
new ResizeObserver(finishTransition).observe(viewport);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  scheduleAutoplay();
}).observe(viewport);
finishTransition();
