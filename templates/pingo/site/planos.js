import { setupServiceCarousel, setupServiceVideos } from './service-carousel.js?v=pingo-videos-servicos';
import { attachPointerShift } from './pointer-shift.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = document.documentElement.classList.contains('capture');

for (const step of document.querySelectorAll('.plan-steps > li, .story-founder')) {
  attachPointerShift(step);
}

const comparison = document.querySelector('.plan-table');
const mobilePlans = document.querySelector('.plan-mobile-tiers');
const comparisonRows = [...comparison.tBodies[0].rows];

for (const [offset, column] of [...comparison.tHead.rows[0].cells].slice(1).entries()) {
  const plan = document.createElement('article');
  plan.className = 'plan-mobile-plan';
  plan.dataset.planReveal = '';
  const heading = document.createElement('h3');
  heading.textContent = column.querySelector('strong').textContent;
  const description = column.querySelector('.plan-tier-description').cloneNode(true);
  const price = column.querySelector('.plan-tier-price').cloneNode(true);
  const features = document.createElement('dl');

  for (const row of comparisonRows) {
    const feature = document.createElement('div');
    const label = document.createElement('dt');
    const value = document.createElement('dd');
    label.textContent = row.cells[0].textContent;
    value.append(row.cells[offset + 1].firstElementChild.cloneNode(true));
    feature.append(label, value);
    features.append(feature);
  }

  plan.append(heading, description, price, features);
  const note = comparison.tFoot.rows[0].cells[offset + 1].querySelector('.plan-tier-note');
  if (note) plan.append(note.cloneNode(true));
  mobilePlans.append(plan);
}
document.documentElement.classList.add('plan-mobile-ready');

for (const carousel of document.querySelectorAll('[data-service-carousel]')) {
  setupServiceCarousel(carousel, reducedMotion, captureMode);
}

setupServiceVideos(reducedMotion, captureMode);
