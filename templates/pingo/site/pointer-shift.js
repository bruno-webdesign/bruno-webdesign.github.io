const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function attachPointerShift(tile, travel = 20) {
  let pointerStart;

  const resetShift = () => {
    pointerStart = undefined;
    tile.style.removeProperty('--pointer-shift');
  };

  tile.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      pointerStart = { x: event.clientX, y: event.clientY };
    }
  });

  tile.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || !pointerStart) return;

    const { width, height } = tile.getBoundingClientRect();
    const x = (event.clientX - pointerStart.x) * travel / width;
    const y = (event.clientY - pointerStart.y) * travel / height;
    tile.style.setProperty('--pointer-shift', `${x}px, ${y}px`);
  }, { passive: true });

  tile.addEventListener('pointerleave', resetShift);
  tile.addEventListener('pointercancel', resetShift);
}
