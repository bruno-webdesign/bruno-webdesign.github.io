for (const gallery of document.querySelectorAll('.destination-gallery')) {
  const slides = [...gallery.querySelectorAll('.destination-slide')];
  const dots = [...gallery.querySelectorAll('.destination-dots button')];
  const previous = gallery.querySelector('.destination-arrow--previous');
  const next = gallery.querySelector('.destination-arrow--next');
  const status = gallery.querySelector('.destination-status');
  let current = 0;
  let swipe;
  let preview;
  let suppressClick = false;

  const wrap = (index) => (index + slides.length) % slides.length;

  function show(index) {
    const target = wrap(index);
    if (target === current) return;

    const restoreFocus = slides[current].contains(document.activeElement);
    slides[current].inert = true;
    slides[current].setAttribute('aria-hidden', 'true');
    dots[current].setAttribute('aria-current', 'false');
    current = target;
    slides[current].inert = false;
    slides[current].setAttribute('aria-hidden', 'false');
    dots[current].setAttribute('aria-current', 'true');
    status.textContent = `Foto ${current + 1} de ${slides.length}`;
    if (restoreFocus) slides[current].focus({ preventScroll: true });
  }

  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  dots.forEach((dot, index) => dot.addEventListener('click', () => show(index)));

  gallery.addEventListener('keydown', (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    show(current + direction);
  });

  gallery.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    suppressClick = false;
    if (event.target.closest('button') || slides.length < 2) return;
    swipe = { x: event.clientX, y: event.clientY, id: event.pointerId, width: gallery.clientWidth, dragging: false };
  });

  gallery.addEventListener('pointermove', (event) => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (!swipe.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      suppressClick = true;
      if (Math.abs(dy) >= Math.abs(dx)) {
        swipe = undefined;
        return;
      }
      swipe.dragging = true;
      gallery.setPointerCapture(event.pointerId);
      gallery.classList.add('is-swiping');
    }

    const direction = dx < 0 ? 1 : -1;
    const adjacent = slides[wrap(current + direction)];
    if (preview !== adjacent) {
      preview?.classList.remove('is-swipe-preview');
      preview = adjacent;
      preview.classList.add('is-swipe-preview');
    }
    const offset = Math.max(-swipe.width, Math.min(swipe.width, dx));
    gallery.style.setProperty('--swipe-offset', `${offset}px`);
    gallery.style.setProperty('--swipe-preview-offset', `${offset + direction * swipe.width}px`);
  });

  function finishSwipe(event) {
    if (swipe?.id !== event.pointerId) return;
    const { x, y, dragging } = swipe;
    swipe = undefined;
    if (!dragging) return;

    gallery.classList.remove('is-swiping');
    preview?.classList.remove('is-swipe-preview');
    preview = undefined;
    gallery.style.removeProperty('--swipe-offset');
    gallery.style.removeProperty('--swipe-preview-offset');

    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (event.type === 'pointerup' && Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      show(current + (dx < 0 ? 1 : -1));
    }
  }

  gallery.addEventListener('pointerup', finishSwipe);
  gallery.addEventListener('pointercancel', finishSwipe);
  gallery.addEventListener('lostpointercapture', (event) => {
    if (event.target === gallery) finishSwipe(event);
  });
  gallery.addEventListener('dragstart', (event) => event.preventDefault());
  gallery.addEventListener('click', (event) => {
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    suppressClick = false;
  }, true);

  previous.hidden = next.hidden = gallery.querySelector('.destination-dots').hidden = false;
}
