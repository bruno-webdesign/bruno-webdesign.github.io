export function setupServiceCarousel(carousel, reducedMotion, captureMode) {
  const track = carousel.querySelector('[data-service-slides]');
  const slides = [...track.children];
  const buttons = [...carousel.querySelectorAll('[data-service-slide]')];
  const captions = [...carousel.querySelectorAll('[data-service-caption]')];
  const benefitButtons = [...carousel.querySelectorAll('[data-service-benefit]')];
  let active = 0;

  function render(index) {
    active = index;
    for (const button of buttons) {
      const selected = Number(button.dataset.serviceSlide) === index;
      if (selected) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  }

  function renderBenefit(id) {
    for (const caption of captions) caption.setAttribute('aria-hidden', String(caption.id !== id));
    for (const button of benefitButtons) {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-controls') === id));
    }
  }

  function scrollToSlide(index, behavior) {
    track.scrollTo({ left: index * track.clientWidth, behavior });
  }

  function select(index) {
    scrollToSlide(Math.min(slides.length - 1, Math.max(0, index)), reducedMotion.matches ? 'instant' : 'smooth');
  }

  for (const button of buttons) {
    button.addEventListener('click', () => select(Number(button.dataset.serviceSlide)));
  }

  if (benefitButtons.length) {
    renderBenefit(benefitButtons[0].getAttribute('aria-controls'));
    benefitButtons.forEach((button, index) => {
      button.addEventListener('click', () => {
        renderBenefit(button.getAttribute('aria-controls'));
        select(Number(button.dataset.serviceBenefit));
      });
      button.addEventListener('keydown', event => {
        const last = benefitButtons.length - 1;
        const destinations = {
          ArrowLeft: index === 0 ? last : index - 1,
          ArrowRight: index === last ? 0 : index + 1,
          Home: 0,
          End: last,
        };
        const target = benefitButtons[destinations[event.key]];
        if (!target) return;
        event.preventDefault();
        target.focus();
        target.click();
      });
    });
    carousel.querySelector('.service-benefit-controls').hidden = false;
  }

  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
  });

  track.addEventListener('scroll', () => {
    if (!track.clientWidth) return;
    const index = Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth));
    if (index !== active) render(index);
  }, { passive: true });

  new ResizeObserver(() => scrollToSlide(active, 'instant')).observe(track);
  render(active);
  for (const controls of carousel.querySelectorAll('.service-dots')) controls.hidden = false;

  const autoplayDelay = Number(carousel.dataset.serviceAutoplay);
  if (!autoplayDelay || captureMode) return;

  let timer;
  let inView = false;

  function syncAutoplay() {
    clearInterval(timer);
    if (!inView || document.hidden || reducedMotion.matches) return;
    timer = setInterval(() => select((active + 1) % slides.length), autoplayDelay);
  }

  for (const button of buttons) button.addEventListener('click', syncAutoplay);
  document.addEventListener('visibilitychange', syncAutoplay);
  reducedMotion.addEventListener('change', syncAutoplay);

  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .35;
    syncAutoplay();
  }, { threshold: .35 }).observe(carousel);
}

export function setupServiceVideos(reducedMotion, captureMode) {
  if (captureMode) return;

  for (const video of document.querySelectorAll('[data-service-video]')) {
    let inView = false;
    const sync = () => {
      if (!inView || document.hidden || reducedMotion.matches || navigator.connection?.saveData) {
        video.pause();
        return;
      }

      if (!video.hasAttribute('src')) video.src = video.dataset.serviceVideo;
      video.play().catch(() => {
        // Keep the cover photo visible when autoplay is unavailable.
      });
    };

    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .2;
      sync();
    }, { threshold: .2 }).observe(video);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', sync);
  }
}
