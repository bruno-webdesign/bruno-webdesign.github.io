import { setupServiceCarousel, setupServiceVideos } from './service-carousel.js?v=pingo-videos-servicos';
import { attachPointerShift } from './pointer-shift.js';
import { setupLoopingRail } from './unit-gallery.js?v=pingo-galeria-automatica';

for (const card of document.querySelectorAll('.service-option-list > li')) {
  attachPointerShift(card);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = document.documentElement.classList.contains('capture');

for (const carousel of document.querySelectorAll('[data-service-carousel]')) {
  setupServiceCarousel(carousel, reducedMotion, captureMode);
}

for (const gallery of document.querySelectorAll('[data-service-gallery]')) {
  setupLoopingRail(gallery, reducedMotion, captureMode ? 0 : 4500);
}

setupServiceVideos(reducedMotion, captureMode);
