const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export const galleryEasing = 'cubic-bezier(.42, 0, .25, 1)';
export const easeGalleryScroll = progress => (1 - Math.cos(progress * Math.PI)) / 2;

// Each viewer keeps its own request, so a slow image cannot overwrite a newer choice.
export function createPhotoFade() {
  let request = 0;
  let overlay;

  return async (photo, source, update, instant = false) => {
    const id = ++request;
    if (!source) return;
    const url = new URL(source, document.baseURI).href;

    if (instant || !photo || photo.currentSrc === url) {
      overlay?.remove();
      update();
      return;
    }

    const next = new Image();
    next.src = url;
    try {
      await next.decode();
    } catch {
      return;
    }
    if (request !== id || !photo.isConnected) return;

    overlay?.remove();
    const box = photo.getBoundingClientRect();
    if (reducedMotion.matches || !photo.naturalWidth || !box.width || !box.height) {
      update();
      return;
    }

    const style = getComputedStyle(photo);
    const outgoing = new Image();
    outgoing.src = photo.currentSrc;
    outgoing.alt = '';
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.className = 'gallery-outgoing-photo';
    Object.assign(outgoing.style, {
      position: 'absolute',
      boxSizing: 'border-box',
      left: '0',
      top: '0',
      width: `${photo.offsetWidth}px`,
      height: `${photo.offsetHeight}px`,
      maxWidth: 'none',
      maxHeight: 'none',
      margin: '0',
      objectFit: style.objectFit,
      objectPosition: style.objectPosition,
      borderRadius: style.borderRadius,
      pointerEvents: 'none',
    });
    photo.after(outgoing);
    const origin = outgoing.getBoundingClientRect();
    if (!origin.width || !origin.height) {
      outgoing.remove();
      update();
      return;
    }
    outgoing.style.left = `${(box.left - origin.left) * photo.offsetWidth / origin.width}px`;
    outgoing.style.top = `${(box.top - origin.top) * photo.offsetHeight / origin.height}px`;
    overlay = outgoing;

    update();
    const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 480,
      easing: galleryEasing,
    });
    fade.onfinish = () => {
      outgoing.remove();
      if (overlay === outgoing) overlay = undefined;
    };
  };
}
