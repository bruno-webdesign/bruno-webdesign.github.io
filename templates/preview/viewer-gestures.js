const editableControls = 'input, textarea, select, option, [contenteditable]:not([contenteditable="false"]), [draggable="true"], video[controls], audio[controls]';

function scrollTarget(document, origin, horizontal) {
  const root = document.scrollingElement;
  const view = document.defaultView;
  const scrollSize = horizontal ? 'scrollWidth' : 'scrollHeight';
  const clientSize = horizontal ? 'clientWidth' : 'clientHeight';
  const overflow = horizontal ? 'overflowX' : 'overflowY';

  for (let element = origin; element && element !== root; element = element.parentElement) {
    if (element[scrollSize] <= element[clientSize]) continue;
    if (['auto', 'scroll'].includes(view.getComputedStyle(element)[overflow])) return element;
  }
  if (!root || root[scrollSize] <= root[clientSize]) return null;
  const rootOverflow = view.getComputedStyle(root)[overflow];
  const pageOverflow = rootOverflow === 'visible' ? view.getComputedStyle(document.body)[overflow] : rootOverflow;
  return ['hidden', 'clip'].includes(pageOverflow) ? null : root;
}

export function bindDragScroll(document, isMobile) {
  let drag;
  let suppressClick = false;

  function clearDrag() {
    drag?.scroller?.removeAttribute('data-viewer-dragging');
    drag = null;
  }

  document.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    clearDrag();
    suppressClick = false;
    if (!isMobile() || event.pointerType !== 'mouse' || event.button !== 0 || event.defaultPrevented) return;
    if (event.target.closest(editableControls)) return;
    drag = { id: event.pointerId, origin: event.target, x: event.clientX, y: event.clientY };
  });

  document.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!isMobile() || !(event.buttons & 1)) {
      clearDrag();
      return;
    }

    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.scroller) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (event.target.hasPointerCapture(event.pointerId)) {
        clearDrag();
        return;
      }
      drag.horizontal = Math.abs(dx) > Math.abs(dy);
      drag.scroller = scrollTarget(document, drag.origin, drag.horizontal);
      if (!drag.scroller) {
        clearDrag();
        return;
      }
      drag.start = drag.horizontal ? drag.scroller.scrollLeft : drag.scroller.scrollTop;
      drag.scroller.setAttribute('data-viewer-dragging', '');
      document.documentElement.setPointerCapture(event.pointerId);
      document.getSelection()?.removeAllRanges();
    }
    event.preventDefault();
    const position = drag.start - (drag.horizontal ? dx : dy);
    const axis = drag.horizontal ? 'left' : 'top';
    drag.scroller.scrollTo({ [axis]: position, behavior: 'instant' });
  }, { capture: true });

  document.addEventListener('dragstart', event => {
    if (drag && isMobile()) event.preventDefault();
  }, { capture: true });

  document.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    suppressClick = Boolean(drag.scroller);
    clearDrag();
  }, { capture: true });
  document.addEventListener('pointercancel', event => {
    if (drag?.id === event.pointerId) clearDrag();
  });
  document.addEventListener('lostpointercapture', event => {
    if (drag?.id === event.pointerId) clearDrag();
  });
  document.defaultView.addEventListener('blur', clearDrag);
  document.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
}

export function bindPhoneBackGesture(screen, goBack) {
  for (const zone of screen.querySelectorAll('[data-phone-gesture]')) {
    const inwardDirection = zone.dataset.phoneGesture === 'back-left' ? 1 : -1;
    let start;

    zone.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      zone.setPointerCapture(event.pointerId);
    });

    zone.addEventListener('pointerup', event => {
      if (start?.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      const threshold = Math.max(20, screen.clientWidth * .09);

      const inward = inwardDirection * dx;
      if (inward >= threshold && inward > Math.abs(dy)) goBack();
    });

    zone.addEventListener('lostpointercapture', () => { start = null; });
  }
}
