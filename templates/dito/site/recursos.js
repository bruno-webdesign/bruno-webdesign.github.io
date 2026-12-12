const tickerTrack = document.querySelector('.recursos-ticker .ticker-track');
const pixelsPerSecond = 30;
const tickerResize = new ResizeObserver(([entry]) => {
  const repeatWidth = entry.borderBoxSize[0].inlineSize;
  tickerTrack.style.setProperty('--recursos-ticker-duration', `${repeatWidth / pixelsPerSecond}s`);
});
tickerResize.observe(tickerTrack.firstElementChild, { box: 'border-box' });
