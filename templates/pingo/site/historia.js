import { attachPointerShift } from './pointer-shift.js';

for (const card of document.querySelectorAll('.story-value, .story-founder, .story-location')) {
  attachPointerShift(card);
}

for (const frame of document.querySelectorAll('.story-collage-frame')) {
  attachPointerShift(frame, 40);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captureMode = document.documentElement.classList.contains('capture');

if (!captureMode) {
  for (const video of document.querySelectorAll('#story-video, .story-collage video')) {
    let inView = false;

    const syncVideo = () => {
      if (!inView || document.hidden || reducedMotion.matches || navigator.connection?.saveData) {
        video.pause();
        return;
      }

      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      video.play().catch(() => {
        // The poster remains available when autoplay is blocked.
      });
    };

    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .2;
      syncVideo();
    }, { threshold: .2 }).observe(video);
    document.addEventListener('visibilitychange', syncVideo);
    reducedMotion.addEventListener('change', syncVideo);
  }
}
