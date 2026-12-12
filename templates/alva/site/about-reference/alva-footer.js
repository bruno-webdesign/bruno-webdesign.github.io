import { setupConsultationForm } from '../consultation-form.js';

setupConsultationForm();

const footer = document.querySelector('.site-footer');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = new URLSearchParams(location.search).has('captura');
let curveFrame = 0;

function renderCurve() {
  curveFrame = 0;
  if (footer.hidden || innerWidth <= 800 || reducedMotion.matches || captureMode) return;

  const top = footer.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, (innerHeight * .85 - top) / (innerHeight * .95)));
  footer.style.setProperty('--footer-curve-scale', 1 + 1.7 * progress);
}

function scheduleCurve() {
  if (!curveFrame) curveFrame = requestAnimationFrame(renderCurve);
}

addEventListener('scroll', scheduleCurve, { passive: true });
addEventListener('resize', scheduleCurve);
reducedMotion.addEventListener('change', scheduleCurve);
new ResizeObserver(scheduleCurve).observe(footer);
scheduleCurve();

if (!reducedMotion.matches && !captureMode && 'IntersectionObserver' in window) {
  const heading = footer.querySelector('.footer-form-intro h2');
  heading.dataset.reveal = '';
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    heading.classList.add('is-visible');
    observer.disconnect();
  }, { threshold: .12 });
  observer.observe(heading);
}
