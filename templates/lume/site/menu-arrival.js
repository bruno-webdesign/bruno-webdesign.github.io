(() => {
  const key = 'lume-menu-arrival';
  let destination;
  try {
    destination = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
  } catch {
    return;
  }

  if (destination !== location.href || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const root = document.documentElement;
  const finish = () => root.classList.remove('lume-menu-arrival', 'is-revealing');
  root.classList.add('lume-menu-arrival');
  document.addEventListener('DOMContentLoaded', () => root.classList.add('is-revealing'), {once: true});
  root.addEventListener('animationend', event => {
    if (event.animationName === 'lume-menu-curtain-exit') finish();
  });
  addEventListener('pagehide', finish, {once: true});
})();
