import { easeGalleryScroll } from '../../fidelidade-assets/gallery-motion.js';

export function setupLoopingRail(gallery, reducedMotion, autoplayDelay = 0) {
  const rail = gallery.querySelector('.space-rail');
  const controls = gallery.querySelectorAll('[data-gallery-direction]');
  const originals = [...rail.children];
  const count = originals.length;
  let active = count;
  let motionFrame = 0;

  const copies = () => originals.map(photo => {
    const copy = photo.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    return copy;
  });

  rail.prepend(...copies());
  rail.append(...copies());
  const photos = [...rail.children];
  const position = index => photos[index].offsetLeft - photos[0].offsetLeft;
  const centerIndex = index => count + ((index % count + count) % count);

  function restore(index) {
    active = centerIndex(index);
    if (Math.abs(rail.scrollLeft - position(active)) > 1) {
      rail.scrollTo({ left: position(active), behavior: 'instant' });
    }
  }

  function settle() {
    if (motionFrame) return;
    const nearest = photos.reduce((best, _, index) =>
      Math.abs(position(index) - rail.scrollLeft) < Math.abs(position(best) - rail.scrollLeft) ? index : best, active);
    restore(nearest);
  }

  function step(direction) {
    if (motionFrame) return;
    const target = active + direction;
    if (reducedMotion.matches) {
      restore(target);
      return;
    }

    const start = rail.scrollLeft;
    const distance = position(target) - start;
    const started = performance.now();
    rail.classList.add('is-sliding');

    function animate(now) {
      const progress = Math.min(1, (now - started) / 580);
      rail.scrollLeft = start + distance * easeGalleryScroll(progress);
      if (progress < 1 && !reducedMotion.matches) {
        motionFrame = requestAnimationFrame(animate);
        return;
      }
      restore(target);
      motionFrame = 0;
      rail.classList.remove('is-sliding');
    }

    motionFrame = requestAnimationFrame(animate);
  }

  for (const button of controls) {
    button.addEventListener('click', () => step(Number(button.dataset.galleryDirection)));
  }

  rail.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });

  if ('onscrollend' in rail) {
    rail.addEventListener('scrollend', settle);
  } else {
    let scrollTimer;
    rail.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(settle, 120);
    }, { passive: true });
  }

  new ResizeObserver(() => {
    cancelAnimationFrame(motionFrame);
    motionFrame = 0;
    rail.classList.remove('is-sliding');
    restore(active);
  }).observe(rail);

  restore(active);
  controls[0].parentElement.hidden = false;

  if (!autoplayDelay) return;

  let timer;
  let inView = false;

  function syncAutoplay() {
    clearInterval(timer);
    if (!inView || document.hidden || reducedMotion.matches) return;
    timer = setInterval(() => step(1), autoplayDelay);
  }

  for (const button of controls) button.addEventListener('click', syncAutoplay);
  rail.addEventListener('pointerdown', syncAutoplay);
  document.addEventListener('visibilitychange', syncAutoplay);
  reducedMotion.addEventListener('change', syncAutoplay);

  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .35;
    syncAutoplay();
  }, { threshold: .35 }).observe(rail);
}
