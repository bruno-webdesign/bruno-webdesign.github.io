export function mountDialogMotion(dialog) {
  async function close() {
    if (!dialog.classList.contains('is-visible')) return false;
    dialog.classList.remove('is-visible');
    await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
    dialog.close();
    return true;
  }

  function dismiss(event) {
    event.preventDefault();
    close();
  }

  dialog.addEventListener('cancel', dismiss);
  dialog.querySelector('form[method="dialog"]').addEventListener('submit', dismiss);

  if (!('closedBy' in dialog)) {
    let startedOutside = false;
    const isBackdrop = event => {
      const rect = dialog.getBoundingClientRect();
      return event.target === dialog &&
        (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom);
    };
    dialog.addEventListener('pointerdown', event => {
      startedOutside = event.isPrimary && event.button === 0 && isBackdrop(event);
    });
    dialog.addEventListener('click', event => {
      if (startedOutside && isBackdrop(event)) dismiss(event);
      startedOutside = false;
    });
  }

  function open(trigger) {
    trigger.focus({ preventScroll: true });
    dialog.showModal();
    dialog.querySelector('.dobra-dialog-scroll').scrollTop = 0;
    // Establish the initial layout before starting the entrance transition.
    dialog.getBoundingClientRect();
    dialog.classList.add('is-visible');
  }

  return { open, close };
}
