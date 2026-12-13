import { createPhotoFade } from '/templates/fidelidade-assets/gallery-motion.js';

const siteHeader = document.querySelector('.site-header, header.hd, [data-single-page="ginga"] nav.brand');
if (siteHeader) {
  const measureHeader = () => {
    const position = getComputedStyle(siteHeader).position;
    const height = position === 'fixed' || position === 'sticky' ? siteHeader.getBoundingClientRect().height : 0;
    document.documentElement.style.setProperty('--single-page-header', `${height}px`);
  };
  new ResizeObserver(measureHeader).observe(siteHeader);
  measureHeader();
}

function scrollToCare(hash) {
  if (!document.documentElement.classList.contains('care-scroll-ready')) return false;
  const panel = document.getElementById(hash.slice(1))?.closest('[data-care-index]');
  if (!panel) return false;
  const stage = panel.closest('.care-stage');
  const top = stage.getBoundingClientRect().top + scrollY + Number(panel.dataset.careIndex) * innerHeight;
  window.scrollTo({ top, behavior: 'instant' });
  return true;
}

window.addEventListener('hashchange', () => scrollToCare(location.hash));
window.addEventListener('load', () => scrollToCare(location.hash), { once: true });

const bookingDates = document.querySelector('#consulta .booking-dates-trigger');
document.querySelector('#consulta [name="saida"]')?.addEventListener('input', event => {
  if (event.currentTarget.value && bookingDates?.getAttribute('aria-expanded') === 'true') bookingDates.click();
});

const surfaceOpeners = new WeakMap();
const singleNavigation = document.documentElement.hasAttribute('data-single-navigation');
const surfaceHistory = [];
const replacedSurfaces = new WeakSet();

function updateBackButton(dialog) {
  const button = dialog.querySelector('[data-single-close]');
  if (!button) return;
  const canGoBack = surfaceHistory.length > 0;
  button.toggleAttribute('data-single-back', canGoBack);
  button.setAttribute('aria-label', canGoBack ? 'Voltar' : 'Fechar');
}

function replaceSurface(previous, next) {
  replacedSurfaces.add(previous);
  previous.setAttribute('data-single-switching', '');
  next.setAttribute('data-single-switching', '');
  previous.close();
  updateBackButton(next);
  next.showModal();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    next.querySelector('.single-dialog-body')?.animate([{ opacity: .3 }, { opacity: 1 }], {
      duration: 200, easing: 'ease-out',
    });
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    previous.removeAttribute('data-single-switching');
    next.removeAttribute('data-single-switching');
  }));
}

function backFromSurface(dialog) {
  const entry = surfaceHistory.pop();
  if (!entry) return false;
  replaceSurface(dialog, entry.dialog);
  entry.dialog.querySelector('.single-dialog-body').scrollTop = entry.scrollTop;
  entry.trigger?.focus({ preventScroll: true });
  return true;
}

function openSurface(dialog, trigger) {
  if (!dialog || dialog.open) return;
  const previous = trigger?.closest('dialog[open]') ??
    (singleNavigation ? document.querySelector('dialog[data-single-managed][open]') : null);
  const topic = trigger?.dataset.singleTopic;
  if (topic !== undefined) {
    dialog.querySelectorAll('details').forEach((entry, index) => { entry.open = index === Number(topic); });
  }
  if (singleNavigation && previous?.hasAttribute('data-single-managed')) {
    surfaceHistory.push({ dialog: previous, trigger, scrollTop: previous.querySelector('.single-dialog-body').scrollTop });
    replaceSurface(previous, dialog);
  } else {
    const opener = previous && surfaceOpeners.get(previous);
    previous?.close();
    const parent = document.querySelector('dialog[data-single-managed][open]');
    const parentOpener = parent && surfaceOpeners.get(parent);
    if (parent?.open) parent.close();
    const menu = trigger?.closest('#mobile-nav, [data-single-menu]');
    const menuTrigger = menu && document.querySelector(`[aria-controls="${menu.id}"]`);
    surfaceOpeners.set(dialog, parentOpener || opener || menuTrigger || (previous ? document.activeElement : trigger));
    if (singleNavigation) updateBackButton(dialog);
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  const body = dialog.querySelector('.single-dialog-body');
  if (body) body.scrollTop = 0;
}

for (const dialog of document.querySelectorAll('dialog[data-single-surface], dialog[data-single-managed]')) {
  dialog.addEventListener('close', () => {
    if (replacedSurfaces.delete(dialog)) return;
    if (dialog.open) return;
    const fragmentId = location.hash.slice(1);
    if (dialog.hasAttribute('data-single-managed') &&
        (fragmentId === dialog.id || surfaceHistory.some(entry => entry.dialog.id === fragmentId))) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    const root = surfaceHistory[0]?.dialog ?? dialog;
    surfaceHistory.length = 0;
    const opener = surfaceOpeners.get(root);
    surfaceOpeners.delete(root);
    if (!document.querySelector('dialog[open]')) opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', event => {
    if (singleNavigation && backFromSurface(dialog)) event.preventDefault();
  });
  dialog.querySelector('[data-single-close]')?.addEventListener('click', () => {
    if (!singleNavigation || !backFromSurface(dialog)) dialog.close();
  });
}

function openFragmentSurface() {
  const dialog = document.getElementById(location.hash.slice(1));
  if (dialog?.hasAttribute('data-single-managed')) openSurface(dialog);
}
window.addEventListener('hashchange', openFragmentSurface);
openFragmentSurface();

document.addEventListener('single-surface-open', event => {
  const dialog = document.getElementById(event.detail);
  if (dialog?.hasAttribute('data-single-managed')) openSurface(dialog, event.target);
});

// Some template components stop click propagation at their own buttons.
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-single-open]');
  if (!button) return;
  const dialog = document.getElementById(button.dataset.singleOpen);
  if (!dialog?.hasAttribute('data-single-managed')) return;
  event.preventDefault();
  openSurface(dialog, button);
}, { capture: true });

