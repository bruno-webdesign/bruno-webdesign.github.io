const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = document.documentElement.classList.contains('capture');

for (const button of document.querySelectorAll('[data-depth-pause]')) {
  const section = button.closest('.depth-motion');
  const hasWake = section.classList.contains('depth-statement');
  if (hasWake && captureMode) continue;

  const inertia = hasWake ? 900 : 195;
  let frame = 0;
  let previousTime = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function followLight(time) {
    const elapsed = previousTime ? time - previousTime : 16;
    const easing = 1 - Math.exp(-elapsed / inertia);
    x += (targetX - x) * easing;
    y += (targetY - y) * easing;
    const deltaX = targetX - x;
    const deltaY = targetY - y;
    const distance = Math.hypot(deltaX, deltaY);
    const arrived = distance < .25;
    if (arrived) {
      x = targetX;
      y = targetY;
    }

    section.style.setProperty('--depth-light-x', `${x}px`);
    section.style.setProperty('--depth-light-y', `${y}px`);
    if (hasWake) {
      section.style.setProperty('--depth-wake-x', `${x + deltaX * .4}px`);
      section.style.setProperty('--depth-wake-y', `${y + deltaY * .4}px`);
      section.style.setProperty('--depth-wake-angle', `${Math.atan2(deltaY, deltaX)}rad`);
      section.style.setProperty('--depth-wake-size', `${Math.min(580, 220 + distance * .65)}px`);
      section.style.setProperty('--depth-wake-opacity', arrived ? 0 : Math.min(.85, distance / 400));
    }
    previousTime = arrived ? 0 : time;
    frame = arrived ? 0 : requestAnimationFrame(followLight);
  }

  function stopFollowing() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  section.addEventListener('pointermove', event => {
    if (reducedMotion.matches || section.hasAttribute('data-paused') || event.pointerType === 'touch') return;
    const bounds = section.getBoundingClientRect();
    targetX = event.clientX - bounds.left - bounds.width / 2;
    targetY = event.clientY - bounds.top - bounds.height / 2;
    if (!frame) frame = requestAnimationFrame(followLight);
  });

  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    stopFollowing();
    x = targetX = 0;
    y = targetY = 0;
    section.style.removeProperty('--depth-light-x');
    section.style.removeProperty('--depth-light-y');
    section.style.removeProperty('--depth-wake-opacity');
  });

  button.hidden = false;
  button.addEventListener('click', () => {
    const paused = section.toggleAttribute('data-paused');
    if (paused) stopFollowing();
    button.setAttribute('aria-label', paused ? 'Retomar animação de fundo' : 'Pausar animação de fundo');
  });
}

const audienceVideo = document.querySelector('.depth-audience-video');

if (!captureMode) {
  let audienceVisible = false;

  function syncAudienceVideo() {
    if (!audienceVisible || document.hidden || reducedMotion.matches) {
      audienceVideo.pause();
      return;
    }

    if (!audienceVideo.hasAttribute('src')) audienceVideo.src = audienceVideo.dataset.src;
    audienceVideo.play().catch(() => {}); // Keep the preview frame if autoplay is unavailable.
  }

  const audienceObserver = new IntersectionObserver(([entry]) => {
    audienceVisible = entry.isIntersecting;
    syncAudienceVideo();
  });

  audienceObserver.observe(audienceVideo);
  document.addEventListener('visibilitychange', syncAudienceVideo);
  reducedMotion.addEventListener('change', syncAudienceVideo);
}

