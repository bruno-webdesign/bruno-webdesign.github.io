'use strict';
(() => {
  const trigger = document.querySelector('[data-reveal-pricing]');
  const pricing = document.querySelector('#pacotes');
  if (!trigger || !pricing) return;

  trigger.addEventListener('click', () => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    pricing.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    pricing.focus({ preventScroll: true });
    pricing.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' });
  });
})();

// View-only motion; does not read or change catalog, form or review state.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mobile = matchMedia('(max-width: 767px)');
  const mobileThreshold = 0.18;
  const headings = '.hero-copy, .work-heading, .faq-left .center-title, .footer h2';
  const groups = [
    ['.hero-copy',0],['.hero-offer',0],['.about-note',0],
    ['.work-heading',0],['.work-board-exact',0],
    ['.services-board',300],
    ['.pricing-art',0],['.offer-panel',0],['.commercial-notes>div',150],
    ['.faq-left .center-title',0],['.faq-card',0],['.footer h2',0],['.conversation-box',300]
  ];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const visibleHeight = entry.boundingClientRect.height * mobileThreshold;
      const waitForCard = mobile.matches && !entry.target.matches(headings) && entry.rootBounds?.height > visibleHeight;
      if (waitForCard && entry.intersectionRatio < mobileThreshold) return;
      entry.target.classList.add('reference-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: [0, mobileThreshold] });
  groups.forEach(([selector,step]) => {
    document.querySelectorAll(selector).forEach((element,index) => {
      element.style.setProperty('--reference-delay',`${step === 150 ? index * step : step}ms`);
      element.classList.add('reference-reveal-ready');
      observer.observe(element);
    });
  });
})();
