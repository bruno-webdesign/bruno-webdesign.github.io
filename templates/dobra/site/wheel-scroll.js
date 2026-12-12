import Lenis from './vendor/lenis-1.3.30.mjs';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let pageScroll;

function updateWheelScroll() {
  if (reducedMotion.matches) {
    pageScroll?.destroy();
    pageScroll = undefined;
    return;
  }

  pageScroll ??= new Lenis({
    autoRaf: true,
    lerp: 0.09,
    wheelMultiplier: 1,
    gestureOrientation: 'vertical',
    syncTouch: false,
    prevent: node => node.matches?.('dialog, #mobile-nav, .menu-scrim'),
  });
}

updateWheelScroll();
reducedMotion.addEventListener('change', updateWheelScroll);