document.addEventListener('click', event => {
  const handoff = event.target.closest('[data-single-handoff]');
  if (!handoff) return;
  const next = document.getElementById(handoff.dataset.singleHandoff);
  const current = handoff.closest('dialog[open]');
  surfaceOpeners.set(next, surfaceOpeners.get(current));
}, { capture: true });

for (const gallery of document.querySelectorAll('[data-single-gallery]')) {
  const buttons = [...gallery.querySelectorAll('[data-single-thumb]')];
  if (!buttons.length) continue;
  const photo = gallery.querySelector('[data-single-photo]');
  const position = document.createElement('span');
  position.className = 'single-gallery-status';
  position.setAttribute('role', 'status');
  gallery.append(position);
  const fadePhoto = createPhotoFade();
  let index = 0;
  function showPhoto(next) {
    index = (next + buttons.length) % buttons.length;
    const active = buttons[index];
    const image = active.querySelector('img');
    const src = image.getAttribute('src');
    fadePhoto(photo, src, () => {
      photo.src = src;
      photo.alt = image.alt;
      for (const button of buttons) {
        if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(button === active));
        else if (button === active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      }
      position.textContent = `Foto ${index + 1} de ${buttons.length}. ${image.alt}`;
    });
  }
  buttons.forEach((button, position) => button.addEventListener('click', () => showPhoto(position)));
  gallery.querySelectorAll('[data-single-slide]').forEach(button => {
    button.addEventListener('click', () => showPhoto(index + Number(button.dataset.singleSlide)));
  });
  const keyboardScope = gallery.hasAttribute('data-single-gallery-inline') ? gallery : gallery.closest('dialog');
  keyboardScope.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey ||
        event.target.closest('input, select, textarea') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPhoto(index + (event.key === 'ArrowLeft' ? -1 : 1));
    if (event.target.closest('[data-single-thumb]')) buttons[index].focus({ preventScroll: true });
  });
}

// Use the original controls so a swipe also updates the caption and thumbnail.
for (const stage of document.querySelectorAll('.single-photo-stage, .np-project-gallery-viewer, .studio-results-viewer')) {
  const previous = stage.querySelector('[data-single-slide="-1"], [data-slide="prev"], [data-result-prev]');
  const next = stage.querySelector('[data-single-slide="1"], [data-slide="next"], [data-result-next]');
  if (!previous || !next) continue;
  stage.classList.add('single-swipe');
  let start;
  stage.addEventListener('pointerdown', event => {
    start = null;
    if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('button')) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('pointerup', event => {
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.5)) (dx < 0 ? next : previous).click();
  });
}

document.addEventListener('click', event => {
  const dismiss = event.target.closest('[data-single-dismiss]');
  if (dismiss) dismiss.closest('dialog').close();
  const link = event.target.closest('a[data-single-open], a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const { singleForm, singleField, singleValue, singleCollection, singleOpen } = link.dataset;
  if (singleForm) {
    const field = document.getElementById(singleForm)?.elements.namedItem(singleField);
    if (field?.options && [...field.options].some(option => option.value === singleValue)) {
      field.value = singleValue;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  if (singleCollection !== undefined) {
    const choices = [...document.querySelectorAll('[data-featured-category]')];
    choices.find(button => button.dataset.featuredCategory === singleCollection)?.click();
  }

  const mobileMenu = link.closest('#mobile-nav');
  if (mobileMenu?.hidden === false && mobileMenu.getAttribute('aria-hidden') !== 'true') {
    const toggle = document.querySelector('[aria-controls="mobile-nav"][aria-expanded="true"]');
    toggle?.click();
  }
  if (link.closest('#services-dropdown')) {
    document.querySelector('[aria-controls="services-dropdown"][aria-expanded="true"]')?.click();
  }
  if (singleOpen) {
    event.preventDefault();
    openSurface(document.getElementById(singleOpen), link);
    return;
  }
  const surface = link.closest('dialog[data-single-managed]');
  const target = link.hash && document.getElementById(link.hash.slice(1));
  if (surface && link.hash && !surface.contains(target)) {
    surface.close();
  }
  if (scrollToCare(link.hash)) {
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  }
});
