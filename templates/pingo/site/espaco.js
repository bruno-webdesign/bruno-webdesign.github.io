import { attachPointerShift } from './pointer-shift.js';
import { setupLoopingRail } from './unit-gallery.js?v=pingo-time';
import { setupServiceCarousel } from './service-carousel.js?v=pingo-beneficios-compartilhados';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = document.documentElement.classList.contains('capture');

for (const carousel of document.querySelectorAll('[data-service-carousel]')) {
  setupServiceCarousel(carousel, reducedMotion, captureMode);
}

for (const card of document.querySelectorAll('.space-service, .space-community .space-reading-card')) {
  attachPointerShift(card);
}

for (const feature of document.querySelectorAll('[data-space-features]')) {
  const media = feature.querySelector('.space-feature-media');
  const slides = [...feature.querySelectorAll('.space-feature-track img')];
  const dots = feature.querySelector('.space-feature-dots');
  let selected = 0;
  let touchStart;

  const buttons = slides.map((slide, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Foto ${index + 1}: ${slide.alt}`);
    button.addEventListener('click', () => show(index));
    dots.append(button);
    return button;
  });

  function show(index) {
    selected = index;
    media.style.setProperty('--space-slide', index);
    slides.forEach((slide, slideIndex) => {
      const active = index === slideIndex;
      slide.setAttribute('aria-hidden', String(!active));
      buttons[slideIndex].setAttribute('aria-pressed', String(active));
    });
  }

  media.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') touchStart = [event.clientX, event.clientY];
  }, { passive: true });

  media.addEventListener('pointerup', event => {
    if (!touchStart) return;
    const [x, y] = touchStart;
    touchStart = undefined;
    const distance = event.clientX - x;
    if (Math.abs(distance) < 40 || Math.abs(distance) < Math.abs(event.clientY - y)) return;
    const next = Math.max(0, Math.min(slides.length - 1, selected - Math.sign(distance)));
    show(next);
  }, { passive: true });

  media.addEventListener('pointercancel', () => {
    touchStart = undefined;
  });
  show(0);
}

for (const gallery of document.querySelectorAll('.space-gallery, .space-team-portraits')) {
  const autoplayDelay = captureMode ? 0 : Number(gallery.dataset.galleryAutoplay ?? 0);
  setupLoopingRail(gallery, reducedMotion, autoplayDelay);
}

for (const controls of document.querySelectorAll('.space-rail-controls')) {
  const [previous, next] = controls.querySelectorAll('button');
  const rail = document.getElementById(previous.getAttribute('aria-controls'));
  const cards = [...rail.children];
  let destination;

  function updateControls() {
    const maxScroll = rail.scrollWidth - rail.clientWidth;
    controls.classList.toggle('is-overflowing', maxScroll > 2);
    previous.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= maxScroll - 2;
    if (Math.abs(rail.scrollLeft - destination) <= 2) destination = undefined;
  }

  const go = direction => {
    const maxScroll = rail.scrollWidth - rail.clientWidth;
    const positions = cards.map(card => Math.min(card.offsetLeft - cards[0].offsetLeft, maxScroll));
    const current = destination ?? rail.scrollLeft;
    destination = direction > 0
      ? positions.find(x => x > current + 2) ?? maxScroll
      : positions.findLast(x => x < current - 2) ?? 0;
    rail.scrollTo({ left: destination, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };

  for (const button of [previous, next]) {
    button.addEventListener('click', () => go(Number(button.dataset.railDirection)));
  }
  rail.addEventListener('scroll', updateControls, { passive: true });
  rail.addEventListener('scrollend', () => { destination = undefined; });
  rail.addEventListener('pointerdown', () => { destination = undefined; }, { passive: true });
  new ResizeObserver(() => {
    destination = undefined;
    updateControls();
  }).observe(rail);
  updateControls();
}

const video = document.getElementById('space-video');
let mediaInView = false;

function syncVideo() {
  if (captureMode || reducedMotion.matches || !mediaInView || document.hidden || navigator.connection?.saveData) {
    video.pause();
    return;
  }
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  video.play().catch(() => {
    // The poster remains available when autoplay is blocked.
  });
}

new IntersectionObserver(([entry]) => {
  mediaInView = entry.isIntersecting;
  syncVideo();
}, { threshold: .35 }).observe(video);
document.addEventListener('visibilitychange', syncVideo);
reducedMotion.addEventListener('change', syncVideo);
